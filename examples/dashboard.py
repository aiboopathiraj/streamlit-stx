"""Operations dashboard built entirely with streamlit-stx components.

Run::

    streamlit run examples/dashboard.py

Notice there is **no** ``stx.setup()`` call here: the client runtime is
auto-mounted on the first stx component call, so themes work out of the box.
Filter drafts stay in the browser until you press Apply (one rerun); the
server-side table demonstrates Python-driven pagination with ``data_grid_page``.
"""

from __future__ import annotations

import streamlit as st

import stx

st.set_page_config(page_title="stx dashboard", layout="wide")

REGIONS = [
    {"label": "All regions", "value": "all"},
    {"label": "North America", "value": "na"},
    {"label": "Europe", "value": "eu"},
    {"label": "Asia Pacific", "value": "apac"},
]
PLANS = ["Starter", "Growth", "Scale", "Enterprise"]

DEFAULTS: dict[str, object] = {
    "dash_filters": {"q": "", "region": "all", "plans": []},
    "dash_selected": [],
    "dash_alert": False,
}
for _key, _default in DEFAULTS.items():
    st.session_state.setdefault(_key, _default)


def _build_orders() -> list[dict[str, object]]:
    rows: list[dict[str, object]] = []
    region_codes = ["na", "eu", "apac"]
    for i in range(57):
        plan = PLANS[i % len(PLANS)]
        base = {"Starter": 120, "Growth": 680, "Scale": 2400, "Enterprise": 7800}[plan]
        rows.append(
            {
                "order": f"ORD-{1000 + i}",
                "customer": f"Customer {i + 1:02d}",
                "region": region_codes[i % 3],
                "plan": plan,
                "amount": base + (i * 137) % 900,
                "renewal": f"2027-{(i % 12) + 1:02d}-{(i % 27) + 1:02d}",
                "status": ["paid", "pending", "paid", "failed", "paid"][i % 5],
            }
        )
    return rows


ORDERS = _build_orders()


def _matches(row: dict[str, object], filters: dict[str, object]) -> bool:
    q = str(filters.get("q") or "").strip().lower()
    region = str(filters.get("region") or "all")
    plans = [str(p) for p in (filters.get("plans") or [])]
    if q and q not in f"{row['order']} {row['customer']}".lower():
        return False
    if region != "all" and row["region"] != region:
        return False
    return not (plans and row["plan"] not in plans)


st.title("Operations dashboard")
st.caption(
    "Built with streamlit-stx components only. No `stx.setup()` in this file — the client "
    "runtime auto-mounts on the first component call."
)

top_left, top_right, _ = st.columns([1, 1, 4])
with top_left:
    stx.theme_picker(key="dash_theme_picker")
with top_right:
    stx.theme_toggle(key="dash_theme_toggle")
stx.rerun_badge("Script runs", key="dash_runs")

filters = stx.filter_bar(
    [
        {"name": "q", "label": "Search", "type": "text", "placeholder": "Order or customer…"},
        {"name": "region", "label": "Region", "type": "select", "options": REGIONS},
        {"name": "plans", "label": "Plans", "type": "chips", "options": PLANS},
    ],
    value=st.session_state["dash_filters"],
    title="Filters",
    hint="Drafts stay local. Apply commits every field in exactly one rerun.",
    on_change=lambda v: st.session_state.__setitem__("dash_filters", dict(v)),
)

visible = [row for row in ORDERS if _matches(row, filters)]
revenue = sum(int(row["amount"]) for row in visible)
paid = [row for row in visible if row["status"] == "paid"]
average = int(revenue / len(visible)) if visible else 0

st.header("Summary")
m1, m2, m3, m4 = st.columns(4)
with m1:
    stx.metric_card(
        "Matched revenue",
        f"${revenue:,}",
        delta=12.4,
        delta_suffix="%",
        description="vs. previous period",
        sparkline=[32, 38, 35, 44, 41, 52, 58, 63],
        icon="trending-up",
        key="dash_metric_revenue",
    )
with m2:
    stx.metric_card(
        "Orders in view",
        len(visible),
        description=f"out of {len(ORDERS)} total",
        icon="layers",
        key="dash_metric_orders",
    )
with m3:
    stx.metric_card(
        "Average order value",
        f"${average:,}",
        delta=-1.8,
        delta_suffix="%",
        description="vs. previous period",
        sparkline=[48, 46, 47, 45, 44, 43, 44, 43],
        icon="activity",
        key="dash_metric_aov",
    )
