"""End-to-end fixture app for streamlit-stx.

Run with:
    .venv/bin/python -m streamlit run tests/e2e/app.py --server.port 8770 --server.headless true

Query parameters:
    suite=interact (default)  focused widgets used by the Playwright assertions
    suite=all                 mounts every bundled component kind once

The current Python-side state is printed with ``st.text("STATE " + json)`` so
the Playwright script can assert callbacks, reruns and committed values.
"""

from __future__ import annotations

import html
import json

import streamlit as st

import stx

st.set_page_config(page_title="stx e2e", layout="wide")

DEFAULTS: dict[str, object] = {
    "clicks": 0,
    "name": "Ada",
    "fruit": "apple",
    "country": "in",
    "filter_commits": 0,
    "applied_filters": {"q": "", "region": "", "tags": []},
    "client_selected": [],
    "client_clicked": None,
    "srv_selected": [],
    "dialog_result": None,
    "cmd_selected": None,
    "prompt_pick": None,
    "flash": False,
}
for _key, _default in DEFAULTS.items():
    st.session_state.setdefault(_key, _default)
# Reset per-session UI state when the browser reloads (new Streamlit session).
st.session_state.setdefault("_e2e_session_started", False)
if not st.session_state["_e2e_session_started"]:
    st.session_state["_e2e_session_started"] = True

suite = st.query_params.get("suite", "interact")
if suite != "auto":
    # The "auto" suite deliberately omits setup() to exercise zero-call
    # runtime auto-mounting on the first stx component call.
    stx.setup(theme="nord")


def _cb_clicks(_value: bool = True) -> None:
    st.session_state["clicks"] = int(st.session_state["clicks"]) + 1


def _cb_name(value: str) -> None:
    st.session_state["name"] = value


def _cb_fruit(value: str) -> None:
    st.session_state["fruit"] = value


def _cb_country(value: str) -> None:
    st.session_state["country"] = value


def _cb_filters(value: dict) -> None:
    st.session_state["applied_filters"] = dict(value)
    st.session_state["filter_commits"] = int(st.session_state["filter_commits"]) + 1


def _cb_client_selection(value: list) -> None:
    st.session_state["client_selected"] = [str(r.get("name")) for r in value]


def _cb_client_row_click(value: dict) -> None:
    row = value.get("row", {}) if isinstance(value, dict) else {}
    st.session_state["client_clicked"] = {"index": value.get("index"), "name": row.get("name")}


def _cb_srv_selection(value: list) -> None:
    st.session_state["srv_selected"] = [str(r.get("name")) for r in value]


def _cb_dialog_confirm(_value: bool = True) -> None:
    st.session_state["dialog_result"] = "confirm"


def _cb_dialog_cancel(_value: bool = True) -> None:
    st.session_state["dialog_result"] = "cancel"


def _cb_cmd(value: str) -> None:
    st.session_state["cmd_selected"] = value


def _cb_prompt(value: str) -> None:
    st.session_state["prompt_pick"] = value


def _cb_trigger_toast(_value: bool = True) -> None:
    st.session_state["flash"] = True


def _cb_rerun(_value: bool = True) -> None:
    pass


if suite == "auto":
    st.title("stx auto")
    st.header("Zero-call auto-mounted runtime")
    auto_runs = stx.rerun_badge("Runs", key="auto_runs")
    a1, a2, _ = st.columns([1, 1, 3])
    with a1:
        stx.theme_picker(key="auto_picker")
    with a2:
        stx.theme_toggle(key="auto_toggle")
    stx.button("Auto button", key="auto_button", on_click=_cb_clicks)
    stx.input("Auto name", value=st.session_state["name"], key="name", on_change=_cb_name)
    auto_state = {
        "runs": auto_runs,
        "clicks": st.session_state["clicks"],
        "name": st.session_state["name"],
    }
    st.markdown(
        f"<span data-e2e-state>{html.escape(json.dumps(auto_state, sort_keys=True))}</span>",
        unsafe_allow_html=True,
    )
    st.stop()

if suite == "boot":
    st.title("boot")
    stx.button("Ready", key="boot_button")
    st.stop()

