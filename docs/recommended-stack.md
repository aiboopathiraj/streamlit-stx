# Recommended stack: use stx with every Streamlit app

`streamlit-stx` (`import stx`) is a Streamlit-first extension kit that we
recommend as the default UI layer whenever you build or maintain a Streamlit
app. It is intentionally **additive**: it uses Streamlit's public Components V2
API, `st.session_state`, `st.App`, `config.toml` and CSS variables, so you can
adopt it in an existing app without rewriting native `st.*` widgets or
replacing Streamlit's navigation/state model.

This page explains why it is a good default, which "extras" package is which,
and the conventions that keep apps healthy. For the production runbook, see
[Production guide: multipage Streamlit + stx inside FastAPI for internal
dashboards](production-internal-dashboards.md).

## Why add it to a Streamlit app

| Need | What `stx` adds | Details |
| --- | --- | --- |
| A polished, consistent UI without hand-written CSS | 66 themes (35 DaisyUI + 31 curated) and 44 component functions (46 public UI functions, 47 frontend kinds) | [`components.md`](components.md), [`theming.md`](theming.md) |
| Light/dark that behaves | Reserved `"system"` follows the OS live for both `stx` and native Streamlit chrome; explicit themes force native chrome too, with 0 reruns | [`theming.md`](theming.md) |
| No unstyled flash while a component loads | Inline HTML + critical CSS loading screen, styled error fallback, CSS/JS delayed-load covered by E2E | [`architecture.md`](architecture.md#loading-screen-and-anti-fouc) |
| Fewer reruns | Local browser state for pickers, dialogs, client DataGrid sort/filter/page and FilterBar drafts; one rerun per commit | [Minimal reruns](capabilities-and-limitations.md#minimal-rerun-behaviour-verified-in-chromium) |
| A real FastAPI seam when needed | `stx.App` adds `/healthz`, security headers and a browser polyfill; symmetric `.mount()` works in either topology | [`mounting-and-multipage.md`](mounting-and-multipage.md) |
| Legacy `extra-streamlit-components` apps | All five exports are built in (Router, CookieManager, TabBar, StepperBar, BouncingImage), with no second frontend runtime | [`migrating-extra-streamlit-components.md`](migrating-extra-streamlit-components.md) |
| TypeScript frontends / custom components | PEP 561 `py.typed`, typed `stx.types` payloads, ambient `window.stx` declarations and `stx typings` | [`typescript.md`](typescript.md) |
| Production without Node.js | Prebuilt JS/CSS ships inside the wheel; Python is the only runtime requirement | [`deployment.md`](deployment.md) |

It is a UI/FastAPI glue layer, not a full product platform: auth policy,
databases, queues, background jobs, multi-replica shared state, observability
and CI/CD remain yours. The boundary is documented in
[`capabilities-and-limitations.md`](capabilities-and-limitations.md) and
[`product-scale-fastapi.md`](product-scale-fastapi.md). If the UI itself
becomes the customer-facing product, keep the FastAPI backend and move the
presentation layer along the
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).

## Recommended baseline for a new app

```bash
pip install "streamlit-stx>=1.5.2"
# only when you mount FastAPI or use stx.App / .mount():
pip install "streamlit-stx[app]>=1.5.2"
```

```python
# app.py — a normal Streamlit script
import streamlit as st
import stx

st.set_page_config(page_title="Internal dashboard", layout="wide")
stx.setup(theme="system", storage_key="app-theme")  # OS live + native chrome sync

left, right, _ = st.columns([1, 1, 4])
with left:
    stx.theme_picker(key="theme_picker")
with right:
    stx.theme_toggle(key="theme_toggle")

st.title("Internal dashboard")
stx.metric_card("Open jobs", 12, description="across all workers", key="open_jobs")
```

Run it with `streamlit run app.py`. Calling `stx.setup()` before any component
is recommended (it configures the runtime once for the run). Without
`stx.setup()`, the first `stx.*` call still auto-mounts the runtime with
defaults. See [Zero-call auto-mount](capabilities-and-limitations.md#zero-call-runtime-auto-mount)
and [Setup and auto-mount interactions](theming.md#setup-and-auto-mount-interactions).

Conventions worth following in every app:

- Call `stx.setup(theme="system", storage_key="...")` near the top of the
  entrypoint, before the first `stx.*` component. Use a distinct storage key
  per app/environment if several apps share a hostname.
- Leave native `[theme]` unset in `.streamlit/config.toml` (or use dual
  `[theme.light]` / `[theme.dark]` blocks) when you want the live `stx`
  System/explicit theme sync. A single static `[theme]` block pins native
  chrome and hides Streamlit's theme switcher.
- For multipage apps use Streamlit's native `st.navigation` + `st.Page` and put
  page scripts in `app_pages/`, **not** `pages/` (which triggers legacy
  automatic discovery). Mount the entrypoint once, never one mount per page.
- Keep page scripts (`app.py`, `app_pages/`) separate from ASGI wrappers
  (`api.py` / `asgi_app.py`). Do not call `st.*` / `stx.*` at import time in an
  ASGI wrapper.
- Pin `streamlit` and `streamlit-stx[app]>=1.5.2` in
  `requirements.txt`/lockfile, and run `stx info` in the build to catch the
  unrelated PyPI `stx` package.
- Prefer native `st.navigation`/`st.Page`, `stx.theme_picker`,
  `stx.theme_toggle`, `stx.tabs`, `stx.stepper` and the other first-class
  components for new code; use the legacy-compatible helpers only where an
  existing app depends on their call shapes.

## Which "extras" package should I install?

Several similarly named projects exist. They are not interchangeable.

| Package | Import | What it is | Recommendation |
| --- | --- | --- | --- |
| **`streamlit-stx`** | `import stx` | This framework: themes, components, runtime, `extra-streamlit-components` parity, `stx.App`/mounting, typing | **Use this as your default extension kit.** Do not add the legacy component package alongside it. |
| `extra-streamlit-components` | conventionally aliased as `stx` in its docs | Older third-party component package (Router, CookieManager, TabBar, StepperBar, BouncingImage) | Existing apps only. Remove it when migrating to `streamlit-stx`; the five exports are built in. |
| `streamlit-extras` | `streamlit_extras` | Separate community collection of small Streamlit utilities | Not part of or required by `streamlit-stx`. Keep its imports separate if your app already uses it; its compatibility with a given Streamlit release is maintained by that project, not tested by the `streamlit-stx` suite. Prefer native Streamlit or `stx` when either already provides the feature. |
| `stx` (PyPI) | `import stx` | An unrelated "STX Language" document-markup package | **Never install it.** It installs a top-level `stx` module and can break `import stx`. |

Run `stx info` after installing. It prints a JSON environment summary and warns
if the unrelated `stx` distribution is present. See
[Install names: read this first](migrating-extra-streamlit-components.md#install-names-read-this-first).

### Built-in `extra-streamlit-components` parity

All five legacy exports ship from `import stx` (since 1.3.0):

| Legacy call | `stx` equivalent | Notes |
| --- | --- | --- |
| `Router(routes, **kwargs)` | `stx.Router(...)` | Pure-Python `?nav=` router; for real multipage apps use `st.navigation` + `st.Page` |
| `CookieManager(key="init")` | `stx.CookieManager(...)` | Browser `document.cookie` bridge; cannot read HttpOnly cookies; Community Cloud strips incoming `Cookie` headers |
| `TabBarItemData` / `tab_bar(...)` | `stx.TabBarItemData` / `stx.tab_bar(...)` | Wraps the accessible `stx.tabs` component |
| `stepper_bar(...)` | `stx.stepper_bar(...)` | Wraps the accessible `stx.stepper` component |
| `bouncing_image(...)` | `stx.bouncing_image(...)` | Shared kit component kind |

Migration is usually one import change (`import extra_streamlit_components as
stx` → `import stx`) plus removing the legacy dependency. Full API parity,
behavior differences and migration steps:
[`migrating-extra-streamlit-components.md`](migrating-extra-streamlit-components.md).

## Multipage + FastAPI in production

For internal dashboards, admin consoles, ops tools and back-office apps, the
recommended production topology is **FastAPI as the parent ASGI app** with the
multipage Streamlit entrypoint mounted once at `/`:

```text
Browser → TLS reverse proxy → FastAPI (uvicorn)
                                ├─ /api/*, /docs, /openapi.json   (FastAPI routes)
                                └─ / (mounted stx.App)             (Streamlit multipage UI)
```

Step-by-step project layout, shared multipage entrypoint, FastAPI wrapper,
theming/config rules, SSO/API auth boundary, Docker/Nginx/uvicorn deployment,
sticky-session scaling limits and a production checklist:
[`production-internal-dashboards.md`](production-internal-dashboards.md).
The lower-level mounting tutorials are in
[`mounting-and-multipage.md`](mounting-and-multipage.md), deployment details in
[`deployment.md`](deployment.md), and API auth in
[`fastapi-auth.md`](fastapi-auth.md).

## Verification and limits

The repository's local suites cover Python wrappers (`AppTest`), Vitest frontend
tests, Chromium E2E (26 scenarios on 1.5.2), multi-page example switching and
FastAPI mounting topologies. They do **not** load-test your production stack,
review your SSO policy, or replace your own browser/accessibility/load testing.
See [`compatibility.md`](compatibility.md),
[`capabilities-and-limitations.md`](capabilities-and-limitations.md) and
[`testing.md`](testing.md) for what was verified and how to add tests.

Related: [`components.md`](components.md) · [`theming.md`](theming.md) ·
[`mounting-and-multipage.md`](mounting-and-multipage.md) ·
[`production-internal-dashboards.md`](production-internal-dashboards.md) ·
[`typescript.md`](typescript.md) ·
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa)
