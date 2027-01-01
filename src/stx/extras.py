"""Compatibility helpers mirroring ``extra-streamlit-components``.

``streamlit-stx`` ships its own versions of the five components from
``extra-streamlit-components`` (Router, CookieManager, TabBar, StepperBar and
BouncingImage). The classes/functions here keep the same call shapes so a file
can switch ``import extra_streamlit_components as stx`` to ``import stx``
without rewriting its component calls. See
``docs/migrating-extra-streamlit-components.md``.
"""

from __future__ import annotations

import datetime as _dt
import re
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from typing import Any
from urllib.parse import unquote

import streamlit as st

from . import _renderer
from ._renderer import invoke_callback, mount
from .components import stepper, tabs

__all__ = [
    "CookieManager",
    "Router",
    "TabBarItemData",
    "stepper_bar",
    "tab_bar",
]

_COOKIE_NAME_RE = re.compile(r"^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$")
_SAME_SITE_VALUES = {"strict", "lax", "none"}


def _normalize_route(route: Any) -> str:
    if not isinstance(route, str):
        raise TypeError(f"route must be a string, got {type(route).__name__}")
    text = route.strip()
    if not text:
        return "/"
    text = unquote(text)
    if not text.startswith("/"):
        text = "/" + text
    if len(text) > 1:
        text = text.rstrip("/") or "/"
    return text


# ---------------------------------------------------------------------------
# Router (query-parameter routing inside one script)
# ---------------------------------------------------------------------------


class Router:
    """Small query-parameter router compatible with extra-streamlit-components.

    Routes are callables keyed by path (``{"/": home, "/about": about}``).
    ``show_route_view()`` reads the ``?nav=`` query parameter (or the stored
    session route) and calls the matching route. Prefer native Streamlit
    ``st.navigation`` + ``st.Page`` for real multipage apps; ``Router`` exists
    for apps that already use the ``?nav=`` pattern.
    """

    def __init__(
        self,
        routes: Mapping[str, Callable[[], Any]],
        **kwargs: Any,
    ) -> None:
        default = kwargs.pop("default", None)
        query_param = kwargs.pop("query_param", "nav")
        if "key" in kwargs:
            kwargs.pop("key")
            st.warning(
                "No need for a key for initialization, this is not a rendered component."
            )
        if kwargs:
            unexpected = next(iter(kwargs))
            raise TypeError(f"Router got an unexpected keyword argument {unexpected!r}")
        if not isinstance(routes, Mapping):
            raise TypeError("routes must be a mapping of path -> callable")
        if not routes:
            raise ValueError("routes must not be empty")
        normalized: dict[str, Callable[[], Any]] = {}
        for raw_path, handler in routes.items():
            path = _normalize_route(raw_path)
            if path in normalized:
                raise ValueError(f"duplicate route: {path!r}")
            if not callable(handler):
                raise TypeError(f"route {path!r} must map to a callable")
            normalized[path] = handler
        if not isinstance(query_param, str) or not query_param.strip() or "=" in query_param:
            raise ValueError("query_param must be a non-empty string without '='")
        if default is not None:
            default_route = _normalize_route(default)
            if default_route not in normalized:
                raise ValueError(f"default route {default_route!r} is not in routes")
        else:
            default_route = "/" if "/" in normalized else next(iter(normalized))
        self.routes = normalized
        self.default_route = default_route
        self.query_param = query_param.strip()
        self._session_key = (
            "stx_router_route" if self.query_param == "nav" else f"stx_router_route_{self.query_param}"
        )

    # -- query/session helpers ------------------------------------------------

    def get_nav_query_param(self) -> str | None:
        """Return the decoded route from the URL query parameter, or ``None``."""
        try:
            raw = st.query_params.get(self.query_param)
        except Exception:
            return None
        if isinstance(raw, (list, tuple)):
            raw = raw[0] if raw else None
        if raw is None:
            return None
        return unquote(str(raw))

    def _session_route(self) -> str | None:
        try:
            value = st.session_state.get(self._session_key)
        except Exception:
            return None
        if isinstance(value, str) and value:
            return _normalize_route(value)
        return None

    def _store_session_route(self, route: str) -> None:
        try:
            st.session_state[self._session_key] = route
        except Exception:
            pass

    def _store_query_route(self, route: str) -> None:
        try:
            st.query_params[self.query_param] = route
        except Exception:
            pass

    def get_url_route(self) -> str | None:
        """Return the current route: URL query parameter first, then session state."""
        query = self.get_nav_query_param()
        if query:
            return _normalize_route(query)
        return self._session_route()

    # -- rendering/navigation -------------------------------------------------

    def show_route_view(self) -> Any:
        """Render the view for the current route and return its result.

        An unknown route falls back to the default route. The resolved route
        is kept in sync in the URL query parameter and session state.
        """
        route = self.get_url_route()
        if route is None or route not in self.routes:
            route = self.default_route
        self._store_session_route(route)
        query = self.get_nav_query_param()
        if query is None or _normalize_route(query) != route:
            self._store_query_route(route)
        handler = self.routes.get(route)
        if handler is None:
            return None
        return handler()

    def route(self, new_route: Any, *, rerun: bool = True) -> str:
        """Navigate to ``new_route`` (updates the query parameter and reruns)."""
        route = _normalize_route(new_route)
        self._store_session_route(route)
        self._store_query_route(route)
        if rerun and _renderer.has_script_run_context():
            st.rerun()
        return route


