"""Tests for ``stx.App``, the health endpoint and security headers."""

from __future__ import annotations

import asyncio
import json
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from contextlib import contextmanager
from pathlib import Path
from typing import Any

import pytest
import streamlit as st
from starlette.middleware import Middleware
from starlette.responses import JSONResponse, PlainTextResponse
from starlette.routing import Match, Mount, Route

import stx
from stx import app as app_module

# ---------------------------------------------------------------------------
# Pure helpers
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "path",
    ["/healthz", "/health", "/api/healthz", "/healthz.json", "/ready"],
)
def test_validate_health_path_accepts_clean_paths(path: str) -> None:
    assert app_module._validate_health_path(path) == path


@pytest.mark.parametrize(
    "path",
    [
        None,
        123,
        "",
        "healthz",
        "/",
        "/healthz?probe=1",
        "/healthz#frag",
        "/healthz/",
        "/_stcore/health",
        "/_stcore",
        "/media/file.png",
        "/media",
        "/component/foo",
        "/static/app.js",
        "/static",
    ],
)
def test_validate_health_path_rejects_bad_paths(path: Any) -> None:
    with pytest.raises(ValueError):
        app_module._validate_health_path(path)


def test_resolve_headers() -> None:
    assert app_module._resolve_headers(True) == {
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin",
        "x-frame-options": "SAMEORIGIN",
    }
    assert app_module._resolve_headers(False) is None
    assert app_module._resolve_headers({"X-Robots-Tag": "noindex", "A": 1}) == {
        "X-Robots-Tag": "noindex",
        "A": "1",
    }
    with pytest.raises(TypeError):
        app_module._resolve_headers("yes")  # type: ignore[arg-type]


def test_health_payload_shape() -> None:
    started = time.monotonic() - 2.5
    payload = app_module.health_payload(started)
    assert set(payload) == {
        "status",
        "service",
        "version",
        "streamlit",
        "uptime_seconds",
    }
    assert payload["status"] == "ok"
    assert payload["service"] == "streamlit-stx"
    assert payload["version"] == stx.__version__
    assert payload["streamlit"] == st.__version__
    assert payload["uptime_seconds"] >= 2.5
    assert app_module.health_payload()["uptime_seconds"] >= 0


def test_health_payload_does_not_expose_configuration() -> None:
    body = json.dumps(app_module.health_payload())
    assert "secret" not in body.lower()
    assert "password" not in body.lower()
    assert "token" not in body.lower()


def test_health_route_is_get_only_and_serves_json() -> None:
    route = app_module.health_route()
    assert isinstance(route, Route)
    assert route.path == "/healthz"
    assert route.methods == {"GET", "HEAD"}
    assert route.name == "stx_healthz"

    async def call() -> JSONResponse:
        return await route.endpoint(None)

    response = asyncio.run(call())
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    assert json.loads(response.body)["status"] == "ok"

    with pytest.raises(ValueError):
        app_module.health_route("/_stcore/health")


# ---------------------------------------------------------------------------
# Helpers for plain st.App (keeps app = st.App(...) detectable by streamlit run)
# ---------------------------------------------------------------------------


def test_standard_helpers_are_exported_at_top_level() -> None:
    assert stx.standard_routes is app_module.standard_routes
    assert stx.standard_middleware is app_module.standard_middleware
    assert stx.security_headers_middleware is app_module.security_headers_middleware
    assert stx.browser_compat_middleware is app_module.browser_compat_middleware
    for name in (
        "standard_routes",
        "standard_middleware",
        "security_headers_middleware",
        "browser_compat_middleware",
    ):
        assert name in stx.__all__


def test_security_headers_middleware_helper() -> None:
    middleware = stx.security_headers_middleware()
    assert isinstance(middleware, Middleware)
    assert middleware.cls is app_module.SecurityHeadersMiddleware
    assert middleware.args == ()
    assert middleware.kwargs == {"headers": dict(app_module.DEFAULT_SECURITY_HEADERS)}

    custom = stx.security_headers_middleware({"X-Robots-Tag": "noindex"})
    assert custom is not None
    assert custom.kwargs == {"headers": {"X-Robots-Tag": "noindex"}}

    assert stx.security_headers_middleware(False) is None
    with pytest.raises(TypeError):
        stx.security_headers_middleware("strict")  # type: ignore[arg-type]


def test_browser_compat_middleware_helper() -> None:
    middleware = stx.browser_compat_middleware()
    assert isinstance(middleware, Middleware)
    assert middleware.cls is app_module.BrowserCompatMiddleware
    assert middleware.args == ()
    assert middleware.kwargs == {}


def test_standard_routes_prepends_health_endpoint_without_mutating_input() -> None:
    async def ready(request: Any) -> PlainTextResponse:
        return PlainTextResponse("ready")

    user_route = Route("/ready", ready, methods=["GET"])
    original = [user_route]
    routes = stx.standard_routes(original)

    assert original == [user_route]
    assert [route.path for route in routes] == ["/healthz", "/ready"]
    assert routes[1] is user_route

    health = routes[0]
    assert health.name == "stx_healthz"
    response = asyncio.run(health.endpoint(None))
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    payload = json.loads(response.body)
    assert payload["status"] == "ok"
    assert payload["version"] == stx.__version__

    # Empty/None inputs and custom paths.
    assert [route.path for route in stx.standard_routes()] == ["/healthz"]
    assert [route.path for route in stx.standard_routes(())] == ["/healthz"]
    custom = stx.standard_routes([user_route], healthz_path="/api/ready")
    assert [route.path for route in custom] == ["/api/ready", "/ready"]


def test_standard_routes_respects_existing_health_route_and_disable_option() -> None:
    async def custom_health(request: Any) -> JSONResponse:
        return JSONResponse({"status": "custom"})

    route = Route("/healthz", custom_health, methods=["GET"])
    assert stx.standard_routes([route]) == [route]
    prefixed = stx.standard_routes([route], healthz_path="/livez")
    assert [r.path for r in prefixed] == ["/livez", "/healthz"]
    assert prefixed[0].name == "stx_healthz"
    assert prefixed[1] is route

    assert stx.standard_routes([], healthz=False, healthz_path="not-used") == []
    with pytest.raises(ValueError):
        stx.standard_routes([], healthz_path="/_stcore/health")
    with pytest.raises(ValueError):
        stx.standard_routes([], healthz_path="healthz")


