# Streamlit Community Cloud: URLs, Swagger UI and the `/~/+/` prefix

> **Short answer — where do I open Swagger UI on Streamlit Community Cloud?**
>
> Open **`https://<app>.streamlit.app/~/+/docs`**, not
> `https://<app>.streamlit.app/docs`. For the live prototype deployment:
>
> - **Swagger UI:** <https://prototype-app-dm3eviv6s8mwtoq8zuwk8a.streamlit.app/~/+/docs>
> - **OpenAPI JSON:** <https://prototype-app-dm3eviv6s8mwtoq8zuwk8a.streamlit.app/~/+/openapi.json>
> - **FastAPI health:** <https://prototype-app-dm3eviv6s8mwtoq8zuwk8a.streamlit.app/~/+/api/health>
> - **App health:** <https://prototype-app-dm3eviv6s8mwtoq8zuwk8a.streamlit.app/~/+/healthz>
>
> Root `/docs` returns Community Cloud's shell instead of your app; that is
> expected and cannot be fixed in app code (explained below). Locally,
> self-hosted on EC2/Docker, Swagger UI is still at `http://localhost:8501/docs`.

Streamlit Community Cloud does not serve your app at the public origin root
(`https://<app>.streamlit.app/`). The public `/` is **Community Cloud's own
shell**, and the running app is proxied under the **`/~/+/`** iframe prefix.
The proxy strips `/~/+/` before forwarding the request to your app, so the app
itself still sees `/`, `/api/health`, `/docs`, `/openapi.json` and `/healthz`.

That prefix belongs to Community Cloud, not your app. No Streamlit, `stx`,
FastAPI or ASGI code can make a root path such as `/docs` reach the app on
Community Cloud. For step-by-step mounting tutorials (both topologies and
multipage apps), see
[`mounting-and-multipage.md`](mounting-and-multipage.md).

## URL mapping

| What | Local / EC2 / Docker (no prefix) | Streamlit Community Cloud |
| --- | --- | --- |
| Showcase / Streamlit UI | `/` | `/~/+/` |
| Multipage page (e.g. `url_path="analytics"`) | `/analytics` | `/~/+/analytics` |
| FastAPI health / items | `/api/health`, `/api/items` | `/~/+/api/health`, `/~/+/api/items` |
| **Swagger UI** | **`/docs`** | **`/~/+/docs`** |
| OpenAPI document | `/openapi.json` | `/~/+/openapi.json` |
| ReDoc | `/redoc` | `/~/+/redoc` |
| `stx` health JSON | `/healthz` | `/~/+/healthz` |
| Streamlit internals | `/_stcore/health` | `/~/+/_stcore/health` |

Bookmark the `/~/+/...` URLs on Community Cloud. Adding a redirect inside the
app cannot help for `/docs`, because that request never reaches the app.
Every app path uses the same prefix, including native multipage page paths
(`/~/+/analytics` above); an unprefixed `/analytics` returns the Cloud shell.

### Check it from the command line

Against the live demo:

```bash
BASE=https://prototype-app-dm3eviv6s8mwtoq8zuwk8a.streamlit.app

curl -s "$BASE/~/+/healthz"       # {"status":"ok","service":"streamlit-stx","version":"<deployed>",...}
curl -s "$BASE/~/+/api/health"    # {"status":"ok","rows":12}
curl -s "$BASE/~/+/openapi.json"  # OpenAPI document
curl -sI "$BASE/~/+/docs"         # 200 text/html: Swagger UI page

# Compare with the origin root (Community Cloud shell, not your app):
curl -s "$BASE/healthz"           # {"status":"ok"} — Cloud's own health endpoint
curl -sI "$BASE/docs"             # redirect to Cloud auth / Cloud shell, not Swagger UI
```

`curl` against a running local or self-hosted app uses the unprefixed paths
(`/docs`, `/openapi.json`, `/api/health`, `/healthz`).

## Why stock FastAPI `/docs` and `Authorization` fail under `/~/+/`

FastAPI's default Swagger UI and standard header authentication fail under Community Cloud's proxy for four reasons:

1. **Root-relative URLs**: stock `/docs` fetches `/openapi.json`, calls `/api/...` at the origin root, and posts OAuth2 credentials to `tokenUrl` without `/~/+/`, hitting the Cloud shell instead of your app.
2. **Proxy strips auth headers & cookies**: Community Cloud's `/~/+/` edge proxy strips `Authorization` (`Bearer` and `Basic`), `Cookie`, and custom `X-*` headers (such as `X-Auth-Token`, `X-Api-Key`) before requests reach FastAPI.
3. **Proxy blocks non-allowlisted 4xx status codes**: Community Cloud forwards `200`, `201`, `204`, `400`, `404`, `405`, and `409`, but replaces `401`, `403`, `422`, and `429` responses with plain-text `HTTP 500 Internal server error.`.
4. **Reserved `/auth` route prefix on `st.App.mount("/", api)`**: Streamlit reserves `/auth/*` for built-in OIDC login, so mounted FastAPI auth endpoints should live under `/api/auth/*` (or use `api.mount("/", streamlit_app)`).

