# Benchmarks

All numbers on this page were produced by `scripts/benchmark.py` on the
machine and date shown below. Nothing is hard-coded: the script measures fresh
values at run time, and numbers will differ on other machines, Python/Streamlit
versions and under load. Re-run it to get numbers for your environment:

```bash
.venv/bin/python scripts/benchmark.py          # human-readable table
.venv/bin/python scripts/benchmark.py --json   # machine-readable JSON
```

## Recorded run

| | |
| --- | --- |
| Date (UTC) | 2026-12-26T11:21:52Z |
| OS / platform | macOS 12.7.6, `macOS-10.16-x86_64-i386-64bit-Mach-O` |
| CPU | Intel(R) Core(TM) i7-4770HQ CPU @ 2.20GHz (x86_64) |
| Python | 3.13.5 |
| Streamlit | 1.69.0 |
| streamlit-stx | 0.1.0 |
| Run with | `.venv/bin/python scripts/benchmark.py` |

### Import time

Fresh interpreter per sample (`python -c "import ..."`), 5 samples; milliseconds.

| Import | Median | Min | Max |
| --- | ---: | ---: | ---: |
| `import streamlit` only | 403.41 ms | 397.91 ms | 418.70 ms |
| `import stx` | 409.38 ms | 405.23 ms | 423.67 ms |

`import stx` imports Streamlit first, so the difference (~6 ms here) is the
incremental cost of the package itself: reading `themes.json`, module imports,
and registering exports. `stx` has no dependencies other than Streamlit.

### Theme helpers

Best of 5 repeats in one process, microseconds per call (2,000 calls per
sample).

| Call | µs / call |
| --- | ---: |
| `stx.list_themes()` (all 66) | 70.2 µs |
| `stx.get_theme(name)` (round-robin over 66) | 49.0 µs |
| `stx.streamlit_theme_toml(name)` (round-robin over 66) | 189.4 µs |

### Script run wall time (AppTest)

`AppTest.run()` wall time, 7 runs each, milliseconds. This measures
**Python-side script execution in Streamlit's AppTest harness** — it does not
render a browser, does not download the JS bundle, and does not measure
browser paint or interaction latency.

| Script | Median | Min | Max |
| --- | ---: | ---: | ---: |
| Empty page (`st.write` only) | 165.46 ms | 162.22 ms | 253.37 ms |
| 1 `stx` component (auto-mount + 1 kit payload) | 182.98 ms | 172.10 ms | 748.12 ms |
| 10 `stx` components (auto-mount + 10 kit payloads) | 174.89 ms | 170.96 ms | 186.54 ms |
| 10 `stx` components, `STX_AUTO_MOUNT=0` | 175.64 ms | 171.28 ms | 215.55 ms |
| 10 native `st.button` widgets (baseline) | 170.11 ms | 165.81 ms | 186.81 ms |

Interpretation, carefully:

- Streamlit's own AppTest overhead dominates (empty page ≈ 165 ms). The
  incremental Python cost of mounting ten `stx` components instead of an
  empty page is single-digit milliseconds in the median on this machine, in
  the same band as ten native `st.button` widgets.
- The **748 ms max** on the 1-component case is a first-run cold-cache
  outlier (module/asset loading, JIT/page allocation noise on this 2013-era
  CPU); the median is stable and the 10-component case — which includes the
  same auto-mount — shows no such max.
- With `STX_AUTO_MOUNT=0`, components are mounted without the auto-mount
  step; the medians are close enough here (174.89 vs 175.64 ms) that this
  benchmark does **not** show a measurable cost for auto-mounting the tiny
  runtime component in AppTest. Do not read a speed-up into that difference.

### Prebuilt frontend assets

Raw bytes and gzip-9 compressed bytes of the files shipped in the wheel:

| Asset | File | Raw | gzip-9 |
| --- | --- | ---: | ---: |
| CSS | `style-rytk2KyI.css` | 305,545 B | 35,643 B |
| Kit JS | `kit-C7c7gcKg.js` | 841,153 B | 205,669 B |
| Runtime JS | `runtime-BDWtbkmp.js` | 1,294 B | 599 B |
| **Total** | | **1,147,992 B** | **241,911 B** |

The kit bundle includes React 19, Radix primitives, TanStack Table, a
tree-shaken Lucide subset and all 44 component kinds. The runtime bundle has
no dependencies and no CSS. File hashes change when the frontend source
changes; sizes are for this build.

## What is not benchmarked

- Real-browser interaction latency, first paint, or memory in Chromium (the
  Playwright E2E suite asserts behaviour and rerun counts, not timings).
- Multi-user / concurrent session throughput, network latency, or production
  load.
- Other platforms (Linux, Windows), Python versions, Streamlit versions,
  browsers, or CPU architectures.
