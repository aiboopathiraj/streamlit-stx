# Mounting and multipage apps: a developer guide

This guide explains how to serve Streamlit and FastAPI from **one ASGI app and
one port**, whether Streamlit or FastAPI owns `/`, and how both topologies work
for native Streamlit multipage apps.

> **Two quick answers**
>
> - **Where do I see Swagger UI on Streamlit Community Cloud?**
>   Open **`https://<app>.streamlit.app/~/+/docs`**, not
>   `https://<app>.streamlit.app/docs`. Root `/docs` is answered by Community
>   Cloud's own shell and never reaches your app. For the live demo:
>   <https://prototype-app-dm3eviv6s8mwtoq8zuwk8a.streamlit.app/~/+/docs>.
>   Locally or self-hosted, Swagger UI is simply `/docs`.
>   Details, automatic `/~/+/docs` support (1.2.0+) and the manual recipe:
  [`community-cloud.md`](community-cloud.md). Auth: [`fastapi-auth.md`](fastapi-auth.md).
> - **Which `.mount()` call do I use?**
>   Both are valid and symmetric:
>   `streamlit_app.mount("/", api)` when Streamlit owns `/`, or
>   `api.mount("/", streamlit_app)` when FastAPI owns `/`. Mount FastAPI's
>   routes before `api.mount("/", ...)`.

## Choose a topology

| What you are building | Parent app | Mount call | Runnable example |
| --- | --- | --- | --- |
| Streamlit page first, add a JSON API / `/docs` / `/healthz` | Streamlit: top-level `st.App(...)` | `streamlit_app.mount("/", api)` | [`examples/showcase_asgi.py`](../examples/showcase_asgi.py) |
| Existing FastAPI service, add a Streamlit dashboard | FastAPI: top-level `FastAPI(...)` | `api.mount("/", streamlit_app)` | [`examples/showcase_api.py`](../examples/showcase_api.py) |
| Multipage Streamlit app (with or without FastAPI) | either; mount the **multipage entrypoint** (`app.py`) once | same mount calls | [`examples/multipage/`](../examples/multipage) |
| No FastAPI needed | plain Streamlit script | none | [`examples/quickstart.py`](../examples/quickstart.py) |

Install the FastAPI extra when you mount FastAPI (1.5.2 is the latest release;
1.5.2 fixes shadow-DOM borders/shadows and overlay scroll-lock layout
collapse, 1.5.1 added card-like `border=` customization and audit fixes,
1.5.0 added live System theming and native Streamlit chrome sync, 1.4.0 added
typing/TypeScript, 1.3.0 added extras parity, 1.2.0 added automatic Cloud
proxy support, 1.1.2 added `.mount()`):

```bash
pip install "streamlit-stx[app]>=1.5.2"
```

## How mounting works

A normal `streamlit run app.py` serves one Streamlit app. With mounting, one
Python process serves **two ASGI apps** through one ASGI routing tree:
Streamlit's `st.App` (the page shell, `/_stcore/*`, static assets) and your
FastAPI app (`/api/*`, `/docs`, `/openapi.json`).

```text
Streamlit parent (st.App)                    FastAPI parent (stx.App)

Browser                                      Browser
  │                                            │
  ▼                                            ▼
st.App                                       FastAPI
  ├─ /, /_stcore/*, static assets              ├─ /api/*, /docs, /openapi.json
  ├─ /healthz + headers + polyfill             └─ mounted at "/":
  │    (stx.standard_routes / middleware)          stx.App (Streamlit UI, /_stcore/*,
  └─ mounted at "/":                                /healthz, headers, polyfill)
       FastAPI (api routes, /docs, ...)
```

Key rules:

- **Mounting is Starlette mounting.** `parent.mount("/", child)` delegates
  requests that the parent does not handle to `child`; the parent's own routes
  keep precedence. `stx` adds `.mount(path, app)` to Streamlit's `st.App` with
  the same signature as FastAPI's `mount`.
- **FastAPI routes registered before a root mount win.** Register your
  `@api.get(...)` routes, then call `api.mount("/", streamlit_app)` last.
- **Streamlit keeps its own paths.** In the Streamlit-parent topology
  Streamlit keeps `/`, `/_stcore/*`, `/media/*`, `/component/*`, `/static/*`,
  `/auth/*`, `/app/static/*`, `/oauth2callback`, `/manifest.json`,
  `/favicon.png` and `/index.html`; matching FastAPI routes (and `/docs`,
  `/redoc`, `/openapi.json`) are served by FastAPI.
