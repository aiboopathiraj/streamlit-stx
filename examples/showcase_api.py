"""FastAPI API beside the full showcase, served through ``stx.App``.

Run the composed FastAPI app (recommended)::

    uvicorn examples.showcase_api:api --port 8501
    # or
    python examples.showcase_api.py

Then try::

    curl -i http://localhost:8501/healthz       # stx.App health JSON
    curl -s http://localhost:8501/api/health    # FastAPI route
    curl -s http://localhost:8501/api/items     # FastAPI route
    # open http://localhost:8501/ for the 44-kind showcase page

``examples/showcase.py`` stays a normal Streamlit script, so
``streamlit run examples/showcase.py`` keeps working on every supported
Streamlit version. This module wraps that script path in ``stx.App`` and
mounts it on FastAPI:

* script-path ``stx.App(...)`` works on Streamlit 1.60+ (a callable
  ``stx.App(page)`` needs Streamlit 1.69+);
* ``FastAPI(lifespan=streamlit_app.lifespan())`` lets the parent app start and
  stop the Streamlit runtime once, and the mounted app serves its ``/healthz``
  endpoint and security headers under the same origin;
* routes registered before ``api.mount("/", streamlit_app)`` keep precedence,
  so ``/api/*``, ``/docs`` and ``/openapi.json`` stay on FastAPI and every other
  path reaches Streamlit.

FastAPI is optional (``pip install "streamlit-stx[app]"``, or pin
``>=1.1.2``); without it, ``python examples/showcase_api.py`` starts the
standalone ``stx.App`` (health endpoint + showcase page) without the
``/api/*`` routes.

On Streamlit Community Cloud, open ``/~/+/docs`` (the public ``/docs`` is the
Cloud shell); ``api.mount("/", streamlit_app)`` attaches
``stx.CloudProxyMiddleware`` automatically on ``streamlit-stx>=1.2.0`` so
Swagger UI fetches ``/~/+/openapi.json`` and supports Cloud auth. See
``docs/community-cloud.md`` for details.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import stx

SHOWCASE = Path(__file__).resolve().with_name("showcase.py")

# Script path (not a callable): works on Streamlit 1.60+.
streamlit_app = stx.App(SHOWCASE)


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


try:
    from fastapi import FastAPI
except ImportError:  # pragma: no cover - FastAPI is optional for this example
    api = None  # type: ignore[assignment]
else:
    api = FastAPI(title="stx showcase API", lifespan=streamlit_app.lifespan())

    @api.get("/api/health")
    def api_health() -> dict[str, Any]:
        return {"status": "ok", "rows": len(_load_items())}

    @api.get("/api/items")
    def api_items() -> dict[str, Any]:
        return {"items": _load_items()}

    # Mount last so the FastAPI routes above keep precedence and every other
    # path reaches stx.App (including its /healthz endpoint and headers).
    api.mount("/", streamlit_app)


if __name__ == "__main__":
    if api is None:
        streamlit_app.run()
    else:
        import uvicorn

        uvicorn.run(api, host="127.0.0.1", port=int(os.environ.get("PORT", "8501")))
