#!/usr/bin/env python3
"""Measure real performance numbers for streamlit-stx.

Run from the repository root with the dev environment::

    .venv/bin/python scripts/benchmark.py
    .venv/bin/python scripts/benchmark.py --json

Everything printed here is measured on this machine at run time. Numbers vary
by machine, Python/Streamlit version and load; docs/benchmarks.md records one
dated run with its environment. Nothing is hard-coded.
"""

from __future__ import annotations

import argparse
import gzip
import json
import os
import platform
import statistics
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "src" / "stx" / "frontend" / "dist"


def _median_ms(samples: list[float]) -> dict[str, float]:
    return {
        "median_ms": round(statistics.median(samples), 2),
        "min_ms": round(min(samples), 2),
        "max_ms": round(max(samples), 2),
        "runs": len(samples),
    }


def bench_import(module: str, runs: int) -> dict[str, float]:
    """Cold-ish interpreter import time, measured in fresh subprocesses."""
    code = (
        "import time; t = time.perf_counter(); "
        f"import {module}; "
        "print(time.perf_counter() - t)"
    )
    samples: list[float] = []
    for _ in range(runs):
        out = subprocess.check_output([sys.executable, "-c", code], text=True)
        samples.append(float(out.strip()) * 1000.0)
    return _median_ms(samples)


def bench_theme_calls(calls: int) -> dict[str, float]:
    """Microbenchmark theme helpers in one process (best of 5 repeats)."""
    import stx

    names = stx.theme_names()
    results: dict[str, list[float]] = {
        "list_themes_all": [],
        "get_theme": [],
        "streamlit_theme_toml": [],
    }
    for _ in range(5):
        t0 = time.perf_counter()
        for _ in range(calls):
            stx.list_themes()
        results["list_themes_all"].append((time.perf_counter() - t0) / calls * 1e6)

        t0 = time.perf_counter()
        for i in range(calls):
            stx.get_theme(names[i % len(names)])
        results["get_theme"].append((time.perf_counter() - t0) / calls * 1e6)

        t0 = time.perf_counter()
        for i in range(calls):
            stx.streamlit_theme_toml(names[i % len(names)])
        results["streamlit_theme_toml"].append((time.perf_counter() - t0) / calls * 1e6)

    return {
        name: {"us_per_call": round(min(values), 1)}
        for name, values in results.items()
    }


APPTEST_SCRIPTS: dict[str, str] = {
    "empty page (st.write only)": """
import streamlit as st
st.write("hello")
""",
    "1 stx component (auto-mount + 1 kit payload)": """
import stx
stx.button("Go", key="go")
""",
    "10 stx components (auto-mount + 10 kit payloads)": """
import stx
for i in range(10):
    stx.button(f"Go {i}", key=f"go_{i}")
""",
    "10 stx components, auto-mount disabled (STX_AUTO_MOUNT=0)": """
import stx
for i in range(10):
    stx.button(f"Go {i}", key=f"go_{i}")
""",
    "10 native st.button widgets (baseline)": """
import streamlit as st
for i in range(10):
    st.button(f"Go {i}", key=f"go_{i}")
""",
}


def bench_apptest(runs: int) -> dict[str, dict[str, float]]:
    """Time AppTest.run() for fresh test scripts (Python-side only, no browser)."""
    from streamlit.testing.v1 import AppTest

    out: dict[str, dict[str, float]] = {}
    for label, script in APPTEST_SCRIPTS.items():
        samples: list[float] = []
        for _ in range(runs):
            if "auto-mount disabled" in label:
                os.environ["STX_AUTO_MOUNT"] = "0"
            else:
                os.environ.pop("STX_AUTO_MOUNT", None)
            at = AppTest.from_string(script)
            t0 = time.perf_counter()
            at.run()
            samples.append((time.perf_counter() - t0) * 1000.0)
            if at.exception:
                raise SystemExit(f"AppTest script failed: {label}: {at.exception}")
        os.environ.pop("STX_AUTO_MOUNT", None)
        out[label] = _median_ms(samples)
    return out