- **Community Cloud automatic `/~/+/docs` & auth (`CloudProxyMiddleware`).**
  Both `streamlit_app.mount("/", api)` and `api.mount("/", streamlit_app)`
  automatically wire `CloudProxyMiddleware` so stock FastAPI `/docs`, OAuth2,
  and `HTTPBearer` work through `/~/+/` without modifying your routes (or call
  `stx.configure_fastapi(api)` explicitly). Avoid `/auth/*` for mounted FastAPI
  auth routes because Streamlit owns `/auth/*`; use `/api/auth/*`.
- **Streamlit-parent wrappers use plain `st.App(...)`, not `stx.App(...)`.**
  `streamlit run`'s ASGI discovery (Streamlit 1.60+) recognises top-level
  `st.App(...)`, `FastAPI(...)` and `Starlette(...)` assignments, but not
  `stx.App(...)`. Importing `stx` adds `.mount()` to `st.App`, and
  `stx.standard_routes()` / `stx.standard_middleware()` add the same `/healthz`,
  security headers and Safari < 18.4 polyfill that `stx.App` provides.
- **FastAPI stays optional.** Without FastAPI installed, the Streamlit page and
  `/healthz` still work; only the `/api/*` routes, `/docs` and `/openapi.json`
  are absent.

## Tutorial 1 — add a FastAPI API to a Streamlit app

Use this when Streamlit is your main app and FastAPI only adds API endpoints
and documentation. Keep the page script and the ASGI wrapper in separate files:

```text
my_app/
  app.py        # normal Streamlit page script (st.* and stx.* calls)
  asgi_app.py   # ASGI wrapper: st.App + FastAPI mounted at "/"
```

`app.py`:

```python
import streamlit as st
import stx

st.set_page_config(page_title="My app", layout="wide")
st.title("My app")
stx.rerun_badge("Script runs", key="runs")

if stx.button("Say hello", icon="sparkles", key="hello"):
    stx.toast("Hello from Streamlit!", title="Done", variant="success", key="toast")
```

`asgi_app.py`:

```python
from pathlib import Path

import streamlit as st
from fastapi import FastAPI

import stx

api = FastAPI(title="My API")


@api.get("/api/health")
def api_health() -> dict[str, str]:
    return {"status": "ok"}


streamlit_app = st.App(
    Path(__file__).with_name("app.py"),
    routes=stx.standard_routes(),          # adds /healthz
    middleware=stx.standard_middleware(),  # headers + browser polyfill
)
streamlit_app.mount("/", api)              # FastAPI routes beside Streamlit

app = streamlit_app  # alias for `uvicorn asgi_app:app`; streamlit run finds streamlit_app

if __name__ == "__main__":
    streamlit_app.run()
```

Run it:

```bash
streamlit run asgi_app.py           # Streamlit 1.60+ ASGI discovery
python asgi_app.py                  # self-contained launcher
uvicorn asgi_app:app --port 8501    # plain ASGI server
```

| URL (local / EC2 / Docker) | Served by |
| --- | --- |
| `/` | Streamlit page (`app.py`) |
| `/healthz` | `stx.standard_routes()` (JSON health + headers) |
| `/api/health` | FastAPI |
| `/docs`, `/openapi.json` | FastAPI (prefix-aware automatically on Community Cloud from 1.2.0) |

## Tutorial 2 — add a Streamlit dashboard to a FastAPI app

Use this when FastAPI is your main service and Streamlit is one mounted app.
FastAPI owns `/`, so its API routes and Swagger UI are registered first and the
Streamlit app is mounted last:

```text
my_app/
  app.py     # normal Streamlit page script
  api.py     # FastAPI service with stx.App mounted at "/"
```

`api.py`:

```python
from pathlib import Path

from fastapi import FastAPI

import stx

streamlit_app = stx.App(Path(__file__).with_name("app.py"))
api = FastAPI(title="My API", lifespan=streamlit_app.lifespan())


@api.get("/api/health")
def api_health() -> dict[str, str]:
    return {"status": "ok"}


api.mount("/", streamlit_app)  # mount last so /api/*, /docs, /openapi.json stay on FastAPI

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(api, host="127.0.0.1", port=8501)
```

Run it:

```bash
streamlit run api.py                # Streamlit 1.60+ ASGI discovery finds FastAPI
python api.py
uvicorn api:api --port 8501
```

