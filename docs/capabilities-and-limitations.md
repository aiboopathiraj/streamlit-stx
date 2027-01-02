# Capabilities and limitations

This page is the honest inventory: what `streamlit-stx` 1.5.2 does, how it was
verified, and what it deliberately does **not** do.

## Capabilities

### Components (44 component functions, 46 public UI functions, 47 frontend kinds)

`import stx` exposes 46 public UI functions: 44 component functions plus
`rerun_badge` and `toast` from `stx.runtime`. `stx.components.__all__` has 45
names because it also exports the `data_grid_page` helper. The prebuilt client
bundle has 47 frontend kinds: the 44 component kinds plus `rerun_badge`, the
internal `toaster` used by `stx.toast`, and the hidden `cookie_manager` bridge
used by `stx.CookieManager`.

- 16 controls: `button`, `link_button`, `input`, `textarea`, `number_input`,
  `checkbox`, `switch`, `checkbox_group`, `radio_group`, `select`, `combobox`,
  `slider`, `toggle_group`, `date_picker`, `theme_picker`, `theme_toggle`.
- 10 disclosure and overlay components: `tabs`, `stepper`, `accordion`,
  `dialog`, `alert_dialog`, `sheet`, `popover`, `tooltip`, `dropdown_menu`,
  `command_palette`.
- 14 display and layout components: `card`, `metric_card`, `bento_grid`,
  `bento_card`, `badge`, `alert`, `avatar`, `bouncing_image`, `separator`,
  `skeleton`, `progress`, `kbd`, `empty_state`, `json_viewer` (plus the
  `rerun_badge` and `toast` runtime helpers).
- 4 data and AI composites: `data_grid` (client and server pagination),
  `filter_bar`, `prompt_chips`, `thinking_block` (plus the `data_grid_page`
  helper).

All 47 frontend kinds are mounted together in a real browser in the E2E suite
with zero console errors and zero kit error-boundary hits. See
[components.md](components.md) for signatures and rerun behaviour.

- **Card-like `border` customization (1.5.1; fixed in 1.5.2 for shadow-DOM
  hosts)**: 11 card-like components accept `border: bool = True` — `card`,
  `metric_card`, `alert`, `empty_state`, `bento_grid`, `bento_card`,
  `data_grid`, `json_viewer`, `accordion`, `thinking_block` and `filter_bar`.
  `border=False` removes the outer border and shadow via theme tokens
  (`metric_card` also becomes transparent, matching a borderless `st.metric`);
  no colors are hard-coded, so it works across all 66 themes and System mode.
  `bento_grid` items can override the grid-level default with a per-item
  `"border"` boolean.
- **Host-environment fixes (1.5.2)**: Tailwind's `--tw-*` defaults are declared
  unconditionally so borders, shadows and rings paint inside Chromium's
  shadow-root component host, and a host-document rule keeps `body` static
  during Radix scroll lock so `select` and modal overlays never collapse
  `.stApp` to a blank page.

### `extra-streamlit-components` parity

Shipped in 1.3.0 with the same call shapes as the legacy package: `stx.Router`
(pure Python `?nav=` router), `stx.CookieManager(key="init")` (hidden
`cookie_manager` component bridge over `document.cookie`),
`stx.TabBarItemData` / `stx.tab_bar` (adapter over `stx.tabs`),
`stx.stepper_bar` (adapter over `stx.stepper` with `linear=lock_sequence`)
and `stx.bouncing_image` (animated image kind). Migration is normally
`import extra_streamlit_components as stx` → `import stx`. `CookieManager`
reads only JS-visible cookies and is not for API auth on Community Cloud;
prefer native `st.navigation`/`st.Page` over `Router` for multipage apps. See
[migrating-extra-streamlit-components.md](migrating-extra-streamlit-components.md).

### Styled loading screen (HTML + CSS)

Every kit mount ships inline critical CSS and an accessible boot loader
(`role="status"`, animated spinner, "Loading…" label) directly in its
component HTML. The kit waits for the shadow-root stylesheet to load before
rendering React (no unstyled component HTML), switches to a styled inline error
(`role="alert"`) if the stylesheet fails, and removes the loader after mount.
`prefers-reduced-motion` disables the animation. E2E delays CSS and JS
separately to verify this.

