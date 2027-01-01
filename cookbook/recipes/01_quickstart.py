import streamlit as st

import stx

st.set_page_config(page_title="Hello stx", layout="centered")
st.title("streamlit-stx")

# Optional: the client runtime auto-mounts on the first stx.* call.
left, right, _ = st.columns([1, 1, 3])
with left:
    stx.theme_picker(key="picker")
with right:
    stx.theme_toggle(key="toggle")

stx.rerun_badge("Script runs", key="runs")

if stx.button("Say hello", icon="sparkles", key="hello"):
    stx.toast("Hello from Streamlit!", title="Done", variant="success", key="toast")