def test_standard_middleware_order_and_options() -> None:
    user_middleware = Middleware(lambda app: app)  # type: ignore[arg-type]

    defaults = stx.standard_middleware([user_middleware])
    assert len(defaults) == 3
    assert defaults[0].cls is app_module.SecurityHeadersMiddleware
    assert defaults[0].kwargs == {"headers": dict(app_module.DEFAULT_SECURITY_HEADERS)}
    assert defaults[1] is user_middleware
    assert defaults[2].cls is app_module.BrowserCompatMiddleware

    no_user = stx.standard_middleware()
    assert [m.cls for m in no_user] == [
        app_module.SecurityHeadersMiddleware,
        app_module.BrowserCompatMiddleware,
    ]

    no_security = stx.standard_middleware([user_middleware], security_headers=False)
    assert no_security[0] is user_middleware
    assert no_security[1].cls is app_module.BrowserCompatMiddleware

    no_compat = stx.standard_middleware([user_middleware], browser_compat=False)
    assert no_compat[0].cls is app_module.SecurityHeadersMiddleware
    assert no_compat[1] is user_middleware

    bare = stx.standard_middleware(
        [user_middleware], security_headers=False, browser_compat=False
    )
    assert bare == [user_middleware]

    custom = stx.standard_middleware(
        [user_middleware], security_headers={"X-Robots-Tag": "noindex"}
    )
    assert custom[0].kwargs == {"headers": {"X-Robots-Tag": "noindex"}}

    with pytest.raises(TypeError):
        stx.standard_middleware(browser_compat="yes")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.standard_middleware(security_headers="strict")  # type: ignore[arg-type]


def test_mount_is_available_on_plain_and_stx_app(tmp_path: Path) -> None:
    page = tmp_path / "page.py"
    page.write_text("import streamlit as st\nst.title('mounted')\n", encoding="utf-8")

    async def sub_app(scope: Any, receive: Any, send: Any) -> None:  # pragma: no cover
        pass

    for factory in (st.App, stx.App):
        instance = factory(page)
        assert callable(getattr(instance, "mount", None))
        instance.mount("/api", sub_app, name="api-sub")
        mounts = [route for route in instance._user_routes if isinstance(route, Mount)]
        assert [route.path for route in mounts] == ["/api"]
        assert mounts[0].name == "api-sub"


def test_mount_validates_paths_and_requires_pre_start(tmp_path: Path) -> None:
    page = tmp_path / "page.py"
    page.write_text("import streamlit as st\nst.title('mounted')\n", encoding="utf-8")

    async def sub_app(scope: Any, receive: Any, send: Any) -> None:  # pragma: no cover
        pass

    instance = stx.App(page)
    before = list(instance._user_routes)
    with pytest.raises(ValueError, match="must start with"):
        instance.mount("api", sub_app)
    with pytest.raises(ValueError, match="reserved Streamlit route prefix"):
        instance.mount("/_stcore/evil", sub_app)
    assert instance._user_routes == before

    instance._starlette_app = object()
    with pytest.raises(RuntimeError, match="before the Streamlit app handles"):
        instance.mount("/api", sub_app)


def _match_scope(path: str, *, method: str = "GET", kind: str = "http") -> dict[str, Any]:
    scope: dict[str, Any] = {
        "type": kind,
        "path": path,
        "root_path": "",
        "headers": [],
        "query_string": b"",
    }
    if kind == "http":
        scope["method"] = method
    return scope


def test_mount_at_root_delegates_api_paths_and_keeps_streamlit_paths(tmp_path: Path) -> None:
    from starlette.applications import Starlette

    async def ok(request: Any) -> JSONResponse:  # pragma: no cover - matching only
        return JSONResponse({"ok": True})

    api = Starlette(routes=[Route("/api/health", ok), Route("/api/items", ok)])
    page = tmp_path / "page.py"
    page.write_text("import streamlit as st\nst.title('root mounted')\n", encoding="utf-8")

    instance = stx.App(page)
    instance.mount("/", api, name="api")
    # The standard /healthz route is registered before the root mount.
    assert instance._user_routes[0].path == "/healthz"
    root_route = instance._user_routes[-1]
    assert root_route.path == "/"
    assert root_route.name == "api"
    assert not isinstance(root_route, Mount)

    for path in ("/api/health", "/api/items", "/api/missing"):
        assert root_route.matches(_match_scope(path))[0] is Match.FULL, path
    # A path match with the wrong method still reaches the API for its 405.
    assert root_route.matches(_match_scope("/api/health", method="POST"))[0] is Match.FULL

    for path in (
        "/",
        "/healthz",
        "/_stcore/health",
        "/_stcore",
        "/media/file.png",
        "/component/thing",
        "/static/js/main.js",
        "/app/static/file.txt",
        "/auth/login",
        "/oauth2callback",
        "/manifest.json",
        "/favicon.png",
        "/unclaimed",
    ):
        assert root_route.matches(_match_scope(path))[0] is Match.NONE, path


def test_mount_at_root_supports_fastapi_docs_and_api_404_prefix(tmp_path: Path) -> None:
    pytest.importorskip("fastapi")
    from fastapi import FastAPI

    api = FastAPI()

    @api.get("/api/health")
    def api_health() -> dict[str, bool]:  # pragma: no cover - matching only
        return {"ok": True}

    page = tmp_path / "page.py"
    page.write_text("import streamlit as st\nst.title('root mounted')\n", encoding="utf-8")
    instance = stx.App(page)
    instance.mount("/", api)
    root_route = instance._user_routes[-1]

    for path in ("/api/health", "/api/missing", "/docs", "/openapi.json", "/redoc"):
        assert root_route.matches(_match_scope(path))[0] is Match.FULL, path
    assert root_route.matches(_match_scope("/"))[0] is Match.NONE
    assert root_route.matches(_match_scope("/healthz"))[0] is Match.NONE


def test_mount_at_root_api_catch_all_does_not_shadow_streamlit_namespaces(tmp_path: Path) -> None:
    from starlette.applications import Starlette

    async def catch_all(request: Any) -> JSONResponse:  # pragma: no cover - matching only
        return JSONResponse({"ok": True})

    api = Starlette(routes=[Route("/{path:path}", catch_all)])
    page = tmp_path / "page.py"
    page.write_text("import streamlit as st\nst.title('root mounted')\n", encoding="utf-8")
    instance = stx.App(page)
    instance.mount("/", api)
    root_route = instance._user_routes[-1]

    # The catch-all still serves ordinary API paths...
    assert root_route.matches(_match_scope("/api/anything"))[0] is Match.FULL
    # ...but Streamlit's index, internals, auth and static shell stay reachable.
    for path in (
        "/",
        "/_stcore/health",
        "/media/file.png",
        "/component/thing",
        "/static/js/main.js",
        "/app/static/file.txt",
        "/auth/login",
        "/oauth2callback",
        "/manifest.json",
        "/favicon.png",
    ):
        assert root_route.matches(_match_scope(path))[0] is Match.NONE, path