if suite == "borders":
    st.title("stx borders")
    stx.card("Card", body="Body", key="border_card")
    stx.card("Flat card", body="Body", border=False, key="border_card_flat")
    stx.metric_card("Revenue", "$1,200", key="border_metric")
    stx.metric_card("Revenue flat", "$1,200", border=False, key="border_metric_flat")
    stx.alert("Alert", description="Body", key="border_alert")
    stx.alert("Flat alert", description="Body", border=False, key="border_alert_flat")
    stx.empty_state("Empty", key="border_empty")
    stx.empty_state("Empty flat", border=False, key="border_empty_flat")
    stx.bento_grid([{"title": "A"}], key="border_grid")
    stx.bento_grid(
        [{"title": "A", "border": False}, {"title": "B", "border": True}],
        border=False,
        key="border_grid_flat",
    )
    stx.bento_card("Bento", key="border_bento")
    stx.bento_card("Bento flat", border=False, key="border_bento_flat")
    stx.data_grid([{"a": 1}], ["a"], key="border_table")
    stx.data_grid([{"a": 1}], ["a"], border=False, key="border_table_flat")
    stx.json_viewer({"a": 1}, key="border_json")
    stx.json_viewer({"a": 1}, border=False, key="border_json_flat")
    stx.accordion(
        [{"title": "Q", "value": "q", "content": "A"}],
        key="border_accordion",
    )
    stx.accordion(
        [{"title": "Q", "value": "q", "content": "A"}],
        border=False,
        key="border_accordion_flat",
    )
    stx.thinking_block("Step", key="border_thinking")
    stx.thinking_block("Step", border=False, key="border_thinking_flat")
    stx.filter_bar(
        [{"name": "q", "label": "Search", "type": "text"}],
        key="border_filter",
    )
    stx.filter_bar(
        [{"name": "q", "label": "Search", "type": "text"}],
        border=False,
        key="border_filter_flat",
    )
    st.stop()

if suite == "extras":
    st.title("stx extras")
    router = stx.Router(
        {
            "/": lambda: st.markdown("<span data-e2e-route-view>home</span>", unsafe_allow_html=True),
            "/about": lambda: st.markdown("<span data-e2e-route-view>about</span>", unsafe_allow_html=True),
        }
    )
    router.show_route_view()
    picked_tab = stx.tab_bar(
        [
            stx.TabBarItemData(id=1, title="Overview", description="Key numbers"),
            stx.TabBarItemData(id=2, title="Details", description="Full table"),
        ],
        return_type=int,
        key="extras_tabbar",
    )
    stage = stx.stepper_bar(["Ready", "Get Set", "Go"], key="extras_stepper")
    cm = stx.CookieManager(key="extras_cookies")
    cookies = cm.get_all()
    stx.bouncing_image(
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjNWU4MWFjIi8+PC9zdmc+",
        animate=True,
        animation_time=1200,
        height=80,
        width=160,
        alt="stx logo",
        key="extras_bounce",
    )
    if stx.button("Set cookie", key="extras_set_cookie"):
        cm.set("session", "abc", key="extras_set")
    if stx.button("Delete cookie", key="extras_delete_cookie"):
        cm.delete("session", key="extras_delete_cookie")
    if stx.button("Go about", key="extras_go_about"):
        router.route("/about")
    extras_state = {
        "route": router.get_url_route(),
        "tab": picked_tab,
        "stage": stage,
        "cookies": cookies,
    }
    st.markdown(
        f"<span data-e2e-state>{html.escape(json.dumps(extras_state, sort_keys=True))}</span>",
        unsafe_allow_html=True,
    )
    st.stop()

