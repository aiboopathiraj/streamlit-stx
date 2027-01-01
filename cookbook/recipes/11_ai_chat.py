import streamlit as st

import stx

st.set_page_config(page_title="AI chat", layout="wide")
stx.setup(theme="dracula")
st.title("Assistant")

ANSWERS = {
    "themes": ("Tell me about themes", "66 themes switch in the browser with zero reruns."),
    "reruns": ("When does the script rerun?", "Only when a value commits to Python."),
}
if "messages" not in st.session_state:
    st.session_state["messages"] = []


def answer(value: str) -> None:
    question, reply = ANSWERS[value]
    st.session_state["messages"] += [
        {"role": "user", "content": question},
        {"role": "assistant", "content": reply, "reasoning": f"Matched prompt '{value}'."},
    ]


stx.prompt_chips(
    [
        {"label": "Themes", "value": "themes", "icon": "palette"},
        {"label": "Reruns", "value": "reruns", "icon": "zap"},
    ],
    label="Suggested prompts",
    on_select=answer,
    key="chips",
)

for index, message in enumerate(st.session_state["messages"]):
    with st.chat_message(message["role"]):
        if message.get("reasoning"):
            stx.thinking_block(
                message["reasoning"],
                title="Reasoning",
                elapsed_seconds=0.6,
                default_open=False,
                key=f"thinking_{index}",
            )
        st.write(message["content"])

if prompt := st.chat_input("Ask about themes or reruns…"):
    st.session_state["messages"].append({"role": "user", "content": prompt})
    st.rerun()

with st.expander("Session state"):
    stx.json_viewer({"messages": st.session_state["messages"]}, title="Conversation", key="json")
