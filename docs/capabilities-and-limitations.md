# Capabilities and limitations

This page is the honest inventory: what `streamlit-stx` 0.1.x does, how it was
verified, and what it deliberately does **not** do.

## Capabilities

### Components (44 functions, 44 frontend kinds)

- 16 controls: `button`, `link_button`, `input`, `textarea`, `number_input`,
  `checkbox`, `switch`, `checkbox_group`, `radio_group`, `select`, `combobox`,
  `slider`, `toggle_group`, `date_picker`, `theme_picker`, `theme_toggle`.
- 9 disclosure and overlay components: `tabs`, `accordion`, `dialog`,
  `alert_dialog`, `sheet`, `popover`, `tooltip`, `dropdown_menu`,
  `command_palette`.
- 15 display and layout components: `card`, `metric_card`, `bento_grid`,
  `bento_card`, `badge`, `alert`, `avatar`, `separator`, `skeleton`,
  `progress`, `kbd`, `empty_state`, `json_viewer`, `rerun_badge`, `toast`.
- 4 data and AI composites: `data_grid` (client and server pagination),
  `filter_bar`, `prompt_chips`, `thinking_block`.

All 44 kinds are mounted together in a real browser in the E2E suite with zero
console errors and zero kit error-boundary hits. See
[components.md](components.md) for signatures and rerun behaviour.

### Minimal-rerun behaviour (verified in Chromium)

- Theme picker/toggle switching: **0 reruns** (without `on_change`).
- Opening/closing dialogs, alert dialogs, sheets, popovers, dropdown menus and
  the command palette: **0 reruns** until confirm/cancel/select.
- Typing in inputs/textareas: **0 reruns** until blur/Enter commit.
- FilterBar drafts: **0 reruns**; Apply commits every changed field in
  **exactly 1 rerun**.
- Client DataGrid sort, filter, page: **0 reruns**; row click and Apply
  selection: **1 rerun each**.
- Server DataGrid page change: **1 rerun**, Python receives the new page.
- Toast appears on the run that mounts it and is gone on the next rerun.

### Theming

- 66 bundled palettes (35 DaisyUI built-ins + 31 curated; 43 light, 23 dark),
  generated from tokens into scoped CSS variables.
- Client-side switching without reruns or network requests, persisted in
  `localStorage` (or `sessionStorage`), cross-tab sync via `storage` events,
  `window.stx` JS helpers and an `stx:theme-change` DOM event.
- `stx.setup(theme=..., persist=..., storage_key=..., force=...)` with
  change-detection so a user's client-side pick survives reruns and reloads
  unless the Python argument changes or `force=True`.
- Native Streamlit theme export to `.streamlit/config.toml` via
  `stx theme export`, plus a theme CLI (`list`, `show`, `export`, `count`) and
  `stx info`.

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
  JSON health endpoint (`GET /healthz`, `Cache-Control: no-store`) and three
  conservative security headers (never overwriting existing headers, no CSP).
- Accepts a script path on Streamlit 1.60+ and a zero-argument callable
  (`stx.App(page)`) on Streamlit 1.69+; older versions reject callables with a
  clear `TypeError`. Works standalone (`python app.py` / `uvicorn`) and mounted
  on FastAPI/Starlette (including `FastAPI(lifespan=streamlit_app.lifespan())`
  in `examples/showcase_api.py` and `examples/multipage/api.py`).
- Native Streamlit multipage apps work with `st.navigation` + `st.Page`
  (`examples/multipage/`: three pages in `app_pages/`, shared session state,
  persistent client theme, optional FastAPI mount). `stx` provides no separate
  multipage wrapper; pages are ordinary Streamlit scripts.

### Packaging and tooling

- One wheel/sdist with prebuilt frontend assets; users need no Node.js.
- Published on PyPI as `streamlit-stx` (0.1.0, 0.1.1, 0.1.2 and 0.1.3).
  Releases are uploaded manually with `twine`; the repository includes no
  CI/CD workflow.
- `stx` console script and `python -m stx`; `import streamlit_stx` works as
  an alias of `import stx`.
