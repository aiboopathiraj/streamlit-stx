import streamlit as st

import stx

st.set_page_config(page_title="Settings", layout="wide")
stx.setup(theme="nord")

DEFAULTS: dict[str, object] = {
    "name": "Ada Lovelace",
    "language": "en",
    "digest": True,
    "alerts": ["security"],
}
for key, value in DEFAULTS.items():
    st.session_state.setdefault(key, value)


def save(key: str):
    return lambda value: st.session_state.__setitem__(key, value)


st.title("Workspace settings")
st.caption("Text inputs commit on blur or Enter. Selects, switches and groups commit on change.")
stx.rerun_badge("Script runs", key="runs")
stx.avatar(st.session_state["name"], subtitle="ada@example.com", status="online", key="avatar")

left, right = st.columns(2)
with left:
    stx.input(
        "Display name",
        value=str(st.session_state["name"]),
        icon="user",
        helper="Shown on comments and reports.",
        on_change=save("name"),
        key="name_input",
    )
    stx.select(
        "Language",
        [{"label": "English", "value": "en"}, {"label": "Deutsch", "value": "de"}],
        value=str(st.session_state["language"]),
        on_change=save("language"),
        key="language",
    )
with right:
    stx.switch(
        "Weekly digest",
        value=bool(st.session_state["digest"]),
        description="Summary of workspace activity every Monday.",
        on_change=save("digest"),
        key="digest",
    )
    stx.checkbox_group(
        "Alert categories",
        [
            {"label": "Security", "value": "security"},
            {"label": "Billing", "value": "billing"},
            {"label": "Product", "value": "product"},
        ],
        value=list(st.session_state["alerts"]),
        on_change=save("alerts"),
        key="alerts",
    )

if stx.button("Save changes", icon="save", key="save"):
    stx.toast(
        "Changes apply to this workspace only.",
        title="Settings saved",
        variant="success",
        key="saved_toast",
    )
