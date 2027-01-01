import streamlit as st

import stx

st.set_page_config(page_title="Themed app", layout="wide")

# Applied on a first visit; a pick made in the browser is kept afterwards.
stx.setup(theme="claude", storage_key="acme-theme")

st.title("Themed app")
st.caption("A browser pick survives reloads; setup() does not overwrite it unless force=True.")

left, right, _ = st.columns([1, 1, 4])
with left:
    stx.theme_picker(key="picker")
with right:
    stx.theme_toggle(label="Light / dark", key="toggle")

stx.card(
    "Theme rules",
    icon="palette",
    items=[
        {"label": "Default", "value": "claude, until the user picks"},
        {"label": "force=True", "value": "pin the Python theme on every run"},
        {"label": "persist=False", "value": "store in sessionStorage instead"},
        {"label": "storage_key", "value": "isolate apps on one origin"},
    ],
    key="rules_card",
)
