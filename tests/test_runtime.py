"""Tests for stx.setup, the client runtime, toasts, rerun badge and debug."""

from __future__ import annotations

from streamlit.testing.v1 import AppTest

import stx


def test_setup_defaults_in_bare_mode() -> None:
    # In bare mode session state is not persisted; setup still validates input
    # and reports the effective default.
    result = stx.setup()
    assert result == {
        "theme": None,
        "persist": True,
        "storage_key": "stx-theme",
        "force": False,
        "effective_default": "light",
    }


def test_setup_validation() -> None:
    import pytest

    with pytest.raises(ValueError, match="Unknown theme"):
        stx.setup(theme="definitely-not-a-theme")
    with pytest.raises(TypeError):
        stx.setup(theme=123)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.setup(persist="yes")  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        stx.setup(storage_key="")
    with pytest.raises(TypeError):
        stx.setup(storage_key=42)  # type: ignore[arg-type]


def test_setup_accepts_the_reserved_system_selector() -> None:
    result = stx.setup(theme=" System ")
    assert result["theme"] == "system"
    assert result["effective_default"] == "system"
    # "system" is a reserved selector, not an entry in the 66-theme registry.
    assert not stx.is_theme("system")
    assert len(stx.list_themes()) == 66


def test_setup_system_selector_reaches_runtime_and_components() -> None:
    from conftest import bidi_payloads

    at = AppTest.from_string(
        """
import stx

stx.setup(theme="SYSTEM", persist=False, storage_key="sys-theme")
stx.button("Go", key="go")
"""
    )
    at.run()
    assert not at.exception
    assert bidi_payloads(at, "streamlit-stx.runtime") == [
        {"theme": "system", "force": False, "persist": False, "storageKey": "sys-theme"}
    ]
    kit = bidi_payloads(at, "streamlit-stx.kit")
    assert len(kit) == 1
    assert kit[0]["theme"] == {
        "defaultTheme": "system",
        "persist": False,
        "storageKey": "sys-theme",
    }


def test_setup_and_state_in_app() -> None:
    at = AppTest.from_string(
        """
import json

import streamlit as st
import stx

result = stx.setup(theme=" Nord ", persist=False, storage_key="demo-theme")
st.write("result=" + json.dumps(result, sort_keys=True))
st.write("state=" + json.dumps(stx.setup_state(), sort_keys=True))
"""
    )
    at.run()
    assert not at.exception
    lines = [m.value for m in at.markdown]
    assert 'result={"effective_default": "nord", "force": false, "persist": false, "storage_key": "demo-theme", "theme": "nord"}' in lines
    assert 'state={"persist": false, "storage_key": "demo-theme", "theme": "nord"}' in lines
    assert at.session_state["__stx_setup__"] == {
        "theme": "nord",
        "persist": False,
        "storage_key": "demo-theme",
    }


def test_setup_state_defaults_before_setup() -> None:
    assert stx.setup_state() == {
        "theme": None,
        "persist": True,
        "storage_key": "stx-theme",
    }


def test_setup_mount_false_skips_runtime() -> None:
    at = AppTest.from_string(
        """
import streamlit as st
import stx

stx.setup(mount=False)
st.write("components=" + repr(dict(st.session_state.get("__stx_components__", {}))))
"""
    )
    at.run()
    assert not at.exception
    assert at.markdown[0].value == "components={}"


def test_setup_mounts_runtime_component_with_payload() -> None:
    from conftest import bidi_elements, bidi_payloads

    at = AppTest.from_string(
        """
import streamlit as st
import stx

stx.setup(theme="dracula", force=True, persist=False, storage_key="my-key")
"""
    )
    at.run()
    assert not at.exception
    elements = bidi_elements(at)
    assert len(elements) == 1
    assert elements[0].component_name == "streamlit-stx.runtime"
    assert elements[0].js_source_path.startswith("runtime-")
    assert elements[0].js_source_path.endswith(".js")
    assert bidi_payloads(at, "streamlit-stx.runtime") == [
        {"theme": "dracula", "force": True, "persist": False, "storageKey": "my-key"}
    ]


def test_setup_mounts_runtime_component_with_default_payload() -> None:
    from conftest import bidi_payloads

    at = AppTest.from_string(
        """
import stx

stx.setup()
"""
    )
    at.run()
    assert not at.exception
    assert bidi_payloads(at, "streamlit-stx.runtime") == [
        {"theme": None, "force": False, "persist": True, "storageKey": "stx-theme"}
    ]


