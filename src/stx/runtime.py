"""Client runtime helpers: ``stx.setup``, toasts, rerun badge, and debugging."""

from __future__ import annotations

from typing import Any

import streamlit as st

from . import _renderer
from .theme import DEFAULT_THEME, is_theme, list_themes
from .types import SetupResult, SetupState, ThemeMode, ThemeSource

_SETUP_KEY = "__stx_setup__"
_TOAST_SEQ_KEY = "__stx_toast_seq__"
_RUN_COUNT_KEY = "__stx_run_count__"
_SETUP_KEYS = {"theme", "persist", "storage_key", "force", "mount"}


def normalize_theme_name(theme: str) -> str:
    if not isinstance(theme, str):
        raise TypeError(f"theme must be a string, got {type(theme).__name__}")
    name = theme.strip().lower()
    if name == "system":
        return "system"
    if not is_theme(name):
        raise ValueError(
            f"Unknown theme {theme!r}. Use stx.list_themes() or `stx theme list` "
            "to see the 66 bundled themes, or pass 'system' to follow the OS."
        )
    return name


def setup(
    *,
    theme: str | None = None,
    persist: bool = True,
    storage_key: str = "stx-theme",
    force: bool = False,
    mount: bool = True,
) -> SetupResult:
    """Configure the client theme runtime (optional in normal use).

    Calling this is **optional**: the first ``stx.*`` component call in a
    script run auto-mounts the tiny client runtime with default settings, so
    themes, client-side switching and components work with zero setup calls.
    Set ``STX_AUTO_MOUNT=0`` (or call ``setup(mount=False)`` before any
    component) to turn auto-mounting off.

    Call ``setup()`` once near the top of your script, before any component,
    when you want to change the defaults: initial theme, persistence, storage
    key or forcing. With no arguments the browser keeps whatever theme the
    user picked (or ``"light"`` on a first visit). Passing ``theme="nord"``
    applies that theme the first time it is seen and whenever the argument
    changes; it does **not** override a theme the user picked client-side
    unless ``force=True``.

    Parameters
    ----------
    theme:
        Initial theme name for this script. Must be one of the bundled themes,
        or the reserved selector ``"system"`` to follow the OS light/dark
        appearance live (updating both stx components and native Streamlit
        chrome). Explicit themes force both stx components and native
        Streamlit chrome regardless of the OS appearance. When ``None``, the
        stored client choice is left untouched.
    persist:
        Persist the client's theme choice in ``localStorage`` (default) instead
        of ``sessionStorage``.
    storage_key:
        Storage key used for the selected theme.
    force:
        Re-apply ``theme`` on every run, overriding client-side picks.
    mount:
        Set to ``False`` to only update the default theme passed to components
        without mounting the runtime iframe (this also suppresses auto-mount
        for the current run). Mostly useful in tests.

    Returns
    -------
    dict
        The active setup configuration.
    """
    if not isinstance(persist, bool):
        raise TypeError("persist must be a bool")
    if not isinstance(storage_key, str):
        raise TypeError("storage_key must be a string")
    if not storage_key:
        raise ValueError("storage_key must be a non-empty string")

    normalized: str | None
    if theme is None:
        normalized = None
    else:
        normalized = normalize_theme_name(theme)

    config: SetupState = {
        "theme": normalized,
        "persist": persist,
        "storage_key": storage_key,
    }
    if _renderer.has_script_run_context():
        st.session_state[_SETUP_KEY] = config
    if mount:
        _renderer.mount_runtime(
            theme=normalized,
            force=bool(force),
            persist=persist,
            storage_key=storage_key,
        )
    else:
        _renderer.suppress_runtime()
    return {
        **config,
        "force": bool(force),
        "effective_default": normalized or DEFAULT_THEME,
    }


