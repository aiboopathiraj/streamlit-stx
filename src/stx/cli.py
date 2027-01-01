"""Command line interface for streamlit-stx (``stx``)."""

from __future__ import annotations

import argparse
import importlib.metadata
import json
import sys
from pathlib import Path
from typing import Any

from . import __version__, _renderer, theme

EXAMPLES_AFTER_INSTALL = "python -m streamlit run your_app.py"
TYPINGS_FILES = ("window-stx.d.ts", "stx-client.ts")


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="stx",
        description="streamlit-stx: themes, components and app wrapper for Streamlit.",
    )
    parser.add_argument("--version", action="version", version=f"streamlit-stx {__version__}")
    sub = parser.add_subparsers(dest="command", metavar="COMMAND")

    theme_parser = sub.add_parser("theme", help="list, inspect, or export bundled themes")
    theme_parser.set_defaults(_theme_parser=theme_parser)
    theme_sub = theme_parser.add_subparsers(dest="theme_command", metavar="ACTION")

    list_parser = theme_sub.add_parser("list", help="list bundled themes")
    list_parser.add_argument("--source", choices=["daisyui", "curated"], help="filter by palette source")
    list_parser.add_argument("--mode", choices=["light", "dark"], help="filter by light/dark mode")
    list_parser.add_argument("--search", help="case-insensitive text search")
    list_parser.add_argument("--json", action="store_true", help="print JSON instead of a table")

    show_parser = theme_sub.add_parser("show", help="show one theme's details")
    show_parser.add_argument("name", help="theme name")
    show_parser.add_argument("--json", action="store_true", help="print full JSON record")

    export_parser = theme_sub.add_parser(
        "export", help="export a native Streamlit [theme] config.toml"
    )
    export_parser.add_argument("name", help="theme name")
    export_parser.add_argument(
        "-o",
        "--output",
        default=".streamlit/config.toml",
        help="destination file (default: .streamlit/config.toml)",
    )
    export_parser.add_argument("--force", action="store_true", help="overwrite an existing file")
    export_parser.add_argument("--stdout", action="store_true", help="print TOML instead of writing")

    theme_sub.add_parser("count", help="print the number of bundled themes")

    info_parser = sub.add_parser("info", help="show installation diagnostics")
    info_parser.add_argument("--json", action="store_true", help="print JSON")

    typings_parser = sub.add_parser(
        "typings", help="copy TypeScript declarations and browser helpers into a project"
    )
    typings_parser.add_argument(
        "--out",
        default="stx-types",
        help="destination directory (default: stx-types)",
    )
    typings_parser.add_argument(
        "--force", action="store_true", help="overwrite existing files"
    )

    return parser


def _print_table(headers: list[str], rows: list[list[str]]) -> None:
    widths = [len(h) for h in headers]
    for row in rows:
        for i, cell in enumerate(row):
            widths[i] = max(widths[i], len(cell))
    lines = ["  ".join(h.ljust(widths[i]) for i, h in enumerate(headers)).rstrip()]
    lines.append("  ".join("-" * w for w in widths))
    for row in rows:
        lines.append("  ".join(cell.ljust(widths[i]) for i, cell in enumerate(row)).rstrip())
    print("\n".join(lines))


def _theme_list(args: argparse.Namespace) -> int:
    items = theme.list_themes(source=args.source, mode=args.mode, search=args.search)
    if args.json:
        print(json.dumps(items, indent=2))
        return 0
    if not items:
        print("No themes matched.", file=sys.stderr)
        return 1
    rows = [
        [t["name"], t["mode"], t["source"], t["category"], t["label"]]
        for t in items
    ]
    _print_table(["NAME", "MODE", "SOURCE", "CATEGORY", "LABEL"], rows)
    print(f"\n{len(items)} theme(s). Use `stx theme show NAME` or `stx theme export NAME`.")
    return 0


def _theme_show(args: argparse.Namespace) -> int:
    record = theme.get_theme(args.name)
    if args.json:
        print(json.dumps(record, indent=2))
        return 0
    print(f"{record['name']} — {record['label']}")
    print(f"  source:      {record['source']}")
    print(f"  mode:        {record['mode']}")
    print(f"  category:    {record['category']}")
    print(f"  description: {record.get('description', '')}")
    print(f"  font body:   {record.get('font_body')}")
    print(f"  font heading:{record.get('font_heading')}")
    print(f"  radius:      {record.get('radius')}")
    print("  tokens:")
    for key, value in record.get("tokens", {}).items():
        print(f"    {key}: {value}")
    print("\nNative Streamlit theme (`.streamlit/config.toml`):\n")
    print(theme.streamlit_theme_toml(record["name"]).rstrip())
    return 0


