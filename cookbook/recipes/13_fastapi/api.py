"""FastAPI owns / and mounts the Streamlit page: uvicorn api:api --port 8501."""
from pathlib import Path
from typing import Any

import stx

streamlit_app = stx.App(Path(__file__).resolve().with_name("app.py"))  # script path: 1.60+
try:
    from fastapi import FastAPI
except ImportError:  # FastAPI is optional: pip install "streamlit-stx[app]"
    api = None  # type: ignore[assignment]
else:
    # FastAPI owns the lifespan: Streamlit starts and stops once with the server.
    api = FastAPI(title="My API", lifespan=streamlit_app.lifespan())

    @api.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @api.get("/api/items")
    def items() -> dict[str, list[dict[str, Any]]]:
        return {"items": [{"id": "1", "name": "First"}, {"id": "2", "name": "Second"}]}

    # Mount LAST so /api/*, /docs and /openapi.json stay on FastAPI.
    api.mount("/", streamlit_app)  # unmatched paths reach stx.App, including /healthz

if __name__ == "__main__":
    if api is None:
        streamlit_app.run()
    else:
        import uvicorn

        uvicorn.run(api, host="127.0.0.1", port=8501)
