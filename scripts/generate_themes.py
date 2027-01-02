#!/usr/bin/env python3
"""Generate unified theme assets from DaisyUI + curated palettes.

Inputs:
  - src/stx/frontend/node_modules/daisyui/theme/*.css  (DaisyUI 5 built-in themes)
  - scripts/vendor/pydataui_theme.py                    (curated palettes, MIT)

Outputs:
  - src/stx/themes.json                                 (Python runtime registry)
  - src/stx/frontend/src/generated/themes.css           (CSS variables per theme)
  - src/stx/frontend/src/generated/themes.ts            (TS metadata for picker)
  - src/stx/frontend/src/generated/themeModes.ts        (tiny theme-name -> light/dark map for the runtime)

Run from the repository root:
  python scripts/generate_themes.py
"""
from __future__ import annotations

import argparse
import colorsys
import importlib.util
import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]

DAISY_TOKENS = [
    "color-base-100",
    "color-base-200",
    "color-base-300",
    "color-base-content",
    "color-primary",
    "color-primary-content",
    "color-secondary",
    "color-secondary-content",
    "color-accent",
    "color-accent-content",
    "color-neutral",
    "color-neutral-content",
    "color-info",
    "color-info-content",
    "color-success",
    "color-success-content",
    "color-warning",
    "color-warning-content",
    "color-error",
    "color-error-content",
    "radius-selector",
    "radius-field",
    "radius-box",
    "size-selector",
    "size-field",
    "border",
    "depth",
    "noise",
]

SHADCN_TOKENS = [
    "background",
    "foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
    "primary",
    "primary-foreground",
    "secondary",
    "secondary-foreground",
    "muted",
    "muted-foreground",
    "accent",
    "accent-foreground",
    "destructive",
    "destructive-foreground",
    "border",
    "input",
    "ring",
    "chart-1",
    "chart-2",
    "chart-3",
    "chart-4",
    "chart-5",
    "sidebar",
    "sidebar-foreground",
    "sidebar-primary",
    "sidebar-primary-foreground",
    "sidebar-accent",
    "sidebar-accent-foreground",
    "sidebar-border",
    "sidebar-ring",
]

SYSTEM_SANS = (
    "ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, "
    "'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
)
SYSTEM_HEADING = SYSTEM_SANS


def _parse_daisy_theme(path: Path) -> dict[str, str]:
    text = path.read_text(encoding="utf-8")
    values: dict[str, str] = {}
    scheme_match = re.search(r"color-scheme:\s*(light|dark)\s*;", text)
    if scheme_match:
        values["color-scheme"] = scheme_match.group(1)
    for key in DAISY_TOKENS:
        match = re.search(rf"--{re.escape(key)}:\s*([^;]+);", text)
        if match:
            values[key] = match.group(1).strip()
    return values


def _hex_to_rgb(value: str) -> tuple[float, float, float]:
    value = value.strip().lstrip("#")
    if len(value) == 3:
        value = "".join(ch * 2 for ch in value)
    return tuple(int(value[i : i + 2], 16) / 255.0 for i in (0, 2, 4))  # type: ignore[return-value]


def _luminance(value: str) -> float:
    r, g, b = _hex_to_rgb(value)
    channels = []
    for c in (r, g, b):
        channels.append(c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]


def _contrast_fg(bg: str) -> str:
    return "#09090B" if _luminance(bg) > 0.42 else "#FFFFFF"


def _mix(a: str, b: str, amount: float) -> str:
    """Mix hex color a with b (amount = share of b)."""
    ar, ag, ab = _hex_to_rgb(a)
    br, bg, bb = _hex_to_rgb(b)
    r = ar + (br - ar) * amount
    g = ag + (bg - ag) * amount
    bl = ab + (bb - ab) * amount
    return "#" + "".join(f"{round(max(0, min(1, c)) * 255):02X}" for c in (r, g, bl))


def _shift(hex_color: str, lightness_delta: float) -> str:
    r, g, b = _hex_to_rgb(hex_color)
    hue, lightness, saturation = colorsys.rgb_to_hls(r, g, b)
    lightness = max(0.0, min(1.0, lightness + lightness_delta))
    r, g, b = colorsys.hls_to_rgb(hue, lightness, saturation)
    return "#" + "".join(f"{round(c * 255):02X}" for c in (r, g, b))


def _titleize(name: str) -> str:
    return " ".join(part.capitalize() for part in re.split(r"[-_]", name))


