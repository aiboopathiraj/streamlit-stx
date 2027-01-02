# streamlit-stx

> **Recommended default extension kit.** Use `streamlit-stx` whenever you
> build a Streamlit app: it is additive to native `st.*` widgets, multipage
> `st.navigation`, and a FastAPI backend. Start with the
> [Recommended stack](docs/recommended-stack.md) and the
> [production guide for multipage + FastAPI internal dashboards](docs/production-internal-dashboards.md).

`streamlit-stx` (import name `stx`) is a standalone extension kit for Streamlit
1.60+ on Python 3.11+. It adds 66 switchable themes, 44 polished component
functions (47 frontend kinds, including runtime helpers and a hidden cookie
bridge) built with React 19, Radix UI, shadcn/ui-style primitives, Tailwind
CSS 4 and DaisyUI 5, a tiny client runtime that **auto-mounts on the first
`stx.*` call**, a styled inline HTML+CSS loading screen, and a minimal-rerun
interaction model — all using Streamlit's public APIs.

> Status: **v1.5.2, available on PyPI as [`streamlit-stx`](https://pypi.org/project/streamlit-stx/).**
> Install with `pip install streamlit-stx` (or from GitHub / a local clone; see
> [Install](#install)). Plain `pip install streamlit-stx` resolves 1.5.2, the
> latest release. 1.5.2 fixes card-like borders/shadows disappearing inside
> Streamlit's shadow-DOM host and the blank page when opening `select` or
> other modal overlays, on top of 1.5.1's `border=True|False` customization
> and keyboard, unique-ID, toast, DataGrid and overlay audit fixes, 1.5.0's
> live **System** theme mode and native Streamlit chrome synchronisation:
> explicit `stx` themes force sidebar,
> headings and native widgets to the same light/dark mode regardless of the
> OS, while `"system"` follows the OS live — and 1.4.0's PEP 561 typing
> (`py.typed` + `stx.types`), ambient TypeScript declarations for `window.stx`
> and `stx:theme-change`, zero-dependency browser helpers, the `stx typings`
> CLI command, TypeScript/custom-frontend guide, and 1.3.0's `stx.stepper`,
> full `extra-streamlit-components` parity (Router, CookieManager, TabBar,
> StepperBar, BouncingImage), styled inline loading screen, `stx info`
> install-name guard, and the deployment, testing, FastAPI auth, AI chat,
> product-scale and migration guides. Never run
> `pip install stx`: that is an unrelated package. Everything below was verified
> by the test suites in this repository; see
> [Verified vs. not verified](#verified-vs-not-verified).

## Demo video

[![Watch the streamlit-stx walkthrough on YouTube](https://img.youtube.com/vi/y-g38hxzCmk/hqdefault.jpg)](https://youtu.be/y-g38hxzCmk)

Watch the walkthrough on YouTube: https://youtu.be/y-g38hxzCmk

## Highlights

- **Recommended for every Streamlit app**: one install adds themes, components,
  the styled loader, `extra-streamlit-components` parity, typing and the
  FastAPI mounting seam without replacing native Streamlit — see
  [Recommended stack](docs/recommended-stack.md) and the
  [production internal-dashboards guide](docs/production-internal-dashboards.md).
- **Zero-call runtime**: calling any `stx.*` component automatically mounts the
  client runtime once per script run. `stx.setup()` is optional; themes and
  client-side switching work without it.
- **66 themes** (35 DaisyUI palettes + 31 curated palettes; 43 light, 23 dark)
  with instant client-side switching, searchable picker, light/dark toggle and
  optional native Streamlit `config.toml` export.
- **System mode and native chrome sync (1.5.0)**: the reserved `"system"`
  selector (`stx.setup(theme="system")`, `window.stx.setTheme("system")` or the
  picker's System row) follows the OS light/dark preference live for both
  `stx` components and native Streamlit chrome, with zero reruns. Explicit
  themes force both to that theme's mode regardless of the OS.
- **Card-like `border=True|False` customization (1.5.1)**: `card`,
  `metric_card`, `alert`, `empty_state`, `bento_grid`, `bento_card`,
  `data_grid`, `json_viewer`, `accordion`, `thinking_block` and `filter_bar`
  accept `border=False` to drop the themed border and shadow (and make
  `metric_card` transparent like a borderless `st.metric`) without hard-coded
  colors — works with all 66 themes and System mode. `bento_grid` items can
  override the grid default individually.
- **Shadow-DOM and overlay host fixes (1.5.2)**: Tailwind's `--tw-*` defaults
  are declared unconditionally in the lowest-priority `properties` layer so
  card borders, shadows, rings and transforms survive Chromium's shadow-root
  `@property` restriction and newer Tailwind fallback gates; `border=True`
  paints its themed border and shadow while `border=False` stays transparent.
  A host-document rule keeps `body` static while Radix scroll-lock is active,
  so opening `select`, dialogs or the command palette no longer collapses
  Streamlit's `.stApp` to a blank page.
- **44 component functions / 47 frontend kinds**: buttons, inputs, selects,
  sliders, tabs, steppers, dialogs, sheets, command palette, toasts,
  metric/bento cards, a TanStack DataGrid, FilterBar, animated images, AI chat
  building blocks and more. `stx.App` adds a JSON health endpoint and security
  headers on top of Streamlit's public `st.App`; `stx.standard_routes()` /
  `stx.standard_middleware()` add the same `/healthz`, security headers and
  Safari < 18.4 polyfill to a plain `st.App` (which `streamlit run`
  auto-detects) so FastAPI can be mounted inside Streamlit.
- **`extra-streamlit-components` parity (1.3.0)**: `stx.Router`,
  `stx.CookieManager`, `stx.TabBarItemData` / `stx.tab_bar`,
  `stx.stepper_bar` and `stx.bouncing_image` mirror the five legacy exports,
  so existing apps can switch `import extra_streamlit_components as stx` to
  `import stx` without rewriting their component calls.
- **Styled loading screen**: every kit mount ships inline HTML + critical CSS
  (`role="status"` spinner and "Loading…" label) and only renders components
  after the shadow-root stylesheet loads — no unstyled HTML, no CSS-only
  state, and a styled error if CSS fails.
- **Product-scale FastAPI story**: the kit sits inside Streamlit's
  batteries-included positioning and handles the UI↔API seam (mounts, health,
  headers, Cloud `/~/+/` auth plumbing, deployment and testing guides). See
  [Streamlit-first positioning and product-scale FastAPI](#streamlit-first-positioning-and-product-scale-fastapi).
- **Minimal reruns**: opening dialogs, switching themes, sorting/filtering/paging
  a client DataGrid, typing, and drafting filters are local browser state (0
  reruns). Committed values rerun once; FilterBar commits every changed field
  together in exactly one rerun.
- **Typing and TypeScript (1.4.0; current release 1.5.2)**: `stx` ships `py.typed` with named
  `TypedDict` payloads in `stx.types` (`HealthPayload`, `ThemeRecord`,
  `SetupState`, …), plus ambient declarations for `window.stx` and the typed
  `stx:theme-change` event. `stx typings --out DIR` copies `window-stx.d.ts`
  and zero-dependency helpers (`getStx()`, `onStxThemeChange()`) into a
  frontend project. See [TypeScript & typing](docs/typescript.md) for
  custom components vs. a standalone TypeScript frontend + FastAPI.
- **Prebuilt frontend**: the compiled JS/CSS ships inside the wheel. Users need
  no Node.js; Node/pnpm are only needed to rebuild the frontend.
- **Non-invasive**: built only on Components V2 (`st.components.v2.component`),
  `st.session_state`, `st.App`, `config.toml` and CSS variables. The only
  Streamlit class extension is adding the missing `.mount()` method to
  `st.App` when `stx` is imported (it appends routes through Streamlit's own
  route list/validation). Streamlit's own widgets keep working next to `stx`.

## Install

From PyPI:

```bash
pip install streamlit-stx            # latest: 1.5.2
# optional FastAPI extra (for the API mounting example):
pip install "streamlit-stx[app]"     # latest: 1.5.2 + FastAPI
```

> 1.5.2 is the latest release: it fixes card-like borders/shadows inside
> Streamlit's shadow-DOM host and the blank page when opening `select` or
> other modal overlays, on top of 1.5.1's `border=True|False` customization
> and keyboard/ID/toast/DataGrid/overlay audit fixes, 1.5.0's live System
> theme mode and native Streamlit chrome synchronisation, 1.4.0's PEP 561
> typing, `stx.types`, ambient TypeScript declarations for `window.stx`, the
> `stx typings` command, TypeScript/custom-frontend guide, and 1.3.0's
> `stx.stepper`, full `extra-streamlit-components` parity, styled loading
> screen, `stx info` package-collision guard, and guides. Pin
> `streamlit-stx[app]>=1.5.2` for the full set (or `>=1.2.0` if you only need
> `CloudProxyMiddleware`).
>
> **Install-name warning:** this package is `streamlit-stx` (it imports as
> `stx`). The PyPI name `stx` is a different, unrelated project (STX Language),
> and `extra-streamlit-components` also conventionally aliases its import as
> `stx` — do not install or mix them in the same environment. Run `stx info`
> after installing; it warns if the unrelated `stx` distribution is present.
> See [Migrating from extra-streamlit-components](docs/migrating-extra-streamlit-components.md).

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

Requirements: Python ≥ 3.11, Streamlit ≥ 1.60 (1.5.2 tested on 3.13.5 with
1.69.0; 1.67.0 and 1.60.0 were last verified on 1.1.2). `stx.App` needs
Streamlit's `st.App` (1.60+). The callable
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
# stx.setup(theme="system")            # follow the OS light/dark live
# stx.setup(theme="nord")              # or force an explicit theme

left, right, _ = st.columns([1, 1, 3])
with left:
    stx.theme_picker(key="picker")      # 66 themes + System, browser-switched
with right:
    stx.theme_toggle(key="toggle")      # light/dark (System-aware)

stx.rerun_badge("Script runs", key="runs")

if stx.button("Say hello", icon="sparkles", key="hello"):
    stx.toast("Hello from Streamlit!", title="Done", variant="success", key="toast")
```

Working examples live in [`examples/`](examples):

| File | What it shows |
| --- | --- |
| `examples/quickstart.py` | Smallest app: auto-mounted runtime, theme controls, rerun badge, input, toast. |
| `examples/showcase.py` | Every one of the 47 frontend kinds on one page. |
| `examples/dashboard.py` | Ops dashboard: FilterBar drafts + apply once, client and server DataGrid, metric/bento cards. No `stx.setup()` call. |
| `examples/settings.py` | Forms, confirm dialog, avatar, date/slider/number inputs, JSON viewer. |
| `examples/ai_chat.py` | Offline AI-chat shell using `thinking_block`, `prompt_chips`, `command_palette`, `json_viewer`, toasts. |
| `examples/api_app.py` | Callable `stx.App(page)` with `/healthz`, mounted in FastAPI (`uvicorn examples.api_app:api --port 8501`; the callable form needs Streamlit 1.69+). |
| `examples/extras_compat.py` | Drop-in `extra-streamlit-components` compatibility demo: Router, CookieManager, TabBar, StepperBar and BouncingImage. |
| `examples/showcase_api.py` | FastAPI API (`/api/health`, `/api/items`) serving the complete 47-kind showcase through script-path `stx.App(Path(...))` (`uvicorn examples.showcase_api:api --port 8501`, works on Streamlit 1.60+). |
| `examples/showcase_asgi.py` | Reverse topology: upstream `st.App` serves the complete 47-kind showcase at `/` and FastAPI is attached with `streamlit_app.mount("/", api)` (`/api/health`, `/api/items`, Swagger `/docs`, OpenAPI `/openapi.json`), plus `/healthz`, headers and polyfill via `stx.standard_routes()` / `stx.standard_middleware()`. Run with `streamlit run examples/showcase_asgi.py` (ASGI discovery; verified on 1.60.0, 1.67.0 and 1.69.0), `python examples/showcase_asgi.py` or `uvicorn examples.showcase_asgi:app --port 8501`. |
| `examples/multipage/` | Native multipage app (`st.navigation` + `st.Page`): `app.py`, `app_pages/{home,analytics,settings}.py`, shared session state and persistent theme, plus `api.py` mounting it in FastAPI (`uvicorn examples.multipage.api:api --port 8502`). |
| `examples/typescript-client/` | TypeScript browser client: typed `GET /healthz` fetch matching `stx.types.HealthPayload` and typed `window.stx`/`stx:theme-change` helpers generated with `stx typings`. |

```bash
streamlit run examples/showcase.py                 # plain Streamlit script
uvicorn examples.showcase_api:api --port 8501      # FastAPI parent: showcase at /, Swagger at /docs
streamlit run examples/showcase_asgi.py            # Streamlit parent: showcase at /, Swagger at /docs
uvicorn examples.showcase_asgi:app --port 8501     # same reverse topology without streamlit run
streamlit run examples/multipage/app.py            # native multipage
uvicorn examples.multipage.api:api --port 8502     # multipage mounted beside FastAPI routes
```

## Zero-call auto-mount

You do not have to call anything to enable runtime features:

1. The **first `stx.*` call in a script run** mounts the tiny client runtime
   (≈ 7 kB JS) before the component, using any configuration stored by
   `stx.setup()` or defaults (`theme: None` → keep the browser's stored
   preference, or explicit `"light"` on a first visit; `persist: True`;
   storage key `"stx-theme"`).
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
| Follow the OS light/dark appearance live | `stx.setup(theme="system")` (also `window.stx.setTheme("system")` or the picker's System row). |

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

Stateful controls (`tabs`, `stepper`, `accordion`, `select`, `combobox`, `slider`,
`switch`, `checkbox`, `number_input`, `date_picker`, `toggle_group`, …) commit
their value like native Streamlit widgets and rerun once per commit.

## Components

`import stx` exposes **46 public UI functions**: 44 component functions plus
`rerun_badge` and `toast` from `stx.runtime`. `stx.components.__all__` has 45
names because it also exports the `data_grid_page` helper. Top-level `stx`
adds the five `extra-streamlit-components` parity exports (`Router`,
`CookieManager`, `TabBarItemData`, `tab_bar`, `stepper_bar`) and the theme/App
APIs (77 names in `stx.__all__`). Categories:

- **Controls**: `button`, `link_button`, `input`, `textarea`, `number_input`,
  `checkbox`, `switch`, `checkbox_group`, `radio_group`, `select`, `combobox`,
  `slider`, `toggle_group`, `date_picker`, `theme_picker`, `theme_toggle`
- **Disclosure & overlays**: `tabs`, `stepper`, `accordion`, `dialog`, `alert_dialog`,
  `sheet`, `popover`, `tooltip`, `dropdown_menu`, `command_palette`
- **Display & layout**: `card`, `metric_card`, `bento_card`, `bento_grid`,
  `badge`, `alert`, `avatar`, `bouncing_image`, `separator`, `skeleton`,
  `progress`, `kbd`, `empty_state`, `json_viewer`, `rerun_badge`, `toast`
- **Data & AI**: `data_grid` + `data_grid_page`, `filter_bar`, `prompt_chips`,
  `thinking_block`

Full per-component reference (signatures, returns, callbacks, rerun behaviour,
examples): [`docs/components.md`](docs/components.md). Compatibility helpers
(Router, CookieManager, TabBar, StepperBar, BouncingImage):
[`docs/migrating-extra-streamlit-components.md`](docs/migrating-extra-streamlit-components.md).

### Styled loading screen (HTML + CSS)

During initial load, each `streamlit-stx.kit` mount displays an inline
**HTML + critical CSS** boot loader (`role="status"`, `aria-live="polite"`,
animated spinner, "Loading…" label) shipped right inside the component HTML.
The kit JavaScript waits for the shadow-root stylesheet to load before
mounting React, so there is never a flash of unstyled component HTML and never
a CSS-only placeholder without markup. If the stylesheet fails, the inline
loader shows a styled error (`role="alert"`) instead of unstyled content.
`prefers-reduced-motion` disables the spinner animation. The browser E2E suite
delays CSS and JS separately to verify this behavior.

### Streamlit-first positioning and product-scale FastAPI

Streamlit's [`why-streamlit`](https://streamlit.io/why-streamlit) positioning
is **batteries-included**: plain Python for UI, state, caching, theming and
navigation, with a custom frontend/API stack only when the UI itself is the
product, customer-facing at large scale, mobile-first/offline, or beyond
Streamlit's design system even with custom components. `streamlit-stx` sits
inside that position: it polishes the Streamlit UI (themes, 44 component
functions, loading screen, `extra-streamlit-components` parity) and makes the
FastAPI seam easy (`stx.App`, symmetric `.mount()`, health/headers,
`CloudProxyMiddleware` for stock OAuth2/`HTTPBearer`/Swagger locally and on
Community Cloud).

Does it make product-scale easy? **Yes for the UI + FastAPI seam and for
internal/data/workflow/AI apps; no magic full product platform.** Streamlit
state stays per process (multi-worker deployments need sticky sessions and
external storage), and auth policy, data model, cache/queues, observability
and CI/CD remain yours.

**Customer-facing SaaS / commercial web app?** Not a turnkey SaaS mode. The
MIT license allows commercial use, but the kit ships no accounts, billing,
multi-tenancy, RBAC, compliance packages or load-tested scale. For a
customer-facing commercial product where the UI is the product, use a
standalone TypeScript SPA/PWA + FastAPI; keep Streamlit + `stx` for an
authenticated B2B dashboard/portal or an internal/admin console. See
[the SaaS boundary](docs/product-scale-fastapi.md#can-i-build-a-customer-facing-saas-or-commercial-web-app)
and [`docs/typescript.md`](docs/typescript.md). Full architecture, component
choices, skeleton and checklist:
[`docs/product-scale-fastapi.md`](docs/product-scale-fastapi.md).
The repository also ships [`docs/fastapi-auth.md`](docs/fastapi-auth.md),
[`docs/deployment.md`](docs/deployment.md), [`docs/testing.md`](docs/testing.md)
and [`docs/ai-chat.md`](docs/ai-chat.md).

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
- **System mode (`"system"`)**: the reserved selector follows the OS light/dark
  appearance live for both `stx` components and native Streamlit chrome, with
  zero reruns:
  `stx.setup(theme="system")`, `window.stx.setTheme("system")`, or the
  picker's **System** row (shown under "Appearance" when the search box is
  empty and All is selected). System resolves to the bundled `light` theme on
  a light OS and `dark` on a dark OS, while storage and `window.stx.getTheme()`
  keep `"system"`.
- **Explicit themes force native chrome**: choosing any of the 66 themes keeps
  both `stx` components and Streamlit's own sidebar, headings and native
  widgets on that theme's light/dark mode regardless of the OS setting. The
  runtime resets a previously pinned native Light/Dark choice to System
  invisibly and re-asserts the explicit mode if the OS changes.
- Switching happens **in the browser**: the runtime writes the choice to
  `localStorage` (key `stx-theme` by default; `persist=False` uses
  `sessionStorage`) and broadcasts `stx:theme-change` so every mounted
  component restyles without a rerun or network request.
- Theme controls: `stx.theme_picker()`, `stx.theme_toggle()`. Toggling from
  System picks the explicit opposite of the currently resolved OS mode.
  JavaScript API: `window.stx.getTheme()`, `window.stx.setTheme(name)`.
- Python API: `stx.list_themes(...)`, `stx.get_theme(name)`, `stx.is_theme(name)`,
  `stx.theme_count()`, `stx.theme_names(...)`, `stx.streamlit_theme_options(name)`,
  `stx.streamlit_theme_toml(name)`, `stx.write_streamlit_theme(name, path)`.
- Native Streamlit chrome can also be given a static palette via `config.toml`:

  ```bash
  stx theme list                 # 66 themes
  stx theme show nord            # tokens + generated TOML
  stx theme export nord          # writes .streamlit/config.toml (--force to overwrite, --stdout to print)
  stx info                       # environment + asset diagnostics
  ```

  Restart Streamlit after changing `config.toml`. A single static `[theme]`
  block (`base = "light"` or `base = "dark"`) pins native chrome and hides
  Streamlit's theme radio, so the runtime cannot override it. For live
  `stx`-driven native theming leave `[theme]` unset (or use dual
  `[theme.light]` / `[theme.dark]` blocks). Native forcing was verified on
  Streamlit 1.69.0 in Chromium.

Details, token model, native sync internals and caveats:
[`docs/theming.md`](docs/theming.md).

## `stx.App`: health check, headers, ASGI mounting

> **New to mounting or multipage?** Start with the step-by-step
> [`docs/mounting-and-multipage.md`](docs/mounting-and-multipage.md): choose a
> topology, copy a minimal two-file Streamlit + FastAPI app, mount a native
> multipage entrypoint, and see exactly where Swagger UI lives on Streamlit
> Community Cloud (`/~/+/docs`).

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

- `GET /healthz` → `{"status":"ok","service":"streamlit-stx","version":"1.5.2","streamlit":"…","uptime_seconds":…}`
  with `Cache-Control: no-store`. Configure with `healthz=False` or
  `healthz_path="/livez"`. A user route with the same path wins.
- Adds security headers when missing: `x-content-type-options: nosniff`,
  `referrer-policy: strict-origin-when-cross-origin`, `x-frame-options: SAMEORIGIN`.
  Override with `security_headers={...}` or disable with `security_headers=False`.
  Existing response headers are never overwritten; no CSP header is added.
- `routes`, `middleware`, `secrets`, `lifespan`, `on_script_error`,
  `exception_handlers`, `debug` are forwarded to `st.App`.
- Plain `st.App` helpers (keep `app = st.App(...)` visible to Streamlit's
  `streamlit run` ASGI discovery, which works on 1.60+ but does not recognise
  `stx.App(...)`): `stx.health_route()`, `stx.standard_routes(routes=None, *,
  healthz=True, healthz_path="/healthz")`, `stx.standard_middleware(middleware=None,
  *, security_headers=True, browser_compat=True)`, `stx.security_headers_middleware()`
  and `stx.browser_compat_middleware()`. `standard_routes` prepends `/healthz`
  without mutating or overriding a user route at the same path;
  `standard_middleware` wraps your middleware with security headers outermost
  and browser compat innermost, matching `stx.App`.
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
  mount — injects the polyfill automatically (verified with WebKit 17.4 on
  Streamlit 1.60.0, 1.67.0 and 1.69.0: all 47 kinds mount and interactions
  commit). The same polyfill is applied to plain `st.App` through
  `stx.standard_middleware()` (or `stx.browser_compat_middleware()`), so the
  reverse topology (`streamlit run examples/showcase_asgi.py`) renders on
  Safari before 18.4 too (also verified on 1.60.0, 1.67.0 and 1.69.0).
- For plain `streamlit run app.py` on Safari before 18.4 (no `stx.App` and no
  `stx.standard_middleware()`), use **Streamlit 1.67.0** (the newest release
  without Iterator Helpers in its shell); this is independent of `stx`, which
  supports Streamlit 1.60+. Pin it in `requirements.txt` as
  `streamlit>=1.60,<1.68`.

### Mounting in FastAPI

**Topology: FastAPI owns `/`** — install `"streamlit-stx[app]>=1.5.2"` and
mount Streamlit inside FastAPI with `api.mount("/", streamlit_app)`. Step-by-step
walkthrough in [`docs/mounting-and-multipage.md`](docs/mounting-and-multipage.md).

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
  a callable passed as `stx.App(page)` (Streamlit 1.69+). On Streamlit
  versions with ASGI discovery (1.60+, verified on 1.60.0, 1.67.0 and
  1.69.0), a top-level `FastAPI(...)` assignment makes `streamlit run` import
  the module in bare mode, executing every top-level `st.*` call
  without a script run context and logging `missing ScriptRunContext`
  warnings. Keep the page (`app.py`) and wrapper (`api.py`) in separate files
  so `streamlit run app.py` and `uvicorn api:api` both stay clean.
- Complete runnable versions: `examples/showcase_api.py` (all 47 kinds plus
  `/api/health` and `/api/items` with a real `_load_items()` helper) and
  `examples/api_app.py`. `python examples/showcase_api.py` serves both the API
  and the mounted app using `PORT` (default 8501); `python examples/api_app.py`
  starts its standalone `stx.App`, while `uvicorn examples.api_app:api`
  serves the FastAPI routes plus the mount.

### Mounting FastAPI inside Streamlit (`st.App` / `stx.App`)

**Topology: Streamlit owns `/`** — attach FastAPI beside Streamlit with
`streamlit_app.mount("/", api)`. Step-by-step walkthrough in
[`docs/mounting-and-multipage.md`](docs/mounting-and-multipage.md).

`stx` adds a FastAPI-style `mount(path, app, name=None)` method to `stx.App`
and to plain `st.App` when `stx` is imported. Both frameworks therefore take
the same call: `streamlit_app.mount("/", api)` and `api.mount("/", streamlit_app)`.

```python
# asgi_app.py — st.App entrypoint; app.py is a normal Streamlit page script
from pathlib import Path

import streamlit as st
from fastapi import FastAPI

import stx

api = FastAPI()

@api.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

streamlit_app = st.App(
    Path(__file__).with_name("app.py"),
    routes=stx.standard_routes(),          # adds /healthz
    middleware=stx.standard_middleware(),  # security headers + Safari polyfill
)
streamlit_app.mount("/", api)              # FastAPI routes beside Streamlit's
```

```bash
streamlit run asgi_app.py            # ASGI discovery, verified 1.60.0 / 1.67.0 / 1.69.0
python asgi_app.py                   # or uvicorn asgi_app:app --port 8501
# /             -> Streamlit UI (also /healthz, static assets, /_stcore/*)
# /api/health   -> FastAPI JSON
# /api/missing  -> FastAPI JSON 404
# /docs         -> Swagger UI
# /openapi.json -> OpenAPI document
```

- `streamlit_app.mount("/", api)` is the root mount. Streamlit's own routes
  keep precedence (`/`, static assets, `/_stcore/*`, `/media/*`,
  `/component/*`, `/static/*`, auth and `/app/static/*`); any other request
  goes to `api` when one of its routes matches, or when the path is under the
  top-level prefix of one of its routes (`/api/*` gets FastAPI's JSON 404s and
  FastAPI's `/docs`, `/redoc` and `/openapi.json` work unchanged). A raw ASGI
  app without `.routes` handles every path Streamlit does not own.
- `streamlit_app.mount("/api", api)` also works: the API lives entirely under
  `/api` with the prefix stripped (`/health` becomes `/api/health`, Swagger
  becomes `/api/docs`). Use whichever prefix fits your app; `"/"` keeps the
  same URLs as the FastAPI-parent topology.
- Use upstream `st.App(...)`, **not** `stx.App(...)`, for the Streamlit-parent
  entrypoint: `streamlit run`'s ASGI discovery (1.60+, verified on 1.60.0,
  1.67.0 and 1.69.0) recognises top-level `st.App(...)`, `FastAPI(...)` and
  `Starlette(...)` assignments, but not `stx.App(...)`. Importing `stx` adds
  `.mount()` to plain `st.App`; `stx.standard_routes()` adds `/healthz` and
  `stx.standard_middleware()` adds the security headers and browser-compat
  polyfill, so plain `st.App` gets the same protections as `stx.App`.
- `.mount()` appends Starlette route objects to Streamlit's route list
  (`st.App`'s `_user_routes`) and runs its existing route validation. It does
  not alter Streamlit's request handling otherwise. Call `mount()` after
  constructing the app and before it serves its first request; routes already
  registered keep precedence.
- Mounted apps do not run their own lifespan on either side (Starlette's
  `Mount` behaviour). If your FastAPI app has startup/shutdown hooks under
  the Streamlit-parent topology, compose them in `st.App(..., lifespan=...)`.
- FastAPI stays optional (`pip install "streamlit-stx[app]"`); without it the
  page and `/healthz` still work with no API routes.
- Complete runnable example: [`examples/showcase_asgi.py`](examples/showcase_asgi.py)
  (47-kind showcase + `/api/health` + `/api/items`, using
  `streamlit_app.mount("/", api)`). `examples/showcase.py` stays a plain
  script, so `streamlit run examples/showcase.py` remains UI-only and
  warning-free.

### Deployment: Streamlit Community Cloud vs. self-hosted

**Streamlit Community Cloud only runs `streamlit run <main file>`** (the main
file selected in app settings) with your `requirements.txt`. It does not run a
custom `uvicorn` command. On **Streamlit 1.60+** (verified on 1.60.0, 1.67.0
and 1.69.0), however, `streamlit run` itself uses AST discovery: when the main
file has a top-level `st.App(...)`,
`FastAPI(...)` or `Starlette(...)` assignment, Streamlit starts uvicorn
in-process and serves that ASGI app on the single public port. Both topologies
therefore work as a Community Cloud main file:

- **Streamlit parent** — an `st.App(...)` module that calls
  `streamlit_app.mount("/", api)` (e.g.
  [`examples/showcase_asgi.py`](examples/showcase_asgi.py)), with `/healthz`,
  security headers and the browser-compat polyfill supplied by
  `stx.standard_routes()` / `stx.standard_middleware()`.
- **FastAPI parent** — a FastAPI module that calls
  `api.mount("/", streamlit_app)` (e.g.
  [`examples/showcase_api.py`](examples/showcase_api.py)), which includes
  `/healthz`, headers and the polyfill automatically.

Both topologies expose the same app routes: Streamlit at `/`, the API at
`/api/health` and `/api/items`, Swagger UI at `/docs`, OpenAPI at
`/openapi.json` and health at `/healthz`.

#### Community Cloud serves the app under `/~/+/`

> **Where is Swagger UI on Streamlit Community Cloud?** Open
> **`https://<app>.streamlit.app/~/+/docs`**. Root
> `https://<app>.streamlit.app/docs` returns the Cloud shell, not your app.
> Locally / self-hosted, Swagger UI is `/docs`.

On Community Cloud the public `/` is the **Community Cloud shell**, and the
running app is proxied under the `/~/+/` prefix (the proxy strips `/~/+/`
before forwarding to the app). Prefix public URLs on Community Cloud:

| Path | Local / self-hosted | Streamlit Community Cloud |
| --- | --- | --- |
| Streamlit UI | `/` | `/~/+/` |
| FastAPI health / items | `/api/health`, `/api/items` | `/~/+/api/health`, `/~/+/api/items` |
| Swagger UI | `/docs` | `/~/+/docs` |
| OpenAPI document | `/openapi.json` | `/~/+/openapi.json` |
| ReDoc | `/redoc` | `/~/+/redoc` |
| `stx` health JSON | `/healthz` | `/~/+/healthz` |

`https://<app>.streamlit.app/docs` returns the Cloud shell, not your app, so it
cannot show Swagger UI directly on Community Cloud — app code cannot change
that. Open `https://<app>.streamlit.app/~/+/docs` instead. Starting in `1.2.0`,
both `streamlit_app.mount("/", api)` and `api.mount("/", streamlit_app)`
automatically wire `stx.CloudProxyMiddleware`, making stock FastAPI `/docs`
and OAuth2/`HTTPBearer` auth prefix-aware and Cloud-proxy-safe under `/~/+/docs`.
See [`docs/community-cloud.md`](docs/community-cloud.md) for the URL map and
optional manual `/docs` recipe, [`docs/fastapi-auth.md`](docs/fastapi-auth.md)
for JWT/OAuth2/`HTTPBearer` auth and the Cloud query-token channel, and
[`docs/deployment.md`](docs/deployment.md) for Docker/Nginx/TLS self-hosting.

Community Cloud does not officially document ASGI hosting, so verify on
deploy; both topologies are verified locally with `streamlit run` on 1.60.0,
1.67.0 and 1.69.0.

| Host | Entrypoint | What works |
| --- | --- | --- |
| **Streamlit Community Cloud (Streamlit parent)** | ASGI main file with a top-level `streamlit_app = st.App(...)` assignment (e.g. `examples/showcase_asgi.py`), Streamlit 1.60+ (verified 1.60.0, 1.67.0, 1.69.0) | App routes under the Cloud `/~/+/` prefix: Streamlit UI at `/~/+/`, `stx.*` components/themes, FastAPI routes (`/~/+/api/health`, `/~/+/api/items`) via `streamlit_app.mount("/", api)`, Swagger UI (`/~/+/docs`, prefix-aware automatically from 1.2.0), `/~/+/healthz`, and the Safari < 18.4 polyfill. |
| **Streamlit Community Cloud (FastAPI parent)** | ASGI main file with a top-level `api = FastAPI(...)` assignment and `api.mount("/", streamlit_app)` (e.g. `examples/showcase_api.py`), Streamlit 1.60+ (verified 1.60.0, 1.67.0, 1.69.0) | App routes under the Cloud `/~/+/` prefix: Streamlit UI at `/~/+/`, `stx.*` components/themes, FastAPI routes (`/~/+/api/*`), Swagger UI (`/~/+/docs`, prefix-aware automatically from 1.2.0), `/~/+/healthz`, and `stx.App`'s Safari < 18.4 polyfill. |
| **Streamlit Community Cloud (UI-only fallback)** | plain Streamlit script (`app.py`) via `streamlit run app.py` | All `stx.*` components, themes and auto-mount (under `/~/+/`). No FastAPI routes, Swagger UI, `/healthz`, security headers or polyfill. Pin `streamlit>=1.60,<1.68` in `requirements.txt` for Safari before 18.4 (1.67.0 is the newest plain shell that works without a polyfill). |
| **Self-hosted / EC2 / Docker / local** | `uvicorn asgi_app:app --host 0.0.0.0 --port 8501` / `python asgi_app.py` (Streamlit parent, `streamlit_app.mount("/", api)`) or `uvicorn api:api --host 0.0.0.0 --port 8501` / `python api.py` (FastAPI parent, `api.mount("/", streamlit_app)`) | Everything, fully supported and documented: `/`, `/api/*`, Swagger UI at `/docs`, `/healthz`, security headers and the Safari polyfill. |

- **Community Cloud (either topology):** install the `[app]` extra
  (`pip install "streamlit-stx[app]>=1.5.2"`, which adds FastAPI; uvicorn ships
  with Streamlit), keep the page (`app.py`) separate from the ASGI wrapper,
  and set the Community Cloud main file to the wrapper
  ([`examples/showcase_asgi.py`](examples/showcase_asgi.py) or
  [`examples/showcase_api.py`](examples/showcase_api.py)). Locally,
  `streamlit run examples/showcase_asgi.py` and
  `streamlit run examples/showcase_api.py` both serve `/`, `/api/health`,
  `/api/items`, `/docs`, `/openapi.json`, `/healthz` and `/_stcore/health`
  (all 200); both pages render on Safari 17.4 WebKit via the polyfill. On
  Community Cloud use the `/~/+/`-prefixed URLs; both mount topologies wire
  `CloudProxyMiddleware` automatically, so `/~/+/docs` is prefix-aware out of
  the box (details in [`docs/community-cloud.md`](docs/community-cloud.md)). If Community Cloud does
  not accept an ASGI main file, fall back to a plain script there and
  self-host FastAPI.
- **UI-only Community Cloud / plain `streamlit run`:** use a plain Streamlit
  script (`streamlit run app.py`) and do not rely on `stx.App(...)`,
  `st.App(...)`, `FastAPI(...)` or an ASGI wrapper; the plain server does not
  serve FastAPI routes or the stx middleware. For Safari before 18.4, pin
  Streamlit in `requirements.txt`: `streamlit>=1.60,<1.68` (all `stx.*`
  components work on 1.60+).
- **Self-hosted:** install the `[app]` extra and choose either wrapper (full
  Docker, Nginx/TLS and scaling guidance: [`docs/deployment.md`](docs/deployment.md)).
  Run
  `uvicorn asgi_app:app --host 0.0.0.0 --port 8501` (or `python asgi_app.py`)
  for the Streamlit parent with `streamlit_app.mount("/", api)`, or
  `uvicorn api:api --host 0.0.0.0 --port 8501` (or `python api.py`) for the
  FastAPI parent with `api.mount("/", streamlit_app)`. `/`, `/api/*`,
  Swagger `/docs`, `/healthz` and the Safari polyfill all work on either
  server (Streamlit 1.60–1.69 included).

### Multipage apps

Use Streamlit's native `st.navigation` + `st.Page`; `stx` components and
themes work on every page. Full multipage + mounting tutorial:
[`docs/mounting-and-multipage.md#multipage-apps`](docs/mounting-and-multipage.md#multipage-apps).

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
- For a complete internal-dashboard production runbook (shared theme/chrome,
  FastAPI parent wrapper, SSO/API auth boundary, Docker/Nginx, sticky-session
  scaling, checklist), see
  [`docs/production-internal-dashboards.md`](docs/production-internal-dashboards.md).
- **Mount the multipage entrypoint once, not each page.** Streamlit routes
  pages internally. FastAPI parent:
  `api.mount("/", stx.App("app.py"))` (with
  `lifespan=streamlit_app.lifespan()`); Streamlit parent:
  `streamlit_app.mount("/", api)` on a wrapper whose `st.App(...)` points at
  `app.py`. Both are shown in
  [`docs/mounting-and-multipage.md#mounting-a-multipage-app`](docs/mounting-and-multipage.md#mounting-a-multipage-app).
- **Community Cloud:** every page URL carries the `/~/+/` prefix (`/~/+/`,
  `/~/+/analytics`, `/~/+/settings`); unprefixed page paths return the Cloud
  shell. Swagger UI stays at `/~/+/docs` (prefix-aware automatically from
  1.2.0) and FastAPI routes at `/~/+/api/*`.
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

> **Important:** `streamlit run`'s AST discovery (tested on Streamlit 1.60.0,
> 1.67.0 and 1.69.0) recognises top-level `st.App(...)`, `FastAPI(...)` and
> `Starlette(...)` assignments, but **not** `stx.App(...)`. A script whose
> only ASGI object is `stx.App(...)` is executed as a plain Streamlit script
> by `streamlit run` (so the app is never served). Run `python app.py` or
> `uvicorn module:app` instead. Normal `streamlit run script.py` files work
> fine with every `stx.*` component and auto-mount, and a plain `st.App(...)`
> script served by `streamlit run` can use `stx.standard_routes()` and
> `stx.standard_middleware()` to get `/healthz`, security headers and the
> browser-compat polyfill (see
> [`examples/showcase_asgi.py`](examples/showcase_asgi.py)).

## Verified vs. not verified

Verified locally (macOS 12.7.6, Intel i7-4770HQ, Node 24.22.3, pnpm 11.0.9):

- **Python tests**: 263 passed on Python 3.13.5 / Streamlit 1.69.0 (`pytest
  -q`), and `mypy src/stx` is clean. Streamlit 1.67.0 and 1.60.0 were last
  checked on 1.1.2 (228 passed, 3 callable-entrypoint live tests skipped) and
  were not re-run for 1.5.2. The 1.5.2 suite retains 1.5.1's Python
  validation/payload tests for `border=` forwarding; 1.5.0 added
  System-selector setup and runtime tests; 1.4.0 added PEP 561/`stx.types`,
  mypy consumer fixtures,
  `stx typings` copy/force/error tests, a compiled sample TypeScript project
  and the `examples/typescript-client/` compile check, on top of the existing
  bare-mode, auto-mount, asset manifest, `stx.App`, `CloudProxyMiddleware`,
  plain-`st.App` helpers, FastAPI/multipage examples, `stx.stepper`,
  validation, CLI and example smoke tests.
- **Frontend tests**: 240 passed across 13 files (`pnpm test`), `pnpm typecheck`
  clean (including the ambient `window.stx` type fixture with
  `@ts-expect-error` negative checks), production build succeeds. New 1.5.2
  tests cover the host-document scroll-lock style fix; 1.5.1 tests cover
  `border=False` classes across card-like components, Combobox
  disabled-option keyboard navigation, unique CommandPalette IDs, Toaster
  dismissal/timer behavior, DataGrid invalid pagination fallbacks and
  Dialog/AlertDialog Escape semantics; 1.5.0 covered native matchMedia
  override/menu reset, System resolution and live OS changes, the picker's
  System row/search filtering and System-aware toggle semantics.
- **Real-browser E2E**: 26/26 scenarios passed in Chromium via Playwright on
  Python 3.13.5 / Streamlit 1.69.0 — all 47 frontend kinds render, the styled
  inline HTML+CSS boot loader is verified with separately delayed CSS/JS, the
  `extra-streamlit-components` compatibility components work end to end, theme
  switching costs 0 reruns, reload persistence holds, `border=True` paints a
  real 1px themed border and visible shadow while `border=False` removes both
  across all 11 card-like components and themes (including the `bento_grid`
  per-item override), opening select, dialog and command palette keeps
  `.stApp` at a non-zero height with `body` static, explicit dark/light themes
  force native chrome under the opposite OS (including resetting a pinned
  native Light/Dark choice and staying forced across OS changes), System
  follows live OS changes for both stx and native chrome with 0 reruns, the
  picker's System row and System-aware toggle work with 0 reruns,
  dialog/command palette/select/combobox/chips/FilterBar/DataGrid rerun counts
  match, toast lifecycle and zero-call auto-mount pass, axe-core structural
  scan (with `color-contrast` and `region` disabled — see limitations),
  `stx.App` health and headers, FastAPI-mounted showcase and multipage routes,
  multipage navigation with persistent theme and shared session state, deep
  linking, zero console/kit errors on normal flows and all prebuilt assets
  HTTP 200.
  (On a hard multipage deep link, only Streamlit's own two benign `_stcore`
  probe 404s are allowed through; see
  [Multipage apps](#multipage-apps).)
- **Packaging & PyPI**: wheel + sdist build, contents inspected, `twine check`
  passes; both were installed into clean Python 3.13.5 / Streamlit 1.69.0
  environments and checked for import, manifest resolution (`stx info`,
  `AppTest` mount), `stx typings`, `py.typed`/declaration presence, E2E against
  the wheel and an sdist `AppTest` smoke run.
  Releases are uploaded manually with `twine` (no CI/CD workflow is included);
  the published PyPI release was installed from PyPI in a clean venv and
  smoke-tested (`stx info`, `AppTest` auto-mount, `stx typings`). The 1.5.2
  wheel, sdist and PyPI release are smoke-tested the same way.
- **Older Safari / WebKit**: Playwright WebKit 17.4 (the Safari 17.x engine,
  Playwright 1.45.3) rendered the full 44-kind showcase (the last WebKit run,
  on 1.1.2; not re-run for 1.5.2), mounted all 44 component roots and
  committed a button click (1 rerun, no console/page errors) for plain
  `streamlit run app.py` on Streamlit 1.60.0 and 1.67.0 (1.69.0's own shell
  lacks the polyfill and fails without stx middleware), and for both
  full-stack topologies with the injected polyfill on Streamlit 1.60.0, 1.67.0
  and 1.69.0 — `api.py` (`api.mount("/", streamlit_app)`) and the reverse
  `showcase_asgi.py` / `asgi_app.py` (plain `st.App` +
  `stx.standard_middleware()` with `streamlit_app.mount("/", api)`). Chromium
  on the same servers: zero console errors.

Not verified yet (be honest):

- Python 3.12 and 3.14, and Streamlit versions other than 1.60.0, 1.67.0 and
  1.69.0 for 1.5.2 (the 1.5.2 suite was run on 1.69.0 only; there is no CI
  matrix, and only macOS 12.7.6 was used locally).
- Windows and Linux desktops (the E2E script includes Linux Chrome paths, but
  only macOS was run locally).
- Screen-reader testing and full WCAG conformance: the axe scan is a
  structural scan; `color-contrast` is disabled because some muted theme tokens
  fall below 4.5:1 (e.g. Nord `#6d727c` ≈ 3.96–4.19:1). See
  [`docs/capabilities-and-limitations.md`](docs/capabilities-and-limitations.md).
- The full 26-scenario E2E suite ran in Chromium; WebKit was checked with the
  focused showcase smoke above, not the whole suite. Firefox, mobile devices,
  production load and multi-user stress were not tested.
- SaaS/commercial product features: auth policy/RBAC, billing/subscriptions,
  multi-tenancy/tenant isolation, audit logs, compliance packages and
  public-internet load testing are not built or verified here, so there is no
  verified turnkey customer-facing SaaS configuration. See
  [docs/product-scale-fastapi.md](docs/product-scale-fastapi.md#can-i-build-a-customer-facing-saas-or-commercial-web-app).

## Documentation

- [Recommended stack](docs/recommended-stack.md) — why `stx` is recommended
  with every Streamlit app, which "extras" package is which, baseline
  conventions and production pointers
- [Production internal dashboards](docs/production-internal-dashboards.md) —
  multipage Streamlit + `stx` mounted in FastAPI for internal/admin/ops apps in
  production: project layout, shared chrome, auth boundary, Docker/Nginx,
  scaling, go-live checklist
- [Mounting & multipage guide](docs/mounting-and-multipage.md) — step-by-step
  tutorials, topologies, multipage mounting and troubleshooting
- [Streamlit Community Cloud guide](docs/community-cloud.md) — `/~/+/` URLs,
  automatic `/~/+/docs` from 1.2.0, manual recipe, deploy checklist
- [Product-scale Streamlit + FastAPI](docs/product-scale-fastapi.md) — Streamlit's
  batteries-included positioning, where stx fits, architecture, component map,
  an honest answer to "will it scale?", the customer-facing SaaS boundary and
  the maximum-reuse MVP → TypeScript SPA migration path
- [TypeScript & typing](docs/typescript.md) — PEP 561/`stx.types`, ambient
  `window.stx` declarations and helpers, `stx typings`, `openapi-typescript`
  clients, and when to use a component vs. a standalone TypeScript frontend
- [FastAPI auth guide](docs/fastapi-auth.md) — JWT/OAuth2/`HTTPBearer`, the
  Cloud query-token channel and `CloudProxyMiddleware` behavior
- [Self-hosted deployment guide](docs/deployment.md) — uvicorn, Docker,
  Nginx/TLS, health checks, scaling and security checklist
- [Testing guide](docs/testing.md) — `AppTest`, payload assertions, Playwright
  E2E and the repository test commands
- [AI chat guide](docs/ai-chat.md) — chat UI, streaming, prompt chips,
  thinking blocks, filters and production notes
- [`extra-streamlit-components` parity and migration](docs/migrating-extra-streamlit-components.md)
  — drop-in Router, CookieManager, TabBar, StepperBar and BouncingImage,
  behavior differences and install-name warnings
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
.venv/bin/ruff check src tests scripts examples cookbook
.venv/bin/python -m mypy src/stx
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
