"""Workspace settings page: forms, confirmation dialog, toasts and theming.

Run::

    streamlit run examples/settings.py

Every control persists its value through ``st.session_state`` when it commits;
the Save button shows a toast on the rerun that follows the click.
"""

from __future__ import annotations

import time

import streamlit as st

import stx

st.set_page_config(page_title="stx settings", layout="wide")
stx.setup(theme="nord")

DEFAULTS: dict[str, object] = {
    "set_display_name": "Ada Lovelace",
    "set_email": "ada@example.com",
    "set_language": "en",
    "set_timezone": "utc",
    "set_density": "comfortable",
    "set_public": False,
    "set_digest": True,
    "set_alerts": ["security", "billing"],
    "set_frequency": "daily",
    "set_two_factor": True,
    "set_timeout": 30,
    "set_page_size": 25,
    "set_review_date": "2027-01-15",
    "set_flash": None,
    "set_saved_at": "never",
}
for _key, _default in DEFAULTS.items():
    if _key not in st.session_state:
        st.session_state[_key] = _default


def _set(key: str):
    def _callback(value: object) -> None:
        st.session_state[key] = value

    return _callback


def _save(_value: bool = True) -> None:
    st.session_state["set_saved_at"] = time.strftime("%H:%M:%S")
    st.session_state["set_flash"] = ("Settings saved", "success")


def _reset(_value: bool = True) -> None:
    for key, value in DEFAULTS.items():
        if key not in {"set_flash", "set_saved_at"}:
            st.session_state[key] = list(value) if isinstance(value, list) else value
    st.session_state["set_flash"] = ("Settings reset to defaults", "info")


def _cancel_reset(_value: bool = True) -> None:
    st.session_state["set_flash"] = ("Reset cancelled", "default")


st.title("Workspace settings")
st.caption(f"Last saved: {st.session_state['set_saved_at']}")

header_left, header_right, _ = st.columns([1, 1, 4])
with header_left:
    stx.theme_picker(key="set_theme_picker")
with header_right:
    stx.theme_toggle(key="set_theme_toggle")
stx.rerun_badge("Script runs", key="set_runs")

if st.session_state["set_flash"]:
    flash_title, flash_variant = st.session_state["set_flash"]
    stx.toast(
        "Changes apply to this workspace only.",
        title=flash_title,
        variant=flash_variant,
        duration=5,
        key="set_toast",
    )
    st.session_state["set_flash"] = None

st.header("Profile")
stx.avatar(
    st.session_state["set_display_name"],
    subtitle=st.session_state["set_email"],
    status="online",
    key="set_avatar",
)
p1, p2 = st.columns(2)
with p1:
    stx.input(
        "Display name",
        value=st.session_state["set_display_name"],
        icon="user",
        helper="Shown on comments and reports.",
        on_change=_set("set_display_name"),
        key="set_name_input",
    )
    stx.select(
        "Language",
        [{"label": "English", "value": "en"}, {"label": "Deutsch", "value": "de"}, {"label": "日本語", "value": "ja"}],
        value=st.session_state["set_language"],
        on_change=_set("set_language"),
        key="set_language_select",
    )
    stx.toggle_group(
        "Interface density",
        [{"label": "Comfortable", "value": "comfortable"}, {"label": "Compact", "value": "compact"}],
        value=st.session_state["set_density"],
        on_change=_set("set_density"),
        key="set_density_toggle",
    )
with p2:
    stx.input(
        "Email address",
        value=st.session_state["set_email"],
        type="email",
        icon="mail",
        on_change=_set("set_email"),
        key="set_email_input",
    )
    stx.select(
        "Time zone",
        [{"label": "UTC", "value": "utc"}, {"label": "Europe/Berlin", "value": "berlin"}, {"label": "Asia/Kolkata", "value": "kolkata"}],
        value=st.session_state["set_timezone"],
        on_change=_set("set_timezone"),
        key="set_timezone_select",
    )
    stx.switch(
        "Public profile",
        value=bool(st.session_state["set_public"]),
        description="Let other workspace members find your profile.",
        on_change=_set("set_public"),
        key="set_public_switch",
    )

