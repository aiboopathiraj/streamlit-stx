"""Compatibility helpers matching extra-streamlit-components."""

from __future__ import annotations

import datetime as dt
import textwrap

import pytest
from conftest import bidi_payloads
from streamlit.testing.v1 import AppTest

import stx
from stx import components, extras


def run_app(source: str) -> AppTest:
    at = AppTest.from_string(textwrap.dedent(source).strip() + "\n")
    at.run()
    return at


def test_extras_public_exports() -> None:
    for name in ("Router", "CookieManager", "TabBarItemData", "tab_bar", "stepper_bar"):
        assert name in stx.__all__
        assert getattr(stx, name) is getattr(extras, name)
    for name in components.__all__:
        assert name in stx.__all__
    assert "bouncing_image" in components.__all__


# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------


def test_router_bare_mode_and_validation() -> None:
    with pytest.raises(TypeError):
        stx.Router([("home", lambda: None)])  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        stx.Router({})
    with pytest.raises(TypeError):
        stx.Router({"/": "not callable"})  # type: ignore[dict-item]
    with pytest.raises(ValueError):
        stx.Router({"/a": lambda: None, "a/": lambda: None})
    with pytest.raises(ValueError):
        stx.Router({"/": lambda: None}, default="/missing")
    with pytest.raises(ValueError):
        stx.Router({"/": lambda: None}, query_param="")
    with pytest.raises(TypeError):
        stx.Router({"/": lambda: None}, unknown=1)
    with pytest.raises(TypeError):
        extras._normalize_route(None)

    router = stx.Router({"/": lambda: None, "about/": lambda: None})
    assert set(router.routes) == {"/", "/about"}
    assert router.default_route == "/"
    assert router.get_url_route() is None
    assert router.get_nav_query_param() is None


def test_router_show_route_view_and_navigation() -> None:
    at = run_app(
        """
        import streamlit as st
        import stx

        def home():
            st.write("VIEW=HOME")

        def about():
            st.write("VIEW=ABOUT")

        router = stx.Router({"/": home, "/about": about})
        router.show_route_view()
        st.write("ROUTE=" + str(router.get_url_route()))
        if st.button("Go about", key="go_about"):
            router.route("about")
        """
    )
    assert not at.exception
    assert [m.value for m in at.markdown] == ["VIEW=HOME", "ROUTE=/"]
    assert dict(at.query_params) == {"nav": "/"}
    assert at.session_state["stx_router_route"] == "/"

    # Navigating from a callback/button updates query params, session state and reruns.
    at.button(key="go_about").click().run()
    assert not at.exception
    assert [m.value for m in at.markdown] == ["VIEW=ABOUT", "ROUTE=/about"]
    assert dict(at.query_params) == {"nav": "/about"}
    assert at.session_state["stx_router_route"] == "/about"


def test_router_query_param_wins_and_unknown_falls_back() -> None:
    at = AppTest.from_string(
        textwrap.dedent(
            """
            import streamlit as st
            import stx

            router = stx.Router(
                {"/": lambda: st.write("VIEW=HOME"), "/about": lambda: st.write("VIEW=ABOUT")},
            )
            router.show_route_view()
            """
        )
    )
    at.query_params["nav"] = "/about"
    at.run()
    assert not at.exception
    assert [m.value for m in at.markdown] == ["VIEW=ABOUT"]

    unknown = AppTest.from_string(
        textwrap.dedent(
            """
            import streamlit as st
            import stx

            router = stx.Router({"/": lambda: st.write("VIEW=HOME")})
            router.show_route_view()
            """
        )
    )
    unknown.query_params["nav"] = "/missing"
    unknown.run()
    assert not unknown.exception
    assert [m.value for m in unknown.markdown] == ["VIEW=HOME"]


def test_router_custom_default_query_and_key_warning() -> None:
    at = run_app(
        """
        import streamlit as st
        import stx

        router = stx.Router(
            {"/landing": lambda: st.write("VIEW=LANDING"), "/next": lambda: st.write("VIEW=NEXT")},
            default="/landing",
            query_param="page",
            key="ignored",
        )
        router.show_route_view()
        st.write("PARAM=" + str(router.get_nav_query_param()))
        """
    )
    assert not at.exception
    assert [m.value for m in at.markdown] == ["VIEW=LANDING", "PARAM=/landing"]
    assert dict(at.query_params) == {"page": "/landing"}
    assert len(at.warning) == 1
    assert "No need for a key" in at.warning[0].value


