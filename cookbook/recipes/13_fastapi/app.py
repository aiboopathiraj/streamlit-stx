"""Streamlit page rendered by the wrapper: api.py or asgi_app.py mounts this script."""

import streamlit as st

import stx

st.set_page_config(page_title="Mounted page", layout="wide")
st.title("Mounted inside FastAPI")
st.caption("An ordinary Streamlit script. FastAPI serves /api/* and mounts it at /.")

left, right, _ = st.columns([1, 1, 4])
with left:
    stx.theme_picker(key="picker")
with right:
    stx.theme_toggle(key="toggle")

stx.metric_card("Health endpoint", "/healthz", description="served by stx.App", icon="activity", key="m")
stx.bento_grid([
    {"title": "FastAPI", "value": "/api/*", "description": "routes registered first", "span": 2},
    {"title": "Streamlit", "value": "/", "description": "everything else reaches stx.App"},
], key="bento")