# ---------------------------------------------------------------------------
# CookieManager (browser cookies via the cookie_manager kit component)
# ---------------------------------------------------------------------------


def _validate_cookie_name(cookie: Any) -> str:
    if not isinstance(cookie, str):
        raise TypeError(f"cookie name must be a string, got {type(cookie).__name__}")
    if not _COOKIE_NAME_RE.fullmatch(cookie):
        raise ValueError(f"invalid cookie name: {cookie!r}")
    return cookie


def _cookie_options(
    *,
    path: str = "/",
    expires_at: _dt.datetime | _dt.date | str | None = None,
    max_age: float | int | None = None,
    domain: str | None = None,
    secure: bool | None = None,
    same_site: bool | str | None = "strict",
) -> dict[str, Any]:
    if not isinstance(path, str) or not path.startswith("/"):
        raise ValueError("path must be a string starting with '/'")
    options: dict[str, Any] = {"path": path}
    if expires_at is None:
        expires_at = _dt.datetime.now() + _dt.timedelta(days=1)
    if isinstance(expires_at, _dt.datetime):
        options["expires"] = expires_at.isoformat()
    elif isinstance(expires_at, _dt.date):
        options["expires"] = _dt.datetime.combine(expires_at, _dt.time()).isoformat()
    elif isinstance(expires_at, str):
        text = expires_at.strip()
        if not text:
            raise ValueError("expires_at must not be an empty string")
        options["expires"] = text
    else:
        raise TypeError("expires_at must be a datetime, date, ISO string, or None")
    if max_age is not None:
        if isinstance(max_age, bool) or not isinstance(max_age, (int, float)):
            raise TypeError("max_age must be a number of seconds or None")
        if max_age < 0:
            raise ValueError("max_age must be >= 0")
        options["max_age"] = max_age
    if domain is not None:
        if not isinstance(domain, str) or not domain.strip():
            raise ValueError("domain must be a non-empty string or None")
        options["domain"] = domain
    if secure is not None:
        if not isinstance(secure, bool):
            raise TypeError("secure must be a bool or None")
        options["secure"] = secure
    if same_site is not None and same_site is not False:
        if same_site is True:
            normalized_same_site = "strict"
        elif isinstance(same_site, str) and same_site.lower() in _SAME_SITE_VALUES:
            normalized_same_site = same_site.lower()
        else:
            raise ValueError("same_site must be 'strict', 'lax', 'none', True, False, or None")
        options["same_site"] = normalized_same_site
    return options