def setup_state() -> SetupState:
    """Return the setup configuration stored for this session."""
    if not _renderer.has_script_run_context():
        return {"theme": None, "persist": True, "storage_key": "stx-theme"}
    raw = st.session_state.get(_SETUP_KEY)
    if isinstance(raw, dict):
        return {
            "theme": raw.get("theme"),
            "persist": bool(raw.get("persist", True)),
            "storage_key": str(raw.get("storage_key", "stx-theme")),
        }
    return {"theme": None, "persist": True, "storage_key": "stx-theme"}


def theme_names(
    *,
    source: ThemeSource | None = None,
    mode: ThemeMode | None = None,
    search: str | None = None,
) -> list[str]:
    """Convenience wrapper around :func:`stx.theme.theme_names` / ``list_themes``."""
    return [t["name"] for t in list_themes(source=source, mode=mode, search=search)]


def toast(
    description: str,
    *,
    title: str | None = None,
    variant: str = "default",
    duration: float = 4.0,
    key: str | int | None = None,
) -> None:
    """Show a toast notification.

    Rendered inside the component's own layer; it dismisses itself after
    ``duration`` seconds or when the user closes it. Like any Streamlit
    element, the toast disappears on the next rerun unless that run mounts it
    again, so trigger it from the run where it is relevant (for example,
    inside a button callback or an ``if submitted:`` branch).
    """
    if not _renderer.has_script_run_context():
        return
    seq = int(st.session_state.get(_TOAST_SEQ_KEY, 0)) + 1
    st.session_state[_TOAST_SEQ_KEY] = seq
    payload = {
        "id": f"toast-{seq}",
        "title": title,
        "description": str(description),
        "variant": variant if variant in {"default", "info", "success", "warning", "destructive", "error"} else "default",
        "duration": max(0.5, float(duration)),
    }
    _renderer.mount("toaster", props={"toast": payload}, key=key)


def rerun_badge(label: str = "Script runs", *, key: str | int | None = None) -> int:
    """Render a badge counting how many times this call has executed.

    Returns the current count. Use it to show that client-side actions (theme
    switching, opening dialogs, drafting filters) did not rerun the script.
    Returns ``0`` in bare mode (outside a Streamlit script run).
    """
    if not _renderer.has_script_run_context():
        return 0
    count = int(st.session_state.get(_RUN_COUNT_KEY, 0)) + 1
    st.session_state[_RUN_COUNT_KEY] = count
    _renderer.mount("rerun_badge", props={"count": count, "label": str(label)}, key=key)
    return count


def _json_safe(value: Any) -> Any:
    try:
        import json

        json.dumps(value)
        return value
    except Exception:
        return repr(value)


def debug(*, expanded: bool = True) -> dict[str, Any]:
    """Display a small diagnostic panel about stx state in this session."""
    from . import __version__

    if not _renderer.has_script_run_context():
        return {
            "streamlit_stx": __version__,
            "streamlit": getattr(st, "__version__", "unknown"),
            "setup": setup_state(),
            "themes": len(list_themes()),
            "run_counter": 0,
            "components": {},
        }

    tracked = st.session_state.get("__stx_components__")
    components: dict[str, Any] = {}
    if isinstance(tracked, dict):
        for mount_key, kind in list(tracked.items()):
            try:
                value = st.session_state.get(mount_key)
            except Exception:
                value = "<unavailable>"
            if value is None:
                continue
            if isinstance(value, dict):
                flat = {k: _json_safe(v) for k, v in value.items() if v is not None}
            else:
                flat = _json_safe(value)
            components[str(mount_key)] = {"kind": kind, "state": flat}

    info: dict[str, Any] = {
        "streamlit_stx": __version__,
        "streamlit": getattr(st, "__version__", "unknown"),
        "setup": setup_state(),
        "themes": len(list_themes()),
        "run_counter": int(st.session_state.get(_RUN_COUNT_KEY, 0)),
        "components": components,
    }
    with st.expander("stx debug", expanded=expanded):
        st.json(info)
    return info
