"""Gallery of every bundled streamlit-stx component (all 47 kinds).

Run::

    streamlit run examples/showcase.py

Every component here is a thin wrapper over Streamlit Components V2 and keeps
its own client state; callbacks only run when the component commits a value or
fires a trigger.
"""

from __future__ import annotations

import streamlit as st

import stx

st.set_page_config(page_title="streamlit-stx showcase", page_icon="🎨", layout="wide")
stx.setup(theme="nord")

DEFAULTS: dict[str, object] = {
    "sc_clicks": 0,
    "sc_name": "Ada",
    "sc_notes": "Ship the release notes.",
    "sc_replicas": 3,
    "sc_alerts": True,
    "sc_preview": False,
    "sc_regions": ["eu-west"],
    "sc_plan": "pro",
    "sc_fruit": "apple",
    "sc_country": "in",
    "sc_budget": 450,
    "sc_view": "grid",
    "sc_launch": "2026-12-26",
    "sc_tab": "overview",
    "sc_acc": "q1",
    "sc_menu": None,
    "sc_cmd": None,
    "sc_grid_selected": [],
    "sc_grid_clicked": None,
    "sc_prompt": None,
    "sc_filters_applied": {},
    "sc_flash": False,
    "sc_last_action": "—",
}
for _key, _value in DEFAULTS.items():
    st.session_state.setdefault(_key, _value)


def _bump(_value: bool = True) -> None:
    st.session_state["sc_clicks"] = int(st.session_state["sc_clicks"]) + 1
    st.session_state["sc_last_action"] = "button clicked"


def _flash(message: str) -> None:
    st.session_state["sc_last_action"] = message
    st.session_state["sc_flash"] = True


def _cb_name(value: str) -> None:
    st.session_state["sc_name"] = value


def _cb_notes(value: str) -> None:
    st.session_state["sc_notes"] = value


def _cb_replicas(value: float) -> None:
    st.session_state["sc_replicas"] = int(value)


def _cb_alerts(value: bool) -> None:
    st.session_state["sc_alerts"] = value


def _cb_preview(value: bool) -> None:
    st.session_state["sc_preview"] = value


def _cb_regions(value: list[str]) -> None:
    st.session_state["sc_regions"] = list(value)


def _cb_plan(value: str) -> None:
    st.session_state["sc_plan"] = value


def _cb_fruit(value: str) -> None:
    st.session_state["sc_fruit"] = value


def _cb_country(value: str) -> None:
    st.session_state["sc_country"] = value


def _cb_budget(value: float) -> None:
    st.session_state["sc_budget"] = value


def _cb_view(value: str) -> None:
    st.session_state["sc_view"] = value


def _cb_launch(value: str) -> None:
    st.session_state["sc_launch"] = value


def _cb_tab(value: str) -> None:
    st.session_state["sc_tab"] = value


def _cb_acc(value: str | list[str]) -> None:
    st.session_state["sc_acc"] = value


def _cb_confirm(_value: bool = True) -> None:
    _flash("dialog confirmed")


def _cb_cancel(_value: bool = True) -> None:
    st.session_state["sc_last_action"] = "dialog cancelled"


def _cb_delete(_value: bool = True) -> None:
    _flash("alert dialog confirmed")


def _cb_menu(value: str) -> None:
    st.session_state["sc_menu"] = value


def _cb_cmd(value: str) -> None:
    st.session_state["sc_cmd"] = value
    _flash(f"command: {value}")


def _cb_empty(_value: bool = True) -> None:
    _flash("empty-state action")


def _cb_grid_selection(rows: list[dict]) -> None:
    st.session_state["sc_grid_selected"] = [str(r.get("name")) for r in rows]


def _cb_grid_click(payload: dict) -> None:
    row = payload.get("row", {}) if isinstance(payload, dict) else {}
    st.session_state["sc_grid_clicked"] = row.get("name")


def _cb_prompt(value: str) -> None:
    st.session_state["sc_prompt"] = value


def _cb_filters(value: dict) -> None:
    st.session_state["sc_filters_applied"] = dict(value)
    _flash("filters applied in one rerun")


