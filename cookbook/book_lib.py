"""Shared layout helpers and non-recipe pages for the streamlit-stx cookbook.

``build_cookbook.py`` is the entry point; ``book_recipes.py`` adds the 14
recipes. Everything is plain Python that emits static HTML, which Chromium then
prints to an A4 PDF.
"""

from __future__ import annotations

import base64
import html
import io
import json
import pathlib
import re

import qrcode
from PIL import Image, ImageChops
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import PythonLexer
from pygments.style import Style
from pygments.token import (
    Comment,
    Generic,
    Keyword,
    Name,
    Number,
    Operator,
    Punctuation,
    String,
    Text,
    Whitespace,
)

CB = pathlib.Path(__file__).resolve().parent
ROOT = CB.parent
RECIPES = CB / "recipes"
SCREENSHOTS = CB / "screenshots"
FIGURES = CB / "rendered" / "figures"

EDITION = "1.5.1"
PAGES: list[dict] = []

YOUTUBE = "https://youtu.be/y-g38hxzCmk"
PYPI = "https://pypi.org/project/streamlit-stx/"
GITHUB = "https://github.com/aiboopathiraj/streamlit-stx"


# ---------------------------------------------------------------------------
# Figures: crop the raw 2x screenshots into focused JPEGs for the PDF
# ---------------------------------------------------------------------------

FIGURES_SPEC: dict[str, tuple[str, tuple[int, int, int, int]]] = {
    "fig_quickstart.jpg": ("quickstart-nord.png", (640, 140, 2260, 1040)),
    "fig_dashboard_hero.jpg": ("dashboard.png", (140, 200, 2740, 1500)),
    "fig_picker.jpg": ("dashboard-picker.png", (100, 140, 1560, 1620)),
    "fig_settings.jpg": ("settings.png", (120, 220, 2760, 1460)),
    "fig_dialog.jpg": ("settings-dialog.png", (780, 640, 2100, 1270)),
    "fig_account.jpg": ("dashboard-orders.png", (140, 280, 2740, 1090)),
    "fig_grid.jpg": ("dashboard-grid.png", (140, 450, 2740, 1880)),
    "fig_aichat.jpg": ("ai-chat.png", (120, 100, 2760, 1830)),
    "fig_palette.jpg": ("ai-chat-palette.png", (700, 200, 2180, 1140)),
    "fig_multipage_home.jpg": ("multipage-home.png", (100, 30, 2780, 1905)),
    "fig_multipage_analytics.jpg": ("multipage-analytics.png", (120, 30, 2760, 1520)),
    "fig_showcase_display.jpg": ("showcase-display.png", (140, 850, 2740, 1920)),
    "fig_showcase_data.jpg": ("showcase-data.png", (140, 860, 2740, 1700)),
    "fig_views_overview.jpg": ("views-overview.png", (120, 260, 2760, 1000)),
    "fig_views_orders.jpg": ("views-orders.png", (120, 260, 2760, 1030)),
    "fig_views_limits.jpg": ("views-limits.png", (120, 260, 2760, 855)),
    "fig_server_grid.jpg": ("server-grid.png", (120, 240, 2760, 1220)),
    "fig_fastapi_mounted.jpg": ("fastapi-mounted.png", (120, 200, 2760, 1130)),
}
# A slightly tighter crop for the cover's browser mockup.
COVER_SPEC = ("dashboard.png", (140, 140, 2740, 1400))


def prepare_figures() -> None:
    """Crop raw screenshots into cookbook/rendered/figures/ (JPEG)."""
    FIGURES.mkdir(parents=True, exist_ok=True)
    missing = [
        src for src, _ in [*FIGURES_SPEC.values(), COVER_SPEC] if not (SCREENSHOTS / src).exists()
    ]
    if missing:
        names = ", ".join(sorted(set(missing)))
        raise SystemExit(
            f"Missing raw screenshots: {names}\n"
            "Run: node cookbook/capture_screenshots.mjs && node cookbook/capture_recipes.mjs"
        )
    targets = dict(FIGURES_SPEC)
    targets["fig_dashboard_cover.jpg"] = COVER_SPEC
    for name, (src, box) in targets.items():
        im = Image.open(SCREENSHOTS / src).convert("RGB").crop(box)
        im.save(FIGURES / name, "JPEG", quality=92, subsampling=1, optimize=True)
    # Report empty/blank figures early.
    for name in targets:
        im = Image.open(FIGURES / name).convert("RGB")
        bbox = ImageChops.difference(im, Image.new("RGB", im.size, (255, 255, 255))).getbbox()
        if bbox is None:
            raise SystemExit(f"Figure {name} is blank")


# ---------------------------------------------------------------------------
# Pygments style (a warm, readable palette for the dark code cards)
# ---------------------------------------------------------------------------


class StxCodeStyle(Style):
    name = "stx-dark"
    background_color = "#0d0f16"
    default_style = "#e4e7f1"
    styles = {
        Text: "#e4e7f1",
        Whitespace: "#e4e7f1",
        Comment: "italic #77819d",
        Comment.Preproc: "#c084fc",
        Keyword: "bold #c4b5fd",
        Keyword.Constant: "#f0abfc",
        Keyword.Namespace: "#c4b5fd",
        Keyword.Type: "#7dd3fc",
        Operator: "#a5b4fc",
        Operator.Word: "#c4b5fd",
        Punctuation: "#aab2c8",
        Name: "#e4e7f1",
        Name.Builtin: "#7dd3fc",
        Name.Builtin.Pseudo: "#7dd3fc",
        Name.Function: "#8ec5ff",
        Name.Class: "#f9a8d4",
        Name.Namespace: "#e4e7f1",
        Name.Decorator: "#fcd34d",
        Name.Tag: "#f472b6",
        Name.Variable: "#e4e7f1",
        Name.Attribute: "#fdba74",
        Name.Constant: "#f0abfc",
        Name.Exception: "#fca5a5",
        String: "#b9e97a",
        String.Doc: "#8fd3b6",
        String.Escape: "#fda4af",
        String.Interpol: "#f0abfc",
        String.Regex: "#fda4af",
        Number: "#fdba74",
        Number.Integer: "#fdba74",
        Number.Float: "#fdba74",
        Number.Hex: "#fdba74",
        Generic.Deleted: "#f87171",
        Generic.Inserted: "#86efac",
        Generic.Heading: "#ffffff",
        Generic.Emph: "italic #e4e7f1",
        Generic.Strong: "bold #ffffff",
    }


