"""Low-level bridge between Python wrappers and the streamlit-stx V2 frontend.

Everything here uses only public Streamlit Components V2 APIs
(``st.components.v2.component`` plus the returned mount callable). The one
internal contract we rely on is the documented callback naming convention:
keys passed in ``default`` must have an ``on_<key>_change`` callback, and
trigger callbacks use ``on_<event>_change``.
"""

from __future__ import annotations

import hashlib
import inspect
import os
import weakref
from collections.abc import Callable, Mapping
from pathlib import Path
from typing import Any

import streamlit as st

from .theme import default_theme_config

PACKAGE_DIR = Path(__file__).resolve().parent
DIST_DIR = PACKAGE_DIR / "frontend" / "dist"

KIT_COMPONENT = "streamlit-stx.kit"
RUNTIME_COMPONENT = "streamlit-stx.runtime"

_STX_BOOT_STYLE = (
    "[data-stx-boot]{display:flex;align-items:center;gap:10px;min-height:44px;"
    "padding:10px 14px;border-radius:10px;box-sizing:border-box;"
    "color:var(--st-text-color,#31333f);"
    "background:rgba(127,127,127,.08);"
    "background:color-mix(in srgb,var(--st-secondary-background-color,#f0f2f6) 70%,transparent);"
    "font-family:var(--st-font,system-ui,-apple-system,'Segoe UI',sans-serif);"
    "font-size:13px;line-height:1.4;animation:stx-boot-fade .18s ease-out both}"
    "[data-stx-boot-spinner]{width:16px;height:16px;flex:0 0 auto;border-radius:999px;"
    "border:2px solid currentColor;border-right-color:transparent;opacity:.75;"
    "animation:stx-boot-spin .8s linear infinite}"
    "[data-stx-boot][data-stx-boot-error='true']{color:#b42318}"
    "@keyframes stx-boot-spin{to{transform:rotate(360deg)}}"
    "@keyframes stx-boot-fade{from{opacity:0}to{opacity:1}}"
    "@media (prefers-reduced-motion:reduce){[data-stx-boot],[data-stx-boot-spinner]{animation:none}}"
)
# The boot loader is inline HTML + critical CSS so it paints immediately,
# before the external stylesheet and JS bundle finish loading. The kit removes
# it only after the stylesheet has loaded and React has committed a render.
KIT_HTML = (
    f'<style data-stx-boot-style>{_STX_BOOT_STYLE}</style>'
    '<div data-stx-boot role="status" aria-live="polite" data-stx-boot-error="false">'
    '<span data-stx-boot-spinner aria-hidden="true"></span>'
    '<span data-stx-boot-label>Loading...</span>'
    '</div><div data-stx-kit-anchor></div>'
)
RUNTIME_HTML = '<div data-stx-runtime-anchor></div>'

STATE_PREFIX = "_stx_"

# Callback names we attach to state keys / triggers. They are always registered
# so Streamlit accepts defaults and so user interactions rerun the script even
# without a user callback. For triggers, Python passes the currently supported
# event names so the frontend `useTrigger` knows which events it may fire.
_KIT_RENDERER_CACHE: weakref.WeakKeyDictionary[object, Callable[..., Any]] = (
    weakref.WeakKeyDictionary()
)
_RUNTIME_RENDERER_CACHE: weakref.WeakKeyDictionary[object, Callable[..., Any]] = (
    weakref.WeakKeyDictionary()
)
# Per script-run state of the client runtime: "mounted" or "suppressed". Stored
# as a tiny attribute on Streamlit's per-run ScriptRunContext (which is not
# hashable, so it cannot be a WeakKeyDictionary key) together with a token of
# the run's cursor mapping, so a new run starts fresh even if a Streamlit
# version ever reuses a context object across reruns.
_RUNTIME_STATE_ATTR = "_stx_runtime_state"
_RUNTIME_TOKEN_ATTR = "_stx_runtime_token"
_DISABLED_VALUES = {"0", "false", "no", "off"}


def auto_mount_enabled() -> bool:
    """Return whether zero-call runtime auto-mounting is enabled (default: on).

    Set the ``STX_AUTO_MOUNT=0`` environment variable (also accepts ``false``,
    ``no`` or ``off``) to disable auto-mounting and only mount the runtime when
    ``stx.setup()`` is called explicitly.
    """
    return os.environ.get("STX_AUTO_MOUNT", "1").strip().lower() not in _DISABLED_VALUES


