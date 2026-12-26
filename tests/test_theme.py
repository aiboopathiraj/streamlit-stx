"""Theme registry and native Streamlit theme export tests."""

from __future__ import annotations

import json
import re
import tomllib

import pytest

import stx
from stx import theme


def test_registry_has_66_unique_themes() -> None:
    names = theme.theme_names()
    assert len(names) == 66
    assert len(set(names)) == 66
    assert theme.theme_count() == 66
    assert names[:2] == ["light", "dark"]
    assert theme.DEFAULT_THEME == "light"


def test_registry_sources_and_fields() -> None:
    items = theme.list_themes()
    assert len(items) == 66
    daisy = [t for t in items if t["source"] == "daisyui"]
    curated = [t for t in items if t["source"] == "curated"]
    assert len(daisy) == 35
    assert len(curated) == 31
    assert {t["mode"] for t in items} == {"light", "dark"}
    for record in items:
        full = theme.get_theme(record["name"])
        assert full["name"] == record["name"]
        assert isinstance(full["label"], str) and full["label"]
        assert full["category"]
        assert full["tokens"] and isinstance(full["tokens"], dict)
        assert full["daisy"] and isinstance(full["daisy"], dict)
        # Themes must expose the core CSS variables the kit consumes.
        for token in ("color-primary", "color-base-100", "color-base-content"):
            assert token in full["daisy"], (record["name"], token)


def test_list_themes_filters() -> None:
    dark = theme.list_themes(mode="dark")
    assert dark and all(t["mode"] == "dark" for t in dark)
    light = theme.list_themes(mode="light")
    assert light and all(t["mode"] == "light" for t in light)
    assert len(dark) + len(light) == 66

    curated = theme.list_themes(source="curated")
    assert len(curated) == 31
    assert all(t["source"] == "curated" for t in curated)

    found = theme.list_themes(search="NORD")
    assert [t["name"] for t in found] == ["nord", "nordic"]

    combined = theme.list_themes(source="daisyui", mode="dark", search="dracula")
    assert any(t["name"] == "dracula" for t in combined)
    assert all(t["source"] == "daisyui" and t["mode"] == "dark" for t in combined)

    with pytest.raises(ValueError):
        theme.list_themes(source="bogus")
    with pytest.raises(ValueError):
        theme.list_themes(mode="sepia")


def test_list_themes_returns_copies() -> None:
    first = theme.list_themes(search="nord")[0]
    first["label"] = "mutated"
    first["preview"]["primary"] = "#000000"
    again = theme.list_themes(search="nord")[0]
    assert again["label"] != "mutated"
    assert again["preview"]["primary"] != "#000000"


def test_get_theme_is_case_insensitive_and_returns_copy() -> None:
    record = theme.get_theme("  NORD ")
    assert record["name"] == "nord"
    record["tokens"]["background"] = "#123456"
    assert theme.get_theme("nord")["tokens"]["background"] != "#123456"


def test_get_theme_unknown_has_suggestion() -> None:
    with pytest.raises(KeyError) as excinfo:
        theme.get_theme("nrd")
    message = str(excinfo.value)
    assert "Unknown theme" in message
    assert "nord" in message
    with pytest.raises(KeyError):
        theme.get_theme("definitely-not-a-theme")


def test_get_theme_rejects_non_string() -> None:
    with pytest.raises(TypeError):
        theme.get_theme(123)  # type: ignore[arg-type]


def test_is_theme() -> None:
    assert theme.is_theme("light")
    assert theme.is_theme("Dracula")
    assert not theme.is_theme("nope")
    assert not theme.is_theme(None)


def test_to_hex_conversions() -> None:
    assert theme.to_hex("#ABC") == "#aabbcc"
    assert theme.to_hex("#A1B2C3") == "#a1b2c3"
    assert theme.to_hex("oklch(100% 0 0)") == "#ffffff"
    assert theme.to_hex("oklch(0% 0 0)") == "#000000"
    # Mid-lightness achromatic value stays grey and is valid hex.
    mid = theme.to_hex("oklch(50% 0 0)")
    assert re.fullmatch(r"#[0-9a-f]{6}", mid)
    assert theme.to_hex("var(--x)") == "var(--x)"


