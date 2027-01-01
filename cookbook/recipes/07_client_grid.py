import streamlit as st

import stx

st.set_page_config(page_title="Orders", layout="wide")
stx.setup(theme="nord")
st.title("Orders")
stx.rerun_badge("Script runs", key="runs")

ROWS = [
    {
        "order": f"ORD-{1000 + i}",
        "customer": f"Customer {i + 1:02d}",
        "plan": ("Starter", "Growth", "Scale", "Enterprise")[i % 4],
        "amount": 120 + i * 137,
        "status": ("paid", "pending", "paid", "failed")[i % 4],
    }
    for i in range(12)
]

result = stx.data_grid(
    ROWS,
    [
        {"key": "order", "label": "Order", "format": "mono"},
        {"key": "customer", "label": "Customer"},
        {"key": "plan", "label": "Plan", "format": "badge"},
        {"key": "amount", "label": "Amount ($)", "format": "number", "align": "right"},
        {"key": "status", "label": "Status", "format": "badge"},
    ],
    title="Orders",
    page_size=5,
    filterable=True,
    selectable=True,
    selection_label="Use selected rows",
    on_selection_change=lambda rows: st.session_state.__setitem__("selected", rows),
    on_row_click=lambda event: st.session_state.__setitem__("clicked", event["row"]),
    key="orders_grid",
)

if result["selected_rows"]:
    stx.toast(
        f"{len(result['selected_rows'])} row(s) sent to Python",
        variant="success",
        key="selection_toast",
    )
if result["clicked_row"]:
    stx.json_viewer(result["clicked_row"], title="Clicked row", key="clicked_json")