## Automatic framework support (`CloudProxyMiddleware` & zero-config `.mount()`)

As of **1.2.0**, both mounting topologies automatically attach `stx.CloudProxyMiddleware`:

* **Streamlit parent (`streamlit_app.mount("/", api)`)**: wraps `api` automatically.
* **FastAPI parent (`api.mount("/", streamlit_app)`)**: calling `api.mount(...)` with an `st.App` / `stx.App` automatically attaches `stx.CloudProxyMiddleware` (and `stx.configure_fastapi(api)` remains available for explicit or non-FastAPI Starlette setups).

`CloudProxyMiddleware`:

* patches stock FastAPI `/docs` HTML (or custom `docs_url`) so `openapi.json`, `servers`, OAuth2 `tokenUrl`/`authorizationUrl`, and `oauth2RedirectUrl` include `/~/+/`, and moves Swagger UI's `Bearer` / `X-Auth-Token` headers onto `?access_token=` only when served from `*.streamlit.app` or `/~/+/`;
* copies `?access_token=<token>` into `Authorization: Bearer <token>` in the ASGI scope so unmodified `HTTPBearer` and `OAuth2PasswordBearer` dependencies work on Community Cloud while local/self-hosted clients still pass `Authorization: Bearer`;
* remaps `401`, `403`, `422`, and `429` to `400` JSON (`{"detail": ..., "original_status": ...}`) when `Host` is `*.streamlit.app` (or `STX_CLOUD_PROXY=1`), preserving native HTTP codes locally.

> **Security note:** Query-string tokens are a workaround for Community Cloud's header stripping and can appear in browser history. Keep standard `Authorization: Bearer` headers on local/self-hosted deployments.

## Manual prefix-aware Swagger UI recipe (optional)

Serve a custom `/docs` page that derives the prefix from
`window.location.pathname`, fetches `<prefix>/openapi.json`, and sets the
OpenAPI `servers` URL to `<prefix>` before initializing Swagger UI:

```python
"""Prefix-aware Swagger UI and ReDoc for FastAPI under Community Cloud."""
from __future__ import annotations

import html
from typing import Any

from fastapi import FastAPI
from fastapi.openapi.docs import get_redoc_html
from fastapi.responses import HTMLResponse

_DOCS_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} - Swagger UI</title>
<link type="text/css" rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
<div id="swagger-ui"></div>
<script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>
(function () {{
  // "/docs" -> "/", "/~/+/docs" (Community Cloud) -> "/~/+/".
  var base = window.location.pathname.replace(/\\/docs\\/?$/, "/");
  var specUrl = base + "openapi.json";
  var serverUrl = base === "/" ? "/" : base.replace(/\\/$/, "");

  fetch(specUrl, {{ credentials: "same-origin" }})
    .then(function (response) {{
      if (!response.ok) throw new Error("HTTP " + response.status + " fetching " + specUrl);
      return response.json();
    }})
    .then(function (spec) {{
      spec.servers = [{{ url: serverUrl }}];
      if (spec.components && spec.components.securitySchemes) {{
        Object.keys(spec.components.securitySchemes).forEach(function (name) {{
          var flows = spec.components.securitySchemes[name] && spec.components.securitySchemes[name].flows;
          if (!flows) return;
          Object.keys(flows).forEach(function (flowName) {{
            var flow = flows[flowName];
            ["tokenUrl", "authorizationUrl", "refreshUrl"].forEach(function (field) {{
              if (flow && typeof flow[field] === "string" && flow[field] && !/^https?:\\/\\//i.test(flow[field])) {{
                flow[field] = base + flow[field].replace(/^\\/+/, "");
              }}
            }});
          }});
        }});
      }}
      window.ui = SwaggerUIBundle({{
        spec: spec,
        dom_id: "#swagger-ui",
        layout: "BaseLayout",
        deepLinking: true,
        oauth2RedirectUrl: window.location.origin + base + "docs/oauth2-redirect",
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset]
      }});
    }})
    .catch(function (error) {{
      var pre = document.createElement("pre");
      pre.style.cssText = "color:#b91c1c;white-space:pre-wrap;padding:1rem";
      pre.textContent = "Failed to load " + specUrl + ": " + error;
      document.getElementById("swagger-ui").replaceChildren(pre);
    }});
}})();
</script>
</body>
</html>
"""


def create_api(title: str, **kwargs: Any) -> FastAPI:
    """FastAPI app with `/docs` and `/redoc` that work at `/` and `/~/+/`."""
    api = FastAPI(title=title, docs_url=None, redoc_url=None, **kwargs)
    safe_title = html.escape(title, quote=True)

    @api.get("/docs", include_in_schema=False)
    async def swagger_ui() -> HTMLResponse:
        return HTMLResponse(_DOCS_TEMPLATE.format(title=safe_title))

    @api.get("/redoc", include_in_schema=False)
    async def redoc() -> HTMLResponse:
        return get_redoc_html(openapi_url="openapi.json", title=f"{title} - ReDoc")

    return api
```