def test_mix_hex() -> None:
    assert theme.mix_hex("#000000", "#ffffff", 0.5) == "#808080"
    assert theme.mix_hex("#ff0000", "#0000ff", 1.0) == "#ff0000"
    assert theme.mix_hex("#ff0000", "#0000ff", 0.0) == "#0000ff"


hex_color = re.compile(r"^#[0-9a-f]{6}$")

ALLOWED_OPTION_KEYS = {
    "base",
    "primaryColor",
    "backgroundColor",
    "secondaryBackgroundColor",
    "textColor",
    "font",
    "headingFont",
    "baseRadius",
    "buttonRadius",
    "borderColor",
    "linkColor",
    "codeBackgroundColor",
    "redColor",
    "orangeColor",
    "yellowColor",
    "greenColor",
    "blueColor",
    "violetColor",
    "grayColor",
}


@pytest.mark.parametrize("name", theme.theme_names())
def test_streamlit_theme_options_valid_for_every_theme(name: str) -> None:
    options = theme.streamlit_theme_options(name)
    assert set(options) <= ALLOWED_OPTION_KEYS
    assert options["base"] in {"light", "dark"}
    for key in (
        "primaryColor",
        "backgroundColor",
        "secondaryBackgroundColor",
        "textColor",
        "borderColor",
        "linkColor",
        "codeBackgroundColor",
        "redColor",
        "orangeColor",
        "yellowColor",
        "greenColor",
        "blueColor",
        "violetColor",
        "grayColor",
    ):
        assert hex_color.match(options[key]), (name, key, options[key])
    assert options["font"]
    assert options["headingFont"]
    assert re.fullmatch(r"\d*\.?\d+(rem|px)", options["baseRadius"])
    assert re.fullmatch(r"\d*\.?\d+(rem|px)", options["buttonRadius"])

    toml_text = theme.streamlit_theme_toml(name)
    parsed = tomllib.loads(toml_text)
    assert parsed["theme"] == options
    assert name in toml_text.splitlines()[0]


def test_streamlit_theme_toml_quotes_safely() -> None:
    text = theme.streamlit_theme_toml("light")
    parsed = tomllib.loads(text)
    assert parsed["theme"]["base"] == "light"
    assert parsed["theme"]["font"].startswith("ui-sans-serif")


def test_write_streamlit_theme(tmp_path) -> None:
    target = tmp_path / ".streamlit" / "config.toml"
    written = theme.write_streamlit_theme("nord", target)
    assert written == target
    assert target.exists()
    assert tomllib.loads(target.read_text())["theme"]["primaryColor"] == "#5e81ac"

    with pytest.raises(FileExistsError):
        theme.write_streamlit_theme("dark", target)
    assert tomllib.loads(target.read_text())["theme"]["primaryColor"] == "#5e81ac"

    theme.write_streamlit_theme("dark", target, force=True)
    data = tomllib.loads(target.read_text())
    assert data["theme"]["base"] == "dark"
    assert data["theme"]["primaryColor"] != "#5e81ac"

    with pytest.raises(KeyError):
        theme.write_streamlit_theme("missing-theme", tmp_path / "x.toml")


def test_themes_json_package_data_is_readable() -> None:
    raw = json.loads((theme._THEMES_FILE).read_text(encoding="utf-8"))
    assert raw["version"] == 1
    assert len(raw["themes"]) == 66


def test_default_theme_config() -> None:
    assert theme.default_theme_config() == {
        "default_theme": "light",
        "persist": True,
        "storage_key": "stx-theme",
    }


def test_public_exports() -> None:
    assert stx.theme_count() == 66
    assert stx.is_theme("nord")
    assert stx.theme_names()[:2] == ["light", "dark"]
    assert stx.get_theme("nord")["name"] == "nord"
    assert stx.list_themes(search="nord")[0]["name"] == "nord"
    assert stx.streamlit_theme_options("nord")["primaryColor"] == "#5e81ac"
    assert "[theme]" in stx.streamlit_theme_toml("nord")
