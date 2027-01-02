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
| Date (UTC) | 2027-01-02T08:15:12Z |
| OS / platform | macOS 12.7.6, `macOS-10.16-x86_64-i386-64bit-Mach-O` |
| CPU | Intel(R) Core(TM) i7-4770HQ CPU @ 2.20GHz (x86_64) |
| Python | 3.13.5 |
| Streamlit | 1.69.0 |
| streamlit-stx | 1.5.1 |
| Run with | `.venv/bin/python scripts/benchmark.py` |

### Import time

Fresh interpreter per sample (`python -c "import ..."`), 5 samples; milliseconds.

| Import | Median | Min | Max |
| --- | ---: | ---: | ---: |
| `import streamlit` only | 372.14 ms | 366.17 ms | 378.90 ms |
| `import stx` | 624.39 ms | 611.69 ms | 640.66 ms |

`import stx` imports Streamlit first. In this run the incremental cost was
about 252 ms because `stx` 1.2.0+ eagerly imports **FastAPI** when it is
installed to patch `FastAPI.mount` for automatic `CloudProxyMiddleware`
wiring; `stx` itself has no dependencies other than Streamlit and does not
attempt the FastAPI import when FastAPI is absent. Absolute numbers move with
machine load (the 1.3.0 run measured 1425.46 vs 928.73 ms on a loaded
machine; the 1.4.0 run measured 634.07 vs 389.07 ms; the 1.5.0 run measured
690.62 vs 412.18 ms; this 1.5.1 run measured 624.39 vs 372.14 ms), so compare
the within-run difference, not absolute milliseconds across runs. Earlier
runs without that patch measured 425.79 ms vs 416.67 ms (0.1.3) and 452.86 ms
vs 413.55 ms (1.1.2). Re-run the script for your environment; run it without
FastAPI installed if you want the Streamlit-only import cost. The runtime
asset remains larger than 1.4.0 (≈ 7 kB vs ≈ 1.3 kB) but is a browser-side
asset and is not part of Python import time.

### Theme helpers

Best of 5 repeats in one process, microseconds per call (2,000 calls per
sample).

| Call | µs / call |
| --- | ---: |
| `stx.list_themes()` (all 66) | 66.4 µs |
| `stx.get_theme(name)` (round-robin over 66) | 44.5 µs |
| `stx.streamlit_theme_toml(name)` (round-robin over 66) | 175.8 µs |

### Script run wall time (AppTest)

`AppTest.run()` wall time, 7 runs each, milliseconds. This measures
**Python-side script execution in Streamlit's AppTest harness** — it does not
render a browser, does not download the JS bundle, and does not measure
browser paint or interaction latency.

| Script | Median | Min | Max |
| --- | ---: | ---: | ---: |
| Empty page (`st.write` only) | 188.25 ms | 186.35 ms | 272.99 ms |
| 1 `stx` component (auto-mount + 1 kit payload) | 194.53 ms | 188.05 ms | 648.12 ms |
| 10 `stx` components (auto-mount + 10 kit payloads) | 199.39 ms | 196.80 ms | 203.38 ms |
| 10 `stx` components, `STX_AUTO_MOUNT=0` | 197.14 ms | 195.87 ms | 204.50 ms |
| 10 native `st.button` widgets (baseline) | 190.02 ms | 188.32 ms | 191.66 ms |

Interpretation, carefully:

- Streamlit's own AppTest overhead dominates (empty page ≈ 188 ms). The
  incremental Python cost of mounting ten `stx` components instead of an
  empty page is about 11 ms on this machine (199.39 vs 188.25 ms; ten native
  `st.button` widgets were 190.02 ms). Run-to-run noise is comparable to
  these differences, so do not read small deltas as real costs.
- The **648.12 ms max** on the 1-component case is the recurring first-run
  cold-cache outlier (module/asset loading, JIT/page allocation noise on this
  2013-era CPU); the median is stable and the 10-component case — which
  includes the same auto-mount — shows no such max.
- With `STX_AUTO_MOUNT=0`, the median is essentially the same (197.14 vs
  199.39 ms); the difference is noise, not a cost from enabling auto-mount.
  This benchmark does **not** show a measurable cost for auto-mounting the
  runtime component in AppTest.

### Prebuilt frontend assets

Raw bytes and gzip-9 compressed bytes of the files shipped in the wheel:

| Asset | File | Raw | gzip-9 |
| --- | --- | ---: | ---: |
| CSS | `style-knmj3FoZ.css` | 309,986 B | 36,434 B |
| Kit JS | `kit-DaAiy2OQ.js` | 860,994 B | 211,111 B |
| Runtime JS | `runtime-DP89s8J9.js` | 6,970 B | 2,434 B |
| **Total** | | **1,177,950 B** | **249,979 B** |

The kit bundle includes React 19, Radix primitives, TanStack Table, a
tree-shaken Lucide subset, all 47 frontend kinds and the generated theme
mode map. The runtime bundle has no dependencies and no CSS; in 1.5.0 it
grew from ≈ 1.3 kB to ≈ 7 kB to carry the System theme handling and native
Streamlit chrome synchronisation, and remains ≈ 7 kB in 1.5.1. File hashes
change when the frontend source changes; sizes are for this build. (The
Python-side browser-compat polyfill is
about 4.9 kB of inline text injected into the HTML shell by `stx.App` or
`stx.standard_middleware()`; it is
not part of these JS assets.)

## What is not benchmarked

- Real-browser interaction latency, first paint, or memory in Chromium (the
  Playwright E2E suite asserts behaviour and rerun counts, not timings).
- Multi-user / concurrent session throughput, network latency, or production
  load. There are no load tests for the Streamlit session/websocket model; see
  the [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa)
  for scaling out the customer-facing UI.
- Other platforms (Linux, Windows), Python versions, Streamlit versions,
  browsers, or CPU architectures.
