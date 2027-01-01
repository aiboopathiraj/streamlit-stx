"""``stx.App``: a drop-in ``st.App`` subclass with health check and headers.

``streamlit-stx`` stays Streamlit-first. This module adds a thin ASGI layer on
top of Streamlit's own public ``st.App`` class (available since Streamlit
1.60):

* a JSON health endpoint (default ``GET /healthz``),
* conservative security headers on every HTTP response, and
* a ``.mount(path, app)`` helper matching FastAPI/Starlette so either
  framework can be the parent: ``streamlit_app.mount("/", api)`` and
  ``api.mount("/", streamlit_app)`` are symmetric. Mounting at ``"/"`` from
  Streamlit keeps Streamlit's own routes first and sends API routes (plus
  paths under their top-level prefix) to the mounted app. Importing ``stx``
  adds ``.mount()`` to plain ``st.App`` as well (``stx.App`` inherits it).

Everything else (routes, middleware, lifespan hooks, secrets, error handlers,
``app.run()``, ``app.lifespan()`` for mounting on FastAPI/Starlette) is
forwarded unchanged to ``st.App``.

Version note: Streamlit's ``st.App`` only accepted a script path until
Streamlit 1.69 added zero-argument callable entrypoints. On Streamlit
1.60–1.68 use ``stx.App("app.py")`` (a script path); on 1.69+ both script
paths and ``stx.App(page)`` (a zero-argument callable) work.
"""

from __future__ import annotations

import inspect
import json
import os
import re
import time
from collections.abc import Callable, Mapping, Sequence
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs

import streamlit as st
from starlette.datastructures import Headers, MutableHeaders
from starlette.middleware import Middleware
from starlette.responses import JSONResponse
from starlette.routing import BaseRoute, Match, Mount, Route

from . import __version__
from ._compat import BrowserCompatMiddleware
from .types import HealthPayload

#: Headers ``stx.App`` adds unless the downstream app already set them.
DEFAULT_SECURITY_HEADERS: dict[str, str] = {
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "SAMEORIGIN",
}

_RESERVED_PREFIXES = ("/_stcore/", "/media/", "/component/", "/static/")
_CLOUD_BLOCKED_STATUSES = frozenset({401, 403, 422, 429})