st.header("Notifications")
n1, n2 = st.columns(2)
with n1:
    stx.switch(
        "Weekly digest",
        value=bool(st.session_state["set_digest"]),
        description="Summary of workspace activity every Monday.",
        on_change=_set("set_digest"),
        key="set_digest_switch",
    )
    stx.radio_group(
        "Delivery frequency",
        [{"label": "Real time", "value": "realtime"}, {"label": "Daily", "value": "daily"}, {"label": "Weekly", "value": "weekly"}],
        value=st.session_state["set_frequency"],
        orientation="horizontal",
        on_change=_set("set_frequency"),
        key="set_frequency_radio",
    )
with n2:
    stx.checkbox_group(
        "Alert categories",
        [{"label": "Security", "value": "security"}, {"label": "Billing", "value": "billing"}, {"label": "Product", "value": "product"}],
        value=list(st.session_state["set_alerts"]),
        on_change=_set("set_alerts"),
        key="set_alerts_group",
    )

st.header("Security and data")
s1, s2, s3 = st.columns(3)
with s1:
    stx.switch(
        "Two-factor authentication",
        value=bool(st.session_state["set_two_factor"]),
        on_change=_set("set_two_factor"),
        key="set_2fa_switch",
    )
    stx.date_picker(
        "Access review date",
        value=st.session_state["set_review_date"],
        on_change=_set("set_review_date"),
        key="set_review_date",
    )
with s2:
    stx.slider(
        "Session timeout (minutes)",
        5,
        120,
        st.session_state["set_timeout"],
        step=5,
        unit=" min",
        on_change=_set("set_timeout"),
        key="set_timeout_slider",
    )
with s3:
    stx.number_input(
        "Rows per page",
        value=st.session_state["set_page_size"],
        min_value=10,
        max_value=100,
        step=5,
        on_change=_set("set_page_size"),
        key="set_page_size_input",
    )

st.divider()
actions_left, actions_right, _ = st.columns([1, 1, 4])
with actions_left:
    stx.button("Save changes", icon="save", on_click=_save, key="set_save")
with actions_right:
    stx.dialog(
        "Reset to defaults…",
        title="Reset all settings?",
        description="This restores the values shown on your first visit.",
        body="Your saved settings are replaced when this rerun finishes.",
        confirm_label="Reset settings",
        cancel_label="Keep my settings",
        confirm_variant="destructive",
        trigger_variant="outline",
        trigger_icon="rotate-ccw",
        on_confirm=_reset,
        on_cancel=_cancel_reset,
        key="set_reset_dialog",
    )

with st.expander("Current settings as Python state"):
    stx.json_viewer(
        {
            "display_name": st.session_state["set_display_name"],
            "email": st.session_state["set_email"],
            "language": st.session_state["set_language"],
            "timezone": st.session_state["set_timezone"],
            "density": st.session_state["set_density"],
            "public": st.session_state["set_public"],
            "digest": st.session_state["set_digest"],
            "alerts": st.session_state["set_alerts"],
            "frequency": st.session_state["set_frequency"],
            "two_factor": st.session_state["set_two_factor"],
            "timeout": st.session_state["set_timeout"],
            "page_size": st.session_state["set_page_size"],
            "review_date": st.session_state["set_review_date"],
        },
        title="Settings",
        key="set_state_json",
    )

stx.empty_state(
    "Need audit logs?",
    description="Audit log export lives in the Team plan.",
    icon="shield",
    action_label="Open docs",
    action_icon="external-link",
    on_action=lambda _v=True: st.session_state.__setitem__("set_flash", ("Audit logs are not part of this demo", "info")),
    key="set_empty",
)