# ---------------------------------------------------------------------------
# CookieManager
# ---------------------------------------------------------------------------


def test_cookie_manager_bare_mode_and_validation() -> None:
    cm = stx.CookieManager()
    assert cm.cookies == {}
    assert cm.get("missing") is None
    with pytest.raises(TypeError):
        cm.get(123)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        cm.set(123, "v")  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        cm.set("bad name", "v")
    with pytest.raises(TypeError):
        cm.set("name", object())  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        cm.set("name", "v", path="relative")
    with pytest.raises(ValueError):
        cm.set("name", "v", same_site="sometimes")
    with pytest.raises(TypeError):
        cm.set("name", "v", max_age=True)
    with pytest.raises(ValueError):
        cm.set("name", "v", max_age=-1)
    with pytest.raises(TypeError):
        cm.set("name", "v", secure="yes")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        cm.set("name", "v", expires_at=123)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        cm.batch_set([("a", 1)])  # type: ignore[arg-type]

    cm.set("", "v")
    cm.set(None, "v")  # type: ignore[arg-type]
    cm.delete("")
    cm.delete(None)  # type: ignore[arg-type]
    assert cm.cookies == {}
    cm.set("a", 1)
    cm.set("b", "two", expires_at=dt.date(2030, 1, 2), max_age=60, domain="example.com", secure=True, same_site="lax")
    cm.batch_set({"c": True}, path="/app", same_site=False)
    assert cm.get("a") == 1
    assert cm.cookies == {"a": 1, "b": "two", "c": True}
    cm.delete("a")
    assert cm.get("a") is None
    assert cm.delete("missing_cookie") is None
    assert cm.get_all() == {"b": "two", "c": True}


def test_cookie_manager_payloads_and_options() -> None:
    at = run_app(
        """
        import datetime as dt
        import streamlit as st
        import stx

        cm = stx.CookieManager(key="cookies")
        cm.set(
            "session",
            "abc",
            key="set_session",
            expires_at=dt.datetime(2030, 1, 2, 3, 4, 5),
            max_age=120,
            domain="example.com",
            secure=True,
            same_site="lax",
        )
        cm.batch_set({"one": 1, "two": False})
        cm.delete("old", key="del_old")
        st.write("ALL=" + str(sorted(cm.get_all().items())))
        """
    )
    assert not at.exception
    payloads = bidi_payloads(at, "streamlit-stx.kit")
    assert all(p["kind"] == "cookie_manager" for p in payloads)
    by_key = {p["key"]: p for p in payloads}
    init = by_key["_stx_cookie_manager_cookies"]
    assert init["props"] == {"method": "getAll"}
    assert init["state"] == {"cookies": {}}

    set_payload = by_key["_stx_cookie_manager_set_session"]
    assert set_payload["props"]["method"] == "set"
    assert set_payload["props"]["cookie"] == "session"
    assert set_payload["props"]["value"] == "abc"
    assert set_payload["props"]["options"] == {
        "path": "/",
        "expires": "2030-01-02T03:04:05",
        "max_age": 120,
        "domain": "example.com",
        "secure": True,
        "same_site": "lax",
    }
    assert by_key["_stx_cookie_manager_set_0"]["props"]["cookie"] == "one"
    assert by_key["_stx_cookie_manager_set_1"]["props"]["value"] is False
    assert by_key["_stx_cookie_manager_del_old"]["props"]["method"] == "delete"
    assert by_key["_stx_cookie_manager_get_all"]["props"] == {"method": "getAll"}
    assert at.markdown[0].value == "ALL=[('one', 1), ('session', 'abc'), ('two', False)]"


# ---------------------------------------------------------------------------
# TabBar compatibility
# ---------------------------------------------------------------------------