def test_mount_at_root_raw_asgi_app_handles_non_streamlit_paths(tmp_path: Path) -> None:
    async def raw_app(scope: Any, receive: Any, send: Any) -> None:  # pragma: no cover
        pass

    page = tmp_path / "page.py"
    page.write_text("import streamlit as st\nst.title('root mounted')\n", encoding="utf-8")
    instance = stx.App(page)
    instance.mount("/", raw_app)
    root_route = instance._user_routes[-1]

    assert root_route.matches(_match_scope("/api/anything"))[0] is Match.FULL
    assert root_route.matches(_match_scope("/healthz"))[0] is Match.FULL
    for path in ("/", "/_stcore/health", "/static/js/main.js", "/manifest.json"):
        assert root_route.matches(_match_scope(path))[0] is Match.NONE, path


# ---------------------------------------------------------------------------
# Pure-ASGI middleware
# ---------------------------------------------------------------------------


def _run_middleware(
    headers: dict[str, str] | None,
    scope: dict[str, Any],
    start: dict[str, Any],
    inner: Any = None,
) -> list[dict[str, Any]]:
    sent: list[dict[str, Any]] = []

    async def default_app(inner_scope: dict[str, Any], receive: Any, send: Any) -> None:
        await send(dict(start))
        await send({"type": "http.response.body", "body": b"ok"})

    async def receive() -> dict[str, Any]:
        return {"type": "http.request", "body": b"", "more_body": False}

    async def send(message: dict[str, Any]) -> None:
        sent.append(message)

    middleware = app_module.SecurityHeadersMiddleware(inner or default_app, headers=headers)
    asyncio.run(middleware(scope, receive, send))
    return sent


def test_middleware_adds_headers_on_http() -> None:
    sent = _run_middleware(
        None,
        {"type": "http"},
        {"type": "http.response.start", "status": 200, "headers": []},
    )
    start = sent[0]
    headers = {k.decode().lower(): v.decode() for k, v in start["headers"]}
    assert headers["x-content-type-options"] == "nosniff"
    assert headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert headers["x-frame-options"] == "SAMEORIGIN"
    # The body message is untouched.
    assert sent[1] == {"type": "http.response.body", "body": b"ok"}


def test_middleware_never_overwrites_existing_headers() -> None:
    start = {
        "type": "http.response.start",
        "status": 200,
        "headers": [
            (b"x-frame-options", b"DENY"),
            (b"content-type", b"application/json"),
        ],
    }
    sent = _run_middleware(
        {"X-Frame-Options": "SAMEORIGIN", "X-Custom": "1"},
        {"type": "http"},
        start,
    )
    raw_headers = sent[0]["headers"]
    values = [(k.decode().lower(), v.decode()) for k, v in raw_headers]
    assert values.count(("x-frame-options", "DENY")) == 1
    assert ("x-frame-options", "SAMEORIGIN") not in values
    assert ("x-custom", "1") in values
    assert ("content-type", "application/json") in values


def test_middleware_passes_websockets_and_lifespan_through() -> None:
    seen: list[str] = []

    async def passthrough(scope: dict[str, Any], receive: Any, send: Any) -> None:
        seen.append(scope["type"])
        if scope["type"] == "websocket":
            await send({"type": "websocket.accept"})
        else:
            await send({"type": "lifespan.startup.complete"})

    ws_sent = _run_middleware(None, {"type": "websocket"}, {}, inner=passthrough)
    lifespan_sent = _run_middleware(None, {"type": "lifespan"}, {}, inner=passthrough)

    assert seen == ["websocket", "lifespan"]
    assert ws_sent == [{"type": "websocket.accept"}]
    assert lifespan_sent == [{"type": "lifespan.startup.complete"}]


# ---------------------------------------------------------------------------
# stx.App configuration (unit, without starting Streamlit's runtime)
# ---------------------------------------------------------------------------


def test_app_subclasses_streamlit_app() -> None:
    assert issubclass(app_module.App, st.App)
    assert app_module.App.__module__ == "stx.app"


def test_app_injects_health_route_and_middleware_and_forwards_arguments(monkeypatch: pytest.MonkeyPatch) -> None:
    recorded: dict[str, Any] = {}

    def fake_init(self: Any, script_path: Any, **kwargs: Any) -> None:
        recorded["script_path"] = script_path
        recorded.update(kwargs)

    monkeypatch.setattr(app_module._StreamlitApp, "__init__", fake_init)

    async def custom(request: Any) -> PlainTextResponse:
        return PlainTextResponse("ok")

    user_route = Route("/ready-check", custom, methods=["GET"])
    user_middleware = Middleware(lambda app: app)  # type: ignore[arg-type]
    secrets = {"api": {"token": "x"}}

    async def lifespan(app: Any) -> Any:  # pragma: no cover - not invoked
        yield

    def on_error(exc: Exception) -> bool:
        return False

    handlers = {404: custom}
    app = app_module.App(
        "main.py",
        secrets=secrets,
        lifespan=lifespan,
        routes=[user_route],
        middleware=[user_middleware],
        on_script_error=on_error,
        exception_handlers=handlers,
        debug=True,
    )

    assert recorded["script_path"] == "main.py"
    assert recorded["secrets"] is secrets
    assert recorded["lifespan"] is lifespan
    assert recorded["on_script_error"] is on_error
    assert recorded["exception_handlers"] is handlers
    assert recorded["debug"] is True

    routes = recorded["routes"]
    assert [r.path for r in routes] == ["/healthz", "/ready-check"]
    # The injected health route is ours and calls this instance.
    health_route = routes[0]
    assert health_route.name == "stx_healthz"
    response = asyncio.run(health_route.endpoint(None))
    assert response.status_code == 200
    assert json.loads(response.body)["status"] == "ok"
    assert app.healthz_path == "/healthz"

    middleware = recorded["middleware"]
    assert len(middleware) == 3
    assert middleware[0].cls is app_module.SecurityHeadersMiddleware
    assert middleware[0].args == ()
    assert middleware[0].kwargs == {"headers": dict(app_module.DEFAULT_SECURITY_HEADERS)}
    assert middleware[1] is user_middleware
    assert middleware[2].cls is app_module.BrowserCompatMiddleware
    assert middleware[2].args == ()
    assert middleware[2].kwargs == {}