st.title("streamlit-stx showcase")
st.caption(
    "Every component kind in one page. Theme switching, opening dialogs, sorting and filter drafts "
    "stay in the browser; values commit to Python only when you confirm, type/submit, or apply."
)
top_left, top_right, _ = st.columns([1, 1, 4])
with top_left:
    stx.theme_picker(key="sc_theme_picker")
with top_right:
    stx.theme_toggle(key="sc_theme_toggle")
stx.rerun_badge("Script runs", key="sc_runs")

if st.session_state["sc_flash"]:
    stx.toast(
        f"Last action: {st.session_state['sc_last_action']}",
        title="Done",
        variant="success",
        duration=8,
        key="sc_toast",
    )
    st.session_state["sc_flash"] = False

with st.expander("Current Python state", expanded=False):
    stx.json_viewer(
        {
            "clicks": st.session_state["sc_clicks"],
            "name": st.session_state["sc_name"],
            "plan": st.session_state["sc_plan"],
            "regions": st.session_state["sc_regions"],
            "applied_filters": st.session_state["sc_filters_applied"],
            "last_action": st.session_state["sc_last_action"],
        },
        title="session state",
        key="sc_state_json",
    )

# ---------------------------------------------------------------------------
# Controls
# ---------------------------------------------------------------------------
st.header("Controls")
c1, c2, c3 = st.columns(3)
with c1:
    stx.button("Primary action", key="sc_btn", icon="sparkles", on_click=_bump)
    stx.link_button("Streamlit docs", "https://docs.streamlit.io", icon="external-link", key="sc_link")
    stx.input("Name", value=st.session_state["sc_name"], key="sc_input", on_change=_cb_name)
    stx.textarea("Notes", value=st.session_state["sc_notes"], key="sc_textarea", on_change=_cb_notes)
    stx.number_input(
        "Replicas",
        value=st.session_state["sc_replicas"],
        key="sc_number",
        min_value=1,
        max_value=10,
        on_change=_cb_replicas,
    )
with c2:
    stx.checkbox("Enable alerts", value=st.session_state["sc_alerts"], key="sc_check", on_change=_cb_alerts)
    stx.switch(
        "Preview flag",
        value=st.session_state["sc_preview"],
        key="sc_switch",
        on_change=_cb_preview,
        description="Boolean state with helper text",
    )
    stx.checkbox_group(
        "Regions",
        ["us-east", "eu-west", "ap-south"],
        value=st.session_state["sc_regions"],
        key="sc_cbg",
        on_change=_cb_regions,
    )
    stx.radio_group(
        "Plan",
        ["free", "pro", "team"],
        value=st.session_state["sc_plan"],
        key="sc_radio",
        on_change=_cb_plan,
    )
with c3:
    stx.select(
        "Fruit",
        ["apple", "banana", "pear"],
        value=st.session_state["sc_fruit"],
        key="sc_select",
        on_change=_cb_fruit,
    )
    stx.combobox(
        "Country",
        [
            {"label": "India", "value": "in"},
            {"label": "Ireland", "value": "ie"},
            {"label": "Iceland", "value": "is"},
        ],
        value=st.session_state["sc_country"],
        key="sc_combo",
        on_change=_cb_country,
    )
    stx.slider(
        "Budget",
        0,
        1000,
        st.session_state["sc_budget"],
        step=50,
        unit="$",
        key="sc_slider",
        on_change=_cb_budget,
    )
    stx.toggle_group(
        "Layout",
        ["grid", "list"],
        value=st.session_state["sc_view"],
        key="sc_toggle",
        on_change=_cb_view,
    )
    stx.date_picker(
        "Launch date",
        value=st.session_state["sc_launch"],
        key="sc_date",
        on_change=_cb_launch,
    )

# ---------------------------------------------------------------------------
# Disclosure + overlays
# ---------------------------------------------------------------------------
st.header("Disclosure and overlays")
d1, d2 = st.columns(2)
with d1:
    stx.tabs(
        [
            {"label": "Overview", "value": "overview"},
            {"label": "Usage", "value": "usage"},
            {"label": "Limits", "value": "limits"},
        ],
        value=st.session_state["sc_tab"],
        label="Sections",
        key="sc_tabs",
        on_change=_cb_tab,
    )
    st.caption(f"Selected tab: {st.session_state['sc_tab']}")
    stx.accordion(
        [
            {"title": "What is stx?", "value": "q1", "content": "A Streamlit-first component and theme kit."},
            {"title": "Does it replace Streamlit?", "value": "q2", "content": "No — it layers on Streamlit's public APIs."},
            {"title": "When does the script rerun?", "value": "q3", "content": "Only when a component commits state or fires a trigger."},
        ],
        value=st.session_state["sc_acc"],
        key="sc_acc_key",
        on_change=_cb_acc,
    )
