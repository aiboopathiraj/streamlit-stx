"""streamlit-stx: PyDataUI-style polish for Streamlit, staying Streamlit-first.

Typical use::

    import streamlit as st
    import stx

    # Optional: the client runtime auto-mounts on the first stx.* component call.
    stx.setup(theme="nord")

    if stx.button("Save", icon="save"):
        stx.toast("Saved", variant="success")

Everything is built on Streamlit's public Components V2 API, session state,
and ``st.App``. See the README and docs/ for the full API.
"""

from __future__ import annotations

__version__ = "1.1.2"

from . import theme as theme  # noqa: E402
from .app import (  # noqa: E402
    DEFAULT_SECURITY_HEADERS,
    App,
    browser_compat_middleware,
    health_payload,
    health_route,
    security_headers_middleware,
    standard_middleware,
    standard_routes,
)
from .components import (
    accordion,
    alert,
    alert_dialog,
    avatar,
    badge,
    bento_card,
    bento_grid,
    button,
    card,
    checkbox,
    checkbox_group,
    combobox,
    command_palette,
    data_grid,
    data_grid_page,
    date_picker,
    dialog,
    dropdown_menu,
    empty_state,
    filter_bar,
    input,
    json_viewer,
    kbd,
    link_button,
    metric_card,
    number_input,
    popover,
    progress,
    prompt_chips,
    radio_group,
    select,
    separator,
    sheet,
    skeleton,
    slider,
    switch,
    tabs,
    textarea,
    theme_picker,
    theme_toggle,
    thinking_block,
    toggle_group,
    tooltip,
)
from .runtime import debug, rerun_badge, setup, setup_state, theme_names, toast
from .theme import (
    DEFAULT_THEME,
    get_theme,
    is_theme,
    list_themes,
    streamlit_theme_options,
    streamlit_theme_toml,
    theme_count,
    write_streamlit_theme,
)

__all__ = [
    "DEFAULT_SECURITY_HEADERS",
    "DEFAULT_THEME",
    "App",
    "__version__",
    "accordion",
    "alert",
    "alert_dialog",
    "avatar",
    "badge",
    "bento_card",
    "bento_grid",
    "browser_compat_middleware",
    "button",
    "card",
    "checkbox",
    "checkbox_group",
    "combobox",
    "command_palette",
    "data_grid",
    "data_grid_page",
    "date_picker",
    "debug",
    "dialog",
    "dropdown_menu",
    "empty_state",
    "filter_bar",
    "get_theme",
    "health_payload",
    "health_route",
    "input",
    "is_theme",
    "json_viewer",
    "kbd",
    "link_button",
    "list_themes",
    "metric_card",
    "number_input",
    "popover",
    "progress",
    "prompt_chips",
    "radio_group",
    "rerun_badge",
    "security_headers_middleware",
    "select",
    "separator",
    "setup",
    "setup_state",
    "sheet",
    "skeleton",
    "slider",
    "standard_middleware",
    "standard_routes",
    "streamlit_theme_options",
    "streamlit_theme_toml",
    "switch",
    "tabs",
    "textarea",
    "theme",
    "theme_count",
    "theme_names",
    "theme_picker",
    "theme_toggle",
    "thinking_block",
    "toast",
    "toggle_group",
    "tooltip",
    "write_streamlit_theme",
]