def _daisy_theme(name: str, values: dict[str, str]) -> dict[str, Any]:
    mode = values.get("color-scheme", "light")
    daisy = {key: values[key] for key in DAISY_TOKENS if key in values}
    daisy.setdefault("radius-selector", "0.5rem")
    daisy.setdefault("radius-field", "0.25rem")
    daisy.setdefault("radius-box", "0.5rem")
    daisy.setdefault("size-selector", "0.25rem")
    daisy.setdefault("size-field", "0.25rem")
    daisy.setdefault("border", "1px")
    daisy.setdefault("depth", "0")
    daisy.setdefault("noise", "0")
    tokens = {
        "background": "var(--color-base-100)",
        "foreground": "var(--color-base-content)",
        "card": "var(--color-base-200)",
        "card-foreground": "var(--color-base-content)",
        "popover": "var(--color-base-100)",
        "popover-foreground": "var(--color-base-content)",
        "primary": "var(--color-primary)",
        "primary-foreground": "var(--color-primary-content)",
        "secondary": "var(--color-base-300)",
        "secondary-foreground": "var(--color-base-content)",
        "muted": "var(--color-base-300)",
        "muted-foreground": "color-mix(in oklab, var(--color-base-content) 64%, var(--color-base-100))",
        "accent": "var(--color-base-300)",
        "accent-foreground": "var(--color-base-content)",
        "destructive": "var(--color-error)",
        "destructive-foreground": "var(--color-error-content)",
        "border": "color-mix(in oklab, var(--color-base-content) 16%, var(--color-base-100))",
        "input": "color-mix(in oklab, var(--color-base-content) 20%, var(--color-base-100))",
        "ring": "var(--color-primary)",
        "chart-1": "var(--color-primary)",
        "chart-2": "var(--color-secondary)",
        "chart-3": "var(--color-accent)",
        "chart-4": "var(--color-info)",
        "chart-5": "var(--color-success)",
        "sidebar": "var(--color-base-200)",
        "sidebar-foreground": "var(--color-base-content)",
        "sidebar-primary": "var(--color-primary)",
        "sidebar-primary-foreground": "var(--color-primary-content)",
        "sidebar-accent": "var(--color-base-300)",
        "sidebar-accent-foreground": "var(--color-base-content)",
        "sidebar-border": "color-mix(in oklab, var(--color-base-content) 16%, var(--color-base-100))",
        "sidebar-ring": "var(--color-primary)",
    }
    preview = {
        "bg": values.get("color-base-100", "#ffffff"),
        "card": values.get("color-base-200", "#f4f4f5"),
        "primary": values.get("color-primary", "#6366f1"),
        "accent": values.get("color-accent", "#22d3ee"),
        "fg": values.get("color-base-content", "#18181b"),
    }
    return {
        "name": name,
        "label": _titleize(name),
        "category": "DaisyUI",
        "source": "daisyui",
        "description": f"DaisyUI built-in {mode} theme.",
        "mode": mode,
        "radius": values.get("radius-box", "0.5rem"),
        "font_body": SYSTEM_SANS,
        "font_heading": SYSTEM_HEADING,
        "heading_tracking": "-0.02em",
        "daisy": daisy,
        "tokens": tokens,
        "preview": preview,
    }


