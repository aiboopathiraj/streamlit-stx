import streamlit as st

import stx

st.set_page_config(page_title="Team space", layout="wide")
stx.setup(theme="nord")
st.title("Team space")

view = stx.tabs(
    [
        {"label": "Overview", "value": "overview"},
        {"label": "Orders", "value": "orders"},
        {"label": "Limits", "value": "limits"},
    ],
    value="overview",
    key="views",
)

if view == "overview":
    stx.bento_grid(
        [
            {"title": "Enterprise renewals", "value": "18 due", "tag": "Action", "span": 2},
            {"title": "Open incidents", "value": "1", "tag": "OK", "accent": "success"},
            {"title": "Expansion pipeline", "value": "$84k", "accent": "accent"},
        ],
        key="overview_bento",
    )
elif view == "orders":
    stx.empty_state(
        "No orders yet",
        description="Connect a data source to see orders for this workspace.",
        icon="folder",
        action_label="Refresh",
        action_icon="refresh-cw",
        key="orders_empty",
    )
else:
    section = stx.accordion(
        [
            {"title": "Data retention", "value": "retention", "content": "Events are kept for 90 days."},
            {"title": "Seats", "value": "seats", "content": "The Team plan includes 25 seats."},
        ],
        value="retention",
        key="limit_sections",
    )
    st.caption(f"Open section: {section}")