def test_tab_bar_item_data_and_wrapper() -> None:
    item = stx.TabBarItemData(id=1, title="Overview", description="Key numbers")
    assert item.to_dict() == {"id": 1, "title": "Overview", "description": "Key numbers"}
    assert item == stx.TabBarItemData(id=1, title="Overview", description="Key numbers")
    assert hash(item) == hash(stx.TabBarItemData(id=1, title="Overview", description="Key numbers"))
    assert sorted(
        [stx.TabBarItemData(id=2, title="B", description=""), stx.TabBarItemData(id=1, title="A", description="")]
    )[0].id == 1

    data = [
        stx.TabBarItemData(id=1, title="Overview", description="Key numbers"),
        stx.TabBarItemData(id=2, title="Details", description="Full table"),
    ]
    assert stx.tab_bar(data) == "1"
    assert stx.tab_bar(data, default=2) == "2"
    assert stx.tab_bar(data, default=2, return_type=int) == 2
    assert stx.tab_bar(data, default=2, return_type=float) == 2.0
    assert stx.tab_bar(data, return_type=int) == 1
    assert stx.tab_bar([{"id": "a", "title": "A"}, {"id": "b", "label": "B"}], default="b") == "b"
    assert stx.tab_bar([]) == ""
    with pytest.raises(TypeError):
        stx.tab_bar("abc")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.tab_bar([object()])
    with pytest.raises(ValueError):
        stx.tab_bar([{"title": "missing id"}])
    assert extras._convert_tab_result("not-a-number", int) == "not-a-number"
    assert extras._convert_tab_result("3.5", float) == 3.5
    assert extras._tab_bar_items([stx.TabBarItemData(id=1, title="A", description="")]) == [
        {"label": "A", "value": "1"}
    ]


def test_tab_bar_payload_matches_tabs() -> None:
    at = run_app(
        """
        import streamlit as st
        import stx

        picked = stx.tab_bar(
            [
                stx.TabBarItemData(id=1, title="Overview", description="Key numbers"),
                stx.TabBarItemData(id=2, title="Details", description="Full table"),
            ],
            default=2,
            return_type=int,
            key="bar",
        )
        calls = []
        stx.tab_bar(
            [stx.TabBarItemData(id=1, title="One", description="")],
            key="bar_cb",
            return_type=int,
            on_change=lambda value: calls.append(value),
        )
        st.write("PICKED=" + str(picked))
        """
    )
    assert not at.exception
    payload = [p for p in bidi_payloads(at, "streamlit-stx.kit") if p["key"] == "_stx_tabs_bar"][0]
    assert payload["kind"] == "tabs"
    assert payload["props"]["items"] == [
        {"label": "Overview", "value": "1", "description": "Key numbers"},
        {"label": "Details", "value": "2", "description": "Full table"},
    ]
    assert payload["state"] == {"value": "2"}
    assert at.markdown[0].value == "PICKED=2"


# ---------------------------------------------------------------------------
# StepperBar compatibility
# ---------------------------------------------------------------------------


def test_stepper_bar_wrapper_and_validation() -> None:
    assert stx.stepper_bar(["Ready", "Get Set", "Go"]) == 0
    assert stx.stepper_bar(["Ready", "Get Set", "Go"], default=2) == 2
    assert stx.stepper_bar([], default=0) == 0
    with pytest.raises(TypeError):
        stx.stepper_bar("steps")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        stx.stepper_bar(["A"], default=True)
    with pytest.raises(TypeError):
        stx.stepper_bar(["A"], default="1")  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        stx.stepper_bar(["A"], default=1)
    with pytest.raises(ValueError):
        stx.stepper_bar([], default=1)


def test_stepper_bar_payload_maps_vertical_and_lock_sequence() -> None:
    at = run_app(
        """
        import streamlit as st
        import stx

        a = stx.stepper_bar(["Ready", "Get Set", "Go"], key="sb")
        b = stx.stepper_bar(["One", "Two"], is_vertical=True, lock_sequence=False, default=1, key="sb2")
        st.write("STEPS=" + str((a, b)))
        """
    )
    assert not at.exception
    by_key = {p["key"]: p for p in bidi_payloads(at, "streamlit-stx.kit") if p["kind"] == "stepper"}
    first = by_key["_stx_stepper_sb"]
    assert first["props"]["linear"] is True
    assert first["props"]["orientation"] == "horizontal"
    assert first["props"]["items"] == [
        {"label": "Ready", "value": "0"},
        {"label": "Get Set", "value": "1"},
        {"label": "Go", "value": "2"},
    ]
    assert first["state"] == {"value": "0"}
    second = by_key["_stx_stepper_sb2"]
    assert second["props"]["linear"] is False
    assert second["props"]["orientation"] == "vertical"
    assert second["state"] == {"value": "1"}
    assert at.markdown[0].value == "STEPS=(0, 1)"