def pygments_css(selector: str = ".code-body") -> str:
    return HtmlFormatter(style=StxCodeStyle).get_style_defs(selector)


# ---------------------------------------------------------------------------
# Small HTML helpers
# ---------------------------------------------------------------------------


def esc(text: object) -> str:
    return html.escape(str(text), quote=True)


def ic(text: str) -> str:
    """Inline code chip (text is inserted as-is; escape angle brackets if needed)."""
    return f'<code class="inline">{text}</code>'


def pg(page_id: str) -> str:
    return "{{page:" + page_id + "}}"


def pill(text: str, cls: str = "rn", dot: bool = False) -> str:
    dot_html = '<span class="dot"></span>' if dot else ""
    return f'<span class="pill {cls}">{dot_html}{text}</span>'


def pills(*items: tuple[str, str]) -> str:
    return '<div class="pill-row">' + "".join(pill(t, c) for t, c in items) + "</div>"


def brand_html() -> str:
    return (
        '<span class="brand"><span class="logo-mark"><i></i><i></i><i></i><i></i></span>'
        'streamlit-stx <em>/ cookbook</em></span>'
    )


def figure(
    name: str,
    caption: str = "",
    *,
    tag: str | None = None,
    cls: str = "",
    tight: bool = False,
    nopad: bool = False,
    style: str = "",
    caption_html: str | None = None,
) -> str:
    frame_cls = "frame" + (" tight" if tight else "") + (" nopad" if nopad else "") + f" {cls}".rstrip()
    cap = ""
    if caption or caption_html:
        tag_html = f'<span class="fig-tag">{tag}</span> ' if tag else ""
        body = caption_html if caption_html is not None else esc(caption)
        cap = f'<figcaption>{tag_html}<span class="fig-cap">{body}</span></figcaption>'
    return (
        f'<figure class="figure" style="{style}">'
        f'<div class="{frame_cls}"><img src="figures/{name}" alt=""></div>{cap}</figure>'
    )


def code_card(
    source: str | None = None,
    *,
    path: str | None = None,
    filename: str | None = None,
    start: int = 1,
    end: int | None = None,
    meta: str | None = None,
    compact: bool = False,
    code_pt: float | None = None,
    extra_cls: str = "",
) -> str:
    """Render a Python file (or snippet) as a dark, line-numbered code card."""
    if path is not None:
        file_path = RECIPES / path
        text = file_path.read_text(encoding="utf-8")
        filename = filename or path
    else:
        if source is None:
            raise ValueError("code_card needs source= or path=")
        text = source
        filename = filename or "snippet.py"
    lines = text.splitlines()
    total = len(lines)
    if end is None:
        end = total
    excerpt = "\n".join(lines[start - 1 : end])
    formatter = HtmlFormatter(
        nowrap=False,
        linenos="inline",
        linenostart=start,
        style=StxCodeStyle,
    )
    rendered = highlight(excerpt, PythonLexer(), formatter)
    if meta is None:
        if start == 1 and end == total:
            meta = f"{total} lines"
        else:
            meta = f"lines {start}–{end} of {total}"
    cls = "code-card" + (" compact" if compact else "") + f" {extra_cls}".rstrip()
    style = f' style="--code-pt: {code_pt}pt"' if code_pt else ""
    return (
        f'<div class="{cls}"{style}>'
        '<div class="code-head">'
        f'<span class="file"><span class="dots"><i></i><i></i><i></i></span>{esc(filename)}</span>'
        f'<span class="meta">{esc(meta)}</span>'
        "</div>"
        f'<div class="code-body">{rendered}</div>'
        "</div>"
    )


def terminal(lines: list[str], *, head: str = "shell", cls: str = "") -> str:
    """Tiny terminal card. Lines may contain spans; prefix with '$ ' as plain text."""
    body = "\n".join(lines)
    return (
        f'<div class="terminal {cls}">'
        f'<div class="term-head"><span class="file"><span class="dots"><i></i><i></i><i></i></span>'
        f"{esc(head)}</span></div>"
        f'<div class="term-body">{body}</div></div>'
    )


def terminal_line(command: str, comment: str = "") -> str:
    c = f'  <span class="t-c">{comment}</span>' if comment else ""
    return f'<span class="t-p">$</span>{esc(command)}{c}'


def callout(text: str, *, tone: str = "", icon: str = "i") -> str:
    return (
        f'<div class="callout {tone}"><span class="c-icon">{icon}</span><div>{text}</div></div>'
    )


def bullets(items: list[str], cls: str = "") -> str:
    lis = "".join(f"<li>{item}</li>" for item in items)
    return f'<ul class="bullets {cls}">{lis}</ul>'


def chips(items: list[str], cls: str = "") -> str:
    return '<div class="chips">' + "".join(f'<span class="chip {cls}">{x}</span>' for x in items) + "</div>"


def steps(items: list[tuple[str, str]], num_cls: str = "") -> str:
    rows = []
    for i, (title, text) in enumerate(items, 1):
        rows.append(
            '<div class="step">'
            f'<span class="step-num {num_cls}">{i}</span>'
            f"<div><h4>{title}</h4><p>{text}</p></div>"
            "</div>"
        )
    return '<div class="steps">' + "".join(rows) + "</div>"


def panel(title: str, body: str, *, cls: str = "", kicker: str | None = None) -> str:
    k = f'<span class="pt-kicker">{kicker}</span>' if kicker else ""
    return f'<div class="panel {cls}"><div class="panel-title"><span>{title}</span>{k}</div>{body}</div>'


def kv_table(headers: list[str], rows: list[tuple[str, ...]], cls: str = "") -> str:
    th = "".join(f"<th>{h}</th>" for h in headers)
    trs = ""
    for row in rows:
        cells = "".join(f"<td>{c}</td>" for c in row)
        trs += f"<tr>{cells}</tr>"
    return f'<table class="table {cls}"><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table>'


