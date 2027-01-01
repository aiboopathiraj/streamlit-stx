"""Smoke tests: every bundled example renders on its first run without errors.

Examples are not part of the wheel, so these tests skip when the repository's
``examples/`` directory is absent (for example when running from an sdist or
an installed package).
"""

from __future__ import annotations

import ast
import contextlib
import json
import pathlib
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

import pytest
from streamlit.testing.v1 import AppTest

import stx

ROOT = pathlib.Path(__file__).resolve().parent.parent
EXAMPLES = ROOT / "examples"
pytestmark = pytest.mark.skipif(not EXAMPLES.is_dir(), reason="examples/ not available")

STREAMLIT_RUN_EXAMPLES = [
    "quickstart.py",
    "showcase.py",
    "dashboard.py",
    "settings.py",
    "ai_chat.py",
    "extras_compat.py",
]


@pytest.mark.parametrize("name", STREAMLIT_RUN_EXAMPLES)
def test_streamlit_run_example_renders_without_exceptions(name: str) -> None:
    path = EXAMPLES / name
    if not path.exists():
        pytest.skip(f"{name} not present")
    at = AppTest.from_file(str(path), default_timeout=30)
    at.run()
    assert not at.exception, f"{name}: {at.exception}"
    # A second rerun must also be clean (examples seed session state lazily).
    at.run()
    assert not at.exception, f"{name} (rerun): {at.exception}"


def _discover_asgi_app(path: pathlib.Path):
    try:
        from streamlit.web.server.app_discovery import discover_asgi_app
    except ImportError:
        pytest.skip("Streamlit ASGI app discovery not available on this version")
    return discover_asgi_app(path)


@pytest.mark.parametrize("name", STREAMLIT_RUN_EXAMPLES)
def test_streamlit_run_examples_are_not_asgi_apps(name: str) -> None:
    """`streamlit run` must treat these as plain Streamlit scripts.

    On Streamlit versions with ASGI discovery (verified on 1.60.0, 1.67.0
    and 1.69.0), a top-level ``FastAPI(...)`` / ``st.App(...)`` assignment
    makes `streamlit run` import the script in bare mode via uvicorn. Keeping the page scripts free of ASGI assignments is what keeps
    `streamlit run examples/...` warning-free.
    """
    path = EXAMPLES / name
    if not path.exists():
        pytest.skip(f"{name} not present")
    result = _discover_asgi_app(path)
    assert not result.is_asgi_app, (
        f"{name} would be imported in bare mode by `streamlit run` "
        f"(ASGI discovery found app variable {result.app_name!r})"
    )


def test_multipage_example_is_not_an_asgi_app() -> None:
    path = EXAMPLES / "multipage" / "app.py"
    if not path.exists():
        pytest.skip("multipage example not present")
    assert not _discover_asgi_app(path).is_asgi_app


def test_showcase_api_example_is_discovered_as_asgi_app() -> None:
    path = EXAMPLES / "showcase_api.py"
    if not path.exists():
        pytest.skip("showcase_api.py not present")
    result = _discover_asgi_app(path)
    assert result.is_asgi_app
    assert result.app_name == "api"


def test_showcase_asgi_example_is_discovered_as_asgi_app() -> None:
    path = EXAMPLES / "showcase_asgi.py"
    if not path.exists():
        pytest.skip("showcase_asgi.py not present")
    result = _discover_asgi_app(path)
    assert result.is_asgi_app
    assert result.app_name == "streamlit_app"


