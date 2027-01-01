import streamlit as st

import stx

st.set_page_config(page_title="Debug & verify", layout="centered")
stx.setup(theme="nord")
st.title("Debug & verify")

name = stx.input("Name", value="Ada", key="name")
stx.switch("Alerts", value=True, key="alerts")
st.caption(f"Input returned: {name}")

info = stx.debug()  # renders its own expander and returns the same dict
st.caption(
    f"stx {info['streamlit_stx']} on Streamlit {info['streamlit']} — "
    f"{len(info['components'])} component(s) tracked, run counter {info['run_counter']}"
)

raw = st.session_state.get("_stx_input_name", {})
stx.json_viewer(raw, title="Raw state: _stx_input_name (after a browser commit)", key="raw_state")