def recipe_head(
    num: str,
    category: str,
    title: str,
    lead: str,
    pill_specs: tuple[tuple[str, str], ...] = (),
) -> str:
    return (
        '<div class="recipe-head">'
        '<div class="kicker-row">'
        f'<div class="kicker"><span class="k-num">R{num}</span>{category}</div>'
        f"{pills(*pill_specs)}"
        "</div>"
        f'<h1 class="recipe-title">{title}</h1>'
        f'<p class="lead">{lead}</p>'
        "</div>"
    )


def right_head(
    kicker: str,
    title: str,
    lead: str = "",
    pill_specs: tuple[tuple[str, str], ...] = (),
) -> str:
    pill_html = pills(*pill_specs) if pill_specs else ""
    kick = (
        '<div class="kicker-row">'
        f'<div class="kicker">{kicker}</div>{pill_html}</div>'
        if pill_html
        else f'<div class="kicker" style="margin-bottom:2.6mm">{kicker}</div>'
    )
    lead_html = f'<p class="right-lead">{lead}</p>' if lead else ""
    return f'<div class="right-head">{kick}<h2 class="right-title">{title}</h2>{lead_html}</div>'


# ---------------------------------------------------------------------------
# QR codes
# ---------------------------------------------------------------------------


def qr_data_url(url: str) -> str:
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=12,
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#11131a", back_color="#ffffff").convert("RGB")
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


# ---------------------------------------------------------------------------
# Page registration & final assembly
# ---------------------------------------------------------------------------


def add_page(
    page_id: str | None,
    chapter: str,
    body_html: str | None = None,
    *,
    raw_html: str | None = None,
    cls: str = "",
    footer_left: str = "The streamlit-stx Cookbook",
) -> None:
    PAGES.append(
        {
            "id": page_id,
            "chapter": chapter,
            "body": body_html,
            "raw": raw_html,
            "cls": cls,
            "footer_left": footer_left,
        }
    )


def _wrap_sheet(index: int, total: int, page: dict) -> str:
    n = index + 1
    if page["raw"] is not None:
        return page["raw"]
    anchor = f' id="{page["id"]}"' if page["id"] else ""
    return (
        f'<section class="sheet {page["cls"]}"{anchor}>'
        '<header class="sheet-head">'
        f"{brand_html()}"
        f'<span class="chapter-label">{page["chapter"]}</span>'
        "</header>"
        f'<main class="sheet-main">{page["body"]}</main>'
        '<footer class="sheet-foot">'
        f'<span>{page["footer_left"]}</span>'
        f'<span class="foot-mid">v{EDITION} · January 2027</span>'
        f'<span class="foot-num">{n:02d}</span>'
        "</footer>"
        "</section>"
    )


def assemble_html(css_text: str) -> str:
    page_map = {p["id"]: i + 1 for i, p in enumerate(PAGES) if p["id"]}
    total = len(PAGES)
    sheets = "\n".join(_wrap_sheet(i, total, p) for i, p in enumerate(PAGES))
    doc = (
        "<!doctype html>\n"
        '<html lang="en"><head><meta charset="utf-8">'
        "<title>The streamlit-stx Cookbook</title>"
        '<meta name="author" content="boopathiraj">'
        '<meta name="description" content="14 tested recipes for polished, minimal-rerun '
        'Streamlit apps with streamlit-stx 1.5.1">'
        f"<style>{css_text}\n{pygments_css('.code-body')}</style>"
        "</head><body>"
        f"{sheets}"
        "</body></html>"
    )

    def _sub(match: re.Match[str]) -> str:
        key = match.group(1)
        if key not in page_map:
            raise KeyError(f"Unknown page placeholder: {key}")
        return str(page_map[key])

    return re.sub(r"\{\{page:([a-z0-9\-]+)\}\}", _sub, doc)


# ===========================================================================
# PAGE 1 — COVER
# ===========================================================================


def page_cover() -> None:
    raw = f"""
<section class="sheet cover" id="cover">
  <div class="cover-inner">
    <div class="cover-top">
      {brand_html()}
      <span>Edition {EDITION} · January 2027</span>
    </div>
    <div class="cover-kicker">A practical field guide for Streamlit builders</div>
    <h1 class="cover-title">
      <span class="title-small">The</span>
      streamlit-stx<br>
      <span class="title-serif">Cookbook<span class="title-dot">.</span></span>
    </h1>
    <p class="cover-sub">14 tested recipes for polished, minimal-rerun Streamlit apps —
      from your first theme pick to native multipage, symmetric FastAPI mounts and AI chat shells.</p>
    <div class="cover-stats">
      <div class="cover-stat"><span class="num">14</span><span class="lbl">recipes</span></div>
      <div class="cover-stat"><span class="num">46</span><span class="lbl">UI functions</span></div>
      <div class="cover-stat"><span class="num">66</span><span class="lbl">themes</span></div>
      <div class="cover-stat"><span class="num">0</span><span class="lbl">Node at runtime</span></div>
    </div>
    <div class="cover-art">
      <div class="cover-float f1"><span class="orb">0</span> reruns to switch themes</div>
      <div class="cover-browser">
        <div class="cover-browser-bar">
          <span class="dots"><i></i><i></i><i></i></span>
          <span class="cover-url">localhost:8501 — Operations dashboard, Nord theme</span>
          <span></span>
        </div>
        <img src="figures/fig_dashboard_cover.jpg" alt="">
      </div>
      <div class="cover-float f2"><span class="orb">44</span> component functions · one import</div>
      <div class="cover-float f3"><span class="orb">&gt;_</span> pip install streamlit-stx</div>
    </div>
    <div class="cover-footer">
      <div class="byline">boopathiraj <span>github.com/aiboopathiraj/streamlit-stx</span></div>
      <div class="edition">Covers streamlit-stx {EDITION}<br>Streamlit ≥ 1.60 · Python ≥ 3.11</div>
    </div>
  </div>
</section>
"""
    add_page("cover", "", raw_html=raw)


# ===========================================================================
# PAGE 2 — START HERE + CONTENTS
# ===========================================================================


def _toc_feature(num: str, title: str, sub: str, target: str) -> str:
    return (
        f'<a class="toc-feature" href="#{target}">'
        f'<span class="toc-num">{num}</span>'
        f'<span class="toc-main"><span class="toc-title">{title}</span>'
        f'<span class="toc-sub">{sub}</span></span>'
        f'<span class="toc-page">{pg(target)}</span></a>'
    )


