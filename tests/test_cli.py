"""Tests for the ``stx`` command line interface."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tomllib
from pathlib import Path

import pytest
import streamlit as st

import stx
from stx import cli, theme

# ---------------------------------------------------------------------------
# In-process CLI tests
# ---------------------------------------------------------------------------


def test_no_command_prints_help(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main([]) == 0
    out = capsys.readouterr().out
    assert "usage: stx" in out
    assert "theme" in out and "info" in out


def test_theme_without_action_prints_theme_help(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme"]) == 0
    out = capsys.readouterr().out
    assert "list" in out and "export" in out and "count" in out


def test_theme_count(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme", "count"]) == 0
    assert capsys.readouterr().out.strip() == "66"


def test_theme_list_table(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme", "list"]) == 0
    out = capsys.readouterr().out
    assert out.splitlines()[0].startswith("NAME")
    assert "  MODE  " in out.splitlines()[0]
    assert "light" in out and "dracula" in out and "nord" in out
    assert "66 theme(s)" in out


def test_theme_list_filters_and_json(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme", "list", "--mode", "dark", "--source", "curated", "--json"]) == 0
    items = json.loads(capsys.readouterr().out)
    assert items
    assert all(t["mode"] == "dark" and t["source"] == "curated" for t in items)

    assert cli.main(["theme", "list", "--search", "nord", "--json"]) == 0
    names = [t["name"] for t in json.loads(capsys.readouterr().out)]
    assert names == ["nord", "nordic"]


def test_theme_list_no_matches_exits_1(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme", "list", "--search", "zzzzzz"]) == 1
    captured = capsys.readouterr()
    assert captured.out == ""
    assert "No themes matched." in captured.err


def test_theme_show(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme", "show", "nord"]) == 0
    out = capsys.readouterr().out
    assert out.startswith("nord — ")
    assert f"source:      {theme.get_theme('nord')['source']}" in out
    assert "primaryColor = \"#5e81ac\"" in out
    assert "Native Streamlit theme" in out
    assert "[theme]" in out
    assert tomllib.loads(out[out.index("[theme]") :])["theme"]["primaryColor"] == "#5e81ac"


def test_theme_show_json(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme", "show", "Dracula", "--json"]) == 0
    record = json.loads(capsys.readouterr().out)
    assert record["name"] == "dracula"
    assert record["mode"] == "dark"


def test_theme_show_unknown_exits_2(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme", "show", "no-such-theme"]) == 2
    captured = capsys.readouterr()
    assert captured.out == ""
    assert captured.err.startswith("error:")
    assert "Unknown theme" in captured.err


def test_theme_export_stdout(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["theme", "export", "dark", "--stdout"]) == 0
    out = capsys.readouterr().out
    parsed = tomllib.loads(out)
    assert parsed["theme"]["base"] == "dark"
    assert "dark" in out.splitlines()[0]


def test_theme_export_writes_and_respects_force(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.chdir(tmp_path)
    assert cli.main(["theme", "export", "nord"]) == 0
    target = tmp_path / ".streamlit" / "config.toml"
    assert target.exists()
    out = capsys.readouterr().out
    assert "Wrote native Streamlit theme 'nord'" in out
    assert target.read_text(encoding="utf-8") == theme.streamlit_theme_toml("nord")

    # Refuses to overwrite without --force.
    assert cli.main(["theme", "export", "dark"]) == 2
    captured = capsys.readouterr()
    assert "error:" in captured.err
    assert tomllib.loads(target.read_text(encoding="utf-8"))["theme"]["primaryColor"] == "#5e81ac"

    assert cli.main(["theme", "export", "dark", "--force"]) == 0
    capsys.readouterr()
    assert tomllib.loads(target.read_text(encoding="utf-8"))["theme"]["base"] == "dark"

    custom = tmp_path / "custom.toml"
    assert cli.main(["theme", "export", "light", "-o", str(custom)]) == 0
    assert custom.exists()
    assert tomllib.loads(custom.read_text(encoding="utf-8"))["theme"]["base"] == "light"

    assert cli.main(["theme", "export", "nope", "--stdout"]) == 2
    assert "error:" in capsys.readouterr().err


def test_typings_copies_files_and_respects_force(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    out = tmp_path / "custom-types"
    assert cli.main(["typings", "--out", str(out)]) == 0
    printed = capsys.readouterr().out
    assert "Copied TypeScript declarations" in printed
    assert "Copied browser helpers" in printed
    dts = out / "window-stx.d.ts"
    helper = out / "stx-client.ts"
    assert dts.is_file() and helper.is_file()
    assert "interface Window" in dts.read_text(encoding="utf-8")
    assert "stx:theme-change" in dts.read_text(encoding="utf-8")
    helper_text = helper.read_text(encoding="utf-8")
    assert "export function getStx" in helper_text
    assert "export function onStxThemeChange" in helper_text

    # Refuses to overwrite without --force.
    helper.write_text("// edited by the project\n", encoding="utf-8")
    assert cli.main(["typings", "--out", str(out)]) == 2
    captured = capsys.readouterr()
    assert captured.out == ""
    assert "already exists" in captured.err
    assert "--force" in captured.err
    assert helper.read_text(encoding="utf-8") == "// edited by the project\n"

    assert cli.main(["typings", "--out", str(out), "--force"]) == 0
    capsys.readouterr()
    assert "export function getStx" in helper.read_text(encoding="utf-8")

    # Default output directory is ./stx-types.
    assert cli.main(["typings", "--out", str(tmp_path / "default-out")]) == 0
    capsys.readouterr()
    assert (tmp_path / "default-out" / "window-stx.d.ts").is_file()


def test_typings_reports_missing_packaged_files(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(cli._renderer, "DIST_DIR", tmp_path)
    assert cli.main(["typings", "--out", str(tmp_path / "out")]) == 2
    captured = capsys.readouterr()
    assert captured.out == ""
    assert "TypeScript files are missing" in captured.err
    assert "Reinstall streamlit-stx" in captured.err


def test_info_human_and_json(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["info"]) == 0
    out = capsys.readouterr().out
    assert f"streamlit-stx {stx.__version__}" in out
    assert "Bundled themes:   66" in out
    assert "Asset files:      3 found" in out
    assert "WARNING" not in out

    assert cli.main(["info", "--json"]) == 0
    data = json.loads(capsys.readouterr().out)
    assert data["streamlit_stx"] == stx.__version__
    assert data["themes"] == 66
    assert data["python"] == sys.version.split()[0]
    assert data["has_st_App"] is hasattr(st, "App")
    assert set(data["frontend_assets"]) == {"runtime-*.js", "kit-*.js", "style-*.css"}
    assert all(len(files) == 1 for files in data["frontend_assets"].values())
    assert len(data["components"]) == 45
    assert "filter_bar" in data["components"]
    assert "stepper" in data["components"]
    assert "bouncing_image" in data["components"]
    assert data["unrelated_stx_distribution"] is None


def test_info_warns_about_unrelated_stx_distribution(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    class FakeDist:
        version = "0.1.11"

    monkeypatch.setattr(
        cli.importlib.metadata,
        "distribution",
        lambda name: FakeDist() if name == "stx" else (_ for _ in ()).throw(AssertionError(name)),
    )
    assert cli.main(["info"]) == 0
    out = capsys.readouterr().out
    assert "unrelated PyPI package `stx` 0.1.11 is installed" in out
    assert "pip uninstall stx" in out

    assert cli.main(["info", "--json"]) == 0
    data = json.loads(capsys.readouterr().out)
    assert data["unrelated_stx_distribution"] == "0.1.11"


def test_info_warns_when_assets_are_missing(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(
        cli._renderer,
        "asset_status",
        lambda: {"kit-*.js": [], "style-*.css": ["a"], "runtime-*.js": ["b"]},
    )
    assert cli.main(["info"]) == 1
    out = capsys.readouterr().out
    assert "WARNING: missing or ambiguous assets: kit-*.js" in out
    assert "Reinstall streamlit-stx" in out


# ---------------------------------------------------------------------------
# Subprocess / module entrypoint tests
# ---------------------------------------------------------------------------


def _run_cli(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-m", "stx", *args],
        capture_output=True,
        text=True,
        check=False,
        env={**os.environ, "PYTHONIOENCODING": "utf-8"},
    )


def test_module_entrypoint_version_and_commands() -> None:
    version = _run_cli("--version")
    assert version.returncode == 0
    assert version.stdout.strip() == f"streamlit-stx {stx.__version__}"

    count = _run_cli("theme", "count")
    assert count.returncode == 0
    assert count.stdout.strip() == "66"

    exported = _run_cli("theme", "export", "nord", "--stdout")
    assert exported.returncode == 0
    assert tomllib.loads(exported.stdout)["theme"]["primaryColor"] == "#5e81ac"

    missing = _run_cli("theme", "show", "missing-theme")
    assert missing.returncode == 2
    assert "error:" in missing.stderr


def test_module_entrypoint_help_and_bad_usage() -> None:
    help_result = _run_cli("--help")
    assert help_result.returncode == 0
    assert "streamlit-stx: themes, components and app wrapper" in help_result.stdout

    bad = _run_cli("bogus-command")
    assert bad.returncode == 2
    assert "invalid choice" in bad.stderr


def test_streamlit_stx_shim_module() -> None:
    result = subprocess.run(
        [
            sys.executable,
            "-c",
            "import streamlit_stx, stx; print(streamlit_stx.main(['theme', 'count'])); "
            "print(streamlit_stx.__version__ == stx.__version__)",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr
    lines = result.stdout.strip().splitlines()
    assert lines[-2:] == ["0", "True"]