- `FastAPI(lifespan=streamlit_app.lifespan())` lets FastAPI start and stop the
  Streamlit runtime once. That marks the `stx.App` as externally managed, so do
  not also call `streamlit_app.run()` on the same instance.
- Without `lifespan=...`, the mount still works: `stx.App` auto-starts on the
  first request.
- Do not put Streamlit calls (`st.title(...)`, `stx.button(...)`) at import
  time inside `api.py`. Keep them in the page script `app.py` so `streamlit run
  api.py` / `uvicorn api:api` stay free of bare-mode warnings.

## Choosing the mount path

Both tutorials use the **root mount** `"/"` because it gives the same public
URLs (`/`, `/api/health`, `/docs`, `/openapi.json`, `/healthz`) in both
topologies and is what the examples and Community Cloud guide assume.

A non-root mount is also supported, for example
`streamlit_app.mount("/api", api)`: Starlette strips `/api` before forwarding,
so a FastAPI route declared as `/health` is served at `/api/health` and
`/api/openapi.json` is the spec. Swagger UI moves to `/api/docs`;
`CloudProxyMiddleware` (attached automatically from 1.2.0) rewrites stock
FastAPI docs for the Cloud `/~/+/` prefix and sub-mounts, so no custom page is
normally needed. For custom docs HTML or other reverse-proxy prefixes, use the
prefix-aware recipe in [`community-cloud.md`](community-cloud.md) (it derives
the base from `window.location.pathname`). If unsure, use the root mount `"/"`.

## Multipage apps

Use Streamlit's native `st.navigation` + `st.Page` — do not build a custom
router. Each page is an ordinary Streamlit script that can use `stx.*`:

```text
my_app/
  app.py                 # shared setup/chrome + st.navigation(...).run()
  app_pages/
    home.py              # normal Streamlit scripts using stx.*
    analytics.py
    settings.py
  asgi_app.py or api.py  # optional FastAPI wrapper (same as above)
```

`app.py`:

```python
import streamlit as st
import stx

st.set_page_config(page_title="My app", layout="wide")
stx.setup(theme="nord")            # runs before the selected page script

page = st.navigation(
    [
        st.Page("app_pages/home.py", title="Home", icon=":material/home:",
                url_path="home", default=True),
        st.Page("app_pages/analytics.py", title="Analytics",
                icon=":material/bar_chart:", url_path="analytics"),
        st.Page("app_pages/settings.py", title="Settings",
                icon=":material/settings:", url_path="settings"),
    ],
    position="top",                # or "sidebar" (default)
)
page.run()
```

### Mounting a multipage app

Mount the **entrypoint once** (`app.py`, or a callable that builds
`st.navigation`). Streamlit routes pages internally; FastAPI does not need one
mount per page.

Streamlit parent (`asgi_app.py`):

```python
from pathlib import Path

import streamlit as st
from fastapi import FastAPI

import stx

api = FastAPI(title="My API")


@api.get("/api/pages")
def pages() -> dict[str, list[str]]:
    return {"pages": ["home", "analytics", "settings"]}


streamlit_app = st.App(
    Path(__file__).with_name("app.py"),
    routes=stx.standard_routes(),
    middleware=stx.standard_middleware(),
)
streamlit_app.mount("/", api)
```

FastAPI parent (`api.py`):

```python
from pathlib import Path

from fastapi import FastAPI

import stx

streamlit_app = stx.App(Path(__file__).with_name("app.py"))  # multipage entrypoint
api = FastAPI(title="My API", lifespan=streamlit_app.lifespan())


@api.get("/api/pages")
def pages() -> dict[str, list[str]]:
    return {"pages": ["home", "analytics", "settings"]}


api.mount("/", streamlit_app)
```

A complete runnable example lives in
[`examples/multipage/`](../examples/multipage):
`streamlit run examples/multipage/app.py` or
`uvicorn examples.multipage.api:api --port 8502`.

Multipage behaviours to know:

- **One shared `app.py`.** Put `st.set_page_config`, `stx.setup`, shared
  controls and `st.navigation(...).run()` in `app.py`; page scripts render only
  their own content.
- **State is shared.** `st.session_state` persists across pages in the session.
  The client theme pick persists in browser storage while navigating.
- **Name the folder `app_pages/`, not `pages/`.** A `pages/` directory triggers
  Streamlit's legacy automatic multipage discovery. Add one `st.Page(...)` per
  file with a unique `url_path` (or filename).
