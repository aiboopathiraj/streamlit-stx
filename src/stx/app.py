"""``stx.App``: a drop-in ``st.App`` subclass with health check and headers.

``streamlit-stx`` stays Streamlit-first. This module adds a thin ASGI layer on
top of Streamlit's own public ``st.App`` class (available since Streamlit
1.60):

* a JSON health endpoint (default ``GET /healthz``), and
* conservative security headers on every HTTP response.

Everything else (routes, middleware, lifespan hooks, secrets, error handlers,
``app.run()``, ``app.lifespan()`` for mounting on FastAPI/Starlette) is
forwarded unchanged to ``st.App``. No private Streamlit attributes are touched.

Version note: Streamlit's ``st.App`` only accepted a script path until
Streamlit 1.69 added zero-argument callable entrypoints. On Streamlit
1.60–1.68 use ``stx.App("app.py")`` (a script path); on 1.69+ both script
paths and ``stx.App(page)`` (a zero-argument callable) work.
"""

from __future__ import annotations

import inspect
import os
import re
import time
from collections.abc import Callable, Mapping, Sequence
from pathlib import Path
from typing import Any

import streamlit as st
from starlette.datastructures import MutableHeaders
from starlette.middleware import Middleware
from starlette.responses import JSONResponse
from starlette.routing import BaseRoute, Route

from . import __version__
from ._compat import BrowserCompatMiddleware

#: Headers ``stx.App`` adds unless the downstream app already set them.
DEFAULT_SECURITY_HEADERS: dict[str, str] = {
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "SAMEORIGIN",
}

_RESERVED_PREFIXES = ("/_stcore/", "/media/", "/component/", "/static/")


class SecurityHeadersMiddleware:
    """Pure ASGI middleware adding security headers to HTTP responses.

    Implemented as raw ASGI (not ``BaseHTTPMiddleware``) so streaming,
    WebSockets and background tasks pass through untouched. Headers already
    present on a response are never overwritten.
    """

    def __init__(
        self,
        app: Any,
        headers: Mapping[str, str] | None = None,
    ) -> None:
        self.app = app
        self.headers = [
            (str(name).lower(), str(value))
            for name, value in (headers or DEFAULT_SECURITY_HEADERS).items()
        ]

    async def __call__(self, scope: dict[str, Any], receive: Any, send: Any) -> None:
        if scope.get("type") != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_headers(message: dict[str, Any]) -> None:
            if message.get("type") == "http.response.start":
                response_headers = MutableHeaders(scope=message)
                for name, value in self.headers:
                    if name not in response_headers:
                        response_headers[name] = value
            await send(message)

        await self.app(scope, receive, send_with_headers)


def _validate_health_path(path: Any) -> str:
    if not isinstance(path, str) or not path.startswith("/") or path == "/":
        raise ValueError(
            f"healthz_path must be an absolute path such as '/healthz', got {path!r}"
        )
    if "?" in path or "#" in path or path.endswith("/"):
        raise ValueError(f"healthz_path must be a clean path without query/trailing slash, got {path!r}")
    for reserved in _RESERVED_PREFIXES:
        if path.startswith(reserved) or path == reserved.rstrip("/"):
            raise ValueError(
                f"healthz_path {path!r} conflicts with reserved Streamlit route prefix {reserved!r}"
            )
    return path


def _resolve_headers(security_headers: bool | Mapping[str, str]) -> dict[str, str] | None:
    if security_headers is False:
        return None
    if security_headers is True:
        return dict(DEFAULT_SECURITY_HEADERS)
    if isinstance(security_headers, Mapping):
        return {str(k): str(v) for k, v in security_headers.items()}
    raise TypeError("security_headers must be a bool or a mapping of header name to value")


def _route_path(route: Any) -> str | None:
    path = getattr(route, "path", None)
    if path is None and hasattr(route, "routes"):
        # Mounted routes; don't try to be clever about nested paths.
        return getattr(route, "path_format", None) or getattr(route, "path", None)
    return str(path) if path is not None else None


try:  # st.App is exported by Streamlit >= 1.60; keep the rest of stx importable on older versions.
    _StreamlitApp: Any = st.App
except AttributeError:  # pragma: no cover - exercised only on old Streamlit
    _StreamlitApp = None


def _callable_entrypoints_supported() -> bool:
    """Whether the installed ``st.App`` accepts a callable entrypoint.

    ``st.App`` only accepted a script path until Streamlit 1.69 added
    zero-argument callable entrypoints. The signature annotation is checked
    first, then the Streamlit version as a fallback.
    """
    if _StreamlitApp is None:
        return False
    try:
        parameter = inspect.signature(_StreamlitApp.__init__).parameters.get("script_path")
        annotation = getattr(parameter, "annotation", None)
    except (TypeError, ValueError):
        annotation = None
    if annotation is not None and "Callable" in str(annotation):
        return True
    match = re.match(r"(\d+)\.(\d+)", str(getattr(st, "__version__", "")))
    if not match:
        return False
    return (int(match.group(1)), int(match.group(2))) >= (1, 69)


