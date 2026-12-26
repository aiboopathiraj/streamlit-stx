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