def _script_run_ctx() -> object | None:
    """Return the active Streamlit script run context, or ``None`` in bare mode.

    Uses ``suppress_warning=True`` so checking for a context (for example in
    bare-mode early returns) does not itself log Streamlit's
    "missing ScriptRunContext" warning.
    """
    try:
        from streamlit.runtime.scriptrunner_utils.script_run_context import (
            get_script_run_ctx,
        )
    except Exception:
        try:
            from streamlit.runtime.scriptrunner import (  # type: ignore[no-redef]
                get_script_run_ctx,
            )
        except Exception:
            return None
    try:
        try:
            return get_script_run_ctx(suppress_warning=True)
        except TypeError:
            # Older Streamlit versions without the suppress_warning keyword.
            return get_script_run_ctx()
    except Exception:
        return None


def has_script_run_context() -> bool:
    """Return ``True`` when running inside a Streamlit script run (not bare mode)."""
    return _script_run_ctx() is not None


def _run_token(ctx: object) -> tuple[int, int]:
    cursors = getattr(ctx, "cursors", None)
    return (id(ctx), id(cursors))


def _runtime_state(ctx: object | None) -> str | None:
    if ctx is None:
        return None
    try:
        if getattr(ctx, _RUNTIME_TOKEN_ATTR, None) != _run_token(ctx):
            return None
        state = getattr(ctx, _RUNTIME_STATE_ATTR, None)
        return state if isinstance(state, str) else None
    except Exception:
        return None


def _set_runtime_state(ctx: object | None, state: str) -> None:
    if ctx is None:
        return
    try:
        setattr(ctx, _RUNTIME_TOKEN_ATTR, _run_token(ctx))
        setattr(ctx, _RUNTIME_STATE_ATTR, state)
    except Exception:
        pass


# ---------------------------------------------------------------------------
# Asset lookup (helpful errors for broken installs)
# ---------------------------------------------------------------------------


def _single_asset(pattern: str) -> Path:
    matches = sorted(DIST_DIR.glob(pattern))
    if len(matches) != 1:
        raise RuntimeError(
            "streamlit-stx prebuilt frontend assets are missing or ambiguous: "
            f"expected exactly one {pattern!r} in {DIST_DIR}, found {len(matches)}. "
            "Reinstall streamlit-stx (the wheel ships prebuilt assets)."
        )
    return matches[0]


def asset_status() -> dict[str, list[str]]:
    """Return the prebuilt asset files found in the installed package."""
    patterns = ("style-*.css", "kit-*.js", "runtime-*.js")
    out: dict[str, list[str]] = {}
    for pattern in patterns:
        out[pattern] = sorted(p.name for p in DIST_DIR.glob(pattern)) if DIST_DIR.is_dir() else []
    return out


# ---------------------------------------------------------------------------
# Per-runtime component registration
# ---------------------------------------------------------------------------


def _active_manager() -> object | None:
    """Return the active runtime's component manager, if a runtime exists."""
    try:
        from streamlit.runtime import Runtime

        if Runtime.exists():
            return Runtime.instance().bidi_component_registry
    except Exception:
        return None
    return None


def _kit_renderer() -> Callable[..., Any]:
    manager = _active_manager()
    if manager is None:
        # Outside a running Streamlit runtime `component()` builds a throwaway
        # manager without manifest discovery. Call it without asset paths only
        # to obtain a mount callable; `_mount` returns early when there is no
        # script context anyway.
        return st.components.v2.component(
            KIT_COMPONENT,
            html=KIT_HTML,
            css=_single_asset("style-*.css").read_text(encoding="utf-8"),
            js=_single_asset("kit-*.js").read_text(encoding="utf-8"),
            isolate_styles=True,
        )
    renderer = _KIT_RENDERER_CACHE.get(manager)
    if renderer is None:
        renderer = st.components.v2.component(
            KIT_COMPONENT,
            html=KIT_HTML,
            css="style-*.css",
            js="kit-*.js",
            isolate_styles=True,
        )
        _KIT_RENDERER_CACHE[manager] = renderer
    return renderer