def _toc_recipe(num: str, title: str, target: str) -> str:
    return (
        f'<a class="toc-item" href="#{target}">'
        f'<span class="toc-num">{num}</span>'
        f'<span class="toc-title">{title}</span>'
        '<span class="toc-dots"></span>'
        f'<span class="toc-page">{pg(target)}</span></a>'
    )


def page_start() -> None:
    left = f"""
<div class="start-left">
  <div class="kicker">WELCOME TO THE KIT</div>
  <h1 class="start-title">Small kit.<br><em>Serious polish.</em></h1>
  <p class="start-copy"><strong>streamlit-stx</strong> (import <code class="inline">stx</code>) is a standalone
    extension for Streamlit 1.60+ that adds a complete design system using only Streamlit's
    public APIs: 66 switchable themes plus live System mode, 44 component functions with
    <code class="inline">extra-streamlit-components</code> parity, a styled HTML+CSS loading screen, a tiny auto-mounting client
    runtime, live System theming with native chrome sync, and a minimal-rerun interaction model.</p>
  <p class="start-copy">This cookbook is the field guide. Every recipe is a runnable script
    (or small app) that was verified with Streamlit's <code class="inline">AppTest</code> and,
    where it matters, a live Chromium session. You get the code, the result, and the honest
    rerun cost.</p>
  <div class="install-card">
    <div class="ic-label">Install from PyPI</div>
    <div class="ic-line"><span class="p">$</span>pip install streamlit-stx</div>
    <div class="ic-line"><span class="p">$</span>pip install "streamlit-stx[app]"</div>
    <div class="ic-note"># [app] adds FastAPI + uvicorn for Recipe 13</div>
  </div>
  <div class="req-list">
    <div class="req-item"><b>Python</b><span>3.11 or newer</span></div>
    <div class="req-item"><b>Streamlit</b><span>1.60 or newer</span></div>
    <div class="req-item"><b>Node.js</b><span>not needed by users</span></div>
    <div class="req-item"><b>Extras</b><span>FastAPI only for R13</span></div>
  </div>
  <div class="legend">
    <div class="kicker">HOW TO READ A RECIPE</div>
    <div class="legend-row">{pill("0 reruns", "r0", True)}<p>Work stays in the browser: theme picks, drafts, open overlays and local table mechanics.</p></div>
    <div class="legend-row">{pill("1 rerun", "r1", True)}<p>A value or trigger commits to Python — exactly once, even when several filter fields change together.</p></div>
    <div class="legend-row">{pill("Verified", "rn")}<p>Checked against streamlit-stx {EDITION}: Python tests, frontend tests, real-browser E2E, packaging.</p></div>
  </div>
</div>
"""
    features = "".join(
        [
            _toc_feature("F1", "How stx works", "Auto-mount, browser state and the commit boundary", "model"),
            _toc_feature("F2", "Theme gallery", "All 66 palettes: 35 DaisyUI + 31 curated", "themes-daisyui"),
            _toc_feature("F3", "The 46-function map", "44 component functions + helpers + extras", "components"),
            _toc_feature("F4", "Verified, and honestly not", "Test record, limits, version notes and links", "verified"),
        ]
    )
    recipes = [
        ("01", "First light", "recipe-01"),
        ("02", "Own the theme, not the reruns", "recipe-02"),
        ("03", "A settings form that commits on cue", "recipe-03"),
        ("04", "Confirm before impact", "recipe-04"),
        ("05", "One bar, three views", "recipe-05"),
        ("06", "Draft filters, apply once", "recipe-06"),
        ("07", "The client-side DataGrid", "recipe-07"),
        ("08", "Pagination that asks Python first", "recipe-08"),
        ("09", "Metrics that tell a story", "recipe-09"),
        ("10", "A command palette for everything", "recipe-10"),
        ("11", "An AI chat shell, minus the API key", "recipe-11"),
        ("12", "Native multipage, with shared polish", "recipe-12"),
        ("13", "Your API and your app, one origin", "recipe-13"),
        ("14", "Debug what Python actually sees", "recipe-14"),
    ]
    recipe_rows = "".join(_toc_recipe(num, title, target) for num, title, target in recipes)
    right = f"""
<div class="toc-col">
  <div class="toc-head"><h2>Contents</h2><span>14 recipes · 4 field notes</span></div>
  <div class="toc-group-label">Field notes</div>
  {features}
  <div class="toc-group-label">Recipes</div>
  {recipe_rows}
  <div class="toc-foot">Every recipe ends with a “see it” page: the rendered result, what to
    notice, and the rerun bill. Links and downloadable examples live in the repository at
    <strong>github.com/aiboopathiraj/streamlit-stx</strong>.</div>
</div>
"""
    add_page("start", "START HERE · CONTENTS", f'<div class="start-grid">{left}{right}</div>')


# ===========================================================================
# PAGE 3 — MENTAL MODEL
# ===========================================================================


