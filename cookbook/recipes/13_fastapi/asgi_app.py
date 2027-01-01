"""Streamlit owns / and mounts FastAPI beside it: streamlit run asgi_app.py."""

from pathlib import Path
from typing import Any

import streamlit as st
from fastapi import FastAPI

import stx

api = FastAPI(title="My API")


@api.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@api.get("/api/items")
def items() -> dict[str, list[dict[str, Any]]]:
    return {"items": [{"id": "1", "name": "First"}, {"id": "2", "name": "Second"}]}


# Plain st.App (not stx.App) so `streamlit run` discovers it; stx adds .mount().
streamlit_app = st.App(
    Path(__file__).resolve().with_name("app.py"),
    routes=stx.standard_routes(),          # adds /healthz
    middleware=stx.standard_middleware(),  # security headers + browser polyfill
)
streamlit_app.mount("/", api)              # FastAPI keeps /api/*, /docs, /openapi.json
app = streamlit_app                        # for `uvicorn asgi_app:app`

if __name__ == "__main__":
    streamlit_app.run()