def _theme_export(args: argparse.Namespace) -> int:
    if args.stdout:
        sys.stdout.write(theme.streamlit_theme_toml(args.name))
        return 0
    target = Path(args.output)
    written = theme.write_streamlit_theme(args.name, target, force=args.force)
    print(f"Wrote native Streamlit theme '{args.name}' to {written}")
    print("Restart Streamlit after editing config.toml: `" + EXAMPLES_AFTER_INSTALL + "`")
    return 0


def _unrelated_stx_distribution() -> str | None:
    """Return the version of the unrelated PyPI ``stx`` package if installed.

    The framework is published as ``streamlit-stx`` and imports as ``stx``.
    A different project named ``stx`` (STX Language) also installs a top-level
    ``stx`` module, so having both distributions in one environment is unsafe.
    """
    try:
        dist = importlib.metadata.distribution("stx")
    except importlib.metadata.PackageNotFoundError:
        return None
    return str(dist.version)


def _info(args: argparse.Namespace) -> int:
    try:
        import streamlit as st

        streamlit_version = getattr(st, "__version__", "unknown")
        has_app = hasattr(st, "App")
    except Exception as exc:  # pragma: no cover - broken environment
        streamlit_version = f"unavailable ({exc})"
        has_app = False
    assets = _renderer.asset_status()
    stx_dist = _unrelated_stx_distribution()
    data: dict[str, Any] = {
        "streamlit_stx": __version__,
        "python": sys.version.split()[0],
        "streamlit": streamlit_version,
        "has_st_App": has_app,
        "themes": theme.theme_count(),
        "frontend_assets": assets,
        "asset_dir": str(_renderer.DIST_DIR),
        "components": sorted(_renderer_components()),
        "unrelated_stx_distribution": stx_dist,
    }
    if args.json:
        print(json.dumps(data, indent=2))
        return 0
    print(f"streamlit-stx {data['streamlit_stx']}")
    print(f"  Python:           {data['python']}")
    print(f"  Streamlit:        {data['streamlit']} (st.App available: {data['has_st_App']})")
    print(f"  Bundled themes:   {data['themes']}")
    print(f"  Frontend assets:  {data['asset_dir']}")
    if stx_dist is not None:
        print(
            f"  WARNING: unrelated PyPI package `stx` {stx_dist} is installed. "
            "It shares the `stx` import name with `streamlit-stx`."
        )
        print("  Uninstall it with `pip uninstall stx` and keep only `streamlit-stx`.")
    missing = [pattern for pattern, files in assets.items() if len(files) != 1]
    if missing:
        print(f"  WARNING: missing or ambiguous assets: {', '.join(missing)}")
        print("  Reinstall streamlit-stx (the wheel ships prebuilt assets).")
        return 1
    total = sum(len(v) for v in assets.values())
    print(f"  Asset files:      {total} found")
    return 0


def _typings(args: argparse.Namespace) -> int:
    source_dir = Path(_renderer.DIST_DIR)
    missing = [name for name in TYPINGS_FILES if not (source_dir / name).is_file()]
    if missing:
        raise FileNotFoundError(
            f"packaged TypeScript files are missing: {', '.join(missing)}. "
            "Reinstall streamlit-stx (the wheel ships them)."
        )
    destination = Path(args.out)
    targets = [destination / name for name in TYPINGS_FILES]
    if not args.force:
        for target in targets:
            if target.exists():
                raise FileExistsError(
                    f"{target} already exists. Pass --force to overwrite it."
                )
    destination.mkdir(parents=True, exist_ok=True)
    for target, name in zip(targets, TYPINGS_FILES, strict=True):
        target.write_text(
            (source_dir / name).read_text(encoding="utf-8"), encoding="utf-8"
        )
    print(f"Copied TypeScript declarations to {targets[0]}")
    print(f"Copied browser helpers to {targets[1]}")
    print(
        f'Add "{args.out}" to tsconfig.json "include", '
        f'then import from "{args.out}/stx-client".'
    )
    return 0


def _renderer_components() -> list[str]:
    from .components import __all__ as component_names

    return list(component_names)


def main(argv: list[str] | None = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(argv)
    if args.command is None:
        parser.print_help()
        return 0
    try:
        if args.command == "theme":
            if args.theme_command == "list":
                return _theme_list(args)
            if args.theme_command == "show":
                return _theme_show(args)
            if args.theme_command == "export":
                return _theme_export(args)
            if args.theme_command == "count":
                print(theme.theme_count())
                return 0
            args._theme_parser.print_help()
            return 0
        if args.command == "info":
            return _info(args)
        if args.command == "typings":
            return _typings(args)
    except KeyError as exc:
        print(f"error: {exc.args[0] if exc.args else exc}", file=sys.stderr)
        return 2
    except (ValueError, FileExistsError, OSError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    parser.print_help()
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
