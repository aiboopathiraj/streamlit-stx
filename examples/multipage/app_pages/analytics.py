"""Analytics page of the native Streamlit multipage example."""

from __future__ import annotations

import streamlit as st

import stx

st.title("Analytics")
workspace = str(st.session_state.get("mp_workspace", "Atlas"))
st.caption(
    f"Workspace **{workspace}** (read from shared `st.session_state`). "
    "Sorting, filtering and paging this grid stay in the browser."
)

stx.rerun_badge("Analytics script runs", key="mp_analytics_runs")

TEAMS = ("Core", "Data", "Design", "Ops")
rows = [
    {
        "project": f"{workspace} / Project {i + 1:02d}",
        "team": TEAMS[i % len(TEAMS)],
        "score": ((i * 37) % 100) + 1,
        "active": i % 3 != 0,
    }
    for i in range(12)
]
stx.data_grid(
    rows,
    [
        {"key": "project", "label": "Project"},
        {"key": "team", "label": "Team"},
        {"key": "score", "label": "Score", "format": "number", "align": "right"},
        {"key": "active", "label": "Active", "format": "boolean"},
    ],
    title="Workspace scores",
    description="Client-side DataGrid: local sort, filter and pagination with zero reruns.",
    page_size=5,
    filterable=True,
    key="mp_analytics_grid",
)
