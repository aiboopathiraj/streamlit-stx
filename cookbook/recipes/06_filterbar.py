import streamlit as st

import stx

st.set_page_config(page_title="Orders", layout="wide")
stx.setup(theme="nord")
st.title("Orders")
stx.rerun_badge("Script runs", key="runs")

ORDERS = [
    {
        "order": f"ORD-{1000 + i}",
        "customer": f"Customer {i + 1:02d}",
        "region": ("eu", "na", "apac")[i % 3],
        "plan": ("Starter", "Growth", "Scale")[i % 3],
        "amount": 120 + i * 137,
    }
    for i in range(12)
]

filters = stx.filter_bar(
    [
        {"name": "q", "label": "Search", "type": "text", "placeholder": "Order or customer…"},
        {
            "name": "region",
            "label": "Region",
            "type": "select",
            "options": [
                {"label": "All regions", "value": "all"},
                {"label": "Europe", "value": "eu"},
                {"label": "North America", "value": "na"},
                {"label": "Asia Pacific", "value": "apac"},
            ],
        },
        {"name": "plans", "label": "Plans", "type": "chips", "options": ["Starter", "Growth", "Scale"]},
    ],
    value={"q": "", "region": "all", "plans": []},
    title="Filters",
    hint="Draft in the browser; Apply commits every changed field in one rerun.",
    key="order_filters",
)

query = str(filters["q"]).strip().lower()
visible = [
    row
    for row in ORDERS
    if (not query or query in f"{row['order']} {row['customer']}".lower())
    and (filters["region"] == "all" or row["region"] == filters["region"])
    and (not filters["plans"] or row["plan"] in filters["plans"])
]
st.caption(f"{len(visible)} of {len(ORDERS)} orders match — applied filters: {filters}")
