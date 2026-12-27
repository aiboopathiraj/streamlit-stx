# streamlit-stx

PyDataUI-style polish for Streamlit, staying **Streamlit-first**.

`streamlit-stx` (import name `stx`) is a standalone extension kit for Streamlit
1.60+ on Python 3.11+. It adds 66 switchable themes, 44 polished components
built with React 19, Radix UI, shadcn/ui-style primitives, Tailwind CSS 4 and
DaisyUI 5, a tiny client runtime that **auto-mounts on the first `stx.*` call**,
and a minimal-rerun interaction model — all using Streamlit's public APIs.

> Status: **v1.0.0, stable, available on PyPI as [`streamlit-stx`](https://pypi.org/project/streamlit-stx/).**
> Install with `pip install streamlit-stx` (or from GitHub / a local clone; see
> [Install](#install)). Everything below was verified by the test suites in
> this repository; see [Verified vs. not verified](#verified-vs-not-verified).

## Demo video

[![Watch the streamlit-stx walkthrough on YouTube](https://img.youtube.com/vi/y-g38hxzCmk/hqdefault.jpg)](https://youtu.be/y-g38hxzCmk)

Watch the walkthrough on YouTube: https://youtu.be/y-g38hxzCmk

## Highlights

- **Zero-call runtime**: calling any `stx.*` component automatically mounts the
  client runtime once per script run. `stx.setup()` is optional; themes and
  client-side switching work without it.
- **66 themes** (35 DaisyUI palettes + 31 curated palettes; 43 light, 23 dark)
  with instant client-side switching, searchable picker, light/dark toggle and
  optional native Streamlit `config.toml` export.
- **44 component kinds**: buttons, inputs, selects, sliders, tabs, dialogs,
  sheets, command palette, toasts, metric/bento cards, a TanStack DataGrid,
  FilterBar, AI chat building blocks and more. `stx.App` adds a JSON health
  endpoint and security headers on top of Streamlit's public `st.App`.
- **Minimal reruns**: opening dialogs, switching themes, sorting/filtering/paging
  a client DataGrid, typing, and drafting filters are local browser state (0
  reruns). Committed values rerun once; FilterBar commits every changed field
  together in exactly one rerun.
- **Prebuilt frontend**: the compiled JS/CSS ships inside the wheel. Users need
  no Node.js; Node/pnpm are only needed to rebuild the frontend.
- **Non-invasive**: built only on Components V2 (`st.components.v2.component`),
  `st.session_state`, `st.App`, `config.toml` and CSS variables. No Streamlit
  internals are patched. Streamlit's own widgets keep working next to `stx`.

## Install

From PyPI:

```bash
pip install streamlit-stx
# optional FastAPI extra (for the API mounting example):
pip install "streamlit-stx[app]"
```

Or from GitHub:

```bash
pip install "streamlit-stx @ git+https://github.com/aiboopathiraj/streamlit-stx.git"
# or inside an existing Streamlit project:
pip install "git+https://github.com/aiboopathiraj/streamlit-stx.git"
```

Or from a clone:

```bash
git clone https://github.com/aiboopathiraj/streamlit-stx.git
cd streamlit-stx
python -m venv .venv && . .venv/bin/activate
pip install -e .
```

Requirements: Python ≥ 3.11, Streamlit ≥ 1.60 (tested on 3.13.5 with 1.69.0,
1.67.0 and 1.60.0). `stx.App` needs Streamlit's `st.App` (1.60+). The callable
form `stx.App(page)` needs **Streamlit ≥ 1.69** (Streamlit added callable
`st.App` entrypoints in 1.69); on Streamlit 1.60–1.68 pass a script path,
`stx.App("app.py")`. FastAPI is optional and only used by the API example /
mounting docs.

## Quick start

Save as `app.py` and run `streamlit run app.py`:

```python
import streamlit as st
import stx

st.set_page_config(page_title="Hello stx", layout="centered")
st.title("streamlit-stx")

# Optional: the client runtime auto-mounts on the first stx.* call.
# stx.setup(theme="nord")

left, right, _ = st.columns([1, 1, 3])
with left:
    stx.theme_picker(key="picker")      # 66 themes, switched in the browser
with right:
    stx.theme_toggle(key="toggle")      # light/dark, remembers your picks

stx.rerun_badge("Script runs", key="runs")

if stx.button("Say hello", icon="sparkles", key="hello"):
    stx.toast("Hello from Streamlit!", title="Done", variant="success", key="toast")
```

Working examples live in [`examples/`](examples):

| File | What it shows |
| --- | --- |
| `examples/quickstart.py` | Smallest app: auto-mounted runtime, theme controls, rerun badge, input, toast. |
| `examples/showcase.py` | Every one of the 44 component kinds on one page. |
| `examples/dashboard.py` | Ops dashboard: FilterBar drafts + apply once, client and server DataGrid, metric/bento cards. No `stx.setup()` call. |
| `examples/settings.py` | Forms, confirm dialog, avatar, date/slider/number inputs, JSON viewer. |
| `examples/ai_chat.py` | Offline AI-chat shell using `thinking_block`, `prompt_chips`, `command_palette`, `json_viewer`, toasts. |
| `examples/api_app.py` | Callable `stx.App(page)` with `/healthz`, mounted in FastAPI (`uvicorn examples.api_app:api --port 8501`; the callable form needs Streamlit 1.69+). |
| `examples/showcase_api.py` | FastAPI API (`/api/health`, `/api/items`) serving the complete 44-kind showcase through script-path `stx.App(Path(...))` (`uvicorn examples.showcase_api:api --port 8501`, works on Streamlit 1.60+). |
| `examples/multipage/` | Native multipage app (`st.navigation` + `st.Page`): `app.py`, `app_pages/{home,analytics,settings}.py`, shared session state and persistent theme, plus `api.py` mounting it in FastAPI (`uvicorn examples.multipage.api:api --port 8502`). |

```bash
streamlit run examples/showcase.py                 # plain Streamlit script
uvicorn examples.showcase_api:api --port 8501      # showcase mounted beside FastAPI routes
streamlit run examples/multipage/app.py            # native multipage
uvicorn examples.multipage.api:api --port 8502     # multipage mounted beside FastAPI routes
```

## Zero-call auto-mount

You do not have to call anything to enable runtime features:

1. The **first `stx.*` call in a script run** mounts the tiny client runtime
   (≈ 1.3 kB JS) before the component, using any configuration stored by
   `stx.setup()` or defaults (`theme: None` → keep the browser's stored theme,
   or `"light"` on a first visit; `persist: True`; storage key `"stx-theme"`).
2. The runtime is mounted **at most once per script run**. Calling
   `stx.setup()` before components mounts it once with your configuration; the
   auto-mount is then a no-op. A later `stx.setup()` in the same run updates
   stored config for the next run but does not mount a second runtime.
3. **Call `stx.setup()` near the top of the script, before any component**, if
   you use it. Parameters: `theme`, `persist`, `storage_key`, `force`,
   `mount`.

Opting out / controlling it:

| Goal | How |
| --- | --- |
| Disable auto-mount for a process | `STX_AUTO_MOUNT=0` (also accepts `false`, `no`, `off`). Then only an explicit `stx.setup()` mounts the runtime. |
| Disable auto-mount for the current run | Call `stx.setup(mount=False)` before any component. |
| Only change defaults without mounting | `stx.setup(theme=..., mount=False)` — still passes the theme to components. |
| Pin a theme, ignoring a user's client-side pick | `stx.setup(theme="nord", force=True)` before components; re-applies on every run. |
| Avoid overwriting a user's saved theme | Pass `stx.setup(theme="nord")` **without** `force`; it applies when the value changes, then the browser's pick is kept. |

## Minimal reruns, honestly

`streamlit-stx` promises **minimal reruns**, not zero reruns. A rerun happens
when a value commits to Python (state change or trigger). The table below is
what the real-browser E2E suite asserts in `tests/e2e/run.mjs`.

| Action | Streamlit reruns |
| --- | --- |
| Switch theme in `theme_picker` / `theme_toggle` (no `on_change`) | 0 |
| Open/close `dialog`, `alert_dialog`, `sheet`, `popover`, `dropdown_menu`, `command_palette` | 0 until confirm/cancel/select commits |
| Type in `input` / `textarea` (not `live`) | 0; one rerun on blur or Enter |
| Draft filters in `filter_bar` | 0; **exactly 1** rerun on Apply / Reset no matter how many fields changed |
| Client `data_grid`: sort, filter, change page | 0 |
| Client `data_grid`: row click / Apply selection | 1 each |
| Server `data_grid`: change page | 1 (Python fetches that page) |
| `command_palette` select, `prompt_chips` click | 1 |
| `stx.button` click | 1 |
| `stx.toast` | 0; rendered on the run that mounts it, gone on the next rerun unless mounted again |

Stateful controls (`tabs`, `accordion`, `select`, `combobox`, `slider`,
`switch`, `checkbox`, `number_input`, `date_picker`, `toggle_group`, …) commit
their value like native Streamlit widgets and rerun once per commit.

## Components

`import stx` exposes **44 public UI functions**: 42 component functions plus
the `data_grid_page` helper (43 exports from `stx.components`) and
`rerun_badge` / `toast` from `stx.runtime`. Categories:

- **Controls**: `button`, `link_button`, `input`, `textarea`, `number_input`,
  `checkbox`, `switch`, `checkbox_group`, `radio_group`, `select`, `combobox`,
  `slider`, `toggle_group`, `date_picker`, `theme_picker`, `theme_toggle`
- **Disclosure & overlays**: `tabs`, `accordion`, `dialog`, `alert_dialog`,
  `sheet`, `popover`, `tooltip`, `dropdown_menu`, `command_palette`
- **Display & layout**: `card`, `metric_card`, `bento_card`, `bento_grid`,
  `badge`, `alert`, `avatar`, `separator`, `skeleton`, `progress`, `kbd`,
  `empty_state`, `json_viewer`, `rerun_badge`, `toast`
- **Data & AI**: `data_grid` + `data_grid_page`, `filter_bar`, `prompt_chips`,
  `thinking_block`

Full per-component reference (signatures, returns, callbacks, rerun behaviour,
examples): [`docs/components.md`](docs/components.md).

### DataGrid and FilterBar in 30 seconds

```python
filters = stx.filter_bar(
    [
        {"name": "q", "label": "Search", "type": "text"},
        {"name": "region", "label": "Region", "type": "select",
         "options": [{"label": "All", "value": "all"}, {"label": "EU", "value": "eu"}]},
        {"name": "plans", "label": "Plans", "type": "chips", "options": ["Starter", "Growth"]},
    ],
    value={"q": "", "region": "all", "plans": []},
    on_change=lambda v: st.session_state.__setitem__("filters", v),
)

rows = stx.data_grid(
    visible_rows, [{"key": "order", "label": "Order"}, {"key": "amount", "label": "Amount", "format": "number"}],
    title="Orders", page_size=8, filterable=True, selectable=True,
    selection_label="Use selected rows",
    on_selection_change=lambda selected: st.session_state.__setitem__("selected", selected),
    key="orders",
)
```

- FilterBar keeps drafts in the browser and commits all fields together on
  **Apply** (one rerun). It returns the applied filter dict.
- A client-side `data_grid` sorts/filters/pages locally (0 reruns). `on_row_click`
  receives `{"index", "row"}`; `on_selection_change` receives a list of row
  dicts. The wrapper returns `{"page": int, "selected_rows": list | None,
  "clicked_row": dict | None}` for the current run.
- For server-side paging, read the page **before** rendering the grid:

  ```python
  page = stx.data_grid_page("orders", default=1)
  rows = fetch_page(page)            # your Python code
  stx.data_grid(rows, columns, key="orders", page=page, page_size=10,
                server_side=True, total_rows=total, on_page_change=...)
  ```

  With `server_side=True` the grid keeps one persistent state key, `page`
  (1-based); changing page reruns once. See
  [`examples/dashboard.py`](examples/dashboard.py).

## Themes

- 66 bundled themes: 35 DaisyUI built-ins (including `light`, `dark`, `nord`,
  `dracula`, `synthwave`, `retro`, `cupcake`, `cyberpunk`, …) and 31 curated
  palettes (`catppuccin`, `claude`, `cursor`, `linear`, `vercel`, `stripe`,
  `supabase`, `tokyo_night`, `aurora_glass`, `bauhaus`, …).
- Switching happens **in the browser**: the runtime writes the choice to
  `localStorage` (key `stx-theme` by default; `persist=False` uses
  `sessionStorage`) and broadcasts `stx:theme-change` so every mounted
  component restyles without a rerun or network request.
- Theme controls: `stx.theme_picker()`, `stx.theme_toggle()`. JavaScript API:
  `window.stx.getTheme()`, `window.stx.setTheme(name)`.
- Python API: `stx.list_themes(...)`, `stx.get_theme(name)`, `stx.is_theme(name)`,
  `stx.theme_count()`, `stx.theme_names(...)`, `stx.streamlit_theme_options(name)`,
  `stx.streamlit_theme_toml(name)`, `stx.write_streamlit_theme(name, path)`.
- Native Streamlit chrome can follow the same palette via `config.toml`:

  ```bash
  stx theme list                 # 66 themes
  stx theme show nord            # tokens + generated TOML
  stx theme export nord          # writes .streamlit/config.toml (--force to overwrite, --stdout to print)
  stx info                       # environment + asset diagnostics
  ```

  Restart Streamlit after changing `config.toml`. Native Streamlit components
  are styled by Streamlit itself; `stx` components are styled by the kit's CSS.

Details, token model and customisation: [`docs/theming.md`](docs/theming.md).

## `stx.App`: health check, headers, ASGI mounting

```python
import streamlit as st
import stx

def page() -> None:
    st.title("My app")
    stx.button("Go")

app = stx.App(page)          # subclass of st.App; callable entrypoint needs Streamlit >= 1.69

if __name__ == "__main__":
    app.run()
```

> **Streamlit version note:** Streamlit 1.60–1.68 `st.App` only accepts a
> script path. On those versions use `app = stx.App("my_page.py")`; health,
> headers, routes and mounting work the same. Passing a callable on an older
> Streamlit raises a `TypeError` explaining the 1.69 requirement.
> `examples/api_app.py` uses the callable form, so it needs Streamlit 1.69+.

- `GET /healthz` → `{"status":"ok","service":"streamlit-stx","version":"1.0.0","streamlit":"…","uptime_seconds":…}`
  with `Cache-Control: no-store`. Configure with `healthz=False` or
  `healthz_path="/livez"`. A user route with the same path wins.
- Adds security headers when missing: `x-content-type-options: nosniff`,
  `referrer-policy: strict-origin-when-cross-origin`, `x-frame-options: SAMEORIGIN`.
  Override with `security_headers={...}` or disable with `security_headers=False`.
  Existing response headers are never overwritten; no CSP header is added.
- `routes`, `middleware`, `secrets`, `lifespan`, `on_script_error`,
  `exception_handlers`, `debug` are forwarded to `st.App`.
- Standalone health route for a plain `st.App`: `stx.health_route()`.
- Browser compatibility: `stx.App` injects a small feature-detected Iterator
  Helpers polyfill into the HTML shell by default (`browser_compat=True`), so
  apps served through it render on Safari before 18.4 even on Streamlit
  1.68/1.69. Disable with `browser_compat=False` if a strict CSP forbids
  inline scripts.

### Older browsers (Safari before 18.4)

Streamlit 1.68/1.69's own frontend bundle calls ES2025 Iterator Helpers
(`.keys().toArray()`, `.toSorted()`) without a fallback, which throws
`TypeError: e.keys().toArray is not a function` on Safari before 18.4 and
leaves a blank page. `stx`'s components do not need those helpers.

- Serving through `stx.App` — `python app.py`, `uvicorn api:api`, or a FastAPI
  mount — fixes this automatically on Streamlit 1.69 (verified with the
  WebKit 17.4 engine: all 44 kinds mount and interactions commit).
- For plain `streamlit run app.py` on Safari before 18.4 (which is also the only
  mode Streamlit Community Cloud can run), use **Streamlit 1.67.0** (the newest
  release without Iterator Helpers in its shell); this is independent of `stx`,
  which supports Streamlit 1.60+. Pin it in `requirements.txt` as
  `streamlit>=1.60,<1.68`.

### Mounting in FastAPI

Keep the Streamlit script separate from the ASGI wrapper, and register API
routes before the catch-all mount:

```python
# app.py — a normal Streamlit script (st.set_page_config, stx.*, ...)
# api.py
from pathlib import Path

from fastapi import FastAPI

import stx

streamlit_app = stx.App(Path(__file__).with_name("app.py"))  # script path works on 1.60+
api = FastAPI(title="My API", lifespan=streamlit_app.lifespan())

@api.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

api.mount("/", streamlit_app)   # last: /api/*, /docs and /openapi.json stay on FastAPI
```

```bash
uvicorn api:api --port 8501
# /           -> Streamlit UI
# /api/health -> FastAPI JSON
# /healthz    -> stx.App health JSON + security headers
```

- `FastAPI(lifespan=streamlit_app.lifespan())` lets the parent app start and
  stop the Streamlit runtime once. It marks that `stx.App` as externally
  managed, so do not also call `streamlit_app.run()` on that instance; run
  `api` with `uvicorn` (or `uvicorn.run(api, ...)`).
- Without `lifespan=...`, `api.mount("/", stx.App(...))` still works:
  `st.App` auto-starts the runtime on the first request (see
  `examples/api_app.py`).
- Do not put Streamlit calls (`st.title`, `stx.button`, …) at import time in
  the same module as the FastAPI app. Put them in the Streamlit script or in
  a callable passed as `stx.App(page)` (Streamlit 1.69+). On Streamlit 1.69+,
  a top-level `FastAPI(...)` assignment makes `streamlit run` import the module
  in bare mode through ASGI discovery, executing every top-level `st.*` call
  without a script run context and logging `missing ScriptRunContext`
  warnings. Keep the page (`app.py`) and wrapper (`api.py`) in separate files
  so `streamlit run app.py` and `uvicorn api:api` both stay clean.
- Complete runnable versions: `examples/showcase_api.py` (all 44 kinds plus
  `/api/health` and `/api/items` with a real `_load_items()` helper) and
  `examples/api_app.py`. `python examples/showcase_api.py` serves both the API
  and the mounted app using `PORT` (default 8501); `python examples/api_app.py`
  starts its standalone `stx.App`, while `uvicorn examples.api_app:api`
  serves the FastAPI routes plus the mount.

### Deployment: Streamlit Community Cloud vs. self-hosted

**Streamlit Community Cloud only runs `streamlit run <main file>`** (the main
file selected in app settings) with your `requirements.txt`. It does not run a
custom `uvicorn` command. On **Streamlit 1.69+**, however, `streamlit run`
itself uses AST discovery: when the main file has a top-level
`api = FastAPI(...)` or `app = st.App(...)` assignment (for example an
`api.py` wrapping `stx.App`), Streamlit starts uvicorn in-process and serves
that ASGI app on the single public port. Selecting such a file as Community
Cloud's main file is therefore the maximum Community Cloud setup: Streamlit
UI, FastAPI routes, Swagger UI (`/docs`), `/healthz` and `stx.App`'s polyfill
all work when the platform installs Streamlit 1.69+ and runs it this way.
Community Cloud does not officially document ASGI hosting, so verify on
deploy; it is verified locally with `streamlit run` on 1.69.0.

| Host | Entrypoint | What works |
| --- | --- | --- |
| **Streamlit Community Cloud (maximum)** | ASGI main file with a top-level `FastAPI(...)` / `st.App(...)` assignment (e.g. `api.py`), Streamlit 1.69+ | Everything: Streamlit UI, `stx.*` components/themes, FastAPI routes (`/api/*`), Swagger UI (`/docs`), `/healthz`, security headers and `stx.App`'s Safari < 18.4 polyfill. `streamlit run` detects the ASGI app and serves it with uvicorn on the one exposed port. |
| **Streamlit Community Cloud (UI-only fallback)** | plain Streamlit script (`app.py`) via `streamlit run app.py` | All `stx.*` components, themes and auto-mount. No FastAPI routes, Swagger UI (`/docs`), `/healthz`, `stx.App` headers or polyfill. Pin `streamlit>=1.60,<1.68` in `requirements.txt` for Safari before 18.4 (1.67.0 is the newest plain shell that works without a polyfill). |
| **Self-hosted / EC2 / Docker / local** (FastAPI + Swagger) | `api.py` via `uvicorn api:api --host 0.0.0.0 --port 8501` or `python api.py` | Everything in the first row, fully supported and documented: `/`, `/api/*`, `/docs`, `/healthz` and the Safari polyfill. |

- **Maximum on Community Cloud:** install the `[app]` extra
  (`pip install "streamlit-stx[app]"`, which adds FastAPI; uvicorn ships with
  Streamlit 1.69+), keep the page (`app.py`) separate from the ASGI wrapper
  (e.g. [`examples/showcase_api.py`](examples/showcase_api.py), which defines a
  top-level `api = FastAPI(...)`), and set the Community Cloud main file to
  the wrapper. Locally, `streamlit run examples/showcase_api.py` on 1.69.0
  serves `/`, `/docs`, `/api/health`, `/api/items`, `/healthz` and
  `/_stcore/health` (all 200), and the mounted page renders on Safari 17.4
  WebKit via `stx.App`'s polyfill. If Community Cloud does not accept an ASGI
  main file, fall back to a plain script there and self-host FastAPI.
- **UI-only Community Cloud / plain `streamlit run`:** use a plain Streamlit
  script (`streamlit run app.py`) and do not rely on `stx.App(...)`,
  `FastAPI(...)` or an ASGI wrapper; the plain server does not serve
  `stx.App` mounts or FastAPI routes. For Safari before 18.4, pin Streamlit
  in `requirements.txt`: `streamlit>=1.60,<1.68` (all `stx.*` components work
  on 1.60+).
- **Self-hosted with FastAPI + Swagger:** install the `[app]` extra
  (`pip install "streamlit-stx[app]"`), keep the page (`app.py`) separate from
  the FastAPI wrapper (`api.py`) as in
  [`examples/showcase_api.py`](examples/showcase_api.py), and run
  `uvicorn api:api --host 0.0.0.0 --port 8501` (or `python api.py`). `/`,
  `/api/*`, `/docs`, `/healthz` and the Safari polyfill all work on that server
  (Streamlit 1.68/1.69 included).

### Multipage apps

Use Streamlit's native `st.navigation` + `st.Page`; `stx` components and
themes work on every page:

```text
my_app/
  app.py                  # shared setup + st.navigation(...).run()
  app_pages/
    home.py               # normal Streamlit script using stx.*
    analytics.py
    settings.py
```

```python
# app.py
import streamlit as st
import stx

st.set_page_config(page_title="My app", layout="wide")
stx.setup(theme="nord")            # runs before the selected page script

page = st.navigation(
    [
        st.Page("app_pages/home.py", title="Home", icon=":material/home:", url_path="home", default=True),
        st.Page("app_pages/analytics.py", title="Analytics", icon=":material/bar_chart:", url_path="analytics"),
        st.Page("app_pages/settings.py", title="Settings", icon=":material/settings:", url_path="settings"),
    ],
    position="top",
)
page.run()
```

- Run it with `streamlit run app.py`, or mount `stx.App("app.py")` in FastAPI
  like above — see [`examples/multipage/`](examples/multipage) and
  `examples/multipage/api.py`.
- Name the pages directory `app_pages/`, not `pages/` (which triggers
  Streamlit's legacy auto-discovery). Add one `st.Page(...)` per file with a
  unique `url_path` (or filename).
- Each page is its own script run. `st.session_state` is shared across pages;
  the runtime auto-mounts on each page's first `stx.*` call, and a user's
  client-side theme pick persists in browser storage while they navigate
  (`stx.setup(theme=...)` without `force=True` does not overwrite it).
- A callable entrypoint (`stx.App(page)`, Streamlit 1.69+) creates `st.Page`
  objects inside the callable. Absolute `Path`s for pages are unambiguous; in
  Streamlit 1.69 relative page paths resolve against the callable's source
  file.
- Hard deep links / reloads of a page URL (e.g. `/analytics`) render the page
  and keep the stored theme. Streamlit 1.60.0 and 1.69.0 log two benign 404
  console probes for relative `_stcore/health` and `_stcore/host-config`
  requests on that hard load; client-side navigation does not. Verified in
  Chromium.

> **Important:** `streamlit run`'s AST discovery (tested on Streamlit 1.60.0
> and 1.69.0) recognises top-level `st.App(...)`, `FastAPI(...)` and
> `Starlette(...)` assignments, but **not** `stx.App(...)`. A script whose
> only ASGI object is `stx.App(...)` is executed as a plain Streamlit script
> by `streamlit run` (so the app is never served). Run `python app.py` or
> `uvicorn module:app` instead. Normal `streamlit run script.py` files work
> fine with every `stx.*` component and auto-mount, and a plain `st.App(...)`
> script served by `streamlit run` can use `stx.health_route()`.

## Verified vs. not verified

Verified locally (macOS 12.7.6, Intel i7-4770HQ, Node 24.22.3, pnpm 11.0.9):

- **Python tests**: 211 passed on Python 3.13.5 / Streamlit 1.69.0; 208 passed
  with 3 skipped (callable-entrypoint live tests) on Streamlit 1.67.0 and
  1.60.0 (`pytest -q`). Covers bare-mode silence, auto-mount, asset manifest
  resolution, `stx.App` in-process and live-server tests (script path,
  callable, health, headers, injected browser-compat script),
  FastAPI-mounted showcase and multipage examples, native multipage page
  switching (including all three pages in `examples/multipage/`), validation,
  CLI and example smoke tests.
- **Frontend tests**: 192 passed across 11 files (`pnpm test`), `pnpm typecheck`
  clean, production build succeeds.
- **Real-browser E2E**: 20/20 scenarios passed in Chromium via Playwright on
  Python 3.13.5 / Streamlit 1.69.0 — all 44 kinds render, theme switching with
  0 reruns, reload persistence, dialog/command palette/select/combobox/chips/
  FilterBar/DataGrid rerun counts, toast lifecycle, zero-call auto-mount,
  axe-core structural scan (with `color-contrast` and `region` disabled — see
  limitations), `stx.App` health and headers, FastAPI-mounted showcase and
  multipage routes, multipage navigation with persistent theme and shared
  session state, deep linking, zero console/kit errors on normal flows and all
  prebuilt assets HTTP 200. (On a hard multipage deep link, only Streamlit's
  own two benign `_stcore` probe 404s are allowed through; see
  [Multipage apps](#multipage-apps).)
- **Packaging & PyPI**: wheel + sdist build, contents inspected, `twine check`
  passes; both were installed into clean Python 3.13.5 / Streamlit 1.69.0
  environments and checked for import, manifest resolution (`stx info`,
  `AppTest` mount), E2E against the wheel and an sdist `AppTest` smoke run.
  Releases are uploaded manually with `twine` (no CI/CD workflow is included);
  the published PyPI release was installed from PyPI in a clean venv and
  smoke-tested (`stx info`, `AppTest` auto-mount).
- **Older Safari / WebKit**: Playwright WebKit 17.4 (the Safari 17.x engine,
  Playwright 1.45.3) rendered the full 44-kind showcase, mounted all 44
  component roots and committed a button click (1 rerun, no console/page
  errors) in two configurations: plain `streamlit run app.py` on Streamlit
  1.67.0, and `api.py` (`stx.App` mounted in FastAPI) on Streamlit 1.69.0 with
  the injected polyfill. Chromium on the same servers: zero console errors.

Not verified yet (be honest):

- Python 3.12 and 3.14, and Streamlit versions other than 1.60.0, 1.67.0 and
  1.69.0 (there is no CI matrix; only macOS 12.7.6 was used locally).
- Windows and Linux desktops (the E2E script includes Linux Chrome paths, but
  only macOS was run locally).
- Screen-reader testing and full WCAG conformance: the axe scan is a
  structural scan; `color-contrast` is disabled because some muted theme tokens
  fall below 4.5:1 (e.g. Nord `#6d727c` ≈ 3.96–4.19:1). See
  [`docs/capabilities-and-limitations.md`](docs/capabilities-and-limitations.md).
- The full 20-scenario E2E suite ran in Chromium; WebKit was checked with the
  focused showcase smoke above, not the whole suite. Firefox, mobile devices,
  production load and multi-user stress were not tested.

## Documentation

- [Components reference](docs/components.md)
- [Theming](docs/theming.md)
- [Architecture](docs/architecture.md)
- [Compatibility](docs/compatibility.md)
- [Capabilities and limitations](docs/capabilities-and-limitations.md)
- [Benchmarks](docs/benchmarks.md)
- [Development guide](docs/development.md)
- [Changelog](CHANGELOG.md)
- [Third-party notices](docs/third-party-notices.md)

## Development

```bash
# Python (uv recommended; pip works too)
uv venv .venv && uv pip install --python .venv/bin/python -e ".[dev]"
.venv/bin/ruff check src tests scripts examples
.venv/bin/pytest -q

# Frontend (only if you change src/stx/frontend/src)
cd src/stx/frontend && pnpm install && pnpm typecheck && pnpm test && pnpm build

# Real-browser E2E (needs frontend node_modules + Chrome/Chromium)
node tests/e2e/run.mjs
```

See [`docs/development.md`](docs/development.md) for the full workflow,
architecture and release checks. There is no CI/CD workflow; tests and
`twine upload` are run manually.

## License

MIT. Third-party components and palettes keep their own licenses; see
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
