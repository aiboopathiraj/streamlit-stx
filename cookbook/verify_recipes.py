#!/usr/bin/env python
"""Verify every cookbook recipe renders / serves without errors.

Run with the development environment (editable ``stx`` + FastAPI + Streamlit):

    .venv/bin/python cookbook/verify_recipes.py

What it checks:
* each single-file recipe renders cleanly in Streamlit's ``AppTest`` (twice);
* the multipage recipe renders ``app.py`` and every page in ``app_pages/``;
* the FastAPI recipe serves ``/api/health``, ``/api/items``, ``/openapi.json``
  and ``stx.App``'s ``/healthz`` beside the mounted Streamlit UI.
"""

from __future__ import annotations

import contextlib
import json
import pathlib
import py_compile
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

from streamlit.testing.v1 import AppTest

ROOT = pathlib.Path(__file__).resolve().parent.parent
RECIPES = ROOT / "cookbook" / "recipes"


def _check_compile() -> int:
    files = sorted(RECIPES.rglob("*.py"))
    for path in files:
        py_compile.compile(str(path), doraise=True)
    print(f"  compiled {len(files)} recipe files")
    return len(files)


def _check_single_file_recipes() -> int:
    files = [
        path
        for path in sorted(RECIPES.glob("[0-9][0-9]_*.py"))
    ]
    for path in files:
        at = AppTest.from_file(str(path), default_timeout=60)
        at.run()
        assert not at.exception, f"{path.name} first run: {at.exception}"
        at.run()
        assert not at.exception, f"{path.name} rerun: {at.exception}"
        print(f"  ok  {path.name}")
    return len(files)


MULTIPAGE_PAGES = [
    ("app_pages/home.py", "Home"),
    ("app_pages/analytics.py", "Analytics"),
    ("app_pages/settings.py", "Settings"),
]


def _check_multipage_recipe() -> None:
    app = RECIPES / "12_multipage" / "app.py"
    at = AppTest.from_file(str(app), default_timeout=60)
    at.run()
    assert not at.exception, f"multipage app.py: {at.exception}"
    assert [title.value for title in at.title] == ["Home"]
    for page_path, expected_title in MULTIPAGE_PAGES:
        at.switch_page(page_path).run()
        assert not at.exception, f"multipage {page_path}: {at.exception}"
        assert [title.value for title in at.title] == [expected_title], page_path
        at.run()
        assert not at.exception, f"multipage {page_path} rerun: {at.exception}"
        print(f"  ok  12_multipage/app_pages/{page_path.split('/')[-1]}")


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def _get(url: str) -> tuple[int, dict[str, str], bytes]:
    try:
        with urllib.request.urlopen(url, timeout=10) as resp:
            return resp.status, {k.lower(): v for k, v in resp.headers.items()}, resp.read()
    except urllib.error.HTTPError as exc:
        return exc.code, {k.lower(): v for k, v in exc.headers.items()}, exc.read()


def _serve_recipe(cmd: list[str], port: int, label: str):
    """Start a recipe server in a subprocess and wait for /healthz."""
    log = tempfile.TemporaryFile()
    proc = subprocess.Popen(
        cmd,
        cwd=ROOT,
        stdout=log,
        stderr=subprocess.STDOUT,
    )
    base = f"http://127.0.0.1:{port}"
    try:
        deadline = time.monotonic() + 45
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                break
            try:
                status, _, _ = _get(base + "/healthz")
                if status == 200:
                    break
            except (urllib.error.URLError, ConnectionError, TimeoutError):
                time.sleep(0.2)
        else:
            raise AssertionError(f"{label} timed out")
        if proc.poll() is not None:
            log.seek(0)
            raise AssertionError(
                f"{label} exited:\n" + log.read().decode("utf-8", "replace")[-3000:]
            )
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
def _serve_fastapi_recipe():
    """FastAPI parent: uvicorn api:api (api.mount("/", streamlit_app))."""
    port = _free_port()
    yield from _serve_recipe(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "api:api",
            "--app-dir",
            str(RECIPES / "13_fastapi"),
            "--host",
            "127.0.0.1",
            "--port",
            str(port),
            "--log-level",
            "warning",
        ],
        port,
        "uvicorn api:api",
    )


@contextlib.contextmanager
def _serve_streamlit_parent_recipe():
    """Streamlit parent: streamlit run asgi_app.py (streamlit_app.mount("/", api))."""
    port = _free_port()
    yield from _serve_recipe(
        [
            sys.executable,
            "-m",
            "streamlit",
            "run",
            str(RECIPES / "13_fastapi" / "asgi_app.py"),
            "--server.address",
            "127.0.0.1",
            "--server.port",
            str(port),
            "--server.headless",
            "true",
            "--browser.gatherUsageStats",
            "false",
        ],
        port,
        "streamlit run asgi_app.py",
    )


def _check_mounted_api(base: str, label: str) -> None:
    status, _, body = _get(base + "/api/health")
    assert status == 200 and json.loads(body) == {"status": "ok"}, label
    status, _, body = _get(base + "/api/items")
    assert status == 200 and len(json.loads(body)["items"]) == 2, label
    status, _, body = _get(base + "/openapi.json")
    assert status == 200 and "/api/health" in json.loads(body)["paths"], label
    status, headers, body = _get(base + "/docs")
    assert status == 200 and b"swagger-ui" in body.lower(), label
    status, headers, body = _get(base + "/healthz")
    assert status == 200, (label, status)
    payload = json.loads(body)
    assert payload["status"] == "ok" and payload["service"] == "streamlit-stx", label
    assert headers["cache-control"] == "no-store", label
    assert headers["x-content-type-options"] == "nosniff", label
    assert headers["x-frame-options"] == "SAMEORIGIN", label
    status, headers, body = _get(base + "/")
    assert status == 200 and b"<html" in body.lower(), label


def _check_fastapi_recipe() -> None:
    # The page half of the recipe is also a normal Streamlit script.
    at = AppTest.from_file(str(RECIPES / "13_fastapi" / "app.py"), default_timeout=60)
    at.run()
    assert not at.exception, f"13_fastapi/app.py: {at.exception}"
    with _serve_fastapi_recipe() as base:
        _check_mounted_api(base, "13_fastapi/api.py")
    print("  ok  13_fastapi/api.py (FastAPI parent via uvicorn: /api/*, /docs, /healthz, /)")
    with _serve_streamlit_parent_recipe() as base:
        _check_mounted_api(base, "13_fastapi/asgi_app.py")
    print("  ok  13_fastapi/asgi_app.py (Streamlit parent via streamlit run: /api/*, /docs, /healthz, /)")


def main() -> int:
    print("Verifying cookbook recipes ...")
    _check_compile()
    count = _check_single_file_recipes()
    _check_multipage_recipe()
    _check_fastapi_recipe()
    print(f"All {count} single-file recipes + multipage + FastAPI recipes verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
