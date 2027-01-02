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
| Date (UTC) | 2027-01-02T09:22:27Z |
| OS / platform | macOS 12.7.6, `macOS-10.16-x86_64-i386-64bit-Mach-O` |
| CPU | Intel(R) Core(TM) i7-4770HQ CPU @ 2.20GHz (x86_64) |
| Python | 3.13.5 |
| Streamlit | 1.69.0 |
| streamlit-stx | 1.5.2 |
| Run with | `.venv/bin/python scripts/benchmark.py` |

### Import time

Fresh interpreter per sample (`python -c "import ..."`), 5 samples; milliseconds.

| Import | Median | Min | Max |
| --- | ---: | ---: | ---: |
| `import streamlit` only | 479.46 ms | 461.18 ms | 570.48 ms |
| `import stx` | 755.63 ms | 743.49 ms | 898.71 ms |

`import stx` imports Streamlit first. In this run the incremental cost was
about 276 ms because `stx` 1.2.0+ eagerly imports **FastAPI** when it is
installed to patch `FastAPI.mount` for automatic `CloudProxyMiddleware`
wiring; `stx` itself has no dependencies other than Streamlit and does not
attempt the FastAPI import when FastAPI is absent. Absolute numbers move with
machine load (the 1.3.0 run measured 1425.46 vs 928.73 ms on a loaded
machine; the 1.4.0 run measured 634.07 vs 389.07 ms; the 1.5.0 run measured
690.62 vs 412.18 ms; the 1.5.1 run measured 624.39 vs 372.14 ms; this 1.5.2 run measured 755.63 vs 479.46 ms), so compare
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
| `stx.list_themes()` (all 66) | 76.6 µs |
| `stx.get_theme(name)` (round-robin over 66) | 52.4 µs |
| `stx.streamlit_theme_toml(name)` (round-robin over 66) | 211.3 µs |

### Script run wall time (AppTest)

`AppTest.run()` wall time, 7 runs each, milliseconds. This measures
**Python-side script execution in Streamlit's AppTest harness** — it does not
render a browser, does not download the JS bundle, and does not measure
browser paint or interaction latency.

| Script | Median | Min | Max |
| --- | ---: | ---: | ---: |
| Empty page (`st.write` only) | 222.25 ms | 218.21 ms | 326.95 ms |
| 1 `stx` component (auto-mount + 1 kit payload) | 259.67 ms | 249.80 ms | 909.14 ms |
| 10 `stx` components (auto-mount + 10 kit payloads) | 256.89 ms | 238.87 ms | 361.08 ms |
| 10 `stx` components, `STX_AUTO_MOUNT=0` | 340.64 ms | 244.61 ms | 461.39 ms |
| 10 native `st.button` widgets (baseline) | 266.90 ms | 239.62 ms | 384.69 ms |

Interpretation, carefully:

- Streamlit's own AppTest overhead dominates (empty page ≈ 222 ms). The
  incremental Python cost of mounting ten `stx` components instead of an
  empty page is about 35 ms on this machine (256.89 vs 222.25 ms; ten native
  `st.button` widgets were 266.90 ms). Run-to-run noise is comparable to
  these differences, so do not read small deltas as real costs.
- The **909.14 ms max** on the 1-component case is the recurring first-run
  cold-cache outlier (module/asset loading, JIT/page allocation noise on this
  2013-era CPU); the median is stable and the 10-component case — which
  includes the same auto-mount — shows no such max.
- With `STX_AUTO_MOUNT=0`, the median was 340.64 vs 256.89 ms, but the minimum
  values were 244.61 vs 238.87 ms and run-to-run noise on this machine reaches
  tens of milliseconds (max 461.39 ms); the benchmark does **not** show a
  measurable cost for auto-mounting the runtime component in AppTest.

### Prebuilt frontend assets

Raw bytes and gzip-9 compressed bytes of the files shipped in the wheel:

| Asset | File | Raw | gzip-9 |
| --- | --- | ---: | ---: |
| CSS | `style-DQFW8jQ8.css` | 313,152 B | 36,804 B |
| Kit JS | `kit-WUAHgQWW.js` | 861,294 B | 211,256 B |
| Runtime JS | `runtime-DpgzYloK.js` | 7,268 B | 2,537 B |
| **Total** | | **1,181,714 B** | **250,597 B** |

The kit bundle includes React 19, Radix primitives, TanStack Table, a
tree-shaken Lucide subset, all 47 frontend kinds and the generated theme
mode map. The runtime bundle has no dependencies and no CSS; in 1.5.0 it
grew from ≈ 1.3 kB to ≈ 7 kB to carry the System theme handling and native
Streamlit chrome synchronisation, and remains ≈ 7 kB in 1.5.2. File hashes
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
