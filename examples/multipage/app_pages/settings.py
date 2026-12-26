"""Settings page of the native Streamlit multipage example."""

from __future__ import annotations

import streamlit as st

import stx

st.title("Settings")
st.caption("State written here lives in `st.session_state`, shared with the other pages.")

if "mp_compact" not in st.session_state:
    st.session_state["mp_compact"] = False


def _on_compact(value: bool) -> None:
    st.session_state["mp_compact"] = value


stx.switch(
    "Compact page spacing",
    value=bool(st.session_state["mp_compact"]),
    key="mp_compact_switch",
    on_change=_on_compact,
    description="Demo preference stored in shared session state.",
)
stx.rerun_badge("Settings script runs", key="mp_settings_runs")

stx.json_viewer(
    {
        "workspace": st.session_state.get("mp_workspace", "Atlas"),
        "compact": bool(st.session_state.get("mp_compact", False)),
        "theme_setup": stx.setup_state(),
    },
    title="Shared Python state",
    key="mp_settings_json",
)
stx.alert(
    "Native Streamlit multipage",
    description=(
        "Add a file to app_pages/ and one st.Page entry in app.py. stx components "
        "and themes work on every page."
    ),
    variant="info",
    key="mp_settings_alert",
)
