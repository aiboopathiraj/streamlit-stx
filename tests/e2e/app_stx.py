"""``stx.App`` end-to-end fixture (health check + security headers + page).

Run with::

    python -m uvicorn app_stx:app --app-dir tests/e2e --port 8771

``streamlit run`` (tested on 1.60.0 and 1.69.0) auto-detects top-level
``st.App(...)``, ``FastAPI(...)`` and ``Starlette(...)`` assignments, but not
``stx.App(...)`` subclasses — this fixture defines only ``app = stx.App(...)``
(callable entrypoint, needs Streamlit >= 1.69), which is why it is served with
uvicorn rather than ``streamlit run``.
"""

from __future__ import annotations

import streamlit as st

import stx


def _on_app_click(_value: bool = True) -> None:
    st.session_state["app_clicks"] = int(st.session_state["app_clicks"]) + 1


def page() -> None:
    st.set_page_config(page_title="stx App e2e", layout="centered")
    st.title("stx.App")
    # Session state is per-browser-session, so initialise it inside the page
    # function rather than at module import time.
    if "app_clicks" not in st.session_state:
        st.session_state["app_clicks"] = 0
    stx.setup(theme="nord")
    stx.button("App button", key="app_button", on_click=_on_app_click)
    clicks = int(st.session_state["app_clicks"])
    st.markdown(f"<span data-e2e-clicks>{clicks}</span>", unsafe_allow_html=True)


app = stx.App(page)
