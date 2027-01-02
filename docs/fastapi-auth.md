# FastAPI authentication with Streamlit

`streamlit-stx` does **not** ship an authentication or user-management system.
It ships the plumbing that makes standard FastAPI security schemes work when
the API and the Streamlit UI share one origin — including behind Streamlit
Community Cloud's `/~/+/` proxy.

This guide covers the production pattern:

- the Streamlit UI is a normal Streamlit page (optionally protected with
  Streamlit's native OIDC `st.login()` / `st.user`);
- the FastAPI sub-app owns `/api/auth/*` and protects its routes with JWT
  bearer tokens (`OAuth2PasswordBearer` or `HTTPBearer`);
- both `api.mount("/", streamlit_app)` and `streamlit_app.mount("/", api)`
  work locally, self-hosted, and on Community Cloud.

For proxy/URL background see [community-cloud.md](community-cloud.md) and
[mounting-and-multipage.md](mounting-and-multipage.md). For a full production
setup of a multipage internal dashboard with FastAPI, see
[production-internal-dashboards.md](production-internal-dashboards.md). For
the framework boundary see
[capabilities-and-limitations.md](capabilities-and-limitations.md).

Auth is an API contract, not a Streamlit feature: the same OIDC/JWT bearer flow
can protect FastAPI for both the Streamlit MVP and a future standalone
TypeScript SPA, while Streamlit stays mounted as the `/admin` console. See the
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).

## 1. Minimal complete example

Install the API extra and a JWT library (PyJWT is only an example; any JWT
library or opaque session store works):

```bash
pip install "streamlit-stx[app]>=1.5.0" pyjwt
```

`api.py`:

```python
from __future__ import annotations

import os
import time
from typing import Annotated

import jwt
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel

SECRET = os.environ["JWT_SECRET"]       # required in production
ALGORITHM = "HS256"
TOKEN_TTL_SECONDS = 3600

api = FastAPI(title="Demo API")

# The tokenUrl is relative. CloudProxyMiddleware prefixes it with /~/+/ on
# Community Cloud and leaves it as /api/auth/token locally/self-hosted.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class User(BaseModel):
    username: str
    role: str


# Replace this dictionary with a real user store and a password hash (argon2,
# bcrypt, ...) in production.
USERS = {
    "admin": {"password": "admin-pass", "role": "admin"},
    "analyst": {"password": "analyst-pass", "role": "analyst"},
}


def create_token(username: str) -> str:
    now = int(time.time())
    payload = {"sub": username, "iat": now, "exp": now + TOKEN_TTL_SECONDS}
    return jwt.encode(payload, SECRET, algorithm=ALGORITHM)


async def current_user(token: Annotated[str, Depends(oauth2_scheme)]) -> User:
    try:
        payload = jwt.decode(token, SECRET, algorithms=[ALGORITHM])
        username = str(payload["sub"])
    except (jwt.PyJWTError, KeyError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from None
    record = USERS.get(username)
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unknown user",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return User(username=username, role=record["role"])


@api.post("/api/auth/token", response_model=Token)
async def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]) -> Token:
    record = USERS.get(form.username)
    if record is None or record["password"] != form.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return Token(access_token=create_token(form.username))


@api.get("/api/auth/me", response_model=User)
async def me(user: Annotated[User, Depends(current_user)]) -> User:
    return user


@api.get("/api/admin/users")
async def admin_users(user: Annotated[User, Depends(current_user)]) -> list[str]:
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin role required",
        )
    return sorted(USERS)
```

Keep `app.py` as an ordinary Streamlit script (`stx.*` components, optional
`st.login()`). Add an ASGI entrypoint next to it — **FastAPI parent**:

```python
# asgi_app.py — FastAPI owns /, Streamlit is mounted at / and /api/* is FastAPI
import stx
from api import api

streamlit_app = stx.App("app.py")
api.mount("/", streamlit_app)        # auto-attaches stx.CloudProxyMiddleware
app = api
```

