"""PEP 561 typing marker, typed payloads and consumer type-check tests."""

from __future__ import annotations

import importlib.resources
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

import stx
from stx import types as stx_types

ROOT = Path(__file__).resolve().parent.parent
TYPING_DIR = Path(__file__).resolve().parent / "typing"


def _mypy(*paths: Path) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [
            sys.executable,
            "-m",
            "mypy",
            "--config-file",
            str(ROOT / "pyproject.toml"),
            "--no-incremental",
            *[str(path) for path in paths],
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )


def test_py_typed_marker_ships_in_package() -> None:
    marker = importlib.resources.files("stx").joinpath("py.typed")
    assert marker.is_file()


def test_public_typed_dicts_and_annotations() -> None:
    from typing import Literal, get_type_hints

    assert get_type_hints(stx_types.HealthPayload)["status"] == Literal["ok"]
    assert set(stx_types.SetupResult.__annotations__) == {
        "theme",
        "persist",
        "storage_key",
        "force",
        "effective_default",
    }
    assert set(stx_types.ThemeRecord.__annotations__) >= {
        "name",
        "source",
        "mode",
        "preview",
        "tokens",
        "daisy",
    }
    assert stx.types is stx_types
    # Typed payloads are still ordinary JSON-serializable dicts at runtime.
    payload = stx.health_payload()
    assert payload["service"] == "streamlit-stx"
    assert stx.list_themes(search="nord")[0]["name"] == "nord"
    assert stx.setup_state()["persist"] is True
    assert len(stx.__all__) == 77


def test_valid_consumer_typechecks_cleanly() -> None:
    pytest.importorskip("mypy")
    result = _mypy(TYPING_DIR / "valid_consumer.py")
    assert result.returncode == 0, result.stdout + result.stderr


def test_invalid_consumer_calls_are_rejected() -> None:
    pytest.importorskip("mypy")
    result = _mypy(TYPING_DIR / "invalid_consumer.py")
    assert result.returncode == 1, result.stdout + result.stderr
    output = result.stdout + result.stderr
    # Expected categories: wrong value types, unknown keywords, wrong argument types.
    assert "arg-type" in output
    assert "call-arg" in output
    assert output.count("error:") >= 8, output


def test_copied_typings_compile_in_a_sample_typescript_project(tmp_path: Path) -> None:
    tsc = ROOT / "src/stx/frontend/node_modules/.bin/tsc"
    if not tsc.exists():
        pytest.skip("frontend TypeScript compiler is not installed (run pnpm install)")
    types_dir = tmp_path / "types"
    copy_result = subprocess.run(
        [sys.executable, "-m", "stx", "typings", "--out", str(types_dir)],
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    assert copy_result.returncode == 0, copy_result.stderr
    (tmp_path / "consumer.ts").write_text(
        """
import { getStx, onStxThemeChange } from "./types/stx-client"

const name: string | null = window.stx?.getTheme() ?? null
window.stx?.setTheme("nord", { force: true })
window.addEventListener("stx:theme-change", (event) => {
  const next: string = event.detail.theme
  void next
})
const stop = onStxThemeChange((detail) => {
  void detail.theme
})
try {
  const api = getStx()
  void api.version
} catch (error) {
  void error
}
stop()
void name
""",
        encoding="utf-8",
    )
    (tmp_path / "tsconfig.json").write_text(
        """
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noEmit": true
  },
  "include": ["consumer.ts", "types"]
}
""",
        encoding="utf-8",
    )
    result = subprocess.run(
        [str(tsc), "--project", str(tmp_path / "tsconfig.json")],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        timeout=120,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr


def test_typescript_client_example_compiles(tmp_path: Path) -> None:
    tsc = ROOT / "src/stx/frontend/node_modules/.bin/tsc"
    if not tsc.exists():
        pytest.skip("frontend TypeScript compiler is not installed (run pnpm install)")
    example_source = ROOT / "examples" / "typescript-client"
    if not example_source.is_dir():
        pytest.skip("examples/ not available")
    project = tmp_path / "typescript-client"
    shutil.copytree(example_source, project)
    types_dir = project / "types"
    copy_result = subprocess.run(
        [sys.executable, "-m", "stx", "typings", "--out", str(types_dir)],
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    assert copy_result.returncode == 0, copy_result.stderr
    result = subprocess.run(
        [str(tsc), "--project", str(project / "tsconfig.json")],
        cwd=project,
        capture_output=True,
        text=True,
        timeout=120,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
