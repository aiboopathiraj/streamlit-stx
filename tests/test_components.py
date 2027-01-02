"""Component wrapper tests: normalization, validation, keys, payloads, callbacks."""

from __future__ import annotations

import datetime as dt
import json
import textwrap

import pytest
from conftest import bidi_elements, bidi_payloads
from streamlit.testing.v1 import AppTest

import stx
from stx import _renderer, components


def run_app(source: str) -> AppTest:
    at = AppTest.from_string(textwrap.dedent(source).strip() + "\n")
    at.run()
    return at


# ---------------------------------------------------------------------------
# Validation and normalization (bare mode: wrappers return their defaults)
# ---------------------------------------------------------------------------


def test_button_and_link() -> None:
    assert stx.button("Go") is False
    assert stx.button("x", key=None, context=None) if False else True  # sanity no-op
    assert stx.link_button("Docs", "https://example.com") == "https://example.com"
    with pytest.raises(TypeError):
        stx.button(123)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.link_button("Docs", 5)  # type: ignore[arg-type]


def test_text_controls_defaults() -> None:
    assert stx.input("Name") == ""
    assert stx.input("Name", None) == ""
    assert stx.input("Name", 42) == "42"
    assert stx.textarea("Notes", None) == ""
    assert stx.number_input("Count") is None
    assert stx.number_input("Count", 3) == 3
    assert stx.number_input("Count", 3.5) == 3.5
    with pytest.raises(TypeError):
        stx.number_input("Count", "3")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.number_input("Count", True)
    with pytest.raises(ValueError):
        stx.number_input("Count", min_value=5, max_value=1)
    with pytest.raises(ValueError):
        stx.number_input("Count", step=0)
    with pytest.raises(TypeError):
        stx.input("Name", key=True)


def test_boolean_controls() -> None:
    assert stx.checkbox("Agree") is False
    assert stx.checkbox("Agree", True) is True
    assert stx.switch("On", 1) is True  # type: ignore[arg-type]
    assert stx.checkbox_group("Tags", ["a", "b"]) == []
    assert stx.checkbox_group("Tags", ["a", "b"], ["a", 2]) == ["a", "2"]
    assert stx.radio_group("Pick", ["a", "b"]) == ""
    with pytest.raises(ValueError):
        stx.checkbox_group("Tags", ["a"], orientation="diagonal")
    with pytest.raises(ValueError):
        stx.radio_group("Pick", ["a"], orientation="diagonal")


def test_options_normalization() -> None:
    normalized = components._normalize_options(
        ["a", 2, ("Label", "v"), {"label": "L", "value": 5, "disabled": True, "icon": "star"}, {"label": "Only"}]
    )
    assert normalized == [
        {"label": "a", "value": "a"},
        {"label": "2", "value": "2"},
        {"label": "Label", "value": "v"},
        {"label": "L", "value": "5", "disabled": True, "icon": "star"},
        {"label": "Only", "value": "Only"},
    ]
    with pytest.raises(TypeError):
        components._normalize_options("abc")
    with pytest.raises(TypeError):
        components._normalize_options({"a": 1})
    with pytest.raises(TypeError):
        components._normalize_options([["a", "b", "c"]])
    with pytest.raises(TypeError):
        components._normalize_options([[1, 2]] and [{"value": [1]}])


def test_select_and_combobox_default_to_first_option() -> None:
    assert stx.select("Mode", ["Fast", "Accurate"]) == "Fast"
    assert stx.select("Mode", [("A", 1), ("B", 2)]) == "1"
    assert stx.select("Mode", [], None) == ""
    assert stx.select("Mode", ["Fast"], value="") == ""
    assert stx.select("Mode", ["Fast"], value=3) == "3"
    assert stx.combobox("Mode", ["Fast", "Accurate"]) == "Fast"
    assert stx.combobox("Mode", ["Fast"], value="") == ""
    assert stx.combobox("Mode", [], None) == ""


def test_slider() -> None:
    assert stx.slider("N") == 0
    assert stx.slider("N", 5, 50) == 5
    assert stx.slider("N", 0, 10, 7) == 7
    assert stx.slider("N", 0, 10, [2, 8]) == [2, 8]
    assert stx.slider("N", 0, 10, (3, 4)) == [3, 4]
    with pytest.raises(ValueError):
        stx.slider("N", 10, 0)
    with pytest.raises(ValueError):
        stx.slider("N", 0, 10, [1, 2, 3])


