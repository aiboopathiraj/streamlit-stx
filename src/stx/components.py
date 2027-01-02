"""High-level Streamlit-style wrappers for every streamlit-stx component.

Each function mounts one Components V2 instance (the single ``kit`` bundle),
passes JSON-safe props/state, and returns the component's current value
directly instead of a raw ``ComponentResult``.

Naming follows Streamlit where possible (``stx.button``, ``stx.checkbox``,
``stx.select`` ...). All callbacks are optional; callbacks that accept one
argument receive the new value / event payload, zero-argument callbacks work
like native Streamlit widget callbacks.
"""

from __future__ import annotations

import base64
import datetime as _dt
import mimetypes
import re
from collections.abc import Callable, Mapping, Sequence
from pathlib import Path
from typing import Any

from . import _renderer
from ._renderer import mount

__all__ = [
    "accordion",
    "alert",
    "alert_dialog",
    "avatar",
    "badge",
    "bento_card",
    "bento_grid",
    "bouncing_image",
    "button",
    "card",
    "checkbox",
    "checkbox_group",
    "combobox",
    "command_palette",
    "data_grid",
    "data_grid_page",
    "date_picker",
    "dialog",
    "dropdown_menu",
    "empty_state",
    "filter_bar",
    "input",
    "json_viewer",
    "kbd",
    "link_button",
    "metric_card",
    "number_input",
    "popover",
    "progress",
    "prompt_chips",
    "radio_group",
    "select",
    "separator",
    "sheet",
    "skeleton",
    "slider",
    "stepper",
    "switch",
    "tabs",
    "textarea",
    "theme_picker",
    "theme_toggle",
    "thinking_block",
    "toggle_group",
    "tooltip",
]

# Callback types
Callback = Callable[..., Any] | None


# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------


def _require_str(value: Any, name: str) -> str:
    if not isinstance(value, str):
        raise TypeError(f"{name} must be a string, got {type(value).__name__}")
    return value


def _is_scalar(value: Any) -> bool:
    return isinstance(value, (str, int, float)) and not isinstance(value, bool)


def _norm_option(raw: Any, index: int = 0) -> dict[str, Any]:
    if isinstance(raw, Mapping):
        if "value" in raw:
            value = raw["value"]
            label = raw.get("label", value)
        else:
            label = raw.get("label", "")
            value = label
        if not _is_scalar(value):
            raise TypeError(f"option {index}: value must be a string or number")
        out: dict[str, Any] = {"label": str(label), "value": str(value)}
        if raw.get("disabled"):
            out["disabled"] = True
        if raw.get("description") is not None:
            out["description"] = str(raw["description"])
        if raw.get("icon") is not None:
            out["icon"] = str(raw["icon"])
        return out
    if isinstance(raw, (tuple, list)):
        if len(raw) == 1:
            label, value = raw[0], raw[0]
        elif len(raw) == 2:
            label, value = raw[0], raw[1]
        else:
            raise TypeError(f"option {index}: tuple options must be (label, value) or (label,)")
        return {"label": str(label), "value": str(value)}
    if _is_scalar(raw):
        return {"label": str(raw), "value": str(raw)}
    raise TypeError(
        f"option {index}: expected str, number, (label, value), or dict; got {type(raw).__name__}"
    )


def _normalize_options(options: Any) -> list[dict[str, Any]]:
    if options is None:
        return []
    if isinstance(options, (str, bytes)) or isinstance(options, Mapping):
        raise TypeError("options must be a sequence of strings, numbers, tuples, or dicts")
    if not isinstance(options, Sequence):
        raise TypeError("options must be a sequence")
    return [_norm_option(raw, i) for i, raw in enumerate(options)]


def _iso_date(value: Any, name: str = "value") -> str:
    if value is None or value == "":
        return ""
    if isinstance(value, _dt.datetime):
        return value.date().isoformat()
    if isinstance(value, _dt.date):
        return value.isoformat()
    if isinstance(value, str):
        text = value.strip()
        if not text:
            return ""
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
            raise ValueError(f"{name} must be an ISO date string 'YYYY-MM-DD', got {value!r}")
        try:
            _dt.date.fromisoformat(text)
        except ValueError as exc:
            raise ValueError(f"{name} is not a valid calendar date: {value!r}") from exc
        return text
    raise TypeError(f"{name} must be a date, datetime, ISO date string, or None")


def _stateful(
    kind: str,
    state_key: str,
    initial: Any,
    *,
    props: dict[str, Any],
    on_change: Callback,
    key: str | int | None,
    width: Any,
    height: Any,
) -> Any:
    _, result = mount(
        kind,
        props=props,
        state={state_key: initial},
        state_callbacks={state_key: on_change},
        key=key,
        width=width,
        height=height,
    )
    return result.get(state_key, initial)


def _lucide_icon(value: Any) -> str | None:
    return None if value is None else str(value)


# ---------------------------------------------------------------------------
# Buttons
# ---------------------------------------------------------------------------