### Minimal-rerun behaviour (verified in Chromium)

- Theme picker/toggle switching and System/OS-appearance changes: **0 reruns**
  (without `on_change`).
- Opening/closing dialogs, alert dialogs, sheets, popovers, dropdown menus and
  the command palette: **0 reruns** until confirm/cancel/select.
- Typing in inputs/textareas: **0 reruns** until blur/Enter commit.
- FilterBar drafts: **0 reruns**; Apply commits every changed field in
  **exactly 1 rerun**.
- Client DataGrid sort, filter, page: **0 reruns**; row click and Apply
  selection: **1 rerun each**.
- Server DataGrid page change: **1 rerun**, Python receives the new page.
- Stepper: clicking a step commits the new selection in **1 rerun**
  (`clickable=True`); disabling clicks or re-clicking the current step costs
  **0 reruns**.
- Toast appears on the run that mounts it and is gone on the next rerun.

### Theming

- 66 bundled palettes (35 DaisyUI built-ins + 31 curated; 43 light, 23 dark),
  generated from tokens into scoped CSS variables.
- **System mode (`"system"`, since 1.5.0)**: the reserved selector is accepted
  by `stx.setup(theme="system")`, `window.stx.setTheme("system")`, the picker's
  System row and the toggle, and stored verbatim. It follows the OS
  `prefers-color-scheme` live, resolving to the bundled `light`/`dark` theme
  for `stx` components and letting native Streamlit chrome follow the OS too.
- **Explicit-theme native chrome sync (since 1.5.0)**: any of the 66 explicit
  themes forces both `stx` components and native Streamlit chrome (sidebar,
  headings, native widgets) to that palette's light/dark mode regardless of the
  OS setting. A previously pinned native Light/Dark selection is reset to
  System/Auto invisibly via Streamlit's own main menu; the explicit mode is
  re-asserted on OS changes. Works with no `[theme]` config or dual
  `[theme.light]`/`[theme.dark]` config; a single static `[theme]` block pins
  native chrome and cannot be overridden (documented limitation).
- Client-side switching without reruns or network requests, persisted in
  `localStorage` (or `sessionStorage`), cross-tab sync via `storage` events,
  `window.stx` JS helpers and an `stx:theme-change` DOM event.
- `stx.setup(theme=..., persist=..., storage_key=..., force=...)` with
  change-detection so a user's client-side pick survives reruns and reloads
  unless the Python argument changes or `force=True`.
- Theme picker with 66 themes plus a System row (67 option buttons when visible;
  search placeholder still "Search 66 themes…") and a System-aware light/dark
  toggle (from System it picks the explicit opposite of the resolved OS mode).
- Native Streamlit theme export to `.streamlit/config.toml` via
  `stx theme export` (static palette; not used by the live sync), plus a theme
  CLI (`list`, `show`, `export`, `count`) and `stx info`.

### Zero-call runtime auto-mount

- No `stx.setup()` call is required: the first `stx.*` component in a script
  run auto-mounts the client runtime once with stored setup config or
  defaults. Opt out globally with `STX_AUTO_MOUNT=0` or per run with
  `stx.setup(mount=False)` before any component.
- Covered by Python unit tests and a real-browser E2E scenario that asserts
  the runtime mounts with no setup call and theme switching still costs 0
  reruns.

### App wrapper

- `stx.App` subclasses Streamlit's public `st.App` (Streamlit 1.60+) and adds a
  JSON health endpoint (`GET /healthz`, `Cache-Control: no-store`), three
  conservative security headers (never overwriting existing headers, no CSP),
  and a browser-compat shim (`browser_compat=True`, disable with
  `browser_compat=False`). The shim injects a feature-detected Iterator
  Helpers polyfill into the HTML shell so Safari before 18.4 renders the page
  even on Streamlit 1.68/1.69, whose own bundle calls `.keys().toArray()`
  without a fallback. It is a pure ASGI middleware and only touches HTML GET
  responses. Plain `streamlit run` serves Streamlit's shell directly; on
  Safari before 18.4 use Streamlit 1.67.0 for that mode.