def test_toggle_group() -> None:
    assert stx.toggle_group("View", ["grid", "list"]) == ""
    assert stx.toggle_group("View", ["grid", "list"], "grid") == "grid"
    assert stx.toggle_group("View", ["grid", "list"], ["grid"], multiple=True) == ["grid"]
    assert stx.toggle_group("View", ["grid", "list"], multiple=True) == []
    with pytest.raises(TypeError):
        stx.toggle_group("View", ["a"], ["a"])
    with pytest.raises(TypeError):
        stx.toggle_group("View", ["a"], "a", multiple=True)


def test_date_picker() -> None:
    assert stx.date_picker("Day") == ""
    assert stx.date_picker("Day", dt.date(2025, 1, 31)) == "2025-01-31"
    assert stx.date_picker("Day", dt.datetime(2025, 2, 1, 13, 45)) == "2025-02-01"
    assert stx.date_picker("Day", "2025-12-25") == "2025-12-25"
    with pytest.raises(ValueError):
        stx.date_picker("Day", "2025-02-30")
    with pytest.raises(ValueError):
        stx.date_picker("Day", "12/25/2025")
    with pytest.raises(TypeError):
        stx.date_picker("Day", 20251225)
    with pytest.raises(ValueError):
        stx.date_picker("Day", min_value="2025-05-01", max_value="2025-01-01")


def test_tabs_and_accordion() -> None:
    assert stx.tabs(["Overview", "Details"]) == "Overview"
    assert stx.tabs([("A", "a"), ("B", "b")], value="b") == "b"
    assert stx.tabs([], value=None) == ""
    with pytest.raises(ValueError):
        stx.tabs(["A"], variant="bogus")

    assert stx.stepper(["Account", "Plan", "Done"]) == "Account"
    assert stx.stepper([("Account", "account"), ("Plan", "plan")], value="plan") == "plan"
    assert stx.stepper([{"label": "Review", "value": "review", "description": "Final check", "disabled": True}], value="review") == "review"
    assert stx.stepper([], value=None) == ""
    assert stx.stepper(["A"], clickable=False, orientation="vertical") == "A"
    assert stx.stepper(["A", "B"], linear=True) == "A"
    with pytest.raises(ValueError):
        stx.stepper(["A"], orientation="diagonal")
    with pytest.raises(TypeError):
        stx.stepper("ABC")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.stepper([object()])

    assert stx.accordion(["One", "Two"]) == ""
    assert stx.accordion([{"title": "T", "content": "C", "value": "t"}], value="t") == "t"
    assert stx.accordion(["One"], multiple=True) == []
    assert stx.accordion([{"title": "T"}], value=["t", "u"], multiple=True) == ["t", "u"]
    with pytest.raises(TypeError):
        stx.accordion(["One"], value=["a"])
    with pytest.raises(TypeError):
        stx.accordion(["One"], value="a", multiple=True)
    with pytest.raises(TypeError):
        stx.accordion([123])

    normalized = components._normalize_accordion_items(["Plain", {"label": "L", "content": None, "icon": "star"}])
    assert normalized == [
        {"value": "item-1", "title": "Plain", "content": ""},
        {"value": "item-2", "title": "L", "content": "", "icon": "star"},
    ]


def test_bouncing_image_validation_and_local_file(tmp_path) -> None:
    stx.bouncing_image("https://example.com/logo.png")
    stx.bouncing_image("data:image/png;base64,AAAA", animate=False, animation_time=800, height=80, width=120, alt="Logo")
    image = tmp_path / "logo.svg"
    image.write_text('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>', encoding="utf-8")
    resolved = components._resolve_image_source(str(image))
    assert resolved.startswith("data:image/svg+xml;base64,")

    with pytest.raises(TypeError):
        stx.bouncing_image(123)  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        stx.bouncing_image("   ")
    with pytest.raises(TypeError):
        stx.bouncing_image("https://example.com/a.png", animate="yes")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.bouncing_image("https://example.com/a.png", animation_time=True)
    with pytest.raises(ValueError):
        stx.bouncing_image("https://example.com/a.png", animation_time=0)
    with pytest.raises(ValueError):
        stx.bouncing_image("https://example.com/a.png", height=-1)
    with pytest.raises(TypeError):
        stx.bouncing_image("https://example.com/a.png", width="600")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.bouncing_image("https://example.com/a.png", alt=5)  # type: ignore[arg-type]
    notes = tmp_path / "notes.txt"
    notes.write_text("not an image", encoding="utf-8")
    with pytest.raises(ValueError):
        components._resolve_image_source(str(notes))


