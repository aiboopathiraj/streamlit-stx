# Changelog

All notable changes to `streamlit-stx` are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project aims
to follow [Semantic Versioning](https://semver.org/) from 1.0 onward. Pre-1.0
releases may change APIs.

## [1.2.0] — 2026-12-27

Zero-config Streamlit Community Cloud `/~/+/docs` and FastAPI authorization support across both mounting topologies.

### Added

- Automatic `CloudProxyMiddleware` attachment for **both** mounting topologies:
  - `streamlit_app.mount("/", api)` and `streamlit_app.mount("/api", api)`
    wrap mounted sub-apps in `CloudProxyMiddleware`.
  - `api.mount("/", streamlit_app)` (when mounting `st.App` / `stx.App` in
    FastAPI) automatically wires `CloudProxyMiddleware` onto `api`, so stock
    `FastAPI()` apps with default `/docs`, `HTTPBearer`, and
    `OAuth2PasswordBearer` work under `/~/+/docs` with zero custom `/docs` code.
- [`tests/test_app.py`](tests/test_app.py): added automated FastAPI-parent
  auto-wire verification, simulated `/~/+/` Cloud proxy emulator tests, custom
  `docs_url` coverage, and Node `vm` verification of the injected Swagger JS
  shim across `/~/+/docs`, `/~/+/api/docs`, and local `/docs`.
- Version `1.2.0` across `pyproject.toml`, `src/stx/pyproject.toml`,
  `stx.__version__`, frontend `package.json`, `runtime.ts`
  (`window.stx.version === "1.2.0"`), and E2E health assertion.

### Fixed

- `_SWAGGER_CLOUD_SHIM` now also prefixes pre-populated `oauth2RedirectUrl`
  values from stock FastAPI `get_swagger_ui_html()`, supports sub-mounted
  `/~/+/api/docs` paths without dropping `/api`, and intercepts custom
  `docs_url` HTML routes outside Streamlit-owned namespaces.

## [1.1.3] — 2026-12-27

### Added

- `CloudProxyMiddleware`, `cloud_proxy_middleware()`, and
  `configure_fastapi(api)` in `stx.app` (exported at top level `stx.*`) to make
  FastAPI `/docs`, OAuth2, and `HTTPBearer` authorization work behind Streamlit
  Community Cloud's `/~/+/` proxy while keeping local/self-hosted requests
  unchanged.
  - Restores `?access_token=` into ASGI `Authorization: Bearer <token>` headers
    before FastAPI runs (Community Cloud's proxy strips `Authorization`,
    `Cookie`, and custom `X-*` request headers).
  - Remaps proxy-blocked error status codes (`401`, `403`, `422`, `429`) to
    `400` JSON with `"original_status"` when served behind `*.streamlit.app` (or
    `STX_CLOUD_PROXY=1`), preserving native status codes locally.
  - Patches FastAPI Swagger UI HTML under `/docs` to rewrite `/openapi.json`,
    `spec.servers`, OAuth2 `tokenUrl`/`authorizationUrl`/`refreshUrl`,
    `oauth2RedirectUrl`, and Cloud-bound auth headers cleanly.
  - `st.App.mount(...)` and `stx.App.mount(...)` automatically wrap mounted
    sub-apps in `CloudProxyMiddleware`.
- [`docs/mounting-and-multipage.md`](docs/mounting-and-multipage.md) and
  [`docs/community-cloud.md`](docs/community-cloud.md): documented the verified
  Cloud proxy constraints, `/auth` mount prefix reservation,
  `stx.configure_fastapi(api)`, and OAuth2-aware Swagger UI recipe.
- Version `1.1.3` across `pyproject.toml`, `src/stx/pyproject.toml`,
  `stx.__version__`, frontend `package.json`, and `runtime.ts`
  (`window.stx.version === "1.1.3"`).

## [1.1.2] — 2026-12-27

Republished the symmetric root-mount release as the latest PyPI version so
plain `pip install streamlit-stx` resolves to the release with `.mount()`
support. Runtime code is unchanged from 1.1.0; this release bumps the version
strings and publishes the Community Cloud documentation.

### Added

- [`docs/community-cloud.md`](docs/community-cloud.md): Community Cloud URL
  guide (`/~/+/` prefix), why `https://<app>.streamlit.app/docs` returns the
  Cloud shell instead of Swagger UI, the `/~/+/docs`, `/~/+/openapi.json`,
  `/~/+/api/*` and `/~/+/healthz` URL mapping, and a prefix-aware FastAPI
  Swagger UI / ReDoc recipe that derives the base from
  `window.location.pathname` and sends "Try it out" requests to
  `<prefix>/api/...`.
- README, compatibility, architecture and limitations docs now spell out the
  Community Cloud `/~/+/` URLs and the prefix-aware Swagger requirement.

### Changed

- Version 1.1.2 across `pyproject.toml`, `src/stx/pyproject.toml`,
  `stx.__version__`, `/healthz`, frontend `package.json`, the rebuilt runtime
  (`window.stx.version === "1.1.2"`) and the E2E health assertion.
- Install docs now use `pip install streamlit-stx` / `pip install
  "streamlit-stx[app]"`, which resolve to 1.1.2. The earlier "pin 1.1.0
  because 1.1.1 sorts higher" warning was removed: 1.1.1 predates `.mount()`
  and 1.1.2 supersedes it; pin `>=1.1.2` to exclude 1.1.1 in a dependency
  range.
- Clarified that FastAPI's default Swagger UI uses root-relative URLs and
  therefore needs a prefix-aware docs route under Community Cloud's `/~/+/`.

## [1.1.0] — 2026-12-27

Symmetric mounting: `streamlit_app.mount("/", api)` now works beside FastAPI's
`api.mount("/", streamlit_app)`, so either framework can own `/` with the same
call shape and both topologies expose the same public URLs.

> PyPI's 1.1.1 is an earlier-published release that predates the symmetric
> root mount. 1.1.2 supersedes it and is the latest release; plain
> `pip install streamlit-stx` resolves 1.1.2, or pin `>=1.1.2` to exclude
> 1.1.1 in a dependency range.

### Added

- **`.mount(path, app, name=None)` on `stx.App` and plain `st.App`.** `stx`
  adds the method to `st.App` when imported (so a top-level
  `streamlit_app = st.App(...)` assignment stays discoverable by
  `streamlit run`). It appends the route to Streamlit's user route list and
  runs Streamlit's own route validation, rolling back on failure; mounts are
  rejected after the first request. Paths must start with `/`.
  - `streamlit_app.mount("/", api)` adds `_RootMountRoute`: Streamlit keeps
    `/`, its internals (`/_stcore`, `/media`, `/component`, `/static`,
    `/auth`, `/app/static`), auth and static shell files; the mounted app is
    claimed when one of its routes matches (including wrong-method
    partial matches) or when the path is under the literal top-level prefix
    of one of its routes. FastAPI therefore serves `/api/health`,
    `/api/items`, `/api/missing` (JSON 404), `/docs` and `/openapi.json`
    beside Streamlit. Raw ASGI apps without `.routes` handle all
    non-Streamlit paths.
  - `streamlit_app.mount("/api", api)` keeps the previous prefix-mount
    behavior (a regular Starlette `Mount`; Swagger UI at `/api/docs`).
  - FastAPI remains optional: without it, skip the mount and the page plus
    `/healthz` still work, with `/api/*` falling through to Streamlit.
- **Tests**: root-mount unit tests (delegation, docs/OpenAPI/404 prefix
  handling, Streamlit namespace protection, raw-ASGI fallback, validation,
  post-start rejection) and live tests for both `stx.App` and plain `st.App`
  including no-FastAPI fallback; `examples/showcase_asgi.py` now uses
  `streamlit_app.mount("/", api)` with `/api/health`, `/api/items`, `/docs`
  and `/openapi.json` (231 Python tests total; 228 passed + 3 skipped on
  Streamlit 1.60.0 and 1.67.0).

### Changed

- Documentation, examples and `examples/showcase_asgi.py` use the symmetric
  `streamlit_app.mount("/", api)` / `api.mount("/", streamlit_app)` call and
  the shared URLs `/api/health`, `/api/items`, Swagger UI `/docs`, OpenAPI
  `/openapi.json`, `/healthz`.

### Known limitations

- Mounted apps do not run their own lifespan (Starlette `Mount` behavior,
  including the root mount): compose FastAPI startup/shutdown in
  `st.App(..., lifespan=...)` under the Streamlit-parent topology.
- `.mount()` reads `st.App`'s existing route storage (`_user_routes`,
  `_validate_routes`) defensively and raises a clear `RuntimeError` if a
  future Streamlit renames them; one `st.App` per process still applies.