_SWAGGER_CLOUD_SHIM = r"""<script data-stx-cloud-swagger>
(function () {
  if (window.__stxCloudSwaggerPatched || typeof window.SwaggerUIBundle !== "function") return;
  window.__stxCloudSwaggerPatched = true;

  var OrigSwaggerUI = window.SwaggerUIBundle;
  var pathname = window.location.pathname || "/";
  var cloudPrefix = pathname.indexOf("/~/+/") === 0 || pathname === "/~/+" ? "/~/+" : "";
  var hasDocsSuffix = /\/docs\/?$/.test(pathname);
  var docsBase = hasDocsSuffix ? pathname.replace(/\/docs\/?$/, "/") : "/";
  var docsPrefix = hasDocsSuffix ? (docsBase === "/" ? "" : docsBase.replace(/\/$/, "")) : cloudPrefix;
  var isCloudProxy =
    window.location.hostname.endsWith(".streamlit.app") || Boolean(cloudPrefix);

  function addPrefix(val, relPrefix) {
    if (typeof val !== "string" || !val || /^https?:\/\//i.test(val)) return val;
    if (val.charAt(0) === "/") {
      if (cloudPrefix) {
        if (val === cloudPrefix || val.indexOf(cloudPrefix + "/") === 0) return val;
        return cloudPrefix + val;
      }
      if (!relPrefix) return val;
      if (val === relPrefix || val.indexOf(relPrefix + "/") === 0) return val;
      return relPrefix + val;
    }
    var base = relPrefix || cloudPrefix;
    return (base ? base : "") + "/" + val.replace(/^\/+/, "");
  }

  function patchSpec(spec) {
    if (!spec || typeof spec !== "object") return spec;
    var activePrefix = docsPrefix || cloudPrefix;
    if (activePrefix) {
      spec.servers = [{ url: activePrefix }];
    }
    if (spec.components && spec.components.securitySchemes) {
      Object.keys(spec.components.securitySchemes).forEach(function (name) {
        var scheme = spec.components.securitySchemes[name];
        if (!scheme || !scheme.flows) return;
        Object.keys(scheme.flows).forEach(function (flowName) {
          var flow = scheme.flows[flowName];
          if (!flow) return;
          ["tokenUrl", "authorizationUrl", "refreshUrl"].forEach(function (field) {
            if (typeof flow[field] === "string" && flow[field]) {
              flow[field] = addPrefix(flow[field], activePrefix);
            }
          });
        });
      });
    }
    return spec;
  }

  window.SwaggerUIBundle = function (cfg) {
    cfg = cfg ? Object.assign({}, cfg) : {};
    var activePrefix = docsPrefix || cloudPrefix;
    if (typeof cfg.url === "string" && (cloudPrefix || docsPrefix)) {
      cfg.url = addPrefix(cfg.url, docsPrefix);
    }
    if (activePrefix) {
      try {
        var redirUrl = new URL(
          cfg.oauth2RedirectUrl || (activePrefix + "/docs/oauth2-redirect"),
          window.location.origin
        );
        if (redirUrl.origin === window.location.origin) {
          redirUrl.pathname = addPrefix(redirUrl.pathname, activePrefix);
          cfg.oauth2RedirectUrl = redirUrl.toString();
        }
      } catch (err) {
        cfg.oauth2RedirectUrl = window.location.origin + activePrefix + "/docs/oauth2-redirect";
      }
    }
    if (cfg.spec) {
      cfg.spec = patchSpec(cfg.spec);
    }

    var userReq = cfg.requestInterceptor;
    cfg.requestInterceptor = function (req) {
      if (typeof userReq === "function") {
        req = userReq(req) || req;
      }
      if (!req) return req;
      req.credentials = "same-origin";

      if (cloudPrefix && typeof req.url === "string") {
        try {
          var u = new URL(req.url, window.location.origin);
          if (u.origin === window.location.origin && u.pathname.indexOf(cloudPrefix + "/") !== 0) {
            u.pathname = cloudPrefix + u.pathname;
            req.url = u.pathname + u.search + u.hash;
          }
        } catch (err) {}
      }

      if (req.headers) {
        Object.keys(req.headers).forEach(function (k) {
          if (k.toLowerCase() === "authorization" && typeof req.headers[k] === "string") {
            if (/^Bearer\s+Bearer\s+/i.test(req.headers[k])) {
              req.headers[k] = req.headers[k].replace(/^(?:Bearer\s+)+/i, "Bearer ");
            }
          }
        });
      }

      if (isCloudProxy && req.headers) {
        var auth = null;
        var xAuth = null;
        Object.keys(req.headers).forEach(function (k) {
          var low = k.toLowerCase();
          if (low === "authorization") {
            if (auth === null) auth = req.headers[k];
            delete req.headers[k];
          } else if (low === "x-auth-token") {
            if (xAuth === null) xAuth = req.headers[k];
            delete req.headers[k];
          }
        });
        var token = null;
        if (typeof auth === "string") {
          if (/^Bearer\s+Bearer\s+/i.test(auth)) {
            auth = auth.replace(/^Bearer\s+Bearer\s+/i, "Bearer ");
          }
          if (/^Bearer\s+/i.test(auth)) {
            token = auth.replace(/^Bearer\s+/i, "").trim() || null;
          }
        }
        if (!token && typeof xAuth === "string" && xAuth.trim()) {
          token = xAuth.replace(/^Bearer\s+/i, "").trim() || null;
        }
        if (token && typeof req.url === "string") {
          try {
            var authUrl = new URL(req.url, window.location.origin);
            if (!authUrl.searchParams.has("access_token")) {
              authUrl.searchParams.set("access_token", token);
            }
            req.url = authUrl.pathname + authUrl.search + authUrl.hash;
          } catch (err) {}
        }
      }
      return req;
    };

    var userRes = cfg.responseInterceptor;
    cfg.responseInterceptor = function (res) {
      if (
        res &&
        res.ok &&
        res.body &&
        typeof res.body === "object" &&
        (res.body.openapi || res.body.swagger || res.body.paths)
      ) {
        patchSpec(res.body);
        res.obj = res.body;
        try {
          res.text = JSON.stringify(res.body);
          res.data = res.text;
        } catch (err) {}
      }
      if (typeof userRes === "function") {
        return userRes(res) || res;
      }
      return res;
    };

    return OrigSwaggerUI(cfg);
  };
  Object.keys(OrigSwaggerUI).forEach(function (k) {
    window.SwaggerUIBundle[k] = OrigSwaggerUI[k];
  });
})();
</script>"""