with m4:
    stx.metric_card(
        "Paid share",
        f"{(len(paid) / len(visible) * 100 if visible else 0):.0f}%",
        description="of matched orders",
        icon="check-circle",
        key="dash_metric_paid",
    )

if filters["q"] or filters["region"] != "all" or filters["plans"]:
    stx.alert(
        "Filters active",
        description=f"Showing {len(visible)} of {len(ORDERS)} orders for the applied filters. "
        "Change drafts in the filter bar and press Apply again to update Python.",
        variant="info",
        key="dash_filter_alert",
    )

st.header("Account overview")
stx.bento_grid(
    [
        {
            "title": "Enterprise renewals",
            "value": "18 due",
            "description": "next 30 days",
            "tag": "Action",
            "icon": "calendar",
            "accent": "primary",
            "span": 2,
        },
        {
            "title": "Open incidents",
            "value": "1",
            "description": "all systems operational",
            "tag": "OK",
            "accent": "success",
        },
        {
            "title": "Failed payments",
            "value": str(sum(1 for r in visible if r["status"] == "failed")),
            "description": "in current view",
            "accent": "destructive",
        },
        {
            "title": "Expansion pipeline",
            "value": "$84k",
            "description": "qualified opportunities",
            "accent": "accent",
        },
    ],
    key="dash_bento",
)

st.header("Orders")
tab_client, tab_server, tab_audit = st.tabs(
    ["Filtered orders (client)", "Server pagination", "Selection summary"]
)

with tab_client:
    stx.data_grid(
        visible,
        [
            {"key": "order", "label": "Order", "format": "mono"},
            {"key": "customer", "label": "Customer"},
            {"key": "region", "label": "Region"},
            {"key": "plan", "label": "Plan", "format": "badge"},
            {"key": "amount", "label": "Amount ($)", "format": "number", "align": "right"},
            {"key": "status", "label": "Status", "format": "badge"},
        ],
        title="Client-side table (sort, filter, paginate locally)",
        page_size=8,
        filterable=True,
        selectable=True,
        selection_label="Use selected rows",
        key="dash_client_grid",
        on_selection_change=lambda rows: st.session_state.__setitem__(
            "dash_selected", [str(r.get("order")) for r in rows]
        ),
    )

with tab_server:
    page = stx.data_grid_page("dash_srv", default=1)
    page_size = 10
    pages = max(1, (len(ORDERS) + page_size - 1) // page_size)
    page = min(max(1, page), pages)
    start = (page - 1) * page_size
    page_rows = ORDERS[start : start + page_size]
    stx.data_grid(
        page_rows,
        [
            {"key": "order", "label": "Order", "format": "mono"},
            {"key": "customer", "label": "Customer"},
            {"key": "plan", "label": "Plan", "format": "badge"},
            {"key": "amount", "label": "Amount ($)", "format": "number", "align": "right"},
        ],
        title="Server-side table (Python slices rows by page)",
        page=page,
        page_size=page_size,
        total_rows=len(ORDERS),
        server_side=True,
        selectable=True,
        key="dash_srv_grid",
        on_selection_change=lambda rows: st.session_state.__setitem__(
            "dash_selected", [str(r.get("order")) for r in rows]
        ),
    )
    st.caption(f"Python rendered page {start + 1}–{min(len(ORDERS), start + page_size)} of {len(ORDERS)} rows.")

with tab_audit:
    selected = st.session_state["dash_selected"]
    if selected:
        stx.card(
            "Selected orders",
            badge=f"{len(selected)} selected",
            badge_variant="info",
            body="Apply the selection in either table to send row objects to Python.",
            items=[{"label": "Orders", "value": ", ".join(selected)}],
            key="dash_selected_card",
        )
    else:
        stx.empty_state(
            "No orders selected yet",
            description="Tick rows in the client or server table and click the selection button.",
            icon="folder",
            key="dash_empty",
        )

stx.accordion(
    [
        {
            "title": "How many reruns did filtering cost?",
            "value": "reruns",
            "content": "Editing FilterBar fields is local React state. Pressing Apply updates the "
            "session state key `filters` once, which produces one Streamlit rerun for all fields.",
        },
        {
            "title": "What stays in the browser?",
            "value": "client",
            "content": "Theme choice, dialog/drawer open state, DataGrid sorting/filtering/paging "
            "and FilterBar drafts do not call Python. Stateful form controls (tabs, accordion, "
            "select, slider, ...) commit their value when used, like native Streamlit widgets.",
        },
    ],
    key="dash_faq",
)
