# Development guide

Everything needed to set up, test, change and package `streamlit-stx`.

- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Test and lint commands](#test-and-lint-commands)
- [Repository conventions](#repository-conventions)
- [Frontend build pipeline](#frontend-build-pipeline)
- [Theme pipeline](#theme-pipeline)
- [Adding a component](#adding-a-component)
- [Zero-call auto-mount: how to test changes](#zero-call-auto-mount-how-to-test-changes)
- [Real-browser E2E suite](#real-browser-e2e-suite)
- [Benchmarks](#benchmarks)
- [Packaging a release](#packaging-a-release)
- [Manual verification (no CI/CD)](#manual-verification-no-cicd)

## Prerequisites

- Python 3.11+ (3.13.5 was used for 1.5.2).
- Node.js 24 + pnpm 11 — **only** if you change the frontend. Users never need
  Node: compiled assets live in `src/stx/frontend/dist/` and ship in the wheel.
- Google Chrome / Chromium — only for the Playwright E2E suite.
- FastAPI is in the `dev` extra for the FastAPI mounting example and tests.

## Setup

With [uv](https://docs.astral.sh/uv/) (used for the recorded run):

```bash
uv venv .venv
uv pip install --python .venv/bin/python -e ".[dev]"
# if you only changed Python and Streamlit is already installed:
uv pip install --python .venv/bin/python -e . --no-deps
```

Or with pip:

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -e ".[dev]"
```

Frontend dependencies (dev only):

```bash
cd src/stx/frontend
pnpm install
```

## Test and lint commands

Run from the repository root:

```bash
.venv/bin/ruff check src tests scripts examples cookbook   # lint (line length 100, rules E,F,I,UP,B; E501 ignored)
.venv/bin/python -m mypy src/stx                     # PEP 561 inline annotations / public surface
.venv/bin/pytest -q                                  # 263 tests (3 callable-entrypoint tests skip on Streamlit < 1.69)
node tests/e2e/run.mjs                               # 26 real-browser Playwright scenarios
.venv/bin/python scripts/benchmark.py                # real timings + asset sizes
```

Frontend (from `src/stx/frontend`):

```bash
pnpm typecheck    # tsc --noEmit (strict), includes types/window-stx.typecheck.ts
pnpm test         # vitest run: 13 files, 240 tests
pnpm build        # builds kit + runtime bundles, copies type files into dist/
```

Run the examples:

```bash
.venv/bin/streamlit run examples/quickstart.py
.venv/bin/streamlit run examples/showcase.py
.venv/bin/streamlit run examples/multipage/app.py     # native st.navigation + st.Page
.venv/bin/streamlit run examples/showcase_asgi.py     # Streamlit parent: streamlit_app.mount("/", api) (ASGI discovery 1.60+)
.venv/bin/python examples/showcase_asgi.py            # same app without `streamlit run` (1.60+)
.venv/bin/python examples/api_app.py                  # stx.App standalone (not `streamlit run`)
PYTHONPATH=. .venv/bin/uvicorn examples.api_app:api --port 8501       # FastAPI mount (callable, 1.69+)
PYTHONPATH=. .venv/bin/uvicorn examples.showcase_api:api --port 8501  # showcase + FastAPI (1.60+)
PYTHONPATH=. .venv/bin/uvicorn examples.showcase_asgi:app --port 8503 # reverse topology, no `streamlit run` (1.60+)
PYTHONPATH=. .venv/bin/uvicorn examples.multipage.api:api --port 8502 # multipage + FastAPI (1.60+)
```

Swagger UI lives at `/docs` on both topologies: `api.mount("/", streamlit_app)`
in the FastAPI-parent examples (`showcase_api.py`, `multipage/api.py`) and
`streamlit_app.mount("/", api)` in the Streamlit-parent example
(`showcase_asgi.py`). On Streamlit Community Cloud the public URL is
`/~/+/docs` (the root `/docs` returns the Cloud shell). Since 1.2.0 both
mount topologies attach `CloudProxyMiddleware` automatically, so stock
FastAPI `/docs` loads `/~/+/openapi.json`, sends "Try it out" requests to
`/~/+/api/...` and bridges `?access_token=` into `Authorization: Bearer`
(see [`community-cloud.md`](community-cloud.md) and
[`fastapi-auth.md`](fastapi-auth.md)); the manual prefix-aware recipe is only
needed for custom docs HTML.

## Repository conventions

- **Public API** lives in `stx/__init__.py`; keep `__all__` in sync and update
  `tests/test_components.py::test_public_component_exports` and
  `tests/test_theme.py::test_public_exports` when adding names. The
  `stx.types` payload definitions are re-exported as `stx.types` but are
  intentionally **not** in `stx.__all__` (the top-level count stays 77).
- **Typing** — `src/stx/py.typed` marks the package as typed; keep public
  annotations accurate and run `mypy src/stx`. Add or update `TypedDict`/
  `Literal` payloads in `src/stx/types.py` when a stable public dict shape
  changes, and keep `tests/typing/valid_consumer.py` /
  `invalid_consumer.py` in sync. The browser runtime declarations live in
  `src/stx/frontend/types/window-stx.d.ts` (ambient `window.stx`) and
  `stx-client.ts` (`getStx()`, `onStxThemeChange()`); both are copied to
  `dist/` by `pnpm build` and shipped so `stx typings` can distribute them.
  `types/window-stx.typecheck.ts` holds positive and `@ts-expect-error`
  checks run by `pnpm typecheck`.
- **Components** are thin Python wrappers around `_renderer.mount()`. Validate
  arguments eagerly (`TypeError` for wrong types, `ValueError` for invalid
  enum-like values). Stateful controls use `_stateful()` which passes one
  `state={state_key: initial}` and a `state_callbacks` entry. Triggers go in
  `triggers={event: callback}`; pass `None` callbacks so the event is always
  registered and advertised in `events`.
- **Callback arity** is handled by `invoke_callback()`; never call user
  callbacks directly.
- **Private mount keys** are produced by `mount_key_for()`; don't hand-build
  `_stx_…` keys in wrappers.
- **Frontend** components live in `src/stx/frontend/src/components/*.tsx` and
  consume `useStx()`, `useStxState()`, `useStxLocal()`, `useTrigger()` from
  `@/lib/bridge`. Use `cn()` from `@/lib/utils`, Radix primitives from
  `radix-ui`, icons from `@/lib/icons`, and the semantic Tailwind color tokens
  (`bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, …) so
  every theme restyles components automatically.
- **Generated files** — do not hand-edit: `src/stx/themes.json`,
  `src/stx/frontend/src/generated/themes.css`,
  `src/stx/frontend/src/generated/themes.ts`,
  `src/stx/frontend/src/generated/themeModes.ts`, and everything in
  `src/stx/frontend/dist/`.
- **Production define** — both `vite.config.ts` and `scripts/build.mjs` must
  keep `define: { "process.env.NODE_ENV": "\"production\"" }` so React is
  built in production mode.
- **Tests skip gracefully without examples** — `tests/test_examples.py` skips
  when `examples/` is absent (for example from an sdist); keep it that way.
- **Style** — `ruff check` must be clean on `src`, `tests`, `scripts` and
  `examples`; `scripts/vendor` is excluded (vendored MIT code).
- **Scaling docs** — production topology, the customer-facing SaaS boundary and
  the MVP → TypeScript SPA migration path live in
  `docs/product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa`;
  link there from other docs instead of duplicating the guidance.

## Frontend build pipeline

```bash
cd src/stx/frontend
pnpm build
```

`package.json`'s `build` runs `node scripts/build.mjs`, which performs two
Vite builds and a copy step:

1. **Kit bundle** (`vite.config.ts`): library build of `src/kit.tsx` into
   `dist/` — emits `kit-[hash].js` and `style-[hash].css` (Tailwind 4 via
   `@tailwindcss/vite` + DaisyUI 5 plugin + generated theme CSS). `emptyOutDir:
   true` wipes `dist/` first.
2. **Runtime bundle** (inline config): library build of `src/runtime.ts` into
   the same `dist/` (`emptyOutDir: false`) — emits `runtime-[hash].js` with no
   CSS and no dependencies.
3. **Type files**: copies `types/window-stx.d.ts` and `types/stx-client.ts`
   into `dist/` for `stx typings` and browser projects.

Python never hard-codes hashes: `_renderer.py` resolves `style-*.css`,
`kit-*.js`, `runtime-*.js` by glob inside the manifest's `asset_dir`. Commit
the rebuilt `dist/` files together with the source change; confirm that a
second `pnpm build` leaves `git status` clean (`source(none)` below makes the
build independent of whether `dist/` already exists).

`src/styles.css` imports Tailwind with `@import "tailwindcss" source(none);`
and explicitly scans only `./**/*.{ts,tsx}`. Keep `source(none)`: Tailwind's
automatic source detection respects `.gitignore`, and because `dist/` is
committed (not ignored), auto-detection would otherwise scan the existing
`dist/kit-*.js` bundle on the next build and pull utility names out of
`tailwind-merge`/component strings, producing a different, larger CSS file
depending on whether `dist/` already exists. With `source(none)` the build is
reproducible with or without an existing `dist/`.

`pnpm dev` runs `vite build --watch` on the kit bundle only (there is no hot
reload; rerun `pnpm build` for the runtime after edits).

## Theme pipeline

`scripts/generate_themes.py` builds the theme registry from two inputs:

- `src/stx/frontend/node_modules/daisyui/theme/*.css` — DaisyUI 5 built-in
  themes (35).
- `scripts/vendor/pydataui_theme.py` — curated palettes vendored from
  PyDataUI (MIT, build-time only, 31).

It writes:

- `src/stx/themes.json` — Python registry (full tokens, daisy values, preview
  colours, description, fonts, radius). `theme.py` loads it read-only.
- `src/stx/frontend/src/generated/themes.css` — `[data-stx-theme="name"]`
  blocks with DaisyUI tokens plus derived shadcn-style semantic tokens.
- `src/stx/frontend/src/generated/themes.ts` — `THEMES`, `THEME_MAP`,
  `DEFAULT_THEME` for the picker/preview UI.
- `src/stx/frontend/src/generated/themeModes.ts` — `THEME_MODES`, mapping each
  bundled palette to `"light"` or `"dark"` for native Streamlit chrome
  synchronisation (`lib/nativeTheme.ts`).

Workflow for a theme change:

```bash
# 1. install frontend deps (provides daisyui/theme/*.css)
cd src/stx/frontend && pnpm install && cd ../../..
# 2. (optional) edit scripts/vendor/pydataui_theme.py or script derivation
.venv/bin/python scripts/generate_themes.py
# 3. rebuild the frontend so dist/ picks up themes.css
cd src/stx/frontend && pnpm typecheck && pnpm test && pnpm build
```

The script also accepts `--daisyui-dir`, `--vendor`, `--out-json`, `--out-css`,
`--out-ts` and `--out-modes` (theme mode map). The current build generates 66
themes (35 DaisyUI + 31 curated). If you add or remove themes, update the counts asserted in
`tests/test_theme.py`, the frontend theme tests, the E2E theme picker
expectations, and the numbers in `README.md` / `docs/theming.md` /
`docs/benchmarks.md`.

## Adding a component

1. **Frontend**: add `XKit` in the appropriate
   `src/stx/frontend/src/components/*.tsx` file, reading `props` / `events` via
   `useStx()`. Register it in `KIT_REGISTRY` in `src/app.tsx`. Add a Vitest +
   Testing Library test in the matching `*.test.tsx` file.
2. **Python**: add the wrapper in `src/stx/components.py` using
   `_renderer.mount()`, and append the name to `components.__all__`. Export it
   from `src/stx/__init__.py` and `__all__`.
3. **Tests**: Python payload/validation tests in `tests/test_components.py`;
   frontend tests (`pnpm test`); add the fixture usage to `tests/e2e/app.py`
   (`suite=all`) and to `EXPECTED_KINDS` in `tests/e2e/run.mjs`.
4. **Docs**: add a section to `docs/components.md` and mention it in
   `README.md` if it is a headline feature.
5. **Build** the frontend and rerun all suites.

Component counts to keep in sync: **47 frontend kinds** in `KIT_REGISTRY` =
44 component kinds (including `bouncing_image`) + `rerun_badge` + internal
`toaster` (used by `stx.toast`) + hidden `cookie_manager` (used by
`stx.CookieManager`). Python exposes 44 component functions + `rerun_badge` +
`toast` = **46 public UI functions**; `stx.components.__all__` has 45 names
because it also exports the `data_grid_page` helper. `stx.__all__` has 77
names including the five extras compatibility exports (`Router`,
`CookieManager`, `TabBarItemData`, `tab_bar`, `stepper_bar`) and the App/theme
API.

## Zero-call auto-mount: how to test changes

The behaviour is centralised in `src/stx/_renderer.py`:

- `auto_mount_enabled()` — reads `STX_AUTO_MOUNT` (`0`, `false`, `no`, `off`
  disable it).
- `mount()` — before rendering the kit component, if auto-mount is enabled and
  the active script-run context has no runtime state for this run, calls
  `mount_runtime()` using `st.session_state["__stx_setup__"]` or defaults.
- `mount_runtime()` — mounts `streamlit-stx.runtime` at most once per run
  (`height=0`) and marks the run `"mounted"`.
- `suppress_runtime()` — marks the run `"suppressed"` (used by
  `stx.setup(mount=False)`).
- Per-run state lives on the Streamlit `ScriptRunContext` as
  `_stx_runtime_state` plus `_stx_runtime_token = (id(ctx), id(cursors))`.

When changing this code, keep these tests passing and add cases for new
branches:

- `tests/test_runtime.py`:
  - `test_first_component_auto_mounts_runtime_once_per_run`
  - `test_setup_before_components_does_not_double_mount_runtime`
  - `test_auto_mount_reuses_stored_setup_config_on_later_runs`
  - `test_setup_mount_false_suppresses_auto_mount`
  - `test_auto_mount_can_be_disabled_with_env_var`
- `tests/e2e/run.mjs`: the `zero-call auto-mount` scenario loads
  `?suite=auto` (a fixture with no `stx.setup()` call) and asserts the runtime
  mounts, theme controls switch themes with 0 reruns and the expected
  persisted theme.

Use `AppTest` + `conftest.py`'s `bidi_payloads()` helpers to inspect the raw
V2 payloads in Python tests. PyDataUI and the old `stx.setup()`-only examples
should keep working; `examples/dashboard.py` and `examples/quickstart.py`
deliberately omit `setup()`.

## Real-browser E2E suite

```bash
node tests/e2e/run.mjs
```

What it starts:

- `python -m streamlit run tests/e2e/app.py` on a free port (`streamlit`
  fixture, `suite=interact|all|auto`).
- `python -m uvicorn app_stx:app --app-dir tests/e2e` on another free port
  (`stx.App` fixture), because `streamlit run` does not detect `stx.App`.
- `python -m uvicorn examples.multipage.api:api` on a third free port
  (the multipage example mounted beside FastAPI routes).

`tests/e2e/run.mjs` checks `/healthz` reports version `1.5.2`.

Environment variables:

| Variable | Purpose |
| --- | --- |
| `STX_PYTHON` | Python interpreter (default: `.venv/bin/python` if present, else `python3`). |
| `STX_CHROME_PATH` | Explicit Chrome/Chromium executable. Otherwise the script checks common macOS/Linux paths, then Playwright's bundled Chromium. |
| `STX_E2E_HEADFUL=1` | Show the browser instead of headless. |

The script requires frontend dev dependencies (`playwright-core`, `axe-core`)
under `src/stx/frontend/node_modules`, so run `pnpm install` there first. It
saves screenshots and server logs to `tests/e2e/artifacts/` (git-ignored) and
exits non-zero if any scenario fails. The 26 scenarios cover all 47 frontend
kinds, the styled inline HTML+CSS boot loader with separately delayed CSS/JS,
`border=True` painted border/shadow and `border=False` chrome removal across
the 11 card-like components/themes (including the `bento_grid` per-item
override), overlay-open layout checks (select, dialog, command palette keep
`.stApp` non-zero with `body` static),
the `extra-streamlit-components` compatibility components (Router, TabBar,
StepperBar, CookieManager, BouncingImage),
explicit dark/light themes forcing native Streamlit chrome under the opposite
OS (including resetting a previously pinned native Light/Dark selection and
staying forced across OS changes), System mode following OS changes live for
both `stx` and native chrome with 0 reruns, the picker's System row/search
filtering and System-aware toggle, theme switching and persistence, rerun
counts for dialogs, command palette, select/combobox, prompt chips, FilterBar,
client/server DataGrid, toast lifecycle, zero-call auto-mount, console/asset
health, axe structural scan
(`color-contrast` and `region` disabled — see
[capabilities-and-limitations.md](capabilities-and-limitations.md)), `stx.App`
health/security headers, the multipage FastAPI mount (`/api/pages`, `/healthz`,
deep link) and the multipage UI itself (page navigation, persistent client
theme, shared session state, hard deep link with only the two upstream
Streamlit `_stcore` probe 404s allowed).

If a previous run left a server behind, free the port or kill the process
(`lsof -ti tcp:PORT | xargs kill -9` on macOS/Linux).

## Benchmarks

`scripts/benchmark.py` measures cold-ish import time in fresh subprocesses,
theme helper microbenchmarks, `AppTest.run()` wall time for empty / 1 / 10
component pages / 10 native buttons, and asset sizes with gzip-9.
`--json` prints machine-readable output. Record a dated run in
`docs/benchmarks.md` when you want to publish numbers; never hard-code
numbers into the script or invent figures.

## Cookbook

`cookbook/` builds the PDF companion *The streamlit-stx Cookbook*:

```bash
.venv/bin/python cookbook/verify_recipes.py   # AppTest + live FastAPI check of every recipe
.venv/bin/python cookbook/build_cookbook.py   # writes cookbook/rendered/cookbook.html + figures
node cookbook/render_pdf.mjs --out cookbook/cookbook.pdf  # prints rendered HTML to cookbook/cookbook.pdf (36 A4 pages)
```

- `cookbook/recipes/` holds the runnable recipes; `verify_recipes.py` compiles
  them all, renders the single-file and multipage recipes in `AppTest`, and
  starts the FastAPI recipe to check its endpoints.
- `book_lib.py`, `book_recipes_a.py` and `book_recipes_b.py` are the book
  sources (edition/version strings, component counts, recipes, component map,
  verified/limitations notes). `cookbook.css` and `render_pdf.mjs` control the
  A4 print layout.
- `cookbook/screenshots/` are the captured UI images (raw PNGs cropped by
  `prepare_figures()`); `cookbook/rendered/` is regenerated output. Re-capture
  with `node cookbook/capture_recipes.mjs` / `node cookbook/capture_screenshots.mjs`
  after UI changes.
- Rebuild the HTML and PDF whenever the release version, component counts,
  recipes or screenshots change, and check that the PDF stays 36 A4 pages with
  all fonts embedded (no Type 3 / Arial fallbacks).
- The PDF is committed at `cookbook/cookbook.pdf`; the Markdown companion is
  `cookbook/linkedin-post.md`.

## Packaging a release

Version numbers live in: `pyproject.toml` (`[project].version`),
`src/stx/pyproject.toml`, `src/stx/__init__.py` (`__version__`),
`src/stx/frontend/package.json`, `src/stx/frontend/src/runtime.ts` (`VERSION`,
exposed as `window.stx.version`), `src/stx/frontend/src/runtime.test.ts`,
`src/stx/frontend/types/window-stx.d.ts` (doc example), and the E2E health
assertion in `tests/e2e/run.mjs`. Keep them in sync and add a `CHANGELOG.md`
entry.

Checklist before tagging:

```bash
# 1. clean test state
.venv/bin/ruff check src tests scripts examples cookbook
.venv/bin/python -m mypy src/stx
.venv/bin/pytest -q
(cd src/stx/frontend && pnpm typecheck && pnpm test && pnpm build)
node tests/e2e/run.mjs

# 2. build distributions (from a clean tree; dist/ and build/ are git-ignored)
.venv/bin/python -m build
.venv/bin/python -m twine check dist/*

# 3. inspect the wheel contents
unzip -l dist/streamlit_stx-1.5.2-py3-none-any.whl
# expect: stx/frontend/dist/{kit-*.js,runtime-*.js,style-*.css},
#         stx/frontend/dist/{window-stx.d.ts,stx-client.ts},
#         stx/py.typed, stx/types.py, stx/themes.json, stx/pyproject.toml,
#         stx/*.py (incl. _compat.py), streamlit_stx.py,
#         streamlit_stx-1.5.2.dist-info/*
#         and a separate pyproject.toml entry for V2 plugin discovery;
#         no tests/ or examples/

# 4. smoke-test the wheel in a throwaway venv (not the dev venv)
python3 -m venv /tmp/stx-wheel-venv
/tmp/stx-wheel-venv/bin/pip install dist/streamlit_stx-1.5.2-py3-none-any.whl
/tmp/stx-wheel-venv/bin/python -c "import stx, streamlit_stx; print(stx.__version__, stx.theme_count(), len(stx.__all__))"
/tmp/stx-wheel-venv/bin/stx info
/tmp/stx-wheel-venv/bin/stx typings --out /tmp/stx-wheel-types
```

In the throwaway venv, also verify manifest resolution by rendering a
component through `streamlit.testing.v1.AppTest` (the E2E suite can be run
against the venv with `STX_PYTHON=/tmp/stx-wheel-venv/bin/python node
tests/e2e/run.mjs` if the frontend dev dependencies remain installed; install
FastAPI in that venv, or use the wheel's `[app]` extra, because the E2E
multipage fixture mounts FastAPI).

PyPI releases are uploaded manually with `twine`; there is no CI/CD workflow.
Use the API token from the environment (`TWINE_PASSWORD`, username
`__token__`) or `~/.pypirc`:

```bash
.venv/bin/python -m twine upload dist/streamlit_stx-1.5.2-py3-none-any.whl dist/streamlit_stx-1.5.2.tar.gz \
  --username __token__
pip install "streamlit-stx==1.5.2"   # then smoke-test in a clean venv
```

Also verify the sdist installs and renders without Node (the sdist ships
`dist/` too). `streamlit-stx` 0.1.0, 0.1.1, 0.1.2, 0.1.3, 1.0.0, 1.1.0, 1.1.1,
1.1.2, 1.1.3, 1.2.0, 1.3.0, 1.4.0, 1.5.0, 1.5.1 and 1.5.2 are published on
PyPI; plain `pip install streamlit-stx` resolves the latest release (1.5.2). GitHub installs
(`pip install "git+https://github.com/aiboopathiraj/streamlit-stx.git"`) work
too.

## Manual verification (no CI/CD)

This repository intentionally includes no CI/CD workflow. Run the checks
above locally before every push and release. Results recorded while releasing
1.5.2 on macOS 12.7.6 (x86_64), Node 24.22.3, pnpm 11.0.9:

- **Python 3.13.5 / Streamlit 1.69.0**: `ruff check src tests scripts examples
  cookbook` clean; `mypy src/stx` clean; `pytest -q` → 263 passed; frontend
  `pnpm typecheck` clean, `pnpm test` → 240 passed across 13 files, `pnpm
  build` succeeds; `node tests/e2e/run.mjs` → 26/26 scenarios (all 47 frontend
  kinds, including painted border/shadow and overlay layout checks, native
  chrome forcing and System mode); `cookbook/verify_recipes.py` passes;
  Cookbook rebuilt and verified at
  36 A4 pages with embedded fonts; `python -m build` + `twine check` passed.
- **Clean venvs (Python 3.12.13 / Streamlit 1.69.0)**: wheel and sdist installs
  pass `stx info`, `stx typings`, theme/export counts and `AppTest` rendering;
  the full 26/26 browser E2E suite also passed with `STX_PYTHON` pointed at
  the wheel venv (with FastAPI installed for the multipage fixture).
- **Python 3.13.5 / Streamlit 1.67.0 and 1.60.0**: last run on 1.1.2 —
  `pytest -q` → 228 passed, 3 skipped (the three callable-entrypoint live
  tests, because upstream `st.App` lacks callables before 1.69); both
  `streamlit run examples/showcase_asgi.py` and `streamlit run
  examples/showcase_api.py` served all endpoints 200 with zero log errors.
  **Not re-run for 1.5.2.**
- **Older Safari / WebKit**: last run on 1.1.2 — Playwright WebKit 17.4
  (1.45.3, with `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`) rendered the
  full 44-kind showcase and committed a button click (1 rerun, no
  console/page errors) for plain `streamlit run` on Streamlit 1.60.0 and
  1.67.0 (plain 1.69.0 fails without stx middleware), and for both full-stack
  topologies (`stx.App` in FastAPI via `api.mount("/", streamlit_app)`;
  reverse plain `st.App` + `stx.standard_middleware()` via
  `streamlit_app.mount("/", api)`) on Streamlit 1.60.0, 1.67.0 and 1.69.0
  with the injected polyfill. **Not re-run for 1.5.2.**
- **Packaging**: wheel, sdist and PyPI installs smoke-tested in clean Python
  3.13.5 / Streamlit 1.69.0 venvs (`stx info`, `AppTest` auto-mount for
  `stepper`/`tabs`, `stx typings`, `py.typed`/declaration presence, E2E
  against the wheel).
- **Not run locally**: Python 3.12/3.14, Linux, Windows, Firefox, mobile
  browsers and Streamlit versions other than 1.69.0 for 1.5.2 (1.60.0/1.67.0
  last verified on 1.1.2). Native chrome forcing was verified on Streamlit
  1.69.0 only; a static single `[theme]` config pins native chrome.

### `stx.App` entrypoint tests

Streamlit 1.60–1.68 `st.App` accepts only a script path; callable entrypoints
(`stx.App(page)`) were added in Streamlit 1.69. `app.py` detects support from
the `st.App.__init__` signature annotation (falling back to the Streamlit
version) and raises a `TypeError` with guidance when a callable is passed on
older versions. Keep these tests in sync:

- `tests/test_app.py::test_callable_entrypoint_is_rejected_with_guidance_on_old_streamlit`
  monkeypatches `_CALLABLE_ENTRYPOINTS_SUPPORTED` to cover the old-version
  branch anywhere.
- The two live uvicorn tests are parameterized over `callable` (marked
  `skipif` when `_CALLABLE_ENTRYPOINTS_SUPPORTED` is false) and `script-path`
  (runs on 1.60+).
