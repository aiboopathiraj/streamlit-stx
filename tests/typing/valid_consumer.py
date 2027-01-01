"""Type-check fixture: valid public API usage must pass mypy cleanly."""

from __future__ import annotations

import datetime as dt

import stx
from stx import types as stx_types

config: stx_types.SetupResult = stx.setup(
    theme="nord", persist=True, storage_key="demo-theme", force=False, mount=True
)
state: stx_types.SetupState = stx.setup_state()
health: stx_types.HealthPayload = stx.health_payload()
page = stx.data_grid_page("orders", default=1)

themes: list[stx_types.ThemeSummary] = stx.list_themes(
    source="daisyui", mode="dark", search="dracula"
)
record: stx_types.ThemeRecord = stx.get_theme(" Nord ")
names: list[str] = stx.theme_names(source="curated", search="nord")
options: dict[str, object] = stx.streamlit_theme_options("nord")
toml_text: str = stx.streamlit_theme_toml("nord")
written: stx_types.ThemeRecord | None = None
if stx.is_theme("nord"):
    written = record

router = stx.Router(
    {"/": lambda: None, "/about": lambda: "about"},
    default="/",
    query_param="nav",
    key="router-key",
)
route: str | None = router.get_url_route()
nav: str | None = router.get_nav_query_param()
rendered = router.show_route_view()
moved: str = router.route("/about", rerun=False)

cookies = stx.CookieManager(key="cookies")
cookie_value = cookies.get("session")
all_cookies: dict[str, object] = cookies.get_all()
cookies.set("session", "value", max_age=60, same_site="lax")
cookies.batch_set({"one": 1, "two": "2"}, path="/")
cookies.delete("session")
when: dt.datetime | dt.date | str = dt.date(2027, 1, 1)

item = stx.TabBarItemData(id="one", title="One", description="First")
selected: str = stx.tab_bar([item], default="one", return_type=str, key="tabs")
selected_int: int = stx.tab_bar(
    [item], default="one", return_type=int, on_change=lambda value: None
)
step: int = stx.stepper_bar(["One", "Two"], is_vertical=False, lock_sequence=True, default=1)

stx.button("Save", key="save")
stx.stepper([{"label": "One", "value": "1"}], linear=True)
stx.bouncing_image("https://example.com/banner.png", animate=True, animation_time=1200)
stx.toast("Saved", title="Done", variant="success")
stx.rerun_badge("Runs")
info: dict[str, object] = stx.debug(expanded=False)

# Touch every binding so linters do not flag the fixture as dead code.
_ = (
    config,
    state,
    health,
    page,
    themes,
    names,
    options,
    toml_text,
    written,
    route,
    nav,
    rendered,
    moved,
    cookie_value,
    all_cookies,
    when,
    selected,
    selected_int,
    step,
    info,
)
