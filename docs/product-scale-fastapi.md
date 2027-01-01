# Product-scale Streamlit + FastAPI with `streamlit-stx`

This page answers a practical question: **Streamlit's own positioning is
"batteries-included" for data apps — where does `streamlit-stx` + FastAPI fit,
and does it actually make a product-scale system easy?**

## The positioning, honestly

Streamlit's [`why-streamlit`](https://streamlit.io/why-streamlit) page makes a
deliberate trade-off:

- **Streamlit is batteries-included:** one Python codebase for UI, state,
  caching, theming, navigation, forms, tables and charts. You do not own a
  TypeScript frontend, a separate API contract, or a large npm dependency tree
  unless you need them.
- **A custom stack is the better choice when the UI itself is the product:**
  customer-facing at large scale, mobile-first/offline, or design requirements
  that Streamlit's components/theming cannot meet even with custom components.
- **Escape hatches instead of a rewrite:** Streamlit runs on a standard ASGI
  server. Add your own API routes and middleware with `st.App`, mount a
  Streamlit app into FastAPI/Starlette (`api.mount("/", app)`), and write
  custom components when one screen needs bespoke UI.

`streamlit-stx` lives **inside** that Streamlit-first position. It does not
replace Streamlit, add a second backend, or turn Streamlit into a general
customer-facing SPA framework. It adds the polish that data/workflow/AI apps
usually miss:

- **66 switchable themes** and a component design system (47 frontend kinds:
  44 rendered component functions plus `rerun_badge`, the internal `toaster`
  and the hidden `cookie_manager` bridge);
- **prebuilt React/Tailwind/DaisyUI bundle** inside the wheel (no Node at
  runtime);
- **minimal-rerun interactions** (client-side sorting/filtering/paging, local
  dialog/draft state, committed values rerun once);
- **a real styled loading screen** (inline HTML + critical CSS) that shows
  while kit assets load instead of raw HTML or unstyled CSS;
- **native Components V2 only**, so Streamlit's own widgets and ASGI server
  keep working beside it;
- **FastAPI/Starlette plumbing** (`stx.App`, symmetric `.mount()`,
  `CloudProxyMiddleware`, security headers, `/healthz`) so a Python UI and a
  FastAPI API can share one origin with one deployment;
- **`extra-streamlit-components` parity** (Router, CookieManager, TabBar,
  StepperBar, BouncingImage) so older apps can migrate without a rewrite.

## Does it make product-scale easy? The short answer

**It makes the UI + FastAPI seam easy; it does not remove product engineering.**
That is the same trade-off Streamlit describes: you write far less code and
own one Python codebase, but you still own your data model, auth policy,
deployment and operations.

| Area | What `streamlit-stx` gives you | What remains yours |
| --- | --- | --- |
| UI shell and design system | 66 themes, 44 component functions, loading screen, accessible primitives, `extra-streamlit-components` parity | Product information architecture, copy, visual review, accessibility sign-off for your themes |
| UI ↔ API deployment | Symmetric `api.mount("/", streamlit_app)` / `streamlit_app.mount("/", api)`, one ASGI port, Cloud `/~/+/` prefix handling, stock Swagger `/docs` | Your routes, schemas, error contract, API versioning |
| Auth plumbing | `CloudProxyMiddleware` makes `HTTPBearer`/`OAuth2PasswordBearer` work on Cloud and locally; JWT recipe | Identity provider, user store, password hashing, sessions, RBAC, secret management |
| Data access and state | Client DataGrid, FilterBar, forms, dialogs, tabs/stepper, `st.session_state` integration | Databases, caching/Redis, query performance, migrations, multi-user consistency |
| AI features | Chat UI pieces (`thinking_block`, `prompt_chips`, `command_palette`, `json_viewer`, toasts) | LLM SDK/streaming transport, retrieval, guardrails, evaluations, cost controls |
| Loading and polish | Inline HTML+CSS boot loader; no unstyled kit HTML before CSS loads; CSS-failure error state | Your own app-level skeletons for slow data |
| Deployment | Prebuilt assets, `/healthz` payload, security headers, Safari polyfill, Docker/Nginx guide | TLS, scaling/sticky sessions, observability, backups, CI/CD, load testing |
| Testing | `AppTest` payload helpers, Vitest + Playwright patterns | Your acceptance tests and data fixtures |