def test_first_component_auto_mounts_runtime_once_per_run() -> None:
    from conftest import bidi_elements, bidi_payloads

    at = AppTest.from_string(
        """
import stx

stx.button("Go", key="go")
stx.input("Name", "Ada", key="name")
stx.rerun_badge("Runs")
"""
    )
    for _ in range(2):
        at.run()
        assert not at.exception
        elements = bidi_elements(at)
        assert [e.component_name for e in elements].count("streamlit-stx.runtime") == 1
        assert bidi_payloads(at, "streamlit-stx.runtime") == [
            {"theme": None, "force": False, "persist": True, "storageKey": "stx-theme"}
        ]
        assert len(bidi_payloads(at, "streamlit-stx.kit")) == 3


def test_setup_before_components_does_not_double_mount_runtime() -> None:
    from conftest import bidi_elements, bidi_payloads

    at = AppTest.from_string(
        """
import stx

stx.setup(theme="nord", force=True)
stx.button("Go", key="go")
stx.input("Name", "Ada", key="name")
"""
    )
    at.run()
    assert not at.exception
    elements = bidi_elements(at)
    assert [e.component_name for e in elements].count("streamlit-stx.runtime") == 1
    assert bidi_payloads(at, "streamlit-stx.runtime") == [
        {"theme": "nord", "force": True, "persist": True, "storageKey": "stx-theme"}
    ]


def test_auto_mount_reuses_stored_setup_config_on_later_runs() -> None:
    from conftest import bidi_payloads

    at = AppTest.from_string(
        """
import streamlit as st
import stx

if "configured" not in st.session_state:
    st.session_state["configured"] = True
    stx.setup(theme="nord", persist=False, storage_key="demo-theme")
stx.button("Go", key="go")
"""
    )
    at.run()
    assert not at.exception
    assert bidi_payloads(at, "streamlit-stx.runtime") == [
        {"theme": "nord", "force": False, "persist": False, "storageKey": "demo-theme"}
    ]
    at.run()
    assert not at.exception
    assert bidi_payloads(at, "streamlit-stx.runtime") == [
        {"theme": "nord", "force": False, "persist": False, "storageKey": "demo-theme"}
    ]


def test_setup_mount_false_suppresses_auto_mount() -> None:
    from conftest import bidi_payloads

    at = AppTest.from_string(
        """
import stx

stx.setup(theme="nord", mount=False)
stx.button("Go", key="go")
"""
    )
    at.run()
    assert not at.exception
    assert bidi_payloads(at, "streamlit-stx.runtime") == []
    assert bidi_payloads(at, "streamlit-stx.kit")[0]["theme"] == {
        "defaultTheme": "nord",
        "persist": True,
        "storageKey": "stx-theme",
    }


def test_auto_mount_can_be_disabled_with_env_var(monkeypatch) -> None:
    from conftest import bidi_payloads

    monkeypatch.setenv("STX_AUTO_MOUNT", "0")
    at = AppTest.from_string(
        """
import stx

stx.button("Go", key="go")
"""
    )
    at.run()
    assert not at.exception
    assert bidi_payloads(at, "streamlit-stx.runtime") == []
    assert len(bidi_payloads(at, "streamlit-stx.kit")) == 1


def test_theme_names_helper() -> None:
    assert len(stx.theme_names()) == 66
    assert len(stx.theme_names(mode="dark")) == len(stx.theme_names()) - len(stx.theme_names(mode="light"))
    assert stx.theme_names(search="nord") == ["nord", "nordic"]


def test_rerun_badge_counts_runs() -> None:
    at = AppTest.from_string(
        """
import streamlit as st
import stx

count = stx.rerun_badge("Runs")
st.write(f"count={count}")
"""
    )
    at.run()
    at.run()
    at.run()
    assert not at.exception
    assert at.markdown[0].value == "count=3"
    assert at.session_state["__stx_run_count__"] == 3


def test_toast_mounts_toaster_and_sequence() -> None:
    at = AppTest.from_string(
        """
import streamlit as st
import stx

if "toasted" not in st.session_state:
    st.session_state.toasted = True
    stx.toast("Saved", title="Done", variant="success", duration=2.5, key="t1")
st.write("ok")
"""
    )
    at.run()
    assert not at.exception
    assert at.session_state["__stx_toast_seq__"] == 1
    assert "_stx_toaster_t1" in at.session_state
    at.run()
    assert not at.exception
    assert at.session_state["__stx_toast_seq__"] == 1


