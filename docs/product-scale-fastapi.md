# Product-scale Streamlit + FastAPI with `streamlit-stx`

This page answers a practical question: **Streamlit's own positioning is
"batteries-included" for data apps — where does `streamlit-stx` + FastAPI fit,
and does it actually make a product-scale system easy?**

For the internal-dashboard/admin-console production runbook (multipage
Streamlit + `stx` mounted in FastAPI, auth boundary, Docker/Nginx, scaling
checklist), see
[`production-internal-dashboards.md`](production-internal-dashboards.md). For
the recommended baseline for any Streamlit app and the "extras" package
lineup, see [`recommended-stack.md`](recommended-stack.md).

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

### TypeScript components vs. a TypeScript app

Streamlit supports TypeScript **custom components** — the whole
`streamlit-stx` frontend is React + TypeScript built on Components V2 — and
1.5.1 ships ambient `window.stx` declarations and browser helpers for that
work (`stx typings`; see [`typescript.md`](typescript.md)), plus the live
System theme selector and native chrome sync for the typed UI, and card-like
`border=False` customization. A component
still runs inside Streamlit's page shell and needs the live Python
server/websocket.

A custom TypeScript **application** is a different trade-off: it is a
standalone SPA/PWA that calls your FastAPI routes and owns routing, state,
auth UI and bundling. Choose it when the UI itself is the product or when you
need offline/PWA support, full client-side routing/SEO, or app-wide UX that
Streamlit's shell cannot provide. Use the Python Streamlit UI + FastAPI seam
when one Python codebase and fast iteration matter more.

### Can I build a customer-facing SaaS or commercial web app?

**Not as a turnkey SaaS platform — yes with the right split.** `streamlit-stx`
is MIT-licensed, so commercial use is allowed, and it can be part of a
commercial product. It does **not** ship accounts, billing/subscriptions,
multi-tenancy or tenant isolation, RBAC, audit logs, email, rate limiting,
compliance packages (SOC 2, GDPR/HIPAA), CI/CD or load-tested scale. Those
remain your product engineering.

Three workable shapes:

1. **Standalone TypeScript SPA/PWA + FastAPI (the customer-facing SaaS path).**
   Build the public app — signup/login, onboarding, billing, account settings —
   as a standalone frontend (React, Vue, SvelteKit, etc.) that calls FastAPI
   routes. Generate a typed client from `/openapi.json` (or
   `/~/+/openapi.json` on Community Cloud) with `openapi-typescript`; see
   [`typescript.md`](typescript.md). In this shape `streamlit-stx` is not the
   customer-facing UI framework; at most it supplies backend plumbing
   (`CloudProxyMiddleware`, `configure_fastapi`) and an optional
   internal/admin/analytics console built with Streamlit + `stx` behind auth.
2. **Streamlit + `stx` + FastAPI as an authenticated B2B dashboard/portal.**
   This can be a customer-facing commercial product for invite-only or
   authenticated B2B users when Streamlit's session model fits. You still need
   real identity (OIDC/`st.login()` for the UI and JWT/OAuth2 for API routes),
   sticky sessions plus external storage for per-process `st.session_state`,
   your database, billing integration (for example Stripe), queues,
   observability, backups, CI/CD, accessibility review and load testing.
   Streamlit's own guidance points to a custom stack when the UI itself is the
   product, the audience is large/public/mobile-first, or you need offline/PWA
   or SEO.
3. **Pilot / MVP.** Start with Streamlit + `stx` for speed, keep the API in
   FastAPI behind OpenAPI, and move the customer-facing UI to a standalone
   TypeScript frontend if the product outgrows Streamlit.

Explicitly **not** included or verified: an auth/RBAC implementation, tenant
isolation, billing, compliance certifications, high-availability storage,
public-internet load or penetration testing, and a published npm package. The
test suites run locally on one machine (see [`compatibility.md`](compatibility.md)
and [`capabilities-and-limitations.md`](capabilities-and-limitations.md)); there
is no multi-user load test. Treat the kit as a UI/FastAPI glue layer and budget
for the rest of the SaaS stack.

### Maximum-reuse migration: MVP to TypeScript SPA

The least-rewrite path is **not** patching Streamlit's frontend with
TypeScript — that is unsupported, brittle and still tied to Streamlit's shell
and websocket session model. Instead, keep the backend and API contract stable,
share the design system, and port the presentation layer incrementally when the
customer-facing UI needs to scale.