- Accepts a script path on Streamlit 1.60+ and a zero-argument callable
  (`stx.App(page)`) on Streamlit 1.69+; older versions reject callables with a
  clear `TypeError`. Works standalone (`python app.py` / `uvicorn`) and mounted
  on FastAPI/Starlette (including `FastAPI(lifespan=streamlit_app.lifespan())`
  in `examples/showcase_api.py` and `examples/multipage/api.py`).
- `.mount(path, app)` is available on both `stx.App` and plain `st.App` (added
  to `st.App` on `import stx`), matching FastAPI/Starlette's call shape so
  `streamlit_app.mount("/", api)` and `api.mount("/", streamlit_app)` are
  symmetric. `mount("/", api)` keeps Streamlit's own routes, internals, auth
  and static assets first and hands FastAPI its matching routes, docs and
  top-level prefixes (`/api/*` 404s stay FastAPI JSON). `mount("/api", api)`
  appends a regular Starlette `Mount` under that prefix. Calls are rejected
  after the first request; invalid routes roll back. Mounted FastAPI apps do
  not run their own lifespan (compose it in `st.App(..., lifespan=...)`). If
  FastAPI is not installed, skip the mount: the page and `/healthz` still work
  and `/api/*` falls through to Streamlit.
- Plain `st.App` helpers expose the same protections for the reverse topology:
  `stx.standard_routes(routes)` prepends `/healthz` (without mutating the input
  or overriding a user route), `stx.standard_middleware(middleware)` wraps user
  middleware with security headers outermost and browser-compat innermost, and
  `stx.security_headers_middleware()` / `stx.browser_compat_middleware()` build
  the individual Starlette `Middleware` objects. `examples/showcase_asgi.py`
  attaches FastAPI with `streamlit_app.mount("/", api)` beside Streamlit at
  `/` (Swagger at `/docs` locally, automatically prefix-aware at `/~/+/docs`
  on Community Cloud since 1.2.0) and runs via `streamlit run` on 1.60.0,
  1.67.0 and 1.69.0. Both mount topologies automatically attach
  `CloudProxyMiddleware` (query-token→`Authorization` bridging, Cloud status
  remapping, prefix-aware Swagger/OAuth2); see
  [`community-cloud.md`](community-cloud.md) and
  [`fastapi-auth.md`](fastapi-auth.md).
- Native Streamlit multipage apps work with `st.navigation` + `st.Page`
  (`examples/multipage/`: three pages in `app_pages/`, shared session state,
  persistent client theme, optional FastAPI mount). `stx` provides no separate
  multipage wrapper; pages are ordinary Streamlit scripts.

### Typing and TypeScript (1.4.0; current release 1.5.2)

- The wheel and sdist ship `stx/py.typed`, so mypy and pyright consume the
  inline annotations. Stable payload shapes are named in `stx.types`:
  `HealthPayload`, `ThemePreview`, `ThemeSummary`, `ThemeRecord`,
  `ThemeSource`, `ThemeMode`, `SetupState` and `SetupResult`. These names are
  not added to `stx.__all__` (still 77 names).
- Ambient declarations (`window-stx.d.ts`) type `window.stx` (`version`,
  `getTheme()`, `setTheme(name, { force? })`) and the `stx:theme-change`
  `CustomEvent<{ theme: string }>`. `stx-client.ts` adds zero-dependency
  `getStx()` and `onStxThemeChange()` helpers.
- `stx typings [--out DIR] [--force]` copies both files from
  `stx/frontend/dist/` into a project (default `./stx-types`).
- `docs/typescript.md` covers TypeScript custom components inside Streamlit
  vs. a standalone TypeScript SPA + FastAPI, plus `openapi-typescript`
  clients generated from `/openapi.json` (or `/~/+/openapi.json` on Cloud).
- There is **no npm package** (`@streamlit-stx/client`) and no published npm
  distribution of the declarations; `stx typings` is the supported path.
  Streamlit supports TypeScript custom components, but a standalone TypeScript
  **application** is a separate stack — offline/PWA, full routing/SEO and
  app-wide UX still require building an SPA against FastAPI.

### Packaging and tooling

- One wheel/sdist with prebuilt frontend assets; users need no Node.js.
- Published on PyPI as `streamlit-stx` (0.1.0, 0.1.1, 0.1.2, 0.1.3, 1.0.0,
  1.1.0, 1.1.1, 1.1.2, 1.1.3, 1.2.0, 1.3.0, 1.4.0, 1.5.0, 1.5.1 and 1.5.2). Releases
  are uploaded manually with `twine`; the repository includes no CI/CD
  workflow.