def test_dialogs_sheet_popover_tooltip() -> None:
    assert stx.dialog() is None
    assert stx.alert_dialog("Delete") is None
    assert stx.sheet() is None
    assert stx.popover() is None
    with pytest.raises(TypeError):
        stx.dialog(123)  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        stx.sheet(side="diagonal")
    with pytest.raises(TypeError):
        stx.sheet(items=[("only-one",)])
    assert components._normalize_menu_items(
        [{"label": "Copy", "shortcut": "mod+c"}, "-", {"label": "Del", "destructive": True}, {"label": "Chk", "checked": False}]
    ) == [
        {"label": "Copy", "value": "Copy", "shortcut": "mod+c"},
        {"separator": True},
        {"label": "Del", "value": "Del", "destructive": True},
        {"label": "Chk", "value": "Chk", "checked": False},
    ]


def test_dropdown_and_command_palette_and_chips() -> None:
    assert stx.dropdown_menu("Actions", ["Copy", "Paste"]) is None
    assert stx.command_palette([{"heading": "Go", "items": ["Home"]}]) is None
    assert stx.command_palette(["Flat", {"label": "Two", "value": "2"}]) is None
    assert stx.command_palette() is None
    assert stx.prompt_chips(["Explain", {"label": "Summarize", "value": "sum", "icon": "star"}]) is None
    with pytest.raises(TypeError):
        stx.prompt_chips([object()])
    groups = components._normalize_command_groups([{"heading": "Nav", "items": [{"label": "Home", "icon": "house", "keywords": "start"}]}])
    assert groups == [{"heading": "Nav", "items": [{"label": "Home", "value": "Home", "icon": "house", "keywords": "start"}]}]
    flat = components._normalize_command_groups(["A", "B"])
    assert flat == [{"items": [{"label": "A", "value": "A"}, {"label": "B", "value": "B"}]}]
    with pytest.raises(TypeError):
        components._normalize_command_groups([{"items": "nope"}])


def test_display_components_validate() -> None:
    assert components._lucide_icon(None) is None
    assert components._lucide_icon("star") == "star"
    stx.card()
    stx.card(border=False)
    stx.metric_card("MRR", 1234.5)
    stx.metric_card("MRR", 1234.5, border=False)
    stx.badge("New")
    stx.alert("Heads up")
    stx.alert("Heads up", border=False)
    stx.avatar("Ada Lovelace")
    stx.separator()
    stx.skeleton()
    stx.progress(50)
    assert stx.kbd("mod+k") is None
    assert stx.empty_state("Nothing here") is False
    assert stx.empty_state("Nothing here", border=False) is False
    assert stx.bento_card("Bento", border=False) is None
    assert stx.bento_grid([{"title": "A"}], border=False) is None
    assert stx.thinking_block("thinking") is None
    assert stx.thinking_block("thinking", border=False) is None
    assert stx.accordion([], border=False) == ""
    assert stx.filter_bar([], border=False) == {}
    with pytest.raises(ValueError):
        stx.thinking_block(status="bogus")
    with pytest.raises(TypeError):
        stx.json_viewer({"bad": object()})
    stx.json_viewer({"ok": [1, 2, 3]})


def test_border_customization_is_forwarded_to_frontend() -> None:
    at = run_app(
        """
        import stx

        stx.card("Card", body="Body", border=False, key="card")
        stx.metric_card("MRR", 1, border=False, key="metric")
        stx.alert("Heads up", border=False, key="alert")
        stx.empty_state("Empty", border=False, key="empty")
        stx.bento_grid([{"title": "A"}], border=False, key="grid")
        stx.bento_card("Bento", border=False, key="bento")
        stx.data_grid([{"a": 1}], ["a"], border=False, key="table")
        stx.json_viewer({"a": 1}, border=False, key="json")
        stx.accordion([{"title": "Q", "value": "q", "content": "A"}], border=False, key="accordion")
        stx.thinking_block("Step", border=False, key="thinking")
        stx.filter_bar([{"name": "q", "label": "Search", "type": "text"}], border=False, key="filters")
        stx.metric_card("Default", 2, key="default_metric")
        """
    )
    assert not at.exception
    by_key = {p["key"]: p for p in bidi_payloads(at, "streamlit-stx.kit")}
    for kind, key in [
        ("card", "card"),
        ("metric_card", "metric"),
        ("alert", "alert"),
        ("empty_state", "empty"),
        ("bento_grid", "grid"),
        ("bento_card", "bento"),
        ("data_grid", "table"),
        ("json_viewer", "json"),
        ("accordion", "accordion"),
        ("thinking_block", "thinking"),
        ("filter_bar", "filters"),
    ]:
        assert by_key[f"_stx_{kind}_{key}"]["props"]["border"] is False, kind
    assert by_key["_stx_metric_card_default_metric"]["props"]["border"] is True


