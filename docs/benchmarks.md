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
| Date (UTC) | 2027-01-01T10:00:30Z |
| OS / platform | macOS 12.7.6, `macOS-10.16-x86_64-i386-64bit-Mach-O` |
| CPU | Intel(R) Core(TM) i7-4770HQ CPU @ 2.20GHz (x86_64) |
| Python | 3.13.5 |
| Streamlit | 1.69.0 |
| streamlit-stx | 1.4.0 |
| Run with | `.venv/bin/python scripts/benchmark.py` |

### Import time

Fresh interpreter per sample (`python -c "import ..."`), 5 samples; milliseconds.

| Import | Median | Min | Max |
| --- | ---: | ---: | ---: |
| `import streamlit` only | 389.07 ms | 383.26 ms | 394.48 ms |
| `import stx` | 634.07 ms | 628.46 ms | 655.65 ms |

`import stx` imports Streamlit first. In this run the incremental cost was
about 245 ms because `stx` 1.2.0+ eagerly imports **FastAPI** when it is
installed to patch `FastAPI.mount` for automatic `CloudProxyMiddleware`
wiring; `stx` itself has no dependencies other than Streamlit and does not
attempt the FastAPI import when FastAPI is absent. Absolute numbers move with
machine load (the 1.3.0 run measured 1425.46 vs 928.73 ms on a loaded
machine; this 1.4.0 run measured 634.07 vs 389.07 ms), so compare the
within-run difference, not absolute milliseconds across runs. Earlier runs
without that patch measured 425.79 ms vs 416.67 ms (0.1.3) and 452.86 ms vs
413.55 ms (1.1.2). Re-run the script for your environment; run it without
FastAPI installed if you want the Streamlit-only import cost.

### Theme helpers

Best of 5 repeats in one process, microseconds per call (2,000 calls per
sample).

| Call | µs / call |
| --- | ---: |
| `stx.list_themes()` (all 66) | 69.0 µs |
| `stx.get_theme(name)` (round-robin over 66) | 46.4 µs |
| `stx.streamlit_theme_toml(name)` (round-robin over 66) | 182.5 µs |

### Script run wall time (AppTest)

`AppTest.run()` wall time, 7 runs each, milliseconds. This measures
**Python-side script execution in Streamlit's AppTest harness** — it does not
render a browser, does not download the JS bundle, and does not measure
browser paint or interaction latency.

| Script | Median | Min | Max |
| --- | ---: | ---: | ---: |
| Empty page (`st.write` only) | 194.24 ms | 193.71 ms | 276.95 ms |
| 1 `stx` component (auto-mount + 1 kit payload) | 199.26 ms | 193.34 ms | 685.59 ms |
| 10 `stx` components (auto-mount + 10 kit payloads) | 203.67 ms | 201.96 ms | 213.85 ms |
| 10 `stx` components, `STX_AUTO_MOUNT=0` | 202.0 ms | 198.86 ms | 217.78 ms |
| 10 native `st.button` widgets (baseline) | 196.37 ms | 194.61 ms | 201.08 ms |

Interpretation, carefully:

- Streamlit's own AppTest overhead dominates (empty page ≈ 194 ms). The
  incremental Python cost of mounting ten `stx` components instead of an
  empty page is ~9 ms in the median on this machine, in the same band as ten
  native `st.button` widgets (≈ 196 ms total, ~2 ms over empty). Run-to-run
  noise is comparable to these differences; absolute times were lower than
  the 09:03 UTC run on the same machine because it was less loaded.
- The **685.59 ms max** on the 1-component case is the recurring first-run
  cold-cache outlier (module/asset loading, JIT/page allocation noise on this
  2013-era CPU); the median is stable and the 10-component case — which
  includes the same auto-mount — shows no such max.
- With `STX_AUTO_MOUNT=0`, the median is essentially the same (202.0 vs
  203.67 ms); the difference is noise, not a cost from enabling auto-mount.
  This benchmark does **not** show a measurable cost for auto-mounting the
  tiny runtime component in AppTest.

### Prebuilt frontend assets

Raw bytes and gzip-9 compressed bytes of the files shipped in the wheel:

| Asset | File | Raw | gzip-9 |
| --- | --- | ---: | ---: |
| CSS | `style-uXfvRnyg.css` | 309,723 B | 36,408 B |
| Kit JS | `kit-C6mn3eLv.js` | 850,718 B | 208,279 B |
| Runtime JS | `runtime-D4Wu1e3V.js` | 1,271 B | 584 B |
| **Total** | | **1,161,712 B** | **245,271 B** |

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
  load. There are no load tests for the Streamlit session/websocket model; see
  the [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa)
  for scaling out the customer-facing UI.
- Other platforms (Linux, Windows), Python versions, Streamlit versions,
  browsers, or CPU architectures.