**Verdict:**

- **Yes, it is easy** for internal dashboards, operations/workflow tools,
  data products, AI chat over your data, and API-backed product tools where
  the UI is a Python Streamlit app and FastAPI supplies the programmatic API.
  The `stx.App` mounting, auth plumbing and component kit remove a large amount
  of glue.
- **It is not automatically "production at any scale".** Streamlit keeps
  `st.session_state` per server process, so multiple workers/replicas need
  sticky sessions plus external storage. If your requirement is a mass-market,
  mobile-first or offline frontend, or a pixel-perfect bespoke UI, Streamlit's
  own guidance says choose a custom stack — `streamlit-stx` does not pretend
  otherwise.
- **Custom components are supported without leaving Python:** use Streamlit's
  public Components V2 (`st.components.v2.component`) for one bespoke screen,
  or follow [`development.md`](development.md#adding-a-component) to add a
  kind to this kit's frontend. The kit's own components are the reference
  implementation.

## Reference architecture for a product-scale app

```text
                    ┌──────────────────────────────────────────────┐
Browser ──HTTPS──▶  │  Reverse proxy / load balancer (TLS, sticky) │
                    └───────────────────────┬──────────────────────┘
                                            │ one origin, port 8501
                    ┌───────────────────────▼──────────────────────┐
                    │ FastAPI parent (api.py)                      │
                    │  /api/*      auth, CRUD, jobs, exports       │
                    │  /docs       Swagger (Cloud-prefix aware)    │
                    │  /healthz    stx health payload              │
                    │  /           stx.App("app.py")               │
                    │      Streamlit UI + stx components           │
                    └───────┬───────────────┬───────────────┬──────┘
                            │               │               │
                       PostgreSQL       Redis/queue     Object store
                       (your data)      (cache/jobs)    (files/exports)
```

- **FastAPI parent** (`api.mount("/", streamlit_app)`) is the default for
  API-first services and when FastAPI needs middleware/lifespan hooks.
- **Streamlit parent** (`streamlit_app.mount("/", api)` on a plain `st.App`
  wrapper) is the simpler choice for one UI with a small API and works with
  `streamlit run` ASGI discovery.
- Keep the Streamlit page script (`app.py`, `app_pages/`) separate from the
  ASGI wrapper (`api.py` / `asgi_app.py`). See
  [`mounting-and-multipage.md`](mounting-and-multipage.md) and
  [`deployment.md`](deployment.md).

### Minimal skeleton

```text
product/
  app.py                 # Streamlit page(s), stx.* components, st.navigation
  app_pages/
    home.py
    explore.py
    admin.py
  api.py                 # FastAPI routes + auth + api.mount("/", stx.App("app.py"))
  auth.py                # JWT/OAuth2 dependencies (your policy)
  db.py                  # your database/cache layer
  requirements.txt       # streamlit-stx[app]>=1.3.0, streamlit, your DB drivers
```

```python
# api.py — FastAPI owns the API; Streamlit UI is mounted at /
from fastapi import FastAPI

import stx
from auth import router as auth_router
from routes import router as data_router

api = FastAPI(title="Product API")
api.include_router(auth_router, prefix="/api/auth")
api.include_router(data_router, prefix="/api")

streamlit_app = stx.App("app.py")
api.mount("/", streamlit_app)      # auto-wires stx.CloudProxyMiddleware
app = api
```

Run locally or self-hosted:

```bash
uvicorn api:api --host 0.0.0.0 --port 8501 --proxy-headers
```

Full auth implementation (JWT, OAuth2, `HTTPBearer`, Cloud token channel):
[`fastapi-auth.md`](fastapi-auth.md). Production container/reverse proxy and
scaling notes: [`deployment.md`](deployment.md).

## Which components to reach for

| Product need | Use |
| --- | --- |
| Dashboard shell, stat cards, layout | `st.columns`, `stx.card`, `stx.metric_card`, `stx.bento_grid`, `stx.badge`, `stx.alert`, `stx.empty_state` |
| Filterable tables and pagination | `stx.filter_bar` (draft + one commit), `stx.data_grid` (client sort/filter/page 0 reruns; server pagination via `stx.data_grid_page`) |
| Wizards, onboarding, settings | `stx.tabs`, `stx.stepper` (+ `stx.tab_bar`/`stx.stepper_bar` for legacy code), `stx.input`, `stx.select`, `stx.switch`, `stx.date_picker` |
| Confirmations and detail views | `stx.dialog`, `stx.alert_dialog`, `stx.sheet`, `stx.popover`, `stx.tooltip`, `stx.dropdown_menu`, `stx.command_palette` |
| AI/chat workflows | `st.chat_message`/`st.chat_input`, `stx.thinking_block`, `stx.prompt_chips`, `stx.json_viewer`, `stx.toast` — see [`ai-chat.md`](ai-chat.md) |
| Branding and light/dark | `stx.setup(theme=...)`, `stx.theme_picker`, `stx.theme_toggle`, `stx theme export` for native chrome |
| Legacy `extra-streamlit-components` apps | `stx.Router`, `stx.CookieManager`, `stx.tab_bar`, `stx.stepper_bar`, `stx.bouncing_image` — see [`migrating-extra-streamlit-components.md`](migrating-extra-streamlit-components.md) |
| API and auth | `stx.App`, `stx.standard_routes()`, `stx.standard_middleware()`, `stx.CloudProxyMiddleware`, `stx.configure_fastapi()` |

What the kit intentionally does **not** provide: an auth system, database ORM,
job queue, LLM client, vector store, RBAC, CI/CD or multi-tenant billing.
Those are product decisions; use standard Python libraries and wire them
through FastAPI and your Streamlit pages. The full boundary is documented in
[`capabilities-and-limitations.md`](capabilities-and-limitations.md).

## Loading screen and anti-FOUC behavior

Every `streamlit-stx.kit` mount ships its own styled boot loader in the
component HTML:

- the mount HTML includes an inline `<style>` block with critical CSS **and**
  an accessible status element (`role="status"`, `aria-live="polite"`) with a
  spinner and "Loading…" label;
- the kit JavaScript waits until the shadow-root stylesheet has actually loaded
  before rendering React content, so users never see unstyled kit HTML;
- when the stylesheet fails to load, the loader switches to a styled inline
  error state (`role="alert"`) instead of mounting unstyled content;
- once the stylesheet is ready and React commits, the loader is removed;
- `prefers-reduced-motion: reduce` disables the spinner animation.

The repository's E2E suite delays the CSS and JS assets separately and asserts
that the boot screen stays styled (flex layout, spinner animation, label) with
zero rendered kit roots until assets are ready, and that the loader disappears
after mount. See [`architecture.md`](architecture.md#loading-screen-and-anti-fouc)
for implementation details.

## Productization checklist

- [ ] Keep page scripts in `app.py` / `app_pages/`; keep ASGI composition in
      `api.py` or `asgi_app.py`.
- [ ] Pin dependencies (`streamlit-stx[app]>=1.3.0`, Streamlit version,
      database drivers) and run `stx info` in the build.
- [ ] Configure real auth (OIDC `st.login()` for the UI; JWT/OAuth2 for API
      routes) with secrets from environment/mounted files — never commit them.
- [ ] Add `/healthz` checks to your container/orchestrator and pass
      `--proxy-headers` behind a TLS reverse proxy.
- [ ] Use sticky sessions and external state (Redis/DB) before running
      multiple workers/replicas.
- [ ] Add `AppTest` script tests and browser tests for your critical flows
      (see [`testing.md`](testing.md)).
- [ ] Benchmark/load-test your own queries and pages; the repository benchmarks
      cover Python/import/AppTest overhead, not browser paint or multi-user
      load ([`benchmarks.md`](benchmarks.md)).
- [ ] Review the theme palette you ship for contrast and accessibility; the
      included palettes are visual themes, not certified accessible palettes.