def test_showcase_asgi_imports_without_fastapi() -> None:
    path = EXAMPLES / "showcase_asgi.py"
    if not path.exists():
        pytest.skip("showcase_asgi.py not present")
    script = (
        "import runpy, sys\n"
        "sys.modules['fastapi'] = None\n"
        "ns = runpy.run_path(sys.argv[1], run_name='showcase_asgi_import_test')\n"
        "assert 'app' in ns\n"
    )
    result = subprocess.run(
        [sys.executable, "-c", script, str(path)],
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert result.returncode == 0, result.stderr[-2000:]


def test_api_app_example_page_renders_without_exceptions() -> None:
    path = EXAMPLES / "api_app.py"
    if not path.exists():
        pytest.skip("api_app.py not present")
    # Extract only the page and its helpers: importing the module would build
    # stx.App(page), which needs Streamlit >= 1.69 (callable entrypoint).
    text = path.read_text(encoding="utf-8")
    wanted = ("_load_items", "_clicked", "page")
    parts = {
        node.name: ast.get_source_segment(text, node)
        for node in ast.parse(text).body
        if isinstance(node, ast.FunctionDef) and node.name in wanted
    }
    assert set(parts) == set(wanted)
    source = "import streamlit as st\nimport stx\n\n" + "\n\n".join(
        parts[name] or "" for name in wanted
    )
    source += "\n\npage()\n"
    at = AppTest.from_string(source, default_timeout=30)
    at.run()
    assert not at.exception, f"api_app.py page: {at.exception}"
    at.run()
    assert not at.exception, f"api_app.py page (rerun): {at.exception}"


# ---------------------------------------------------------------------------
# Multipage example (native st.navigation + st.Page)
# ---------------------------------------------------------------------------

MULTIPAGE_PAGES = [
    ("app_pages/analytics.py", "Analytics"),
    ("app_pages/settings.py", "Settings"),
    ("app_pages/home.py", "Home"),
]


def test_multipage_example_renders_every_page_without_exceptions() -> None:
    path = EXAMPLES / "multipage" / "app.py"
    if not path.exists():
        pytest.skip("multipage example not present")
    at = AppTest.from_file(str(path), default_timeout=30)
    at.run()
    assert not at.exception, f"multipage app.py: {at.exception}"
    assert [title.value for title in at.title] == ["Home"]
    for page_path, expected_title in MULTIPAGE_PAGES:
        at.switch_page(page_path).run()
        assert not at.exception, f"multipage {page_path}: {at.exception}"
        assert [title.value for title in at.title] == [expected_title]
        # A second run on the selected page must also be clean.
        at.run()
        assert not at.exception, f"multipage {page_path} (rerun): {at.exception}"
        assert [title.value for title in at.title] == [expected_title]


# ---------------------------------------------------------------------------
# FastAPI mounting examples (live uvicorn subprocesses)
# ---------------------------------------------------------------------------


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def _get(url: str) -> tuple[int, dict[str, str], bytes]:
    try:
        with urllib.request.urlopen(url, timeout=5) as resp:
            headers = {k.lower(): v for k, v in resp.headers.items()}
            return resp.status, headers, resp.read()
    except urllib.error.HTTPError as exc:
        headers = {k.lower(): v for k, v in exc.headers.items()}
        return exc.code, headers, exc.read()


@contextlib.contextmanager
def _serve_uvicorn(target: str):
    """Run ``python -m uvicorn <target>`` from the repo root and yield its base URL."""
    log = tempfile.TemporaryFile()
    port = _free_port()
    proc = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            target,
            "--host",
            "127.0.0.1",
            "--port",
            str(port),
            "--log-level",
            "warning",
        ],
        cwd=ROOT,
        stdout=log,
        stderr=subprocess.STDOUT,
    )
    base = f"http://127.0.0.1:{port}"
    try:
        deadline = time.monotonic() + 45
        ready = False
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                break
            try:
                status, _, _ = _get(base + "/healthz")
                if status == 200:
                    ready = True
                    break
            except (urllib.error.URLError, ConnectionError, TimeoutError):
                time.sleep(0.2)
        if not ready:
            log.seek(0)
            output = log.read().decode("utf-8", "replace")[-4000:]
            raise AssertionError(f"uvicorn {target} did not become ready:\n{output}")
        yield base
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=10)
        log.close()


@contextlib.contextmanager
def _serve_streamlit_run(script: pathlib.Path):
    """Run ``python -m streamlit run <script>`` and yield its base URL."""
    log = tempfile.TemporaryFile()
    port = _free_port()
    proc = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "streamlit",
            "run",
            str(script),
            "--server.headless",
            "true",
            "--server.address",
            "127.0.0.1",
            "--server.port",
            str(port),
            "--browser.gatherUsageStats",
            "false",
        ],
        cwd=ROOT,
        stdout=log,
        stderr=subprocess.STDOUT,
    )
    base = f"http://127.0.0.1:{port}"
    try:
        deadline = time.monotonic() + 60
        ready = False
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                break
            try:
                status, _, _ = _get(base + "/_stcore/health")
                if status == 200:
                    ready = True
                    break
            except (urllib.error.URLError, ConnectionError, TimeoutError):
                time.sleep(0.2)
        if not ready:
            log.seek(0)
            output = log.read().decode("utf-8", "replace")[-4000:]
            raise AssertionError(f"streamlit run {script.name} did not become ready:\n{output}")
        yield base
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=10)
        log.close()


def _assert_stx_health_and_headers(base: str) -> None:
    status, headers, body = _get(base + "/healthz")
    assert status == 200
    payload = json.loads(body)
    assert payload["status"] == "ok"
    assert payload["service"] == "streamlit-stx"
    assert payload["version"] == stx.__version__
    assert headers["content-type"].startswith("application/json")
    assert headers["cache-control"] == "no-store"
    assert headers["x-content-type-options"] == "nosniff"
    assert headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert headers["x-frame-options"] == "SAMEORIGIN"
    assert "content-security-policy" not in headers