if suite == "all":
    st.title("stx all kinds")
    st.header("Component gallery")
    stx.rerun_badge("Runs", key="all_runs")
    stx.button("Button", key="all_button")
    stx.link_button("Link", "https://example.com", key="all_link_button")
    stx.input("Input", value="Ada", key="all_input")
    stx.textarea("Textarea", value="Notes", key="all_textarea")
    stx.number_input("Number", value=3, key="all_number_input")
    stx.checkbox("Checkbox", value=True, key="all_checkbox")
    stx.switch("Switch", value=False, key="all_switch")
    stx.checkbox_group("Checkbox group", ["a", "b"], value=["a"], key="all_checkbox_group")
    stx.radio_group("Radio group", ["a", "b"], value="a", key="all_radio_group")
    stx.select("Select", ["apple", "pear"], value="apple", key="all_select")
    stx.combobox("Combobox", ["India", "Ireland"], value="in", key="all_combobox")
    stx.slider("Slider", 0, 100, 40, key="all_slider")
    stx.toggle_group("Toggle group", ["grid", "list"], value="grid", key="all_toggle_group")
    stx.date_picker("Date", value="2026-12-26", key="all_date_picker")
    stx.tabs(
        [{"label": "One", "value": "one"}, {"label": "Two", "value": "two"}],
        key="all_tabs",
    )
    stx.stepper(
        [
            {"label": "Account", "value": "account"},
            {"label": "Review", "value": "review", "description": "Final check"},
        ],
        key="all_stepper",
    )
    stx.bouncing_image(
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjNWU4MWFjIi8+PC9zdmc+",
        animate=True,
        animation_time=1200,
        height=80,
        width=160,
        alt="stx logo",
        key="all_bouncing_image",
    )
    stx.CookieManager(key="all_cookies")
    stx.accordion(
        [{"title": "Q1", "value": "q1", "content": "A1"}], key="all_accordion"
    )
    stx.dialog("Dialog", title="Dialog", body="Body", key="all_dialog")
    stx.alert_dialog("Alert dialog", title="Sure?", body="Really?", key="all_alert_dialog")
    stx.sheet("Sheet", title="Sheet", body="Panel", key="all_sheet")
    stx.popover("Popover", title="Pop", content="Content", key="all_popover")
    stx.tooltip("Tooltip", content="Tip text", key="all_tooltip")
    stx.dropdown_menu("Menu", [{"label": "Edit", "value": "edit"}], key="all_dropdown_menu")
    stx.command_palette(
        [{"heading": "Actions", "items": [{"label": "Go home", "value": "home"}]}],
        key="all_command_palette",
    )
    stx.card("Card", body="Body", key="all_card")
    stx.metric_card("Revenue", "$1,200", delta=12, delta_suffix="%", key="all_metric_card")
    stx.badge("Badge", key="all_badge")
    stx.alert("Alert", description="Something happened", key="all_alert")
    stx.avatar("Ada Lovelace", key="all_avatar")
    stx.separator(label="or", key="all_separator")
    stx.skeleton(count=2, key="all_skeleton")
    stx.progress(value=60, label="Progress", key="all_progress")
    stx.kbd("Ctrl+K", key="all_kbd")
    stx.empty_state("Empty", description="Nothing here", key="all_empty_state")
    stx.bento_grid([{"title": "A", "body": "a"}, {"title": "B", "body": "b"}], key="all_bento_grid")
    stx.bento_card("Bento", description="Body", key="all_bento_card")
    stx.data_grid(
        [{"name": "Ada", "role": "Engineer"}, {"name": "Grace", "role": "Admiral"}],
        ["name", "role"],
        key="all_data_grid",
    )
    stx.json_viewer({"a": 1, "b": [True, None]}, key="all_json_viewer")
    stx.prompt_chips(["Summarize", "Explain"], key="all_prompt_chips")
    stx.thinking_block("Step 1", elapsed_seconds=2, key="all_thinking_block")
    stx.theme_picker(key="all_theme_picker")
    stx.theme_toggle(key="all_theme_toggle")
    stx.filter_bar(
        [{"name": "q", "label": "Search", "type": "text"}], key="all_filter_bar"
    )
    stx.toast("All kinds rendered", title="OK", variant="success", duration=60, key="all_toast")
    st.stop()

# ---------------------------------------------------------------------------
# Interactive suite
# ---------------------------------------------------------------------------
st.title("stx interact")
run_count = stx.rerun_badge("Runs", key="runs")

if st.session_state["flash"]:
    stx.toast("Saved successfully", title="Done", variant="success", duration=60, key="toast")
    st.session_state["flash"] = False

with st.container(border=True):
    st.header("Themes")
    c1, c2, _ = st.columns([1, 1, 3])
    with c1:
        stx.theme_picker(key="picker")
    with c2:
        stx.theme_toggle(key="toggle")

with st.container(border=True):
    st.header("Controls")
    left, right = st.columns(2)
    with left:
        stx.button("Click me", key="go", on_click=_cb_clicks)
        stx.input("Name", value=st.session_state["name"], key="name", on_change=_cb_name)
        stx.select(
            "Fruit",
            ["apple", "pear", "banana"],
            value=st.session_state["fruit"],
            key="fruit",
            on_change=_cb_fruit,
        )
    with right:
        stx.combobox(
            "Country",
            [{"label": "India", "value": "in"}, {"label": "Ireland", "value": "ie"}, {"label": "Iceland", "value": "is"}],
            value=st.session_state["country"],
            key="country",
            on_change=_cb_country,
        )
        stx.command_palette(
            [
                {
                    "heading": "Actions",
                    "items": [
                        {"label": "Open settings", "value": "settings", "description": "Preferences and billing"},
                        {"label": "Create report", "value": "report", "description": "Generate a CSV report"},
                        {"label": "Refresh cache", "value": "refresh", "keywords": "clear purge"},
                    ],
                }
            ],
            trigger_label="Jump to…",
            key="cmd",
            on_select=_cb_cmd,
        )
        stx.prompt_chips(
            [
                {"label": "Summarize", "value": "summarize"},
                {"label": "Extract actions", "value": "extract"},
            ],
            label="Try a prompt",
            key="prompts",
            on_select=_cb_prompt,
        )