class CookieManager:
    """Client-side browser cookie store compatible with extra-streamlit-components.

    Uses the bundled ``cookie_manager`` Component V2 kind (``document.cookie``)
    with the same ``get`` / ``set`` / ``batch_set`` / ``delete`` / ``get_all``
    API. Values are JSON-serialised like universal-cookie; HttpOnly cookies are
    never visible to JavaScript, and Community Cloud strips incoming ``Cookie``
    headers before requests reach your app, so do not use this for auth there.
    """

    def __init__(self, key: str = "init") -> None:
        self.cookies: dict[str, Any] = {}
        self._last_mount_key: str | None = None
        self._base_mount_key: str | None = None
        self._cache_key: str | None = None
        browser = self._mount("getAll", key=key)
        self._base_mount_key = self._last_mount_key
        if self._base_mount_key is None or not _renderer.has_script_run_context():
            self.cookies = dict(browser)
            return
        self._cache_key = f"__stx_cookie_manager__{self._base_mount_key}"
        cache = st.session_state.get(self._cache_key)
        last_browser = cache.get("browser") if isinstance(cache, Mapping) else None
        snapshot = cache.get("cookies") if isinstance(cache, Mapping) else None
        if not isinstance(snapshot, Mapping):
            snapshot = {}
        if last_browser is None or dict(last_browser) != dict(browser):
            snapshot = dict(browser)
            self._save_snapshot(dict(browser), dict(snapshot))
        self.cookies = dict(snapshot)

    def _save_snapshot(self, browser: Mapping[str, Any], snapshot: Mapping[str, Any]) -> None:
        if self._cache_key is None or not _renderer.has_script_run_context():
            return
        try:
            st.session_state[self._cache_key] = {
                "browser": dict(browser),
                "cookies": dict(snapshot),
            }
        except Exception:
            pass

    def _remember_snapshot(self) -> None:
        if self._cache_key is None or not _renderer.has_script_run_context():
            return
        cache = st.session_state.get(self._cache_key)
        browser = cache.get("browser") if isinstance(cache, Mapping) else {}
        self._save_snapshot(browser if isinstance(browser, Mapping) else {}, self.cookies)

    def _mount(
        self,
        method: str,
        *,
        key: str | int | None,
        cookie: str | None = None,
        value: Any = None,
        options: Mapping[str, Any] | None = None,
    ) -> dict[str, Any]:
        mount_key, result = mount(
            "cookie_manager",
            props={
                "method": method,
                "cookie": cookie,
                "value": value,
                "options": dict(options) if options is not None else None,
            },
            state={"cookies": dict(self.cookies)},
            state_callbacks={"cookies": None},
            key=key,
            width="content",
            height=0,
        )
        self._last_mount_key = mount_key
        returned = result.get("cookies")
        return dict(returned) if isinstance(returned, Mapping) else {}

    def get(self, cookie: str) -> Any:
        """Return a cookie value already loaded by ``__init__`` / ``get_all``."""
        if not isinstance(cookie, str):
            raise TypeError(f"cookie name must be a string, got {type(cookie).__name__}")
        return self.cookies.get(cookie)

    def set(  # noqa: A003 - matches extra-streamlit-components API
        self,
        cookie: str,
        val: Any,
        key: str = "set",
        path: str = "/",
        expires_at: _dt.datetime | _dt.date | str | None = None,
        max_age: float | int | None = None,
        domain: str | None = None,
        secure: bool | None = None,
        same_site: bool | str | None = "strict",
    ) -> None:
        """Set a browser cookie (expires in one day by default)."""
        if cookie is None or cookie == "":  # type: ignore[comparison-overlap]
            return
        name = _validate_cookie_name(cookie)
        if not isinstance(val, (str, int, float, bool)):
            raise TypeError(
                f"cookie value must be a string, number, or bool, got {type(val).__name__}"
            )
        options = _cookie_options(
            path=path,
            expires_at=expires_at,
            max_age=max_age,
            domain=domain,
            secure=secure,
            same_site=same_site,
        )
        self._mount("set", key=key, cookie=name, value=val, options=options)
        self.cookies[name] = val
        self._remember_snapshot()

    def batch_set(
        self,
        cookies: Mapping[str, Any],
        path: str = "/",
        expires_at: _dt.datetime | _dt.date | str | None = None,
        max_age: float | int | None = None,
        domain: str | None = None,
        secure: bool | None = None,
        same_site: bool | str | None = "strict",
    ) -> None:
        """Set several cookies, mirroring the extra-streamlit-components helper."""
        if not isinstance(cookies, Mapping):
            raise TypeError("cookies must be a mapping of name -> value")
        for i, (cookie, val) in enumerate(cookies.items()):
            self.set(
                cookie,
                val,
                f"set_{i}",
                path,
                expires_at,
                max_age,
                domain,
                secure,
                same_site,
            )

    def delete(
        self,
        cookie: str,
        key: str = "delete",
        *,
        path: str = "/",
        domain: str | None = None,
        secure: bool | None = None,
        same_site: bool | str | None = "strict",
    ) -> None:
        """Delete a browser cookie."""
        if cookie is None or cookie == "":  # type: ignore[comparison-overlap]
            return
        name = _validate_cookie_name(cookie)
        options = _cookie_options(
            path=path,
            expires_at="Thu, 01 Jan 1970 00:00:00 GMT",
            max_age=0,
            domain=domain,
            secure=secure,
            same_site=same_site,
        )
        self._mount("delete", key=key, cookie=name, options=options)
        self.cookies.pop(name, None)
        self._remember_snapshot()

    def get_all(self, key: str = "get_all") -> dict[str, Any]:
        """Refresh and return all readable browser cookies as a dict."""
        self._mount("getAll", key=key)
        return dict(self.cookies)