_CALLABLE_ENTRYPOINTS_SUPPORTED = _callable_entrypoints_supported()


def health_payload(started_at: float | None = None) -> dict[str, Any]:
    """Return the JSON body served by the built-in health endpoint."""
    now = time.monotonic()
    baseline = now if started_at is None else started_at
    return {
        "status": "ok",
        "service": "streamlit-stx",
        "version": __version__,
        "streamlit": getattr(st, "__version__", "unknown"),
        "uptime_seconds": round(max(0.0, now - baseline), 3),
    }


def health_route(path: str = "/healthz") -> Route:
    """Build a standalone Starlette ``Route`` serving :func:`health_payload`.

    Useful with a plain ``st.App`` (which ``streamlit run`` auto-detects)::

        import streamlit as st
        import stx

        app = st.App("main.py", routes=[stx.health_route()])
    """
    clean = _validate_health_path(path)

    async def endpoint(request: Any) -> JSONResponse:
        return JSONResponse(health_payload(), headers={"Cache-Control": "no-store"})

    return Route(clean, endpoint=endpoint, methods=["GET"], name="stx_healthz")


def security_headers_middleware(
    security_headers: bool | Mapping[str, str] = True,
) -> Middleware | None:
    """Return a Starlette ``Middleware`` adding stx security headers.

    ``None`` when ``security_headers=False``. Use with a plain ``st.App``
    (which ``streamlit run`` auto-detects); ``stx.App`` applies the same
    middleware automatically.
    """
    headers = _resolve_headers(security_headers)
    if headers is None:
        return None
    return Middleware(SecurityHeadersMiddleware, headers=headers)


def browser_compat_middleware() -> Middleware:
    """Return a Starlette ``Middleware`` injecting the browser-compat polyfill.

    Use with a plain ``st.App`` (which ``streamlit run`` auto-detects) so
    Safari before 18.4 renders Streamlit 1.68/1.69's HTML shell. ``stx.App``
    applies the same middleware automatically.
    """
    return Middleware(BrowserCompatMiddleware)


def standard_routes(
    routes: Sequence[BaseRoute] | None = None,
    *,
    healthz: bool = True,
    healthz_path: str = "/healthz",
) -> list[BaseRoute]:
    """Return ``routes`` with the stx JSON health endpoint prepended.

    Use with a plain ``st.App`` (``stx.App`` is not detected by
    ``streamlit run``'s ASGI discovery)::

        app = st.App(
            "page.py",
            routes=stx.standard_routes([Mount("/api", app=api)]),
            middleware=stx.standard_middleware(),
        )

    ``healthz=False`` adds no endpoint. If ``routes`` already handles
    ``healthz_path``, your route wins and is left untouched. ``routes`` is
    never mutated.
    """
    user_routes: list[BaseRoute] = list(routes or [])
    if not healthz:
        return user_routes
    candidate = health_route(healthz_path)
    existing_paths = {_route_path(route) for route in user_routes}
    if candidate.path not in existing_paths:
        user_routes.insert(0, candidate)
    return user_routes


def standard_middleware(
    middleware: Sequence[Any] | None = None,
    *,
    security_headers: bool | Mapping[str, str] = True,
    browser_compat: bool = True,
) -> list[Middleware]:
    """Return ``middleware`` wrapped with stx security headers and browser compat.

    The order matches ``stx.App``: security headers outermost, then your
    middleware, then the browser-compat shim closest to Streamlit's
    response. Use with a plain ``st.App`` so the app stays detectable by
    ``streamlit run``::

        app = st.App("page.py", middleware=stx.standard_middleware())
    """
    if not isinstance(browser_compat, bool):
        raise TypeError("browser_compat must be a bool")
    result: list[Middleware] = []
    headers = _resolve_headers(security_headers)
    if headers is not None:
        result.append(Middleware(SecurityHeadersMiddleware, headers=headers))
    result.extend(middleware or [])
    if browser_compat:
        result.append(Middleware(BrowserCompatMiddleware))
    return result