with d2:
    row1, row2 = st.columns(2)
    with row1:
        stx.dialog(
            "Open dialog",
            title="Publish release?",
            description="This notifies subscribers.",
            body="The release notes are ready to publish.",
            confirm_label="Publish",
            key="sc_dialog",
            on_confirm=_cb_confirm,
            on_cancel=_cb_cancel,
        )
        stx.alert_dialog(
            "Delete workspace",
            title="Delete workspace?",
            body="This action cannot be undone.",
            confirm_label="Delete",
            destructive=True,
            key="sc_alert_dialog",
            on_confirm=_cb_delete,
        )
    with row2:
        stx.sheet("Open panel", title="Activity", body="Panel content slides in from the side.", key="sc_sheet")
        stx.popover(
            "What's new",
            title="Release highlights",
            content="66 themes, 47 component kinds, and a tiny client runtime.",
            key="sc_popover",
        )
    row3, row4, row5 = st.columns(3)
    with row3:
        stx.tooltip("Hover me", content="Tooltips are fully client-side.", key="sc_tooltip")
    with row4:
        stx.dropdown_menu(
            "Actions",
            [
                {"label": "Duplicate", "value": "duplicate"},
                {"label": "Archive", "value": "archive"},
                {"label": "Delete", "value": "delete", "disabled": True},
            ],
            key="sc_menu",
            on_select=_cb_menu,
        )
    with row5:
        stx.command_palette(
            [
                {
                    "heading": "Navigate",
                    "items": [
                        {"label": "Open dashboard", "value": "dashboard", "description": "Metrics and charts"},
                        {"label": "Open settings", "value": "settings", "description": "Preferences"},
                    ],
                },
                {
                    "heading": "Create",
                    "items": [
                        {"label": "New report", "value": "new-report", "keywords": "csv export"},
                    ],
                },
            ],
            trigger_label="Jump to…",
            key="sc_cmd",
            on_select=_cb_cmd,
        )

# ---------------------------------------------------------------------------
# Display
# ---------------------------------------------------------------------------
st.header("Display")
m1, m2, m3 = st.columns(3)
with m1:
    stx.metric_card(
        "Monthly revenue",
        "$48,120",
        delta=12.4,
        delta_suffix="%",
        description="vs. last month",
        sparkline=[20, 24, 22, 30, 28, 36, 41, 48],
        key="sc_metric",
    )
with m2:
    stx.card(
        "Deployment",
        subtitle="Production cluster",
        body="All replicas are serving traffic.",
        items=[{"label": "Replicas", "value": st.session_state["sc_replicas"]}, "Region: eu-west-1"],
        footer="Updated 2 minutes ago",
        badge="Healthy",
        badge_variant="success",
        icon="rocket",
        key="sc_card",
    )
with m3:
    stx.alert("Heads up", description="Usage is at 80% of the monthly quota.", variant="info", key="sc_alert")
    stx.progress(value=72, label="Rollout", key="sc_progress")
    stx.skeleton(count=2, key="sc_skel")

b1, b2 = st.columns([2, 1])
with b1:
    stx.bento_grid(
        [
            {"title": "Latency", "value": "42ms", "description": "p95", "tag": "Live", "icon": "activity", "accent": "success", "span": 2},
            {"title": "Errors", "value": "0.1%", "description": "last hour", "accent": "destructive"},
            {"title": "Throughput", "value": "9.2k/s", "description": "requests", "accent": "primary"},
        ],
        key="sc_bento",
    )
with b2:
    stx.bento_card("Standalone bento", description="A single highlighted card.", value=7, tag="New", accent="accent", key="sc_bento_card")
    stx.badge("Beta", variant="warning", dot=True, key="sc_badge")

f1, f2, f3 = st.columns(3)
with f1:
    stx.avatar("Ada Lovelace", subtitle="Engineer", status="online", key="sc_avatar")
with f2:
    stx.separator(label="More details", key="sc_sep")
    stx.kbd(["ctrl+k", "shift+?"], key="sc_kbd")
