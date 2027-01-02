# Self-hosted deployment guide

This guide is for running a `streamlit-stx` app on your own server, VM, or
container platform (Docker, EC2, Fly.io, Render, Kubernetes, ...). Community
Cloud has its own `/~/+/` proxy quirks — see
[community-cloud.md](community-cloud.md).

`streamlit-stx` ships prebuilt frontend assets inside the wheel, so a
production install needs **only Python** (no Node.js, no frontend build step).

> **Internal dashboard / multipage app?** For a complete step-by-step runbook
> (project layout, shared multipage entrypoint, FastAPI parent, auth boundary,
> Docker/Nginx, scaling and go-live checklist), see
> [`production-internal-dashboards.md`](production-internal-dashboards.md).
> For why `stx` is recommended with every Streamlit app and how the "extras"
> packages relate, see [`recommended-stack.md`](recommended-stack.md).

## 1. Choose the topology

Both topologies expose the same URLs (`/`, `/healthz`, `/api/*`, `/docs`,
`/openapi.json`, `/_stcore/health`). Pick the one that matches which framework
owns the root:

| Topology | Entrypoint code | When to use |
| --- | --- | --- |
| **FastAPI parent** | `streamlit_app = stx.App("app.py"); api.mount("/", streamlit_app); app = api` | API-first services, multiple Streamlit pages/mounts, FastAPI middleware/lifespan needed |
| **Streamlit parent** | `streamlit_app = st.App("app.py", routes=stx.standard_routes(), middleware=stx.standard_middleware()); streamlit_app.mount("/", api); app = streamlit_app` | Simple one-page app with a small API; works with `streamlit run` ASGI discovery |

Keep `app.py` as a plain Streamlit page script (`st.set_page_config`,
`stx.*` calls, optional `st.navigation` multipage setup) and keep the ASGI
composition in a separate module such as `asgi_app.py` or `api.py`. This keeps
`streamlit run app.py` working for local UI-only development and avoids
`streamlit run` accidentally importing an ASGI object as a page script.

If the mounted FastAPI app has startup/shutdown hooks, pass
`lifespan=streamlit_app.lifespan()` when FastAPI is the parent. A mounted
child's own lifespan is not run by Starlette's `mount()`. See
[mounting-and-multipage.md](mounting-and-multipage.md) for the exact wiring.

Dependencies:

```txt
streamlit>=1.60,<1.70
streamlit-stx[app]>=1.5.1
```

Pin exact versions in production and rebuild on a schedule for security
updates. Python 3.11+ is required (3.13 is used in the repository's test
suite).

## 2. Run with uvicorn

```bash
export JWT_SECRET=...                     # your app's secrets
export STREAMLIT_SERVER_HEADLESS=true
export STREAMLIT_BROWSER_GATHER_USAGE_STATS=false
uvicorn api:api --host 0.0.0.0 --port 8501 --proxy-headers
```

`api:api` means the module `api.py` and its ASGI object `api`. Use your own
module/object names.

**Scaling note (important):** Streamlit keeps `st.session_state` in memory per
server process and a browser session's WebSocket must stay on the process that
owns it. Running multiple uvicorn workers or replicas requires sticky sessions
at the load balancer (for example cookie- or source-IP-based affinity) and
external storage (Redis/DB) for anything that must be shared across processes.
The repository's tests cover a single process; multi-worker scaling is a
deployment engineering task, not something `stx` hides.

For a single VM, run uvicorn under systemd/supervisord (or in a container) and
put a reverse proxy in front for TLS. Do not expose uvicorn directly to the
public internet for production.

## 3. Container example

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

Build context should contain your `app.py`, `api.py`/`asgi_app.py`, page
modules, and `requirements.txt`. Put `.venv`, caches, tests and `.streamlit`
secrets in `.dockerignore` unless intentionally baked in. Pass secrets as
runtime environment variables or mounted files, never as image layers.

## 4. Reverse proxy (Nginx + TLS)

Streamlit uses WebSockets and Server-Sent Events, so the proxy must forward
connection upgrades and avoid buffering long-lived responses:

```nginx
upstream stx_app {
    server 127.0.0.1:8501;
    keepalive 32;
}

server {
    listen 443 ssl http2;
    server_name app.example.com;

    ssl_certificate     /etc/leaf/fullchain.pem;
    ssl_certificate_key /etc/leaf/privkey.pem;

    client_max_body_size 25m;

    location / {
        proxy_pass http://stx_app;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
        proxy_buffering off;
        proxy_cache off;
    }
}
```