def test_app_user_route_with_same_health_path_wins(monkeypatch: pytest.MonkeyPatch) -> None:
    recorded: dict[str, Any] = {}
    monkeypatch.setattr(
        app_module._StreamlitApp,
        "__init__",
        lambda self, script_path, **kwargs: recorded.update(kwargs),
    )

    async def custom_health(request: Any) -> JSONResponse:
        return JSONResponse({"status": "custom"})

    route = Route("/healthz", custom_health, methods=["GET"])
    app = app_module.App("main.py", routes=[route])
    assert recorded["routes"] == [route]
    assert app.healthz_path == "/healthz"


def test_app_custom_health_path_and_disabled_options(monkeypatch: pytest.MonkeyPatch) -> None:
    recorded: list[dict[str, Any]] = []
    monkeypatch.setattr(
        app_module._StreamlitApp,
        "__init__",
        lambda self, script_path, **kwargs: recorded.append(kwargs),
    )

    app = app_module.App("main.py", healthz_path="/api/ready", security_headers=False)
    assert [r.path for r in recorded[0]["routes"]] == ["/api/ready"]
    assert [m.cls for m in recorded[0]["middleware"]] == [app_module.BrowserCompatMiddleware]
    assert app.healthz_path == "/api/ready"

    app2 = app_module.App("main.py", healthz=False)
    assert recorded[1]["routes"] == []
    assert recorded[1]["middleware"][0].cls is app_module.SecurityHeadersMiddleware
    assert recorded[1]["middleware"][1].cls is app_module.BrowserCompatMiddleware
    assert app2.healthz_path is None

    app3 = app_module.App("main.py", security_headers={"X-Robots-Tag": "noindex"})
    assert recorded[2]["middleware"][0].kwargs == {"headers": {"X-Robots-Tag": "noindex"}}
    assert app3.healthz_path == "/healthz"

    # Browser compatibility injection can be turned off explicitly.
    app4 = app_module.App(
        "main.py", security_headers=False, browser_compat=False
    )
    assert recorded[3]["middleware"] == []
    assert app4.browser_compat is False
    assert app4.healthz_path == "/healthz"


def test_app_validates_options_before_calling_streamlit(monkeypatch: pytest.MonkeyPatch) -> None:
    called: list[bool] = []
    monkeypatch.setattr(
        app_module._StreamlitApp,
        "__init__",
        lambda self, script_path, **kwargs: called.append(True),
    )

    with pytest.raises(ValueError):
        app_module.App("main.py", healthz_path="/_stcore/health")
    with pytest.raises(ValueError):
        app_module.App("main.py", healthz_path="healthz")
    with pytest.raises(TypeError):
        app_module.App("main.py", security_headers="strict")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        app_module.App("main.py", browser_compat="yes")  # type: ignore[arg-type]
    assert called == []

    # Invalid healthz_path is ignored when healthz=False (no endpoint is added).
    app = app_module.App("main.py", healthz=False, healthz_path="not-used")
    assert called == [True]
    assert app.healthz_path is None


def test_callable_entrypoint_is_rejected_with_guidance_on_old_streamlit(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    recorded: list[Any] = []
    monkeypatch.setattr(app_module._StreamlitApp, "__init__", lambda self, script_path, **kw: recorded.append(script_path))
    monkeypatch.setattr(app_module, "_CALLABLE_ENTRYPOINTS_SUPPORTED", False)

    with pytest.raises(TypeError, match=r"require Streamlit >= 1\.69"):
        app_module.App(lambda: None)
    assert recorded == []

    # Script paths keep working on every supported Streamlit version.
    app_module.App("main.py")
    assert recorded == ["main.py"]


# ---------------------------------------------------------------------------
# Browser compatibility middleware (Iterator Helpers polyfill injection)
# ---------------------------------------------------------------------------


def _run_compat_middleware(
    scope: dict[str, Any], messages: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    sent: list[dict[str, Any]] = []

    async def inner(inner_scope: dict[str, Any], receive: Any, send: Any) -> None:
        for message in messages:
            await send(message)

    async def receive() -> dict[str, Any]:
        return {"type": "http.request", "body": b"", "more_body": False}

    async def send(message: dict[str, Any]) -> None:
        sent.append(message)

    middleware = app_module.BrowserCompatMiddleware(inner)
    asyncio.run(middleware(scope, receive, send))
    return sent


def test_compat_middleware_injects_script_into_html() -> None:
    body = b"<!doctype html><html><HEAD lang='en'><meta charset='utf-8'><script src='app.js'></script></head><body>x</body></html>"
    sent = _run_compat_middleware(
        {"type": "http", "method": "GET", "path": "/"},
        [
            {
                "type": "http.response.start",
                "status": 200,
                "headers": [
                    (b"content-type", b"text/html; charset=utf-8"),
                    (b"content-length", str(len(body)).encode()),
                    (b"etag", b'"abc"'),
                ],
            },
            {"type": "http.response.body", "body": body, "more_body": False},
        ],
    )
    start, response_body = sent
    headers = {k.decode().lower(): v.decode() for k, v in start["headers"]}
    injected = response_body["body"]
    assert injected.startswith(b"<!doctype html><html><HEAD lang='en'>")
    marker = b'<script data-stx-browser-compat>'
    assert marker in injected
    assert injected.index(marker) < injected.index(b"<script src='app.js'>")
    assert b"toArray" in injected
    assert headers["content-type"].startswith("text/html")
    assert headers["content-length"] == str(len(injected))
    assert "etag" not in headers


def test_compat_middleware_buffers_streaming_html_chunks() -> None:
    sent = _run_compat_middleware(
        {"type": "http", "method": "GET", "path": "/"},
        [
            {
                "type": "http.response.start",
                "status": 200,
                "headers": [(b"content-type", b"text/html")],
            },
            {"type": "http.response.body", "body": b"<html><head>", "more_body": True},
            {"type": "http.response.body", "body": b"</head><body>ok</body></html>", "more_body": False},
        ],
    )
    assert len(sent) == 2
    text = sent[1]["body"].decode()
    assert "data-stx-browser-compat" in text
    assert text.endswith("</head><body>ok</body></html>")


@pytest.mark.parametrize(
    ("scope", "start"),
    [
        (
            {"type": "http", "method": "GET", "path": "/data"},
            {
                "type": "http.response.start",
                "status": 200,
                "headers": [(b"content-type", b"application/json")],
            },
        ),
        (
            {"type": "http", "method": "GET", "path": "/"},
            {
                "type": "http.response.start",
                "status": 200,
                "headers": [
                    (b"content-type", b"text/html"),
                    (b"content-encoding", b"gzip"),
                ],
            },
        ),
        (
            {"type": "http", "method": "HEAD", "path": "/"},
            {
                "type": "http.response.start",
                "status": 200,
                "headers": [(b"content-type", b"text/html")],
            },
        ),
        (
            {"type": "http", "method": "GET", "path": "/missing"},
            {
                "type": "http.response.start",
                "status": 404,
                "headers": [(b"content-type", b"text/html")],
            },
        ),
    ],
)
def test_compat_middleware_leaves_other_responses_untouched(
    scope: dict[str, Any], start: dict[str, Any]
) -> None:
    payload = {"type": "http.response.body", "body": b"<html><head></head></html>", "more_body": False}
    sent = _run_compat_middleware(scope, [start, payload])
    # Preserve header tuples and body exactly (no re-encoding or buffering).
    assert sent[0]["headers"] == start["headers"]
    assert sent[1] == payload


def test_compat_middleware_passes_websockets_and_lifespan_through() -> None:
    seen: list[str] = []

    async def inner(scope: dict[str, Any], receive: Any, send: Any) -> None:
        seen.append(scope["type"])
        await send({"type": "websocket.accept"})

    sent: list[dict[str, Any]] = []

    async def receive() -> dict[str, Any]:
        return {}

    async def send(message: dict[str, Any]) -> None:
        sent.append(message)

    middleware = app_module.BrowserCompatMiddleware(inner)
    asyncio.run(middleware({"type": "websocket"}, receive, send))
    asyncio.run(middleware({"type": "lifespan"}, receive, send))
    assert seen == ["websocket", "lifespan"]
    assert sent == [{"type": "websocket.accept"}, {"type": "websocket.accept"}]


def test_inject_compat_script_without_head_is_a_noop() -> None:
    from stx._compat import inject_compat_script

    assert inject_compat_script(b"<html><body>no head</body></html>") == b"<html><body>no head</body></html>"


# ---------------------------------------------------------------------------
# Live ASGI server test (uvicorn subprocess, real st.App runtime wiring)
# ---------------------------------------------------------------------------


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


@contextmanager
def _serve(
    tmp_path: Path,
    source: str,
    module_name: str = "stx_live_app",
    page_source: str | None = None,
):
    (tmp_path / f"{module_name}.py").write_text(source, encoding="utf-8")
    if page_source is not None:
        (tmp_path / "page_main.py").write_text(page_source, encoding="utf-8")
    port = _free_port()
    log_path = tmp_path / "server.log"
    with log_path.open("wb") as log_file:
        proc = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                f"{module_name}:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(port),
                "--log-level",
                "warning",
            ],
            cwd=tmp_path,
            stdout=log_file,
            stderr=subprocess.STDOUT,
        )
    base = f"http://127.0.0.1:{port}"
    try:
        deadline = time.monotonic() + 40
        ready = False
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                break
            try:
                with urllib.request.urlopen(base + "/healthz", timeout=1) as resp:
                    if resp.status == 200:
                        ready = True
                        break
            except (urllib.error.URLError, ConnectionError, TimeoutError):
                time.sleep(0.15)
        if not ready:
            log = log_path.read_text(encoding="utf-8", errors="replace")
            raise AssertionError(f"uvicorn server did not become ready:\n{log}")
        yield base
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=10)