- 195 Python tests (pytest; 192 pass + 3 callable-entrypoint tests skipped on
  Streamlit 1.60.0), 192 frontend tests in 11 files (Vitest + Testing Library),
  and a 20-scenario Playwright E2E suite.

## Limitations

### Reruns are minimised, not eliminated

Streamlit's execution model reruns the whole script (or the enclosing
fragment) whenever Python state changes. Every committed value or trigger in
`stx` follows that model. "0 reruns" only applies to the local-only
interactions listed above. A `stx` component inside `st.fragment` should scope
the rerun the way any Streamlit element does, but fragments combined with
`stx` components are **not** covered by the E2E suite in 0.1.x; the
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
- In bare mode (outside a Streamlit script run) auto-mount is skipped.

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

- `streamlit run` (tested on 1.60.0 and 1.69.0) does not recognise
  `stx.App(...)` in its AST discovery (it recognises `st.App`, FastAPI and
  Starlette constructors). A script whose only ASGI object is `stx.App(...)`
  is run as a plain Streamlit script and the app is never served. Use
  `python app.py` or `uvicorn`. Normal `streamlit run script.py` apps are
  unaffected, and plain `st.App(...)` scripts served by `streamlit run` can
  use `stx.health_route()`.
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

- No public custom-theme registration API in 0.1.x — themes are compiled into
  the bundle at build time (extend `scripts/generate_themes.py` and rebuild).
- Native Streamlit chrome (sidebar, headings, native widgets) is governed by
  Streamlit's own theme. `stx theme export` writes a static `[theme]` config
  for it; native chrome does not follow client-side switching, and Streamlit
  must be restarted after `config.toml` changes.
- No automatic OS `prefers-color-scheme` switching; default is `"light"` until
  a user picks a theme or Python calls `setup(theme=...)`.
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

- All 44 component kinds ship in one `kit` bundle: 841,153 B raw / 205,669 B
  gzip-9, plus 305,545 B raw / 35,643 B gzip-9 CSS served locally by Streamlit.
  There is no per-component code splitting; the first page load fetches the
  full bundle. The runtime bundle is 1,294 B raw / 600 B gzip-9.
- `scripts/benchmark.py` measures Python import time, theme helpers and
  AppTest script-run wall time. Browser paint, interaction latency, memory and
  multi-user load were **not** benchmarked. See [benchmarks.md](benchmarks.md).

### Platform and version coverage

- Verified locally on macOS 12.7.6 (x86_64), Python 3.13.5 with Streamlit
  1.69.0 (full suite + E2E), and Python 3.11.9 with Streamlit 1.60.0 (pytest
  suite: `stx.App` and the multipage/FastAPI examples; the 3
  callable-entrypoint live tests skip because upstream `st.App` lacks
  callables before 1.69). Node 24.22.3, pnpm 11.0.9 and Chromium via Playwright
  were used for the frontend/E2E checks.
- On a hard deep link/reload of a multipage URL (e.g. `/analytics`), Streamlit
  1.60.0 and 1.69.0 itself logs two benign 404 console probes for relative
  `_stcore/health` and `_stcore/host-config` requests; the page still renders
  and keeps the stored theme (verified in Chromium on 1.69.0; client-side
  navigation produces no such probes).
- Python 3.12, 3.14, Streamlit 1.61–1.68 and versions other than 1.60.0/1.69.0
  were **not run locally**; there is no CI/CD workflow in the repository.
- Firefox, Safari, mobile browsers, Linux and Windows were not tested locally.
- The E2E script includes Linux Chrome paths, but only macOS was exercised.

### Out of scope for v1

- Terminal/desktop/mobile wrappers, share tunnels, RBAC, database admin and
  cron/scheduling helpers.
- A custom multipage navigation helper (native Streamlit `st.navigation` +
  `st.Page` multipage is supported and shown in `examples/multipage/`),
  authentication, chat streaming transport, or an actual LLM client (the AI
  example uses an offline local responder).
- CI/CD automation: tests and PyPI uploads are run manually.
- Version 0.1.3 is pre-1.0: APIs may change before 1.0.