def button(
    label: str,
    *,
    on_click: Callback = None,
    variant: str = "default",
    size: str = "default",
    icon: str | None = None,
    icon_right: str | None = None,
    disabled: bool = False,
    loading: bool = False,
    full_width: bool = False,
    daisy: bool = False,
    tooltip: str | None = None,
    confirm: str | None = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> bool:
    """Primary action button. Returns ``True`` on the run triggered by a click."""
    _require_str(label, "label")
    _, result = mount(
        "button",
        props={
            "label": label,
            "variant": variant,
            "size": size,
            "icon": _lucide_icon(icon),
            "icon_right": _lucide_icon(icon_right),
            "disabled": bool(disabled),
            "loading": bool(loading),
            "full_width": bool(full_width),
            "daisy": bool(daisy),
            "tooltip": tooltip,
            "confirm": confirm,
        },
        triggers={"clicked": on_click},
        key=key,
        width=width,
        height=height,
    )
    return bool(result.get("clicked"))


def link_button(
    label: str,
    href: str = "#",
    *,
    variant: str = "default",
    size: str = "default",
    icon: str | None = None,
    icon_right: str | None = None,
    external: bool = True,
    target: str | None = None,
    full_width: bool = False,
    daisy: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Anchor styled like a button. Opens ``href`` directly (no rerun)."""
    _require_str(label, "label")
    _require_str(href, "href")
    mount(
        "link_button",
        props={
            "label": label,
            "href": href,
            "variant": variant,
            "size": size,
            "icon": _lucide_icon(icon),
            "icon_right": _lucide_icon(icon_right),
            "external": bool(external),
            "target": target if target is not None else ("_blank" if external else None),
            "full_width": bool(full_width),
            "daisy": bool(daisy),
        },
        key=key,
        width=width,
        height=height,
    )
    return href


# ---------------------------------------------------------------------------
# Text / numeric controls
# ---------------------------------------------------------------------------


def input(  # noqa: A001 - intentional Streamlit-like name
    label: str,
    value: str = "",
    *,
    on_change: Callback = None,
    type: str = "text",
    placeholder: str | None = None,
    icon: str | None = None,
    prefix: str | None = None,
    suffix: str | None = None,
    helper: str | None = None,
    error: str | None = None,
    disabled: bool = False,
    required: bool = False,
    readonly: bool = False,
    clearable: bool = False,
    autocomplete: str | None = None,
    live: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Text (or password/email/...) input. Commits on blur/Enter unless ``live``."""
    _require_str(label, "label")
    initial = "" if value is None else str(value)
    return _stateful(
        "input",
        "value",
        initial,
        props={
            "label": label,
            "value": initial,
            "type": type,
            "placeholder": placeholder,
            "prefix_icon": _lucide_icon(icon),
            "prefix": prefix,
            "suffix": suffix,
            "helper": helper,
            "error": error,
            "disabled": bool(disabled),
            "required": bool(required),
            "readonly": bool(readonly),
            "clearable": bool(clearable),
            "autocomplete": autocomplete,
            "live": bool(live),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )


def textarea(
    label: str,
    value: str = "",
    *,
    on_change: Callback = None,
    rows: int = 3,
    max_length: int | None = None,
    placeholder: str | None = None,
    helper: str | None = None,
    error: str | None = None,
    disabled: bool = False,
    required: bool = False,
    readonly: bool = False,
    live: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Multi-line text input. Commits on blur or Ctrl/Cmd+Enter (unless ``live``)."""
    _require_str(label, "label")
    initial = "" if value is None else str(value)
    return _stateful(
        "textarea",
        "value",
        initial,
        props={
            "label": label,
            "value": initial,
            "rows": int(rows),
            "max_length": max_length,
            "placeholder": placeholder,
            "helper": helper,
            "error": error,
            "disabled": bool(disabled),
            "required": bool(required),
            "readonly": bool(readonly),
            "live": bool(live),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )


def number_input(
    label: str,
    value: float | int | None = None,
    *,
    on_change: Callback = None,
    min_value: float | int | None = None,
    max_value: float | int | None = None,
    step: float | int = 1,
    placeholder: str | None = None,
    helper: str | None = None,
    error: str | None = None,
    disabled: bool = False,
    required: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> float | int | None:
    """Numeric input with stepper buttons. Returns ``None`` when cleared."""
    _require_str(label, "label")
    if min_value is not None and max_value is not None and float(min_value) > float(max_value):
        raise ValueError("min_value must be <= max_value")
    if step is None or float(step) <= 0:
        raise ValueError("step must be a positive number")
    if value is not None and isinstance(value, bool):
        raise TypeError("value must be a number or None")
    initial: float | int | None
    if value is None:
        initial = None
    elif isinstance(value, (int, float)):
        initial = value
    else:
        raise TypeError("value must be a number or None")
    return _stateful(
        "number_input",
        "value",
        initial,
        props={
            "label": label,
            "value": initial,
            "min": min_value,
            "max": max_value,
            "step": step,
            "placeholder": placeholder,
            "helper": helper,
            "error": error,
            "disabled": bool(disabled),
            "required": bool(required),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )


# ---------------------------------------------------------------------------
# Boolean / choice controls
# ---------------------------------------------------------------------------


def checkbox(
    label: str,
    value: bool = False,
    *,
    on_change: Callback = None,
    description: str | None = None,
    disabled: bool = False,
    error: str | None = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> bool:
    """Checkbox with optional description. Returns the checked state."""
    _require_str(label, "label")
    checked = _stateful(
        "checkbox",
        "checked",
        bool(value),
        props={
            "label": label,
            "value": bool(value),
            "description": description,
            "disabled": bool(disabled),
            "error": error,
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return bool(checked)


def switch(
    label: str,
    value: bool = False,
    *,
    on_change: Callback = None,
    description: str | None = None,
    disabled: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> bool:
    """Toggle switch. Returns the on/off state."""
    _require_str(label, "label")
    checked = _stateful(
        "switch",
        "checked",
        bool(value),
        props={
            "label": label,
            "value": bool(value),
            "description": description,
            "disabled": bool(disabled),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return bool(checked)


def checkbox_group(
    label: str,
    options: Sequence[Any],
    value: Sequence[str] | None = None,
    *,
    on_change: Callback = None,
    orientation: str = "vertical",
    disabled: bool = False,
    error: str | None = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> list[str]:
    """Group of checkboxes. Returns the list of checked values (strings)."""
    _require_str(label, "label")
    normalized = _normalize_options(options)
    initial = [str(v) for v in (value or [])]
    if orientation not in {"vertical", "horizontal"}:
        raise ValueError("orientation must be 'vertical' or 'horizontal'")
    result = _stateful(
        "checkbox_group",
        "value",
        initial,
        props={
            "label": label,
            "options": normalized,
            "value": initial,
            "orientation": orientation,
            "disabled": bool(disabled),
            "error": error,
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return [str(v) for v in result] if isinstance(result, (list, tuple)) else []


def radio_group(
    label: str,
    options: Sequence[Any],
    value: str | int = "",
    *,
    on_change: Callback = None,
    orientation: str = "vertical",
    disabled: bool = False,
    error: str | None = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Radio button group. Returns the selected value (string)."""
    _require_str(label, "label")
    normalized = _normalize_options(options)
    if orientation not in {"vertical", "horizontal"}:
        raise ValueError("orientation must be 'vertical' or 'horizontal'")
    initial = "" if value is None else str(value)
    result = _stateful(
        "radio_group",
        "value",
        initial,
        props={
            "label": label,
            "options": normalized,
            "value": initial,
            "orientation": orientation,
            "disabled": bool(disabled),
            "error": error,
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return "" if result is None else str(result)


def select(
    label: str,
    options: Sequence[Any],
    value: str | int | None = None,
    *,
    on_change: Callback = None,
    placeholder: str | None = None,
    helper: str | None = None,
    error: str | None = None,
    required: bool = False,
    disabled: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Accessible dropdown select. Option values are strings.

    Like Streamlit's ``selectbox``, the first option is selected when ``value``
    is ``None``. Pass ``value=""`` to start empty and show ``placeholder``.
    """
    _require_str(label, "label")
    normalized = _normalize_options(options)
    if value is None:
        initial = normalized[0]["value"] if normalized else ""
    else:
        initial = str(value)
    result = _stateful(
        "select",
        "value",
        initial,
        props={
            "label": label,
            "options": normalized,
            "value": initial,
            "placeholder": placeholder,
            "helper": helper,
            "error": error,
            "required": bool(required),
            "disabled": bool(disabled),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return "" if result is None else str(result)


def combobox(
    label: str,
    options: Sequence[Any],
    value: str | int | None = None,
    *,
    on_change: Callback = None,
    placeholder: str | None = None,
    search_placeholder: str | None = None,
    empty_text: str | None = None,
    helper: str | None = None,
    error: str | None = None,
    disabled: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Searchable combobox (type to filter). Returns the selected value.

    Defaults to the first option when ``value`` is ``None``; pass ``value=""``
    to start empty.
    """
    _require_str(label, "label")
    normalized = _normalize_options(options)
    if value is None:
        initial = normalized[0]["value"] if normalized else ""
    else:
        initial = str(value)
    result = _stateful(
        "combobox",
        "value",
        initial,
        props={
            "label": label,
            "options": normalized,
            "value": initial,
            "placeholder": placeholder,
            "search_placeholder": search_placeholder,
            "empty_text": empty_text,
            "helper": helper,
            "error": error,
            "disabled": bool(disabled),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return "" if result is None else str(result)


def slider(
    label: str,
    min: float | int = 0,  # noqa: A002 - Streamlit-like parameter names
    max: float | int = 100,  # noqa: A002
    value: float | int | Sequence[float | int] | None = None,
    *,
    step: float | int = 1,
    on_change: Callback = None,
    unit: str | None = None,
    helper: str | None = None,
    error: str | None = None,
    disabled: bool = False,
    show_value: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> float | int | list[float | int]:
    """Single or range slider. A two-item ``value`` switches to range mode."""
    _require_str(label, "label")
    if float(min) > float(max):
        raise ValueError("min must be <= max")
    is_range = isinstance(value, (list, tuple))
    if is_range:
        if len(value) != 2:  # type: ignore[arg-type]
            raise ValueError("range slider value must contain exactly two numbers")
        initial: Any = [value[0], value[1]]  # type: ignore[index]
    else:
        initial = min if value is None else value
    result = _stateful(
        "slider",
        "value",
        initial,
        props={
            "label": label,
            "min": min,
            "max": max,
            "step": step,
            "value": initial,
            "unit": unit,
            "helper": helper,
            "error": error,
            "disabled": bool(disabled),
            "show_value": bool(show_value),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return result


def toggle_group(
    label: str,
    options: Sequence[Any],
    value: str | Sequence[str] | None = None,
    *,
    multiple: bool = False,
    on_change: Callback = None,
    helper: str | None = None,
    error: str | None = None,
    disabled: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str | list[str]:
    """Segmented control / toggle group (single or multiple selection)."""
    _require_str(label, "label")
    normalized = _normalize_options(options)
    if multiple:
        if value is None:
            initial: Any = []
        elif isinstance(value, (list, tuple)):
            initial = [str(v) for v in value]
        else:
            raise TypeError("multiple toggle_group expects a list of values")
    else:
        if isinstance(value, (list, tuple)):
            raise TypeError("single toggle_group expects a single value, or use multiple=True")
        initial = "" if value is None else str(value)
    result = _stateful(
        "toggle_group",
        "value",
        initial,
        props={
            "label": label,
            "options": normalized,
            "value": initial,
            "type": "multiple" if multiple else "single",
            "helper": helper,
            "error": error,
            "disabled": bool(disabled),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    if multiple:
        return [str(v) for v in result] if isinstance(result, (list, tuple)) else []
    return "" if result is None else str(result)


def date_picker(
    label: str,
    value: _dt.date | _dt.datetime | str | None = None,
    *,
    on_change: Callback = None,
    min_value: _dt.date | _dt.datetime | str | None = None,
    max_value: _dt.date | _dt.datetime | str | None = None,
    placeholder: str | None = None,
    clearable: bool = True,
    helper: str | None = None,
    error: str | None = None,
    disabled: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Calendar date picker. Returns an ISO date string (``""`` when empty)."""
    _require_str(label, "label")
    initial = _iso_date(value, "value")
    min_iso = _iso_date(min_value, "min_value")
    max_iso = _iso_date(max_value, "max_value")
    if min_iso and max_iso and min_iso > max_iso:
        raise ValueError("min_value must be <= max_value")
    result = _stateful(
        "date_picker",
        "value",
        initial,
        props={
            "label": label,
            "value": initial,
            "min": min_iso,
            "max": max_iso,
            "placeholder": placeholder,
            "clearable": bool(clearable),
            "helper": helper,
            "error": error,
            "disabled": bool(disabled),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return "" if result is None else str(result)


# ---------------------------------------------------------------------------
# Disclosure
# ---------------------------------------------------------------------------


def tabs(
    items: Sequence[Any],
    *,
    value: str | None = None,
    on_change: Callback = None,
    variant: str = "line",
    label: str | None = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Accessible tab bar. Returns the selected tab value.

    Content panels are intentionally left to your Streamlit layout: render the
    panel for the returned ``value`` below the tab bar.
    """
    normalized = _normalize_options(items)
    if variant not in {"line", "pills", "vertical"}:
        raise ValueError("variant must be 'line', 'pills', or 'vertical'")
    initial = str(value) if value is not None else (normalized[0]["value"] if normalized else "")
    result = _stateful(
        "tabs",
        "value",
        initial,
        props={
            "items": normalized,
            "value": initial,
            "variant": variant,
            "orientation": "vertical" if variant == "vertical" else "horizontal",
            "label": label,
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return "" if result is None else str(result)


def stepper(
    items: Sequence[Any],
    *,
    value: str | None = None,
    on_change: Callback = None,
    clickable: bool = True,
    linear: bool = False,
    orientation: str = "horizontal",
    label: str | None = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str:
    """Accessible wizard/progress steps. Returns the active step value.

    Items follow the same normalization as :func:`tabs`: strings, numbers,
    ``(label, value)`` tuples, or dicts with ``label``, ``value``, optional
    ``description``, ``icon`` and ``disabled`` keys. Clicking an enabled step
    commits the new value and reruns once when it differs. With
    ``linear=True`` only the next step and earlier steps can be clicked
    (the ``lock_sequence`` behavior of ``stepper_bar``). Content panels are
    intentionally left to your Streamlit layout.
    """
    normalized = _normalize_options(items)
    if orientation not in {"horizontal", "vertical"}:
        raise ValueError("orientation must be 'horizontal' or 'vertical'")
    initial = str(value) if value is not None else (normalized[0]["value"] if normalized else "")
    result = _stateful(
        "stepper",
        "value",
        initial,
        props={
            "items": normalized,
            "value": initial,
            "clickable": bool(clickable),
            "linear": bool(linear),
            "orientation": orientation,
            "label": label,
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    return "" if result is None else str(result)


def _normalize_accordion_items(items: Sequence[Any]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for i, raw in enumerate(items):
        if isinstance(raw, str):
            out.append({"value": f"item-{i + 1}", "title": raw, "content": ""})
            continue
        if not isinstance(raw, Mapping):
            raise TypeError(f"accordion item {i}: expected str or dict, got {type(raw).__name__}")
        title = raw.get("title", raw.get("label", raw.get("value", f"Item {i + 1}")))
        value = raw.get("value", f"item-{i + 1}")
        content = raw.get("content", "")
        entry: dict[str, Any] = {
            "value": str(value),
            "title": str(title),
            "content": "" if content is None else str(content),
        }
        if raw.get("icon") is not None:
            entry["icon"] = str(raw["icon"])
        out.append(entry)
    return out


def accordion(
    items: Sequence[Any],
    *,
    value: str | Sequence[str] | None = None,
    multiple: bool = False,
    on_change: Callback = None,
    collapsible: bool = True,
    variant: str = "default",
    disabled: bool = False,
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str | list[str]:
    """Collapsible accordion. Items may be strings or ``{title, content, value, icon}``.

    Returns the open item value, or a list of values when ``multiple=True``.
    """
    normalized = _normalize_accordion_items(items)
    if multiple:
        if value is None:
            initial: Any = []
        elif isinstance(value, (list, tuple)):
            initial = [str(v) for v in value]
        else:
            raise TypeError("multiple accordion expects a list of values")
    else:
        if isinstance(value, (list, tuple)):
            raise TypeError("single accordion expects one value, or use multiple=True")
        initial = "" if value is None else str(value)
    result = _stateful(
        "accordion",
        "value",
        initial,
        props={
            "items": normalized,
            "value": initial,
            "multiple": bool(multiple),
            "collapsible": bool(collapsible),
            "variant": variant,
            "disabled": bool(disabled),
            "border": bool(border),
        },
        on_change=on_change,
        key=key,
        width=width,
        height=height,
    )
    if multiple:
        return [str(v) for v in result] if isinstance(result, (list, tuple)) else []
    return "" if result is None else str(result)


# ---------------------------------------------------------------------------
# Overlays
# ---------------------------------------------------------------------------


def _dialog_impl(
    kind: str,
    trigger_label: str,
    *,
    title: str | None,
    description: str | None,
    body: str | None,
    items: Sequence[Any] | None,
    confirm_label: str,
    cancel_label: str,
    show_cancel: bool,
    size: str,
    trigger_variant: str,
    trigger_size: str,
    trigger_icon: str | None,
    confirm_variant: str,
    disabled: bool,
    on_confirm: Callback,
    on_cancel: Callback,
    key: str | int | None,
    width: Any,
    height: Any,
) -> str | None:
    _, result = mount(
        kind,
        props={
            "trigger_label": trigger_label,
            "title": title,
            "description": description,
            "body": body,
            "items": [str(i) for i in items] if items is not None else None,
            "confirm_label": confirm_label,
            "cancel_label": cancel_label,
            "show_cancel": bool(show_cancel),
            "size": size,
            "trigger_variant": trigger_variant,
            "trigger_size": trigger_size,
            "trigger_icon": _lucide_icon(trigger_icon),
            "confirm_variant": confirm_variant,
            "disabled": bool(disabled),
            "alert": kind == "alert_dialog",
        },
        triggers={"confirm": on_confirm, "cancel": on_cancel},
        key=key,
        width=width,
        height=height,
    )
    if result.get("confirm"):
        return "confirm"
    if result.get("cancel"):
        return "cancel"
    return None


def dialog(
    trigger_label: str = "Open",
    *,
    title: str | None = None,
    description: str | None = None,
    body: str | None = None,
    items: Sequence[Any] | None = None,
    confirm_label: str = "Continue",
    cancel_label: str = "Cancel",
    show_cancel: bool = True,
    size: str = "md",
    trigger_variant: str = "default",
    trigger_size: str = "default",
    trigger_icon: str | None = None,
    confirm_variant: str = "default",
    disabled: bool = False,
    on_confirm: Callback = None,
    on_cancel: Callback = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str | None:
    """Modal dialog with a trigger button. Returns ``"confirm"``/``"cancel"``/``None``.

    Opening and closing the dialog is local UI state (no reruns). Only the
    confirm/cancel buttons trigger a rerun.
    """
    _require_str(trigger_label, "trigger_label")
    return _dialog_impl(
        "dialog",
        trigger_label,
        title=title,
        description=description,
        body=body,
        items=items,
        confirm_label=confirm_label,
        cancel_label=cancel_label,
        show_cancel=show_cancel,
        size=size,
        trigger_variant=trigger_variant,
        trigger_size=trigger_size,
        trigger_icon=trigger_icon,
        confirm_variant=confirm_variant,
        disabled=disabled,
        on_confirm=on_confirm,
        on_cancel=on_cancel,
        key=key,
        width=width,
        height=height,
    )


def alert_dialog(
    trigger_label: str = "Open",
    *,
    title: str | None = None,
    description: str | None = None,
    body: str | None = None,
    items: Sequence[Any] | None = None,
    confirm_label: str = "Continue",
    cancel_label: str = "Cancel",
    show_cancel: bool = True,
    destructive: bool = False,
    size: str = "md",
    trigger_variant: str = "outline",
    trigger_size: str = "default",
    trigger_icon: str | None = None,
    disabled: bool = False,
    on_confirm: Callback = None,
    on_cancel: Callback = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str | None:
    """Confirmation dialog (Radix AlertDialog semantics). Returns ``"confirm"``/``"cancel"``/``None``."""
    _require_str(trigger_label, "trigger_label")
    return _dialog_impl(
        "alert_dialog",
        trigger_label,
        title=title,
        description=description,
        body=body,
        items=items,
        confirm_label=confirm_label,
        cancel_label=cancel_label,
        show_cancel=show_cancel,
        size=size,
        trigger_variant=trigger_variant,
        trigger_size=trigger_size,
        trigger_icon=trigger_icon,
        confirm_variant="destructive" if destructive else "default",
        disabled=disabled,
        on_confirm=on_confirm,
        on_cancel=on_cancel,
        key=key,
        width=width,
        height=height,
    )


def sheet(
    trigger_label: str = "Open panel",
    *,
    title: str | None = None,
    description: str | None = None,
    body: str | None = None,
    items: Sequence[Sequence[Any] | Mapping[str, Any]] | None = None,
    side: str = "right",
    panel_width: str = "26rem",
    trigger_variant: str = "default",
    trigger_size: str = "default",
    trigger_icon: str | None = None,
    disabled: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Slide-over panel. ``items`` is rendered as a small label/value table."""
    _require_str(trigger_label, "trigger_label")
    if side not in {"right", "left", "top", "bottom"}:
        raise ValueError("side must be 'right', 'left', 'top', or 'bottom'")
    norm_items: list[dict[str, str]] | None = None
    if items is not None:
        norm_items = []
        for i, raw in enumerate(items):
            if isinstance(raw, Mapping):
                norm_items.append({"label": str(raw.get("label", "")), "value": str(raw.get("value", ""))})
            elif isinstance(raw, (tuple, list)) and len(raw) == 2:
                norm_items.append({"label": str(raw[0]), "value": str(raw[1])})
            else:
                raise TypeError(f"sheet item {i}: expected (label, value) or dict")
    mount(
        "sheet",
        props={
            "trigger_label": trigger_label,
            "title": title,
            "description": description,
            "body": body,
            "items": norm_items,
            "side": side,
            "width": panel_width,
            "trigger_variant": trigger_variant,
            "trigger_size": trigger_size,
            "trigger_icon": _lucide_icon(trigger_icon),
            "disabled": bool(disabled),
        },
        key=key,
        width=width,
        height=height,
    )


def popover(
    label: str = "Open popover",
    *,
    title: str | None = None,
    content: str | None = None,
    body: str | None = None,
    variant: str = "outline",
    size: str = "default",
    icon: str | None = None,
    align: str = "start",
    side: str = "bottom",
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Anchored popover with static rich text content."""
    _require_str(label, "label")
    mount(
        "popover",
        props={
            "label": label,
            "title": title,
            "content": content,
            "body": body,
            "variant": variant,
            "size": size,
            "icon": _lucide_icon(icon),
            "align": align,
            "side": side,
        },
        key=key,
        width=width,
        height=height,
    )


def tooltip(
    label: str | None = None,
    *,
    content: str = "",
    icon: str | None = None,
    side: str = "top",
    delay: int = 200,
    key: str | int | None = None,
    width: Any = "content",
    height: Any = "content",
) -> None:
    """Hover/focus tooltip. Pass ``icon`` for an icon-only help trigger."""
    if label is None and icon is None:
        raise ValueError("tooltip needs a label, an icon, or both")
    mount(
        "tooltip",
        props={
            "label": label,
            "content": str(content),
            "icon": _lucide_icon(icon),
            "side": side,
            "delay": int(delay),
        },
        key=key,
        width=width,
        height=height,
    )


def _normalize_menu_items(items: Sequence[Any]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for i, raw in enumerate(items):
        if isinstance(raw, str):
            if raw in {"-", "---", "separator"}:
                out.append({"separator": True})
            else:
                out.append({"label": raw, "value": raw})
            continue
        if isinstance(raw, Mapping):
            if raw.get("separator"):
                out.append({"separator": True})
                continue
            label = str(raw.get("label", raw.get("value", "")))
            value = str(raw.get("value", label))
            entry: dict[str, Any] = {"label": label, "value": value}
            if raw.get("icon") is not None:
                entry["icon"] = str(raw["icon"])
            if raw.get("shortcut") is not None:
                entry["shortcut"] = str(raw["shortcut"])
            if raw.get("destructive"):
                entry["destructive"] = True
            if raw.get("disabled"):
                entry["disabled"] = True
            if "checked" in raw and raw["checked"] is not None:
                entry["checked"] = bool(raw["checked"])
            out.append(entry)
            continue
        raise TypeError(f"menu item {i}: expected str or dict, got {type(raw).__name__}")
    return out


def dropdown_menu(
    label: str,
    items: Sequence[Any],
    *,
    on_select: Callback = None,
    variant: str = "outline",
    size: str = "default",
    icon: str | None = None,
    align: str = "start",
    disabled: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str | None:
    """Dropdown action menu. Returns the selected item's value on that run."""
    _require_str(label, "label")
    normalized = _normalize_menu_items(items)
    _, result = mount(
        "dropdown_menu",
        props={
            "label": label,
            "items": normalized,
            "variant": variant,
            "size": size,
            "icon": _lucide_icon(icon),
            "align": align,
            "disabled": bool(disabled),
        },
        triggers={"select": on_select},
        key=key,
        width=width,
        height=height,
    )
    selected = result.get("select")
    return None if selected is None else str(selected)


def _normalize_command_groups(groups: Sequence[Any]) -> list[dict[str, Any]]:
    raw_groups: list[Any]
    if groups and not isinstance(groups[0], Mapping):
        raw_groups = [{"items": list(groups)}]
    elif groups and isinstance(groups[0], Mapping) and "items" not in groups[0]:
        raw_groups = [{"items": list(groups)}]
    else:
        raw_groups = list(groups)
    out: list[dict[str, Any]] = []
    for gi, raw_group in enumerate(raw_groups):
        if not isinstance(raw_group, Mapping):
            raise TypeError(f"command group {gi}: expected dict")
        raw_items = raw_group.get("items", [])
        if not isinstance(raw_items, Sequence) or isinstance(raw_items, (str, bytes)):
            raise TypeError(f"command group {gi}: items must be a sequence")
        items: list[dict[str, Any]] = []
        for ii, raw in enumerate(raw_items):
            if isinstance(raw, str):
                items.append({"label": raw, "value": raw})
                continue
            if not isinstance(raw, Mapping):
                raise TypeError(f"command group {gi} item {ii}: expected str or dict")
            label = str(raw.get("label", raw.get("value", f"Item {ii + 1}")))
            entry: dict[str, Any] = {"label": label, "value": str(raw.get("value", label))}
            for optional in ("description", "icon", "keywords", "shortcut"):
                if raw.get(optional) is not None:
                    entry[optional] = str(raw[optional])
            items.append(entry)
        group: dict[str, Any] = {"items": items}
        if raw_group.get("heading") is not None:
            group["heading"] = str(raw_group["heading"])
        out.append(group)
    return out


def command_palette(
    groups: Sequence[Any] | None = None,
    *,
    trigger_label: str = "Search…",
    placeholder: str | None = None,
    empty_text: str | None = None,
    shortcut_key: str | None = None,
    on_select: Callback = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str | None:
    """Command palette (Ctrl/Cmd+K, fuzzy-ish token search, keyboard nav).

    ``groups`` is a list of ``{"heading": ..., "items": [...]}``; a flat list of
    items is also accepted. Returns the selected item's value on that run.
    """
    normalized = _normalize_command_groups(groups or [])
    _, result = mount(
        "command_palette",
        props={
            "groups": normalized,
            "trigger_label": trigger_label,
            "placeholder": placeholder,
            "empty_text": empty_text,
            "shortcut_key": shortcut_key,
        },
        triggers={"select": on_select},
        key=key,
        width=width,
        height=height,
    )
    selected = result.get("select")
    return None if selected is None else str(selected)


# ---------------------------------------------------------------------------
# Display
# ---------------------------------------------------------------------------


def card(
    title: str | None = None,
    *,
    subtitle: str | None = None,
    body: str | None = None,
    items: Sequence[Any] | None = None,
    footer: str | None = None,
    icon: str | None = None,
    badge: str | None = None,
    badge_variant: str = "secondary",
    variant: str = "default",
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Content card with optional header, key/value items, and footer."""
    norm_items: list[dict[str, Any]] | None = None
    if items is not None:
        norm_items = []
        for i, raw in enumerate(items):
            if isinstance(raw, str):
                norm_items.append({"label": raw})
            elif isinstance(raw, Mapping):
                norm_items.append(dict(raw))
            elif isinstance(raw, (tuple, list)) and len(raw) == 2:
                norm_items.append({"label": raw[0], "value": raw[1]})
            else:
                raise TypeError(f"card item {i}: expected str, dict, or (label, value)")
    mount(
        "card",
        props={
            "title": title,
            "subtitle": subtitle,
            "body": body,
            "items": norm_items,
            "footer": footer,
            "icon": _lucide_icon(icon),
            "badge": badge,
            "badge_variant": badge_variant,
            "variant": variant,
            "border": bool(border),
        },
        key=key,
        width=width,
        height=height,
    )


def metric_card(
    label: str,
    value: str | int | float,
    *,
    delta: str | int | float | None = None,
    delta_suffix: str | None = None,
    description: str | None = None,
    icon: str | None = None,
    trend: str = "auto",
    sparkline: Sequence[float | int] | None = None,
    unit: str | None = None,
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """KPI / metric card with optional delta pill, sparkline and unit."""
    _require_str(label, "label")
    mount(
        "metric_card",
        props={
            "label": label,
            "value": value,
            "delta": delta,
            "delta_suffix": delta_suffix,
            "description": description,
            "icon": _lucide_icon(icon),
            "trend": trend,
            "sparkline": [float(p) for p in sparkline] if sparkline is not None else None,
            "unit": unit,
            "border": bool(border),
        },
        key=key,
        width=width,
        height=height,
    )


def badge(
    label: str,
    *,
    variant: str = "default",
    icon: str | None = None,
    dot: bool = False,
    key: str | int | None = None,
    width: Any = "content",
    height: Any = "content",
) -> None:
    """Small status badge."""
    _require_str(label, "label")
    mount(
        "badge",
        props={
            "label": label,
            "variant": variant,
            "icon": _lucide_icon(icon),
            "dot": bool(dot),
        },
        key=key,
        width=width,
        height=height,
    )


def alert(
    title: str | None = None,
    *,
    description: str | None = None,
    variant: str = "info",
    icon: str | None = None,
    show_icon: bool = True,
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Inline callout. Variants: info, success, warning, destructive, default."""
    mount(
        "alert",
        props={
            "title": title,
            "description": description,
            "variant": variant,
            "icon": _lucide_icon(icon),
            "show_icon": bool(show_icon),
            "border": bool(border),
        },
        key=key,
        width=width,
        height=height,
    )


def avatar(
    name: str,
    *,
    src: str | None = None,
    size: str = "md",
    status: str | None = None,
    subtitle: str | None = None,
    show_name: bool = True,
    key: str | int | None = None,
    width: Any = "content",
    height: Any = "content",
) -> None:
    """Avatar with initials fallback, optional image, presence dot, and name."""
    _require_str(name, "name")
    mount(
        "avatar",
        props={
            "name": name,
            "src": src,
            "size": size,
            "status": status,
            "subtitle": subtitle,
            "show_name": bool(show_name),
        },
        key=key,
        width=width,
        height=height,
    )


def _resolve_image_source(source: Any) -> str:
    """Return an image URL/data URI for ``bouncing_image``.

    URLs and data URIs pass through unchanged. When ``source`` points to a
    readable local image file it is embedded as a base64 data URI so the
    browser can render it without a separate media endpoint.
    """
    text = _require_str(source, "image_source").strip()
    if not text:
        raise ValueError("image_source must not be empty")
    if text.startswith(("http://", "https://", "data:", "blob:")):
        return text
    path = Path(text).expanduser()
    if path.is_file():
        mime = mimetypes.guess_type(path.name)[0] or ""
        if not mime.startswith("image/"):
            raise ValueError(f"image_source is not an image file: {source!r}")
        encoded = base64.b64encode(path.read_bytes()).decode("ascii")
        return f"data:{mime};base64,{encoded}"
    return text


def bouncing_image(
    image_source: str,
    animate: bool = True,
    animation_time: float = 1500,
    height: float = 200,
    width: float = 600,
    *,
    alt: str | None = None,
    key: str | int | None = None,
) -> None:
    """Animated image compatible with ``extra_streamlit_components.bouncing_image``.

    Accepts a URL, a data URI, or a local image path (local files are embedded
    as data URIs). ``animation_time`` is the duration of one full bounce cycle
    in milliseconds; ``height`` and ``width`` are pixels. Set ``animate=False``
    for a static image. The animation respects ``prefers-reduced-motion``.
    """
    if not isinstance(animate, bool):
        raise TypeError(f"animate must be a bool, got {type(animate).__name__}")
    if isinstance(animation_time, bool) or not isinstance(animation_time, (int, float)):
        raise TypeError("animation_time must be a number of milliseconds")
    if animation_time <= 0:
        raise ValueError("animation_time must be > 0")
    for name, value in (("height", height), ("width", width)):
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise TypeError(f"{name} must be a number of pixels")
        if value <= 0:
            raise ValueError(f"{name} must be > 0")
    if alt is not None:
        _require_str(alt, "alt")
    mount(
        "bouncing_image",
        props={
            "src": _resolve_image_source(image_source),
            "animate": animate,
            "animation_time": float(animation_time),
            "height": float(height),
            "width": float(width),
            "alt": alt,
        },
        key=key,
        width="stretch",
        height="content",
    )


def separator(
    *,
    label: str | None = None,
    orientation: str = "horizontal",
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Horizontal (optionally labelled) or vertical divider."""
    if orientation not in {"horizontal", "vertical"}:
        raise ValueError("orientation must be 'horizontal' or 'vertical'")
    mount(
        "separator",
        props={"label": label, "orientation": orientation},
        key=key,
        width=width,
        height=height,
    )


def skeleton(
    *,
    count: int = 1,
    width: str | int | None = None,
    height: str | int | None = None,
    circle: bool = False,
    key: str | int | None = None,
    layout_width: Any = "stretch",
) -> None:
    """Loading placeholder bars. ``width``/``height`` are CSS lengths or pixels."""
    mount(
        "skeleton",
        props={
            "count": int(count),
            "width": width,
            "height": height,
            "circle": bool(circle),
        },
        key=key,
        width=layout_width,
        height="content",
    )


def progress(
    value: float = 0,
    *,
    max_value: float = 100,
    label: str | None = None,
    show_value: bool = True,
    indeterminate: bool = False,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Display progress bar (static display; re-render on rerun)."""
    if float(max_value) <= 0:
        raise ValueError("max_value must be positive")
    mount(
        "progress",
        props={
            "value": value,
            "max_value": max_value,
            "label": label,
            "show_value": bool(show_value),
            "indeterminate": bool(indeterminate),
        },
        key=key,
        width=width,
        height=height,
    )


def kbd(
    keys: str | Sequence[str],
    *,
    key: str | int | None = None,
    width: Any = "content",
    height: Any = "content",
) -> None:
    """Keyboard shortcut hint. ``"mod+k"`` or ``["mod+k", "shift+?"]``."""
    if isinstance(keys, str):
        payload: str | list[str] = keys
    elif isinstance(keys, Sequence):
        payload = [str(k) for k in keys]
    else:
        raise TypeError("keys must be a string or a sequence of strings")
    mount("kbd", props={"keys": payload}, key=key, width=width, height=height)


def empty_state(
    title: str,
    *,
    description: str | None = None,
    icon: str | None = None,
    action_label: str | None = None,
    action_icon: str | None = None,
    on_action: Callback = None,
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> bool:
    """Empty-state placeholder with optional action button. Returns ``True`` on action."""
    _require_str(title, "title")
    _, result = mount(
        "empty_state",
        props={
            "title": title,
            "description": description,
            "icon": _lucide_icon(icon),
            "action_label": action_label,
            "action_icon": _lucide_icon(action_icon),
            "border": bool(border),
        },
        triggers={"action": on_action},
        key=key,
        width=width,
        height=height,
    )
    return bool(result.get("action"))


def _normalize_bento_items(items: Sequence[Any]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for i, raw in enumerate(items):
        if isinstance(raw, str):
            out.append({"title": raw})
            continue
        if not isinstance(raw, Mapping):
            raise TypeError(f"bento item {i}: expected str or dict, got {type(raw).__name__}")
        out.append(dict(raw))
    return out


def bento_grid(
    items: Sequence[Any],
    *,
    columns: int = 3,
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Responsive bento card grid (1-4 columns). Items support ``span`` (1-4) and ``border``."""
    if not 1 <= int(columns) <= 4:
        raise ValueError("columns must be between 1 and 4")
    mount(
        "bento_grid",
        props={
            "items": _normalize_bento_items(items),
            "columns": int(columns),
            "border": bool(border),
        },
        key=key,
        width=width,
        height=height,
    )


def bento_card(
    title: str,
    *,
    description: str | None = None,
    value: str | int | float | None = None,
    icon: str | None = None,
    tag: str | None = None,
    accent: str = "primary",
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Single bento-style card (use ``bento_grid`` for a responsive grid)."""
    _require_str(title, "title")
    mount(
        "bento_card",
        props={
            "title": title,
            "description": description,
            "value": value,
            "icon": _lucide_icon(icon),
            "tag": tag,
            "accent": accent,
            "border": bool(border),
        },
        key=key,
        width=width,
        height=height,
    )


# ---------------------------------------------------------------------------
# Data
# ---------------------------------------------------------------------------


def _normalize_columns(columns: Sequence[Any] | None) -> list[dict[str, Any]]:
    if columns is None:
        return []
    out: list[dict[str, Any]] = []
    for i, raw in enumerate(columns):
        if isinstance(raw, str):
            out.append(
                {
                    "key": raw,
                    "label": raw,
                    "sortable": True,
                    "align": "left",
                    "format": "auto",
                }
            )
            continue
        if not isinstance(raw, Mapping):
            raise TypeError(f"column {i}: expected str or dict, got {type(raw).__name__}")
        key = str(raw.get("key", raw.get("accessor", raw.get("id", f"col-{i}"))))
        entry: dict[str, Any] = {
            "key": key,
            "label": str(raw.get("label", raw.get("header", key))),
            "sortable": raw.get("sortable", True) is not False,
            "align": raw["align"] if raw.get("align") in {"left", "right", "center"} else "left",
            "format": str(raw.get("format", "auto")),
        }
        if raw.get("width") is not None:
            entry["width"] = raw["width"]
        if raw.get("badge_variant") is not None:
            entry["badge_variant"] = str(raw["badge_variant"])
        out.append(entry)
    return out


def _normalize_rows(rows: Any, columns: Sequence[dict[str, Any]]) -> list[dict[str, Any]]:
    if rows is None:
        return []
    if hasattr(rows, "to_dict") and not isinstance(rows, (list, tuple, dict)):
        try:
            records = rows.to_dict("records")
            return [dict(r) for r in records]
        except Exception:
            pass
    if isinstance(rows, Mapping):
        raise TypeError("rows must be a sequence of dicts (or a DataFrame), not a mapping")
    if not isinstance(rows, Sequence) or isinstance(rows, (str, bytes)):
        raise TypeError("rows must be a sequence of dicts or row sequences")
    keys = [c["key"] for c in columns]
    out: list[dict[str, Any]] = []
    for i, row in enumerate(rows):
        if isinstance(row, Mapping):
            out.append(dict(row))
        elif isinstance(row, Sequence) and not isinstance(row, (str, bytes)):
            if not keys:
                raise ValueError(
                    f"row {i} is a sequence but no columns were given; pass columns=[...]"
                )
            if len(row) != len(keys):
                raise ValueError(
                    f"row {i} has {len(row)} values but there are {len(keys)} columns"
                )
            out.append(dict(zip(keys, row, strict=True)))
        else:
            raise TypeError(f"row {i}: expected a dict or a sequence, got {type(row).__name__}")
    return out


def data_grid(
    rows: Any,
    columns: Sequence[Any] | None = None,
    *,
    title: str | None = None,
    description: str | None = None,
    page_size: int = 10,
    paginated: bool = True,
    filterable: bool = False,
    density: str = "comfortable",
    selectable: bool = False,
    selection_label: str | None = None,
    server_side: bool = False,
    page: int | None = None,
    total_rows: int | None = None,
    filter_placeholder: str | None = None,
    empty_text: str | None = None,
    row_click: bool | None = None,
    on_row_click: Callback = None,
    on_selection_change: Callback = None,
    on_page_change: Callback = None,
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> dict[str, Any]:
    """Sortable, filterable, paginated data table (TanStack Table v8).

    Client-side sorting/filtering/paging happen in the browser with **zero
    reruns** (``server_side=False``). With ``server_side=True`` the component
    keeps one persistent state key, ``page`` (1-based); changing page triggers
    one rerun so you can fetch that page and pass ``total_rows``.

    Returns a dict with ``page`` (current 1-based page), ``selected_rows``
    (list of row dicts on the run triggered by "Apply selection", else
    ``None``) and ``clicked_row`` (``{"index": int, "row": dict}`` on a row
    click, else ``None``).
    """
    norm_columns = _normalize_columns(columns)
    norm_rows = _normalize_rows(rows, norm_columns)
    if not norm_columns and norm_rows:
        seen: list[str] = []
        for row in norm_rows:
            for k in row:
                if k not in seen:
                    seen.append(k)
        norm_columns = _normalize_columns(seen)
    if int(page_size) < 1:
        raise ValueError("page_size must be >= 1")
    if density not in {"compact", "comfortable"}:
        raise ValueError("density must be 'compact' or 'comfortable'")
    initial_page = max(1, int(page or 1))
    can_select = bool(selectable or on_selection_change is not None)
    clickable = (on_row_click is not None) if row_click is None else bool(row_click)
    _, result = mount(
        "data_grid",
        props={
            "rows": norm_rows,
            "columns": norm_columns,
            "title": title,
            "description": description,
            "page_size": int(page_size),
            "paginated": bool(paginated),
            "filterable": bool(filterable),
            "filter_placeholder": filter_placeholder,
            "density": density,
            "selectable": can_select,
            "selection_label": selection_label,
            "server_side": bool(server_side),
            "page": initial_page,
            "total_rows": total_rows,
            "empty_text": empty_text,
            "row_click": clickable,
            "border": bool(border),
        },
        state={"page": initial_page},
        state_callbacks={"page": on_page_change},
        triggers={"row_click": on_row_click, "selection_change": on_selection_change},
        key=key,
        width=width,
        height=height,
    )
    page_value = result.get("page", initial_page)
    try:
        page_int = int(page_value)
    except (TypeError, ValueError):
        page_int = initial_page
    selection = result.get("selection_change")
    clicked = result.get("row_click")
    return {
        "page": page_int,
        "selected_rows": list(selection) if isinstance(selection, list) else None,
        "clicked_row": dict(clicked) if isinstance(clicked, Mapping) else None,
    }


def data_grid_page(key: str | int, default: int = 1) -> int:
    """Return the current 1-based page of a keyed ``data_grid``.

    Use this before rendering a ``server_side=True`` grid so you can fetch the
    right slice::

        page = stx.data_grid_page("orders")
        rows = fetch_orders(page=page, page_size=10)
        result = stx.data_grid(
            rows, columns, key="orders", page=page,
            page_size=10, server_side=True, total_rows=total,
        )

    Returns ``default`` (clamped to >= 1) when the component has not rendered
    yet in this session.
    """
    if key is None:
        raise TypeError("data_grid_page requires the explicit key passed to data_grid")
    mount_key = _renderer.mount_key_for("data_grid", key, "")
    if not _renderer.has_script_run_context():
        return max(1, int(default))
    import streamlit as st

    raw = st.session_state.get(mount_key)
    if isinstance(raw, Mapping):
        try:
            return max(1, int(raw.get("page", default)))
        except (TypeError, ValueError):
            pass
    return max(1, int(default))


def json_viewer(
    data: Any,
    *,
    title: str | None = None,
    expanded_depth: int = 2,
    max_height: str | int | None = None,
    copyable: bool = True,
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Collapsible, syntax-coloured JSON tree with copy button."""
    try:
        import json

        json.dumps(data)
    except (TypeError, ValueError) as exc:
        raise TypeError(f"json_viewer data must be JSON-serializable: {exc}") from exc
    mount(
        "json_viewer",
        props={
            "data": data,
            "title": title,
            "expanded_depth": max(0, int(expanded_depth)),
            "max_height": max_height,
            "copyable": bool(copyable),
            "border": bool(border),
        },
        key=key,
        width=width,
        height=height,
    )


# ---------------------------------------------------------------------------
# AI blocks
# ---------------------------------------------------------------------------


def prompt_chips(
    chips: Sequence[Any],
    *,
    label: str | None = None,
    on_select: Callback = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> str | None:
    """Clickable suggestion chips. Returns the picked chip's value on that run."""
    normalized: list[dict[str, str]] = []
    for i, raw in enumerate(chips):
        if _is_scalar(raw):
            normalized.append({"label": str(raw), "value": str(raw)})
        elif isinstance(raw, Mapping):
            label_ = str(raw.get("label", raw.get("value", f"Prompt {i + 1}")))
            entry = {"label": label_, "value": str(raw.get("value", label_))}
            if raw.get("icon") is not None:
                entry["icon"] = str(raw["icon"])
            if raw.get("description") is not None:
                entry["description"] = str(raw["description"])
            normalized.append(entry)
        else:
            raise TypeError(f"chip {i}: expected str or dict")
    _, result = mount(
        "prompt_chips",
        props={"chips": normalized, "label": label},
        triggers={"select": on_select},
        key=key,
        width=width,
        height=height,
    )
    selected = result.get("select")
    return None if selected is None else str(selected)


def thinking_block(
    content: str = "",
    *,
    title: str = "Thinking",
    status: str = "done",
    elapsed_seconds: float | int | None = None,
    default_open: bool = True,
    border: bool = True,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> None:
    """Collapsible "thinking" / reasoning block for AI interfaces."""
    if status not in {"thinking", "done", "error"}:
        raise ValueError("status must be 'thinking', 'done', or 'error'")
    mount(
        "thinking_block",
        props={
            "content": str(content),
            "title": title,
            "status": status,
            "elapsed_seconds": elapsed_seconds,
            "default_open": bool(default_open),
            "border": bool(border),
        },
        key=key,
        width=width,
        height=height,
    )


# ---------------------------------------------------------------------------
# Composite application blocks
# ---------------------------------------------------------------------------

_FILTER_TYPES = {"text", "select", "date", "toggle", "chips", "number"}


def _normalize_filter_fields(fields: Sequence[Any] | None) -> list[dict[str, Any]]:
    if fields is None:
        return []
    if not isinstance(fields, Sequence) or isinstance(fields, (str, bytes)):
        raise TypeError("fields must be a sequence")
    out: list[dict[str, Any]] = []
    seen: set[str] = set()
    for i, raw in enumerate(fields):
        if isinstance(raw, str):
            raw = {"name": raw, "label": raw, "type": "text"}
        if not isinstance(raw, Mapping):
            raise TypeError(f"filter field {i}: expected str or dict")
        name = str(raw.get("name", f"field_{i + 1}"))
        if name in seen:
            raise ValueError(f"duplicate filter field name: {name!r}")
        seen.add(name)
        ftype = str(raw.get("type", "text"))
        if ftype not in _FILTER_TYPES:
            raise ValueError(f"filter field {name!r}: type must be one of {sorted(_FILTER_TYPES)}")
        entry: dict[str, Any] = {
            "name": name,
            "label": str(raw.get("label", name)),
            "type": ftype,
            "include_all": raw.get("include_all", True) is not False,
            "span": int(raw.get("span", 1)),
        }
        if raw.get("placeholder") is not None:
            entry["placeholder"] = str(raw["placeholder"])
        if raw.get("all_label") is not None:
            entry["all_label"] = str(raw["all_label"])
        if raw.get("options") is not None:
            entry["options"] = _normalize_options(raw["options"])
        if "default" in raw and raw["default"] is not None:
            entry["default"] = raw["default"]
        out.append(entry)
    return out


def _filter_defaults(fields: list[dict[str, Any]]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for field in fields:
        if "default" in field:
            out[field["name"]] = field["default"]
        elif field["type"] == "chips":
            out[field["name"]] = []
        elif field["type"] == "toggle":
            out[field["name"]] = False
        else:
            out[field["name"]] = ""
    return out


def _filter_values(fields: list[dict[str, Any]], value: Any) -> dict[str, Any]:
    out = _filter_defaults(fields)
    if isinstance(value, Mapping):
        for field in fields:
            name = field["name"]
            if name in value and value[name] is not None:
                out[name] = value[name]
    return out


def filter_bar(
    fields: Sequence[Any],
    *,
    value: Mapping[str, Any] | None = None,
    title: str | None = "Filters",
    hint: str | None = None,
    apply_label: str | None = None,
    reset_label: str | None = None,
    show_reset: bool = True,
    loading: bool = False,
    border: bool = True,
    on_change: Callback = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> dict[str, Any]:
    """Draft-locally, apply-once filter bar.

    Editing any field is local React state (no reruns). Clicking **Apply**
    commits the whole draft as one ``value`` state change: exactly one rerun,
    even when five fields changed. Reset also commits at most once.

    Returns the applied filter dict after normalization against the defaults.
    """
    norm_fields = _normalize_filter_fields(fields)
    initial = _filter_values(norm_fields, value)
    _, result = mount(
        "filter_bar",
        props={
            "fields": norm_fields,
            "value": initial,
            "title": title,
            "hint": hint,
            "apply_label": apply_label,
            "reset_label": reset_label,
            "show_reset": bool(show_reset),
            "loading": bool(loading),
            "border": bool(border),
        },
        state={"filters": initial},
        state_callbacks={"filters": on_change},
        key=key,
        width=width,
        height=height,
    )
    applied = result.get("filters", initial)
    if not isinstance(applied, Mapping):
        return initial
    return _filter_values(norm_fields, applied)


# ---------------------------------------------------------------------------
# Theme controls (client-side, zero reruns unless on_change is provided)
# ---------------------------------------------------------------------------


def theme_picker(
    *,
    compact: bool = False,
    on_change: Callback = None,
    key: str | int | None = None,
    width: Any = "content",
    height: Any = "content",
) -> str | None:
    """Searchable palette picker for the 66 bundled themes plus System.

    The System choice follows the OS light/dark appearance live; picking any
    bundled theme overrides the OS for both stx components and native Streamlit
    chrome. Switching is client-side and instant (no rerun). If you pass
    ``on_change``, that callback reruns and receives the new theme name (or
    ``"system"``); the wrapper returns the newly picked theme name on that run,
    otherwise ``None``.
    """
    triggers: dict[str, Callback] = {"change": on_change} if on_change is not None else {}
    _, result = mount(
        "theme_picker",
        props={"compact": bool(compact)},
        triggers=triggers,
        key=key,
        width=width,
        height=height,
    )
    value = result.get("change")
    return None if value is None else str(value)


def theme_toggle(
    *,
    label: str | None = None,
    storage_key: str | None = None,
    on_change: Callback = None,
    key: str | int | None = None,
    width: Any = "content",
    height: Any = "content",
) -> str | None:
    """Light/dark toggle that remembers the last light and dark theme picked.

    When the active preference is System, the first click switches to the
    explicit opposite of the resolved OS mode (System → Dark on OS light,
    System → Light on OS dark).
    """
    triggers: dict[str, Callback] = {"change": on_change} if on_change is not None else {}
    _, result = mount(
        "theme_toggle",
        props={"label": label, "storage_key": storage_key},
        triggers=triggers,
        key=key,
        width=width,
        height=height,
    )
    value = result.get("change")
    return None if value is None else str(value)
