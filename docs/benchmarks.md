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
| Date (UTC) | 2026-12-27T05:41:34Z |
| OS / platform | macOS 12.7.6, `macOS-10.16-x86_64-i386-64bit-Mach-O` |
| CPU | Intel(R) Core(TM) i7-4770HQ CPU @ 2.20GHz (x86_64) |
| Python | 3.13.5 |
| Streamlit | 1.69.0 |
| streamlit-stx | 1.1.1 |
| Run with | `.venv/bin/python scripts/benchmark.py` |

### Import time

Fresh interpreter per sample (`python -c "import ..."`), 5 samples; milliseconds.

| Import | Median | Min | Max |
| --- | ---: | ---: | ---: |
| `import streamlit` only | 401.89 ms | 396.78 ms | 417.10 ms |
| `import stx` | 419.69 ms | 404.61 ms | 431.04 ms |

`import stx` imports Streamlit first; the incremental package cost is reading
`themes.json`, module imports and registering exports (about 20 ms in this
run; the 0.1.2 run measured 409.54 ms vs 411.08 ms and the 0.1.3 run measured
425.79 ms vs 416.67 ms — machine/load noise is of the same order). `stx` has
no dependencies other than Streamlit. Re-run the script for your environment.

### Theme helpers

Best of 5 repeats in one process, microseconds per call (2,000 calls per
sample).

| Call | µs / call |
| --- | ---: |
| `stx.list_themes()` (all 66) | 70.1 µs |
| `stx.get_theme(name)` (round-robin over 66) | 47.7 µs |
| `stx.streamlit_theme_toml(name)` (round-robin over 66) | 187.4 µs |

### Script run wall time (AppTest)

`AppTest.run()` wall time, 7 runs each, milliseconds. This measures
**Python-side script execution in Streamlit's AppTest harness** — it does not
render a browser, does not download the JS bundle, and does not measure
browser paint or interaction latency.

| Script | Median | Min | Max |
| --- | ---: | ---: | ---: |
| Empty page (`st.write` only) | 185.13 ms | 178.26 ms | 271.61 ms |
| 1 `stx` component (auto-mount + 1 kit payload) | 193.45 ms | 181.66 ms | 674.10 ms |
| 10 `stx` components (auto-mount + 10 kit payloads) | 196.51 ms | 195.23 ms | 203.66 ms |
| 10 `stx` components, `STX_AUTO_MOUNT=0` | 200.83 ms | 193.09 ms | 239.27 ms |
| 10 native `st.button` widgets (baseline) | 187.53 ms | 183.41 ms | 199.69 ms |

Interpretation, carefully:

- Streamlit's own AppTest overhead dominates (empty page ≈ 185 ms). The
  incremental Python cost of mounting ten `stx` components instead of an
  empty page is ~11 ms in the median on this machine, in the same band as ten
  native `st.button` widgets (≈ 188 ms total, ~2 ms over empty).
- The **674 ms max** on the 1-component case is the recurring first-run
  cold-cache outlier (module/asset loading, JIT/page allocation noise on this
  2013-era CPU); the median is stable and the 10-component case — which
  includes the same auto-mount — shows no such max.
- With `STX_AUTO_MOUNT=0`, the median is slightly higher here (200.83 vs
  196.51 ms); the difference is noise, not a cost from enabling auto-mount.
  This benchmark does **not** show a measurable cost for auto-mounting the
  tiny runtime component in AppTest.

### Prebuilt frontend assets

Raw bytes and gzip-9 compressed bytes of the files shipped in the wheel:

| Asset | File | Raw | gzip-9 |
| --- | --- | ---: | ---: |
| CSS | `style-rytk2KyI.css` | 305,545 B | 35,643 B |
| Kit JS | `kit-C7c7gcKg.js` | 841,153 B | 205,669 B |
| Runtime JS | `runtime-CoOsfeJO.js` | 1,294 B | 598 B |
| **Total** | | **1,147,992 B** | **241,910 B** |

The kit bundle includes React 19, Radix primitives, TanStack Table, a
tree-shaken Lucide subset and all 44 component kinds. The runtime bundle has
no dependencies and no CSS. File hashes change when the frontend source
changes; sizes are for this build. (The Python-side browser-compat polyfill is
about 4.9 kB of inline text injected into the HTML shell by `stx.App` or
`stx.standard_middleware()`; it is
not part of these JS assets.)

## What is not benchmarked

- Real-browser interaction latency, first paint, or memory in Chromium (the
  Playwright E2E suite asserts behaviour and rerun counts, not timings).
- Multi-user / concurrent session throughput, network latency, or production
  load.
- Other platforms (Linux, Windows), Python versions, Streamlit versions,
  browsers, or CPU architectures.