def _get(url: str) -> tuple[int, dict[str, str], bytes]:
    try:
        with urllib.request.urlopen(url, timeout=5) as resp:
            headers = {k.lower(): v for k, v in resp.headers.items()}
            return resp.status, headers, resp.read()
    except urllib.error.HTTPError as exc:
        headers = {k.lower(): v for k, v in exc.headers.items()}
        return exc.code, headers, exc.read()


PAGE_SOURCE = """
import streamlit as st

st.title("live page")
"""

# Callable entrypoint: requires Streamlit >= 1.69 (upstream st.App feature).
LIVE_SOURCE = """
import streamlit as st
from starlette.responses import JSONResponse
from starlette.routing import Route

import stx


async def ping(request):
    return JSONResponse({"pong": True}, headers={"X-Custom": "yes"})


def main():
    st.title("live")


app = stx.App(main, routes=[Route("/ping", ping)])
"""

# Script-path entrypoint: works on every supported Streamlit version (1.60+).
PATH_LIVE_SOURCE = """
from starlette.responses import JSONResponse
from starlette.routing import Route

import stx


async def ping(request):
    return JSONResponse({"pong": True}, headers={"X-Custom": "yes"})


app = stx.App("page_main.py", routes=[Route("/ping", ping)])
"""

_CALLABLE_REQUIRES_169 = pytest.mark.skipif(
    not app_module._CALLABLE_ENTRYPOINTS_SUPPORTED,
    reason="stx.App callable entrypoints require Streamlit >= 1.69 from upstream st.App",
)


@pytest.mark.parametrize(
    ("source", "page_source"),
    [
        pytest.param(LIVE_SOURCE, None, id="callable", marks=_CALLABLE_REQUIRES_169),
        pytest.param(PATH_LIVE_SOURCE, PAGE_SOURCE, id="script-path"),
    ],
)
def test_live_app_serves_health_custom_route_and_security_headers(
    tmp_path: Path, source: str, page_source: str | None
) -> None:
    with _serve(tmp_path, source, page_source=page_source) as base:
        status, headers, body = _get(base + "/healthz")
        assert status == 200
        assert headers["content-type"].startswith("application/json")
        assert headers["cache-control"] == "no-store"
        payload = json.loads(body)
        assert payload["status"] == "ok"
        assert payload["service"] == "streamlit-stx"
        assert payload["version"] == stx.__version__
        assert payload["streamlit"] == st.__version__
        assert payload["uptime_seconds"] >= 0
        assert "secret" not in body.decode().lower()
        for name, value in app_module.DEFAULT_SECURITY_HEADERS.items():
            assert headers[name] == value

        status, headers, body = _get(base + "/ping")
        assert status == 200
        assert json.loads(body) == {"pong": True}
        # Existing response headers survive; defaults are added.
        assert headers["x-custom"] == "yes"
        assert headers["x-frame-options"] == "SAMEORIGIN"

        # Streamlit's own index page is also wrapped by the middleware.
        status, headers, body = _get(base + "/")
        assert status == 200
        assert b"<html" in body.lower()
        assert b"data-stx-browser-compat" in body
        assert b"toArray" in body
        assert int(headers["content-length"]) == len(body)
        assert headers["x-content-type-options"] == "nosniff"
        assert headers["referrer-policy"] == "strict-origin-when-cross-origin"
        assert headers["x-frame-options"] == "SAMEORIGIN"


OVERRIDE_SOURCE = """
import streamlit as st
from starlette.responses import JSONResponse
from starlette.routing import Route

import stx


async def my_health(request):
    return JSONResponse({"status": "custom"})


def main():
    st.title("override")


app = stx.App(
    main,
    routes=[Route("/healthz", my_health)],
    security_headers={"X-Robots-Tag": "noindex"},
)
"""