def _curated_theme(name: str, raw: dict[str, Any]) -> dict[str, Any]:
    mode = raw.get("default_mode", "dark")
    dark = mode == "dark"
    bg = raw["dark_bg"] if dark else raw["light_bg"]
    card = raw["dark_card"] if dark else raw["light_card"]
    sidebar = raw.get("dark_sidebar" if dark else "light_sidebar", card)
    secondary_bg = raw["dark_secondary"] if dark else raw["light_secondary"]
    border = raw["dark_border"] if dark else raw["light_border"]
    text = raw["dark_text"] if dark else raw["light_text"]
    muted = raw["dark_muted"] if dark else raw["light_muted"]
    input_bg = raw.get("dark_input" if dark else "light_input", bg)

    if dark and raw.get("dark_primary"):
        primary = raw["dark_primary"]
        primary_fg = raw.get("dark_primary_fg", _contrast_fg(primary))
    else:
        primary = raw["primary"]
        primary_fg = raw.get("primary_fg", _contrast_fg(primary))
    primary_hover = raw.get("dark_primary_hover" if dark else "primary_hover", primary)
    accent_color = raw.get("accent", primary)
    accent_fg = _contrast_fg(accent_color)
    neutral = raw["dark_text"] if dark else raw["light_text"]
    neutral_fg = _contrast_fg(neutral)
    info = "#3B82F6"
    success = "#22C55E"
    warning = "#F59E0B"
    error = "#EF4444"
    radius = raw.get("radius", "0.5rem")
    # Derive a slightly tighter field radius from the box radius for form controls.
    try:
        radius_val = float(str(radius).replace("rem", ""))
        field_radius = f"{max(0.25, radius_val * 0.65):.3f}".rstrip("0").rstrip(".") + "rem"
    except ValueError:
        field_radius = radius

    daisy = {
        "color-base-100": bg,
        "color-base-200": card,
        "color-base-300": secondary_bg,
        "color-base-content": text,
        "color-primary": primary,
        "color-primary-content": primary_fg,
        "color-secondary": accent_color,
        "color-secondary-content": accent_fg,
        "color-accent": _shift(accent_color, 0.08),
        "color-accent-content": _contrast_fg(_shift(accent_color, 0.08)),
        "color-neutral": neutral,
        "color-neutral-content": neutral_fg,
        "color-info": info,
        "color-info-content": _contrast_fg(info),
        "color-success": success,
        "color-success-content": _contrast_fg(success),
        "color-warning": warning,
        "color-warning-content": _contrast_fg(warning),
        "color-error": error,
        "color-error-content": _contrast_fg(error),
        "radius-selector": radius,
        "radius-field": field_radius,
        "radius-box": radius,
        "size-selector": "0.25rem",
        "size-field": "0.25rem",
        "border": "1px",
        "depth": "0",
        "noise": "0",
    }
    tokens = {
        "background": bg,
        "foreground": text,
        "card": card,
        "card-foreground": text,
        "popover": card,
        "popover-foreground": text,
        "primary": primary,
        "primary-foreground": primary_fg,
        "secondary": secondary_bg,
        "secondary-foreground": text,
        "muted": secondary_bg,
        "muted-foreground": muted,
        "accent": secondary_bg,
        "accent-foreground": text,
        "destructive": error,
        "destructive-foreground": _contrast_fg(error),
        "border": border,
        "input": input_bg,
        "ring": primary,
        "chart-1": primary,
        "chart-2": accent_color,
        "chart-3": info,
        "chart-4": success,
        "chart-5": warning,
        "sidebar": sidebar,
        "sidebar-foreground": text,
        "sidebar-primary": primary,
        "sidebar-primary-foreground": primary_fg,
        "sidebar-accent": secondary_bg,
        "sidebar-accent-foreground": text,
        "sidebar-border": border,
        "sidebar-ring": primary,
    }
    return {
        "name": name,
        "label": raw.get("label", _titleize(name)),
        "category": "Curated",
        "source": "curated",
        "description": raw.get("description", "Curated PyDataUI-style theme."),
        "mode": mode,
        "radius": radius,
        "font_body": raw.get("font_body", SYSTEM_SANS),
        "font_heading": raw.get("font_heading", SYSTEM_HEADING),
        "heading_tracking": raw.get("heading_tracking", "-0.02em"),
        "daisy": daisy,
        "tokens": tokens,
        "preview": {
            "bg": bg,
            "card": card,
            "primary": primary,
            "accent": accent_color,
            "fg": text,
        },
        "_meta": {"primary_hover": primary_hover},
    }


def _load_curated(vendor_path: Path) -> dict[str, dict[str, Any]]:
    spec = importlib.util.spec_from_file_location("pydataui_theme_vendor", vendor_path)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return dict(module.CURATED_THEMES)


def build(daisy_dir: Path, vendor_path: Path) -> list[dict[str, Any]]:
    daisy_themes: dict[str, dict[str, Any]] = {}
    for path in sorted(daisy_dir.glob("*.css")):
        name = path.stem
        daisy_themes[name] = _daisy_theme(name, _parse_daisy_theme(path))
    if len(daisy_themes) < 30:
        raise SystemExit(f"Expected DaisyUI themes in {daisy_dir}, found {len(daisy_themes)}")

    curated_raw = _load_curated(vendor_path)
    curated: dict[str, dict[str, Any]] = {}
    for name, raw in curated_raw.items():
        if name in daisy_themes:
            # DaisyUI already ships a theme with this name; keep DaisyUI's.
            continue
        curated[name] = _curated_theme(name, raw)

    ordered: list[dict[str, Any]] = []
    for special in ("light", "dark"):
        if special in daisy_themes:
            ordered.append(daisy_themes.pop(special))
    ordered.extend(daisy_themes[n] for n in sorted(daisy_themes))
    ordered.extend(curated[n] for n in sorted(curated))
    return ordered