def test_toast_variant_fallback_and_duration_floor() -> None:
    at = AppTest.from_string(
        """
import streamlit as st
import stx

stx.toast("Hello", variant="not-a-variant", duration=0)
stx.toast("Other", variant="error", duration=3)
"""
    )
    at.run()
    assert not at.exception
    assert at.session_state["__stx_toast_seq__"] == 2


def test_debug_returns_diagnostics() -> None:
    at = AppTest.from_string(
        """
import streamlit as st
import stx

stx.setup(theme="nord", mount=False)
stx.button("Go", key="go")
info = stx.debug()
st.write("keys=" + ",".join(sorted(info.keys())))
st.write("components=" + ",".join(sorted(str(v["kind"]) for v in info["components"].values())))
"""
    )
    at.run()
    assert not at.exception
    values = [m.value for m in at.markdown]
    assert "keys=components,run_counter,setup,streamlit,streamlit_stx,themes" in values
    assert "components=button" in values
    assert len(at.json) == 1
    assert at.expander[0].label == "stx debug"


def test_bare_mode_calls_are_silent_noops() -> None:
    """Calling stx.* outside `streamlit run` must not touch Streamlit APIs.

    Regression: Streamlit's `streamlit run` (ASGI discovery, 1.60+) imports a
    script in bare mode when it discovers a top-level FastAPI/Starlette/st.App
    assignment. Any
    top-level stx.* call must return its default without logging
    "missing ScriptRunContext" or "Session state does not function" warnings.
    """
    import pathlib
    import subprocess
    import sys

    root = pathlib.Path(__file__).resolve().parent.parent
    code = """
import stx

assert stx.setup(theme="nord")["effective_default"] == "nord"
assert stx.setup_state() == {"theme": None, "persist": True, "storage_key": "stx-theme"}
assert stx.button("Go", key="btn") is False
assert stx.link_button("Docs", "https://example.com") == "https://example.com"
assert stx.input("Name", "Ada") == "Ada"
assert stx.textarea("Notes", "hello") == "hello"
assert stx.number_input("Count", 3) == 3
assert stx.checkbox("Agree") is False
assert stx.switch("On") is False
assert stx.checkbox_group("Regions", ["a", "b"]) == []
assert stx.radio_group("Plan", ["a", "b"]) == ""
assert stx.select("Fruit", ["apple", "pear"]) == "apple"
assert stx.combobox("Country", [{"label": "India", "value": "in"}]) == "in"
assert stx.slider("Budget", 0, 100, 50) == 50
assert stx.toggle_group("View", ["grid", "list"]) == ""
assert stx.date_picker("Launch") == ""
assert stx.theme_picker() is None
assert stx.theme_toggle() is None
assert stx.tabs([{"label": "A", "value": "a"}]) == "a"
assert stx.accordion([{"title": "A", "value": "a", "content": "x"}]) == ""
stx.dialog("Open", title="T", body="B")
stx.alert_dialog("Delete", title="T", body="B")
stx.sheet("Open", title="T", body="B")
stx.popover("Info", title="T", content="C")
stx.tooltip("Hover", content="C")
assert stx.dropdown_menu("Actions", [{"label": "A", "value": "a"}]) is None
assert stx.command_palette([{"heading": "H", "items": [{"label": "A", "value": "a"}]}]) is None
stx.metric_card("Revenue", "1")
stx.card("Title", body="Body")
stx.alert("Heads up", description="d")
stx.progress(value=50)
stx.skeleton(count=1)
stx.bento_grid([{"title": "A", "value": "1"}])
stx.bento_card("A", value=1)
stx.badge("Beta")
stx.avatar("Ada")
stx.separator(label="More")
stx.kbd(["ctrl+k"])
stx.empty_state("Nothing")
stx.json_viewer({"a": 1})
grid = stx.data_grid([{"name": "Row 1"}], [{"key": "name", "label": "Name"}], key="grid")
assert grid["page"] == 1 and grid["selected_rows"] is None and grid["clicked_row"] is None
assert stx.data_grid_page("grid", default=2) == 2
assert stx.filter_bar([{"name": "q", "label": "Search", "type": "text"}]) == {"q": ""}
assert stx.prompt_chips([{"label": "A", "value": "a"}]) is None
stx.thinking_block("Step")
assert stx.toast("Saved") is None
assert stx.rerun_badge() == 0
info = stx.debug()
assert info["run_counter"] == 0 and info["components"] == {}
"""
    proc = subprocess.run(
        [sys.executable, "-c", code],
        cwd=root,
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert proc.returncode == 0, proc.stderr
    assert "ScriptRunContext" not in proc.stderr
    assert "Session state does not function" not in proc.stderr
    assert proc.stderr.strip() == "", proc.stderr