- **Callable vs script path.** On Streamlit 1.60–1.68 `stx.App(...)` accepts a
  script path only. On Streamlit 1.69+ it also accepts a callable; create the
  `st.Page` objects inside that callable.
- **Community Cloud.** Every app path gets the `/~/+/` prefix: the home entry
  is `/~/+/`, a page with `url_path="analytics"` is under `/~/+/analytics`
  (an unprefixed `/analytics` returns the Cloud shell), FastAPI routes are
  `/~/+/api/*`, and Swagger UI is `/~/+/docs` (prefix-aware automatically
  from 1.2.0).
- **Hard deep links.** Loading a page URL directly refreshes the page and keeps
  the stored theme. On Streamlit 1.60.0 and 1.69.0 the shell logs two benign
  `_stcore` 404 probes on that initial hard load; client-side navigation does
  not.

## Deploying to Streamlit Community Cloud

Community Cloud runs **only** `streamlit run <main file>` with your
`requirements.txt`; there is no separate `uvicorn` process. On Streamlit 1.60+
(verified on 1.60.0, 1.67.0 and 1.69.0), `streamlit run` detects a top-level
`st.App(...)`, `FastAPI(...)` or `Starlette(...)` assignment and serves it with
uvicorn in-process on the single public port.

1. Put `streamlit>=1.60,<1.70` and `streamlit-stx[app]>=1.5.2` in
   `requirements.txt` (the `[app]` extra installs FastAPI; uvicorn ships with
   Streamlit). `>=1.2.0` also has the automatic Cloud middleware; `1.5.2` is the
   latest release.
2. Keep `app.py` as the page script and set the Community Cloud **Main file**
   to the ASGI wrapper: `asgi_app.py` (Streamlit parent) or `api.py` (FastAPI
   parent). Pointing Main file at the plain page runs UI-only with no API.
3. On `streamlit-stx>=1.2.0`, both topologies automatically wire
   `CloudProxyMiddleware` so stock FastAPI `/docs` and OAuth2/`HTTPBearer` work
   under `/~/+/docs` out of the box (for releases before 1.2.0 or custom HTML
   docs, see [`community-cloud.md`](community-cloud.md); auth details in
   [`fastapi-auth.md`](fastapi-auth.md)).
4. Open the `/~/+/`-prefixed URLs:

| What | Local / self-hosted | Streamlit Community Cloud |
| --- | --- | --- |
| Streamlit UI (or multipage home) | `/` | `/~/+/` |
| A multipage page (e.g. `url_path="analytics"`) | `/analytics` | `/~/+/analytics` |
| FastAPI routes | `/api/health`, `/api/items` | `/~/+/api/health`, `/~/+/api/items` |
| **Swagger UI** | **`/docs`** | **`/~/+/docs`** |
| OpenAPI document | `/openapi.json` | `/~/+/openapi.json` |
| ReDoc | `/redoc` | `/~/+/redoc` |
| `stx` health JSON | `/healthz` | `/~/+/healthz` |

**Why not root `/docs`?** Community Cloud serves its own shell at the origin
root and proxies the app under `/~/+/`, stripping the prefix before forwarding.
A request to `https://<app>.streamlit.app/docs` never reaches your app — it is
answered by the Cloud shell — so no app code can make it show Swagger UI. Use
`https://<app>.streamlit.app/~/+/docs`.