Notes:

- Self-hosted requests keep their normal `Authorization`, `Cookie` and
  `X-*` headers through your own proxy; `stx.CloudProxyMiddleware` only
  remaps errors when the Host is `*.streamlit.app` (or `STX_CLOUD_PROXY=1`).
  Do **not** set `STX_CLOUD_PROXY=1` on self-hosted deployments unless you are
  deliberately reproducing Cloud behavior.
- Terminate TLS at the proxy and run uvicorn on a private interface. Only pass
  `--proxy-headers` when requests always come through a trusted proxy, and set
  `--forwarded-allow-ips` to that proxy's address in sensitive setups.
- If you serve the app under a subpath, configure your proxy and Streamlit's
  proxy/base-path support consistently and verify `/healthz`, `/docs`, assets
  and WebSockets under that path. The tested and documented layout is the
  origin root `/`; Community Cloud's `/~/+/` is handled by the middleware.
- Add HSTS and any org-specific headers at the TLS proxy if appropriate. `stx`
  itself adds conservative security headers (`X-Content-Type-Options:
  nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`) and never
  overwrites headers you already set.

## 5. Health checks and observability

| Endpoint | Owner | Use |
| --- | --- | --- |
| `GET /healthz` | `stx.App` / `stx.standard_routes()` | JSON `{"status":"ok","service":"streamlit-stx","version":"…","streamlit":"…","uptime_seconds":…}`; `Cache-Control: no-store` |
| `GET /_stcore/health` | Streamlit | Plain `ok` health probe from Streamlit's server |
| `GET /api/health` | your FastAPI routes | Liveness/readiness tailored to dependencies (DB, cache) |

Use `/healthz` for the container/platform liveness probe and a dependency-aware
`/api/health` for readiness if your service needs one. Send application logs to
stdout/stderr for the platform log collector; avoid logging JWTs or query
strings containing `access_token`. Monitor process memory and WebSocket counts
for capacity planning.

## 6. Security checklist

- [ ] Secrets (`JWT_SECRET`, database URLs, API keys) come from the environment
      or a secrets manager; nothing is committed or baked into the image.
- [ ] TLS terminates at the proxy; HTTP redirects to HTTPS.
- [ ] API auth uses `Authorization: Bearer` on self-hosted deployments and
      enforces authorization (role checks, ownership checks) per route.
- [ ] Streamlit UI access is protected with native OIDC/SSO (`st.login()`),
      an identity-aware proxy, or network restrictions; remember FastAPI auth
      only guards API routes.
- [ ] `stx` security headers are present; add CSP/HSTS at the proxy if your
      app allows it.
- [ ] Keep `streamlit-stx` and Streamlit patched; subscribe to advisories for
      your dependencies.
- [ ] Rate-limit authentication endpoints at the proxy or in FastAPI.
- [ ] Do not set `STX_CLOUD_PROXY=1` on self-hosted servers.
- [ ] Back up external state (database, uploads); `st.session_state` is
      ephemeral and process-local.

## 7. Community Cloud vs self-hosted

| Concern | Community Cloud | Self-hosted |
| --- | --- | --- |
| Public prefix | `/~/+/` (cannot be changed) | `/` (or your proxy's path) |
| Auth headers | `Authorization`/`Cookie`/custom `X-*` stripped | passed through by your proxy |
| Error statuses | `401/403/422/429` become `500` unless remapped to `400` by `CloudProxyMiddleware` | native status codes |
| Processes/workers | managed single app; no worker control | you choose; sticky sessions needed for >1 worker |
| Scaling state | in-memory per session; no shared store | sticky sessions + external store (Redis/DB) for shared state |
| TLS | managed | you manage certs |
| Deployment trigger | `streamlit run` ASGI discovery | uvicorn/systemd/container |

If you need WebSocket control, custom domains, private networking, multiple
replicas or custom auth middleware, self-hosting is the recommended path.

## 8. Scaling out: keep the backend, move the UI when needed

Streamlit's per-session process/websocket model is the frontend scaling
boundary. For a customer-facing commercial UI at scale, serve a standalone
TypeScript SPA (Vite React, or Next.js when you need SSR/SSG/SEO) from a CDN or
FastAPI and keep the same FastAPI + PyO3 Rust backend; keep Streamlit + `stx`
as an authenticated `/admin` console. Patching Streamlit's frontend shell is
not supported. See the
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa)
for the monorepo layout, reuse table and incremental cutover.
