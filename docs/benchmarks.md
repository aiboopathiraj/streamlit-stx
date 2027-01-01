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
| Date (UTC) | 2027-01-01T09:03:29Z |
| OS / platform | macOS 12.7.6, `macOS-10.16-x86_64-i386-64bit-Mach-O` |
| CPU | Intel(R) Core(TM) i7-4770HQ CPU @ 2.20GHz (x86_64) |
| Python | 3.13.5 |
| Streamlit | 1.69.0 |
| streamlit-stx | 1.3.0 |
| Run with | `.venv/bin/python scripts/benchmark.py` |

### Import time

Fresh interpreter per sample (`python -c "import ..."`), 5 samples; milliseconds.

| Import | Median | Min | Max |
| --- | ---: | ---: | ---: |
| `import streamlit` only | 928.73 ms | 894.68 ms | 953.77 ms |
| `import stx` | 1425.46 ms | 1388.89 ms | 1502.75 ms |

`import stx` imports Streamlit first. In this run the incremental cost was
about 497 ms because `stx` 1.2.0+ eagerly imports **FastAPI** when it is
installed to patch `FastAPI.mount` for automatic `CloudProxyMiddleware`
wiring; `stx` itself has no dependencies other than Streamlit and does not
attempt the FastAPI import when FastAPI is absent. Machine load also shifted
the absolute baseline (Streamlit-only import was 928.73 ms here vs 424.41 ms
in the previous run), so compare the within-run difference, not absolute
milliseconds across runs. Earlier runs without that patch measured 425.79 ms
vs 416.67 ms (0.1.3) and 452.86 ms vs 413.55 ms (1.1.2). Re-run the script for
your environment; run it without FastAPI installed if you want the
Streamlit-only import cost.

### Theme helpers

Best of 5 repeats in one process, microseconds per call (2,000 calls per
sample).

| Call | µs / call |
| --- | ---: |
| `stx.list_themes()` (all 66) | 127.1 µs |
| `stx.get_theme(name)` (round-robin over 66) | 94.8 µs |
| `stx.streamlit_theme_toml(name)` (round-robin over 66) | 369.4 µs |

### Script run wall time (AppTest)

`AppTest.run()` wall time, 7 runs each, milliseconds. This measures
**Python-side script execution in Streamlit's AppTest harness** — it does not
render a browser, does not download the JS bundle, and does not measure
browser paint or interaction latency.

| Script | Median | Min | Max |
| --- | ---: | ---: | ---: |
| Empty page (`st.write` only) | 404.91 ms | 395.98 ms | 597.69 ms |
| 1 `stx` component (auto-mount + 1 kit payload) | 441.33 ms | 407.13 ms | 1561.58 ms |
| 10 `stx` components (auto-mount + 10 kit payloads) | 431.16 ms | 418.36 ms | 584.67 ms |
| 10 `stx` components, `STX_AUTO_MOUNT=0` | 435.04 ms | 413.34 ms | 451.86 ms |
| 10 native `st.button` widgets (baseline) | 437.81 ms | 399.64 ms | 567.37 ms |

Interpretation, carefully:

- Streamlit's own AppTest overhead dominates (empty page ≈ 405 ms). The
  incremental Python cost of mounting ten `stx` components instead of an
  empty page is ~26 ms in the median on this machine, in the same band as ten
  native `st.button` widgets (≈ 438 ms total, ~33 ms over empty). Run-to-run
  noise is comparable to these differences; absolute times were much higher
  than the prior 08:32 UTC run on the same machine.
- The **1561.58 ms max** on the 1-component case is the recurring first-run
  cold-cache outlier (module/asset loading, JIT/page allocation noise on this
  2013-era CPU); the median is stable and the 10-component case — which
  includes the same auto-mount — shows no such max.
- With `STX_AUTO_MOUNT=0`, the median is essentially the same (435.04 vs
  431.16 ms); the difference is noise, not a cost from enabling auto-mount.
  This benchmark does **not** show a measurable cost for auto-mounting the
  tiny runtime component in AppTest.

### Prebuilt frontend assets

Raw bytes and gzip-9 compressed bytes of the files shipped in the wheel:

| Asset | File | Raw | gzip-9 |
| --- | --- | ---: | ---: |
| CSS | `style-uXfvRnyg.css` | 309,723 B | 36,408 B |
| Kit JS | `kit-C6mn3eLv.js` | 850,718 B | 208,279 B |
| Runtime JS | `runtime-QMnC3wvY.js` | 1,294 B | 600 B |
| **Total** | | **1,161,735 B** | **245,287 B** |

The kit bundle includes React 19, Radix primitives, TanStack Table, a
tree-shaken Lucide subset and all 47 frontend kinds. The runtime bundle has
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
