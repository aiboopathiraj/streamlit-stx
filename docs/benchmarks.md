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
| Date (UTC) | 2026-12-26T13:32:41Z |
| OS / platform | macOS 12.7.6, `macOS-10.16-x86_64-i386-64bit-Mach-O` |
| CPU | Intel(R) Core(TM) i7-4770HQ CPU @ 2.20GHz (x86_64) |
| Python | 3.13.5 |
| Streamlit | 1.69.0 |
| streamlit-stx | 0.1.2 |
| Run with | `.venv/bin/python scripts/benchmark.py` |

### Import time

Fresh interpreter per sample (`python -c "import ..."`), 5 samples; milliseconds.

| Import | Median | Min | Max |
| --- | ---: | ---: | ---: |
| `import streamlit` only | 409.54 ms | 398.29 ms | 414.78 ms |
| `import stx` | 411.08 ms | 406.10 ms | 415.77 ms |

`import stx` imports Streamlit first, so the difference (~1.5 ms here) is the
incremental cost of the package itself: reading `themes.json`, module imports,
and registering exports. `stx` has no dependencies other than Streamlit.
Import timings on this machine vary noticeably with cache/load state (the
earlier 0.1.1 run measured 465.66 ms vs 471.47 ms); re-run the script for your
environment.

### Theme helpers

Best of 5 repeats in one process, microseconds per call (2,000 calls per
sample).

| Call | µs / call |
| --- | ---: |
| `stx.list_themes()` (all 66) | 68.6 µs |
| `stx.get_theme(name)` (round-robin over 66) | 48.0 µs |
| `stx.streamlit_theme_toml(name)` (round-robin over 66) | 186.8 µs |

### Script run wall time (AppTest)

`AppTest.run()` wall time, 7 runs each, milliseconds. This measures
**Python-side script execution in Streamlit's AppTest harness** — it does not
render a browser, does not download the JS bundle, and does not measure
browser paint or interaction latency.

| Script | Median | Min | Max |
| --- | ---: | ---: | ---: |
| Empty page (`st.write` only) | 175.14 ms | 172.69 ms | 278.81 ms |
| 1 `stx` component (auto-mount + 1 kit payload) | 183.07 ms | 175.88 ms | 681.62 ms |
| 10 `stx` components (auto-mount + 10 kit payloads) | 184.73 ms | 181.25 ms | 195.89 ms |
| 10 `stx` components, `STX_AUTO_MOUNT=0` | 185.98 ms | 182.11 ms | 227.29 ms |
| 10 native `st.button` widgets (baseline) | 181.22 ms | 177.60 ms | 189.57 ms |

Interpretation, carefully:

- Streamlit's own AppTest overhead dominates (empty page ≈ 175 ms). The
  incremental Python cost of mounting ten `stx` components instead of an
  empty page is ~10 ms in the median on this machine, in the same band as ten
  native `st.button` widgets (≈ 181 ms total, ~6 ms over empty).
- The **682 ms max** on the 1-component case is the recurring first-run
  cold-cache outlier (module/asset loading, JIT/page allocation noise on this
  2013-era CPU); the median is stable and the 10-component case — which
  includes the same auto-mount — shows no such max.
- With `STX_AUTO_MOUNT=0`, the median is actually higher here (185.98 vs
  184.73 ms); the difference is noise, not a speed-up from disabling or
  enabling auto-mount. This benchmark does **not** show a measurable cost for
  auto-mounting the tiny runtime component in AppTest.

### Prebuilt frontend assets

Raw bytes and gzip-9 compressed bytes of the files shipped in the wheel:

| Asset | File | Raw | gzip-9 |
| --- | --- | ---: | ---: |
| CSS | `style-rytk2KyI.css` | 305,545 B | 35,643 B |
| Kit JS | `kit-C7c7gcKg.js` | 841,153 B | 205,669 B |
| Runtime JS | `runtime-Cdo1UL3U.js` | 1,294 B | 600 B |
| **Total** | | **1,147,992 B** | **241,912 B** |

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