def _runtime_renderer() -> Callable[..., Any]:
    manager = _active_manager()
    if manager is None:
        return st.components.v2.component(
            RUNTIME_COMPONENT,
            html=RUNTIME_HTML,
            js=_single_asset("runtime-*.js").read_text(encoding="utf-8"),
            isolate_styles=True,
        )
    renderer = _RUNTIME_RENDERER_CACHE.get(manager)
    if renderer is None:
        renderer = st.components.v2.component(
            RUNTIME_COMPONENT,
            html=RUNTIME_HTML,
            js="runtime-*.js",
            isolate_styles=True,
        )
        _RUNTIME_RENDERER_CACHE[manager] = renderer
    return renderer


# ---------------------------------------------------------------------------
# Keys
# ---------------------------------------------------------------------------


def _find_callsite() -> str:
    """Return a stable ``relative_path:line:function`` string for user code."""
    frame = inspect.currentframe()
    try:
        current = frame.f_back if frame else None
        while current is not None:
            module = str(current.f_globals.get("__name__", ""))
            if not (module == "stx" or module.startswith("stx.")):
                filename = current.f_code.co_filename
                try:
                    rel = os.path.relpath(filename, os.getcwd())
                except Exception:
                    rel = filename
                return f"{rel}:{current.f_lineno}:{current.f_code.co_name}"
            current = current.f_back
    finally:
        del frame
    return "<unknown>"


def auto_key(kind: str, signature: str) -> str:
    """Build a deterministic, private mount key for a component without ``key=``."""
    site = _find_callsite()
    digest = hashlib.sha1(f"{site}|{kind}|{signature}".encode()).hexdigest()[:12]
    return f"{STATE_PREFIX}{kind}_{digest}"


def mount_key_for(
    kind: str,
    key: str | int | None,
    signature: str,
) -> str:
    if key is None:
        return auto_key(kind, signature)
    if isinstance(key, bool) or not isinstance(key, (str, int)):
        raise TypeError(f"key must be a string, int, or None, got {type(key).__name__}")
    return f"{STATE_PREFIX}{kind}_{key}"


# ---------------------------------------------------------------------------
# Callback plumbing
# ---------------------------------------------------------------------------


def invoke_callback(callback: Callable[..., Any] | None, value: Any = None) -> None:
    """Invoke a user callback, passing ``value`` only if it accepts an argument."""
    if callback is None:
        return
    try:
        signature = inspect.signature(callback)
    except (TypeError, ValueError):
        callback()
        return
    for param in signature.parameters.values():
        if param.kind in (
            inspect.Parameter.POSITIONAL_ONLY,
            inspect.Parameter.POSITIONAL_OR_KEYWORD,
            inspect.Parameter.VAR_POSITIONAL,
        ):
            callback(value)
            return
    callback()


def _flat_state(mount_key: str) -> Mapping[str, Any]:
    flat = st.session_state.get(mount_key)
    return flat if isinstance(flat, Mapping) else {}


def _make_callback(mount_key: str, field: str, user_callback: Callable[..., Any] | None):
    def _callback() -> None:
        if user_callback is None:
            return
        invoke_callback(user_callback, _flat_state(mount_key).get(field))

    return _callback


# ---------------------------------------------------------------------------
# Mounting
# ---------------------------------------------------------------------------


def _theme_payload() -> dict[str, Any]:
    config = st.session_state.get("__stx_setup__")
    if isinstance(config, Mapping):
        return {
            "defaultTheme": str(config.get("theme") or "light"),
            "persist": bool(config.get("persist", True)),
            "storageKey": str(config.get("storage_key") or "stx-theme"),
        }
    defaults = default_theme_config()
    return {
        "defaultTheme": defaults["default_theme"],
        "persist": defaults["persist"],
        "storageKey": defaults["storage_key"],
    }


def _compact(props: Mapping[str, Any]) -> dict[str, Any]:
    """Drop ``None`` props so the frontend's own defaults apply."""
    return {k: v for k, v in props.items() if v is not None}


