"""Analytics page script for the cookbook multipage recipe."""

import streamlit as st

import stx

st.title("Analytics")
workspace = str(st.session_state.get("workspace", "Atlas"))
st.caption(f"Workspace **{workspace}** — this page is its own Streamlit script run.")

rows = [
    {
        "project": f"{workspace} / Project {i + 1:02d}",
        "team": ("Core", "Data", "Design", "Ops")[i % 4],
        "score": ((i * 37) % 100) + 1,
    }
    for i in range(12)
]
stx.data_grid(
    rows,
    [
        {"key": "project", "label": "Project"},
        {"key": "team", "label": "Team"},
        {"key": "score", "label": "Score", "format": "number", "align": "right"},
    ],
    title="Workspace scores",
    description="Client-side sorting, filtering and paging — zero reruns.",
    page_size=5,
    filterable=True,
    key="analytics_grid",
)