def _inject_swagger_cloud_shim(html_body: bytes) -> bytes:
    """Inject the Community Cloud Swagger UI prefix & auth shim once."""
    if b"data-stx-cloud-swagger" in html_body:
        return html_body
    bundle_idx = html_body.find(b"SwaggerUIBundle(")
    if bundle_idx == -1:
        return html_body
    script_idx = html_body.rfind(b"<script", 0, bundle_idx)
    insert_at = script_idx if script_idx != -1 else bundle_idx
    return html_body[:insert_at] + _SWAGGER_CLOUD_SHIM.encode("utf-8") + html_body[insert_at:]


def _is_cloud_proxy_scope(scope: Mapping[str, Any], cloud_proxy: bool | None) -> bool:
    if cloud_proxy is not None:
        return bool(cloud_proxy)
    env_flag = os.environ.get("STX_CLOUD_PROXY", "").strip().lower()
    if env_flag in {"1", "true", "yes", "on"}:
        return True
    if env_flag in {"0", "false", "no", "off"}:
        return False
    headers = Headers(scope=dict(scope))
    host = headers.get("host", "").split(":", 1)[0].strip().lower()
    if host.endswith(".streamlit.app"):
        return True
    for header_name in ("referer", "origin"):
        value = headers.get(header_name, "").lower()
        if ".streamlit.app" in value or "/~/+/" in value:
            return True
    return False


def _inject_query_auth_headers(
    scope: Mapping[str, Any],
    *,
    token_query_param: str | None = "access_token",
) -> dict[str, Any]:
    """Copy a proxy-safe query token into ``Authorization: Bearer`` if absent."""
    if not token_query_param:
        return dict(scope)
    raw_qs = scope.get("query_string", b"")
    if not raw_qs:
        return dict(scope)
    headers = list(scope.get("headers") or ())
    if any(k.lower() == b"authorization" for k, _ in headers):
        return dict(scope)
    qs_text = raw_qs.decode("latin-1") if isinstance(raw_qs, (bytes, bytearray)) else str(raw_qs)
    values = parse_qs(qs_text, keep_blank_values=False).get(token_query_param)
    if not values:
        return dict(scope)
    raw_token = values[0].strip()
    if not raw_token:
        return dict(scope)
    auth_value = raw_token if raw_token.lower().startswith("bearer ") else f"Bearer {raw_token}"
    try:
        encoded = auth_value.encode("latin-1")
    except UnicodeEncodeError:
        return dict(scope)
    updated = dict(scope)
    headers.append((b"authorization", encoded))
    updated["headers"] = headers
    return updated