OVERRIDE_PATH_SOURCE = """
from starlette.responses import JSONResponse
from starlette.routing import Route

import stx


async def my_health(request):
    return JSONResponse({"status": "custom"})


app = stx.App(
    "page_main.py",
    routes=[Route("/healthz", my_health)],
    security_headers={"X-Robots-Tag": "noindex"},
)
"""


@pytest.mark.parametrize(
    ("source", "page_source"),
    [
        pytest.param(OVERRIDE_SOURCE, None, id="callable", marks=_CALLABLE_REQUIRES_169),
        pytest.param(OVERRIDE_PATH_SOURCE, PAGE_SOURCE, id="script-path"),
    ],
)
def test_live_app_user_route_overrides_health_and_custom_headers(
    tmp_path: Path, source: str, page_source: str | None
) -> None:
    with _serve(
        tmp_path, source, module_name="stx_live_override", page_source=page_source
    ) as base:
        status, headers, body = _get(base + "/healthz")
        assert status == 200
        assert json.loads(body) == {"status": "custom"}
        # Custom mapping replaces the defaults rather than merging with them.
        assert headers["x-robots-tag"] == "noindex"
        assert "x-frame-options" not in headers
        assert "x-content-type-options" not in headers


# Callable entrypoint using native Streamlit multipage (stx.App(page), 1.69+).
MULTIPAGE_CALLABLE_SOURCE = """
import streamlit as st

import stx


def _home():
    st.title("home page")
    stx.button("Home action", key="mp_home_button")


def _settings():
    st.title("settings page")
    stx.alert("Settings alert", key="mp_settings_alert")


def main():
    st.set_page_config(page_title="callable multipage")
    stx.setup(theme="nord")
    page = st.navigation(
        [
            st.Page(_home, title="Home", url_path="home", default=True),
            st.Page(_settings, title="Settings", url_path="settings"),
        ]
    )
    page.run()


app = stx.App(main)
"""


@_CALLABLE_REQUIRES_169
def test_live_callable_entrypoint_supports_native_multipage(tmp_path: Path) -> None:
    with _serve(tmp_path, MULTIPAGE_CALLABLE_SOURCE, module_name="stx_live_multipage") as base:
        status, _, body = _get(base + "/healthz")
        assert status == 200
        assert json.loads(body)["status"] == "ok"
        for path in ("/", "/home", "/settings"):
            status, headers, body = _get(base + path)
            assert status == 200, path
            assert b"<html" in body.lower(), path
            assert headers["x-frame-options"] == "SAMEORIGIN", path
            assert headers["x-content-type-options"] == "nosniff", path


MOUNT_LIVE_SOURCE = """
from fastapi import FastAPI

import stx


api = FastAPI(title="mounted api")


@api.get("/ping")
def ping() -> dict[str, bool]:
    return {"pong": True}


app = stx.App("page_main.py")
app.mount("/api", api)
"""

PLAIN_MOUNT_LIVE_SOURCE = """
from fastapi import FastAPI
import streamlit as st

import stx


api = FastAPI(title="plain mounted api")


@api.get("/ping")
def ping() -> dict[str, bool]:
    return {"pong": True}


streamlit_app = st.App(
    "page_main.py",
    routes=stx.standard_routes(),
    middleware=stx.standard_middleware(),
)
streamlit_app.mount("/api", api)
app = streamlit_app
"""


@pytest.mark.parametrize("source", [MOUNT_LIVE_SOURCE, PLAIN_MOUNT_LIVE_SOURCE], ids=["stx-app", "plain-st-app"])
def test_live_mount_serves_mounted_fastapi_beside_streamlit(tmp_path: Path, source: str) -> None:
    pytest.importorskip("fastapi")
    with _serve(
        tmp_path,
        source,
        module_name="stx_live_mount",
        page_source=PAGE_SOURCE,
    ) as base:
        status, headers, body = _get(base + "/api/ping")
        assert status == 200
        assert json.loads(body) == {"pong": True}
        assert headers["x-content-type-options"] == "nosniff"
        assert headers["x-frame-options"] == "SAMEORIGIN"

        status, _, body = _get(base + "/api/openapi.json")
        assert status == 200
        assert "/ping" in json.loads(body)["paths"]

        status, headers, body = _get(base + "/healthz")
        assert status == 200
        assert json.loads(body)["version"] == stx.__version__
        assert headers["cache-control"] == "no-store"

        status, headers, body = _get(base + "/")
        assert status == 200
        assert b"<html" in body.lower()
        assert b"data-stx-browser-compat" in body
        assert headers["x-frame-options"] == "SAMEORIGIN"


ROOT_MOUNT_LIVE_SOURCE = """
from fastapi import FastAPI

import stx


api = FastAPI(title="root mounted api")


@api.get("/api/ping")
def ping() -> dict[str, bool]:
    return {"pong": True}


app = stx.App("page_main.py")
app.mount("/", api)
"""

PLAIN_ROOT_MOUNT_LIVE_SOURCE = """
from fastapi import FastAPI
import streamlit as st

import stx


api = FastAPI(title="plain root mounted api")


@api.get("/api/ping")
def ping() -> dict[str, bool]:
    return {"pong": True}


streamlit_app = st.App(
    "page_main.py",
    routes=stx.standard_routes(),
    middleware=stx.standard_middleware(),
)
streamlit_app.mount("/", api)
app = streamlit_app
"""


@pytest.mark.parametrize(
    "source",
    [ROOT_MOUNT_LIVE_SOURCE, PLAIN_ROOT_MOUNT_LIVE_SOURCE],
    ids=["stx-app", "plain-st-app"],
)
def test_live_root_mount_serves_api_beside_streamlit(tmp_path: Path, source: str) -> None:
    pytest.importorskip("fastapi")
    with _serve(
        tmp_path,
        source,
        module_name="stx_live_root_mount",
        page_source=PAGE_SOURCE,
    ) as base:
        # API routes, FastAPI docs and API 404s all reach FastAPI.
        status, headers, body = _get(base + "/api/ping")
        assert status == 200
        assert json.loads(body) == {"pong": True}
        assert headers["x-content-type-options"] == "nosniff"
        assert headers["x-frame-options"] == "SAMEORIGIN"

        status, _, body = _get(base + "/api/missing")
        assert status == 404
        assert json.loads(body) == {"detail": "Not Found"}

        status, _, body = _get(base + "/docs")
        assert status == 200
        assert b"swagger" in body.lower()

        status, _, body = _get(base + "/openapi.json")
        assert status == 200
        assert "/api/ping" in json.loads(body)["paths"]

        # Streamlit keeps its index, health, healthz and static shell.
        status, headers, body = _get(base + "/")
        assert status == 200
        assert b"<html" in body.lower()
        assert b"data-stx-browser-compat" in body
        assert headers["x-frame-options"] == "SAMEORIGIN"

        status, _, body = _get(base + "/_stcore/health")
        assert status == 200
        assert body == b"ok"

        status, headers, body = _get(base + "/healthz")
        assert status == 200
        assert json.loads(body)["version"] == stx.__version__
        assert headers["cache-control"] == "no-store"

        status, headers, body = _get(base + "/manifest.json")
        assert status == 200
        assert headers["content-type"].startswith("application/json")

        status, _, body = _get(base + "/unclaimed")
        assert status == 200
        assert b"<html" in body.lower()