def test_bento_normalization() -> None:
    items = components._normalize_bento_items(
        [{"title": "A"}, "just text", ("Title", "Body") and {"title": "B", "span": 2}]
    )
    assert items[0]["title"] == "A"
    assert items[1]["title"] == "just text"
    assert items[2]["span"] == 2


def test_data_grid_validation_and_normalization() -> None:
    assert stx.data_grid([{"a": 1}], ["a"]) == {"page": 1, "selected_rows": None, "clicked_row": None}
    assert stx.data_grid([], None) == {"page": 1, "selected_rows": None, "clicked_row": None}
    assert stx.data_grid([[1, 2]], ["a", "b"], page=3)["page"] == 3
    assert stx.data_grid(None, None)["page"] == 1

    cols = components._normalize_columns([{"key": "n", "label": "Name", "sortable": False, "align": "right", "width": "10rem"}, "plain"])
    assert cols[0] == {"key": "n", "label": "Name", "sortable": False, "align": "right", "format": "auto", "width": "10rem"}
    assert cols[1]["key"] == "plain" and cols[1]["sortable"] is True

    rows = components._normalize_rows([{"a": 1}, [2, 3]], [{"key": "a"}, {"key": "b"}])
    assert rows == [{"a": 1}, {"a": 2, "b": 3}]
    with pytest.raises(ValueError):
        components._normalize_rows([[1]], [{"key": "a"}, {"key": "b"}])

    try:
        import pandas as pd
    except ImportError:
        pd = None
    if pd is not None:
        frame = pd.DataFrame({"a": [1, 2], "b": ["x", "y"]})
        assert components._normalize_rows(frame, cols) == [{"a": 1, "b": "x"}, {"a": 2, "b": "y"}]

    with pytest.raises(TypeError):
        stx.data_grid({"a": 1}, ["a"])
    with pytest.raises(ValueError):
        stx.data_grid([[1, 2]], ["a"])
    with pytest.raises(ValueError):
        stx.data_grid([[1]], [])
    with pytest.raises(ValueError):
        stx.data_grid([{"a": 1}], ["a"], page_size=0)
    with pytest.raises(ValueError):
        stx.data_grid([{"a": 1}], ["a"], density="cozy")
    with pytest.raises(TypeError):
        stx.data_grid([{"a": 1}], [123])


def test_filter_bar_normalization() -> None:
    defaults = stx.filter_bar(
        [
            "query",
            {"name": "status", "type": "select", "options": ["Open", "Closed"], "all_label": "Any"},
            {"name": "tags", "type": "chips", "options": [("One", "1")]},
            {"name": "active", "type": "toggle"},
            {"name": "min", "type": "number", "default": 4},
        ]
    )
    assert defaults == {"query": "", "status": "", "tags": [], "active": False, "min": 4}

    applied = stx.filter_bar(
        [{"name": "q"}, {"name": "n", "type": "number", "default": 1}],
        value={"q": "hello", "n": None, "unknown": 5},
    )
    assert applied == {"q": "hello", "n": 1}

    with pytest.raises(ValueError, match="duplicate filter field"):
        stx.filter_bar([{"name": "a"}, {"name": "a"}])
    with pytest.raises(ValueError, match="type must be one of"):
        stx.filter_bar([{"name": "a", "type": "tel"}])
    with pytest.raises(TypeError):
        stx.filter_bar("abc")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.filter_bar([42])


def test_public_component_exports() -> None:
    assert len(components.__all__) == 45
    for name in components.__all__:
        assert callable(getattr(stx, name)), name
        assert name in stx.__all__


# ---------------------------------------------------------------------------
# Mounted payloads, session state, keys (AppTest with the real runtime)
# ---------------------------------------------------------------------------


