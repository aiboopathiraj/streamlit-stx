"""Shared chrome for the cookbook's native multipage recipe."""

import streamlit as st

import stx

st.set_page_config(page_title="Atlas", page_icon=":material/explore:", layout="wide")
stx.setup(theme="nord")  # runs before the selected page script
st.session_state.setdefault("workspace", "Atlas")

left, right, _ = st.columns([1, 1, 4])
with left:
    stx.theme_picker(key="theme_picker")
with right:
    stx.theme_toggle(key="theme_toggle")

nav = st.navigation(
    [
        st.Page(
            "app_pages/home.py",
            title="Home",
            icon=":material/home:",
            url_path="home",
            default=True,
        ),
        st.Page(
            "app_pages/analytics.py",
            title="Analytics",
            icon=":material/bar_chart:",
            url_path="analytics",
        ),
        st.Page(
            "app_pages/settings.py",
            title="Settings",
            icon=":material/settings:",
            url_path="settings",
        ),
    ],
    position="top",
)
nav.run()
