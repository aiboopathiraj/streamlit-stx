import streamlit as st

import stx

st.set_page_config(page_title="Invoices", layout="wide")
stx.setup(theme="nord")
st.title("Invoices")
stx.rerun_badge("Script runs", key="runs")

PAGE_SIZE = 5
ALL_ROWS = [{"invoice": f"INV-{2000 + i}", "amount": 240 + i * 91} for i in range(23)]

# 1. Read the page BEFORE rendering so Python can fetch exactly that slice.
page = stx.data_grid_page("invoices", default=1)
start = (page - 1) * PAGE_SIZE
rows = ALL_ROWS[start : start + PAGE_SIZE]  # replace with a DB query in real apps

# 2. Render the grid in server mode; changing page reruns Python once.
stx.data_grid(
    rows,
    [
        {"key": "invoice", "label": "Invoice", "format": "mono"},
        {"key": "amount", "label": "Amount ($)", "format": "number", "align": "right"},
    ],
    title="Invoices",
    key="invoices",
    page=page,
    page_size=PAGE_SIZE,
    total_rows=len(ALL_ROWS),
    server_side=True,
)
st.caption(f"Python rendered rows {start + 1}–{min(start + PAGE_SIZE, len(ALL_ROWS))} of {len(ALL_ROWS)}")