def bench_assets() -> dict[str, Any]:
    assets: dict[str, Any] = {}
    for pattern, label in (
        ("style-*.css", "css"),
        ("kit-*.js", "kit_js"),
        ("runtime-*.js", "runtime_js"),
    ):
        matches = sorted(DIST.glob(pattern))
        if len(matches) != 1:
            raise SystemExit(f"expected exactly one {pattern} in {DIST}, found {len(matches)}")
        path = matches[0]
        raw = path.read_bytes()
        assets[label] = {
            "file": path.name,
            "bytes": len(raw),
            "gzip_bytes": len(gzip.compress(raw, compresslevel=9)),
        }
    assets["total"] = {
        "bytes": sum(v["bytes"] for k, v in assets.items() if k != "total"),
        "gzip_bytes": sum(v["gzip_bytes"] for k, v in assets.items() if k != "total"),
    }
    return assets


def environment() -> dict[str, str]:
    import streamlit

    import stx

    env = {
        "date_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "python": platform.python_version(),
        "streamlit": getattr(streamlit, "__version__", "unknown"),
        "streamlit_stx": stx.__version__,
        "platform": platform.platform(),
        "machine": platform.machine(),
        "processor": platform.processor() or "unknown",
    }
    try:
        env["cpu"] = subprocess.check_output(
            ["sysctl", "-n", "machdep.cpu.brand_string"], text=True
        ).strip()
    except Exception:
        try:
            with open("/proc/cpuinfo", encoding="utf-8") as fh:
                for line in fh:
                    if line.lower().startswith("model name"):
                        env["cpu"] = line.split(":", 1)[1].strip()
                        break
        except Exception:
            pass
    return env


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="print JSON only")
    parser.add_argument("--import-runs", type=int, default=5)
    parser.add_argument("--apptest-runs", type=int, default=7)
    parser.add_argument("--theme-calls", type=int, default=2000)
    args = parser.parse_args()

    results: dict[str, Any] = {
        "environment": environment(),
        "imports": {
            "import_streamlit_only": bench_import("streamlit", args.import_runs),
            "import_stx": bench_import("stx", args.import_runs),
        },
        "theme_api": bench_theme_calls(args.theme_calls),
        "apptest_run": bench_apptest(args.apptest_runs),
        "prebuilt_assets": bench_assets(),
    }

    if args.json:
        print(json.dumps(results, indent=2))
        return 0

    env = results["environment"]
    print("Environment")
    for key in ("date_utc", "python", "streamlit", "streamlit_stx", "platform", "machine", "cpu"):
        if key in env:
            print(f"  {key}: {env[key]}")

    print("\nImport time (fresh interpreter per run; ms)")
    for name, stats in results["imports"].items():
        print(
            f"  {name}: median {stats['median_ms']} ms "
            f"(min {stats['min_ms']}, max {stats['max_ms']}, n={stats['runs']})"
        )

    print("\nTheme helpers (microseconds per call, best of 5)")
    for name, stats in results["theme_api"].items():
        print(f"  {name}: {stats['us_per_call']} us")

    print("\nAppTest.run() wall time (Python-side only; ms)")
    for name, stats in results["apptest_run"].items():
        print(
            f"  {name}: median {stats['median_ms']} ms "
            f"(min {stats['min_ms']}, max {stats['max_ms']}, n={stats['runs']})"
        )

    print("\nPrebuilt frontend assets (raw / gzip-9)")
    for key, asset in results["prebuilt_assets"].items():
        if key == "total":
            print(f"  total: {asset['bytes']:,} B / {asset['gzip_bytes']:,} B")
        else:
            print(
                f"  {key}: {asset['file']} {asset['bytes']:,} B / {asset['gzip_bytes']:,} B"
            )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
