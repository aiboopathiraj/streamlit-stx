"""Multipage entrypoint using Streamlit's native ``st.navigation`` + ``st.Page``.

Run as a normal Streamlit app::

    streamlit run examples/multipage/app.py

Or serve the same pages through ``stx.App`` mounted in FastAPI::

    uvicorn examples.multipage.api:api --port 8502

Each page is a normal Streamlit script in ``app_pages/``. This entrypoint holds
the shared chrome (page config, theme setup, theme controls, shared session
state) and runs before ``page.run()`` on every rerun. Every page can use
``stx.*`` components as usual: the client runtime auto-mounts once per script
run and the user's theme choice persists in browser storage while they move
between pages.

To add a page, create ``app_pages/<name>.py`` and add one ``st.Page(...)``
entry below. Use a unique ``url_path`` (or filename) per page.
"""

from __future__ import annotations

import streamlit as st

import stx

st.set_page_config(page_title="streamlit-stx multipage", page_icon="🧭", layout="wide")
stx.setup(theme="nord")

# Session state is shared by the entrypoint and every page in the session.
if "mp_workspace" not in st.session_state:
    st.session_state["mp_workspace"] = "Atlas"

# Shared chrome rendered above the current page.
head_left, head_right, _ = st.columns([1, 1, 4])
with head_left:
    stx.theme_picker(key="mp_theme_picker")
with head_right:
    stx.theme_toggle(key="mp_theme_toggle")

# position="top" gives a horizontal menu for the three pages. Use "sidebar"
# (the default) for many pages or grouped sections: pass {"Section": [...]}.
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