class CloudProxyMiddleware:
    """ASGI middleware making FastAPI auth and ``/docs`` work behind ``/~/+/``.

    Bridges Streamlit Community Cloud proxy limits while leaving local and
    self-hosted traffic untouched:

    * When ``Authorization`` is absent and ``?access_token=...`` is present on
      the request, injects ``Authorization: Bearer <token>`` into the ASGI scope
      so standard FastAPI ``HTTPBearer`` / ``OAuth2PasswordBearer`` dependencies
      work without custom app code.
    * When running behind ``*.streamlit.app`` (or ``STX_CLOUD_PROXY=1``),
      remaps proxy-blocked status codes (``401``, ``403``, ``422``, ``429``) to
      ``400`` JSON preserving ``"original_status"`` so Community Cloud does not
      replace them with ``500 Internal server error.``.
    * Patches stock FastAPI Swagger UI HTML on ``GET`` responses so
      ``/openapi.json``, ``servers``, OAuth2 ``tokenUrl``, and ``Authorize``
      tokens work cleanly under ``/~/+/docs``.
    """

    def __init__(
        self,
        app: Any,
        *,
        cloud_proxy: bool | None = None,
        token_query_param: str | None = "access_token",
        rewrite_swagger_docs: bool = True,
    ) -> None:
        self.app = app
        self.cloud_proxy = cloud_proxy
        self.token_query_param = token_query_param
        self.rewrite_swagger_docs = bool(rewrite_swagger_docs)

    async def __call__(self, scope: dict[str, Any], receive: Any, send: Any) -> None:
        if scope.get("type") != "http":
            await self.app(scope, receive, send)
            return

        effective_scope = _inject_query_auth_headers(
            scope, token_query_param=self.token_query_param
        )
        is_cloud = _is_cloud_proxy_scope(effective_scope, self.cloud_proxy)
        method = str(effective_scope.get("method", "GET")).upper()
        path = str(effective_scope.get("path", ""))

        buffer_mode: str | None = None
        original_status = 200
        start_message: dict[str, Any] | None = None
        body_chunks: list[bytes] = []

        async def send_wrapped(message: dict[str, Any]) -> None:
            nonlocal buffer_mode, original_status, start_message, body_chunks
            mtype = message.get("type")
            if mtype == "http.response.start":
                status_code = int(message.get("status", 200))
                headers = MutableHeaders(scope=message)
                content_type = headers.get("content-type", "").lower()

                if is_cloud and status_code in _CLOUD_BLOCKED_STATUSES:
                    buffer_mode = "status"
                    original_status = status_code
                    start_message = dict(message)
                    body_chunks = []
                    return
                if (
                    self.rewrite_swagger_docs
                    and method == "GET"
                    and status_code == 200
                    and "text/html" in content_type
                    and "content-encoding" not in headers
                    and not _streamlit_owns_path(path)
                ):
                    buffer_mode = "swagger"
                    start_message = dict(message)
                    body_chunks = []
                    return
                await send(message)
                return

            if mtype == "http.response.body" and buffer_mode is not None:
                body_chunks.append(message.get("body", b""))
                if message.get("more_body", False):
                    return
                assert start_message is not None
                raw_body = b"".join(body_chunks)
                new_start = dict(start_message)
                new_headers = MutableHeaders(scope=new_start)

                if buffer_mode == "status":
                    try:
                        parsed = json.loads(raw_body.decode("utf-8"))
                        payload: dict[str, Any] = (
                            parsed if isinstance(parsed, dict) else {"detail": parsed}
                        )
                    except Exception:
                        payload = {"detail": raw_body.decode("utf-8", errors="replace")}
                    payload.setdefault("original_status", original_status)
                    if original_status == 401 and path.endswith("/token"):
                        payload.setdefault("error", "invalid_grant")
                        if "detail" in payload:
                            payload.setdefault("error_description", str(payload["detail"]))
                    out_body = json.dumps(payload).encode("utf-8")
                    new_start["status"] = 400
                    new_headers["content-type"] = "application/json"
                    new_headers["content-length"] = str(len(out_body))
                    if "www-authenticate" in new_headers:
                        del new_headers["www-authenticate"]
                else:
                    out_body = _inject_swagger_cloud_shim(raw_body)
                    if out_body is not raw_body:
                        new_headers["content-length"] = str(len(out_body))
                        if "etag" in new_headers:
                            del new_headers["etag"]
                        if "referrer-policy" not in new_headers:
                            new_headers["referrer-policy"] = "no-referrer"

                buffer_mode = None
                await send(new_start)
                await send({"type": "http.response.body", "body": out_body, "more_body": False})
                return

            await send(message)

        await self.app(effective_scope, receive, send_wrapped)


def cloud_proxy_middleware(
    *,
    cloud_proxy: bool | None = None,
    token_query_param: str | None = "access_token",
    rewrite_swagger_docs: bool = True,
) -> Middleware:
    """Return a Starlette ``Middleware`` wrapping FastAPI with :class:`CloudProxyMiddleware`."""
    return Middleware(
        CloudProxyMiddleware,
        cloud_proxy=cloud_proxy,
        token_query_param=token_query_param,
        rewrite_swagger_docs=rewrite_swagger_docs,
    )


def configure_fastapi(
    api: Any,
    *,
    cloud_proxy: bool | None = None,
    token_query_param: str | None = "access_token",
    rewrite_swagger_docs: bool = True,
) -> Any:
    """Add :class:`CloudProxyMiddleware` to a FastAPI/Starlette parent app idempotently.

    Use this when FastAPI owns ``/`` (``api.mount("/", streamlit_app)``) so
    FastAPI routes and ``/docs`` work behind Streamlit Community Cloud's
    ``/~/+/`` proxy as well as locally.
    """
    existing = getattr(api, "user_middleware", ())
    if not any(getattr(m, "cls", None) is CloudProxyMiddleware for m in existing):
        api.add_middleware(
            CloudProxyMiddleware,
            cloud_proxy=cloud_proxy,
            token_query_param=token_query_param,
            rewrite_swagger_docs=rewrite_swagger_docs,
        )
    return api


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


