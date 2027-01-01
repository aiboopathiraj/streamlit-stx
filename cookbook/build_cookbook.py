#!/usr/bin/env python3
"""Build the static HTML for The streamlit-stx Cookbook.

Usage (from the repo root, with the dev venv):

    .venv/bin/python cookbook/build_cookbook.py
    node cookbook/render_pdf.mjs

Output: cookbook/rendered/cookbook.html (plus cropped figures in
cookbook/rendered/figures/). The HTML is then printed to cookbook.pdf.
"""

from __future__ import annotations

import pathlib
import sys

CB = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(CB))

import book_lib  # noqa: E402
import book_recipes_a  # noqa: E402
import book_recipes_b  # noqa: E402


def build() -> pathlib.Path:
    book_lib.prepare_figures()
    book_lib.PAGES.clear()

    book_lib.page_cover()
    book_lib.page_start()
    book_lib.page_model()
    book_lib.page_theme_gallery()

    book_recipes_a.recipe_01()
    book_recipes_a.recipe_02()
    book_recipes_a.recipe_03()
    book_recipes_a.recipe_04()
    book_recipes_a.recipe_05()
    book_recipes_a.recipe_06()
    book_recipes_a.recipe_07()

    book_recipes_b.recipe_08()
    book_recipes_b.recipe_09()
    book_recipes_b.recipe_10()
    book_recipes_b.recipe_11()
    book_recipes_b.recipe_12()
    book_recipes_b.recipe_13()
    book_recipes_b.recipe_14()

    book_lib.page_components()
    book_lib.page_verified()
    book_lib.page_back_cover()

    # --- sanity checks -----------------------------------------------------
    pages = book_lib.PAGES
    ids = [p["id"] for p in pages]
    assert len(pages) == 36, f"Expected 36 sheets, got {len(pages)}"
    assert all(ids), "Every page must have an id"
    assert len(set(ids)) == len(ids), "Duplicate page ids"
    for needle in ("continuous", "unused"):
        assert needle not in ids, f"Placeholder id left in the book: {needle}"

    css = (CB / "cookbook.css").read_text(encoding="utf-8")
    doc = book_lib.assemble_html(css)

    out_dir = CB / "rendered"
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / "cookbook.html"
    out.write_text(doc, encoding="utf-8")

    print(f"Wrote {out.relative_to(CB.parent)} ({len(doc) / 1024:.0f} kB, {len(pages)} sheets)")
    for i, p in enumerate(pages, 1):
        print(f"  {i:02d}  {p['id']:<18} {p['chapter']}")
    return out


if __name__ == "__main__":
    build()