with st.container(border=True):
    st.header("Filter bar")
    stx.filter_bar(
        [
            {"name": "q", "label": "Search", "type": "text", "placeholder": "Name…"},
            {
                "name": "region",
                "label": "Region",
                "type": "select",
                "options": [{"label": "US", "value": "us"}, {"label": "EU", "value": "eu"}],
            },
            {
                "name": "tags",
                "label": "Tags",
                "type": "chips",
                "options": ["alpha", "beta", "gamma"],
            },
        ],
        key="filters",
        title="Orders",
        on_change=_cb_filters,
    )

with st.container(border=True):
    st.header("Dialog + toast")
    d1, d2, _ = st.columns([1, 1, 3])
    with d1:
        stx.dialog(
            "Open dialog",
            title="Publish release?",
            description="This notifies subscribers.",
            body="Version 0.1.0 will be published.",
            confirm_label="Publish now",
            cancel_label="Not yet",
            key="dlg",
            on_confirm=_cb_dialog_confirm,
            on_cancel=_cb_dialog_cancel,
        )
    with d2:
        stx.button("Show toast", key="toast_trigger", on_click=_cb_trigger_toast)
    stx.button("Another rerun", key="rerun", on_click=_cb_rerun)

with st.container(border=True):
    st.header("Client-side data grid")
    client_rows = [
        {
            "name": f"client-{i + 1:02d}",
            "team": ["Core", "Data", "Design", "Ops"][i % 4],
            "score": ((i * 37) % 100) + 1,
            "when": f"2026-{i % 12 + 1:02d}-{i % 27 + 1:02d}",
        }
        for i in range(23)
    ]
    stx.data_grid(
        client_rows,
        [
            {"key": "name", "label": "Name"},
            {"key": "team", "label": "Team"},
            {"key": "score", "label": "Score", "format": "number", "align": "right"},
            {"key": "when", "label": "When"},
        ],
        title="People",
        key="client_grid",
        page_size=10,
        filterable=True,
        selectable=True,
        selection_label="Use selection",
        on_selection_change=_cb_client_selection,
        on_row_click=_cb_client_row_click,
    )

with st.container(border=True):
    st.header("Server-side data grid")
    srv_page = stx.data_grid_page("srv")
    srv_start = (srv_page - 1) * 10
    srv_rows = [
        {"name": f"page-{srv_page}-row-{i + 1}", "amount": 100 + srv_start + i}
        for i in range(max(0, min(10, 23 - srv_start)))
    ]
    stx.data_grid(
        srv_rows,
        [
            {"key": "name", "label": "Name"},
            {"key": "amount", "label": "Amount", "format": "number", "align": "right"},
        ],
        title="Server rows",
        key="srv",
        page=srv_page,
        page_size=10,
        server_side=True,
        total_rows=23,
        selectable=True,
        selection_label="Use server selection",
        on_selection_change=_cb_srv_selection,
    )

stx.json_viewer({"suite": suite, "page": srv_page}, title="Debug payload", key="payload")

state = {
    "runs": run_count,
    "clicks": st.session_state["clicks"],
    "name": st.session_state["name"],
    "fruit": st.session_state["fruit"],
    "country": st.session_state["country"],
    "filter_commits": st.session_state["filter_commits"],
    "applied_filters": st.session_state["applied_filters"],
    "client_selected": st.session_state["client_selected"],
    "client_clicked": st.session_state["client_clicked"],
    "srv_selected": st.session_state["srv_selected"],
    "dialog_result": st.session_state["dialog_result"],
    "cmd_selected": st.session_state["cmd_selected"],
    "prompt_pick": st.session_state["prompt_pick"],
    "srv_page": srv_page,
}
st.markdown(
    f"<span data-e2e-state>{html.escape(json.dumps(state, sort_keys=True))}</span>",
    unsafe_allow_html=True,
)