Or **Streamlit parent**:

```python
# asgi_app.py — Streamlit owns /, FastAPI is mounted beside it
from pathlib import Path

import streamlit as st
import stx
from api import api

streamlit_app = st.App(
    Path(__file__).with_name("app.py"),
    routes=stx.standard_routes(),
    middleware=stx.standard_middleware(),
)
streamlit_app.mount("/", api)        # wraps api with stx.CloudProxyMiddleware
app = streamlit_app
```

> **Route prefix note:** `st.App.mount("/", api)` keeps Streamlit's reserved
> `/auth/*` namespace for native OIDC login. Keep your API auth routes under
> `/api/auth/*` (as in the example) rather than `/auth/*`.

Run locally:

```bash
export JWT_SECRET="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
uvicorn asgi_app:app --port 8501
# UI:      http://localhost:8501/
# Swagger: http://localhost:8501/docs
```

## 2. How `CloudProxyMiddleware` makes auth work on Community Cloud

On Community Cloud the public app lives behind `/~/+/`, and the edge proxy
rewrites or strips parts of requests before they reach your app:

| What the proxy does | Consequence | What stx does |
| --- | --- | --- |
| Serves the app under `/~/+/` and strips the prefix before forwarding | stock `/docs` fetches `/openapi.json` and posts OAuth2 tokens to origin-root URLs, which hit the Cloud shell | patches stock Swagger HTML so `openapi.json`, `servers`, OAuth2 `tokenUrl`/`authorizationUrl` and `oauth2RedirectUrl` include the `/~/+/` prefix |
| Strips `Authorization`, `Cookie`, and custom `X-*` headers (except `x-streamlit-*` / `x-forwarded-*`) | `HTTPBearer` / `OAuth2PasswordBearer` never see a header token | Swagger's request interceptor moves a bearer token into `?access_token=<token>` on Cloud; middleware injects `Authorization: Bearer <token>` back into the ASGI scope when the header is absent |
| Replaces statuses `401`, `403`, `422`, `429` (and several 5xx) with `500 Internal server error.` | clients and Swagger show opaque 500s instead of auth errors | on Cloud only, remaps those statuses to `400` JSON preserving `detail` and `original_status`; strips `WWW-Authenticate`; adds OAuth2 `error` / `error_description` for a `401` from a route ending in `/token` |
| Depends on `Host: *.streamlit.app` | local and self-hosted behavior should stay standard | remapping is enabled only for `*.streamlit.app` hosts (or `STX_CLOUD_PROXY=1`); local requests keep native `401`/`403`/`422`/`429` and headers |

The middleware is attached **automatically** by the symmetric mount calls in
1.2.0+:

- `streamlit_app.mount("/", api)` and `streamlit_app.mount("/api", api)` wrap
  the mounted API;
- `api.mount("/", streamlit_app)` (when given `st.App` / `stx.App`) attaches
  it to the FastAPI parent;
- for an unusual ASGI layout call `stx.configure_fastapi(api)` explicitly. It
  is idempotent.

`CloudProxyMiddleware` accepts these keywords when you attach it manually with
`api.add_middleware(stx.CloudProxyMiddleware, ...)`:
`cloud_proxy=True|False|None` (force on/off instead of host detection),
`token_query_param="access_token"` (query key; set `None` to disable the query
channel), and `rewrite_swagger_docs=True` (set `False` if you serve custom docs).

### Token flow on Community Cloud

1. Open `https://<app>.streamlit.app/~/+/docs`.
2. Use **Authorize**. For `OAuth2PasswordBearer` enter the credentials in the
   OAuth2 password flow; Swagger posts to
   `/~/+/api/auth/token` and stores the returned token.
3. Swagger adds `Authorization: Bearer <token>`; the shim in the patched docs
   moves it to `?access_token=<token>` because Cloud strips the header.
4. FastAPI's stock dependency runs unchanged: the middleware restores the
   header before routing, so `HTTPBearer` and `OAuth2PasswordBearer` both work.