Community Cloud does not officially document ASGI hosting, so verify after
deploy; its fronting proxy can also rewrite response headers. Full details:
[`community-cloud.md`](community-cloud.md).

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Community Cloud `/docs` shows the Cloud shell / redirects instead of Swagger UI | Expected: root paths are intercepted by Community Cloud. Open **`/~/+/docs`**. |
| `/~/+/docs` renders Swagger UI but the operation list is empty or fetch fails | Fixed automatically on `streamlit-stx>=1.2.0` by `CloudProxyMiddleware`. On older releases, use `[app]>=1.2.0` or the prefix-aware docs page from [`community-cloud.md`](community-cloud.md) so it loads `<prefix>/openapi.json`. |
| `streamlit run asgi_app.py` renders the wrapper as a plain page or errors | `streamlit run` does not recognise `stx.App(...)`. Use a top-level `streamlit_app = st.App(...)` in the Streamlit-parent wrapper (and import `stx` for `.mount()`, `standard_routes()`, `standard_middleware()`). |
| `missing ScriptRunContext` warnings in the terminal | Streamlit calls ran at import time in the ASGI wrapper. Move all `st.*` / `stx.*` calls into `app.py` or the callable passed to `st.App` / `stx.App`. |
| FastAPI route returns Streamlit HTML or 404 | Register `@api.get(...)` routes **before** `api.mount("/", streamlit_app)`. In the Streamlit-parent topology FastAPI routes win over the root mount, but Streamlit always keeps its own paths (`/`, `/_stcore/*`, static assets). |
| `/api/*` or `/docs` missing after install | FastAPI is optional: install `"streamlit-stx[app]>=1.5.2"`. |
| FastAPI startup/shutdown hooks do not run | Mounted child apps do not run their own lifespan. In the Streamlit-parent topology compose it in `st.App(..., lifespan=...)`; in the FastAPI-parent topology pass `FastAPI(lifespan=streamlit_app.lifespan())`. |
| `stx.App(callable)` raises `TypeError` | Callable entrypoints need Streamlit ≥ 1.69. On 1.60–1.68 pass a script path (`stx.App("app.py")`). |
| Multipage page 404 / not listed | Use `app_pages/` (not `pages/`), add one `st.Page(...)` per file with a unique `url_path`, and call `st.navigation(...).run()` in the entrypoint. |
| Blank page on Safari before 18.4 | Use `stx.App` or `stx.standard_middleware()` (both inject the polyfill), or pin `streamlit>=1.60,<1.68` for plain Streamlit scripts. |
| `/healthz` returns `{"status":"ok"}` without `version` on Community Cloud | That is Community Cloud's own endpoint at root `/healthz`; open `/~/+/healthz` for the `stx` payload. |

## Verify locally

After starting either tutorial:

```bash
curl -s http://localhost:8501/api/health      # {"status":"ok"}
curl -s http://localhost:8501/healthz         # stx health JSON (version, streamlit, uptime)
curl -s http://localhost:8501/openapi.json    # OpenAPI document
# open http://localhost:8501/ for the Streamlit UI
# open http://localhost:8501/docs for Swagger UI
```

On Streamlit Community Cloud, prefix every path with `/~/+/`:

```bash
curl -s https://<app>.streamlit.app/~/+/healthz
curl -s https://<app>.streamlit.app/~/+/api/health
curl -s https://<app>.streamlit.app/~/+/openapi.json
# open https://<app>.streamlit.app/~/+/docs for Swagger UI
```

## Reference

- [`recommended-stack.md`](recommended-stack.md) — why `stx` is recommended
  with every Streamlit app, which "extras" package is which and baseline
  conventions.
- [`production-internal-dashboards.md`](production-internal-dashboards.md) —
  production runbook for multipage Streamlit + `stx` mounted in FastAPI for
  internal dashboards (layout, auth, Docker/Nginx, scaling, checklist).
- [`examples/showcase_asgi.py`](../examples/showcase_asgi.py) — Streamlit parent
  (`st.App` + `streamlit_app.mount("/", api)`), 47-kind showcase + FastAPI.
- [`examples/showcase_api.py`](../examples/showcase_api.py) — FastAPI parent
  (`FastAPI(lifespan=stx.App(...).lifespan())` + `api.mount("/", streamlit_app)`).
- [`examples/multipage/`](../examples/multipage) — native multipage app and its
  FastAPI mount (`examples/multipage/api.py`).
- [`examples/api_app.py`](../examples/api_app.py) — callable `stx.App(page)`
  (Streamlit 1.69+) mounted in FastAPI with one extra route.
- [`community-cloud.md`](community-cloud.md) — Community Cloud `/~/+/` URLs,
  automatic `/~/+/docs` (1.2.0+) and manual Swagger/ReDoc recipe, deploy checklist.
- [`fastapi-auth.md`](fastapi-auth.md) — JWT/OAuth2/`HTTPBearer` auth, the
  `?access_token=` Cloud channel and `CloudProxyMiddleware` behavior.
- [`deployment.md`](deployment.md) — self-hosted uvicorn, Docker, Nginx/TLS,
  health checks, scaling and security checklist.
- [`product-scale-fastapi.md`](product-scale-fastapi.md) — production topology,
  customer-facing SaaS boundary and the
  [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa):
  serve a standalone TypeScript SPA from the same FastAPI app while Streamlit
  + `stx` stays mounted under `/admin`.
- [`../README.md`](../README.md) — full API reference for `stx.App`,
  `.mount()`, `standard_routes()` and `standard_middleware()`.
