"""Serve the multipage example through ``stx.App`` mounted in FastAPI.

Run::

    uvicorn examples.multipage.api:api --port 8502
    # or
    python examples.multipage/api.py

Then try::

    curl -i http://localhost:8502/healthz      # stx.App health JSON
    curl -s http://localhost:8502/api/pages    # FastAPI route
    # open http://localhost:8502/ for the multipage UI (Home, Analytics, Settings)

``stx.App(...)`` receives the path to ``app.py`` (a script-path entrypoint, so
this works on Streamlit 1.60+). Streamlit runs ``app.py``, its
``st.navigation(...)`` picks the page from the URL, and the page script runs.
FastAPI's lifespan owns the Streamlit runtime lifecycle, so startup and
shutdown happen once with the server.

The same pattern works with a callable multipage entrypoint on Streamlit 1.69+::

    def page() -> None:
        nav = st.navigation([st.Page(home_callable, ...), ...])
        stx.setup(theme="nord")
        nav.run()

    streamlit_app = stx.App(page)   # create st.Page objects inside the callable
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import stx

APP_SCRIPT = Path(__file__).resolve().with_name("app.py")

streamlit_app = stx.App(APP_SCRIPT)

try:
    from fastapi import FastAPI
except ImportError:  # pragma: no cover - FastAPI is optional for this example
    api = None  # type: ignore[assignment]
else:
    api = FastAPI(title="stx multipage API", lifespan=streamlit_app.lifespan())

    @api.get("/api/pages")
    def list_pages() -> dict[str, Any]:
        return {
            "pages": [
                {"url_path": "home", "title": "Home", "file": "app_pages/home.py"},
                {"url_path": "analytics", "title": "Analytics", "file": "app_pages/analytics.py"},
                {"url_path": "settings", "title": "Settings", "file": "app_pages/settings.py"},
            ],
            "health": "/healthz",
        }

    # Register the root mount last so /api/pages, /docs and /openapi.json stay
    # on FastAPI while /, /home, /analytics, /settings and /healthz reach stx.App.
    api.mount("/", streamlit_app)


if __name__ == "__main__":
    if api is None:
        streamlit_app.run()
    else:
        import uvicorn

        uvicorn.run(api, host="127.0.0.1", port=int(os.environ.get("PORT", "8502")))