- `stx info` checks the wheel's asset manifest and warns when the unrelated
  PyPI distribution `stx` (STX Language) is installed alongside this package.
- `stx` console script and `python -m stx`; `import streamlit_stx` works as
  an alias of `import stx`.
- 263 Python tests on Python 3.13.5 / Streamlit 1.69.0 (228 + 3 skipped on
  Streamlit 1.67.0/1.60.0 was last checked on 1.1.2, not re-run for 1.5.2),
  240 frontend tests in 13 files (Vitest + Testing Library), a clean
  `mypy src/stx`, and a 26-scenario Playwright Chromium E2E suite covering all
  47 frontend kinds, including border customization, System mode and
  explicit-theme native chrome forcing. Focused WebKit 17.4 showcase smokes
  were last run on 1.1.2 (44 kinds).

## Limitations

### Reruns are minimised, not eliminated

Streamlit's execution model reruns the whole script (or the enclosing
fragment) whenever Python state changes. Every committed value or trigger in
`stx` follows that model. "0 reruns" only applies to the local-only
interactions listed above. A `stx` component inside `st.fragment` should scope
the rerun the way any Streamlit element does, but fragments combined with
`stx` components are **not** covered by the E2E suite in 1.0; the
`loading=` parameter on `filter_bar` exists for that style of use and was
verified only at the unit level.

### Auto-mount relies on a guarded Streamlit runtime detail

Auto-mounting needs to know "has the runtime already mounted in this script
run?". It gets the active script run context through Streamlit's
`get_script_run_ctx()` (a runtime module path, not a top-level public API) and
stores per-run state as attributes on that context object, keyed by a token of
`(id(context), id(cursors))`.

- If the import path moves or the context is unavailable, auto-mount silently
  stops happening; explicit `stx.setup()` is the fallback (and uses the same
  `mount_runtime()` path).
- If a future Streamlit version reused the same context object and cursors
  mapping identity across reruns, a run could wrongly look "already mounted"
  and skip remounting the runtime.
- `stx.setup()` must be called **before** any component for its `theme`,
  `force` and `persist` changes to affect the current run's runtime. Called
  after a component, it stores the config for the next run (and returns the
  active config). This is documented in the README and tested.