## [1.1.1] — 2026-12-27

Final stable release. Adds the reverse topology (Streamlit `st.App` parent with
FastAPI mounted inside it), public helpers that give plain `st.App` the same
protections as `stx.App`, and updated deployment docs for both topologies.

### Added

- **Plain `st.App` helpers** (exported from `stx`): `stx.standard_routes(routes=None,
  *, healthz=True, healthz_path="/healthz")`, `stx.standard_middleware(middleware=None,
  *, security_headers=True, browser_compat=True)`, `stx.security_headers_middleware(...)`
  and `stx.browser_compat_middleware()`. Streamlit's `streamlit run` ASGI
  discovery (present on 1.60+; verified on 1.60.0, 1.67.0 and 1.69.0)
  discovers top-level `st.App(...)` / `FastAPI(...)` / `Starlette(...)`
  assignments but **not** `stx.App(...)`; these helpers let a plain
  `st.App(...)` keep `/healthz`, security headers and the Safari < 18.4
  browser-compat polyfill. `standard_routes` never mutates its input and
  prepends the health route only when you do not already own that path;
  `standard_middleware` wraps your middleware with security headers outermost
  and browser-compat innermost, matching `stx.App`. `stx.App` now delegates
  its route/middleware assembly to the same helpers.
- **Reverse-topology example** `examples/showcase_asgi.py`: upstream
  `st.App` serves the 44-kind showcase at `/`, with FastAPI mounted at `/api`
  (`/api/health`, `/api/items`, Swagger UI `/api/docs`, OpenAPI
  `/api/openapi.json`), plus `/healthz`, security headers and the polyfill.
  Runs via `streamlit run examples/showcase_asgi.py` (ASGI discovery; verified
  locally on 1.60.0, 1.67.0 and 1.69.0), `python examples/showcase_asgi.py` or
  `uvicorn examples.showcase_asgi:app`. If a `streamlit run` executes it as a
  page script instead (no ASGI discovery), the page shows a clear error
  pointing to `python` / `uvicorn` or a Streamlit version with discovery
  instead of running bare mode.
