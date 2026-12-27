"""``stx.App``: Streamlit plus a JSON health check, mounted in FastAPI.

Run standalone (Streamlit's own ASGI app)::

    python examples/api_app.py

Or mounted inside your existing FastAPI/Starlette app::

    uvicorn examples.api_app:api --port 8501

Then try::

    curl -i http://localhost:8501/healthz
    curl -s http://localhost:8501/api/ping

``stx.App`` is a thin subclass of Streamlit's public ``st.App``. It adds a JSON
health endpoint (``GET /healthz`` by default) and conservative security headers
to every response, while forwarding routes, middleware, lifespan hooks and
error handling to ``st.App``.

Note: ``streamlit run`` (tested on 1.60.0, 1.67.0 and 1.69.0) auto-detects top-level
``st.App(...)``, ``FastAPI(...)`` and ``Starlette(...)`` assignments, but not
``stx.App(...)``. This module also contains ``api = FastAPI(...)``, so on those
versions ``streamlit run examples/api_app.py`` serves the FastAPI ``api``;
otherwise run the module directly or through ``uvicorn`` / ``fastapi dev``.
The callable ``stx.App(page)`` needs Streamlit >= 1.69 (upstream ``st.App``
only accepts a script path on 1.60–1.68). Every ``stx.*`` component still works
in normal ``streamlit run script.py`` mode.
"""

from __future__ import annotations

import streamlit as st

import stx


def _load_items() -> list[dict[str, object]]:
    rows: list[dict[str, object]] = []
    for i in range(6):
        rows.append(
            {
                "service": f"service-{i + 1}",
                "status": "healthy" if i % 3 else "degraded",
                "latency_ms": 42 + (i * 37) % 90,
                "region": ["us-east", "eu-west", "ap-south"][i % 3],
            }
        )
    return rows


def _clicked(_value: bool = True) -> None:
    st.session_state["api_checks"] = int(st.session_state["api_checks"]) + 1


def page() -> None:
    """The Streamlit script rendered by ``stx.App``."""
    st.set_page_config(page_title="stx App", layout="wide")
    if "api_checks" not in st.session_state:
        st.session_state["api_checks"] = 0

    st.title("Service health")
    st.caption(
        "Served by `stx.App` with a built-in `/healthz` endpoint. Mounted at `/` "
        "beside a plain FastAPI route when you run `uvicorn examples.api_app:api`."
    )

    head_left, head_right, _ = st.columns([1, 1, 4])
    with head_left:
        stx.theme_picker(key="api_theme_picker")
    with head_right:
        stx.theme_toggle(key="api_theme_toggle")
    stx.rerun_badge("Script runs", key="api_runs")

    rows = _load_items()
    healthy = sum(1 for r in rows if r["status"] == "healthy")
    m1, m2, m3 = st.columns(3)
    with m1:
        stx.metric_card("Services", len(rows), description="registered in this demo", key="api_metric_total")
    with m2:
        stx.metric_card(
            "Healthy",
            f"{healthy}/{len(rows)}",
            delta=0,
            description="responded to the last probe",
            key="api_metric_healthy",
        )
    with m3:
        stx.metric_card(
            "Manual checks",
            st.session_state["api_checks"],
            description="clicked in this session",
            icon="activity",
            key="api_metric_checks",
        )

    stx.button("Run a health check", on_click=_clicked, icon="shield", key="api_check_button")
    stx.data_grid(
        rows,
        [
            {"key": "service", "label": "Service", "format": "mono"},
            {"key": "status", "label": "Status", "format": "badge"},
            {"key": "latency_ms", "label": "Latency (ms)", "format": "number", "align": "right"},
            {"key": "region", "label": "Region"},
        ],
        title="Reported components",
        description="Sort, filter and page locally in the browser with zero reruns.",
        page_size=4,
        filterable=True,
        key="api_grid",
    )
    stx.alert(
        "Health check enabled",
        description="The `/healthz` endpoint is served by the same ASGI app as this page.",
        variant="info",
        key="api_health_alert",
    )
    with st.expander("How does this page serve /healthz?"):
        st.markdown(
            "`stx.App` inserts a small JSON route before Streamlit's catch-all route and "
            "wraps the ASGI app with a pure-ASGI middleware that adds "
            "`x-content-type-options`, `referrer-policy` and `x-frame-options` when a "
            "response does not already set them."
        )


app = stx.App(page)

try:
    from fastapi import FastAPI
except ImportError:  # pragma: no cover - FastAPI is optional for the example
    api = None
else:
    api = FastAPI(title="stx example API")
    api.add_api_route("/api/ping", lambda: {"pong": True})


    @api.get("/api/items")
    def list_items() -> dict[str, object]:
        return {"items": _load_items()}


    # Mounting the Streamlit ASGI app at "/" lets FastAPI routes registered
    # above keep precedence. The mounted app's `/healthz` is reached at
    # `/healthz` (the mount path is stripped from the path seen by stx.App).
    api.mount("/", app)


if __name__ == "__main__":
    app.run()
