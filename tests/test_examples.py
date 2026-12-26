"""Smoke tests: every bundled example renders on its first run without errors.

Examples are not part of the wheel, so these tests skip when the repository's
``examples/`` directory is absent (for example when running from an sdist or
an installed package).
"""

from __future__ import annotations

import ast
import pathlib

import pytest
from streamlit.testing.v1 import AppTest

ROOT = pathlib.Path(__file__).resolve().parent.parent
EXAMPLES = ROOT / "examples"
pytestmark = pytest.mark.skipif(not EXAMPLES.is_dir(), reason="examples/ not available")

STREAMLIT_RUN_EXAMPLES = ["quickstart.py", "showcase.py", "dashboard.py", "settings.py", "ai_chat.py"]


@pytest.mark.parametrize("name", STREAMLIT_RUN_EXAMPLES)
def test_streamlit_run_example_renders_without_exceptions(name: str) -> None:
    path = EXAMPLES / name
    if not path.exists():
        pytest.skip(f"{name} not present")
    at = AppTest.from_file(str(path), default_timeout=30)
    at.run()
    assert not at.exception, f"{name}: {at.exception}"
    # A second rerun must also be clean (examples seed session state lazily).
    at.run()
    assert not at.exception, f"{name} (rerun): {at.exception}"


def test_api_app_example_page_renders_without_exceptions() -> None:
    path = EXAMPLES / "api_app.py"
    if not path.exists():
        pytest.skip("api_app.py not present")
    # Extract only the page and its helpers: importing the module would build
    # stx.App(page), which needs Streamlit >= 1.69 (callable entrypoint).
    text = path.read_text(encoding="utf-8")
    wanted = ("_load_items", "_clicked", "page")
    parts = {
        node.name: ast.get_source_segment(text, node)
        for node in ast.parse(text).body
        if isinstance(node, ast.FunctionDef) and node.name in wanted
    }
    assert set(parts) == set(wanted)
    source = "import streamlit as st\nimport stx\n\n" + "\n\n".join(
        parts[name] or "" for name in wanted
    )
    source += "\n\npage()\n"
    at = AppTest.from_string(source, default_timeout=30)
    at.run()
    assert not at.exception, f"api_app.py page: {at.exception}"
    at.run()
    assert not at.exception, f"api_app.py page (rerun): {at.exception}"
