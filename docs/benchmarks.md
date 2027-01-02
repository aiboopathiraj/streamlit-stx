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
| Date (UTC) | 2027-01-02T04:28:12Z |
| OS / platform | macOS 12.7.6, `macOS-10.16-x86_64-i386-64bit-Mach-O` |
| CPU | Intel(R) Core(TM) i7-4770HQ CPU @ 2.20GHz (x86_64) |
| Python | 3.13.5 |
| Streamlit | 1.69.0 |
| streamlit-stx | 1.5.0 |
| Run with | `.venv/bin/python scripts/benchmark.py` |

### Import time

Fresh interpreter per sample (`python -c "import ..."`), 5 samples; milliseconds.

| Import | Median | Min | Max |
| --- | ---: | ---: | ---: |
| `import streamlit` only | 412.18 ms | 407.29 ms | 446.98 ms |
| `import stx` | 690.62 ms | 678.23 ms | 733.25 ms |

`import stx` imports Streamlit first. In this run the incremental cost was
about 278 ms because `stx` 1.2.0+ eagerly imports **FastAPI** when it is
installed to patch `FastAPI.mount` for automatic `CloudProxyMiddleware`
wiring; `stx` itself has no dependencies other than Streamlit and does not
attempt the FastAPI import when FastAPI is absent. Absolute numbers move with
machine load (the 1.3.0 run measured 1425.46 vs 928.73 ms on a loaded
machine; the 1.4.0 run measured 634.07 vs 389.07 ms; this 1.5.0 run measured
690.62 vs 412.18 ms), so compare the within-run difference, not absolute
milliseconds across runs. Earlier runs without that patch measured
425.79 ms vs 416.67 ms (0.1.3) and 452.86 ms vs 413.55 ms (1.1.2). Re-run
the script for your environment; run it without FastAPI installed if you
want the Streamlit-only import cost. The 1.5.0 runtime asset is larger
(≈ 7 kB vs ≈ 1.3 kB in 1.4.0) but is a browser-side asset and is not part
of Python import time.

### Theme helpers

Best of 5 repeats in one process, microseconds per call (2,000 calls per
sample).

| Call | µs / call |
| --- | ---: |
| `stx.list_themes()` (all 66) | 72.8 µs |
| `stx.get_theme(name)` (round-robin over 66) | 47.3 µs |
| `stx.streamlit_theme_toml(name)` (round-robin over 66) | 186.8 µs |

### Script run wall time (AppTest)

`AppTest.run()` wall time, 7 runs each, milliseconds. This measures
**Python-side script execution in Streamlit's AppTest harness** — it does not
render a browser, does not download the JS bundle, and does not measure
browser paint or interaction latency.

| Script | Median | Min | Max |
| --- | ---: | ---: | ---: |
| Empty page (`st.write` only) | 216.84 ms | 204.3 ms | 288.22 ms |
| 1 `stx` component (auto-mount + 1 kit payload) | 208.68 ms | 205.14 ms | 719.27 ms |
| 10 `stx` components (auto-mount + 10 kit payloads) | 214.5 ms | 211.18 ms | 225.61 ms |
| 10 `stx` components, `STX_AUTO_MOUNT=0` | 212.03 ms | 209.37 ms | 278.74 ms |
| 10 native `st.button` widgets (baseline) | 207.81 ms | 204.99 ms | 217.82 ms |

Interpretation, carefully:

- Streamlit's own AppTest overhead dominates (empty page ≈ 217 ms). The
  incremental Python cost of mounting ten `stx` components instead of an
  empty page is within noise on this machine (−2.3 ms median; ten native
  `st.button` widgets were 207.81 ms, ~9 ms under empty). Run-to-run noise is
  comparable to these differences, so do not read small deltas as real costs.
- The **719.27 ms max** on the 1-component case is the recurring first-run
  cold-cache outlier (module/asset loading, JIT/page allocation noise on this
  2013-era CPU); the median is stable and the 10-component case — which
  includes the same auto-mount — shows no such max.
- With `STX_AUTO_MOUNT=0`, the median is essentially the same (212.03 vs
  214.5 ms); the difference is noise, not a cost from enabling auto-mount.
  This benchmark does **not** show a measurable cost for auto-mounting the
  runtime component in AppTest.

### Prebuilt frontend assets

Raw bytes and gzip-9 compressed bytes of the files shipped in the wheel:

| Asset | File | Raw | gzip-9 |
| --- | --- | ---: | ---: |
| CSS | `style-Ca9j8qQD.css` | 309,752 B | 36,413 B |
| Kit JS | `kit-F0Q90yzu.js` | 859,377 B | 210,675 B |
| Runtime JS | `runtime-DsrySKjN.js` | 6,970 B | 2,434 B |
| **Total** | | **1,176,099 B** | **249,522 B** |

The kit bundle includes React 19, Radix primitives, TanStack Table, a
tree-shaken Lucide subset, all 47 frontend kinds and the generated theme
mode map. The runtime bundle has no dependencies and no CSS; in 1.5.0 it
grew from ≈ 1.3 kB to ≈ 7 kB to carry the System theme handling and native
Streamlit chrome synchronisation. File hashes change when the frontend
source changes; sizes are for this build. (The Python-side browser-compat polyfill is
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
