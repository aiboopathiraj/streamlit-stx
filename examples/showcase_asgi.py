"""FastAPI mounted inside Streamlit's ``st.App`` (Streamlit-parent ASGI app).

Run with Streamlit (its ``streamlit run`` ASGI discovery auto-detects the
top-level ``streamlit_app = st.App(...)``; verified on Streamlit 1.60.0,
1.67.0 and 1.69.0)::

    streamlit run examples/showcase_asgi.py

Or as a plain ASGI module / self-contained launcher::

    uvicorn examples.showcase_asgi:app --port 8501
    python examples/showcase_asgi.py

Then try::

    curl -s http://localhost:8501/api/health     # FastAPI route
    curl -s http://localhost:8501/api/items      # FastAPI route
    curl -i http://localhost:8501/healthz        # stx health JSON + headers
    # open http://localhost:8501/ for the 45-kind showcase page
    # open http://localhost:8501/docs for Swagger UI

``examples/showcase.py`` stays a normal Streamlit script, so plain
``streamlit run examples/showcase.py`` keeps working on every supported
Streamlit version. This module is the reverse of ``examples/showcase_api.py``:
Streamlit stays at ``/`` and FastAPI is mounted beside it at ``/`` with
``streamlit_app.mount("/", api)``. Both topologies therefore expose the same
URLs: ``/api/health``, ``/api/items``, Swagger UI at ``/docs``, OpenAPI at
``/openapi.json`` and ``/healthz``.

Why ``st.App`` instead of ``stx.App`` here? Streamlit's ``streamlit run``
AST discovery recognises a top-level ``st.App(...)`` assignment, not
``stx.App(...)``. ``stx.standard_routes()`` and ``stx.standard_middleware()``
give the plain ``st.App`` the same ``/healthz`` endpoint, security headers and
Safari < 18.4 browser-compat shim that ``stx.App`` adds automatically.
Importing ``stx`` also adds ``.mount()`` to plain ``st.App``, so FastAPI is
attached with the same syntax as ``api.mount("/", streamlit_app)``:
``streamlit_app.mount("/", api)``. A root mount keeps Streamlit's own ``/``,
internals, auth and static assets first, and hands paths matching FastAPI's
routes (or their top-level prefixes, so ``/api/missing`` returns FastAPI's
JSON 404) to FastAPI.

FastAPI is optional (``pip install "streamlit-stx[app]"``, or pin
``>=1.3.0``); without it the ``/api/*`` routes are absent and the page +
``/healthz`` still work.

On Streamlit Community Cloud, open ``/~/+/docs`` (the public ``/docs`` is the
Cloud shell); ``streamlit_app.mount("/", api)`` attaches
``stx.CloudProxyMiddleware`` automatically on ``streamlit-stx>=1.2.0`` so
Swagger UI fetches ``/~/+/openapi.json`` and supports Cloud auth. See
``docs/community-cloud.md`` for details.

``.mount()`` follows Starlette's mount semantics (including for the root mount):
it does not run a mounted sub-app's lifespan. This example's FastAPI app has no
lifespan hooks; if yours needs
startup/shutdown logic, run ``api.router.lifespan_context(api)`` inside
``st.App``'s ``lifespan=`` hook.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import streamlit as st

import stx

SHOWCASE = Path(__file__).resolve().with_name("showcase.py")


def _load_items() -> list[dict[str, Any]]:
    """Rows served by ``GET /api/items`` in the same shape as the showcase grid."""
    teams = ("Core", "Data", "Design", "Ops")
    return [
        {
            "name": f"Row {i + 1:02d}",
            "team": teams[i % len(teams)],
            "score": ((i * 37) % 100) + 1,
            "active": i % 3 != 0,
        }
        for i in range(12)
    ]


def _in_streamlit_script_run() -> bool:
    """True only when Streamlit executes this file as a page script."""
    try:
        from streamlit.runtime.scriptrunner import get_script_run_ctx
    except ImportError:  # pragma: no cover - older Streamlit layout
        from streamlit.runtime.scriptrunner.script_run_context import (
            get_script_run_ctx,
        )
    return get_script_run_ctx(suppress_warning=True) is not None


if _in_streamlit_script_run():
    # If a `streamlit run` executes this file as a page script instead of
    # through ASGI discovery, explain how to launch it as an ASGI app.
    st.error(
        "This ASGI entrypoint needs Streamlit's `streamlit run` ASGI discovery "
        "(verified on 1.60.0, 1.67.0 and 1.69.0), or run "
        "`python examples/showcase_asgi.py` / "
        "`uvicorn examples.showcase_asgi:app`."
    )
else:
    try:
        from fastapi import FastAPI
    except ImportError:  # pragma: no cover - FastAPI is optional for this example
        api = None
    else:
        api = FastAPI(title="stx showcase API (mounted in Streamlit)")

        @api.get("/api/health")
        def api_health() -> dict[str, Any]:
            return {"status": "ok", "rows": len(_load_items())}

        @api.get("/api/items")
        def api_items() -> dict[str, Any]:
            return {"items": _load_items()}

    streamlit_app = st.App(
        SHOWCASE,
        routes=stx.standard_routes(),
        middleware=stx.standard_middleware(),
    )
    if api is not None:
        # Same root-mount syntax as api.mount("/", streamlit_app). Streamlit
        # keeps "/" and its internals; FastAPI serves its routes beside it
        # (/api/health, /api/items, /docs, /openapi.json).
        streamlit_app.mount("/", api)

    # Alias for `uvicorn examples.showcase_asgi:app`; `streamlit run` ASGI
    # discovery finds the preferred `streamlit_app` assignment directly.
    app = streamlit_app

    if __name__ == "__main__":
        app.run(
            config={
                "server.port": int(os.environ.get("PORT", "8501")),
                "server.address": "127.0.0.1",
            }
        )