5. `/api/auth/me` returns `200`; an expired or missing token returns `400` JSON
   with `detail`, `original_status: 401` (and no `WWW-Authenticate`) on Cloud,
   or a normal `401` locally.

> **Security note:** query-string tokens can appear in browser history, proxy
> logs and copied URLs. The query channel is a workaround for Community
> Cloud's header stripping, not a general recommendation. Self-hosted
> deployments should use normal `Authorization: Bearer` headers and TLS; keep
> access tokens short-lived and never put the JWT signing secret in client code
> or `st.secrets` exposed to the browser.

### `HTTPBearer` and `OAuth2PasswordBearer`

Both stock schemes work. `OAuth2PasswordBearer(tokenUrl="/api/auth/token")`
gives Swagger the Authorize form and password flow; `HTTPBearer()` gives a
simple bearer-token box. On Cloud the docs shim moves either scheme's token
into the query string for Swagger "Try it out" requests. The ASGI dependency
itself is unchanged.

### Checking with curl

Local or self-hosted (normal headers):

```bash
TOKEN=$(curl -s -X POST http://localhost:8501/api/auth/token \
  -d 'username=admin&password=admin-pass' | python -c 'import json,sys; print(json.load(sys.stdin)["access_token"])')
curl -s -H "Authorization: Bearer $TOKEN" http://localhost:8501/api/auth/me
# -> {"username":"admin","role":"admin"}
```

Community Cloud (query channel):

```bash
BASE=https://<app>.streamlit.app/~/+/
TOKEN=$(curl -s -X POST "$BASE/api/auth/token" \
  -d 'username=admin&password=admin-pass' | python -c 'import json,sys; print(json.load(sys.stdin)["access_token"])')
curl -s "$BASE/api/auth/me?access_token=$TOKEN"
# -> {"username":"admin","role":"admin"}
curl -s "$BASE/api/admin/users?access_token=$TOKEN"   # admin -> 200 JSON
# analyst token -> 400 JSON with detail "Admin role required", original_status 403
```

Expected Cloud status mapping (because of the proxy): `401 -> 400`,
`403 -> 400`, `422 -> 400`, `429 -> 400`; all keep their JSON `detail` and
include `original_status`. Locally those requests return the original status
codes.

## 3. Protecting the Streamlit page itself

FastAPI auth protects **API routes**, not Streamlit UI scripts. For the UI:

- Use Streamlit's native OIDC/SSO (`st.login()`, `st.user`, `st.logout()`) and
  gate the page on `st.user.is_logged_in`. Streamlit reserves `/auth/*` when a
  FastAPI app is mounted at `/`; keep API auth under `/api/auth/*`.
- Or put both the UI and API behind an authenticating reverse proxy / identity
  aware proxy (see [deployment.md](deployment.md)).
- Do not treat a Streamlit `st.session_state` flag as authentication, and do
  not rely on cookies for API auth behind Community Cloud: the proxy strips
  `Cookie` on the way in. If a browser UI needs to call the API on Cloud,
  obtain a short-lived JWT from your auth flow and use the `?access_token=`
  query channel (or call the API server-side from Python if the token can stay
  on the server).

## 4. Tests to copy

The repository's `tests/test_app.py` covers:

- local `Authorization: Bearer` stays native `401` and succeeds with a valid
  token;
- `?access_token=...` restores the header for stock `HTTPBearer`;
- `Host: demo.streamlit.app` remaps `401/403/422/429` to JSON `400` with
  `original_status` and no `WWW-Authenticate`;
- stock `/docs` receives the Cloud Swagger shim (prefix, OAuth2 token URL,
  request interceptor);
- both mount topologies auto-attach `CloudProxyMiddleware` idempotently;
- a Node-based assertion checks the rewritten Swagger JavaScript behavior.

Add your own route tests with FastAPI's `TestClient` (requires `httpx`) and
set `Host: your-app.streamlit.app` to exercise Cloud behavior locally.