- Tests: helper/export/order coverage in `tests/test_app.py`; AST-discovery,
  no-FastAPI, live `uvicorn` and live `streamlit run` tests in
  `tests/test_examples.py` (221 Python tests total; 218 passed + 3 skipped on
  Streamlit 1.60.0 and 1.67.0).
- README and docs describe both topologies (FastAPI parent / Streamlit
  parent), Swagger paths (`/docs` vs `/api/docs`), the mounted-FastAPI
  lifespan caveat and the 1.60.0 / 1.67.0 / 1.69.0 verification.

### Changed

- Docs: added deployment guidance for Streamlit Community Cloud versus
  self-hosted uvicorn/EC2/Docker. Community Cloud only runs
  `streamlit run <main file>`, but on Streamlit with `st.App`, `streamlit run`
  auto-detects a top-level `app = st.App(...)` / `api = FastAPI(...)` /
  `Starlette(...)` assignment and serves that ASGI app with uvicorn
  in-process. Both an ASGI main file mounting `stx.App` (e.g.
  `examples/showcase_api.py`, Swagger `/docs`) and one using plain `st.App`
  with FastAPI mounted at `/api` (e.g. `examples/showcase_asgi.py`, Swagger
  `/api/docs`) can serve the Streamlit UI, FastAPI routes, `/healthz`,
  security headers and browser-compat polyfill on the single port (verified
  locally with `streamlit run` on 1.69.0, 1.67.0 and 1.60.0; Community Cloud
  does not officially document ASGI hosting). Plain-script Community Cloud remains
  UI-only; pin `streamlit>=1.60,<1.68` there for Safari before 18.4.
  Self-hosted uvicorn remains the fully documented option.
