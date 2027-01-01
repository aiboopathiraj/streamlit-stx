"""Home page script for the cookbook multipage recipe."""

import streamlit as st

import stx

st.title("Home")
workspace = str(st.session_state.get("workspace", "Atlas"))
st.caption(f"Workspace **{workspace}** — read from shared `st.session_state` on every page.")


def _rename(value: str) -> None:
    st.session_state["workspace"] = value.strip() or "Atlas"


stx.input(
    "Workspace name",
    value=workspace,
    on_change=_rename,
    helper="Commits on blur or Enter; Analytics and Settings see the new value.",
    key="workspace_input",
)

c1, c2, c3 = st.columns(3)
with c1:
    stx.metric_card("Projects", 12, delta=8.3, delta_suffix="%", description="vs. last month", key="m1")
with c2:
    stx.metric_card("Open tasks", 34, description="across the workspace", key="m2")
with c3:
    stx.metric_card("Uptime", "99.9%", description="last 30 days", key="m3")