def page_model() -> None:
    flow_cards = [
        ("01", "Import", "A normal Python import. No provider, no wrapper app, no config file."),
        ("02", "First stx call", "Auto-mounts the ≈7 kB client runtime once per script run and passes theme config."),
        ("03", "Render", "Each call is a regular Components V2 element carrying its props, state and callbacks."),
        ("04", "Commit", "Only values or triggers that need Python cross back — one rerun, then a fresh return value."),
    ]
    cards = []
    for i, (num, title, text) in enumerate(flow_cards):
        hl = " hl" if i == 1 else ""
        tag = '<span class="ms-tag">AUTO</span>' if i == 1 else ""
        cards.append(
            f'<div class="model-step{hl}"><div class="ms-num">{num}</div>{tag}'
            f"<h4>{title}</h4><p>{text}</p></div>"
        )
    flow = '<div class="model-flow">' + "".join(cards) + "</div>"

    browser_items = [
        "Theme choice in <strong>theme_picker</strong> / <strong>theme_toggle</strong>",
        "Opening and closing dialogs, sheets, popovers and menus",
        "Typing in <strong>input</strong> / <strong>textarea</strong> before blur or Enter",
        "Drafting filters in <strong>filter_bar</strong> before Apply",
        "Sorting, filtering and paging a client-side <strong>data_grid</strong>",
        "Searching a <strong>command_palette</strong>; expanding <strong>thinking_block</strong>",
    ]
    python_items = [
        "Clicking a <strong>button</strong> or an <strong>empty_state</strong> action",
        "Committing an input on blur / Enter; <strong>live=True</strong> commits as you type",
        "Selects, switches, sliders, checkboxes, date pickers and toggle groups",
        "Switching <strong>tabs</strong> or opening an <strong>accordion</strong> section",
        "Applying <strong>filter_bar</strong> (all changed fields in one rerun)",
        "DataGrid selection / row click; server paging; dialog confirm or cancel",
    ]
    b_html = "".join(f'<div class="item">{x}</div>' for x in browser_items)
    p_html = "".join(f'<div class="item">{x}</div>' for x in python_items)
    zones = f"""
<div style="display:grid;grid-template-columns:minmax(0,1fr) 22mm minmax(0,1fr);gap:0;margin-top:4.2mm">
  <div class="zone browser">
    <div class="zone-head"><span class="zone-title">Browser state</span><span class="zone-badge">0 reruns</span></div>
    <div class="item-list">{b_html}</div>
    <div class="zone-foot">localStorage / sessionStorage · component state · CSS variables &nbsp;→&nbsp; window.stx</div>
  </div>
  <div class="gate">
    <div class="gate-txt">commit<br>or trigger</div>
    <div class="arrow"></div>
    <div class="gate-txt" style="color:var(--ink)">1 rerun</div>
  </div>
  <div class="zone python">
    <div class="zone-head"><span class="zone-title">Python state</span><span class="zone-badge">1 rerun</span></div>
    <div class="item-list">{p_html}</div>
    <div class="zone-foot">st.session_state · return values · on_* callbacks &nbsp;→&nbsp; stx.*</div>
  </div>
</div>
"""
    principles = """
<div class="principles">
  <div class="principle">
    <div class="p-title"><i></i>Public APIs only</div>
    <p>Built on Components V2 (st.components.v2.component), st.session_state, st.App, config.toml and
      CSS variables. No Streamlit internals are patched, so native widgets keep working beside stx.</p>
  </div>
  <div class="principle">
    <div class="p-title"><i></i>Prebuilt and shipped</div>
    <p>The compiled React 19 / Radix / Tailwind 4 / DaisyUI 5 assets live inside the wheel. Users never
      run Node or pnpm; those are only needed to rebuild the frontend from source.</p>
  </div>
  <div class="principle">
    <div class="p-title"><i></i>Minimal, not zero</div>
    <p>The promise is minimal reruns, not zero reruns. Cosmetic and draftable state stays in the
      browser; values that need Python cross the boundary once. Every cost in this book was measured.</p>
  </div>
</div>
"""
    body = (
        '<div class="recipe-head" style="margin-bottom:0">'
        '<div class="kicker-row"><div class="kicker"><span class="k-num">F1</span>FIELD NOTE · MENTAL MODEL</div>'
        f'{pills(("Components V2", "rn"), ("Streamlit ≥ 1.60", "rn"))}</div>'
        '<h1 class="recipe-title" style="margin-bottom:2.4mm">Streamlit first. <em>Browser when it can be.</em></h1>'
        '<p class="lead">Every <code class="inline">stx.*</code> call is an ordinary Streamlit component under '
        "the hood. What makes the kit feel different is where state lives: the browser handles the cosmetic "
        "and the draftable, and Python only sees a value when someone commits it.</p>"
        "</div>"
        f"{flow}{zones}{principles}"
        + '<div class="grid g2 gap-4 align-start" style="margin-top:2.5mm">'
        + panel(
            "What stx adds",
            bullets(
                [
                    "A 66-palette theme registry in CSS variables, plus System mode, picker, toggle and CLI export.",
                    "44 component functions (46 public UI functions) built on Radix, TanStack Table and Tailwind / DaisyUI, plus Router, CookieManager, TabBar, StepperBar and BouncingImage parity.",
                    "A tiny client runtime: localStorage / sessionStorage, <code class=\"inline\">window.stx</code>, zero-call auto-mount and a styled HTML+CSS loading screen.",
                ],
                "tight",
            ),
            kicker="one import",
        )
        + panel(
            "What it leaves alone",
            bullets(
                [
                    "Your app's structure — <code class=\"inline\">st.navigation</code> / <code class=\"inline\">st.Page</code>, native widgets, sidebar and <code class=\"inline\">st.session_state</code> keep working.",
                    "Streamlit's rerun model — no internals are patched; each call mounts an ordinary Components V2 element.",
                    "Your deployment and product stack — Streamlit stays batteries-included; FastAPI is an optional one-origin API seam (Recipe 13); auth, data and ops stay yours.",
                ],
                "tight",
            ),
            kicker="no patches",
        )
        + "</div>"
    )
    add_page("model", "FIELD NOTE 01 · MENTAL MODEL", body)


# ===========================================================================
# PAGES 8–9 — THEME GALLERY
# ===========================================================================


def _load_themes() -> list[dict]:
    data = json.loads((ROOT / "src" / "stx" / "themes.json").read_text(encoding="utf-8"))
    return list(data["themes"])


def _swatch(theme: dict) -> str:
    p = theme["preview"]
    label = theme.get("label") or theme["name"]
    bg, card, primary, accent, fg = p["bg"], p["card"], p["primary"], p["accent"], p["fg"]
    mode = theme["mode"]
    name, _, rest = label.partition(" (")
    sub = rest[:-1] if rest.endswith(")") else ""
    sub_html = f'<span class="sw-sub">{esc(sub)}</span>' if sub else ""
    return (
        '<div class="swatch">'
        f'<div class="sw-tile" style="background:{bg};color:{fg}">'
        '<div class="sw-top">'
        f'<span class="sw-dot" style="background:{primary}"></span>'
        f'<span class="sw-dot" style="background:{accent}"></span>'
        f'<span class="sw-dot" style="background:{fg}"></span>'
        f'<span class="sw-mode">{mode.upper()}</span>'
        "</div>"
        f'<div class="sw-card" style="background:{card}">'
        f'<div class="sw-row"><i class="sw-btn" style="background:{primary}"></i>'
        f'<i class="sw-pill" style="background:{accent}"></i></div>'
        f'<i class="sw-txt" style="background:{fg}"></i>'
        f'<i class="sw-txt short" style="background:{fg}"></i>'
        "</div>"
        "</div>"
        f'<div class="sw-meta"><span class="sw-name" title="{esc(label)}">{esc(name)}{sub_html}</span></div>'
        "</div>"
    )


