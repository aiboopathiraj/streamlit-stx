"""Drop-in ``extra-streamlit-components`` compatibility demo.

Run::

    streamlit run examples/extras_compat.py

Shows all five compatibility exports shipped in streamlit-stx 1.3.0:
``Router``, ``CookieManager``, ``TabBarItemData`` / ``tab_bar``,
``stepper_bar`` and ``bouncing_image``. These mirror the call shapes of
``extra-streamlit-components`` so existing apps can switch

    import extra_streamlit_components as stx

to

    import stx

without rewriting their component calls. Cookie preferences here are demo-only
(never store auth tokens in browser cookies; see
docs/migrating-extra-streamlit-components.md).
"""

from __future__ import annotations

import streamlit as st

import stx

st.set_page_config(page_title="stx extra compatibility", layout="wide")
st.title("extra-streamlit-components compatibility")
st.caption(
    "Router, CookieManager, TabBar, StepperBar and BouncingImage — "
    "implemented on streamlit-stx's public Components V2 kit."
)

# A small inline SVG so the example needs no bundled image file.
LOGO = (
    "data:image/svg+xml;base64,"
    "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNjAiIGhlaWdodD0iODAiPg"
    "o8cmVjdCB3aWR0aD0iMTYwIiBoZWlnaHQ9IjgwIiByeD0iMTIiIGZpbGw9IiM1ZTgxYWMiLz4KPHRleHQgeD0i"
    "ODAiIHk9IjQ4IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyNCIgZmlsbD0id2hpdGUiIHRl"
    "eHQtYW5jaG9yPSJtaWRkbGUiPnN0eDwvdGV4dD4KPC9zdmc+"
)


def _home() -> None:
    st.subheader("Router view: /")
    st.write("The router reads `?nav=` (and session state) and calls the matching view.")


def _about() -> None:
    st.subheader("Router view: /about")
    st.write("Navigate with the button below; the URL becomes `?nav=/about`.")


router = stx.Router({"/": _home, "/about": _about})
router.show_route_view()

nav_col, _ = st.columns([1, 4])
with nav_col:
    if stx.button("Go to /about", key="extras_example_about", disabled=router.get_url_route() == "/about"):
        router.route("/about")
    if stx.button("Go home", key="extras_example_home", disabled=router.get_url_route() == "/"):
        router.route("/")

left, right = st.columns([2, 1], gap="large")

with left:
    picked = stx.tab_bar(
        [
            stx.TabBarItemData(id=1, title="Overview", description="TabBarItemData items"),
            stx.TabBarItemData(id=2, title="Details", description="Same return_type conversion"),
        ],
        default=1,
        return_type=int,
        key="extras_example_tabs",
    )
    st.write(f"Selected tab id: **{picked}**")

    stage = stx.stepper_bar(
        ["Account", "Plan", "Review"],
        default=0,
        lock_sequence=True,
        key="extras_example_steps",
    )
    st.write(f"Active step index: **{stage}** of 2 (locked to the next step)")

with right:
    cm = stx.CookieManager(key="extras_example_cookies")

    def _save_pref() -> None:
        cm.set("stx_demo_theme", "nord", key="extras_example_set", same_site="lax")

    def _clear_pref() -> None:
        cm.delete("stx_demo_theme", key="extras_example_delete")

    st.write("Browser cookies:", cm.get_all())
    stx.button("Set demo cookie", key="extras_example_save", on_click=_save_pref)
    stx.button("Delete demo cookie", key="extras_example_clear", on_click=_clear_pref)

stx.bouncing_image(
    LOGO,
    animate=True,
    animation_time=1200,
    height=80,
    width=160,
    alt="streamlit-stx logo",
    key="extras_example_logo",
)