def mount(
    kind: str,
    *,
    props: Mapping[str, Any] | None = None,
    state: Mapping[str, Any] | None = None,
    triggers: Mapping[str, Callable[..., Any] | None] | None = None,
    state_callbacks: Mapping[str, Callable[..., Any] | None] | None = None,
    key: str | int | None = None,
    width: Any = "stretch",
    height: Any = "content",
) -> tuple[str, dict[str, Any]]:
    """Mount the ``kit`` component for ``kind`` and return ``(mount_key, result)``.

    ``state`` maps persistent state keys to their defaults. ``triggers`` maps
    trigger event names to optional user callbacks; every entry is registered
    as a Streamlit trigger callback (even when the user callback is ``None``)
    and advertised to the frontend. ``state_callbacks`` maps state keys to
    optional user callbacks fired when that state changes.
    """
    state = dict(state or {})
    triggers = dict(triggers or {})
    state_callbacks = dict(state_callbacks or {})
    props = dict(props or {})

    signature = (
        f"s={','.join(sorted(state))}|t={','.join(sorted(triggers))}"
        f"|w={width}|h={height}"
    )
    mount_key = mount_key_for(kind, key, signature)

    ctx = _script_run_ctx()
    if ctx is None:
        # Bare mode (no Streamlit script run context): skip session state and
        # Streamlit component mounting entirely. Wrappers then return their
        # defaults, and importing a module that calls stx.* outside
        # `streamlit run` (for example during ASGI app discovery) emits no
        # Streamlit warnings.
        return mount_key, {}

    existing = st.session_state.get(mount_key)
    existing_map = existing if isinstance(existing, Mapping) else {}
    current_state = {
        name: existing_map[name] if name in existing_map else default
        for name, default in state.items()
    }

    payload = {
        "kind": kind,
        "key": mount_key,
        "props": _compact(props),
        "state": current_state,
        "events": list(triggers.keys()),
        "theme": _theme_payload(),
    }

    callbacks: dict[str, Callable[..., None]] = {}
    for name in state:
        callbacks[f"on_{name}_change"] = _make_callback(
            mount_key, name, state_callbacks.get(name)
        )
    for name in triggers:
        if name in callbacks:
            raise ValueError(f"trigger name {name!r} collides with a state key")
        callbacks[f"on_{name}_change"] = _make_callback(
            mount_key, name, triggers.get(name)
        )

    try:
        tracked = st.session_state.get("__stx_components__")
        if not isinstance(tracked, dict):
            tracked = {}
            st.session_state["__stx_components__"] = tracked
        tracked[mount_key] = kind
    except Exception:
        pass

    if auto_mount_enabled() and _runtime_state(ctx) is None:
        # Zero-call auto-mount: the first stx call in a run mounts the
        # client runtime just before the component, using the stored
        # setup config (or defaults) so theming works without setup().
        config = st.session_state.get("__stx_setup__")
        if isinstance(config, Mapping):
            auto_theme = config.get("theme")
            auto_persist = bool(config.get("persist", True))
            auto_storage_key = str(config.get("storage_key") or "stx-theme")
        else:
            auto_theme = None
            auto_persist = True
            auto_storage_key = "stx-theme"
        mount_runtime(
            theme=str(auto_theme) if auto_theme else None,
            persist=auto_persist,
            storage_key=auto_storage_key,
        )

    renderer = _kit_renderer()
    raw = renderer(
        key=mount_key,
        data=payload,
        default=dict(state),
        width=width,
        height=height,
        **callbacks,
    )
    return mount_key, dict(raw) if raw is not None else {}


def suppress_runtime() -> None:
    """Skip mounting the client runtime for the rest of this script run.

    Used by ``stx.setup(mount=False)`` (and by tests) to opt out of the
    zero-call auto-mount. A new rerun starts with auto-mounting enabled again.
    """
    ctx = _script_run_ctx()
    if ctx is not None and _runtime_state(ctx) is None:
        _set_runtime_state(ctx, "suppressed")


def mount_runtime(
    *,
    theme: str | None,
    force: bool = False,
    persist: bool = True,
    storage_key: str = "stx-theme",
    key: str | None = None,
) -> None:
    """Mount the tiny theme-sync runtime component (at most once per script run)."""
    ctx = _script_run_ctx()
    if ctx is None:
        # Bare mode: nothing to mount into; stay silent.
        return
    if _runtime_state(ctx) is not None:
        return
    if key is None:
        key = auto_key("runtime", "setup")
    renderer = _runtime_renderer()
    renderer(
        key=key,
        data={
            "theme": theme,
            "force": bool(force),
            "persist": bool(persist),
            "storageKey": storage_key,
        },
        width="stretch",
        height=0,
    )
    _set_runtime_state(ctx, "mounted")


def result_get(result: Mapping[str, Any], field: str, default: Any = None) -> Any:
    """Read a state or trigger value from a raw component result."""
    return result.get(field, default)
