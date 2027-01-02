# Architecture

`streamlit-stx` is a thin Python layer over Streamlit's **public**
Components V2 API plus two small prebuilt browser bundles. This document
explains how the pieces fit together, how the zero-call runtime auto-mount
works, and where the seams with Streamlit are.

- [Repository layout](#repository-layout)
- [Python package](#python-package)
- [How Streamlit finds the frontend assets](#how-streamlit-finds-the-frontend-assets)
- [Frontend bundles](#frontend-bundles)
- [The mount payload and V2 bridge](#the-mount-payload-and-v2-bridge)
- [Zero-call runtime auto-mount](#zero-call-runtime-auto-mount)
- [Client-side state, triggers and the minimal-rerun model](#client-side-state-triggers-and-the-minimal-rerun-model)
- [Theme flow](#theme-flow)
- [DataGrid and FilterBar](#datagrid-and-filterbar)
- [`stx.App`](#stxapp)
- [What is not done](#what-is-not-done)

## Repository layout

```text
pyproject.toml                 package metadata + V2 component manifest for the repo
src/streamlit_stx.py           compatibility shim (manifest scanner + `import streamlit_stx`)
src/stx/
  __init__.py                  public API (44 component functions + extras + runtime helpers + theme/App API)
  components.py                44 component wrappers, validation, normalisation
  extras.py                    extra-streamlit-components parity (Router, CookieManager, tab_bar, stepper_bar)
  _renderer.py                 component registration, V2 payloads, auto-mount, asset lookup
  runtime.py                   setup(), setup_state(), toast(), rerun_badge(), debug(), theme_names()
  theme.py                     66-theme registry + native Streamlit TOML export
  themes.json                  generated theme registry (shipped in the wheel)
  app.py                       stx.App (+ .mount() on st.App / stx.App), health_route(),
                               standard_routes(), standard_middleware(),
                               security_headers_middleware(), browser_compat_middleware(), middleware,
                               CloudProxyMiddleware, configure_fastapi(), cloud_proxy_middleware()
  _compat.py                   BrowserCompatMiddleware + Iterator Helpers polyfill (stx.App / standard_middleware)
  cli.py                       `stx` command line
  pyproject.toml               copy of the component manifest, shipped inside the package
  frontend/
    package.json, pnpm-lock.yaml, vite.config.ts, vitest.config.ts, tsconfig.json
    scripts/build.mjs          builds kit + runtime bundles into dist/
    src/                       TypeScript/React source and tests
    dist/                      prebuilt assets (checked in, shipped in the wheel)
examples/                      runnable apps (not shipped in the wheel):
                               quickstart/showcase/dashboard/settings/ai_chat,
                               api_app.py, showcase_api.py, showcase_asgi.py, multipage/
scripts/
  generate_themes.py           regenerates themes.json + generated theme CSS/TS
  benchmark.py                 real, dated benchmarks
  vendor/pydataui_theme.py     vendored palette definitions (build-time only, MIT)
tests/                         pytest suite + tests/e2e/ Playwright suite
docs/                          this documentation
```

## Python package

- **`import stx`** is the public namespace.
- **`components.py`** validates arguments eagerly, normalises options, and calls
  `_renderer.mount(kind, props=..., state=..., triggers=..., state_callbacks=...)`.
  Each wrapper reads its return value from the raw result dict
  (`result[state_key]` for stateful controls, `result[trigger_name]` for
  click/select/confirm events).
- **`_renderer.py`** turns one wrapper call into one Streamlit Components V2
  mount of the shared `streamlit-stx.kit` component and owns the per-run
  auto-mount state.
- **`runtime.py`** exposes `setup()`, `setup_state()`, `toast()`,
  `rerun_badge()`, `debug()`, `theme_names()`.
- **`theme.py`** reads `themes.json` (66 records) and converts tokens to hex
  for native Streamlit `[theme]` config export.
- **`app.py`** subclasses Streamlit's public `st.App` (added in Streamlit
  1.60). If `st.App` is missing, `stx.App(...)` raises a `RuntimeError`
  explaining the version requirement; the rest of the package stays importable.
  Streamlit 1.60–1.68 `st.App` only accepts a script path; callable
  entrypoints (`stx.App(page)`) arrived in Streamlit 1.69. The module detects
  support from the `st.App.__init__` signature annotation with a version
  fallback, rejects callables with a clear `TypeError` on older versions, and
  passes script paths through on every supported version.
- **`_compat.py`** holds the feature-detected Iterator Helpers polyfill and
  the raw-ASGI `BrowserCompatMiddleware` that injects it into Streamlit's HTML
  shell for `stx.App` (Safari before 18.4 support).
- **`src/streamlit_stx.py`** exists only so Streamlit's manifest scanner and
  `import streamlit_stx` both work. Normal code uses `import stx`.

## How Streamlit finds the frontend assets

Streamlit Components V2 discovers component manifests from installed
distributions:

1. Distribution name `streamlit-stx` → importable module `streamlit_stx`.
2. Streamlit reads `pyproject.toml` next to that module (or the distribution
   metadata) and looks for `[[tool.streamlit.component.components]]` entries.
3. `streamlit-stx` declares two entries, `kit` and `runtime`, both with
   `asset_dir = "stx/frontend/dist"`, resolved inside the installed package.
4. At mount time `_renderer.py` calls:

   ```python
   st.components.v2.component(
       "streamlit-stx.kit",
       html='<div data-stx-kit-anchor></div>',
       css="style-*.css",
       js="kit-*.js",
       isolate_styles=True,
   )
   ```

   and analogously `streamlit-stx.runtime` with `js="runtime-*.js"` (no CSS).
   Streamlit resolves the glob patterns inside the declared asset directory.
   The resulting renderer callable is cached per component manager in a
   `WeakKeyDictionary`.

The same manifest is included twice for resilience: at the repository root
(`pyproject.toml`) and inside the package (`src/stx/pyproject.toml`), which is
declared as package data and included in `MANIFEST.in`. The wheel ships
`stx/frontend/dist/`, `stx/themes.json`, and `stx/pyproject.toml`.

If the assets are missing or ambiguous (for example a broken manual copy),
`_renderer.py` raises a `RuntimeError` naming the expected file pattern, and
`stx info` reports the problem with a non-zero exit code.

## Frontend bundles

The frontend under `src/stx/frontend` is a Vite library build:

- **`kit-[hash].js`** — one ES module containing React 19, Radix UI
  primitives (via the unified `radix-ui` package), a small tree-shaken subset
  of Lucide icons, TanStack Table, and all 47 frontend kinds in a single
  `KIT_REGISTRY`. `payload.kind` selects the React component at runtime.
- **`style-[hash].css`** — Tailwind CSS 4 output compiled through
  `@tailwindcss/vite`, with DaisyUI 5 registered as a Tailwind plugin
  (`themes: false`) and the generated theme CSS (`[data-stx-theme="…"]`
  variable blocks) imported in `src/styles.css`.
- **`runtime-[hash].js`** — a dependency-free, CSS-free client runtime
  (≈ 7 kB) that syncs the Python-requested theme with browser storage,
  installs `window.stx`, and drives the invisible native Streamlit chrome
  override for System/explicit themes (`lib/nativeTheme.ts`).

`scripts/build.mjs` builds the kit first (config in `vite.config.ts`) and
then the runtime with a second inline Vite config. Both builds define
`process.env.NODE_ENV` as `"production"`. The build is deterministic enough
for normal use; content hashes change when source changes, and
`_renderer.py` locates files by glob, so no Python code names a hash.

Every component call renders through the **same** `streamlit-stx.kit`
component — there is no per-component iframe or per-component bundle. Each
mount renders a `div.stx-root[data-stx-root][data-stx-kind][data-stx-key]`
carrying `data-stx-theme`, wrapped by:

1. `KitErrorBoundary` — a render failure shows an inline alert and logs to the
   console instead of blanking the app.
2. `ThemeProvider` — per-root theme context (no React context is shared across
   separate Streamlit mount roots).
3. `PortalContext` — a portal container inside the component root, so Radix
   overlays (dialogs, popovers, menus, tooltips) open without clipping and
   stay within the component's own DOM.
4. `TooltipProvider` and `StxProvider` (the bridge context).

`isolate_styles=True` keeps the kit stylesheet from being injected as a global
reset into Streamlit's page.

## Loading screen and anti-FOUC

Every mount's component HTML starts with an inline critical-CSS block
(`<style data-stx-boot-style>`) followed by a styled status element
(`<div data-stx-boot role="status" aria-live="polite">` containing a spinner
and "Loading…" label) placed before `<div data-stx-kit-anchor>`. Because the
HTML and CSS travel together in the same V2 HTML payload, the very first paint
is already styled: there is no unstyled-HTML flash and no CSS-only state
without markup.

On the client, `kit.tsx` waits until the shadow-root `<link rel="stylesheet">`
has loaded (`link.sheet` becomes available) before rendering React. If the
stylesheet fails to load, the inline loader switches to a styled error alert
(`data-stx-boot-error="true"`, `role="alert"`, "streamlit-stx styles failed
to load.") and never mounts unstyled kit content. Once React commits,
`KitShell` calls `onReady` and the boot element is removed. If only the JS
bundle is delayed or fails, the styled loader remains visible.

`prefers-reduced-motion: reduce` disables the spinner animation. The E2E suite
delays CSS and JS independently and asserts a visible flex-layout boot loader
with a spinner and label, zero `[data-stx-root]` elements before assets are
ready, removal after mount, and zero console errors.

## The mount payload and V2 bridge

Each `stx.*` call builds this JSON payload for the frontend:

```json
{
  "kind": "input",
  "key": "_stx_input_name",
  "props": { "label": "Name", "placeholder": "Type…" },
  "state": { "value": "Ada" },
  "events": ["value"],
  "theme": { "defaultTheme": "nord", "persist": true, "storageKey": "stx-theme" }
}
```

- `props` drops `None` values so the frontend's own defaults apply.
- `state` holds the current value for every state key the wrapper declares
  (from `st.session_state[mount_key]` if present, otherwise the default).
- `events` lists trigger names whose callbacks Python registered.
- `theme` comes from `st.session_state["__stx_setup__"]` when present,
  otherwise `{defaultTheme: "light", persist: true, storageKey: "stx-theme"}`.

**Streamlit side.** `_renderer.mount()` passes `data=payload` and
`default=dict(state)` to the V2 renderer. Components V2 calls a callback named
`on_<key>_change` whenever a state value named `<key>` changes, and calls
`on_<event>_change` when the frontend fires trigger `<event>`. The bridge
registers both kinds of callback for every declared state key and trigger,
even when the user passed no Python callback, so interactions still rerun the
script and persist state the way native Streamlit widgets do.

**Callback invocation.** Trigger callbacks and state callbacks read the flat
value from `st.session_state[mount_key]` (`_make_callback`) and call the
user's function through `invoke_callback`, which inspects the callable's
signature: a callable that accepts a positional argument receives the
value/payload; a zero-argument callable is called with no arguments.

**Frontend side.** `useStxState(name, fallback)` (in `lib/bridge.tsx`) keeps an
instant local React copy and calls Streamlit's `setStateValue(name, value)`
only when the value actually changed; values pushed from Python (for example
session-state resets) flow back into the local copy. `useStxLocal` is
in-memory local state for UI details that never need Python. `useTrigger()`
returns a function that calls `setTriggerValue(name, value)` **only if Python
advertised that event name** in `events`.

**Raw state.** State is stored flat in `st.session_state[mount_key]`, e.g.
`st.session_state["_stx_input_name"] == {"value": "Ada"}`. Mount keys are
`_stx_<kind>_<key>` for explicit keys and
`_stx_<kind>_<sha1[:12]>` for auto keys, where the hash covers the callsite
(`relative path:line:function` of the first frame outside `stx`), kind, sorted
state keys, sorted trigger names, width, and height — deliberately not props.

`_renderer.py` also records `mount_key → kind` in
`st.session_state["__stx_components__"]`, which `stx.debug()` reads.

### Known Components V2 quirk

Streamlit Components V2 skips `on_<key>_change` callbacks for a state key
named `value` when its value is a **dict**. `filter_bar` therefore stores its
applied filters under the state key `filters` (and Python exposes the return
value, not the raw key). `data_grid` keeps the page under `page` and uses
triggers for row clicks and selection. Don't name a dict-valued state key
`value` in new wrappers.

## Zero-call runtime auto-mount

The client runtime is only needed for theme synchronisation and
`window.stx`. Users should not have to call anything to get it, so the first
`stx.*` call in a script run mounts it automatically before the kit component.

```text
mount(kind, …)
  ├─ compute mount key + payload
  ├─ if STX_AUTO_MOUNT enabled
  │    and active ScriptRunContext exists
  │    and this run has no runtime state yet:
  │        mount_runtime(theme/persist/storage_key from stored setup, or defaults)
  ├─ mount kit component
```

How per-run state is tracked:

- Streamlit's script run context is fetched through `get_script_run_ctx()`
  (imported from `streamlit.runtime.scriptrunner_utils.script_run_context`,
  with a fallback import from `streamlit.runtime.scriptrunner`; any failure
  returns `None`).
- The context object is **not hashable**, so state cannot live in a
  `WeakKeyDictionary`. Instead two attributes are stored on the per-run
  context: `_stx_runtime_state` (`"mounted"` or `"suppressed"`) and
  `_stx_runtime_token = (id(ctx), id(cursors))`. When a new run starts,
  Streamlit provides a fresh `cursors` mapping; the token no longer matches
  and the state reads as `None`. If a Streamlit version ever reuses the
  context object *and* the cursors mapping identity, the state would look
  "already mounted" for that run; this is an accepted heuristic, not a
  documented Streamlit guarantee.
- `mount_runtime()` returns immediately if any state is already set for this
  run. Otherwise it mounts `streamlit-stx.runtime` (`height=0`) with
  `{theme, force, persist, storageKey}` and marks the run `"mounted"`.
- `suppress_runtime()` — called by `stx.setup(mount=False)` — marks an
  otherwise-unset run `"suppressed"`, which makes both explicit mounting and
  auto-mount no-ops for the rest of that run.
- `auto_mount_enabled()` reads `STX_AUTO_MOUNT` (default on; `0`, `false`,
  `no`, `off` case-insensitively disable it).
- In bare mode (outside a Streamlit script run, e.g. unit tests calling
  wrappers directly, or Streamlit's ASGI discovery importing a module)
  there is no context. Every public call (`components`, `setup`,
  `setup_state`, `toast`, `rerun_badge`, `data_grid_page`, `debug`) returns its
  default without touching `st.session_state` or mounting components, and
  `get_script_run_ctx(suppress_warning=True)` is used, so no Streamlit
  bare-mode warnings are emitted.

Consequences worth knowing:

- `stx.setup()` **before** components mounts the runtime itself; the later
  auto-mount check sees `"mounted"` and does nothing.
- `stx.setup()` **after** a component runs too late to affect that run's
  already-mounted runtime. The configuration is stored in session state and
  the next run's auto-mount (or explicit `setup()`) uses it. Call `setup()`
  first.
- With auto-mounting disabled (`STX_AUTO_MOUNT=0`), only an explicit
  `stx.setup()` mounts the runtime. Components still render, but client-side
  theme syncing from Python (`theme=`, `persist=`, `storage_key=`) is only
  applied after `setup()` mounts the runtime.

This is the only place the package reaches into a non-top-level Streamlit
module path (`streamlit.runtime.scriptrunner_utils.script_run_context`), and
the import is defensive: if the path moves, auto-mount simply does not happen
and explicit `stx.setup()` (whose runtime mount passes through the same
`mount_runtime()` code) still works. Nothing in Streamlit is patched.

## Client-side state, triggers and the minimal-rerun model

The promise is **minimal reruns**, not zero reruns:

- **Local-only UI state** (React state or `useStxLocal`): opening/closing
  dialogs, sheets, popovers, dropdowns and command palettes; typing in inputs
  before blur/Enter; FilterBar drafts; DataGrid sort/filter/page in client
  mode; theme selection; accordion/thinking-block expansion. These never call
  `setStateValue` or `setTriggerValue`, so Python does not run.
- **Committed state** (`useStxState`): a control calls `setStateValue` only
  when its value actually changes. Streamlit reruns once per commit. State
  echoes from Python are ignored client-side (compared with `sameValue`), so
  a rerun does not bounce back as another change.
- **Triggers**: buttons, row clicks, Apply selection, command selection,
  prompt chips and dialog confirm/cancel call `setTriggerValue`; Python
  registers `on_<event>_change` only for the events the wrapper declares.
  Trigger-enabled components advertise only supported event names, so
  `useTrigger()` never fires an unregistered event.
- **FilterBar Apply**: the draft lives in React state; Apply writes the whole
  dict as one state change under key `filters`, producing exactly one rerun
  regardless of how many fields changed.
- **Toasts**: `stx.toast()` mounts a `toaster` component kind carrying the
  toast payload on the current run. The toast is rendered in the kit's own
  layer; its auto-dismiss timer is client-side, and on the next rerun it is
  gone unless the script mounts it again.

`stx.rerun_badge()` counts *script runs* in
`st.session_state["__stx_run_count__"]`; the E2E suite uses it to assert
rerun counts for each interaction.

## Theme flow

1. Python sends `theme: {defaultTheme, persist, storageKey}` in every kit
   payload and mounts the runtime with `{theme, force, persist, storageKey}`.
2. The runtime writes `localStorage[<key>]` (or `sessionStorage` when
   `persist=False`), records `<key>:setup` when Python applies a theme, and
   dispatches `stx:theme-change` on `window`. The stored value is the raw
   preference: a bundled theme name or the reserved `"system"` selector.
3. Each `ThemeProvider` resolves the stored preference (else the payload's
   `defaultTheme`) to a bundled theme name: `"system"` maps to `"light"` or
   `"dark"` from the OS `prefers-color-scheme` query and updates live when the
   OS changes. It sets `data-stx-theme` to the resolved name on its root; CSS
   variables scoped to `[data-stx-theme="name"]` restyle the component
   instantly.
4. `theme_picker` / `theme_toggle` / `window.stx.setTheme()` write storage
   and dispatch the same event. No rerun, no network request. The picker
   offers 66 themes plus a conditional System row; the toggle from System
   chooses the explicit opposite of the resolved OS mode.
5. Native Streamlit chrome synchronisation (`lib/nativeTheme.ts` +
   generated `themeModes.ts`): for an explicit theme, the runtime wraps
   `window.matchMedia("(prefers-color-scheme: dark)")`, resets a previously
   pinned native Light/Dark choice to System/Auto via Streamlit's hidden main
   menu radio, dispatches `afterprint` so Streamlit re-themes itself, and
   re-asserts on real OS changes. For `"system"` no override is installed and
   native chrome follows the OS itself. A static `[theme]` config hides
   Streamlit's radio and pins native chrome; see
   [theming.md](theming.md#system-mode-and-native-streamlit-chrome).

The runtime only overrides a client-side choice when the Python `theme`
argument changed since the last setup-applied value (`<key>:setup`) or when
`force=True`. See [theming.md](theming.md) for the full rules and storage
keys.

## DataGrid and FilterBar

- **Client DataGrid**: TanStack Table handles sorting, global filtering and
  pagination in React (`useReactTable` with `getPaginationRowModel`,
  `getFilteredRowModel`, `getSortedRowModel`). The page indicator derives from
  the filtered row count (`Page X of max(1, pageCount)`). Selection checks are
  local React state, persisted in the component mount for the lifetime of the
  key; clicking "Apply selection" fires the `selection_change` trigger with
  the selected row dicts, and clicking a row fires `row_click` with
  `{index, row}`. Both rerun once.
- **Server DataGrid** (`server_side=True`): the grid keeps exactly one V2
  state key, `page` (1-based). Changing page commits `page`, reruns once, and
  calls `on_page_change`. Python reads the page **before** rendering via
  `stx.data_grid_page(key, default=1)` and fetches that slice.
- **FilterBar**: fields (text, select, date, toggle, chips, number) draft
  locally; Apply commits the dict once under `filters`; Reset restores
  defaults; `loading=True` disables controls.

## `stx.App`

`stx.App` subclasses `st.App` and adds three things before delegating:

1. **Health route** — a `GET` route at `/healthz` (or `healthz_path=`),
   inserted at the front of the route list unless the user passed a route
   with the same path (the user's route wins). Disable with `healthz=False`.
   The response is `JSONResponse(health_payload(started_at), headers={"Cache-Control": "no-store"})`
   with `{status, service, version, streamlit, uptime_seconds}` — no
   configuration or secrets. `health_route(path)` returns the same endpoint
   as a standalone Starlette `Route` for use with a plain `st.App`.
2. **Security headers** — `SecurityHeadersMiddleware` is prepended to the
   user's middleware list. It is a raw ASGI middleware (not
   `BaseHTTPMiddleware`) so streaming, WebSockets, lifespan and background
   tasks pass through untouched. On `http.response.start` it appends each
   configured header that is not already present; existing headers are never
   overwritten. Defaults are `x-content-type-options: nosniff`,
   `referrer-policy: strict-origin-when-cross-origin`,
   `x-frame-options: SAMEORIGIN`. No CSP header is added. Pass
   `security_headers=False` or a `{name: value}` mapping to customise.
3. **Browser compatibility shim** — `BrowserCompatMiddleware` is appended as
   the innermost middleware (so it runs right after Streamlit's response and
   before any user compression middleware). Streamlit 1.68/1.69's frontend
   calls ES2025 Iterator Helpers (`map.keys().toArray().toSorted(...)`) with
   no fallback, which throws `e.keys().toArray is not a function` in Safari
   before 18.4 and leaves a blank page. The middleware buffers only
   uncompressed 200 `GET` `text/html` responses, injects
   `<script data-stx-browser-compat>` with a feature-detected polyfill right
   after `<head>`, sets `content-length` and removes a stale `etag`. All other
   responses, WebSockets, lifespans and streaming assets pass through
   untouched. Browsers that already implement the helpers are unchanged.
   Disable with `browser_compat=False` (for example under a strict CSP that
   forbids inline scripts; whitelist the hash of
   `stx._compat.compat_script_tag()` to allow it). This covers apps served
   through `stx.App` only; plain `streamlit run app.py` serves Streamlit's
   static HTML itself, so on Safari before 18.4 use Streamlit 1.67.0 for that
   mode (see `docs/compatibility.md`).

`secrets`, `lifespan`, `routes`, `middleware`, `on_script_error`,
`exception_handlers` and `debug` are forwarded unchanged to `st.App`.
`healthz_path` is validated up front (absolute, not `/`, no query, fragment
or trailing slash, and not under Streamlit's reserved prefixes `/_stcore/`,
`/media/`, `/component/`, `/static/`).

**Entrypoints.** `stx.App` accepts the same first argument as `st.App`:
a script path on Streamlit 1.60+, and additionally a zero-argument callable
(`stx.App(page)`) on Streamlit 1.69+ (when upstream `st.App` gained callable
entrypoints). On 1.60–1.68 a callable raises a `TypeError` explaining the
1.69 requirement before any state is changed; pass `stx.App("app.py")`
instead. Both forms are tested live with uvicorn on 1.69; the script-path form
is tested live on 1.60.0 and 1.67.0.

**Running it.** `streamlit run` (tested on 1.60.0, 1.67.0 and 1.69.0) discovers
top-level assignments of `st.App(...)`, `FastAPI(...)` and `Starlette(...)`
via AST + import mapping, but it does **not** recognise `stx.App(...)`. A
module whose only ASGI object is `stx.App(...)` is therefore executed as a
plain Streamlit script (the app object is ignored and the page is never
served). Run `python app.py` (`app.run()`) or `uvicorn module:app`, or mount
the instance on FastAPI/Starlette with `app.mount("/", stx.App(...))`. Plain
`st.App("main.py", ...)` scripts served by `streamlit run` work on 1.60+ and
can add `stx.health_route()` to their `routes`; `examples/api_app.py` uses
the callable form (needs Streamlit 1.69+) and also works with `streamlit run`
on 1.69 because of its `api = FastAPI(...)` assignment. Normal
`streamlit run script.py` apps keep working with every `stx.*` component. Only
one `stx.App` per process is supported, matching `st.App`'s process-global
script-path model.

**Plain `st.App` helpers (reverse topology).** Because `streamlit run` does
not discover `stx.App(...)`, the kit exposes the same bell and whistles as
standalone Starlette pieces for plain `st.App`:

- `stx.health_route(path="/healthz")` — a Starlette `Route` serving
  `health_payload()` with `Cache-Control: no-store`.
- `stx.standard_routes(routes=None, *, healthz=True, healthz_path="/healthz")`
  returns a new list with the health route prepended unless `healthz=False`
  or a user route already owns that path. The input list is not mutated.
- `stx.standard_middleware(middleware=None, *, security_headers=True,
  browser_compat=True)` returns security headers outermost, then the user
  middleware, then the browser-compat shim innermost — matching `stx.App`.
- `stx.security_headers_middleware(...)` and
  `stx.browser_compat_middleware()` build the individual `Middleware` objects
  (`None` for disabled security headers).
- Both `stx.App` and plain `st.App` have a FastAPI-style `.mount(path, app,
  name=None)` method (`stx` adds it to `st.App` when imported). It appends a
  route to Streamlit's `_user_routes` and re-runs Streamlit's route
  validation, rolling back on failure. `mount("/api", api)` appends a regular
  Starlette `Mount`; `mount("/", api)` appends `_RootMountRoute`, which claims
  a request only when the mounted app has a matching route or the path is
  under the top-level prefix of one of its routes, and never for Streamlit's
  own namespaces (`/`, `/_stcore`, `/media`, `/component`, `/static`, `/auth`,
  `/app/static`, `/oauth2callback`, `/manifest.json`, `/favicon.png`,
  `/index.html`). That keeps Streamlit at `/` while FastAPI serves its routes
  (`/api/health`, `/docs`, `/openapi.json`, `/api/*` 404s) beside it. Calls
  must happen before the first request.

`examples/showcase_asgi.py` uses these with upstream `st.App`: Streamlit owns
`/`, FastAPI is attached with `streamlit_app.mount("/", api)` (`/api/health`,
`/api/items`, Swagger UI at `/docs`, OpenAPI at `/openapi.json`), while
`/healthz`, headers and the polyfill come from the stx helpers. `streamlit run
examples/showcase_asgi.py` works on Streamlit 1.60+ through ASGI discovery
(`st.App` is a known constructor; verified on 1.60.0, 1.67.0 and 1.69.0); the
same module also runs via `python` or `uvicorn ...:app`. Starlette's `Mount`
does not run a mounted sub-app's lifespan, so a FastAPI sub-app with
startup/shutdown hooks must compose that lifespan in
`st.App(..., lifespan=...)`.

**Deployment platforms.** Streamlit Community Cloud only executes
`streamlit run <main file>`; it never runs a custom uvicorn command. On
Streamlit 1.60+ (verified on 1.60.0, 1.67.0 and 1.69.0), `streamlit run`
auto-detects a top-level `FastAPI(...)` / `st.App(...)` assignment in the main
file and serves that ASGI app with uvicorn in-process on the single port. Both
topologies therefore work as an ASGI main file (Community Cloud does not
officially document ASGI hosting):

- Streamlit parent: `examples/showcase_asgi.py`
  (`streamlit_app = st.App(...)` with `streamlit_app.mount("/", api)`, Swagger
  at `/docs` locally, stx helpers for `/healthz`, headers and polyfill).
- FastAPI parent: `examples/showcase_api.py` (`api = FastAPI(...)` calling
  `api.mount("/", streamlit_app)`, Swagger at `/docs`, `stx.App` supplies
  `/healthz`, headers and polyfill).

Both topologies expose the same app routes: Streamlit at `/`, API routes
`/api/health` and `/api/items`, Swagger UI `/docs`, OpenAPI `/openapi.json`,
and `/healthz`. On Community Cloud the app is proxied under `/~/+/` (the
public `/` is the Cloud shell), so the public URLs are `/~/+/`, `/~/+/api/*`,
`/~/+/docs`, `/~/+/openapi.json` and `/~/+/healthz`. Since 1.2.0 both mount
topologies automatically attach `stx.CloudProxyMiddleware`, which makes stock
FastAPI `/docs` prefix-aware (`/~/+/docs`), copies `?access_token=` into
`Authorization: Bearer` (Cloud strips auth headers) and remaps proxy-blocked
`401/403/422/429` responses to `400` JSON behind `*.streamlit.app`; see
[`community-cloud.md`](community-cloud.md) and
[`fastapi-auth.md`](fastapi-auth.md).

With a plain Streamlit main file, only the Streamlit UI is served; for Safari
< 18.4 there, pin `streamlit>=1.60,<1.68` (1.67.0). Self-host either wrapper
under uvicorn (EC2, Docker, local) for a fully supported deployment.
Step-by-step developer walkthroughs for both topologies (and the troubleshooting
table): [`mounting-and-multipage.md`](mounting-and-multipage.md).

**FastAPI mounting.** `examples/showcase_api.py` and
`examples/multipage/api.py` use script-path `stx.App(Path(__file__).with_name(...))`
so they work on Streamlit 1.60+:
`api = FastAPI(lifespan=streamlit_app.lifespan())`, API routes (`/api/health`,
`/api/items`, `/api/pages`) registered first, then `api.mount("/", streamlit_app)`
last. The parent lifespan starts/stops Streamlit once; API routes and
`/openapi.json` keep precedence while `/`, `/<page>`, `/static/*` and `/healthz`
reach `stx.App`. A plain `api.mount("/", stx.App(...))` without `lifespan=`
relies on `st.App` auto-start (see `examples/api_app.py`).

The reverse mount is `examples/showcase_asgi.py`:
`streamlit_app.mount("/", api)` on upstream `st.App`, with `api` owning
`/api/health`, `/api/items`, Swagger `/docs` and OpenAPI `/openapi.json`
beside Streamlit at `/` (same URLs as the FastAPI-parent example; mounted
FastAPI routes do not run their lifespan, so `st.App(..., lifespan=...)` is
only needed if the API has startup/shutdown hooks).

**Multipage.** `examples/multipage/app.py` uses native Streamlit multipage:
`st.set_page_config`, `stx.setup(theme=...)` and shared session-state seeds run
in the entrypoint before `st.navigation([st.Page(...), ...], position="top").run()`.
Each page in `app_pages/` is an ordinary Streamlit script using `stx.*`.
Auto-mount state is per script run, so the runtime mounts once on each page's
first `stx.*` call; the user's client-side theme pick persists in browser
storage across page changes, and `st.session_state` is shared by all pages.
`streamlit run examples/multipage/app.py` and the FastAPI mount in
`examples/multipage/api.py` both run the same entrypoint. See
[`mounting-and-multipage.md#multipage-apps`](mounting-and-multipage.md#multipage-apps)
for the multipage layout, mounting snippets and Community Cloud URLs.

## Typing and TypeScript surface (1.4.0; current release 1.5.2)

- `src/stx/py.typed` marks the Python package as PEP 561 typed; stable payload
  shapes are named in `stx/types.py` and re-exported as `stx.types` without
  changing `stx.__all__` (77 names).
- `src/stx/frontend/types/window-stx.d.ts` declares `window.stx` and the
  `stx:theme-change` event; `stx-client.ts` adds zero-dependency `getStx()` and
  `onStxThemeChange()` helpers. `scripts/build.mjs` copies both into
  `frontend/dist/` so the wheel ships them and `stx typings` can copy them
  into a user project. See [`typescript.md`](typescript.md).
- TypeScript support covers custom components, `window.stx` declarations and
  typed API clients; it is not a standalone React application framework and it
  does not patch Streamlit's frontend shell. Moving a customer-facing UI to a
  TypeScript SPA while keeping FastAPI/PyO3 is described in the
  [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).

## What is not done

- No Streamlit internals are patched, and no Python-side proxy intercepts
  reruns. The one class-level extension is `st.App.mount` (added only when
  missing): it appends routes to `st.App`'s `_user_routes` list and calls
  `_validate_routes` (defensively, via `getattr`; a clear `RuntimeError` is
  raised if a future Streamlit renames them), the same storage Streamlit's
  own `routes=` uses.
- No server-side theme switching beyond `setup(theme=...)` delivery and
  native `config.toml` export. Native chrome sync is client-side and verified
  on Streamlit 1.69.0; a static single `[theme]` config cannot be overridden
  from the browser.
- No published npm package, standalone React component library or supported
  way to patch/replace Streamlit's frontend shell with a TypeScript app; see
  the
  [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).
- No custom multipage navigation helper (native Streamlit
  `st.navigation`/`st.Page` multipage works and is shown in
  `examples/multipage/`), auth, database/admin tooling, tunnelling,
  mobile/desktop packaging, or scheduled jobs.
- Published to PyPI as `streamlit-stx` (0.1.0, 0.1.1, 0.1.2, 0.1.3, 1.0.0,
  1.1.0, 1.1.1, 1.1.2, 1.1.3, 1.2.0, 1.3.0, 1.4.0, 1.5.0, 1.5.1 and 1.5.2; uploaded
  manually with `twine`); no public custom-theme registration API in 1.5.2. No
  CI/CD workflow is included.
