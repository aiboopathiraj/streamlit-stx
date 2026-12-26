# Changelog

All notable changes to `streamlit-stx` are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project aims
to follow [Semantic Versioning](https://semver.org/) from 1.0 onward. Pre-1.0
releases may change APIs.

## [0.1.3] — 2026-12-26

README demo-video link and PyPI metadata release; no component or API
behavior changes.

### Added

- Published the walkthrough video link in the README **Demo video** section:
  https://youtu.be/y-g38hxzCmk (with YouTube thumbnail and direct link), and
  refreshed the PyPI long description with it.
- Kept the native multipage example in `examples/multipage/` (also shipped in
  the sdist): `app.py`, `app_pages/{home,analytics,settings}.py` and
  `api.py`, covered by AppTest, live uvicorn and Playwright E2E tests, and
  documented in the README and docs for developers.

### Changed

- Published `streamlit-stx` 0.1.3 on PyPI.
- Bumped package/frontend version strings to 0.1.3 and rebuilt the runtime
  bundle; `window.stx.version` and `/healthz` report `"0.1.3"`.
- Refreshed the recorded benchmark run and prebuilt-asset sizes for 0.1.3.

## [0.1.2] — 2026-12-26

Examples, docs and PyPI metadata release; no component or API behavior changes.

### Added

- `examples/showcase_api.py`: FastAPI API (`/api/health`, `/api/items` with a
  real `_load_items()` helper) serving the full 44-kind showcase through
  script-path `stx.App(...)`, `FastAPI(lifespan=streamlit_app.lifespan())` and
  `api.mount("/", streamlit_app)`. Works on Streamlit 1.60+.
- Native multipage example in `examples/multipage/`: `app.py` uses
  `st.navigation` + `st.Page` with `app_pages/{home,analytics,settings}.py`,
  shared `st.session_state` and a persistent client-side theme; `api.py`
  mounts the same app in FastAPI with `/api/pages` beside `stx.App`.
- README: FastAPI mounting and multipage how-to, new example rows, and an
  empty "Demo video" YouTube placeholder ready for the walkthrough URL.
- Tests: AppTest coverage for all three multipage pages and a callable
  multipage `stx.App(main)` live test (Streamlit 1.69+); live uvicorn tests
  for the FastAPI-mounted showcase and multipage examples; two new browser E2E
  scenarios (20 total) covering FastAPI routes, `/healthz`, headers,
  navigation, theme persistence, shared session state and deep links.
- Docs: compatibility, architecture, development and capability notes for
  FastAPI mounting, native multipage, upstream hard-deep-link `_stcore` probe
  404s, and refreshed 0.1.2 benchmark and asset sizes.

### Changed

- Published `streamlit-stx` 0.1.2 on PyPI with refreshed README metadata.
- Bumped package/frontend version strings to 0.1.2 and rebuilt the runtime
  bundle (`runtime-Cdo1UL3U.js`, 1,294 B raw / 600 B gzip-9);
  `window.stx.version` and `/healthz` report `"0.1.2"`.
- Refreshed stale release-note copy in `examples/showcase.py` and verified
  the FastAPI-mounted examples on Streamlit 1.60.0 and 1.69.0.

## [0.1.1] — 2026-12-26

Patch release: PyPI publication and documentation sync; no component or API
behavior changes.

### Changed

- Published `streamlit-stx` 0.1.1 on PyPI (`pip install streamlit-stx`);
  README and docs now point to PyPI and record the PyPI install smoke test.
- Documented the Streamlit 1.60–1.68 compatibility split: `stx.App("app.py")`
  works on 1.60+, while callable `stx.App(page)` requires Streamlit 1.69+
  (upstream `st.App` added callable entrypoints in 1.69) and raises a guided
  `TypeError` on older versions. `streamlit run`'s AST discovery does not
  recognise `stx.App(...)` on 1.60.0 or 1.69.0.
- Removed the `Framework :: Streamlit` classifier, which PyPI rejects as an
  invalid classifier.
- Removed the GitHub Actions workflow: tests and PyPI uploads are run
  manually (no CI/CD).
- Bumped package/frontend version strings to 0.1.1 and rebuilt the runtime
  bundle so `window.stx.version` and `/healthz` report `"0.1.1"`.

## [0.1.0] — 2026-12-26

First beta release; published to PyPI and installable from GitHub / source.

### Added

- **44 public UI functions**: 42 component functions plus the
  `data_grid_page` helper (43 exports from `stx.components`), and
  `stx.rerun_badge` / `stx.toast` from `stx.runtime`. Every component renders
  through one prebuilt Components V2 bundle (`streamlit-stx.kit`) with 44
  frontend kinds (42 components + `rerun_badge` + the internal `toaster`):
  - Controls: `button`, `link_button`, `input`, `textarea`, `number_input`,
    `checkbox`, `switch`, `checkbox_group`, `radio_group`, `select`,
    `combobox`, `slider`, `toggle_group`, `date_picker`, `theme_picker`,
    `theme_toggle`.
  - Disclosure and overlays: `tabs`, `accordion`, `dialog`, `alert_dialog`,
    `sheet`, `popover`, `tooltip`, `dropdown_menu`, `command_palette`.
  - Display and layout: `card`, `metric_card`, `bento_grid`, `bento_card`,
    `badge`, `alert`, `avatar`, `separator`, `skeleton`, `progress`, `kbd`,
    `empty_state`, `json_viewer`, `rerun_badge`, `toast`.
  - Data and AI composites: `data_grid` (client-side sort/filter/page, server
    pagination via `data_grid_page`), `filter_bar` (draft locally, apply all
    fields in exactly one rerun), `prompt_chips`, `thinking_block`.
- **Zero-call runtime auto-mount**: the first `stx.*` component call in a
  script run mounts the tiny client runtime (`streamlit-stx.runtime`)
  automatically with stored setup config or defaults. `stx.setup()` is now
  optional. Opt out with `STX_AUTO_MOUNT=0` (also `false`, `no`, `off`) or
  `stx.setup(mount=False)` before any component.
- **66 bundled themes** (35 DaisyUI 5 built-ins + 31 curated palettes adapted
  from PyDataUI; 43 light, 23 dark) with instant client-side switching (0
  reruns), searchable `theme_picker`, light/dark `theme_toggle`, storage
  persistence, cross-tab sync, `window.stx` helpers (`getTheme`, `setTheme`),
  and the `stx:theme-change` DOM event.
- **Optional `stx.setup(theme=..., persist=..., storage_key=..., force=...,
  mount=...)`** with change detection so client-side picks survive reruns and
  reloads unless the Python theme argument changes or `force=True`.
- **Native Streamlit theme export**: `stx theme export NAME`, plus
  `stx theme list`, `show`, `count`, and `stx info` diagnostics. Python API:
  `list_themes`, `get_theme`, `is_theme`, `theme_count`, `theme_names`,
  `streamlit_theme_options`, `streamlit_theme_toml`, `write_streamlit_theme`.
- **`stx.App`**: subclass of Streamlit's public `st.App` (Streamlit ≥ 1.60)
  with a JSON health endpoint (`GET /healthz`, `Cache-Control: no-store`) and
  conservative security headers (`x-content-type-options: nosniff`,
  `referrer-policy: strict-origin-when-cross-origin`,
  `x-frame-options: SAMEORIGIN`; never overwrites existing headers; no CSP).
  Configurable via `healthz`, `healthz_path`, `security_headers`. Script-path
  entrypoints (`stx.App("app.py")`) work on Streamlit 1.60+; zero-argument
  callable entrypoints (`stx.App(page)`) work on Streamlit 1.69+ (upstream
  `st.App` only added callables in 1.69) and raise a clear `TypeError` on
  1.60–1.68. Standalone `stx.health_route()` for plain `st.App`.
- **Prebuilt frontend** shipped in the wheel (`kit-*.js`, `style-*.css`,
  `runtime-*.js`); users need no Node.js. React 19, Radix UI, Tailwind CSS 4,
  DaisyUI 5, TanStack Table 8, Lucide icons, axe-core/E2E in dev only.
- **Examples**: `quickstart.py`, `showcase.py` (all 44 kinds), `dashboard.py`
  (no `setup()` call; FilterBar + client/server DataGrid), `settings.py`,
  `ai_chat.py` (offline local responder), `api_app.py` (`stx.App` + FastAPI).
- **Documentation**: README plus `docs/components.md`, `theming.md`,
  `architecture.md`, `compatibility.md`, `capabilities-and-limitations.md`,
  `benchmarks.md`, `development.md`, `third-party-notices.md`, and
  `THIRD_PARTY_NOTICES.md`.
- **Tests**: 191 Python tests (pytest: 191 passed on Python 3.13.5 / Streamlit
  1.69.0; 189 passed + 2 callable-entrypoint tests skipped on Python 3.11.9 /
  Streamlit 1.60.0), 192 frontend tests across 11 files (Vitest + Testing
  Library), 18 Playwright real-browser scenarios.
- **Tooling**: `scripts/generate_themes.py` (theme pipeline),
  `scripts/benchmark.py` (dated, measured benchmarks), CI workflow
  (`.github/workflows/ci.yml`).

### Design notes

- Built on Streamlit's public Components V2 API, `st.session_state`,
  `st.App`, `config.toml` and CSS variables. No Streamlit internals are
  patched. The only non-top-level access is Streamlit's guarded
  `get_script_run_ctx()` accessor plus per-run attributes on the script-run
  context to remember that the runtime was mounted for the current run.
- Documented Streamlit Components V2 quirk: a state key named `value` holding
  a dict does not fire `on_value_change`; `filter_bar` uses `filters` and
  `data_grid` uses `page` plus triggers instead.
- `streamlit run` does not detect `stx.App(...)`; run `python app.py` or
  `uvicorn`. Normal `streamlit run script.py` apps use every component and
  auto-mount normally.

### Known limitations

- Minimal reruns, not zero reruns: committed state/triggers rerun the script.
- Auto-mount depends on Streamlit's per-run context identity heuristic; if
  unavailable it silently falls back to no auto-mount (`stx.setup()` still
  works).
- Axe structural scan passes with `color-contrast` and `region` disabled;
  some muted theme tokens are below 4.5:1 (e.g. Nord `#6d727c` ≈ 3.96–4.19:1).
  Screen-reader and non-Chromium browser testing were not performed.
- Verified locally on macOS 12.7.6 on Python 3.13.5 / Streamlit 1.69.0 (full
  suite + E2E) and Python 3.11.9 / Streamlit 1.60.0 (pytest suite; path-form
  `stx.App` only). Other Python/Streamlit versions and Linux/Windows were not
  run locally.
- No public custom-theme registration API, native chrome does not follow
  client-side switching, no `prefers-color-scheme` auto-switching.

[0.1.3]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.3
[0.1.2]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.2
[0.1.1]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.1
[0.1.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.0