def test_showcase_api_mounts_showcase_beside_fastapi_routes() -> None:
    if not (EXAMPLES / "showcase_api.py").exists():
        pytest.skip("showcase_api.py not present")
    pytest.importorskip("fastapi")
    with _serve_uvicorn("examples.showcase_api:api") as base:
        status, headers, body = _get(base + "/api/health")
        assert status == 200
        assert headers["content-type"].startswith("application/json")
        assert json.loads(body) == {"status": "ok", "rows": 12}

        status, _, body = _get(base + "/api/items")
        assert status == 200
        items = json.loads(body)["items"]
        assert len(items) == 12
        assert items[0] == {"name": "Row 01", "team": "Core", "score": 1, "active": False}
        assert items[7] == {"name": "Row 08", "team": "Ops", "score": 60, "active": True}

        status, _, body = _get(base + "/openapi.json")
        assert status == 200
        paths = json.loads(body)["paths"]
        assert "/api/health" in paths
        assert "/api/items" in paths

        _assert_stx_health_and_headers(base)

        status, headers, body = _get(base + "/")
        assert status == 200
        assert b"<html" in body.lower()
        assert headers["content-type"].startswith("text/html")
        assert headers["x-content-type-options"] == "nosniff"
        assert headers["referrer-policy"] == "strict-origin-when-cross-origin"
        assert headers["x-frame-options"] == "SAMEORIGIN"


def _assert_showcase_asgi_endpoints(base: str) -> None:
    status, headers, body = _get(base + "/api/health")
    assert status == 200
    assert headers["content-type"].startswith("application/json")
    assert json.loads(body) == {"status": "ok", "rows": 12}
    assert headers["x-content-type-options"] == "nosniff"

    status, headers, body = _get(base + "/api/items")
    assert status == 200
    assert headers["content-type"].startswith("application/json")
    items = json.loads(body)["items"]
    assert len(items) == 12
    assert items[0] == {"name": "Row 01", "team": "Core", "score": 1, "active": False}
    assert items[7] == {"name": "Row 08", "team": "Ops", "score": 60, "active": True}

    status, headers, body = _get(base + "/api/missing")
    assert status == 404
    assert headers["content-type"].startswith("application/json")
    assert json.loads(body) == {"detail": "Not Found"}

    status, headers, body = _get(base + "/openapi.json")
    assert status == 200
    assert headers["content-type"].startswith("application/json")
    document = json.loads(body)
    assert list(document["paths"]) == ["/api/health", "/api/items"]
    assert "mounted in Streamlit" in document["info"]["title"]

    status, headers, body = _get(base + "/docs")
    assert status == 200
    assert headers["content-type"].startswith("text/html")
    assert b"Swagger UI" in body

    _assert_stx_health_and_headers(base)

    status, headers, body = _get(base + "/")
    assert status == 200
    assert b"<html" in body.lower()
    assert headers["content-type"].startswith("text/html")
    assert headers["x-content-type-options"] == "nosniff"
    assert headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert headers["x-frame-options"] == "SAMEORIGIN"


def test_showcase_asgi_mounts_fastapi_inside_streamlit_app() -> None:
    if not (EXAMPLES / "showcase_asgi.py").exists():
        pytest.skip("showcase_asgi.py not present")
    pytest.importorskip("fastapi")
    with _serve_uvicorn("examples.showcase_asgi:app") as base:
        _assert_showcase_asgi_endpoints(base)


def test_showcase_asgi_runs_through_streamlit_run_asgi_discovery() -> None:
    path = EXAMPLES / "showcase_asgi.py"
    if not path.exists():
        pytest.skip("showcase_asgi.py not present")
    pytest.importorskip("fastapi")
    if not _discover_asgi_app(path).is_asgi_app:
        pytest.skip("streamlit run ASGI discovery not available on this Streamlit version")
    with _serve_streamlit_run(path) as base:
        _assert_showcase_asgi_endpoints(base)

        status, _, body = _get(base + "/_stcore/health")
        assert status == 200
        assert body.strip() == b"ok"

        # A root mount gives the same Swagger URL as the FastAPI-parent example.
        status, headers, body = _get(base + "/docs")
        assert status == 200
        assert headers["content-type"].startswith("text/html")
        assert b"Swagger UI" in body


def test_multipage_api_mounts_every_page_beside_fastapi_routes() -> None:
    if not (EXAMPLES / "multipage" / "api.py").exists():
        pytest.skip("multipage api example not present")
    pytest.importorskip("fastapi")
    with _serve_uvicorn("examples.multipage.api:api") as base:
        status, headers, body = _get(base + "/api/pages")
        assert status == 200
        assert headers["content-type"].startswith("application/json")
        pages = json.loads(body)["pages"]
        assert [page["url_path"] for page in pages] == ["home", "analytics", "settings"]
        assert [page["file"] for page in pages] == [
            "app_pages/home.py",
            "app_pages/analytics.py",
            "app_pages/settings.py",
        ]

        _assert_stx_health_and_headers(base)

        for path in ("/", "/home", "/analytics", "/settings"):
            status, headers, body = _get(base + path)
            assert status == 200, path
            assert b"<html" in body.lower(), path
            assert headers["x-content-type-options"] == "nosniff", path
            assert headers["x-frame-options"] == "SAMEORIGIN", path
