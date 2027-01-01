import streamlit as st

import stx

st.set_page_config(page_title="Commands", layout="centered")
stx.setup(theme="nord")
st.title("Command palette")

action = stx.command_palette(
    [
        {"heading": "Navigate", "items": [
            {"label": "Open dashboard", "value": "dashboard", "icon": "layout-dashboard"},
            {"label": "New report", "value": "new_report", "icon": "file-text",
             "description": "Create a blank report", "keywords": ["create", "document"]},
        ]},
        {"heading": "Account", "items": [
            {"label": "Settings", "value": "settings", "icon": "settings"},
            {"label": "Sign out", "value": "logout", "icon": "log-out", "shortcut": "⌘⇧Q"},
        ]},
    ],
    trigger_label="Search commands…",
    placeholder="Type a command or search…",
    shortcut_key="mod+k",
    key="palette",
    on_select=lambda value: st.session_state.__setitem__("last_action", value),
)
if action:
    stx.toast(f"You picked: {action}", title="Command", variant="success", key="palette_toast")

chosen = stx.dropdown_menu(
    "Project actions",
    [
        {"label": "Open", "value": "open", "icon": "folder"},
        {"label": "Duplicate", "value": "duplicate", "icon": "copy"},
        "-",
        {"label": "Delete", "value": "delete", "icon": "trash", "destructive": True},
    ],
    key="project_menu",
)
if chosen:
    st.write(f"Menu action: **{chosen}**")
stx.kbd(["mod+k", "shift+?"], key="shortcut_hint")
st.caption(f"Last palette action: {st.session_state.get('last_action', '—')}")
