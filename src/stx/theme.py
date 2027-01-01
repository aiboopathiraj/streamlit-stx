"""Theme registry and Streamlit ``config.toml`` export.

66 themes ship with the package: 35 DaisyUI built-in palettes and 31 curated
PyDataUI palettes. Theme switching inside the kit is client-side (zero reruns);
this module lists themes and exports native Streamlit themes for apps that also
want Streamlit's own chrome (sidebar, headings, widgets) to match.
"""

from __future__ import annotations

import difflib
import json
import math
import re
from collections.abc import Mapping
from functools import lru_cache
from pathlib import Path
from typing import Any, cast

from .types import ThemeMode, ThemeRecord, ThemeSource, ThemeSummary

DEFAULT_THEME = "light"
_THEMES_FILE = Path(__file__).resolve().parent / "themes.json"


@lru_cache(maxsize=1)
def _registry() -> dict[str, Any]:
    data = json.loads(_THEMES_FILE.read_text(encoding="utf-8"))
    themes = data["themes"]
    return {
        "version": data.get("version", 1),
        "themes": themes,
        "by_name": {t["name"]: t for t in themes},
    }


def theme_names() -> list[str]:
    """Return all theme names in display order."""
    return [t["name"] for t in _registry()["themes"]]


def theme_count() -> int:
    return len(_registry()["themes"])


def list_themes(
    *,
    source: ThemeSource | None = None,
    mode: ThemeMode | None = None,
    search: str | None = None,
) -> list[ThemeSummary]:
    """List theme metadata, optionally filtered by source, mode, or text."""
    if source is not None and source not in {"daisyui", "curated"}:
        raise ValueError("source must be 'daisyui', 'curated', or None")
    if mode is not None and mode not in {"light", "dark"}:
        raise ValueError("mode must be 'light', 'dark', or None")
    query = (search or "").strip().lower()
    out: list[ThemeSummary] = []
    for theme in _registry()["themes"]:
        if source is not None and theme["source"] != source:
            continue
        if mode is not None and theme["mode"] != mode:
            continue
        haystack = f"{theme['name']} {theme['label']} {theme['category']} {theme.get('description', '')}".lower()
        if query and query not in haystack:
            continue
        out.append(
            cast(
                ThemeSummary,
                {
                    "name": theme["name"],
                    "label": theme["label"],
                    "category": theme["category"],
                    "source": theme["source"],
                    "mode": theme["mode"],
                    "description": theme.get("description", ""),
                    "preview": dict(theme.get("preview", {})),
                },
            )
        )
    return out


def get_theme(name: str) -> ThemeRecord:
    """Return a full theme definition. Raises ``KeyError`` for unknown names."""
    if not isinstance(name, str):
        raise TypeError(f"theme name must be a string, got {type(name).__name__}")
    by_name = _registry()["by_name"]
    key = name.strip().lower()
    if key in by_name:
        return cast(ThemeRecord, json.loads(json.dumps(by_name[key])))
    close = difflib.get_close_matches(key, list(by_name), n=3, cutoff=0.4)
    hint = f" Did you mean: {', '.join(close)}?" if close else ""
    raise KeyError(f"Unknown theme {name!r}.{hint} Run `stx theme list` to see all themes.")


def is_theme(name: object) -> bool:
    return isinstance(name, str) and name.strip().lower() in _registry()["by_name"]


def default_theme_config() -> dict[str, Any]:
    """Default runtime/setup theme configuration used before ``stx.setup``."""
    return {
        "default_theme": DEFAULT_THEME,
        "persist": True,
        "storage_key": "stx-theme",
    }


# ---------------------------------------------------------------------------
# Colour helpers (for native Streamlit theme export)
# ---------------------------------------------------------------------------

_OKLCH_RE = re.compile(r"^oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$", re.I)


def _channel_to_byte(value: float) -> int:
    value = min(1.0, max(0.0, value))
    srgb = 12.92 * value if value <= 0.0031308 else 1.055 * (value ** (1 / 2.4)) - 0.055
    return int(round(min(1.0, max(0.0, srgb)) * 255))


def _oklch_to_hex(value: str) -> str:
    match = _OKLCH_RE.match(value.strip())
    if not match:
        return value
    lightness = float(match.group(1)) / 100.0
    chroma = float(match.group(2))
    hue = math.radians(float(match.group(3)))
    a = chroma * math.cos(hue)
    b = chroma * math.sin(hue)
    l_ = lightness + 0.3963377774 * a + 0.2158037573 * b
    m_ = lightness - 0.1055613458 * a - 0.0638541728 * b
    s_ = lightness - 0.0894841775 * a - 1.2914855480 * b
    rl, gm, bs = l_**3, m_**3, s_**3
    r = +4.0767416621 * rl - 3.3077115913 * gm + 0.2309699292 * bs
    g = -1.2684380046 * rl + 2.6097574011 * gm - 0.3413193965 * bs
    bl = -0.0041960863 * rl - 0.7034186147 * gm + 1.7076147010 * bs
    return f"#{_channel_to_byte(r):02x}{_channel_to_byte(g):02x}{_channel_to_byte(bl):02x}"