if _StreamlitApp is not None:

    class App(_StreamlitApp):
        """``st.App`` plus ``/healthz`` and conservative security headers.

        Parameters
        ----------
        script_path:
            Same as ``st.App``: a script path, or (on Streamlit 1.69+) a
            zero-argument callable. On Streamlit 1.60–1.68 a callable raises
            ``TypeError`` with guidance; pass a script path instead.
        secrets, lifespan, routes, middleware, on_script_error,
        exception_handlers, debug:
            Forwarded to ``st.App`` unchanged.
        healthz:
            Add a JSON health endpoint (default ``True``).
        healthz_path:
            Path for the health endpoint. Defaults to ``"/healthz"``. If you
            already pass a route with this exact path, your route wins and no
            second endpoint is added.
        security_headers:
            ``True`` (default) for :data:`DEFAULT_SECURITY_HEADERS`, ``False``
            to disable, or a custom ``{name: value}`` mapping. Existing
            response headers are never overwritten and no CSP header is added.
        browser_compat:
            ``True`` (default) injects a small feature-detected Iterator
            Helpers polyfill into the Streamlit HTML shell so the app also
            renders on Safari before 18.4 (where Streamlit 1.68/1.69's own
            bundle throws ``e.keys().toArray is not a function``). Browsers
            with native support are unaffected. Set ``False`` to serve the
            shell untouched (for example when a strict CSP forbids inline
            scripts); use the script's hash from
            ``stx._compat.compat_script_tag()`` if you whitelist it instead.

        Notes
        -----
        The Streamlit runtime lifecycle is still owned by ``st.App``. Health
        checks on a mounted app that was not given a lifespan follow
        ``st.App``'s auto-start behaviour.
        """

        def __init__(
            self,
            script_path: str | Path | Callable[[], None],
            *,
            secrets: Mapping[str, Any] | None = None,
            lifespan: Any = None,
            routes: Sequence[BaseRoute] | None = None,
            middleware: Sequence[Any] | None = None,
            on_script_error: Callable[[Exception], bool | None] | None = None,
            exception_handlers: Mapping[Any, Any] | None = None,
            debug: bool = False,
            healthz: bool = True,
            healthz_path: str = "/healthz",
            security_headers: bool | Mapping[str, str] = True,
            browser_compat: bool = True,
        ) -> None:
            if not isinstance(browser_compat, bool):
                raise TypeError("browser_compat must be a bool")
            if (
                callable(script_path)
                and not isinstance(script_path, (str, os.PathLike))
                and not _CALLABLE_ENTRYPOINTS_SUPPORTED
            ):
                raise TypeError(
                    "stx.App callable entrypoints require Streamlit >= 1.69 "
                    f"(installed: {st.__version__}). Pass a script path instead, "
                    "for example stx.App('app.py')."
                )

            self._stx_browser_compat = bool(browser_compat)
            self._stx_started_at = time.monotonic()
            self._stx_healthz_enabled = bool(healthz)
            self._stx_healthz_path = (
                _validate_health_path(healthz_path) if self._stx_healthz_enabled else healthz_path
            )
            headers = _resolve_headers(security_headers)
            self._stx_security_headers = headers

            user_routes = list(routes or [])
            if self._stx_healthz_enabled:
                existing_paths = {_route_path(r) for r in user_routes}
                if self._stx_healthz_path not in existing_paths:
                    user_routes.insert(
                        0,
                        Route(
                            self._stx_healthz_path,
                            endpoint=self._stx_health,
                            methods=["GET"],
                            name="stx_healthz",
                        ),
                    )
            # Security headers outermost, then user middleware, then the
            # browser-compat shim closest to Streamlit's response.
            user_middleware = standard_middleware(
                middleware,
                security_headers=security_headers,
                browser_compat=browser_compat,
            )

            super().__init__(
                script_path,
                secrets=secrets,
                lifespan=lifespan,
                routes=user_routes,
                middleware=user_middleware,
                on_script_error=on_script_error,
                exception_handlers=exception_handlers,
                debug=debug,
            )

        async def _stx_health(self, request: Any) -> JSONResponse:
            """JSON health endpoint. Deliberately exposes no configuration or secrets."""
            return JSONResponse(
                health_payload(self._stx_started_at),
                headers={"Cache-Control": "no-store"},
            )

        @property
        def healthz_path(self) -> str | None:
            """Path of the built-in health endpoint (``None`` if disabled)."""
            return self._stx_healthz_path if self._stx_healthz_enabled else None

        @property
        def browser_compat(self) -> bool:
            """Whether the Iterator Helpers polyfill is injected into HTML shells."""
            return self._stx_browser_compat

    App.__module__ = __name__
else:  # pragma: no cover - exercised only on old Streamlit

    class App:  # type: ignore[no-redef]
        """Placeholder raised when Streamlit lacks ``st.App`` (needs >= 1.60)."""

        def __init__(self, *args: Any, **kwargs: Any) -> None:
            raise RuntimeError(
                "stx.App requires Streamlit's st.App, available in Streamlit >= 1.60. "
                "Upgrade Streamlit or run the script with `streamlit run` instead."
            )


__all__ = [
    "App",
    "DEFAULT_SECURITY_HEADERS",
    "SecurityHeadersMiddleware",
    "browser_compat_middleware",
    "health_payload",
    "health_route",
    "security_headers_middleware",
    "standard_middleware",
    "standard_routes",
]