```text
repo/
  services/api/              FastAPI + Pydantic + Rust/PyO3 core (source of truth)
  packages/ui/               React + Tailwind/DaisyUI/Radix + shared stx theme tokens
  packages/api-client/       TypeScript client generated from OpenAPI
  packages/streamlit-ui/     optional React components for Streamlit custom components
  apps/web/                  Vite React SPA (or Next.js) — customer-facing
  apps/streamlit/            Streamlit + streamlit-stx — MVP / admin / internal console
```

| Layer | Reuse | How |
| --- | --- | --- |
| FastAPI, PyO3 Rust core, data/auth/API | **100%** | Keep the same service and OpenAPI contract; keep business logic out of Streamlit page scripts |
| API contract | **100%** | Generate a TypeScript client from `/openapi.json` (`openapi-typescript` or Orval); keep the API versioned |
| Theme palettes and brand tokens | **High** | The 66 palettes are generated from `src/stx/themes.json` into CSS variables (`src/stx/frontend/src/generated/themes.css`); seed a shared Tailwind/DaisyUI preset from them |
| React component internals from `streamlit-stx` | **Medium–high** | The frontend is MIT-licensed React/Radix/Tailwind source; extract and adapt renderers from `src/stx/frontend/` into `packages/ui`, stripping the Streamlit component wrappers. This is engineering work, not an npm import — no component package is published |
| Streamlit shell, page scripts, `st.session_state`, websocket bridge | **None** | Rebuild as SPA routing/state; `window.stx` declarations/helpers only apply inside Streamlit pages |

Keep `THIRD_PARTY_NOTICES.md` and upstream licenses when reusing frontend
source.

**Build the MVP so the swap stays cheap.**

1. **API-first:** every product action exists as a FastAPI endpoint. Streamlit
   pages call FastAPI (or a shared service layer that FastAPI also exposes);
   `st.session_state` holds only transient UI state, never product data.
2. **Auth at the API:** use OIDC/JWT as the source of truth. Streamlit can use
   `st.login()`/token forwarding; the SPA uses the same OIDC provider (PKCE or
   BFF). Do not make API behavior depend on Streamlit cookies/session internals.
3. **Standard streaming transport:** expose AI streaming as SSE/WebSocket
   endpoints on FastAPI so both Streamlit and the SPA consume the same stream;
   do not hide it behind a Python-generator-only path.
4. **Contract and client in CI:** version `/openapi.json` and regenerate
   `packages/api-client` on API changes; typecheck the generated client.
5. **Build custom TS widgets in `packages/ui`:** Streamlit Components V2 can
   mount React/TypeScript components from that package today, and the same
   components can move into the SPA later.
6. **Keep storage and Rust boundaries stateless:** Postgres/Redis/object store
   behind FastAPI; PyO3 Rust calls release the GIL for CPU work and long jobs go
   to workers/queues so FastAPI stays horizontally scalable.

**Incremental cutover.**

- Serve both apps on one origin behind a reverse proxy: new customer-facing
  routes from `apps/web/`, existing ones from Streamlit, and Streamlit under
  `/admin` behind SSO. Migrate screen by screen — no big-bang rewrite.
- The SPA and Streamlit both call the same FastAPI/PyO3 backend; no backend
  rewrite and no data migration.
- **Vite React SPA** served as static files by FastAPI/CDN is the simpler choice
  for an authenticated app/dashboard. Use **Next.js** when you need SSR/SSG/SEO
  for public marketing pages; both call the same API.
- Keep Streamlit + `streamlit-stx` as the internal/admin/analytics console
  indefinitely; the MVP work is not thrown away.

**If you must stay Streamlit-only.** The closest supported hybrid is Streamlit
+ `stx` as the shell with large React/TypeScript **Components V2** custom
components handling rich screens inside iframes (they can call FastAPI directly;
`stx typings` types `window.stx`). Those React components can later be lifted
into the SPA. This is acceptable for authenticated B2B portals/admin consoles
at moderate concurrency, but it is still Streamlit's server/websocket/session
model inside iframes — not a public high-scale, SEO, mobile-first or offline
SaaS frontend.

**Bottom line:** reuse the backend, data, auth, API contracts, theme tokens and
much of the React component logic; rebuild the Streamlit presentation shell
once, incrementally. Patching Streamlit's frontend is not a supported path.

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
  requirements.txt       # streamlit-stx[app]>=1.5.1, streamlit, your DB drivers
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
| Branding and light/dark | `stx.setup(theme=...)` (incl. `"system"`), `stx.theme_picker`, `stx.theme_toggle`, live native chrome sync, `stx theme export` for a static native config |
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
- [ ] Pin dependencies (`streamlit-stx[app]>=1.5.1`, Streamlit version,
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