- In bare mode (outside a Streamlit script run, e.g. tests, notebooks, or
  Streamlit's ASGI discovery importing a module) every stx call is a silent
  no-op that returns its default, touches no `st.session_state`, mounts no
  component and emits no warning. `stx.rerun_badge()` returns `0` there.

### State and callback limits

- One V2 quirk is baked into the design: a state key named `value` whose value
  is a dict does not invoke its `on_value_change` callback in Streamlit
  Components V2. `filter_bar` uses `filters`; `data_grid` uses `page` and
  triggers. Custom wrappers built by users on `_renderer.mount()` must follow
  the same rule.
- Callbacks are invoked with a value only if they accept a positional
  parameter; otherwise they are called with no arguments. `**kwargs`-only
  callables are called with no arguments.
- Raw state lives under private keys `_stx_<kind>_<key>` (or a hash key).
  Auto keys hash the callsite, kind, state/trigger names and size — not props.
  Two identical calls on the same line (for example inside a loop) collide
  exactly like duplicate native Streamlit widgets; pass explicit `key=`.
- Client DataGrid selection is in-browser component state. In the recorded
  E2E run the checked selection survived an unrelated rerun for the same
  component key, but it is **not** durable server-side storage: a remount,
  key change or new browser session can clear it.
- `selected_rows` and `clicked_row` from `data_grid` are only non-`None` on
  the run triggered by the corresponding action.

### DataGrid scope

- Client mode (`server_side=False`) sorts, filters and paginates in the
  browser. It loads the rows you pass in, so large datasets belong in server
  mode.
- Server mode (`server_side=True`) drives pagination through one `page` state
  key and disables client-side sorting/filtering controls; `on_page_change`
  runs once per page change. Selection and row-click triggers still work per
  rendered page.
- The grid is read-only: no inline cell editing, column resizing/reordering,
  row grouping or virtualised rendering are implemented or verified.
- `filter_bar` supports `text`, `select`, `date`, `toggle`, `chips` and
  `number` fields; it is not a general query builder.

### Toasts and transient UI

- `stx.toast()` renders a toast inside the kit's component layer for the run
  that mounts it. On the next rerun it is gone unless that run mounts it
  again. There is no server-side queue, history or persistence, and toasts do
  not survive a browser reload.
- Toast auto-dismiss is client-side (`duration` seconds, minimum 0.5).

### `stx.App` limits

- `streamlit run` (verified on 1.60.0, 1.67.0 and 1.69.0) does not recognise
  `stx.App(...)` in its AST discovery (it recognises `st.App`, FastAPI and
  Starlette constructors). A script whose only ASGI object is `stx.App(...)`
  is run as a plain Streamlit script and the app is never served. Use
  `python app.py` or `uvicorn`, or use plain `st.App(...)` with
  `stx.standard_routes()` / `stx.standard_middleware()` (see
  `examples/showcase_asgi.py`).
- **Full features on Community Cloud need an ASGI main file.** Community Cloud
  runs only `streamlit run <main file>`. A main file with a top-level
  `streamlit_app = st.App(...)` with `streamlit_app.mount("/", api)` (e.g.
  `examples/showcase_asgi.py`) or `api = FastAPI(...)` with
  `api.mount("/", streamlit_app)` (e.g. `examples/showcase_api.py`) is
  auto-detected and served by `streamlit run` with uvicorn in-process, exposing
  the same app routes from either topology: `/`, `/api/*`, Swagger UI `/docs`,
  `/openapi.json`, `/healthz`, security headers and the browser-compat
  polyfill on the single port (verified locally with `streamlit run` on
  1.60.0, 1.67.0 and 1.69.0 for both topologies — all endpoints 200, zero log
  errors — and with focused WebKit 17.4 showcase smokes on all three; not
  officially documented by Community Cloud). **On Community Cloud the app is
  proxied under the `/~/+/` prefix** (the public `/` is the Cloud shell), so
  the browser URLs are `/~/+/`, `/~/+/api/*`, `/~/+/docs`,
  `/~/+/openapi.json` and `/~/+/healthz`; `https://<app>.streamlit.app/docs`
  returns the Cloud shell. Since 1.2.0 both mount topologies attach
  `CloudProxyMiddleware` automatically, so stock FastAPI Swagger UI and
  OAuth2/`HTTPBearer` work at `/~/+/docs` out of the box (use the manual
  prefix-aware recipe in [`community-cloud.md`](community-cloud.md) only for
  custom docs HTML). A plain Streamlit script there is UI-only;
  pin Streamlit `>=1.60,<1.68` (1.67.0) for Safari before 18.4 without the
  polyfill. Self-host under uvicorn when you need a documented, guaranteed
  deployment.
- **Mounted FastAPI lifespan.** Starlette's `Mount` (and the root mount
  `streamlit_app.mount("/", api)`) does not run a mounted sub-app's lifespan;
  in the Streamlit-parent topology compose any FastAPI lifespan hooks in
  `st.App(..., lifespan=...)`. The demo APIs have no lifespan hooks. The
  FastAPI-parent topology uses
  `FastAPI(lifespan=streamlit_app.lifespan())` and needs no extra wiring for
  Streamlit.
- Callable entrypoints (`stx.App(page)`) need Streamlit 1.69+, where upstream
  `st.App` added them. On Streamlit 1.60–1.68 pass a script path
  (`stx.App("app.py")`); callables raise a `TypeError` with guidance.
