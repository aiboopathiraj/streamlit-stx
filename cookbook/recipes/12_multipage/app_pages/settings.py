"""Settings page script for the cookbook multipage recipe."""

import streamlit as st

import stx

st.title("Settings")
workspace = str(st.session_state.get("workspace", "Atlas"))
st.caption(f"Editing defaults for workspace **{workspace}**.")

if stx.switch("Weekly digest", value=True, description="Summary every Monday.", key="digest"):
    st.caption("Digest is on (the switch value is returned on its commit rerun).")

if stx.button("Save workspace", icon="save", key="save"):
    stx.toast(f"Saved {workspace}", title="Done", variant="success", key="saved_toast")