# Streamlit-owned paths that stay reachable when another app is mounted at "/".
# An API app's catch-all route must not shadow Streamlit's index, internals,
# auth endpoints or static shell files.
_STREAMLIT_ROOT_PREFIXES = (
    "/_stcore",
    "/media",
    "/component",
    "/static",
    "/auth",
    "/app/static",
)
_STREAMLIT_ROOT_FILES = frozenset(
    {"/oauth2callback", "/manifest.json", "/favicon.png", "/index.html"}
)


def _scope_route_path(scope: Mapping[str, Any]) -> str:
    path = str(scope.get("path", "/"))
    root_path = str(scope.get("root_path", "") or "")
    if root_path and path.startswith(root_path):
        remainder = path[len(root_path) :]
        if remainder == "":
            return ""
        if remainder.startswith("/"):
            return remainder
    return path


def _streamlit_owns_path(path: str) -> bool:
    if path in ("", "/") or path in _STREAMLIT_ROOT_FILES:
        return True
    return any(path == prefix or path.startswith(prefix + "/") for prefix in _STREAMLIT_ROOT_PREFIXES)


def _top_level_prefix(path: str) -> str | None:
    segment = path[1:].split("/", 1)[0] if path.startswith("/") else ""
    if not segment or "{" in segment or "}" in segment:
        return None
    return "/" + segment


class _RootMountRoute(BaseRoute):
    """Mount an ASGI app at ``/`` beside Streamlit, without shadowing it.

    Starlette's ``Mount("/", app)`` as a user route would be matched before
    Streamlit's index, health, WebSocket and static routes and hide the UI.
    This route is considered first too, but only claims a request when the
    mounted app has a matching route (or the path is under the same top-level
    prefix as one of its routes, so ``/api/missing`` still gets the API's JSON
    404 and FastAPI's ``/docs``/``/openapi.json`` are reachable). Everything
    else falls through to Streamlit: the parent keeps ``/`` and its reserved
    namespaces. Raw ASGI apps without ``routes`` handle every other path.
    """

    path = "/"

    def __init__(self, app: Any, name: str | None = None) -> None:
        routes = getattr(app, "routes", None)
        self._routes: list[Any] | None = list(routes) if routes is not None else None
        self.app = app if isinstance(app, CloudProxyMiddleware) else CloudProxyMiddleware(app)
        self.name = name
        prefixes: list[str] = []
        for route in self._routes or ():
            prefix = _top_level_prefix(str(getattr(route, "path", "") or ""))
            if prefix and prefix not in prefixes:
                prefixes.append(prefix)
        self._prefixes = tuple(prefixes)

    def _claims(self, scope: Mapping[str, Any]) -> bool:
        path = _scope_route_path(scope)
        if _streamlit_owns_path(path):
            return False
        if self._routes is None:
            return True
        child_scope = dict(scope)
        child_scope["path"] = path
        child_scope["root_path"] = ""
        for route in self._routes:
            match, _ = route.matches(child_scope)
            if match is not Match.NONE:
                return True
        return any(path == prefix or path.startswith(prefix + "/") for prefix in self._prefixes)

    def matches(self, scope: Mapping[str, Any]) -> tuple[Match, dict[str, Any]]:
        if scope.get("type") not in ("http", "websocket"):
            return Match.NONE, {}
        if not self._claims(scope):
            return Match.NONE, {}
        return Match.FULL, {"endpoint": self.app}

    async def handle(self, scope: Any, receive: Any, send: Any) -> None:
        await self.app(scope, receive, send)