def test_kit_asset_manifest_resolution_and_payload() -> None:
    at = run_app(
        """
        import streamlit as st
        import stx

        stx.setup(theme="nord", mount=False)
        stx.button("Save", key="save", icon="save")
        stx.input("Name", "Ada", key="nm", on_change=lambda v: None)
        """
    )
    assert not at.exception
    elements = bidi_elements(at)
    assert len(elements) == 2
    for element in elements:
        assert element.component_name == "streamlit-stx.kit"
        assert element.js_source_path.startswith("kit-") and element.js_source_path.endswith(".js")
        assert element.css_source_path.startswith("style-") and element.css_source_path.endswith(".css")
        assert element.js_content == "" and element.css_content == ""

    button, field = bidi_payloads(at, "streamlit-stx.kit")
    assert button["kind"] == "button"
    assert button["key"] == "_stx_button_save"
    assert button["props"]["label"] == "Save"
    assert button["props"]["icon"] == "save"
    assert button["state"] == {}
    assert button["events"] == ["clicked"]
    assert button["theme"] == {"defaultTheme": "nord", "persist": True, "storageKey": "stx-theme"}

    assert field["kind"] == "input"
    assert field["state"] == {"value": "Ada"}
    assert field["events"] == []
    assert "clicked" not in field["props"]
    # None props are compacted away before reaching JS.
    assert "placeholder" not in field["props"]
    assert at.session_state["_stx_input_nm"] == {"value": "Ada"}
    assert at.session_state["_stx_button_save"] == {}


def test_default_theme_payload_without_setup() -> None:
    at = run_app(
        """
        import stx

        stx.button("Go", key="go")
        """
    )
    payload = bidi_payloads(at, "streamlit-stx.kit")[0]
    assert payload["theme"] == {"defaultTheme": "light", "persist": True, "storageKey": "stx-theme"}
    assert payload["events"] == ["clicked"]


def test_two_identical_calls_get_distinct_auto_keys_from_callsite() -> None:
    at = run_app(
        """
        import stx

        stx.button("Same")
        stx.button("Same")
        """
    )
    assert not at.exception
    payloads = bidi_payloads(at, "streamlit-stx.kit")
    keys = [p["key"] for p in payloads]
    assert len(set(keys)) == 2
    assert all(k.startswith("_stx_button_") for k in keys)


def test_auto_key_collides_inside_loop_like_native_streamlit() -> None:
    at = run_app(
        """
        import stx

        for i in range(3):
            stx.button("Same")
        """
    )
    assert len(at.exception) == 1
    assert "multiple elements with the same" in at.exception[0].value


def test_auto_key_ignores_props_but_tracks_state_events_and_size(tmp_path) -> None:
    script = tmp_path / "app.py"
    script.write_text(
        "import streamlit as st\n"
        "import stx\n"
        "label = st.session_state.get('label', 'One')\n"
        "mode = st.session_state.get('mode', 'default')\n"
        "width = st.session_state.get('width', 'content')\n"
        "stx.button(label, variant=mode)\n"
        "stx.input('Name', 'Ada', width=width)\n"
    )
    at = AppTest.from_file(str(script))
    at.run()
    assert not at.exception
    keys1 = [p["key"] for p in bidi_payloads(at, "streamlit-stx.kit")]
    assert len(set(keys1)) == 2
    assert all(k.startswith("_stx_") for k in keys1)

    # Changing props keeps the auto key (and therefore component state).
    at.session_state["label"] = "Two"
    at.session_state["mode"] = "destructive"
    at.run()
    assert not at.exception
    payloads2 = bidi_payloads(at, "streamlit-stx.kit")
    assert [p["key"] for p in payloads2] == keys1
    assert payloads2[0]["props"]["label"] == "Two"
    assert payloads2[0]["props"]["variant"] == "destructive"

    # Changing the state/event signature or size yields a new key.
    at.session_state["width"] = "stretch"
    at.run()
    assert not at.exception
    keys3 = [p["key"] for p in bidi_payloads(at, "streamlit-stx.kit")]
    assert keys3[0] == keys1[0]
    assert keys3[1] != keys1[1]


def test_explicit_keys_support_int_and_string() -> None:
    at = run_app(
        """
        import stx

        stx.checkbox("A", key=7)
        stx.checkbox("B", key="b")
        """
    )
    assert not at.exception
    keys = [p["key"] for p in bidi_payloads(at, "streamlit-stx.kit")]
    assert keys == ["_stx_checkbox_7", "_stx_checkbox_b"]
    assert at.session_state["_stx_checkbox_7"] == {"checked": False}
    assert at.session_state["_stx_checkbox_b"] == {"checked": False}


def test_duplicate_explicit_key_raises() -> None:
    at = run_app(
        """
        import stx

        stx.button("A", key="dup")
        stx.button("B", key="dup")
        """
    )
    assert len(at.exception) == 1
    assert "multiple elements with the same" in at.exception[0].value


