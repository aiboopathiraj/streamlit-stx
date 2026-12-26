"""Smallest useful streamlit-stx app.

Run::

    streamlit run examples/quickstart.py

There is no ``stx.setup()`` call: the client runtime is mounted automatically
on the first ``stx.*`` component call, so the theme toggle works out of the
box. Add ``stx.setup(theme="nord")`` at the top if you want to pick the
starting theme from Python.
"""

from __future__ import annotations

import streamlit as st

import stx

st.set_page_config(page_title="stx quickstart", layout="centered")

st.title("streamlit-stx quickstart")
st.caption("No setup call needed — the client runtime auto-mounts on first use.")

left, right, _ = st.columns([1, 1, 3])
with left:
    stx.theme_picker(key="quick_theme_picker")
with right:
    stx.theme_toggle(key="quick_theme_toggle")

runs = stx.rerun_badge("Script runs", key="quick_runs")

if "greeted" not in st.session_state:
    st.session_state["greeted"] = ""

if stx.button("Say hello", icon="sparkles", key="quick_hello"):
    st.session_state["greeted"] = "Hello from Streamlit! (one rerun)"
    stx.toast(st.session_state["greeted"], title="Done", variant="success", key="quick_toast")

name = stx.input(
    "Your name",
    value=st.session_state.get("quick_name", ""),
    placeholder="Type and press Enter",
    on_change=lambda value: st.session_state.__setitem__("quick_name", value),
    key="quick_name_input",
)

if name:
    st.write(f"Nice to meet you, **{name}**.")
if st.session_state["greeted"]:
    st.success(st.session_state["greeted"])

st.caption(
    f"This script has run {runs} time(s) in this session. Switching themes, "
    "typing without pressing Enter, or opening a dialog does not increase it."
)
