import streamlit as st

import stx

st.set_page_config(page_title="Account overview", layout="wide")
stx.setup(theme="nord")
st.title("Account overview")

m1, m2, m3 = st.columns(3)
with m1:
    stx.metric_card("Monthly revenue", "$48,120", delta=12.4, delta_suffix="%",
                    description="vs. last month", icon="trending-up",
                    sparkline=[32, 38, 35, 44, 41, 52, 58, 63], key="revenue")
with m2:
    stx.metric_card("Active incidents", 1, description="all systems operational",
                    icon="activity", key="incidents")
with m3:
    stx.metric_card("Rollout", "72%", description="of the fleet", icon="rocket", key="rollout")

stx.bento_grid(
    [
        {"title": "Enterprise renewals", "value": "18 due", "description": "next 30 days",
         "tag": "Action", "icon": "calendar", "accent": "primary", "span": 2},
        {"title": "Open incidents", "value": "1", "description": "all systems operational",
         "tag": "OK", "accent": "success"},
        {"title": "Failed payments", "value": "11", "description": "in current view",
         "accent": "destructive"},
        {"title": "Expansion pipeline", "value": "$84k", "description": "qualified leads",
         "accent": "accent"},
    ],
    key="overview_bento",
)
stx.progress(72, label="Quarter target", key="quarter_progress")