def page_theme_gallery() -> None:
    themes = _load_themes()
    daisy = [t for t in themes if t["source"] == "daisyui"]
    curated = [t for t in themes if t["source"] == "curated"]
    def mode_counts(items: list[dict]) -> tuple[int, int]:
        return (sum(t["mode"] == "light" for t in items), sum(t["mode"] == "dark" for t in items))

    d_light, d_dark = mode_counts(daisy)
    c_light, c_dark = mode_counts(curated)
    assert (len(daisy), len(curated)) == (35, 31)
    assert (d_light, d_dark, c_light, c_dark) == (21, 14, 22, 9)

    # --- DaisyUI page ------------------------------------------------------
    tiles = "".join(_swatch(t) for t in daisy)
    tiles += (
        '<div class="swatch-note"><b>+ 31 curated →</b>'
        "<span>Catppuccin, Claude, Linear, Vercel, Tokyo Night and 26 more on the next page.</span></div>"
    )
    head = f"""
<div class="gallery-head">
  <div class="gh-left">
    <div class="kicker" style="margin-bottom:2.4mm"><span class="k-num">F2</span>THEME GALLERY · 1 / 2</div>
    <h1 class="recipe-title" style="font-size:25pt">The DaisyUI shelf: <em>35 classics.</em></h1>
    <p class="lead" style="font-size:9.3pt">Every palette is compiled into the kit bundle and previewed from
      <code class="inline">src/stx/themes.json</code>. Pick one in the browser with
      <code class="inline">stx.theme_picker()</code> — switching costs 0 reruns and 0 network requests.</p>
  </div>
  <div class="gh-right"><b>35</b>DaisyUI built-ins<br>{d_light} light · {d_dark} dark</div>
</div>
"""
    foot = f"""
<div class="gallery-foot">
  <span><b>How to read a tile:</b> background, card surface, primary, accent and foreground tokens sampled from the live theme.</span>
  <div class="gf-chips">{chips(["light", "dark", "search", "curated"], "indigo-chip")}</div>
</div>
"""
    add_page(
        "themes-daisyui",
        "THEME GALLERY · 1 / 2 · DAISYUI",
        f'{head}<div class="swatch-grid g-daisy">{tiles}</div>{foot}',
    )

    # --- Curated page ------------------------------------------------------
    tiles = "".join(_swatch(t) for t in curated)
    tiles += (
        '<div class="swatch-note"><b>66 themes total</b>'
        "<span>43 light · 23 dark. Switch any time: picker (+ System), toggle, or window.stx.setTheme(name).</span></div>"
    )
    head2 = f"""
<div class="gallery-head">
  <div class="gh-left">
    <div class="kicker" style="margin-bottom:2.4mm"><span class="k-num">F2</span>THEME GALLERY · 2 / 2</div>
    <h1 class="recipe-title" style="font-size:25pt">The curated shelf: <em>31 originals.</em></h1>
    <p class="lead" style="font-size:9.3pt">Hand-tuned palettes inspired by the tools and aesthetics around
      data work. Use the picker's <strong>Curated</strong> filter to browse just these, or search by name.</p>
  </div>
  <div class="gh-right"><b>31</b>curated palettes<br>{c_light} light · {c_dark} dark</div>
</div>
"""
    foot2 = """
<div class="gallery-foot">
  <span><b>Two ways to switch:</b> <code class="inline">stx.theme_picker()</code> for 66 swatches plus
    System, or <code class="inline">stx.theme_toggle()</code> for a one-click light/dark flip that remembers your last palette.</span>
  <div class="gf-chips">""" + chips(["0 reruns", "localStorage", "searchable", "filters"], "lime-chip") + """</div>
</div>
"""
    add_page(
        "themes-curated",
        "THEME GALLERY · 2 / 2 · CURATED",
        f'{head2}<div class="swatch-grid g-curated">{tiles}</div>{foot2}',
    )


# ===========================================================================
# PAGE 34 — COMPONENT MAP
# ===========================================================================


