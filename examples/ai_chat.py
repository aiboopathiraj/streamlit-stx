"""A small AI-assistant chat shell built with streamlit-stx components.

Run::

    streamlit run examples/ai_chat.py

This example makes **no** model API calls: replies come from a tiny local
responder so it runs offline. Swap ``_reply`` for your own LLM call to use it
for real. It mixes ``stx`` components with native ``st.chat_input`` /
``st.chat_message`` to show that the kit layers on top of Streamlit.
"""

from __future__ import annotations

import streamlit as st

import stx

st.set_page_config(page_title="stx AI chat", layout="wide")
stx.setup(theme="dracula")

WELCOME = {
    "role": "assistant",
    "content": "Hi! Ask me about streamlit-stx themes, components or rerun behaviour.",
    "reasoning": "Greeting the user and offering example topics.",
}
if "chat_messages" not in st.session_state:
    st.session_state["chat_messages"] = [WELCOME]
    st.session_state["chat_flash"] = None
    st.session_state["chat_style"] = "balanced"
    st.session_state["chat_show_reasoning"] = True
    st.session_state["chat_creativity"] = 35


def _reply(prompt: str) -> tuple[str, str]:
    """Return ``(answer, reasoning)`` for a prompt using only local rules."""
    text = prompt.lower()
    if "theme" in text or "color" in text or "colour" in text:
        return (
            "streamlit-stx ships 66 themes. Use the picker above or the light/dark "
            "toggle: switching happens in the browser with zero Streamlit reruns, "
            "and the choice is remembered in localStorage.",
            "Matched keywords 'theme'/'color' → describe the bundled palette picker "
            "and client-side switching.",
        )
    if "component" in text or "widget" in text or "what is stx" in text:
        return (
            "There are 45 component kinds, from inputs and dialogs to a DataGrid, "
            "command palette, prompt chips, thinking block and FilterBar. Every "
            "wrapper mounts the single prebuilt Components V2 bundle.",
            "Matched component keywords → summarise the component catalogue.",
        )
    if "rerun" in text or "slow" in text:
        return (
            "Local interactions never touch Python: opening dialogs, sorting and "
            "filtering a client DataGrid, drafting filters, and switching themes. "
            "Only committed values and triggers cause a rerun, and FilterBar commits "
            "all its fields together in one rerun.",
            "Matched rerun keywords → explain the client-first interaction model.",
        )
    return (
        "This offline demo doesn't call a model, but your real backend can plug in "
        "here. Try asking about 'themes', 'components' or 'reruns'.",
        "No keyword matched → explain that this is a deterministic offline responder.",
    )


def _append_user(prompt: str) -> None:
    answer, reasoning = _reply(prompt)
    messages = list(st.session_state["chat_messages"])
    messages.append({"role": "user", "content": prompt})
    messages.append({"role": "assistant", "content": answer, "reasoning": reasoning})
    st.session_state["chat_messages"] = messages


def _on_chip(value: str) -> None:
    labels = {
        "themes": "Tell me about themes",
        "components": "What components are bundled?",
        "reruns": "When does the script rerun?",
    }
    _append_user(labels.get(value, value))


def _on_command(value: str) -> None:
    if value == "clear":
        st.session_state["chat_messages"] = [WELCOME]
        st.session_state["chat_flash"] = "Conversation cleared"
    elif value == "summarize":
        turns = len(st.session_state["chat_messages"])
        _append_user("Please summarise the bundled components of stx")
        st.session_state["chat_flash"] = f"Summarised after {turns} message(s)"
    else:
        _append_user("When does the script rerun?")


def _new_chat(_value: bool = True) -> None:
    st.session_state["chat_messages"] = [WELCOME]
    st.session_state["chat_flash"] = "Started a new chat"


st.title("streamlit-stx assistant")
st.caption("Offline demo UI: local deterministic replies, no API key, no network calls.")

top_a, top_b, _ = st.columns([1, 1, 4])
with top_a:
    stx.theme_picker(key="chat_theme_picker")
with top_b:
    stx.theme_toggle(key="chat_theme_toggle")
