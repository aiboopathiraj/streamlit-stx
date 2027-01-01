import streamlit as st

import stx

st.set_page_config(page_title="Danger zone", layout="centered")
stx.setup(theme="nord")
st.title("Danger zone")

reset = stx.dialog(
    "Reset workspace…",
    title="Reset all settings?",
    description="This restores the values shown on your first visit.",
    body="Your saved settings are replaced when this rerun finishes.",
    confirm_label="Reset settings",
    cancel_label="Keep my settings",
    confirm_variant="destructive",
    trigger_variant="outline",
    trigger_icon="rotate-ccw",
    key="reset_dialog",
)
if reset == "confirm":
    stx.toast("Workspace reset.", title="Done", variant="success", key="reset_toast")
elif reset == "cancel":
    stx.toast("Nothing changed.", title="Cancelled", key="cancel_toast")

delete = stx.alert_dialog(
    "Delete project…",
    title="Delete project?",
    description="This permanently deletes the project and its data.",
    confirm_label="Delete project",
    destructive=True,
    key="delete_dialog",
)
if delete == "confirm":
    stx.toast("Project deleted.", title="Deleted", variant="destructive", key="delete_toast")