def _css(themes: list[dict[str, Any]]) -> str:
    lines = [
        "/* AUTO-GENERATED by scripts/generate_themes.py — do not edit by hand. */",
        "/* Token values: DaisyUI 5 built-in themes + curated palettes adapted from PyDataUI (MIT). */",
        "",
    ]
    for theme in themes:
        sel = f'[data-stx-theme="{theme["name"]}"]'
        lines.append(f"{sel} {{")
        lines.append(f"  color-scheme: {theme['mode']};")
        for key, value in theme["daisy"].items():
            lines.append(f"  --{key}: {value};")
        for key, value in theme["tokens"].items():
            lines.append(f"  --{key}: {value};")
        lines.append(f"  --radius: {theme['radius']};")
        lines.append(f"  --font-body: {theme['font_body']};")
        lines.append(f"  --font-heading: {theme['font_heading']};")
        lines.append(f"  --heading-tracking: {theme['heading_tracking']};")
        lines.append("}")
        lines.append("")
    return "\n".join(lines)


def _ts(themes: list[dict[str, Any]]) -> str:
    def q(value: str) -> str:
        return json.dumps(value, ensure_ascii=False)

    rows = []
    for theme in themes:
        rows.append(
            "  {"
            f"name: {q(theme['name'])}, label: {q(theme['label'])}, "
            f"category: {q(theme['category'])}, source: {q(theme['source'])}, "
            f"mode: {q(theme['mode'])}, description: {q(theme['description'])}, "
            f"preview: {{ bg: {q(theme['preview']['bg'])}, card: {q(theme['preview']['card'])}, "
            f"primary: {q(theme['preview']['primary'])}, accent: {q(theme['preview']['accent'])}, "
            f"fg: {q(theme['preview']['fg'])} }}"
            "},"
        )
    return (
        "/* AUTO-GENERATED by scripts/generate_themes.py — do not edit by hand. */\n"
        "export type ThemeMeta = {\n"
        "  name: string\n  label: string\n  category: string\n  source: string\n"
        "  mode: 'light' | 'dark'\n  description: string\n"
        "  preview: { bg: string; card: string; primary: string; accent: string; fg: string }\n"
        "}\n\n"
        "export const THEMES: ThemeMeta[] = [\n" + "\n".join(rows) + "\n]\n\n"
        "export const DEFAULT_THEME = 'light'\n\n"
        "export const THEME_MAP: Record<string, ThemeMeta> = Object.fromEntries(\n"
        "  THEMES.map((t) => [t.name, t]),\n"
        ")\n"
    )


def _modes_ts(themes: list[dict[str, Any]]) -> str:
    rows = [
        f"  {json.dumps(theme['name'])}: {json.dumps(theme['mode'])}," for theme in themes
    ]
    return (
        "/* AUTO-GENERATED by scripts/generate_themes.py — do not edit by hand. */\n"
        "export const THEME_MODES: Record<string, 'light' | 'dark'> = {\n"
        + "\n".join(rows)
        + "\n}\n"
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--daisyui-dir",
        default=str(ROOT / "src/stx/frontend/node_modules/daisyui/theme"),
    )
    parser.add_argument(
        "--vendor",
        default=str(ROOT / "scripts/vendor/pydataui_theme.py"),
    )
    parser.add_argument("--out-json", default=str(ROOT / "src/stx/themes.json"))
    parser.add_argument(
        "--out-css", default=str(ROOT / "src/stx/frontend/src/generated/themes.css")
    )
    parser.add_argument(
        "--out-ts", default=str(ROOT / "src/stx/frontend/src/generated/themes.ts")
    )
    parser.add_argument(
        "--out-modes",
        default=str(ROOT / "src/stx/frontend/src/generated/themeModes.ts"),
    )
    args = parser.parse_args()

    themes = build(Path(args.daisyui_dir), Path(args.vendor))
    for theme in themes:
        theme.pop("_meta", None)

    payload = {
        "version": 1,
        "generator": "scripts/generate_themes.py",
        "count": len(themes),
        "themes": themes,
    }
    out_json = Path(args.out_json)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    out_css = Path(args.out_css)
    out_css.parent.mkdir(parents=True, exist_ok=True)
    out_css.write_text(_css(themes), encoding="utf-8")

    out_ts = Path(args.out_ts)
    out_ts.parent.mkdir(parents=True, exist_ok=True)
    out_ts.write_text(_ts(themes), encoding="utf-8")

    out_modes = Path(args.out_modes)
    out_modes.parent.mkdir(parents=True, exist_ok=True)
    out_modes.write_text(_modes_ts(themes), encoding="utf-8")

    daisy_count = sum(1 for t in themes if t["source"] == "daisyui")
    curated_count = sum(1 for t in themes if t["source"] == "curated")
    print(f"Generated {len(themes)} themes ({daisy_count} DaisyUI + {curated_count} curated)")
    print(f"  {out_json}\n  {out_css}\n  {out_ts}\n  {out_modes}")


if __name__ == "__main__":
    sys.exit(main())
