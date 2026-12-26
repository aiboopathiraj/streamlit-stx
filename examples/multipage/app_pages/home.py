"""Home page of the native Streamlit multipage example."""

from __future__ import annotations

import streamlit as st

import stx

st.title("Home")
st.caption(
    "Home, Analytics and Settings are separate scripts in `app_pages/`, wired together "
    "with `st.navigation` and `st.Page` in `app.py`."
)


def _on_workspace(value: str) -> None:
    st.session_state["mp_workspace"] = value.strip() or "Atlas"


workspace = str(st.session_state.get("mp_workspace", "Atlas"))
stx.input(
    "Workspace name",
    value=workspace,
    key="mp_workspace_input",
    on_change=_on_workspace,
    helper="Commits on blur/Enter; the other pages read this from shared session state.",
)
st.caption(f"Current workspace: **{workspace}**")

stx.rerun_badge("Home script runs", key="mp_home_runs")

c1, c2, c3 = st.columns(3)
with c1:
    stx.metric_card(
        "Projects",
        12,
        delta=8.3,
        delta_suffix="%",
        description="vs. last month",
        key="mp_home_projects",
    )
with c2:
    stx.metric_card("Open tasks", 34, description="across the workspace", key="mp_home_tasks")
with c3:
    stx.metric_card("Uptime", "99.9%", description="last 30 days", key="mp_home_uptime")

stx.bento_grid(
    [
        {
            "title": "Home",
            "value": "metric_card",
            "description": "shared theme controls live in app.py",
            "tag": "Page 1",
            "span": 2,
        },
        {
            "title": "Analytics",
            "value": "data_grid",
            "description": "sort, filter and page locally",
            "tag": "Page 2",
        },
        {
            "title": "Settings",
            "value": "session_state",
            "description": "shared Python state",
            "tag": "Page 3",
        },
    ],
    key="mp_home_bento",
)