# ---------------------------------------------------------------------------
# CloudProxyMiddleware & configure_fastapi
# ---------------------------------------------------------------------------


def test_cloud_proxy_middleware_restores_query_token_and_remaps_cloud_errors() -> None:
    pytest.importorskip("fastapi")
    from fastapi import Depends, FastAPI, HTTPException
    from fastapi.security import HTTPBearer
    from starlette.testclient import TestClient

    api = FastAPI()
    bearer_dep = Depends(HTTPBearer(auto_error=False))

    @api.get("/api/me")
    def me(creds: Any = bearer_dep) -> dict[str, str]:
        if creds is None or creds.credentials != "good-jwt":
            raise HTTPException(
                status_code=401,
                detail="Invalid token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return {"token": creds.credentials}

    stx.configure_fastapi(api)
    # Calling twice stays idempotent.
    stx.configure_fastapi(api)
    assert sum(1 for m in api.user_middleware if m.cls is stx.CloudProxyMiddleware) == 1

    client = TestClient(api)

    # Local host preserves native 401 and standard Authorization: Bearer header.
    local_401 = client.get("/api/me", headers={"Host": "127.0.0.1:8501"})
    assert local_401.status_code == 401
    assert client.get("/api/me", headers={"Authorization": "Bearer good-jwt"}).status_code == 200

    # ?access_token= restores Authorization: Bearer for stock HTTPBearer.
    q_ok = client.get("/api/me", params={"access_token": "good-jwt"})
    assert q_ok.status_code == 200
    assert q_ok.json() == {"token": "good-jwt"}

    # Behind *.streamlit.app, blocked 401/403/422/429 codes remap to 400 JSON.
    cloud_401 = client.get("/api/me", headers={"Host": "demo.streamlit.app"})
    assert cloud_401.status_code == 400
    assert cloud_401.json()["original_status"] == 401
    assert "www-authenticate" not in {k.lower() for k in cloud_401.headers}

    # Stock FastAPI /docs receives the Cloud Swagger prefix + auth shim.
    docs = client.get("/docs")
    assert docs.status_code == 200
    assert b"data-stx-cloud-swagger" in docs.content
    assert b"SwaggerUIBundle" in docs.content


def test_root_mount_automatically_wraps_mounted_api_with_cloud_proxy_middleware(
    tmp_path: Path,
) -> None:
    pytest.importorskip("fastapi")
    from fastapi import Depends, FastAPI
    from fastapi.security import HTTPBearer
    from starlette.testclient import TestClient

    api = FastAPI()
    bearer_dep = Depends(HTTPBearer())

    @api.get("/api/protected")
    def protected(creds: Any = bearer_dep) -> dict[str, str]:
        return {"sub": creds.credentials}

    page = tmp_path / "page.py"
    page.write_text("import streamlit as st\nst.title('ok')\n", encoding="utf-8")
    streamlit_app = st.App(page)
    streamlit_app.mount("/", api)

    root_route = streamlit_app._user_routes[-1]
    assert isinstance(root_route.app, stx.CloudProxyMiddleware)

    client = TestClient(root_route.app)
    assert client.get("/api/protected", params={"access_token": "tok123"}).json() == {"sub": "tok123"}
    cloud_err = client.get("/api/protected", headers={"Host": "demo.streamlit.app"})
    assert cloud_err.status_code == 400
    assert cloud_err.json()["original_status"] in {401, 403}


def test_fastapi_mount_automatically_configures_cloud_proxy_middleware(
    tmp_path: Path,
) -> None:
    pytest.importorskip("fastapi")
    from fastapi import Depends, FastAPI
    from fastapi.security import OAuth2PasswordBearer
    from starlette.testclient import TestClient

    page = tmp_path / "page.py"
    page.write_text("import streamlit as st\nst.title('ok')\n", encoding="utf-8")
    streamlit_app = stx.App(page)

    api = FastAPI(title="Stock FastAPI parent")
    oauth2_dep = Depends(OAuth2PasswordBearer(tokenUrl="/api/auth/token"))

    @api.post("/api/auth/token")
    def token_endpoint() -> dict[str, str]:
        return {"access_token": "jwt-from-oauth2", "token_type": "bearer"}

    @api.get("/api/me")
    def me(token: str = oauth2_dep) -> dict[str, str]:
        return {"token": token}

    # No explicit configure_fastapi(api) call: mounting stx.App wires CloudProxyMiddleware.
    api.mount("/", streamlit_app)
    assert sum(1 for m in api.user_middleware if m.cls is stx.CloudProxyMiddleware) == 1

    # Emulate Community Cloud's /~/+/ edge proxy: strip /~/+/ without setting root_path,
    # strip Authorization/Cookie/X-* headers, and mask 401/403/422/429 with 500.
    async def cloud_proxy_emulator(scope: dict[str, Any], receive: Any, send: Any) -> None:
        if scope["type"] != "http":
            await api(scope, receive, send)
            return
        proxied = dict(scope)
        path = str(proxied.get("path", "/"))
        if path.startswith("/~/+/"):
            proxied["path"] = path[len("/~/+") :]
        elif path == "/~/+":
            proxied["path"] = "/"
        proxied["root_path"] = ""
        stripped = {b"authorization", b"cookie", b"x-auth-token", b"x-api-key"}
        headers = [(k, v) for k, v in (proxied.get("headers") or ()) if k.lower() not in stripped]
        proxied["headers"] = headers

        async def send_masked(message: dict[str, Any]) -> None:
            if message.get("type") == "http.response.start" and message.get("status") in {
                401,
                403,
                422,
                429,
            }:
                await send(
                    {
                        "type": "http.response.start",
                        "status": 500,
                        "headers": [(b"content-type", b"text/plain")],
                    }
                )
                await send(
                    {"type": "http.response.body", "body": b"Internal server error.", "more_body": False}
                )
                return
            await send(message)

        await api(proxied, receive, send_masked)

    client = TestClient(cloud_proxy_emulator)
    cloud_hdr = {"Host": "demo.streamlit.app"}

    # Stock /~/+/docs serves the Cloud Swagger shim + no-referrer policy.
    docs = client.get("/~/+/docs", headers=cloud_hdr)
    assert docs.status_code == 200
    assert docs.headers.get("referrer-policy") == "no-referrer"
    assert b"data-stx-cloud-swagger" in docs.content

    # Unauthenticated request returns FastAPI JSON 400 (instead of Cloud-masked 500).
    unauth = client.get("/~/+/api/me", headers=cloud_hdr)
    assert unauth.status_code == 400
    assert unauth.json()["original_status"] == 401

    # Stripped Authorization header alone fails; ?access_token= passes proxy and authenticates.
    stripped_auth = client.get(
        "/~/+/api/me", headers={**cloud_hdr, "Authorization": "Bearer jwt-from-oauth2"}
    )
    assert stripped_auth.status_code == 400

    ok_auth = client.get(
        "/~/+/api/me", headers=cloud_hdr, params={"access_token": "jwt-from-oauth2"}
    )
    assert ok_auth.status_code == 200
    assert ok_auth.json() == {"token": "jwt-from-oauth2"}


def test_custom_docs_url_also_receives_swagger_cloud_shim() -> None:
    pytest.importorskip("fastapi")
    from fastapi import FastAPI
    from starlette.testclient import TestClient

    api = FastAPI(docs_url="/swagger")
    stx.configure_fastapi(api)
    client = TestClient(api)
    resp = client.get("/swagger")
    assert resp.status_code == 200
    assert b"data-stx-cloud-swagger" in resp.content


def test_swagger_cloud_shim_rewrites_urls_oauth2_and_headers_in_node() -> None:
    pytest.importorskip("fastapi")
    import os
    import shutil

    from fastapi import FastAPI
    from starlette.testclient import TestClient

    node = shutil.which("node")
    if not node:
        pytest.skip("node not available for JS shim execution test")

    api = FastAPI()
    stx.configure_fastapi(api)
    html_text = TestClient(api).get("/docs").text
    marker = "<script data-stx-cloud-swagger>"
    start = html_text.index(marker) + len(marker)
    end = html_text.index("</script>", start)
    shim_js = html_text[start:end]

    script = r"""
const vm = require("vm");
const shimCode = process.env.SHIM_CODE;

function runScenario(urlStr) {
  const u = new URL(urlStr);
  let capturedCfg = null;
  function SwaggerUIBundle(cfg) {
    capturedCfg = cfg;
    return { cfg };
  }
  SwaggerUIBundle.presets = { apis: {} };
  const windowObj = {
    location: { origin: u.origin, hostname: u.hostname, pathname: u.pathname, href: u.href },
    SwaggerUIBundle,
  };
  const ctx = vm.createContext({ window: windowObj, URL, Object, JSON, Boolean });
  vm.runInContext(shimCode, ctx);
  windowObj.SwaggerUIBundle({
    url: urlStr.includes("/api/docs") ? "/api/openapi.json" : "/openapi.json",
    oauth2RedirectUrl: windowObj.location.origin + (urlStr.includes("/api/docs") ? "/api/docs/oauth2-redirect" : "/docs/oauth2-redirect"),
  });
  const specRes = capturedCfg.responseInterceptor({
    ok: true,
    body: {
      openapi: "3.1.0",
      paths: { "/api/me": {} },
      components: {
        securitySchemes: {
          OAuth2PasswordBearer: {
            type: "oauth2",
            flows: { password: { tokenUrl: "/api/auth/token" }, implicit: { authorizationUrl: "auth/login" } },
          },
        },
      },
    },
  });
  const tokenReq = capturedCfg.requestInterceptor({
    url: "/api/auth/token",
    headers: { Authorization: "Basic Og==" },
  });
  const apiReq = capturedCfg.requestInterceptor({
    url: "/api/me",
    headers: { Authorization: "Bearer Bearer tok-123" },
  });
  return { cfg: capturedCfg, spec: specRes.body, tokenReq, apiReq };
}

const cloudRoot = runScenario("https://demo.streamlit.app/~/+/docs");
const cloudSub = runScenario("https://demo.streamlit.app/~/+/api/docs");
const localRoot = runScenario("http://127.0.0.1:8501/docs");
console.log(JSON.stringify({ cloudRoot, cloudSub, localRoot }));
"""
    proc = subprocess.run(
        [node, "-e", script],
        env={**os.environ, "SHIM_CODE": shim_js},
        capture_output=True,
        text=True,
        check=True,
    )
    out = json.loads(proc.stdout)

    cr = out["cloudRoot"]
    assert cr["cfg"]["url"] == "/~/+/openapi.json"
    assert cr["cfg"]["oauth2RedirectUrl"] == "https://demo.streamlit.app/~/+/docs/oauth2-redirect"
    assert cr["spec"]["servers"] == [{"url": "/~/+"}]
    assert cr["spec"]["components"]["securitySchemes"]["OAuth2PasswordBearer"]["flows"]["password"]["tokenUrl"] == "/~/+/api/auth/token"
    assert cr["spec"]["components"]["securitySchemes"]["OAuth2PasswordBearer"]["flows"]["implicit"]["authorizationUrl"] == "/~/+/auth/login"
    assert cr["tokenReq"]["url"] == "/~/+/api/auth/token"
    assert "Authorization" not in cr["tokenReq"]["headers"]
    assert cr["apiReq"]["url"] == "/~/+/api/me?access_token=tok-123"
    assert "Authorization" not in cr["apiReq"]["headers"]

    cs = out["cloudSub"]
    assert cs["cfg"]["url"] == "/~/+/api/openapi.json"
    assert cs["cfg"]["oauth2RedirectUrl"] == "https://demo.streamlit.app/~/+/api/docs/oauth2-redirect"
    assert cs["spec"]["servers"] == [{"url": "/~/+/api"}]
    assert cs["spec"]["components"]["securitySchemes"]["OAuth2PasswordBearer"]["flows"]["implicit"]["authorizationUrl"] == "/~/+/api/auth/login"

    lr = out["localRoot"]
    assert lr["cfg"]["url"] == "/openapi.json"
    assert lr["cfg"]["oauth2RedirectUrl"] == "http://127.0.0.1:8501/docs/oauth2-redirect"
    assert lr["tokenReq"]["headers"]["Authorization"] == "Basic Og=="
    assert lr["apiReq"]["url"] == "/api/me"
    assert lr["apiReq"]["headers"]["Authorization"] == "Bearer tok-123"