stx.rerun_badge("Script runs", key="chat_runs")

if st.session_state["chat_flash"]:
    stx.toast(st.session_state["chat_flash"], title="Done", variant="success", duration=4, key="chat_toast")
    st.session_state["chat_flash"] = None

sidebar, main = st.columns([1, 3], gap="large")
with sidebar:
    stx.card(
        "Assistant settings",
        subtitle="UI preferences for this demo",
        items=[
            {"label": "Reply style", "value": st.session_state["chat_style"]},
            {"label": "Show reasoning", "value": "yes" if st.session_state["chat_show_reasoning"] else "no"},
        ],
        icon="settings",
        key="chat_settings_card",
    )
    stx.toggle_group(
        "Reply style",
        [{"label": "Concise", "value": "concise"}, {"label": "Balanced", "value": "balanced"}],
        value=st.session_state["chat_style"],
        on_change=lambda v: st.session_state.__setitem__("chat_style", v),
        key="chat_style_toggle",
    )
    stx.switch(
        "Show reasoning",
        value=bool(st.session_state["chat_show_reasoning"]),
        description="Display the thinking block for assistant replies.",
        on_change=lambda v: st.session_state.__setitem__("chat_show_reasoning", bool(v)),
        key="chat_reasoning_switch",
    )
    stx.slider(
        "Creativity",
        0,
        100,
        st.session_state["chat_creativity"],
        step=5,
        unit="%",
        on_change=lambda v: st.session_state.__setitem__("chat_creativity", int(v)),
        key="chat_creativity_slider",
    )
    stx.command_palette(
        [
            {
                "heading": "Chat",
                "items": [
                    {"label": "New chat", "value": "new", "icon": "plus", "description": "Reset the conversation"},
                    {"label": "Clear conversation", "value": "clear", "icon": "trash", "description": "Remove all messages"},
                    {"label": "Summarise stx components", "value": "summarize", "icon": "sparkles", "description": "Ask a seeded question"},
                    {"label": "Explain reruns", "value": "reruns", "icon": "zap", "description": "When does Python run?"},
                ],
            }
        ],
        trigger_label="Commands",
        key="chat_commands",
        on_select=_on_command,
    )
    stx.button("New chat", variant="outline", icon="plus", on_click=_new_chat, key="chat_new_button")
    stx.link_button("Streamlit docs", "https://docs.streamlit.io", icon="external-link", variant="ghost", key="chat_docs_link")

with main:
    stx.thinking_block(
        "Warming up the offline responder.\nLoaded 66 bundled themes and 45 component kinds.\nReady.",
        title="Session setup",
        status="done",
        elapsed_seconds=0.4,
        default_open=False,
        key="chat_setup_thinking",
    )

    for index, message in enumerate(st.session_state["chat_messages"]):
        if message["role"] == "user":
            with st.chat_message("user"):
                st.markdown(message["content"])
        else:
            with st.chat_message("assistant", avatar="🤖"):
                thinking = message.get("reasoning")
                if thinking and st.session_state["chat_show_reasoning"]:
                    stx.thinking_block(
                        thinking,
                        title="Reasoning",
                        elapsed_seconds=0.6,
                        status="done",
                        default_open=False,
                        key=f"chat_think_{index}",
                    )
                st.markdown(message["content"])

    stx.prompt_chips(
        [
            {"label": "Themes", "value": "themes", "icon": "palette", "description": "How does client-side theming work?"},
            {"label": "Components", "value": "components", "icon": "layers", "description": "What is in the kit?"},
            {"label": "Reruns", "value": "reruns", "icon": "zap", "description": "Which actions touch Python?"},
        ],
        label="Suggested prompts",
        key="chat_chips",
        on_select=_on_chip,
    )

if prompt := st.chat_input("Ask about themes, components or reruns…"):
    _append_user(prompt)
    st.rerun()

with st.expander("Current conversation as JSON"):
    stx.json_viewer(
        {"messages": st.session_state["chat_messages"], "style": st.session_state["chat_style"]},
        title="Session state",
        expanded_depth=1,
        max_height=320,
        key="chat_state_json",
    )