def page_components() -> None:
    cats = [
        (
            "Controls",
            16,
            [
                "button", "link_button", "input", "textarea", "number_input", "checkbox",
                "switch", "checkbox_group", "radio_group", "select", "combobox", "slider",
                "toggle_group", "date_picker", "theme_picker", "theme_toggle",
            ],
        ),
        (
            "Disclosure & overlays",
            10,
            ["tabs", "stepper", "accordion", "dialog", "alert_dialog", "sheet", "popover", "tooltip",
             "dropdown_menu", "command_palette"],
        ),
        (
            "Display & layout",
            16,
            ["card", "metric_card", "bento_card", "bento_grid", "badge", "alert", "avatar",
             "bouncing_image", "separator", "skeleton", "progress", "kbd", "empty_state",
             "json_viewer", "rerun_badge", "toast"],
        ),
        (
            "Data & AI",
            4,
            ["data_grid", "filter_bar", "prompt_chips", "thinking_block"],
        ),
    ]
    cat_html = ""
    for title, count, names in cats:
        fn = "".join(f"<code>{esc(n)}</code>" for n in names)
        cat_html += (
            f'<div class="cat-card"><div class="cat-head"><h3>{title}</h3>'
            f'<span class="cat-count">{count} kinds</span></div><div class="cat-fn">{fn}</div></div>'
        )
    body = (
        f"""
<div class="recipe-head" style="margin-bottom:0">
  <div class="kicker-row">
    <div class="kicker"><span class="k-num">F3</span>FIELD NOTE · COMPONENT MAP</div>
    {pills(("44 component functions", "rn"), ("+ rerun_badge & toast", "rn"))}
  </div>
  <h1 class="recipe-title">46 public UI functions. <em>One import.</em></h1>
  <p class="lead">Everything public in <code class="inline">import stx</code> — 44 component functions plus
    <code class="inline">rerun_badge</code> and <code class="inline">toast</code> — grouped by the job it does.
    Full signatures, defaults, options and return values live in <code class="inline">docs/components.md</code>.</p>
</div>
<div class="shot-pair" style="margin-top:4mm">
  {figure("fig_showcase_display.jpg", "Display & layout components in the bundled showcase (Nord theme).", tag="Showcase", tight=True)}
  {figure("fig_showcase_data.jpg", "Data & AI composites: a TanStack data_grid inside the same showcase.", tag="Showcase", tight=True)}
</div>
<div class="cat-grid">{cat_html}</div>
<div class="callout plain" style="margin-top:4mm">
  <span class="c-icon">+</span>
  <div><strong>Plus runtime helpers and extras:</strong> <code class="inline">stx.setup()</code>,
    <code class="inline">setup_state()</code>, <code class="inline">debug()</code>,
    <code class="inline">theme_names()</code>, the 66-theme registry and <code class="inline">data_grid_page()</code> — plus drop-in
    <code class="inline">extra-streamlit-components</code> exports <code class="inline">Router</code>,
    <code class="inline">CookieManager</code>, <code class="inline">TabBarItemData</code>/<code class="inline">tab_bar</code> and
    <code class="inline">stepper_bar</code>. Every mount ships a styled inline HTML+CSS loading screen.</div>
</div>
"""
        + '<div class="grid g3 gap-3" style="margin-top:3.8mm">'
        + panel(
            "Call styles",
            bullets(
                [
                    "Display components render what Python passes and return nothing; card-like ones accept <code class=\"inline\">border=False</code>.",
                    "Stateful controls return the committed value; triggers such as <code class=\"inline\">button</code> return <code class=\"inline\">True</code> on the run they cause.",
                    "Callbacks are keyword-only: <code class=\"inline\">on_change</code>, <code class=\"inline\">on_click</code>, <code class=\"inline\">on_select</code>, <code class=\"inline\">on_confirm</code> / <code class=\"inline\">on_cancel</code>, <code class=\"inline\">on_action</code>, plus grid row/selection/page hooks.",
                ],
                "tight",
            ),
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + panel(
            "Keys &amp; state",
            bullets(
                [
                    "Pass an explicit <code class=\"inline\">key=</code> to every stateful component: its V2 state lives at <code class=\"inline\">_stx_&lt;kind&gt;_&lt;key&gt;</code>.",
                    "The same key lets <code class=\"inline\">data_grid_page(\"invoices\")</code> read <code class=\"inline\">page</code> before the grid renders.",
                    "Omit it and the kit derives a key from the state and trigger signature; the return value still works, but you cannot look the state up.",
                ],
                "tight",
            ),
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + panel(
            "Shared conventions",
            bullets(
                [
                    "<code class=\"inline\">icon=</code> takes Lucide names such as <code class=\"inline\">\"sparkles\"</code> or <code class=\"inline\">\"trending-up\"</code> — no icon font or SVG imports.",
                    "<code class=\"inline\">width</code> and <code class=\"inline\">height</code> accept <code class=\"inline\">\"stretch\"</code>, <code class=\"inline\">\"content\"</code> or a pixel size where the component supports it.",
                    "Every wrapper renders inside the active stx theme and restyles with 0 reruns when the theme changes.",
                ],
                "tight",
            ),
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + "</div>"
    )
    add_page("components", "FIELD NOTE 02 · COMPONENT MAP", body)


# ===========================================================================
# PAGE 35 — VERIFIED & LIMITS
# ===========================================================================


def page_verified() -> None:
    verified_items = [
        "<strong>Python tests</strong> — 263 passed on Python 3.13.5 / Streamlit 1.69.0; <code class=\"inline\">mypy src/stx</code> clean; 1.67.0/1.60.0 last checked on 1.1.2 (228 passed, 3 skipped), not 1.5.1.",
        "<strong>Frontend</strong> — 239 Vitest across 12 files; <code class=\"inline\">pnpm typecheck</code> clean (incl. <code class=\"inline\">window.stx</code>); build reproducible; border, overlay and System/native tests.",
        "<strong>Real-browser E2E</strong> — 26/26 Playwright scenarios in Chromium on macOS 12.7.6 (x86_64): all 47 frontend kinds, <code class=\"inline\">border=False</code> across 11 card-like components (incl. bento per-item override), styled HTML+CSS loader with delayed CSS/JS, extras compatibility, native forcing over the OS (incl. pinned-native reset/OS changes), live System mode &amp; picker/toggle, 0-rerun switching, persistence, rerun counts, FilterBar, client/server DataGrid, toast lifecycle, zero-call auto-mount, axe scan, <code class=\"inline\">stx.App</code>, both FastAPI topologies and multipage. WebKit 17.4 smokes last on 1.1.2 (44 kinds), not 1.5.1.",
        "<strong>Packaging</strong> — wheel + sdist inspected, <code class=\"inline\">twine check</code> passes, clean-venv installs tested; PyPI 1.5.1 installed and checked (incl. <code class=\"inline\">stx typings</code>).",
    ]
    not_items = [
        "<strong>Other runtimes</strong> — Python 3.12 / 3.14 and Streamlit versions other than 1.69.0 were not run for 1.5.1 (1.67.0/1.60.0 last verified on 1.1.2); there is no CI matrix. Only macOS 12.7.6 was used locally.",
        "<strong>Other desktops and browsers</strong> — Windows, Linux desktops, Firefox and mobile are untested (the E2E script includes Linux Chrome paths, but only macOS was run). WebKit 17.4 passed focused showcase smokes only (last run on 1.1.2), not the full E2E suite.",
        "<strong>Accessibility</strong> — no screen-reader testing or full WCAG conformance claim. The axe scan is structural, with <code class=\"inline\">color-contrast</code> and <code class=\"inline\">region</code> disabled; some muted theme tokens sit below 4.5:1 (e.g. Nord <code class=\"inline\">#6d727c</code> ≈ 3.96–4.19:1).",
        "<strong>Production &amp; SaaS</strong> — no multi-user load, soak or scaling tests; no accounts, billing, multi-tenancy, RBAC or compliance packages. A customer-facing commercial SaaS needs a standalone TypeScript SPA/PWA + FastAPI (docs/typescript.md).",
    ]
    gtks = [
        ("01", "Callable stx.App needs 1.69+", "The <code class=\"inline\">stx.App(page)</code> callable form needs Streamlit 1.69+. On 1.60–1.68 pass a script path: <code class=\"inline\">stx.App(\"app.py\")</code>."),
        ("02", "stx.App is not AST-detected", "<code class=\"inline\">streamlit run</code> recognises top-level <code class=\"inline\">st.App(...)</code> and <code class=\"inline\">FastAPI(...)</code>, not <code class=\"inline\">stx.App(...)</code>. For a Streamlit-parent mount, wrap the page in plain <code class=\"inline\">st.App(...)</code> plus <code class=\"inline\">stx.standard_routes()</code> / <code class=\"inline\">standard_middleware()</code>; otherwise run <code class=\"inline\">python app.py</code> or <code class=\"inline\">uvicorn module:app</code>."),
        ("03", "Pages live in app_pages/", "Use <code class=\"inline\">app_pages/</code>, not <code class=\"inline\">pages/</code> (which triggers Streamlit's legacy auto-discovery). Give each <code class=\"inline\">st.Page</code> a unique <code class=\"inline\">url_path</code>."),
        ("04", "Native chrome syncs", "Explicit stx themes force native Streamlit chrome light/dark over the OS; System follows the OS live. A static single <code class=\"inline\">[theme]</code> config block pins native chrome, so leave it unset or use dual light/dark blocks. Verified on 1.69.0."),
        ("05", "Community Cloud prefixes /~/+/", "Community Cloud serves the app under <code class=\"inline\">/~/+/</code>, so its Swagger UI is <code class=\"inline\">/~/+/docs</code>, never root <code class=\"inline\">/docs</code>. Since 1.2.0 both mount topologies attach <code class=\"inline\">CloudProxyMiddleware</code> automatically, so stock docs/OAuth2 work there."),
    ]
    gtk_html = "".join(
        f'<div class="gtk"><span class="gtk-i">{n}</span><div><h4>{t}</h4><p>{p}</p></div></div>'
        for n, t, p in gtks
    )
    body = f"""
<div class="recipe-head" style="margin-bottom:3.5mm">
  <div class="kicker-row">
    <div class="kicker"><span class="k-num">F4</span>FIELD NOTE · VERIFIED & LIMITS</div>
    {pills(("Checked 2 Jan 2027", "rn"), ("Honest by default", "rn"))}
  </div>
  <h1 class="recipe-title">Verified, <em>and honestly not.</em></h1>
  <p class="lead">A cookbook is only useful if you can trust what is inside it. Here is exactly what was
    exercised for version {EDITION}, on which versions, and what remains untested.</p>
</div>
<div class="verify-grid">
  <div class="verify-card ok">
    <h3>Verified locally <span>macOS 12.7.6</span></h3>
    {bullets(verified_items, "lime-bullets tight")}
  </div>
  <div class="verify-card not">
    <h3>Not verified yet <span>don't assume</span></h3>
    {bullets(not_items, "coral-bullets tight")}
  </div>
</div>
<div class="good-to-know">{gtk_html}</div>
<div class="resource-bar">
  <div class="resource">
    <div class="res-qr"><img src="{qr_data_url(GITHUB)}" alt="QR code to the GitHub repository"></div>
    <div><div class="res-k">Docs & source</div><div class="res-v">github.com/aiboopathiraj/streamlit-stx</div><div class="res-s">README, docs/, examples/, issue tracker</div></div>
  </div>
  <div class="resource">
    <div class="res-qr"><img src="{qr_data_url(PYPI)}" alt="QR code to PyPI"></div>
    <div><div class="res-k">Install</div><div class="res-v">pypi.org/project/streamlit-stx</div><div class="res-s">pip install streamlit-stx · MIT</div></div>
  </div>
</div>
"""
    add_page("verified", "FIELD NOTE 03 · VERIFIED & LIMITATIONS", body)


# ===========================================================================
# PAGE 36 — BACK COVER
# ===========================================================================


def page_back_cover() -> None:
    raw = f"""
<section class="sheet backcover" id="back">
  <div class="backcover-inner">
    <div class="cover-top">
      {brand_html()}
      <span>Thanks for reading</span>
    </div>
    <h2>Ship the polish.<em>Keep the reruns for when they matter.</em></h2>
    <p class="back-lead">Install the kit, run the quickstart, pick the recipe closest to your app and adapt it.
      Everything in this book is built from the same repository you can clone, read and test today.</p>
    <div class="back-install">
      <span><span class="prompt">$</span>pip install streamlit-stx</span>
      <span class="copy">Python ≥ 3.11 · Streamlit ≥ 1.60</span>
    </div>
    <div class="back-qrs">
      <div class="qr-card">
        <div class="qr-box"><img src="{qr_data_url(YOUTUBE)}" alt="QR code to the YouTube walkthrough"></div>
        <div class="qr-title">Watch the walkthrough</div>
        <div class="qr-url">youtu.be/y-g38hxzCmk</div>
      </div>
      <div class="qr-card">
        <div class="qr-box"><img src="{qr_data_url(PYPI)}" alt="QR code to PyPI"></div>
        <div class="qr-title">Install from PyPI</div>
        <div class="qr-url">pypi.org/project/streamlit-stx</div>
      </div>
      <div class="qr-card">
        <div class="qr-box"><img src="{qr_data_url(GITHUB)}" alt="QR code to GitHub"></div>
        <div class="qr-title">Read the source</div>
        <div class="qr-url">github.com/aiboopathiraj/streamlit-stx</div>
      </div>
    </div>
    <div class="back-quote">“Minimal reruns, honestly.” Every recipe in this book shows its code, its result
      and the exact rerun bill — so you can decide what belongs in the browser and what belongs in Python.
      <span>The streamlit-stx Cookbook · Edition {EDITION}</span>
    </div>
    <div class="back-footer">
      <span>© 2027 boopathiraj · MIT license</span>
      <span>Built with Streamlit, React, Tailwind &amp; DaisyUI</span>
      <span>No CI/CD — verified by hand</span>
    </div>
  </div>
</section>
"""
    add_page("back", "", raw_html=raw)
