# Production guide: multipage Streamlit + stx inside FastAPI for internal dashboards

This runbook is for **internal dashboards, admin consoles, ops tools and
back-office apps** built with Streamlit and `streamlit-stx`, served together
with a FastAPI backend on one origin and one process. It shows the recommended
project layout, a shared multipage entrypoint, a FastAPI parent wrapper,
theming/config rules, access control, container/proxy deployment, scaling
limits and a go-live checklist.

> **Recommended companion docs**
> - [Recommended stack: use stx with every Streamlit app](recommended-stack.md)
> - [Mounting & multipage developer guide](mounting-and-multipage.md)
> - [Self-hosted deployment guide](deployment.md) (uvicorn, Docker, Nginx/TLS)
> - [FastAPI authentication guide](fastapi-auth.md)
> - [Theming and native chrome sync](theming.md)
> - If this internal tool later grows a customer-facing UI, keep the FastAPI
>   backend and follow the
>   [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa):
>   move the presentation layer to a standalone TypeScript SPA and keep
>   Streamlit + `stx` mounted as the internal/admin console.

## 1. What this topology looks like

```text
Browser (internal network / SSO session)
  │
  ▼
TLS reverse proxy / identity-aware proxy  (TLS, SSO, IP/VPN allowlist)
  │  HTTPS + WebSocket upgrade
  ▼
uvicorn  (one process, one port, e.g. 8501)
  └─ FastAPI app  [api.py]
       ├─ /api/health, /api/jobs, ...      your API routes (registered first)
       ├─ /docs, /openapi.json             FastAPI docs (protect or disable)
       └─ mounted at "/"                   stx.App(APP_SCRIPT)  [app.py]
            └─ Streamlit multipage UI      /overview, /jobs, /settings, /_stcore/*
```

Why FastAPI as the parent for internal dashboards:

- API routes, `/docs`, OpenAPI, auth dependencies and your own middleware keep
  root-level paths and ownership; Streamlit is mounted once at `/`.
- `stx.App` adds the `/healthz` JSON probe, conservative security headers and
  the Safari < 18.4 browser polyfill; `api.mount("/", streamlit_app)` wires
  `CloudProxyMiddleware` automatically (harmless self-hosted).
- Streamlit owns multipage routing internally: `st.navigation` + `st.Page`
  handle `/overview`, `/jobs`, `/settings`, etc. You never mount one FastAPI
  route per Streamlit page.

