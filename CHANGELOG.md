# Changelog

All notable changes to `streamlit-stx` are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project aims
to follow [Semantic Versioning](https://semver.org/) from 1.0 onward. Pre-1.0
releases may change APIs.

## [Unreleased]

## [1.5.2] — 2027-01-02

Fixes two regressions reported against 1.5.1 in Streamlit's shadow-DOM / Bidi
component host environment: card-like borders and shadows silently
disappeared, and opening a `select` (or another modal Radix overlay) collapsed
the Streamlit page to a blank screen. Existing 1.5.1 apps work without code
changes.

### Fixed

- **Borders and shadows inside Streamlit's shadow DOM (Bidi host)**:
  Chromium ignores `@property` declarations from shadow-root stylesheets, and
  Tailwind CSS 4.3.5's `@supports`-gated fallback for its `--tw-*` variables
  no longer matches current Chromium once `margin-trim` is supported. This
  left `--tw-border-style` and `--tw-shadow` unset, so `.border` computed to
  `border-width: 0; border-style: none` and `.shadow-*` to `none` even with
  `border=True`. The kit stylesheet now declares Tailwind's default `--tw-*`
  variables unconditionally in the lowest-priority `properties` layer, so
  `border=True` paints the themed 1px border and shadow across all 66 themes
  and System mode, while `border=False` remains transparent and shadow-free.
- **Blank page when opening `select` / modal overlays**: Radix modal layers
  (`select`, `dialog`, `alert_dialog`, `sheet`, `command_palette` and other
  scroll-locking overlays) use `react-remove-scroll`, which injects
  `body[data-scroll-locked] { position: relative !important }` into the host
  document. Streamlit positions `.stApp` against the initial containing block
  and its body has zero height, so making `body` relative collapsed `.stApp`
  to 0px and left a blank white page while the shadow-root dropdown stayed
  visible. The runtime and kit now install one host-document rule
  (`html body[data-scroll-locked] { position: static !important }`) that
  outranks the lock's rule, keeping the scroll/pointer lock and app layout
  intact so options remain visible and selectable.
- **Regression coverage**: the E2E border scenario now asserts a painted
  border width/style and visible shadow for `border=True` (not just a color
  difference), and the select, dialog and command-palette scenarios assert
  `.stApp` keeps a non-zero height and `body` stays static while each overlay
  is open.

### Changed

- Version `1.5.2` across `pyproject.toml`, `src/stx/pyproject.toml`,
  `src/stx/__init__.py`, frontend `package.json`, `runtime.ts`
  (`window.stx.version === "1.5.2"`), `window-stx.d.ts` example,
  `runtime.test.ts` and the E2E health assertion.
- Rebuilt frontend assets; see the recorded sizes in the 1.5.2 benchmark run.
- Verification recorded for 1.5.2: 263 pytest passed, `mypy src/stx` and
  `ruff` clean, 240 Vitest tests across 13 files, 26/26 Chromium E2E scenarios
  (including the strengthened border and overlay-layout assertions), clean-venv
  wheel and sdist installs, 26/26 E2E scenarios against the installed wheel,
  and the Cookbook rebuilt for the 1.5.2 edition.

## [1.5.1] — 2027-01-02

Adds Streamlit-style `border=True|False` customization to the card-like
components, fixes the component and keyboard audit findings, and ships the
recommended-stack and production dashboard guides. Existing 1.5.0 apps work
without code changes.

### Added

- **Card-like `border` customization**: `card`, `metric_card`, `alert`,
  `empty_state`, `bento_grid`, `bento_card`, `data_grid`, `json_viewer`,
  `accordion`, `thinking_block` and `filter_bar` accept `border: bool = True`.
  The default keeps the themed card chrome; `border=False` removes the outer
  border and shadow using theme tokens (and makes `metric_card` transparent,
  matching a borderless `st.metric`) without hard-coding colors, so it works
  with all 66 themes and System mode. `bento_grid` items can override the
  grid-level default with an individual `"border": True|False` key.
- **Recommended stack guide** (`docs/recommended-stack.md`): positions
  `streamlit-stx` as the recommended default extension kit for every Streamlit
  app, explains the package-name lineup (`streamlit-stx` vs.
  `extra-streamlit-components` vs. `streamlit-extras` vs. the unrelated PyPI
  `stx` package), summarizes the built-in extras parity and baseline
  conventions, and links the production and migration paths.
- **Production internal dashboards guide**
  (`docs/production-internal-dashboards.md`): end-to-end runbook for multipage
  Streamlit + `stx` mounted inside FastAPI for internal/admin/ops dashboards —
  project layout, shared `app.py` chrome and `st.navigation` pages, FastAPI
  parent with lifespan/health/protected routes, System/native theming config
  rules, SSO/API auth boundary, Docker/Nginx/uvicorn deployment, health checks,
  sticky-session scaling limits, go-live checklist and troubleshooting.
- **README and docs cross-links**: README highlights/quick start/Documentation
  and the mounting, deployment, auth, theming, extra-streamlit-components and
  product-scale docs point at the two new guides; `docs/components.md`
  documents the `border` parameter and card-like convention.

### Fixed

- **Combobox keyboard navigation** now skips disabled options when opening,
  typing a filter, and pressing ArrowUp/ArrowDown; Enter cannot select a
  disabled option.
- **CommandPalette duplicate IDs**: multiple palettes on one page (and their
  listbox/option IDs) now use React `useId()` instead of fixed
  `stx-command-list` / `stx-command-item-*` ids, keeping ARIA relationships
  unique.
- **Toaster lifecycle**: dismissal is keyed by toast id plus content signature
  rather than a bare id, so a new toast that reuses a dismissed id is shown
  again, and dismissing one toast no longer restarts the auto-dismiss timer
  for the remaining toasts.
- **DataGrid invalid pagination props**: non-numeric or out-of-range
  `page_size`, `page`, `total_rows` props/state now fall back safely (10,
  1, row count) instead of rendering `NaN`/`Page NaN of …`.
- **Overlay keyboard semantics**: a regular `dialog` closes with Escape
  locally (0 reruns, no `cancel` event); `alert_dialog` now keeps the dialog
  open on Escape (`preventDefault`) so an explicit Confirm/Cancel choice is
  required, consistent with its documented AlertDialog semantics.

### Changed

- Version `1.5.1` across `pyproject.toml`, `src/stx/pyproject.toml`,
  `src/stx/__init__.py`, frontend `package.json`, `runtime.ts`
  (`window.stx.version === "1.5.1"`), `window-stx.d.ts` example,
  `runtime.test.ts` and the E2E health assertion.
- Rebuilt frontend assets; see the recorded sizes in the 1.5.1 benchmark run.
- Verification recorded for 1.5.1: 263 pytest passed, `mypy src/stx` and
  `ruff` clean, 239 Vitest tests across 12 files, 26/26 Chromium E2E scenarios
  (including a border-customization scenario across themes), clean-venv wheel
  and sdist installs, 26/26 E2E scenarios against the installed wheel, and the
  Cookbook rebuilt for the 1.5.1 edition.

## [1.5.0] — 2027-01-02

Adds a live **System** theme mode and synchronises native Streamlit chrome
with the active `stx` theme. Explicit dark/light themes now force both `stx`
components and Streamlit's own chrome over the OS setting; `"system"` follows
the OS light/dark preference live. Existing 1.4.0 apps work unchanged.

### Added

- **System theme selector**: the reserved selector `"system"` is accepted by
  `stx.setup(theme="system")`, `window.stx.setTheme("system")`, the picker and
  the toggle, and stored verbatim in `localStorage`/`sessionStorage` and
  `window.stx.getTheme()`. It is not added to the 66-theme registry; rendering
  resolves it live to the bundled `"light"` or `"dark"` theme from the OS
  `prefers-color-scheme` media query (`data-stx-theme` gets the resolved name).
- **Native Streamlit chrome synchronisation**: for an explicit `stx` theme
  (any of the 66), the runtime and `ThemeProvider` force Streamlit's own
  sidebar, headings and native widgets to that theme's light/dark mode
  regardless of the OS setting. If the browser previously pinned native
  `Light`/`Dark` via Streamlit's main menu, the runtime resets it to
  System/Auto invisibly through Streamlit's own menu item; it also re-asserts
  the explicit mode when the real OS appearance changes. In `"system"` mode no
  override is installed and native chrome follows the OS itself. All of this
  happens client-side with zero Streamlit reruns.
- **Picker and toggle**: `stx.theme_picker()` adds a **System** row under
  "Appearance" when the search box is empty and the All tab is active (with
  the current resolved mode shown and the footer noting
  `system · <resolved>`). The picker still advertises 66 themes; with System
  visible there are 67 option buttons. The search placeholder stays
  "Search 66 themes…". In System mode the System row is marked active rather
  than the resolved palette. `stx.theme_toggle()` in System mode switches to
  the explicit opposite of the resolved OS mode without writing the
  `:last-light` / `:last-dark` markers. `on_change` receives `"system"` when
  System is picked.
- **`themeModes` generated map** (`src/stx/frontend/src/generated/themeModes.ts`)
  emitted by `scripts/generate_themes.py` so the runtime knows each palette's
  light/dark mode for native synchronisation.
- **Documentation**: `docs/theming.md` documents System mode, explicit-theme
  native forcing, the hidden native reset, and the static `[theme]` config
  limitation. README, capabilities, compatibility, architecture, development,
  testing, TypeScript, deployment and Cloud docs updated for 1.5.0.
- **Migration path docs**: added a "Maximum-reuse migration: MVP to TypeScript
  SPA" section to `docs/product-scale-fastapi.md` and a matching summary in
  `docs/typescript.md`: keep FastAPI + PyO3 Rust and the API contract intact,
  share theme tokens and React component internals, cut over route by route,
  and keep Streamlit + `stx` as the internal/admin console. Clarifies that
  patching Streamlit's frontend is not a supported production-scale path.
  Cross-linked from every other docs page (`ai-chat`, `architecture`,
  `benchmarks`, `capabilities-and-limitations`, `community-cloud`,
  `compatibility`, `components`, `deployment`, `development`, `fastapi-auth`,
  `migrating-extra-streamlit-components`, `mounting-and-multipage`, `testing`,
  `theming`, `third-party-notices`).
- **Tests**: Python `stx.setup(theme="system")` validation/delivery tests,
  frontend Vitest suites for native matchMedia override and menu reset
  (`lib/nativeTheme.test.ts`), System resolution/context/OS changes
  (`lib/theme.test.tsx`), picker System row/search/toggle semantics and
  runtime `"system"` handling, plus three Chromium E2E scenarios asserting
  explicit dark/light forcing under the opposite OS, resetting a pinned native
  selection, staying forced across OS changes, live System following for both
  `stx` and native chrome, and picker/toggle behaviour with 0 reruns.

### Changed

- Version `1.5.0` across `pyproject.toml`, `src/stx/pyproject.toml`,
  `src/stx/__init__.py`, frontend `package.json`, `runtime.ts`
  (`window.stx.version === "1.5.0"`), `window-stx.d.ts` example and the E2E
  health assertion.
- `ThemeProvider` context is now `{ theme, preference, setTheme }` where
  `theme` is the resolved bundled theme name and `preference` is the raw
  selection (possibly `"system"`). Root `data-stx-theme` uses the resolved
  theme; picker active state uses the preference.
- Rebuilt frontend assets: `kit-F0Q90yzu.js` (859,377 B raw / 210,675 B
  gzip-9), `style-Ca9j8qQD.css` (309,752 B raw / 36,413 B gzip-9) and
  `runtime-DsrySKjN.js` (6,970 B raw / 2,434 B gzip-9). The runtime grew from
  ≈ 1.3 kB to ≈ 7 kB to carry the native theme synchronisation logic.
- `window-stx.d.ts` / `stx-client.ts` docs describe `"system"` and the
  preference returned by `getTheme()`; no type surface was removed.
- Verification recorded for 1.5.0: 262 pytest passed, `mypy src/stx` clean,
  230 Vitest tests across 12 files, 25/25 Chromium E2E scenarios, Cookbook
  rebuilt for the 1.5.0 edition.

### Limitations

- Native chrome forcing relies on Streamlit 1.69.0's `afterprint` /
  `prefers-color-scheme` listener and main-menu `data-testid` names; it was
  verified on Streamlit 1.69.0 in Chromium. Other Streamlit versions may need
  the reset selector updated; forcing still works whenever native starts in
  System/Auto.
- A static `.streamlit/config.toml` with a single `[theme]` block
  (`base = "light"` or `"dark"`) pins native chrome and hides Streamlit's theme
  radio, so the runtime cannot override it. Leave `[theme]` unset or use dual
  `[theme.light]` / `[theme.dark]` blocks for live sync.
- The hidden reset runs on mount, so a previously pinned native Light/Dark
  selection may paint briefly before correction.
- No public custom-theme registration API; themes remain build-time. No npm
  package is published. Other Python/Streamlit versions, Firefox, mobile
  browsers, Linux and Windows were not run for 1.5.0.

## [1.4.0] — 2027-01-01

Adds PEP 561 typing, typed `stx.types` payloads, ambient `window.stx`
TypeScript declarations, zero-dependency browser helpers, `stx typings`, and
TypeScript/custom-frontend documentation. No runtime UI or API behavior
changes; existing 1.3.0 apps work unchanged.

### Added

- **PEP 561 typing marker**: `src/stx/py.typed` ships in the wheel and sdist,
  with `mypy` in the dev extra and configuration in `pyproject.toml`
  (`check_untyped_defs`, unused-ignore warnings, no implicit optional).
- **`stx.types`**: `TypedDict`/`Literal` definitions for stable payloads —
  `HealthPayload`, `ThemePreview`, `ThemeSummary`, `ThemeRecord`, `ThemeSource`,
  `ThemeMode`, `SetupState` and `SetupResult`. Public helpers are annotated
  with them (`health_payload`, `get_theme`, `list_themes`, `setup`,
  `setup_state`, `theme_names`); `Router` now has an explicit typed signature.
  These names are intentionally not added to `stx.__all__` (still 77 names).
- **Ambient browser types**: `window-stx.d.ts` declares `StxGlobal`,
  `StxThemeChangeDetail`, `StxSetThemeOptions`, optional `Window.stx` and the
  typed `stx:theme-change` event in `WindowEventMap`. `runtime.ts` is aligned
  to the same declarations; `window-stx.typecheck.ts` includes positive and
  `@ts-expect-error` negative checks run by `pnpm typecheck`.
- **`stx-client.ts`** (zero dependencies): `getStx(): StxGlobal` (throws a
  clear error before the runtime mounts) and `onStxThemeChange(handler)`
  returning an unsubscribe function.
- **`stx typings [--out DIR] [--force]`** CLI command copies
  `window-stx.d.ts` and `stx-client.ts` from the packaged frontend assets into
  a project (default `./stx-types`; refuses to overwrite without `--force`).
  Both files are also present in `src/stx/frontend/dist/` in the wheel/sdist.
- **Documentation**: [`docs/typescript.md`](docs/typescript.md) covers
  TypeScript custom components vs. a standalone TypeScript frontend, Python
  typing, `window.stx` helpers, generating typed clients from FastAPI OpenAPI
  and the offline/PWA boundary. `examples/typescript-client/` is a
  compile-checked health/theme example. The product-scale and capabilities
  docs state explicitly that customer-facing SaaS/commercial apps are not a
  turnkey mode: use a standalone TypeScript SPA/PWA + FastAPI for that, with
  Streamlit + `stx` for authenticated B2B dashboards or internal consoles.
- **Tests**: `tests/test_typing.py` (marker, typed payloads, valid/invalid
  consumer mypy fixtures, sample project compilation with copied typings and
  the TypeScript example), CLI `typings` tests, typed runtime helper Vitest
  cases, and the `@ts-expect-error` type fixture.

### Changed

- Version `1.4.0` across `pyproject.toml`, `src/stx/pyproject.toml`,
  `src/stx/__init__.py`, frontend `package.json`, `runtime.ts`
  (`window.stx.version === "1.4.0"`) and the E2E health assertion.
- `mypy src/stx` fixes: `Headers` scope copy in `app.py`, typed mount wrapper,
  `_palette` accepts `Mapping`, and removed obsolete `type: ignore` comments.
- README, development guide, product-scale guide, capabilities page,
  compatibility, theming, benchmarks and the Cookbook updated for 1.4.0,
  typing, TypeScript support and the new test counts. No npm package is
  published (`stx typings` is the distribution path).

## [1.3.0] — 2027-01-01

Adds `stx.stepper`, full `extra-streamlit-components` parity, a styled inline
loading screen, an install-name collision guard, product-scale/FastAPI and
production guides, and the Cookbook.

### Added

- **`stx.stepper(items, *, value=None, on_change=None, clickable=True,
  linear=False, orientation="horizontal", label=None, key=None,
  width="stretch", height="content") -> str`**: accessible horizontal/vertical
  step indicator and progress control (complete / current / upcoming states,
  optional click-to-select, `linear=True` sequence locking, arrow-key
  navigation). Backed by `StepperKit` in `disclosure.tsx`; one of the 44
  component kinds in `KIT_REGISTRY` (47 frontend kinds total including
  `rerun_badge`, `toaster` and the hidden `cookie_manager` bridge).
- **`extra-streamlit-components` parity** — the five legacy exports now have
  drop-in equivalents under `import stx`:
  - `stx.Router(routes, *, default=None, query_param="nav")` — pure Python
    `?nav=` router with `show_route_view()`, `route(new_route, *, rerun=True)`,
    `get_nav_query_param()` and `get_url_route()`. Route paths are normalised
    and validated; the URL query parameter is prioritised over session state;
    unknown routes fall back to the configured default; `key=` triggers the
    same ignored-key warning as the legacy package; unknown kwargs raise
    `TypeError`; route changes no longer use the legacy `time.sleep` hack.
  - `stx.CookieManager(key="init")` — hidden zero-height `cookie_manager`
    component bridge supporting `get()`, `set()`, `batch_set()`, `delete()` and
    `get_all()` with `extra-streamlit-components`-compatible values/options
    (dates, `max_age`, `domain`, `secure`, `same_site`) and validated names.
    Reads only `document.cookie` (HttpOnly cookies are never visible); do not
    use for auth on Community Cloud where incoming `Cookie` headers are
    stripped.
  - `stx.TabBarItemData` and `stx.tab_bar(data, default=None, return_type=str,
    key=None, *, on_change=None, variant="line", label=None, width="stretch",
    height="content")` — frozen/ordered/hashable dataclass and adapter over the
    accessible `stx.tabs` component; returns the selected id converted with
    `return_type`.
  - `stx.stepper_bar(steps, is_vertical=False, lock_sequence=True, default=0,
    *, key=None) -> int` — adapter over `stx.stepper`, mapping
    `lock_sequence` to `linear` and returning the zero-based active index.
  - `stx.bouncing_image(image_source, animate=True, animation_time=1500,
    height=200, width=600, *, alt=None, key=None)` — animated image component
    kind; local image files are embedded as base64 data URIs, animation time
    and dimensions are validated, and the CSS animation respects
    `prefers-reduced-motion`.
  - New `src/stx/extras.py`, `src/stx/frontend/src/components/extras.tsx`,
    `tests/test_extras.py`, `examples/extras_compat.py`, and an E2E extras
    scenario covering Router navigation, TabBar ids/descriptions, locked
    StepperBar progression, CookieManager set/get_all/delete through
    `document.cookie`, and BouncingImage rendering/animation.
- **Styled loading screen (HTML + CSS)** — every `streamlit-stx.kit` mount
  ships inline critical CSS and an accessible boot loader (`role="status"`,
  animated spinner, "Loading…" label) directly in its component HTML;
  `kit.tsx` waits for the shadow-root stylesheet to load before rendering
  React (no flash of unstyled component HTML) and shows a styled inline error
  (`role="alert"`) if the stylesheet fails. The loader is removed after mount;
  `prefers-reduced-motion` disables animation. E2E scenarios delay CSS and JS
  separately to assert the styled loader stays visible with zero kit roots
  until assets are ready.
- **`stx info` install-name guard**: warns when the unrelated PyPI distribution
  `stx` (STX Language) is installed in the same environment, with
  `pip uninstall stx` guidance. JSON output includes
  `unrelated_stx_distribution`; the warning does not change the exit status.
  `streamlit-stx` imports as `stx` and `extra-streamlit-components` also
  conventionally aliases its import as `stx`, so keep environments separate.
- **Guides**:
  - [`docs/product-scale-fastapi.md`](docs/product-scale-fastapi.md) —
    Streamlit's batteries-included vs custom-stack positioning
    (`streamlit.io/why-streamlit`), where `stx` fits, reference architecture,
    honest limits, component selection map and productization checklist;
  - [`docs/fastapi-auth.md`](docs/fastapi-auth.md) (JWT/OAuth2/`HTTPBearer`,
    the Cloud `?access_token=` channel and `CloudProxyMiddleware`);
  - [`docs/deployment.md`](docs/deployment.md) (uvicorn, Docker, Nginx/TLS,
    health checks, scaling and security checklist);
  - [`docs/testing.md`](docs/testing.md) (`AppTest`, payload assertions,
    Playwright E2E);
  - [`docs/ai-chat.md`](docs/ai-chat.md) (chat UI, streaming, prompt chips,
    thinking blocks);
  - [`docs/migrating-extra-streamlit-components.md`](docs/migrating-extra-streamlit-components.md)
    rewritten as the full parity and migration guide (drop-in usage, behavior
    differences, Cloud cookie limitations, install-name warnings and native
    recommendations).
- **The streamlit-stx Cookbook**: 36-page A4 PDF
  (`cookbook/cookbook.pdf`) plus its sources in `cookbook/` — quickstart,
  theming, settings, dialogs, views, grids, metrics, command palette, AI chat,
  multipage, FastAPI mount and debug recipes, a component map, theme gallery
  and verified/limitations field notes, updated for 1.3.0.

### Changed

- Version `1.3.0` across `pyproject.toml`, `src/stx/pyproject.toml`,
  `src/stx/__init__.py`, frontend `package.json`, `runtime.ts`
  (`window.stx.version === "1.3.0"`) and the E2E health assertion.
- Component counts: 44 component functions + `rerun_badge`/`toast` =
  **46 public UI functions**; `stx.components.__all__` has 45 names (including
  the `data_grid_page` helper); top-level `stx.__all__` has 77 names.
- `examples/showcase.py` adds a "Wizard steps" section and the animated image;
  the all-kinds E2E fixture includes `stepper`, `bouncing_image` and
  `cookie_manager` and asserts all 47 kinds.
- README, components, architecture, compatibility, capabilities,
  development, benchmarks, mounting, Cloud and theming docs refreshed for
  1.3.0 counts, APIs, loading behavior and asset sizes.

### Tests

- Python: 252 passed (`pytest -q`) on Python 3.13.5 / Streamlit 1.69.0
  (including `tests/test_extras.py` and `examples/extras_compat.py`).
- Frontend: 206 passed across 11 files (`pnpm test`), `pnpm typecheck` clean,
  `pnpm build` succeeds.
- E2E: 22/22 scenarios in Chromium, all 47 component kinds mounted, loading
  screen verified with delayed CSS/JS, extras compatibility verified.
- Cookbook recipes verified (`cookbook/verify_recipes.py`); HTML/PDF rebuilt
  and audited (36 pages, fonts/Type3/Arial checks).
- `stx.stepper`, extras parity, loading screen, `stx info` collision warning
  and the new guides were added without changing 1.2.0's Cloud proxy behavior;
  Streamlit 1.67/1.60 were not re-run for 1.3.0 (last verified on 1.1.2).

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

[Unreleased]: https://github.com/aiboopathiraj/streamlit-stx/compare/v1.5.2...HEAD
[1.5.2]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.5.2
[1.5.1]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.5.1
[1.5.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.5.0
[1.4.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.4.0
[1.3.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.3.0
[1.2.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.2.0
[1.1.3]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.1.3
[1.1.2]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.1.2
[1.1.1]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.1.1
[1.1.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.1.0
[1.0.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v1.0.0
[0.1.3]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.3
[0.1.2]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.2
[0.1.1]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.1
[0.1.0]: https://github.com/aiboopathiraj/streamlit-stx/releases/tag/v0.1.0