with f3:
    stx.empty_state(
        "No reports yet",
        description="Create your first report to see it here.",
        icon="folder",
        action_label="Create report",
        on_action=_cb_empty,
        key="sc_empty",
    )

# ---------------------------------------------------------------------------
# Data
# ---------------------------------------------------------------------------
st.header("Data")
rows = [
    {"name": f"Row {i + 1:02d}", "team": ["Core", "Data", "Design", "Ops"][i % 4], "score": ((i * 37) % 100) + 1, "active": i % 3 != 0}
    for i in range(12)
]
stx.data_grid(
    rows,
    [
        {"key": "name", "label": "Name"},
        {"key": "team", "label": "Team"},
        {"key": "score", "label": "Score", "format": "number", "align": "right"},
        {"key": "active", "label": "Active", "format": "boolean"},
    ],
    title="Team scores",
    page_size=5,
    filterable=True,
    selectable=True,
    selection_label="Use selection",
    key="sc_grid",
    on_selection_change=_cb_grid_selection,
    on_row_click=_cb_grid_click,
)
st.caption(
    f"Selected: {st.session_state['sc_grid_selected'] or '—'} · "
    f"Last clicked row: {st.session_state['sc_grid_clicked'] or '—'}"
)

# ---------------------------------------------------------------------------
# AI blocks + feedback
# ---------------------------------------------------------------------------
st.header("AI blocks and feedback")
a1, a2 = st.columns(2)
with a1:
    stx.thinking_block(
        "Checked the knowledge base.\nDrafted an outline.\nReady to answer.",
        title="Reasoning",
        elapsed_seconds=4,
        status="done",
        default_open=False,
        key="sc_thinking",
    )
with a2:
    stx.prompt_chips(
        [
            {"label": "Summarize", "value": "summarize", "description": "Summarize the document"},
            {"label": "Extract actions", "value": "extract", "description": "List follow-ups"},
        ],
        label="Try a prompt",
        key="sc_chips",
        on_select=_cb_prompt,
    )
    st.caption(f"Picked prompt: {st.session_state['sc_prompt'] or '—'}")

stx.filter_bar(
    [
        {"name": "q", "label": "Search", "type": "text", "placeholder": "Name…"},
        {
            "name": "region",
            "label": "Region",
            "type": "select",
            "options": [{"label": "US", "value": "us"}, {"label": "EU", "value": "eu"}],
        },
        {"name": "tags", "label": "Tags", "type": "chips", "options": ["alpha", "beta", "gamma"]},
    ],
    key="sc_filters",
    title="Example filter bar",
    on_change=_cb_filters,
)
st.caption(f"Applied filters: {st.session_state['sc_filters_applied'] or '{}'}")

st.header("Wizard steps")
stx.stepper(
    [
        {"label": "Account", "value": "account", "description": "Details and workspace"},
        {"label": "Plan", "value": "plan", "description": "Pick a billing tier"},
        {"label": "Review", "value": "review", "description": "Confirm and launch"},
    ],
    value="plan",
    label="Onboarding steps",
    key="sc_stepper",
)

st.header("Media and extra-streamlit-components compatibility")
stx.bouncing_image(
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjNWU4MWFjIi8+PC9zdmc+",
    animate=True,
    animation_time=1500,
    height=80,
    width=160,
    alt="streamlit-stx logo",
    key="sc_bounce",
)
compat_tab = stx.tab_bar(
    [
        stx.TabBarItemData(id=1, title="Overview", description="Key numbers"),
        stx.TabBarItemData(id=2, title="Details", description="Full table"),
    ],
    default=1,
    return_type=int,
    key="sc_tab_bar",
)
compat_step = stx.stepper_bar(["Ready", "Get Set", "Go"], key="sc_stepper_bar")
cookie_manager = stx.CookieManager(key="sc_cookies")
st.caption(
    f"TabBar id: {compat_tab} · StepperBar index: {compat_step} · "
    f"CookieManager readable cookies: {len(cookie_manager.cookies)}"
)

st.divider()
st.caption(
    "Last action: "
    f"{st.session_state['sc_last_action']} · Clicks: {st.session_state['sc_clicks']} · "
    f"Name: {st.session_state['sc_name']}"
)