The Streamlit-parent topology (`st.App(...)` + `streamlit_app.mount("/", api)`)
is also supported and documented in
[`mounting-and-multipage.md`](mounting-and-multipage.md#tutorial-1--add-a-fastapi-api-to-a-streamlit-app).
Pick one topology and keep it consistent across dev and production.

## 2. Project layout

```text
internal-dashboard/
  app.py                     # Streamlit entrypoint: shared chrome + navigation
  app_pages/
    overview.py              # normal Streamlit page scripts using st.* / stx.*
    jobs.py
    settings.py
  api.py                     # FastAPI parent + stx.App mounted at "/"
  requirements.txt
  .streamlit/
    config.toml              # optional; do NOT pin a single static [theme] block
  Dockerfile
  nginx.conf                 # or your ingress/platform config
```

Rules that prevent most production incidents:

- Keep `app.py` / `app_pages/` free of ASGI wrappers. Keep `api.py` free of
  top-level `st.*` / `stx.*` calls (importing the wrapper must not execute a
  Streamlit page).
- Name the pages folder **`app_pages/`**, not `pages/`. A `pages/` directory
  triggers Streamlit's legacy automatic multipage discovery.
- Mount the multipage entrypoint **once** (`api.mount("/", streamlit_app)`), not
  one mount per page.
- On Streamlit 1.60–1.68 `stx.App(...)` accepts a script path only; on 1.69+
  it also accepts a zero-argument callable. Passing `"app.py"` works on all
  supported versions.

## 3. Shared multipage entrypoint (`app.py`)

Put page config, theme setup, shared chrome and `st.navigation(...)` here. It
runs before the selected page script on every rerun, so every page inherits
the same theme, shared controls and session keys.

```python
from __future__ import annotations

import streamlit as st

import stx

st.set_page_config(
    page_title="Ops Console",
    page_icon="🛠️",
    layout="wide",
)

# Shared theme on every page: follow the OS light/dark live; an explicit pick
# in the picker/toggle also forces native Streamlit chrome to stay in sync.
stx.setup(theme="system", storage_key="ops-console-theme")

# Optional UI gate with native Streamlit OIDC (see docs/fastapi-auth.md).
# Keep API auth in FastAPI -- never treat this session flag as API auth.
# if not st.user.is_logged_in:
#     st.login()
#     st.stop()

left, right, _ = st.columns([1, 1, 4])
with left:
    stx.theme_picker(key="ops_theme_picker")
with right:
    stx.theme_toggle(key="ops_theme_toggle")

if "ops_env" not in st.session_state:
    st.session_state["ops_env"] = "staging"

nav = st.navigation(
    {
        "Monitor": [
            st.Page(
                "app_pages/overview.py",
                title="Overview",
                icon=":material/dashboard:",
                url_path="overview",
                default=True,
            ),
            st.Page(
                "app_pages/jobs.py",
                title="Jobs",
                icon=":material/format_list_bulleted:",
                url_path="jobs",
            ),
        ],
        "Admin": [
            st.Page(
                "app_pages/settings.py",
                title="Settings",
                icon=":material/settings:",
                url_path="settings",
            ),
        ],
    },
    position="sidebar",
)
nav.run()
```

Notes:

- `stx.setup()` runs before the first `stx.*` component and before `nav.run()`,
  so the runtime mounts once per run with your configuration.
- Theme choice persists in browser storage while users move between pages.
  `st.session_state` is shared across pages in the same session; product data
  should live in your database/API, not in `st.session_state`.
- `stx.setup(theme="system")` without `force=True` does not overwrite a user's
  explicit pick on later reruns. Use `force=True` only if the deployment must
  pin a theme.
- For a single-level menu instead of sections, pass a list of `st.Page(...)`.

### Sample pages

`app_pages/overview.py`:

```python
from __future__ import annotations

import streamlit as st

import stx

st.title("Overview")
st.caption(f"Environment: **{st.session_state.get('ops_env', 'staging')}**")

c1, c2, c3 = st.columns(3)
with c1:
    stx.metric_card("Open jobs", 12, description="queued or running", key="ops_open_jobs")
with c2:
    stx.metric_card("Failed (24h)", 2, delta=-1, description="vs. previous day", key="ops_failed_jobs")
with c3:
    stx.metric_card("p95 latency", "1.8 s", description="API requests", key="ops_p95")

stx.alert(
    "Sample data",
    description="Replace these values with your database/service layer or a server-side call to /api/*.",
    variant="info",
    key="ops_sample_alert",
)
```

`app_pages/jobs.py`:

```python
from __future__ import annotations

import streamlit as st

import stx

st.title("Jobs")

TEAMS = ("ingest", "transform", "publish")
ROWS = [
    {
        "id": f"JOB-{1000 + i}",
        "team": TEAMS[i % len(TEAMS)],
        "status": "ok" if i % 4 else "failed",
        "duration_s": 12 + i * 3,
    }
    for i in range(24)
]

filters = stx.filter_bar(
    [
        {"name": "q", "label": "Job ID", "type": "text"},
        {
            "name": "team",
            "label": "Team",
            "type": "select",
            "options": [{"label": "All", "value": "all"}]
            + [{"label": team, "value": team} for team in TEAMS],
        },
    ],
    value={"q": "", "team": "all"},
    on_change=lambda value: st.session_state.__setitem__("ops_job_filters", value),
    key="ops_job_filters_bar",
)
active = st.session_state.get("ops_job_filters", filters)
rows = [
    row
    for row in ROWS
    if active.get("q", "").lower() in row["id"].lower()
    and (active.get("team", "all") == "all" or row["team"] == active["team"])
]

stx.data_grid(
    rows,
    [
        {"key": "id", "label": "Job"},
        {"key": "team", "label": "Team"},
        {"key": "status", "label": "Status"},
        {"key": "duration_s", "label": "Duration (s)", "format": "number", "align": "right"},
    ],
    title="Recent jobs",
    description="Client-side sort, filter and pagination stay in the browser (0 reruns).",
    page_size=8,
    filterable=True,
    key="ops_jobs_grid",
)
```

`app_pages/settings.py`:

```python
from __future__ import annotations

import streamlit as st

import stx

st.title("Settings")


def _set_env(value: str) -> None:
    st.session_state["ops_env"] = value


stx.select(
    "Environment",
    [
        {"label": "Staging", "value": "staging"},
        {"label": "Production", "value": "production"},
    ],
    value=st.session_state.get("ops_env", "staging"),
    on_change=_set_env,
    key="ops_env_select",
)
stx.json_viewer(
    {
        "environment": st.session_state.get("ops_env", "staging"),
        "theme_setup": stx.setup_state(),
    },
    title="Session state",
    key="ops_settings_json",
)
```

For server-paginated tables use `stx.data_grid_page`; for large exports or
mutations, call a protected `/api/*` route (server-side from the page or with a
short-lived bearer token) instead of embedding database credentials in page
scripts.

## 4. FastAPI parent wrapper (`api.py`)

```python
from __future__ import annotations

import os
import secrets
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

import stx

APP_SCRIPT = Path(__file__).resolve().with_name("app.py")
streamlit_app = stx.App(APP_SCRIPT)

api = FastAPI(
    title="Ops Console API",
    version="1.0.0",
    lifespan=streamlit_app.lifespan(),
)

bearer = HTTPBearer(auto_error=False)


def require_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> str:
    """Placeholder: replace with your OIDC/JWT verification (docs/fastapi-auth.md)."""
    expected = os.environ.get("API_TOKEN", "")
    if (
        not expected
        or credentials is None
        or not secrets.compare_digest(credentials.credentials, expected)
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return "ops"


@api.get("/api/health")
def api_health() -> dict[str, str]:
    return {"status": "ok"}


@api.get("/api/jobs")
def list_jobs(
    limit: int = Query(50, ge=1, le=500),
    user: str = Depends(require_user),
) -> dict[str, object]:
    return {
        "requested_by": user,
        "jobs": [
            {"id": f"JOB-{1000 + i}", "status": "ok" if i % 4 else "failed"}
            for i in range(min(limit, 10))
        ],
    }


# Register every API route BEFORE the root mount; the mount is last.
api.mount("/", streamlit_app)

# uvicorn api:api
app = api
```

Why this shape:

- `lifespan=streamlit_app.lifespan()` starts and stops the Streamlit runtime
  once with the FastAPI app. Do not also call `streamlit_app.run()` on that
  instance; run `api` with `uvicorn`.
- Routes registered before `api.mount("/", streamlit_app)` keep precedence:
  `/api/*`, `/docs`, `/openapi.json`, `/redoc` are served by FastAPI; `/`,
  `/overview`, `/jobs`, `/settings`, `/_stcore/*` and `/healthz` reach
  `stx.App` (Streamlit + `stx` standard routes).
- `stx.App` already adds `/healthz` plus security headers and the Safari
  polyfill. Keep FastAPI's `/api/health` for a dependency-aware readiness probe
  (database/cache checks) if your platform needs one.
- Do not put API secrets in `app.py`, `st.secrets` exposed to the browser, or
  client-side code. Keep them in environment variables / a secrets manager.

Local run:

```bash
python -m venv .venv && . .venv/bin/activate
pip install "streamlit-stx[app]>=1.5.1"
export API_TOKEN="$(python -c 'import secrets; print(secrets.token_urlsafe(24))')"
uvicorn api:api --host 127.0.0.1 --port 8501
```

```bash
curl -s http://127.0.0.1:8501/healthz
curl -s http://127.0.0.1:8501/api/health
curl -s -H "Authorization: Bearer $API_TOKEN" http://127.0.0.1:8501/api/jobs
curl -s http://127.0.0.1:8501/openapi.json | head
# open http://127.0.0.1:8501/overview for the multipage UI
# open http://127.0.0.1:8501/docs for Swagger UI
```

The repository's runnable multipage example is
[`examples/multipage/`](../examples/multipage) (`examples/multipage/api.py`
mounts `examples/multipage/app.py` the same way).

## 5. Theme and Streamlit config in production

- Keep `stx.setup(theme="system", storage_key="...")` in `app.py` and theme
  controls in shared chrome. System follows the OS live for both `stx` and
  native Streamlit chrome; explicit themes force native chrome to the matching
  light/dark mode with 0 reruns.
- **Do not pin a single static `[theme]` block** in `.streamlit/config.toml`
  if you want live theming: Streamlit hides its theme radio and applies that
  base unconditionally, so native chrome can disagree with an explicit `stx`
  theme. Leave `[theme]` unset (recommended) or use dual `[theme.light]` /
  `[theme.dark]` blocks. Do not run `stx theme export` into a production app
  that relies on live System/explicit switching.
- Optional non-theme config:

```toml
# .streamlit/config.toml
[server]
headless = true

[browser]
gatherUsageStats = false
```

- Prefer environment variables/secrets for deployment-specific settings:
  `STREAMLIT_SERVER_HEADLESS=true`,
  `STREAMLIT_BROWSER_GATHER_USAGE_STATS=false`, and your app's secrets.
- Native theme forcing was verified on Streamlit 1.69.0 in Chromium; a single
  static `[theme]` config overrides it. See
  [`theming.md#system-mode-and-native-streamlit-chrome`](theming.md#system-mode-and-native-streamlit-chrome).

## 6. Access control for internal dashboards

Expose the dashboard only through your internal access boundary:

1. **Network / identity-aware proxy (recommended for internal tools).** Put
   the whole origin behind your company's SSO/OIDC/SAML identity-aware proxy
   (or VPN/private ingress), so UI pages, API routes and Swagger all require an
   authenticated employee session. Make sure the proxy forwards WebSocket
   upgrades and cookies for `/_stcore/*` and page navigation.
2. **UI auth (optional native path).** Streamlit's native OIDC
   (`st.login()`, `st.user`, `st.logout()`) can gate page scripts; gate
   `app.py` before `nav.run()` when you use it. FastAPI mounts reserve `/auth/*`
   for Streamlit OIDC — keep your own API auth routes under `/api/auth/*`.
3. **API auth.** Enforce authentication and authorization on every `/api/*`
   route in FastAPI (`HTTPBearer` / `OAuth2PasswordBearer` with JWT/OIDC
   verification, not a shared static token as in the placeholder above). Full
   production pattern and code: [`fastapi-auth.md`](fastapi-auth.md).
4. **Docs exposure.** `/docs` and `/openapi.json` are reachable like any other
   FastAPI route; protect them at the proxy or disable them in FastAPI
   (`FastAPI(..., docs_url=None, redoc_url=None, openapi_url=None)`) if your
   policy requires it.
5. **Never** treat `st.session_state` or a UI-only hide as authentication, and
   do not rely on `stx.CookieManager` cookies behind Community Cloud (the Cloud
   proxy strips incoming `Cookie` headers before they reach your app).

## 7. Deploy: container, process and TLS proxy

Dependencies (`requirements.txt`):

```txt
streamlit>=1.60,<1.70
streamlit-stx[app]>=1.5.1
```

Pin exact versions in production and rebuild on a schedule for security
updates. Python 3.11+ is required; the repository's suite runs on 3.13.

Minimal `Dockerfile` (based on [`deployment.md`](deployment.md#3-container-example)):

```dockerfile
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    STREAMLIT_SERVER_HEADLESS=true \
    STREAMLIT_BROWSER_GATHER_USAGE_STATS=false \
    STREAMLIT_SERVER_PORT=8501 \
    STREAMLIT_SERVER_ADDRESS=0.0.0.0

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

RUN useradd --create-home --uid 10001 appuser
COPY --chown=appuser:appuser . .
USER appuser

EXPOSE 8501

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8501/healthz', timeout=3)"

CMD ["uvicorn", "api:api", "--host", "0.0.0.0", "--port", "8501", "--proxy-headers"]
```

Build context should include `app.py`, `app_pages/`, `api.py`,
`requirements.txt` and any backend modules. Put `.venv`, tests, `.git` and
secrets in `.dockerignore`; pass secrets as runtime environment variables or
mounted files, never baked into image layers.

Run on a VM with systemd/supervisord or a container runtime behind a TLS
reverse proxy. Streamlit needs WebSocket upgrade and unbuffered long-lived
responses; use the full Nginx/TLS configuration in
[`deployment.md`](deployment.md#4-reverse-proxy-nginx--tls) (it forwards
`Upgrade`/`Connection`, sets `proxy_buffering off`, `proxy_read_timeout 3600s`
and `proxy_http_version 1.1`).

Self-hosted guardrails:

- Do **not** set `STX_CLOUD_PROXY=1` on self-hosted deployments; Cloud error
  remapping only applies to `*.streamlit.app` hosts by default.
- Only pass `--proxy-headers` when requests always come through a trusted
  proxy; set `--forwarded-allow-ips` to that proxy's address in sensitive
  setups.
- Terminate TLS at the proxy and run uvicorn on a private interface. The tested
  and documented layout is the origin root `/`; if you serve under a subpath,
  verify `/healthz`, `/docs`, Streamlit assets, page deep links and WebSockets
  under that path.
- `stx` adds conservative headers (`X-Content-Type-Options: nosniff`,
  `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`) when missing and never
  overwrites headers you already set. Add HSTS/CSP at the proxy if appropriate.

## 8. Health checks, logs and scaling

| Endpoint | Owner | Use |
| --- | --- | --- |
| `GET /healthz` | `stx.App` | Container/platform liveness probe; JSON with `version`, `streamlit`, `uptime_seconds`; `Cache-Control: no-store` |
| `GET /_stcore/health` | Streamlit | Streamlit's own `ok` probe |
| `GET /api/health` | your FastAPI routes | Dependency-aware readiness probe (DB/cache/etc.) |

**Scaling limit (important):** Streamlit keeps `st.session_state` in memory per
server process and a browser session's WebSocket must stay on the process that
owns it. A single uvicorn process is the simplest and supported baseline. If
you run multiple uvicorn workers or replicas:

- configure sticky sessions at the load balancer (cookie- or source-IP-based
  affinity) and include WebSocket affinity;
- move anything shared across processes to external storage (PostgreSQL,
  Redis, etc.);
- remember `st.cache_data`/`st.cache_resource` are per process, and uploaded
  files/temp files are local to a container;
- health checks must not depend on a specific user session; monitor memory,
  WebSocket connections and request latency per process.

The repository's tests cover a single process; multi-worker scaling, high
availability, load testing and your auth/monitoring stack are deployment
engineering you own. Send application logs to stdout/stderr for your platform
collector; never log tokens, secrets or full query strings containing
`access_token`.

## 9. Go-live checklist

- [ ] `app.py` / `app_pages/` contain no ASGI wrapper; `api.py` makes no
      Streamlit calls at import time.
- [ ] Routes are registered before `api.mount("/", streamlit_app)`; multipage
      entrypoint is mounted once.
- [ ] `stx.setup(theme="system", storage_key="...")` is in `app.py`; no single
      static `[theme]` block pins native chrome.
- [ ] `requirements.txt` pins `streamlit>=1.60,<1.70` and
      `streamlit-stx[app]>=1.5.1`; `stx info` passes in the build.
- [ ] Real authentication/authorization is enforced at the internal proxy/SSO
      and on every `/api/*` route; `/docs` exposure matches policy.
- [ ] Secrets come from runtime env/mounted files; nothing committed or in the
      image.
- [ ] TLS terminates at the proxy; WebSocket upgrade and long timeouts are
      configured; uvicorn is not exposed directly.
- [ ] Liveness uses `/healthz`; readiness (if needed) uses `/api/health`;
      logs are collected centrally without secrets.
- [ ] One process baseline or sticky sessions + external state for replicas;
      restart/upgrade behavior and session loss are understood.
- [ ] `AppTest` covers every page (`at.switch_page(...)`, reruns), and browser
      tests cover login/gating, navigation deep links, theme switching and
      critical API actions. See [`testing.md`](testing.md).
- [ ] Your own load test, backup/restore and incident runbook are in place;
      repository benchmarks do not cover browser paint or multi-user load.

## 10. Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| Page URLs return FastAPI 404 or Streamlit HTML | Register FastAPI routes before `api.mount("/", streamlit_app)`; do not mount pages individually; use `app_pages/` and one `st.Page` per file with unique `url_path`. |
| `streamlit run api.py` renders the wrapper strangely | Use `uvicorn api:api` for production. `streamlit run` is for plain page scripts (`streamlit run app.py` for UI-only dev). |
| `missing ScriptRunContext` warnings in production logs | A `st.*` / `stx.*` call ran at import time in `api.py` or another ASGI module; move it into `app.py` / `app_pages/`. |
| `/api/*` or `/docs` missing | Install the extra: `pip install "streamlit-stx[app]>=1.5.1"`. |
| FastAPI startup/shutdown hooks do not run | Use `FastAPI(..., lifespan=streamlit_app.lifespan())`; a mounted child's lifespan is not run by Starlette. |
| `stx.App(callable)` raises `TypeError` | Callable entrypoints need Streamlit ≥ 1.69; pass `"app.py"` on 1.60–1.68. |
| Native chrome ignores explicit/System themes | Remove a single static `[theme]` block from `.streamlit/config.toml`; leave it unset or use dual `[theme.light]`/`[theme.dark]`. |
| Theme choice resets when changing pages or reloading | Ensure `stx.setup()` runs once in `app.py` without `force=True`, and that `storage_key` is stable; browser storage is per origin. |
| Safari < 18.4 shows a blank page | Serve through `stx.App` / `stx.standard_middleware()` (injects the polyfill), or pin `streamlit>=1.60,<1.68` for plain scripts. |
| New pod/replica loses session state or WebSockets drop | Streamlit state is process-local and WebSockets are session-bound; use sticky sessions and external state, or one process per user group. |

For Cloud-specific `/~/+/` URLs and Swagger location see
[`mounting-and-multipage.md#deploying-to-streamlit-community-cloud`](mounting-and-multipage.md#deploying-to-streamlit-community-cloud)
and [`community-cloud.md`](community-cloud.md).