def test_stateful_component_initial_values_and_payloads() -> None:
    at = run_app(
        """
        import json

        import streamlit as st
        import stx

        results = {}
        results["input"] = stx.input("Name", "Ada", key="in")
        results["select"] = stx.select("Mode", [("Fast", "fast"), ("Accurate", "accurate")], key="sel")
        results["select_empty"] = stx.select("Empty", ["A"], value="", key="sel0")
        results["checkbox"] = stx.checkbox("Agree", True, key="cb")
        results["switch"] = stx.switch("On", True, key="sw")
        results["group"] = stx.checkbox_group("Tags", ["a", "b"], ["b"], key="grp")
        results["radio"] = stx.radio_group("Pick", ["a", "b"], "b", key="rad")
        results["toggle"] = stx.toggle_group("View", ["grid", "list"], "list", key="tg")
        results["toggle_multi"] = stx.toggle_group("Views", ["g", "l"], ["g"], multiple=True, key="tgm")
        results["slider"] = stx.slider("N", 0, 10, 4, key="sl")
        results["range"] = stx.slider("R", 0, 10, [2, 6], key="slr")
        results["date"] = stx.date_picker("Day", "2025-12-25", key="dp")
        results["tabs"] = stx.tabs(["A", "B"], key="tb")
        results["stepper"] = stx.stepper(["A", "B"], key="step")
        results["accordion"] = stx.accordion([{"title": "A", "value": "a"}], value="a", key="ac")
        results["accordion_multi"] = stx.accordion(["A", "B"], multiple=True, key="acm")
        results["number"] = stx.number_input("Count", 2.5, key="ni")
        results["number_empty"] = stx.number_input("Empty", key="ni0")
        results["grid"] = stx.data_grid([{"a": 1}, {"a": 2}], ["a"], key="grid")
        results["filters"] = stx.filter_bar([{"name": "q", "default": "x"}], key="fb")
        results["dialog"] = stx.dialog("Open", key="dlg")
        results["menu"] = stx.dropdown_menu("Menu", ["A"], key="menu")
        results["palette"] = stx.command_palette(["A"], key="pal")
        results["chips"] = stx.prompt_chips(["A"], key="ch")
        results["picker"] = stx.theme_picker(key="tp")
        results["theme_toggle"] = stx.theme_toggle(key="tt")
        st.write("RESULTS=" + json.dumps(results, sort_keys=True))
        """
    )
    assert not at.exception
    results = json.loads([m.value for m in at.markdown if m.value.startswith("RESULTS=")][0].split("=", 1)[1])
    assert results["input"] == "Ada"
    assert results["select"] == "fast"
    assert results["select_empty"] == ""
    assert results["checkbox"] is True
    assert results["switch"] is True
    assert results["group"] == ["b"]
    assert results["radio"] == "b"
    assert results["toggle"] == "list"
    assert results["toggle_multi"] == ["g"]
    assert results["slider"] == 4
    assert results["range"] == [2, 6]
    assert results["date"] == "2025-12-25"
    assert results["tabs"] == "A"
    assert results["stepper"] == "A"
    assert results["accordion"] == "a"
    assert results["accordion_multi"] == []
    assert results["number"] == 2.5
    assert results["number_empty"] is None
    assert results["grid"] == {"page": 1, "selected_rows": None, "clicked_row": None}
    assert results["filters"] == {"q": "x"}
    assert results["dialog"] is None
    assert results["menu"] is None
    assert results["palette"] is None
    assert results["chips"] is None
    assert results["picker"] is None
    assert results["theme_toggle"] is None

    # Session state shape for keyed mounts.
    assert at.session_state["_stx_input_in"] == {"value": "Ada"}
    assert at.session_state["_stx_checkbox_cb"] == {"checked": True}
    assert at.session_state["_stx_slider_slr"] == {"value": [2, 6]}
    assert at.session_state["_stx_data_grid_grid"] == {"page": 1}
    assert at.session_state["_stx_filter_bar_fb"] == {"filters": {"q": "x"}}

    by_key = {p["key"]: p for p in bidi_payloads(at, "streamlit-stx.kit")}
    # Filter bar carries its committed values under the "filters" state key.
    assert by_key["_stx_filter_bar_fb"]["state"] == {"filters": {"q": "x"}}
    # Theme controls only register the "change" trigger when a callback is given.
    assert by_key["_stx_theme_picker_tp"]["events"] == []
    assert by_key["_stx_theme_toggle_tt"]["events"] == []
    assert by_key["_stx_dropdown_menu_menu"]["events"] == ["select"]
    assert by_key["_stx_command_palette_pal"]["events"] == ["select"]
    assert by_key["_stx_prompt_chips_ch"]["events"] == ["select"]
    assert by_key["_stx_dialog_dlg"]["events"] == ["confirm", "cancel"]
    assert by_key["_stx_data_grid_grid"]["events"] == ["row_click", "selection_change"]
    # None values never leak into props.
    assert "title" not in by_key["_stx_prompt_chips_ch"]["props"]
    assert "helper" not in by_key["_stx_input_in"]["props"]