# ---------------------------------------------------------------------------
# TabBar compatibility
# ---------------------------------------------------------------------------


@dataclass(frozen=True, order=True, unsafe_hash=True)
class TabBarItemData:
    """Tab item matching extra-streamlit-components' ``TabBarItemData``."""

    id: int | float | str
    title: str
    description: str = ""

    def to_dict(self) -> dict[str, Any]:
        return {"id": self.id, "title": self.title, "description": self.description}


def _convert_tab_result(value: Any, return_type: Any) -> Any:
    if return_type is str:
        return str(value)
    if return_type is int:
        try:
            return int(value)
        except (TypeError, ValueError):
            return value
    if return_type is float:
        try:
            return float(value)
        except (TypeError, ValueError):
            return value
    return value


def _tab_bar_items(data: Sequence[Any]) -> list[dict[str, Any]]:
    if isinstance(data, (str, bytes)) or not isinstance(data, Sequence):
        raise TypeError("data must be a sequence of TabBarItemData or dicts")
    items: list[dict[str, Any]] = []
    for i, raw in enumerate(data):
        if isinstance(raw, TabBarItemData):
            item = raw.to_dict()
        elif isinstance(raw, Mapping):
            if "id" not in raw:
                raise ValueError(f"tab_bar item {i}: missing 'id'")
            item = {
                "id": raw["id"],
                "title": raw.get("title", raw.get("label", raw["id"])),
                "description": raw.get("description", ""),
            }
        else:
            to_dict = getattr(raw, "to_dict", None)
            if not callable(to_dict):
                raise TypeError(
                    f"tab_bar item {i}: expected TabBarItemData, dict, or object with to_dict()"
                )
            item = dict(to_dict())
        option: dict[str, Any] = {
            "label": str(item.get("title", item["id"])),
            "value": str(item["id"]),
        }
        if item.get("description"):
            option["description"] = str(item["description"])
        if item.get("disabled"):
            option["disabled"] = True
        if item.get("icon") is not None:
            option["icon"] = str(item["icon"])
        items.append(option)
    return items


def tab_bar(
    data: Sequence[Any],
    default: Any = None,
    return_type: Any = str,
    key: str | int | None = None,
    *,
    on_change: Callable[..., Any] | None = None,
    variant: str = "line",
    label: str | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> Any:
    """Drop-in replacement for ``extra_streamlit_components.tab_bar``.

    Accepts ``TabBarItemData`` items and returns the selected item's ``id``
    converted with ``return_type`` (``str``, ``int``, or ``float``). Built on
    :func:`stx.tabs`, so it also supports ``on_change``, ``variant`` and
    ``label``.
    """
    options = _tab_bar_items(data)
    selected = None if default is None else str(default)

    callback: Callable[..., Any] | None = None
    if on_change is not None:
        def callback(value: Any) -> None:
            invoke_callback(on_change, _convert_tab_result(value, return_type))

    raw = tabs(
        options,
        value=selected,
        on_change=callback,
        variant=variant,
        label=label,
        key=key,
        width=width,
        height=height,
    )
    return _convert_tab_result(raw, return_type)


# ---------------------------------------------------------------------------
# StepperBar compatibility
# ---------------------------------------------------------------------------


def stepper_bar(
    steps: Sequence[Any],
    is_vertical: bool = False,
    lock_sequence: bool = True,
    default: int = 0,
    *,
    key: str | int | None = None,
) -> int:
    """Drop-in replacement for ``extra_streamlit_components.stepper_bar``.

    ``steps`` are labels; returns the zero-based active step index. Built on
    :func:`stx.stepper` with ``linear=lock_sequence``, so when
    ``lock_sequence=True`` only the next step and already-reached earlier
    steps are clickable.
    """
    if isinstance(steps, (str, bytes)) or not isinstance(steps, Sequence):
        raise TypeError("steps must be a sequence of step labels")
    labels = [str(step) for step in steps]
    if isinstance(default, bool) or not isinstance(default, int):
        raise TypeError("default must be an integer step index")
    if labels:
        if default < 0 or default >= len(labels):
            raise ValueError(f"default must be between 0 and {len(labels) - 1}, got {default}")
    elif default != 0:
        raise ValueError("default must be 0 when steps is empty")
    items = [{"label": label, "value": str(i)} for i, label in enumerate(labels)]
    raw = stepper(
        items,
        value=str(default),
        clickable=True,
        linear=bool(lock_sequence),
        orientation="vertical" if is_vertical else "horizontal",
        key=key,
    )
    try:
        return int(raw)
    except (TypeError, ValueError):
        return default