The complete version used by the demo — including a clear fetch-error message
and favicon — is
[`api_docs.py`](https://github.com/aiboopathiraj/prototype-streamlit/blob/main/api_docs.py).
Use it to build the FastAPI app, then attach it with the same `.mount()` calls.
When Streamlit is the parent (`streamlit_app = st.App(...)`), do **not** pass
`streamlit_app.lifespan()` to FastAPI — mounted child lifespans are not run:

```python
from api_docs import create_api

api = create_api("My API")
streamlit_app.mount("/", api)
```

When FastAPI is the parent, let it own the Streamlit lifecycle:

```python
import stx
from api_docs import create_api

streamlit_app = stx.App("app.py")
api = create_api("My API", lifespan=streamlit_app.lifespan())
api.mount("/", streamlit_app)
```

At `/docs` the computed base is `/`; at `/~/+/docs` it is `/~/+/`. The same
docs route therefore works locally, self-hosted and on Community Cloud, and
"Try it out" sends requests to `/~/+/api/...` on Community Cloud.

## Installing the right package version

`pip install streamlit-stx` installs the latest release from PyPI (**1.5.2**),
which fixes card-like borders/shadows inside Streamlit's shadow-DOM host and
the blank page when opening `select` or other modal overlays, on top of
1.5.1's `border=True|False` customization and component/keyboard audit fixes,
1.5.0's live System theme mode and native Streamlit chrome sync, 1.4.0's
PEP 561 typing (`py.typed`, `stx.types`), ambient TypeScript declarations for
`window.stx`, the `stx typings` command, TypeScript/custom-frontend guide,
and 1.3.0's `stx.stepper`, full `extra-streamlit-components` parity, styled
loading screen, `stx info` install-name guard and guides.
Pin `>=1.2.0` when you only need automatic Cloud `/~/+/docs` handling (or
`>=1.1.2` for `.mount()` alone); `>=1.3.0` adds the extras parity, `>=1.4.0`
adds typing/TypeScript, `>=1.5.0` adds System/native-theme sync, `>=1.5.1`
adds card-like `border=` customization, and `>=1.5.2` fixes shadow-DOM
borders/shadows and overlay scroll-lock layout collapse:

```bash
pip install "streamlit-stx[app]"                 # latest: 1.5.2 (adds FastAPI)
# or in requirements.txt:
streamlit-stx[app]>=1.5.2
```

## Community Cloud deployment checklist

1. `requirements.txt` includes `streamlit>=1.60,<1.70` and
   `streamlit-stx[app]>=1.5.2` (Streamlit 1.60.0/1.67.0 were verified with
   release 1.1.2; 1.5.2 was verified on Streamlit 1.69.0 plus simulated
   `/~/+/` proxy tests). Note that live native-theme forcing was verified on
   Streamlit 1.69.0, and a static `[theme]` config pins native chrome (see
   [`theming.md`](theming.md#system-mode-and-native-streamlit-chrome)).
2. Set the Community Cloud **Main file** to an ASGI entrypoint wrapper
   (`app.py`, `asgi_app.py` or `api.py` in the demo). `streamlit run`'s ASGI
   discovery (Streamlit 1.60+) serves it in-process with uvicorn on the single
   Cloud port.
3. Both `streamlit_app.mount("/", api)` and `api.mount("/", streamlit_app)`
   automatically apply `CloudProxyMiddleware`, so stock `/docs` works under
   `/~/+/docs` out of the box (use the manual recipe above only if customizing HTML).
4. Open the `/~/+/...` URLs from the table above (Swagger UI at
   `https://<app>.streamlit.app/~/+/docs`).
5. See [`mounting-and-multipage.md`](mounting-and-multipage.md) for the
   step-by-step mounting tutorials, multipage entrypoint setup and
   troubleshooting table, [`fastapi-auth.md`](fastapi-auth.md) for JWT/OAuth2/
   `HTTPBearer` auth and the `?access_token=` channel, and
   [`deployment.md`](deployment.md) for self-hosted uvicorn/Docker/Nginx/TLS.

Community Cloud does not officially document ASGI hosting, so verify after
deploy. Its fronting proxy can also rewrite response headers; the
`stx` security headers are applied by the ASGI middleware inside the app, but
what the browser receives from Community Cloud can differ from a direct
`localhost` response.

Community Cloud hosts Streamlit apps. If a customer-facing UI outgrows
Streamlit's session model, deploy the standalone TypeScript SPA/PWA and the
FastAPI + PyO3 backend on your own hosting, keeping Streamlit + `stx` as an
authenticated `/admin` console; see the
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).
Patching Streamlit's frontend is not supported.