- One `stx.App` per process (inherits `st.App`'s process-global script path).
- Health checks on an ASGI server that does not run the lifespan follow
  `st.App`'s auto-start behaviour; run under uvicorn/Starlette normally.
- The health payload exposes the package version, Streamlit version and
  uptime; it exposes no configuration or secrets. Disable with
  `healthz=False` if you don't want it.
- No CORS, authentication, rate limiting or Content-Security-Policy headers
  are added. Headers configured by your own routes/middleware are never
  overwritten by `SecurityHeadersMiddleware`.

### Theming limits

- No public custom-theme registration API — themes are compiled into the
  bundle at build time (extend `scripts/generate_themes.py` and rebuild).
- **Static native `[theme]` config pins native chrome.** A single `.streamlit/
  config.toml` `[theme]` block with `base = "light"` or `base = "dark"` hides
  Streamlit's theme radio and applies that palette unconditionally, so the
  runtime cannot override it; native chrome can then disagree with an explicit
  `stx` theme. Leave `[theme]` unset or use dual `[theme.light]` /
  `[theme.dark]` blocks for live `stx`-driven theming. `stx theme export`
  writes the static single-theme form and requires a Streamlit restart.
- **Native forcing depends on Streamlit 1.69.0 internals.** It uses Streamlit's
  native `afterprint`/`prefers-color-scheme` listener and main-menu
  `data-testid` names to reset a previously pinned Light/Dark selection.
  Verified in Chromium on 1.69.0; other Streamlit versions may need the reset
  selector updated (forcing still works whenever native starts in
  System/Auto). A prior pinned native paint may flash briefly before the
  hidden reset completes (~150 ms).
- **System mode is opt-in; explicit themes win.** The first-visit default is
  still explicit `"light"`; use `stx.setup(theme="system")`, the picker's
  System row or `window.stx.setTheme("system")` to follow the OS live.
- Browser storage is per origin. Apps sharing an origin share `stx-theme`
  unless they use distinct `storage_key` values.
- oklch tokens are converted to sRGB hex for native config export, so exported
  hex colours may differ slightly from the CSS-rendered colours.

### Accessibility

- The E2E suite runs an axe-core scan of the interact and all-kinds pages with
  two rules disabled:
  - `color-contrast` — some derived muted tokens fall below WCAG AA 4.5:1.
    Measured example: Nord muted text `#6d727c` is about 3.96–4.19:1 against
    its surfaces. Treat the 66 palettes as visual themes, not certified
    accessible palettes; check your specific combinations.
  - `region` — Streamlit's own page chrome (outside kit component roots) lacks
    landmarks; page-level landmark rules fail on framework markup, not kit
    markup.
- With those two rules disabled, the scan reported **0 violations**. That is a
  structural scan, not a WCAG conformance audit.
- No screen-reader testing (VoiceOver, NVDA, JAWS) was performed.
- Keyboard interaction is implemented with Radix primitives and tested for the
  main controls in browser scenarios, but not exhaustively across every
  component and browser.

### Performance and footprint

- All 47 frontend kinds ship in one `kit` bundle: 861,294 B raw / 211,256 B
  gzip-9, plus 313,152 B raw / 36,804 B gzip-9 CSS served locally by
  Streamlit. There is no per-component code splitting; the first page load
  fetches the full bundle. The runtime bundle is 7,268 B raw / 2,537 B gzip-9
  (it grew from ≈ 1.3 kB in 1.4.0 to carry native theme synchronisation).
- When FastAPI is installed, `import stx` imports it eagerly (to patch
  `FastAPI.mount` for automatic `CloudProxyMiddleware` wiring), which added
  ~497 ms to import time in the 1.3.0 benchmark run (1425 ms vs 929 ms for
  `import streamlit` alone on a loaded machine). Without FastAPI installed the
  import is skipped. This code path is unchanged in 1.5.2.
- `scripts/benchmark.py` measures Python import time, theme helpers and
  AppTest script-run wall time. Browser paint, interaction latency, memory and
  multi-user load were **not** benchmarked. See [benchmarks.md](benchmarks.md).

### Platform and version coverage

- Verified locally on macOS 12.7.6 (x86_64), Python 3.13.5 with Streamlit
  1.69.0 (263 pytest tests + clean `mypy src/stx` + 240 Vitest tests in 13
  files + 26/26 Chromium E2E scenarios covering all 47 frontend kinds,
  including border customization with painted width/style/shadow, overlay
  scroll-lock layout checks, native chrome forcing and System mode). Node
  24.22.3, pnpm 11.0.9 and Chromium via Playwright 1.66 were used for the
  frontend/E2E checks. Streamlit 1.67.0 and 1.60.0 (228 passed + 3
  callable-entrypoint tests skipped; both `streamlit run` examples serving all
  endpoints 200 with zero log errors) and Playwright WebKit 17.4 smokes
  (44 kinds) were last verified on 1.1.2 and were **not** re-run for 1.5.2.
- WebKit 17.4 (1.45.3) passed focused showcase smokes on 1.1.2 (all 44 kinds
  mounted and a button click committed): plain `streamlit run` on Streamlit
  1.60.0 and 1.67.0, and both full-stack topologies (FastAPI-mounted `stx.App`;
  reverse plain `st.App` + mounted FastAPI) on Streamlit 1.60.0, 1.67.0 and
  1.69.0 with the polyfill injected.
- On a hard deep link/reload of a multipage URL (e.g. `/analytics`), Streamlit
  1.60.0 and 1.69.0 itself logs two benign 404 console probes for relative
  `_stcore/health` and `_stcore/host-config` requests; the page still renders
  and keeps the stored theme (verified in Chromium on 1.69.0; client-side
  navigation produces no such probes).
- Python 3.12, 3.14 and Streamlit versions other than 1.69.0 were **not run
  locally** with 1.5.2 (1.60.0/1.67.0 were last run on 1.1.2); there is no
  CI/CD workflow in the repository.
- Firefox, mobile browsers, Linux and Windows were not tested locally. WebKit
  17.4 was only exercised by the focused showcase smoke, not by the full E2E
  suite.
- The E2E script includes Linux Chrome paths, but only macOS was exercised.

### Commercial / SaaS use

The MIT license allows commercial use. `streamlit-stx` is a UI + FastAPI seam
kit, **not** a SaaS platform: accounts, billing/subscriptions, multi-tenancy
and tenant isolation, RBAC, audit logs, email, rate limiting, compliance
packages (SOC 2/GDPR/HIPAA) and public-internet load testing are neither
included nor verified. An authenticated B2B Streamlit dashboard/portal can be
customer-facing in a commercial product when Streamlit's per-process session
model fits. For a customer-facing SaaS where the UI itself is the product
(public signup, mobile-first, offline/PWA, SEO, large public scale), build a
standalone TypeScript SPA/PWA against your FastAPI backend and use `stx` at
most for API plumbing or an internal/admin console. See
[`product-scale-fastapi.md`](product-scale-fastapi.md#can-i-build-a-customer-facing-saas-or-commercial-web-app)
for the trade-offs and what remains yours.

The least-rewrite route from MVP to that SPA keeps FastAPI + PyO3 Rust, auth,
data and API contracts intact and rebuilds only the Streamlit presentation
shell incrementally; see the
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).
Patching Streamlit's frontend with TypeScript is not a supported production
path.

### Out of scope for v1

- Terminal/desktop/mobile wrappers, share tunnels, RBAC, database admin and
  cron/scheduling helpers.
- A custom multipage navigation helper (native Streamlit `st.navigation` +
  `st.Page` multipage is supported and shown in `examples/multipage/`),
  authentication, chat streaming transport, or an actual LLM client (the AI
  example uses an offline local responder).
- A published npm package (`@streamlit-stx/client`), a standalone React
  component library or a bundled TypeScript application framework — and no
  supported way to patch/replace Streamlit's frontend shell with a TypeScript
  app. TypeScript custom components are supported; a standalone SPA/PWA remains
  a separate project against your FastAPI backend (see the
  [migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa)).
- CI/CD automation: tests and PyPI uploads are run manually.
- Version 1.0.0 was the first stable release; 1.5.2 is the current stable
  release. 1.1.1 predates `.mount()` (depend on `>=1.1.2` for it); 1.2.0 added
  automatic `CloudProxyMiddleware` and `/~/+/docs` support (depend on
  `>=1.2.0` for it); 1.3.0 added `stx.stepper`, full
  `extra-streamlit-components` parity, the styled loading screen and the `stx
  info` collision guard; 1.4.0 added PEP 561 typing, `stx.types`, ambient
  TypeScript declarations, `stx typings` and the TypeScript guide; 1.5.0 added
  the live System theme selector and explicit-theme native Streamlit chrome
  sync; 1.5.1 added card-like `border=` customization and the component/keyboard
  audit fixes; 1.5.2 fixes shadow-DOM border/shadow rendering and the blank
  page on `select`/modal overlays. Pre-1.0 releases (0.1.0–0.1.3) were beta
  and are kept in the changelog for history.