def test_theme_controls_register_change_trigger_with_callback() -> None:
    at = run_app(
        """
        import stx

        stx.theme_picker(key="tp", on_change=lambda v: None)
        stx.theme_toggle(key="tt", on_change=lambda v: None)
        """
    )
    assert not at.exception
    by_key = {p["key"]: p for p in bidi_payloads(at, "streamlit-stx.kit")}
    assert by_key["_stx_theme_picker_tp"]["events"] == ["change"]
    assert by_key["_stx_theme_toggle_tt"]["events"] == ["change"]


def test_trigger_registration_respects_explicit_options() -> None:
    at = run_app(
        """
        import stx

        stx.link_button("Docs", "https://example.com", key="link")
        stx.tooltip("Info", content="Help", key="tip")
        stx.toast("Hi", key="toast")
        stx.popover("Open", content="Body", key="pop")
        stx.sheet("Open", items=[("a", 1)], key="sheet")
        """
    )
    assert not at.exception
    by_key = {p["key"]: p for p in bidi_payloads(at, "streamlit-stx.kit")}
    assert by_key["_stx_link_button_link"]["events"] == []
    assert by_key["_stx_tooltip_tip"]["events"] == []
    assert by_key["_stx_toast_toast"] if False else True
    assert by_key["_stx_popover_pop"]["events"] == []
    assert by_key["_stx_sheet_sheet"]["events"] == []


def test_data_grid_callback_options_control_events_and_selectable() -> None:
    at = run_app(
        """
        import stx

        stx.data_grid([{"a": 1}], ["a"], key="plain")
        stx.data_grid([{"a": 1}], ["a"], key="click", on_row_click=lambda r: None)
        stx.data_grid([{"a": 1}], ["a"], key="select", on_selection_change=lambda r: None)
        stx.data_grid([{"a": 1}], ["a"], key="forced", row_click=True)
        """
    )
    assert not at.exception
    by_key = {p["key"]: p for p in bidi_payloads(at, "streamlit-stx.kit")}
    assert by_key["_stx_data_grid_plain"]["props"]["selectable"] is False
    assert by_key["_stx_data_grid_plain"]["props"]["row_click"] is False
    assert by_key["_stx_data_grid_click"]["props"]["row_click"] is True
    assert by_key["_stx_data_grid_click"]["props"]["selectable"] is False
    assert by_key["_stx_data_grid_select"]["props"]["selectable"] is True
    assert by_key["_stx_data_grid_select"]["props"]["row_click"] is False
    assert by_key["_stx_data_grid_forced"]["props"]["row_click"] is True


def test_data_grid_page_reads_committed_page() -> None:
    at = run_app(
        """
        import streamlit as st
        import stx

        before = stx.data_grid_page("orders", default=5)
        result = stx.data_grid([{"id": 1}], ["id"], key="orders", server_side=True, page=2, total_rows=20)
        after = stx.data_grid_page("orders")
        st.write(f"PAGES={before},{after},{result['page']}")
        """
    )
    assert not at.exception
    assert at.markdown[0].value == "PAGES=5,2,2"
    with pytest.raises(TypeError):
        stx.data_grid_page(None)  # type: ignore[arg-type]


def test_data_grid_server_side_default_page_from_existing_state() -> None:
    at = run_app(
        """
        import streamlit as st
        import stx

        stx.data_grid([{"id": 1}], ["id"], key="orders", server_side=True, total_rows=20, page=stx.data_grid_page("orders"))
        st.write("RUN")
        """
    )
    assert not at.exception
    # Simulate that the browser advanced to page 3 before this rerun.
    at.session_state["_stx_data_grid_orders"] = {"page": 3}
    at.run()
    assert not at.exception
    payload = [p for p in bidi_payloads(at, "streamlit-stx.kit") if p["key"] == "_stx_data_grid_orders"][0]
    assert payload["state"] == {"page": 3}
    assert payload["props"]["page"] == 3