def _streamlit_app_mount(
    self: Any,
    path: str,
    app: Any,
    name: str | None = None,
) -> None:
    """Mount another ASGI app (FastAPI, Starlette, ...) at ``path``.

    Mirrors ``FastAPI.mount(path, app, name=None)``/Starlette's ``mount`` so
    both topologies share one syntax::

        streamlit_app = stx.App("app.py")
        streamlit_app.mount("/", api)         # API routes beside Streamlit's
        streamlit_app.mount("/api", api)      # everything under /api

        api.mount("/", streamlit_app)         # FastAPI/Starlette parent

    Call ``mount()`` after constructing the app and before it handles its
    first request. Routes already registered keep precedence. Mounting at
    ``"/"`` keeps Streamlit's own routes first (``/``, static assets,
    ``/_stcore/*``, ``/media/*``, ``/component/*``, ``/static/*``, auth and
    ``/app/static/*``) and sends requests to the mounted app when it has a
    matching route, or under the top-level path prefix of one of its routes
    (so FastAPI's ``/docs``, ``/openapi.json`` and JSON 404s work). Importing
    ``stx`` adds this method to plain ``st.App`` too.
    """
    if getattr(self, "_starlette_app", None) is not None:
        raise RuntimeError(
            "mount() must be called before the Streamlit app handles its first request."
        )
    if not isinstance(path, str) or not path.startswith("/"):
        raise ValueError(f"mount path must start with '/', got {path!r}")
    mounted: BaseRoute
    if path.rstrip("/") == "":
        mounted = _RootMountRoute(app, name=name)
    else:
        wrapped: Any = app if isinstance(app, CloudProxyMiddleware) else CloudProxyMiddleware(app)
        mounted = Mount(path, app=wrapped, name=name)
    user_routes = getattr(self, "_user_routes", None)
    if not isinstance(user_routes, list):
        raise RuntimeError("This Streamlit App does not support mounting routes.")
    user_routes.append(mounted)
    validate = getattr(self, "_validate_routes", None)
    if callable(validate):
        try:
            validate()
        except Exception:
            user_routes.pop()
            raise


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


def health_payload(started_at: float | None = None) -> HealthPayload:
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


def _patch_fastapi_mount() -> None:
    """Automatically configure ``CloudProxyMiddleware`` when mounting ``st.App`` in FastAPI."""
    try:
        from fastapi import FastAPI
    except ImportError:  # pragma: no cover - FastAPI is optional
        return
    if getattr(FastAPI.mount, "_stx_cloud_patched", False):
        return
    orig_mount = FastAPI.mount

    def _stx_fastapi_mount(self: Any, path: str, app: Any, name: str | None = None) -> Any:
        if (
            _StreamlitApp is not None
            and isinstance(app, _StreamlitApp)
            and getattr(self, "middleware_stack", None) is None
        ):
            configure_fastapi(self)
        return orig_mount(self, path, app, name=name)

    _stx_fastapi_mount._stx_cloud_patched = True  # type: ignore[attr-defined]
    FastAPI.mount = _stx_fastapi_mount  # type: ignore[method-assign]


if _StreamlitApp is not None:
    if not hasattr(_StreamlitApp, "mount"):
        # Let plain `st.App(...)` (needed for `streamlit run` ASGI discovery)
        # use the same `.mount(path, app)` syntax as FastAPI/Starlette.
        _StreamlitApp.mount = _streamlit_app_mount
    _patch_fastapi_mount()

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

        def mount(self, path: str, app: Any, name: str | None = None) -> None:
            """Mount another ASGI app (e.g. FastAPI) at ``path``.

            Same call shape as ``api.mount(path, app)``; call before the app
            handles its first request. Existing routes keep precedence.
            ``app.mount("/", api)`` keeps Streamlit at ``/`` and serves the
            API's routes beside it (``/api/...``, ``/docs``, ...);
            ``app.mount("/api", api)`` serves the whole API under ``/api``.
            """
            _streamlit_app_mount(self, path, app, name=name)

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

        def mount(self, *args: Any, **kwargs: Any) -> None:
            raise RuntimeError(
                "stx.App.mount requires Streamlit's st.App, available in Streamlit >= 1.60. "
                "Upgrade Streamlit or run the script with `streamlit run` instead."
            )


__all__ = [
    "App",
    "CloudProxyMiddleware",
    "DEFAULT_SECURITY_HEADERS",
    "SecurityHeadersMiddleware",
    "browser_compat_middleware",
    "cloud_proxy_middleware",
    "configure_fastapi",
    "health_payload",
    "health_route",
    "security_headers_middleware",
    "standard_middleware",
    "standard_routes",
]
