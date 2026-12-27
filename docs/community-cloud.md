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

curl -s "$BASE/~/+/healthz"       # {"status":"ok","service":"streamlit-stx","version":"1.1.2",...}
curl -s "$BASE/~/+/api/health"    # {"status":"ok","rows":12}
curl -s "$BASE/~/+/openapi.json"  # OpenAPI document
curl -sI "$BASE/~/+/docs"         # 200 text/html: Swagger UI page

# Compare with the origin root (Community Cloud shell, not your app):
curl -s "$BASE/healthz"           # {"status":"ok"} — Cloud's own health endpoint
curl -sI "$BASE/docs"             # redirect to Cloud auth / Cloud shell, not Swagger UI
```

`curl` against a running local or self-hosted app uses the unprefixed paths
(`/docs`, `/openapi.json`, `/api/health`, `/healthz`).

## Why stock FastAPI `/docs` is not enough under `/~/+/`

FastAPI's default Swagger UI page bakes in root-relative URLs:

- it fetches `/openapi.json`, which on Community Cloud hits the Cloud shell;
- "Try it out" calls `/api/...` at the origin root, which also hits the Cloud
  shell;
- its OAuth2 redirect URL points at `/docs/oauth2-redirect`.

So `https://<app>.streamlit.app/~/+/docs` may render the Swagger UI heading,
but the operation list stays empty and requests fail. Locally at `/docs` the
same root-relative URLs work, which is why local tests pass without extra
work.

The OpenAPI endpoint itself is correct at `/~/+/openapi.json`; only the docs
page needs to compute the prefix in the browser.

## Prefix-aware Swagger UI recipe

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
      window.ui = SwaggerUIBundle({{
        spec: spec,
        dom_id: "#swagger-ui",
        layout: "BaseLayout",
        deepLinking: true,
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

`pip install streamlit-stx` installs the latest release from PyPI, which is
**1.1.2** as of this release. 1.1.2 contains the symmetric root mount
(`streamlit_app.mount("/", api)` beside `api.mount("/", streamlit_app)`).
1.1.1 is an older release published before `.mount()` existed, so exclude it
when pinning a range:

```bash
pip install "streamlit-stx[app]"                 # latest: 1.1.2 (adds FastAPI)
# or in requirements.txt:
streamlit-stx[app]>=1.1.2
```

## Community Cloud deployment checklist

1. `requirements.txt` includes `streamlit>=1.60,<1.70` and
   `streamlit-stx[app]>=1.1.2` (verified with Streamlit 1.60.0, 1.67.0 and
   1.69.0).
2. Set the Community Cloud **Main file** to an ASGI entrypoint wrapper
   (`app.py`, `asgi_app.py` or `api.py` in the demo). `streamlit run`'s ASGI
   discovery (Streamlit 1.60+) serves it in-process with uvicorn on the single
   Cloud port.
3. Make the FastAPI docs page prefix-aware (recipe above); stock `/docs` will
   not load its spec under `/~/+/`.
4. Open the `/~/+/...` URLs from the table above (Swagger UI at
   `https://<app>.streamlit.app/~/+/docs`).
5. See [`mounting-and-multipage.md`](mounting-and-multipage.md) for the
   step-by-step mounting tutorials, multipage entrypoint setup and
   troubleshooting table.

Community Cloud does not officially document ASGI hosting, so verify after
deploy. Its fronting proxy can also rewrite response headers; the
`stx` security headers are applied by the ASGI middleware inside the app, but
what the browser receives from Community Cloud can differ from a direct
`localhost` response.