def to_hex(value: str) -> str:
    """Convert a hex or ``oklch(...)`` colour string to lowercase hex."""
    text = value.strip()
    if text.lower().startswith("oklch("):
        return _oklch_to_hex(text)
    if re.fullmatch(r"#[0-9a-fA-F]{3}", text):
        return "#" + "".join(ch * 2 for ch in text[1:]).lower()
    if re.fullmatch(r"#[0-9a-fA-F]{6}", text):
        return text.lower()
    return text


def _hex_to_rgb(value: str) -> tuple[int, int, int]:
    h = to_hex(value).lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    if len(h) != 6:
        return (0, 0, 0)
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def mix_hex(color_a: str, color_b: str, weight_a: float) -> str:
    """Mix two colours in sRGB space (``weight_a`` is the share of ``color_a``)."""
    ar, ag, ab = _hex_to_rgb(color_a)
    br, bg, bb = _hex_to_rgb(color_b)
    w = min(1.0, max(0.0, weight_a))

    def _mix(x: int, y: int) -> int:
        return int(round(x * w + y * (1 - w)))

    return f"#{_mix(ar, br):02x}{_mix(ag, bg):02x}{_mix(ab, bb):02x}"


def _palette(theme: Mapping[str, Any]) -> dict[str, str]:
    daisy = theme.get("daisy", {})
    return {k: to_hex(str(v)) for k, v in daisy.items() if isinstance(v, str) and v.startswith(("#", "oklch"))}


def streamlit_theme_options(name: str) -> dict[str, Any]:
    """Return native Streamlit ``[theme]`` options (flat, no ``theme.`` prefix)."""
    theme = get_theme(name)
    colors = _palette(theme)
    tokens = theme.get("tokens", {})
    base_100 = colors.get("color-base-100", to_hex(str(tokens.get("background", "#ffffff"))))
    base_200 = colors.get("color-base-200", to_hex(str(tokens.get("card", base_100))))
    base_content = colors.get("color-base-content", to_hex(str(tokens.get("foreground", "#111111"))))
    primary = colors.get("color-primary", to_hex(str(tokens.get("primary", "#2563eb"))))

    options: dict[str, Any] = {
        "base": theme.get("mode", "light"),
        "primaryColor": primary,
        "backgroundColor": base_100,
        "secondaryBackgroundColor": base_200,
        "textColor": base_content,
        "font": theme.get("font_body"),
        "headingFont": theme.get("font_heading"),
        "baseRadius": theme.get("radius"),
        "buttonRadius": theme.get("daisy", {}).get("radius-field", theme.get("radius")),
        "borderColor": mix_hex(base_content, base_100, 0.16),
        "linkColor": primary,
        "codeBackgroundColor": base_200,
    }

    def _put(option: str, color_key: str) -> None:
        if color_key in colors:
            options[option] = colors[color_key]

    _put("redColor", "color-error")
    _put("orangeColor", "color-warning")
    _put("yellowColor", "color-warning")
    _put("greenColor", "color-success")
    _put("blueColor", "color-info")
    _put("violetColor", "color-secondary")
    _put("grayColor", "color-neutral")
    options["grayColor"] = mix_hex(base_content, base_100, 0.6)
    return {k: v for k, v in options.items() if v not in (None, "")}


def _toml_value(value: Any) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        return repr(value)
    if isinstance(value, (list, tuple)):
        return "[" + ", ".join(_toml_value(v) for v in value) + "]"
    return json.dumps(str(value))


def streamlit_theme_toml(name: str) -> str:
    """Return a complete ``.streamlit/config.toml`` fragment for ``name``."""
    options = streamlit_theme_options(name)
    lines = [
        f"# streamlit-stx native theme export: {name}",
        "# Save as .streamlit/config.toml (restart Streamlit after editing).",
        "[theme]",
    ]
    for key, value in options.items():
        lines.append(f"{key} = {_toml_value(value)}")
    return "\n".join(lines) + "\n"


def write_streamlit_theme(name: str, path: str | Path, *, force: bool = False) -> Path:
    """Write the native Streamlit theme TOML for ``name`` to ``path``."""
    target = Path(path)
    if target.exists() and not force:
        raise FileExistsError(
            f"{target} already exists. Pass force=True (or --force) to overwrite it."
        )
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(streamlit_theme_toml(name), encoding="utf-8")
    return target