- Frontend: rebuilt `runtime` bundle (`runtime-CoOsfeJO.js`, 1,294 B raw /
  598 B gzip-9) with `window.stx.version === "1.1.1"`; benchmarks refreshed
  for 1.1.1. `tests/e2e/run.mjs` expects `/healthz` version `1.1.1`.

### Fixed

- `stx.health_payload()` clamps `uptime_seconds` at `0.0`, so a fresh app or
  clock comparison can no longer report `-0.0`.

## [1.0.0] — 2026-12-27

First stable release. Existing APIs (66 themes, 44 components, auto-mount
runtime, `stx.App`) are unchanged; this release hardens compatibility and
releases the package as Production/Stable.

### Added

- **Browser compatibility shim for `stx.App`.** Streamlit 1.68/1.69's own
  frontend calls ES2025 Iterator Helpers (`map.keys().toArray()`, then
  `.toSorted()`) with no fallback, so on Safari before 18.4 (and other
  browsers without Iterator Helpers) the Streamlit shell throws
  `TypeError: e.keys().toArray is not a function` and renders a blank page.
  `stx.App` now installs `BrowserCompatMiddleware` (innermost in the
  middleware stack) which injects a small feature-detected polyfill into
  uncompressed `200` `GET` `text/html` responses, right after `<head>`,
  updating `content-length` and dropping a stale `etag`. All other responses,
  WebSockets, lifespans and streaming assets pass through untouched, and
  browsers with native support are unaffected. Controlled by the new
  `browser_compat` keyword (default `True`) and `stx.App.browser_compat`
  property; set `browser_compat=False` under a strict CSP that forbids inline
  scripts (or whitelist the hash of `stx._compat.compat_script_tag()`).
  Plain `streamlit run app.py` serves Streamlit's static HTML directly, so on
  Safari before 18.4 use Streamlit 1.67.0 for that mode.
- Regression tests for the shim (HTML injection, chunked streaming buffering,
  non-HTML/compressed/HEAD/404/WebSocket/lifespan pass-through, opt-out and
  the live `stx.App` shell).
- Regression tests: a subprocess test calls all public stx functions in bare
  mode and asserts empty stderr, and example tests assert that every
  `streamlit run` example is not detected as an ASGI app by Streamlit 1.69
  AST discovery (while `showcase_api.py` still is).
- Docs: compatibility guidance for Safari before 18.4 and for Streamlit 1.69
  ASGI discovery importing a combined page + FastAPI module in bare mode;
  keep `app.py` and `api.py` separate like `examples/showcase_api.py` and
  `examples/multipage/api.py`.

### Fixed

- Bare mode is now a true silent no-op across the public API. Component
  wrappers, `stx.setup`, `stx.setup_state`, `stx.toast`, `stx.rerun_badge`,
  `stx.data_grid_page` and `stx.debug` return their defaults without touching
  `st.session_state` or mounting any Streamlit component when no script run
  context is active. `_script_run_ctx()` calls
  `get_script_run_ctx(suppress_warning=True)` (with a fallback for older
  Streamlit). Importing a module that calls `stx.*` outside `streamlit run`
  (for example during Streamlit 1.69's ASGI app discovery) no longer emits
  `missing ScriptRunContext` / `Session state does not function` warning
  floods.

### Changed

- Package metadata switched to `Development Status :: 5 - Production/Stable`;
  version strings bumped to `1.0.0` in the Python package, frontend runtime
  bundle (`window.stx.version`), `/healthz` and tests.
- Refreshed the recorded benchmark run and prebuilt-asset sizes for 1.0.0.
- Verified with Python 3.13.5 on Streamlit 1.69.0 (211 pytest tests, 20/20
  Chromium E2E scenarios), Streamlit 1.67.0 and 1.60.0 (208 passed, 3
  callable-entrypoint tests skipped), and Playwright WebKit 17.4 (44 kinds
  mounted, button commit rerun, zero errors on both plain `streamlit run`
  with Streamlit 1.67.0 and `stx.App` with Streamlit 1.69.0).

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

[Unreleased]: https://github.com/aiboopathiraj/streamlit-stx/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.1.2
[1.1.1]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.1.1
[1.1.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.1.0
[1.0.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.0.0
[0.1.3]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.3
[0.1.2]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.2
[0.1.1]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.1
[0.1.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.0