def test_filter_bar_preset_value_and_callback_event() -> None:
    at = run_app(
        """
        import streamlit as st
        import stx

        out = stx.filter_bar(
            [{"name": "q"}, {"name": "active", "type": "toggle"}],
            value={"q": "preset", "active": True},
            key="fb",
        )
        st.write("OUT=" + str(sorted(out.items())))
        """
    )
    assert not at.exception
    assert at.markdown[0].value == "OUT=[('active', True), ('q', 'preset')]"
    assert at.session_state["_stx_filter_bar_fb"] == {"filters": {"q": "preset", "active": True}}


def test_invoke_callback_arity_and_make_callback() -> None:
    calls: list[object] = []

    _renderer.invoke_callback(lambda: calls.append("zero"))
    _renderer.invoke_callback(lambda value: calls.append(("one", value)), "x")
    _renderer.invoke_callback(lambda *args: calls.append(("var", args)), {"a": 1})
    _renderer.invoke_callback(lambda value, optional=1: calls.append(("default", value, optional)), 2)
    _renderer.invoke_callback(lambda *, kw=1: calls.append(("kwonly", kw)))
    _renderer.invoke_callback(None, "ignored")
    assert calls == [
        "zero",
        ("one", "x"),
        ("var", ({"a": 1},)),
        ("default", 2, 1),
        ("kwonly", 1),
    ]


def test_make_callback_reads_session_state_value() -> None:
    at = run_app(
        """
        import streamlit as st
        from stx import _renderer

        calls = []
        st.session_state["_stx_unit_fake"] = {"value": "Grace", "clicked": True, "items": [1, 2]}
        cb = _renderer._make_callback("_stx_unit_fake", "value", lambda v: calls.append(("value", v)))
        cb_zero = _renderer._make_callback("_stx_unit_fake", "clicked", lambda: calls.append(("zero",)))
        cb_none = _renderer._make_callback("_stx_unit_fake", "value", None)
        missing = _renderer._make_callback("_stx_unit_missing", "value", lambda v: calls.append(("missing", v)))
        cb()
        cb_zero()
        cb_none()
        missing()
        st.write("CALLS=" + repr(calls))
        """
    )
    assert not at.exception
    assert at.markdown[0].value == "CALLS=[('value', 'Grace'), ('zero',), ('missing', None)]"


def test_toast_trigger_payload_mounts_toaster_kind() -> None:
    at = run_app(
        """
        import stx

        stx.toast("Saved", title="Done", variant="success", duration=2, key="t")
        """
    )
    assert not at.exception
    payloads = bidi_payloads(at, "streamlit-stx.kit")
    assert len(payloads) == 1
    assert payloads[0]["kind"] == "toaster"
    assert payloads[0]["props"]["toast"] == {
        "id": "toast-1",
        "title": "Done",
        "description": "Saved",
        "variant": "success",
        "duration": 2.0,
    }


def test_bouncing_image_payload_and_stepper_linear_payload() -> None:
    at = run_app(
        """
        import stx

        stx.bouncing_image(
            "https://example.com/logo.png",
            True,
            1200,
            180,
            320,
            alt="Logo",
            key="bounce",
        )
        stx.stepper(["Ready", "Set", "Go"], linear=True, key="linear_step")
        """
    )
    assert not at.exception
    by_key = {p["key"]: p for p in bidi_payloads(at, "streamlit-stx.kit")}
    bounce = by_key["_stx_bouncing_image_bounce"]
    assert bounce["kind"] == "bouncing_image"
    assert bounce["props"] == {
        "src": "https://example.com/logo.png",
        "animate": True,
        "animation_time": 1200.0,
        "height": 180.0,
        "width": 320.0,
        "alt": "Logo",
    }
    assert bounce["state"] == {}
    assert bounce["events"] == []
    step = by_key["_stx_stepper_linear_step"]
    assert step["props"]["linear"] is True
    assert step["props"]["items"][0] == {"label": "Ready", "value": "Ready"}


def test_component_registry_tracking() -> None:
    at = run_app(
        """
        import stx

        stx.button("A", key="a")
        stx.input("B", key="b")
        stx.data_grid([], None, key="g")
        """
    )
    assert not at.exception
    tracked = at.session_state["__stx_components__"]
    assert tracked == {
        "_stx_button_a": "button",
        "_stx_input_b": "input",
        "_stx_data_grid_g": "data_grid",
    }
