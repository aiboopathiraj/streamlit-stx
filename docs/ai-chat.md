# Building an AI chat UI with streamlit-stx

`streamlit-stx` is a **UI kit**, not an LLM client or agent framework. It
provides the interface pieces an AI app usually needs:

- `stx.thinking_block` — a collapsible reasoning/progress panel;
- `stx.prompt_chips` — suggested prompts that emit one selection;
- `stx.command_palette` — searchable commands/actions (⌘K-style);
- `stx.json_viewer` — collapsible JSON tree with copy;
- `stx.toast`, `stx.card`, `stx.data_grid`, `stx.filter_bar` for feedback,
  evaluation tables and retrieval filters;
- native Streamlit `st.chat_message` and `st.chat_input` for the conversation
  itself.

It deliberately does **not** include an LLM SDK, provider credentials, a vector
database, streaming transport or guardrails. Use your preferred provider SDK
or an OpenAI-compatible client; see
[capabilities-and-limitations.md](capabilities-and-limitations.md).

A complete offline demo lives in [`examples/ai_chat.py`](../examples/ai_chat.py)
(no network calls, deterministic local replies). Run:

```bash
streamlit run examples/ai_chat.py
```

## Minimal chat recipe

This version replaces the offline responder with a provider-agnostic stub.
Keep API keys in environment variables or Streamlit secrets; never send them
to the browser.

```python
from __future__ import annotations

import os
import streamlit as st

import stx

st.set_page_config(page_title="AI chat", layout="wide")
stx.setup(theme="dracula")

if "messages" not in st.session_state:
    st.session_state["messages"] = []
    st.session_state["reasoning"] = []


def _reply(prompt: str) -> tuple[str, str]:
    """Return (answer, reasoning). Replace with your LLM call."""
    # Example with an SDK of your choice:
    # client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
    # resp = client.responses.create(model="...", input=prompt)
    # return resp.output_text, "collected via provider"
    return f"Offline echo: {prompt}", "No model call was made."


def _ask(prompt: str) -> None:
    answer, reasoning = _reply(prompt)
    st.session_state["messages"].extend(
        [
            {"role": "user", "content": prompt},
            {"role": "assistant", "content": answer, "reasoning": reasoning},
        ]
    )


st.title("Assistant")
stx.rerun_badge("Script runs", key="runs")

for i, message in enumerate(st.session_state["messages"]):
    with st.chat_message(message["role"]):
        if message["role"] == "assistant" and message.get("reasoning"):
            stx.thinking_block(
                message["reasoning"],
                title="Reasoning",
                status="done",
                default_open=False,
                key=f"reasoning_{i}",
            )
        st.markdown(message["content"])

picked = stx.prompt_chips(
    [
        {"label": "Summarise", "value": "Summarise the document"},
        {"label": "Next steps", "value": "List concrete next steps"},
    ],
    label="Try a prompt",
    key="chips",
)
if picked:
    _ask(picked)
    st.rerun()

if prompt := st.chat_input("Ask anything…"):
    _ask(prompt)
    st.rerun()

with st.expander("Debug state"):
    stx.json_viewer(
        {"messages": st.session_state["messages"]},
        title="Conversation state",
        max_height=280,
        key="state_json",
    )
```

Reruns behave as expected from the rest of the kit: prompt chips and
`st.chat_input` commit once; typing in the chat input does not rerun Python
until send; opening the thinking block or the JSON viewer is client-side.

## Streaming responses

`st.write_stream` (Streamlit 1.60+) streams a Python generator to the browser.
A simple pattern:

```python
def _stream_reply(prompt: str):
    # Replace with your provider's streaming iterator; yield plain text chunks.
    for word in f"Offline stream: {prompt}".split():
        yield word + " "


if prompt := st.chat_input("Ask anything…"):
    st.session_state["messages"].append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)
    with st.chat_message("assistant"):
        answer = st.write_stream(_stream_reply(prompt))
    st.session_state["messages"].append({"role": "assistant", "content": str(answer)})
    st.rerun()
```

Show `stx.thinking_block(..., status="thinking")` while waiting for a
non-streaming call (for example after a button click or from a spinner state),
then replace it with `status="done"` on the next run. Because Streamlit reruns
the script top-to-bottom, store the final answer in `st.session_state` before
rerunning; do not keep provider clients in session state.

## Adding commands, filters and observability

- **Command palette** — `stx.command_palette([{"heading": "Chat", "items": [...]}], on_select=...)`
  for "New chat", "Clear", "Export JSON" and similar actions. It opens with 0
  reruns and fires one trigger on selection.
- **Retrieval filters** — `stx.filter_bar` keeps drafts local and commits all
  changed fields in exactly one rerun; pass the returned dict to your retriever.
- **Sources / citations** — render sources in a `stx.json_viewer` or
  `stx.data_grid` (client-side sorting/paging is local); keep untrusted model
  output escaped by normal `st.markdown` defaults.
- **Evaluation table** — use `stx.data_grid` with `selectable=True` and
  `on_row_click` to inspect model runs.
- **Feedback** — `stx.toast("Saved", variant="success")` after a feedback
  button; `stx.alert` for warnings/errors.
- **Thinking/progress** — `stx.thinking_block(content, status="thinking" | "done" | "error", elapsed_seconds=...)`.

## Production notes

- **Secrets**: read provider keys from environment variables or
  `st.secrets`; never interpolate them into page markup or expose them through
  `/api/*` responses. Community Cloud users configure secrets in the Cloud
  dashboard; self-hosted users use environment variables or a secrets manager.
- **Prompt/response safety**: validate user input, cap token/length budgets,
  log request IDs rather than secrets, and handle provider timeouts/rate limits
  with user-visible error states (`stx.alert` or `stx.toast`).
- **API vs UI**: if the model call belongs in FastAPI, protect the route with
  JWT auth ([fastapi-auth.md](fastapi-auth.md)) and call it from the browser
  with the Cloud query-token pattern or from server-side Python with a normal
  `Authorization` header. Never embed long-lived provider keys in browser
  JavaScript.
- **Community Cloud**: long-running streaming requests are still subject to
  the Cloud proxy's timeout/behavior; test your streaming path there and keep
  `/~/+/` URLs in mind. No `/~/+/` handling is needed in your LLM code.
- **Scale-out / future TypeScript SPA**: expose model streaming as standard
  SSE/WebSocket endpoints on FastAPI so both Streamlit and a future
  React/TypeScript SPA can consume the same stream; see the
  [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).

See [`examples/ai_chat.py`](../examples/ai_chat.py) for the styled sidebar,
settings and command-palette version.
