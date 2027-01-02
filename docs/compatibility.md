# Compatibility

## Version support

| Component | Supported | Verified locally in this repo | Notes |
| --- | --- | --- | --- |
| Python | ≥ 3.11 (3.11, 3.12, 3.13, 3.14) | 3.13.5 | `requires-python = ">=3.11"`. The 1.5.2 suite (263 tests) and E2E were executed on 3.13.5. Python 3.11.9 was last used for 0.1.x (the 1.1.2 release also ran the pytest suite on 3.11.9); Python 3.12/3.14 were not run and the repo has no CI workflow. |
| Streamlit | ≥ 1.60 (`dependencies = ["streamlit>=1.60"]`) | 1.69.0 (1.67.0 and 1.60.0 last verified on 1.1.2) | Components V2 (`st.components.v2.component`) and `st.App` are required. 1.69.0 (1.5.2): 263 passed + clean `mypy src/stx` + full E2E (26/26, all 47 frontend kinds, including painted border/shadow and overlay layout checks, native chrome forcing and System mode). Native chrome forcing relies on 1.69.0's `afterprint`/`prefers-color-scheme` listener and main-menu `data-testid` names; it was not verified on other Streamlit versions. On 1.1.2, 1.67.0 and 1.60.0 passed 228 tests with 3 skipped (the callable-entrypoint live tests, because upstream `st.App` only accepts callables from 1.69) and both `streamlit run examples/showcase_asgi.py` and `streamlit run examples/showcase_api.py` served all endpoints 200 with zero log errors; they were not re-run for 1.5.2. `stx.App` accepts a script path on 1.60+; callable `stx.App(page)` needs **1.69+**. |
| Node.js (frontend dev only) | 24.x used | 24.22.3 | Not needed to use the kit — prebuilt assets and TypeScript declarations ship in the wheel. |
| pnpm (frontend dev only) | 11.x used | 11.0.9 | Only for rebuilding `src/stx/frontend/dist/`. |
| Python typing | PEP 561 (`py.typed`) | mypy 2.5.0 on Python 3.13.5 | `mypy src/stx` is clean; `stx.types` exposes `HealthPayload`, `ThemeRecord`, `SetupState`, etc. Consumer fixtures in `tests/typing/` are checked by `tests/test_typing.py`. `mypy` is in the `dev` extra, not a runtime dependency. |
| TypeScript (optional) | TypeScript 5.x / `tsc` | frontend TypeScript pinned in `package.json` | `window-stx.d.ts` + `stx-client.ts` ship in the wheel and are copied with `stx typings`; `pnpm typecheck` checks positive/`@ts-expect-error` cases. No npm package is published. |
| Browser | Chromium (E2E) + Safari 17.x-class WebKit | Chromium (Playwright "Chrome for Testing" build 1228); Playwright WebKit 17.4 (1.45.3) last verified on 1.1.2 | Full 26-scenario E2E runs in Chromium (1.5.2: all 47 frontend kinds mounted, including painted border/shadow, overlay layout checks, styled loading-screen, extras-compatibility, explicit-theme native forcing and System-mode scenarios). WebKit 17.4 was last verified on 1.1.2 with a focused showcase smoke (44 kinds mounted, button commit, zero errors) on Streamlit 1.60.0, 1.67.0 and 1.69.0: plain `streamlit run` on 1.60.0 and 1.67.0 (1.69.0's plain shell fails without the polyfill), and both full-stack topologies (`api.mount("/", streamlit_app)`, and plain `st.App` + `stx.standard_middleware()` reverse with `streamlit_app.mount("/", api)`) with the polyfill on all three versions. Firefox and mobile browsers were not verified locally. |
| OS | OS Independent | macOS 12.7.6 (x86_64) | Linux and Windows endpoints were not run locally. |

There is **no CI/CD workflow** in this repository. Verification is manual on
macOS 12.7.6 (see `docs/development.md` for the commands); the "Verified
locally" column records what was actually executed while building 1.5.2:

- Python 3.13.5 + Streamlit 1.69.0: `ruff` clean, `mypy src/stx` clean,
  `pytest -q` (263 passed), frontend `pnpm typecheck`, `pnpm test` (240
  passed across 13 files), `pnpm build`, `node tests/e2e/run.mjs` (26/26
  scenarios, all 47 frontend kinds), `cookbook/verify_recipes.py`,
  `python -m build`, `twine check`, clean-venv installs from wheel, sdist and
  PyPI (including `stx typings`), and 26/26 E2E scenarios against the installed
  wheel (Python 3.12.13 / Streamlit 1.69.0).
- Python 3.13.5 + Streamlit 1.67.0 and 1.60.0: last run on 1.1.2 (`pytest -q`
  228 passed, 3 skipped — the three callable-entrypoint live tests, because
  upstream `st.App` lacks callables before 1.69; both `streamlit run` examples
  served all endpoints 200 with zero log errors). **Not re-run for 1.5.2.**
- Playwright WebKit 17.4 (1.45.3, with `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`):
  last run on 1.1.2 — showcase smoke rendered all 44 kinds and committed a
  button click with zero console/page errors for plain `streamlit run` on
  Streamlit 1.60.0 and 1.67.0, and for both full-stack topologies
  (`api.mount("/", streamlit_app)`; reverse `st.App` +
  `stx.standard_middleware()` with `streamlit_app.mount("/", api)`) on
  Streamlit 1.60.0, 1.67.0 and 1.69.0 (polyfill injected). **Not re-run for
  1.5.2.**
- Python 3.11/3.12/3.14, Linux and Windows were not run locally for 1.5.2.

## Runtime mode compatibility

| How you run it | Supported | Notes |
| --- | --- | --- |
| `streamlit run script.py` with `stx.*` components | Yes | The standard mode. Components V2 works, and the client runtime auto-mounts on the first `stx.*` call. |
| `streamlit run` script that embeds a plain `st.App("main.py", ...)` | Yes | Streamlit discovers top-level `st.App(...)` (verified on 1.69.0, 1.67.0 and 1.60.0). `stx.standard_routes([...])` adds `/healthz` and `stx.standard_middleware()` adds security headers + the Safari polyfill. `examples/showcase_asgi.py` attaches FastAPI with `streamlit_app.mount("/", api)` (Swagger at `/docs`) and runs via `streamlit run`, `python` or `uvicorn` with all routes 200 on 1.69.0, 1.67.0 and 1.60.0. |
| `python app.py` / `uvicorn module:app` / `fastapi dev` with `app = stx.App("main.py", ...)` (script path) | Yes | Verified live with uvicorn on Streamlit 1.60.0, 1.67.0 and 1.69.0 by Python tests. `app.run()` is inherited from `st.App`; automated suites serve under uvicorn. |
| `app = stx.App(page)` (zero-argument callable) + `uvicorn module:app` / FastAPI `app.mount("/", stx.App(page))` | Yes on Streamlit 1.69+ | Verified live in the E2E suite (1.69.0) and parameterized Python live tests. On Streamlit 1.60–1.68 callables raise a `TypeError` with guidance; pass a script path instead. See `examples/api_app.py` (callable form, so it needs 1.69+). A callable can also build a multipage `st.navigation(...)` itself (live-tested on 1.69.0). |
| FastAPI `api.mount("/", stx.App(Path("app.py")))` with `FastAPI(lifespan=streamlit_app.lifespan())` (script path) | Yes | Verified live on 1.60.0, 1.67.0 and 1.69.0 (`examples/showcase_api.py`, `examples/multipage/api.py`): API routes registered before the mount keep precedence; `/healthz`, the Streamlit shell and security headers come from `stx.App`. Browser-verified on 1.69.0 (Chromium E2E) and with WebKit 17.4 showcase smokes on 1.60.0, 1.67.0 and 1.69.0. |
| Plain `st.App(...)` + `streamlit_app.mount("/", api)` (Streamlit parent, symmetric call) | Yes | `stx` adds `.mount(path, app)` to plain `st.App` when imported (FastAPI-style; `"/"` attaches the API beside Streamlit, `"/api"` still mounts under a prefix). Verified live with tests and `streamlit run examples/showcase_asgi.py` on 1.60.0, 1.67.0 and 1.69.0: Streamlit keeps `/`, its internals and static assets; FastAPI serves its routes, `/docs`, `/openapi.json` and `/api/*` 404s; route validation rolls back bad mounts and mounts are rejected after the first request. Works without FastAPI (mount is skipped, `/api/*` falls through to Streamlit, `/healthz` still works). |
| Native multipage `st.navigation` + `st.Page` (`streamlit run app.py` or mounted via `stx.App("app.py")`) | Yes | Verified with `AppTest` page switching + reruns on 1.60.0, 1.67.0 and 1.69.0 (`examples/multipage/`), and in Chromium on 1.69.0 for navigation, theme persistence, shared session state and deep links. `st.Page(..., help=...)` needs a newer Streamlit than 1.60.0; the example omits it for 1.60+ compatibility. |
| `streamlit run app.py` where `app.py` defines `app = stx.App(...)` and no other recognised ASGI assignment | **No** | `streamlit run`'s AST discovery (tested on 1.60.0, 1.67.0 and 1.69.0) recognises top-level `st.App(...)`, `FastAPI(...)` and `Starlette(...)` assignments, but not `stx.App(...)`. The file is run as a plain Streamlit script and the app object is never served. Use `python app.py` or `uvicorn`. |
| `streamlit run examples/api_app.py` (module with `api = FastAPI(...)` and `app = stx.App(page)`) | Yes on Streamlit 1.69+ | Detection picks the FastAPI `api` assignment and serves it via uvicorn (`api_app:api`); the example uses callable `stx.App(page)`, so 1.69+ is required. On 1.60–1.68 use a script-path `stx.App` under uvicorn instead. |
| **Streamlit Community Cloud (Streamlit parent)** — ASGI main file with top-level `streamlit_app = st.App(...)` and `streamlit_app.mount("/", api)` (e.g. `examples/showcase_asgi.py`) | Via `streamlit run` ASGI discovery | Community Cloud runs only `streamlit run <main file>`; when Streamlit's AST discovery finds the ASGI assignment it serves it with uvicorn in-process on the single public port. Public URLs sit under the Cloud `/~/+/` prefix (the public `/` is the Cloud shell): Streamlit UI at `/~/+/`, FastAPI routes `/~/+/api/*`, Swagger UI at `/~/+/docs`, OpenAPI at `/~/+/openapi.json`, and `/~/+/healthz`. Since 1.2.0 both mount topologies attach `CloudProxyMiddleware` automatically, so stock FastAPI `/docs`, OAuth2 and `HTTPBearer` work at `/~/+/docs` without a custom docs route. Verified locally (root URLs + simulated `/~/+/` Cloud proxy tests) with `streamlit run examples/showcase_asgi.py` on 1.69.0, 1.67.0 and 1.60.0; Community Cloud does not officially document ASGI hosting, so verify on deploy. |
| **Streamlit Community Cloud (FastAPI parent)** — ASGI main file with top-level `api = FastAPI(...)` and `api.mount("/", streamlit_app)` (e.g. `examples/showcase_api.py`) | Via `streamlit run` ASGI discovery | Same in-process uvicorn serving with FastAPI owning `/` and `stx.App` mounted at `/`: same app routes as the Streamlit-parent topology (`/` UI, `/api/*`, `/docs`, `/openapi.json`, `/healthz`), exposed under `/~/+/` on Community Cloud (`/~/+/`, `/~/+/api/*`, `/~/+/docs`, `/~/+/openapi.json`, `/~/+/healthz`), with automatic prefix-aware Swagger/OAuth2 via `CloudProxyMiddleware` since 1.2.0. Verified locally (root URLs + simulated Cloud proxy tests) with `streamlit run examples/showcase_api.py` on 1.69.0, 1.67.0 and 1.60.0; Community Cloud does not officially document ASGI hosting, so verify on deploy. |
| **Streamlit Community Cloud (UI-only fallback)** — plain `streamlit run app.py` | Streamlit UI only | Community Cloud runs only the Streamlit script; no ASGI wrapper is executed. The UI is served under `/~/+/`. `stx.*` components, themes and auto-mount work. FastAPI routes, Swagger UI, `/healthz`, security headers and the browser-compat polyfill are **not available** there. For Safari before 18.4 pin `streamlit>=1.60,<1.68` in `requirements.txt`. Use self-hosted uvicorn (EC2/Docker/local) when you need FastAPI/Swagger. |
| `AppTest.from_file(...)` / `AppTest.from_string(...)` | Yes | Used for Python-level tests (payloads, state, examples). |
| Jupyter / bare Python with no Streamlit runtime | Imports yes, mounting no | `import stx` and validation work; every call returns its default without touching `st.session_state`, mounting a component or logging bare-mode warnings. Auto-mount is skipped. |

Multipage deep-link note: a hard load of a page URL such as `/analytics` makes
Streamlit 1.60.0 and 1.69.0 itself request relative `_stcore/health` and
`_stcore/host-config` probes under the page path, which 404 and log two benign
console errors. The page and its `stx` components still render, and the stored
theme is kept; client-side navigation and the root URL produce no such probes.
The E2E suite asserts only those two upstream probes are allowed after a hard
deep link.

### Streamlit Community Cloud

Streamlit Community Cloud runs **only** `streamlit run <main file>` (chosen in
the app settings). There is no separate `uvicorn` command, no second port and
no custom server configuration.

**Public prefix.** Community Cloud serves its own shell at the origin root `/`
and proxies the running app under **`/~/+/`** (the proxy strips `/~/+/` before
forwarding to the app). The public URLs are therefore `/~/+/` for Streamlit,
`/~/+/api/*` for FastAPI, `/~/+/docs` for Swagger UI, `/~/+/openapi.json` for
the OpenAPI document and `/~/+/healthz` for `stx` health JSON. A request to
`https://<app>.streamlit.app/docs` returns the Cloud shell, not Swagger UI;
app code cannot change that. See [`community-cloud.md`](community-cloud.md)
for the full URL map, automatic `/~/+/docs` support (1.2.0+) and the manual
prefix-aware Swagger UI recipe.

- **Full stack, Streamlit parent:** make the main file a top-level
  `streamlit_app = st.App(...)` module that calls `streamlit_app.mount("/", api)`
  (see `examples/showcase_asgi.py`) and install the `[app]` extra
  (`streamlit-stx[app]>=1.5.2`). `streamlit run` auto-detects `st.App` and
  serves it with uvicorn in-process: Streamlit keeps `/` and its internals,
  FastAPI serves `/api/*` and `/docs`, and `stx.standard_routes()` /
  `stx.standard_middleware()` supply `/healthz`, security headers and the
  browser-compat polyfill. Verified locally with `streamlit run
  examples/showcase_asgi.py` on 1.69.0, 1.67.0 and 1.60.0 (`/`, `/api/health`,
  `/api/items`, `/docs`, `/openapi.json`, `/healthz`, `/_stcore/health` all
  200). Since 1.2.0 both topologies attach `CloudProxyMiddleware`
  automatically, so stock FastAPI Swagger UI, OAuth2 and `HTTPBearer` work at
  `/~/+/docs` on Community Cloud (the manual prefix-aware recipe in
  [`community-cloud.md`](community-cloud.md) is only needed for custom docs
  HTML). Verified locally with simulated `/~/+/` proxy tests; the live Cloud
  deploy was not re-verified for 1.5.2.
- **Full stack, FastAPI parent:** make the main file a top-level
  `api = FastAPI(...)` module that calls `api.mount("/", streamlit_app)` (see
  `examples/showcase_api.py`) and install the `[app]` extra. `streamlit run`
  auto-detects FastAPI and serves it with uvicorn: `/`, `/api/*`, Swagger UI
  `/docs`, `/openapi.json` and `/healthz` match the Streamlit-parent topology;
  `stx.App` supplies `/healthz`, security headers and the polyfill. Verified
  locally with `streamlit run examples/showcase_api.py` on 1.69.0, 1.67.0 and
  1.60.0 (`/`, `/docs`, `/api/*`, `/healthz`, `/_stcore/health` all 200).
- **UI-only fallback:** a plain Streamlit script (`streamlit run app.py`) gets
  `stx.*` components, themes and auto-mount only (under `/~/+/`); FastAPI
  routes, Swagger UI, `/healthz`, stx headers and the polyfill do not exist
  there. Pin `streamlit>=1.60,<1.68` for Safari before 18.4 without a polyfill.
  Use EC2, Docker, a VPS or local `uvicorn`/`python api.py` / `asgi_app.py`
  when you need a documented, guaranteed FastAPI + Swagger deployment.

Community Cloud does not officially document ASGI hosting, so check on deploy.
Its fronting proxy can also rewrite response headers, so the `stx` security
headers added inside the app may differ in the public response.

### Streamlit ASGI discovery imports the script in bare mode

On Streamlit versions with `st.App` (verified on 1.60.0, 1.67.0 and 1.69.0),
`streamlit run app.py` parses the script for top-level `st.App(...)`,
`FastAPI(...)` or `Starlette(...)` assignments. When one is found, Streamlit
serves the module through uvicorn and imports it before any browser connects,
so **all top-level module code runs in bare mode** without a script run
context. Native `st.*` calls then log Streamlit's own `missing
ScriptRunContext` / `Session state does not function` warnings (stx calls now
return their defaults silently; see below).

Keep the Streamlit page script separate from the ASGI wrapper:

- `examples/showcase.py` is the plain Streamlit page; `examples/showcase_api.py`
  wraps it with `stx.App(...)` and mounts it on FastAPI (Swagger `/docs`).
- `examples/showcase_asgi.py` is the reverse wrapper: plain `st.App(...)` with
  `streamlit_app.mount("/", api)`, `stx.standard_routes()` and
  `stx.standard_middleware()` (Swagger `/docs`). It guards its page calls
  by checking for a script-run context, so `streamlit run` on Streamlit
  versions without discovery shows an error instead of running bare mode.
- `examples/multipage/app.py` is the plain multipage script;
  `examples/multipage/api.py` wraps and mounts it.
- Running `streamlit run app.py` on the page script starts the standard
  Streamlit server with no bare-mode import; API routes stay available through
  `uvicorn api:api` on the wrapper module.

## Streamlit behaviour the kit depends on

All of these are part of Streamlit's public Components V2 surface unless noted:

| Dependency | Where | If it changes in a future Streamlit |
| --- | --- | --- |
| `st.components.v2.component(name, html=..., css=..., js=..., isolate_styles=True)` returns a mount callable accepting `key`, `data`, `default`, `width`, `height` and `on_<name>_change` callbacks | `_renderer.py` | Core of the kit; a breaking change needs a `_renderer.py` update. |
| Component manifest discovery via `pyproject.toml` `[[tool.streamlit.component.components]]` and the distribution-name → module-name mapping (`streamlit-stx` → `streamlit_stx`) | `pyproject.toml`, `src/stx/pyproject.toml`, `src/streamlit_stx.py` | Asset resolution would fail with a clear `RuntimeError`; `stx info` reports missing assets. |
| Callback naming: state key `k` → `on_<k>_change`, trigger `e` → `on_<e>_change`; callbacks read the value from `st.session_state[mount_key]` | `_renderer.py` | Wrappers would stop receiving commits/triggers. |
| For a state key named `value` whose value is a dict, Components V2 does **not** invoke `on_value_change` | `filter_bar` uses `filters`, `data_grid` uses `page` | Documented quirk; the kit already avoids dict-valued `value` keys. |
| `get_script_run_ctx()` from `streamlit.runtime.scriptrunner_utils.script_run_context` (fallback `streamlit.runtime.scriptrunner`) and a fresh per-run `cursors` mapping on each rerun | `_renderer.py` auto-mount state token | Used defensively. If it moves or changes semantics, auto-mount stops happening (broad fallback: no auto-mount; `stx.setup()` still works). Nothing is patched. |
| `st.App` (Streamlit ≥ 1.60; callable entrypoints in ≥ 1.69) and its instance attributes `_user_routes`, `_validate_routes`, `_starlette_app` | `app.py` (`stx.App`, `.mount()`) | Without `st.App`, `stx.App` raises `RuntimeError` on construction; `stx.health_route()` and all components remain usable. On 1.60–1.68 only script-path entrypoints are accepted; if a future version changes `st.App`'s signature, the feature check falls back to the Streamlit version. `.mount()` appends to `_user_routes` and validates through `_validate_routes` (both read with `getattr`; a clear `RuntimeError` is raised if a future Streamlit renames them). |
| Session state (`st.session_state`) and `st.session_state` callbacks inside Components V2 callbacks | wrappers, runtime, `_renderer.py` | Core to state persistence and callbacks. |

The V2 callback result shape read by `mount()` is a flat dict of changed
state keys and triggers. State lives under private mount keys
`_stx_<kind>_<key>`, so collisions with user session-state keys are unlikely
but possible if you use the same prefix.

## `stx.App` limitations

- **`streamlit run` does not discover `stx.App`.** It detects plain scripts and
  top-level `st.App(...)`, `FastAPI(...)` and `Starlette(...)` assignments;
  serve `stx.App` with `python app.py` or `uvicorn`.
- **Community Cloud needs an ASGI main file for full features.** Community
  Cloud runs only `streamlit run <main file>`. An ASGI main file is discovered
  and served in-process (Streamlit parent `st.App` with `streamlit_app.mount("/", api)`,
  or FastAPI parent with `api.mount("/", streamlit_app)`), giving FastAPI,
  Swagger UI, `/healthz`, headers and the polyfill on the single port (verified
  locally on 1.69.0 and 1.67.0; not officially documented by Community Cloud).
  The public routes sit under the Cloud `/~/+/` prefix (`/~/+/docs`, etc.);
  since 1.2.0 `CloudProxyMiddleware` is attached automatically, so stock
  Swagger UI/OAuth2 work at `/~/+/docs` (see
  [`community-cloud.md`](community-cloud.md)). A plain Streamlit main file is
  UI-only; pin Streamlit `<1.68` there for Safari before 18.4. Use plain
  `st.App` + `stx.standard_routes()` / `stx.standard_middleware()` when you
  need `streamlit run` to discover the app while mounting FastAPI inside it.
- **Callable entrypoints need Streamlit 1.69+.** Upstream `st.App` accepted
  only a script path from 1.60 through 1.68; `stx.App(page)` raises a
  `TypeError` explaining this on those versions. Use `stx.App("main.py")`
  there (health, headers, routes and mounting are identical).
- **One app per process.** `st.App` keeps its script path in process-global
  Streamlit state, so multiple `stx.App` instances in one process are not
  supported; use one app per process.
- **Lifespan ownership stays with `st.App`.** Health requests on an ASGI
  server that never runs the lifespan (for example a bare `httpx.ASGITransport`
  test client without lifespan) follow `st.App`'s own auto-start behaviour;
  install uvicorn/Starlette normally in production so lifespan runs once.
- **Choose one lifespan owner.** With
  `FastAPI(lifespan=streamlit_app.lifespan())`, the `stx.App` instance is
  externally managed: run the FastAPI `api` object with uvicorn (or
  `uvicorn.run(api, ...)`), and do not also call `streamlit_app.run()` on that
  instance (it raises `RuntimeError`). A plain `api.mount("/", stx.App(...))`
  (or the symmetric `streamlit_app.mount("/", api)`) without `lifespan=`
  keeps `st.App`'s auto-start path.
- **No CORS, auth, rate limiting or CSP.** The kit only adds the three
  conservative headers listed in the README; bring your own middleware for
  anything else (pass `middleware=[...]`; yours runs after the security
  headers middleware).
- **Headers are lowercase on the wire.** `SecurityHeadersMiddleware` adds
  header names lowercased (HTTP headers are case-insensitive) and never
  replaces a header already present on a response, including one added by
  your routes.
- **Mounted FastAPI lifespan is not automatic.** Starlette `Mount("/api",
  app=api)` and the root mount (`streamlit_app.mount("/", api)`) inside
  `st.App` do not run the sub-app's lifespan; compose it in
  `st.App(..., lifespan=...)` if the mounted API owns startup/shutdown
  resources. `FastAPI(lifespan=streamlit_app.lifespan())` (FastAPI-parent
  topology) already handles Streamlit's lifespan.

## Frontend / browser compatibility

- Built for evergreen browsers with ES modules, CSS custom properties,
  `color-mix()` / `oklch()` (Tailwind 4 and DaisyUI 5 requirements) and
  modern React 19. Very old browsers are not supported.
- The kit itself uses features available since Safari 16 (`toSorted`,
  `toReversed`, `.at()`, `color-mix()`, `oklch()`, `:has()`, `@property`).
  Verified with Playwright WebKit 17.4 on the showcase; Chromium is covered by
  the full E2E suite.

### Older Safari (before 18.4) and Streamlit's Iterator Helpers

Streamlit 1.68 and 1.69 ship frontend code that calls ES2025 Iterator Helpers
(`.keys().toArray()`, then `.toSorted()`) without a fallback. Safari before
18.4 lacks those methods, so the Streamlit shell itself throws
`TypeError: e.keys().toArray is not a function` during startup. The failure is
in Streamlit's own `index-*.js` / `StreamlitMarkdown-*.js`, not in `stx`
components.

Two supported configurations work on those browsers:

| How you serve the app | Streamlit version | What makes it work |
| --- | --- | --- |
| `stx.App` (`python app.py`, `uvicorn api:api`, FastAPI mount) | 1.69.0 (1.68.0 too; verified on 1.60.0–1.69.0) | `stx.App` injects a feature-detected Iterator Helpers polyfill into the HTML shell by default (`browser_compat=True`). Browsers with native support are unaffected. Disable with `browser_compat=False` (e.g. strict CSP) or whitelist the hash of `stx._compat.compat_script_tag()`. Verified with WebKit 17.4 showcase smokes on 1.60.0, 1.67.0 and 1.69.0. |
| Plain `st.App` with `stx.standard_middleware()` (`streamlit run asgi_app.py`, `uvicorn asgi_app:app`, `streamlit_app.mount("/", api)`) | 1.69.0 (1.68.0 too; verified on 1.60.0–1.69.0) | The same `BrowserCompatMiddleware` is applied innermost to every HTML response, including FastAPI's Swagger page at `/docs` (and `/~/+/docs` on Community Cloud). Verified live on 1.60.0, 1.67.0 and 1.69.0 (endpoints 200 with zero log errors, plus WebKit 17.4 showcase smokes). Disable with `browser_compat=False` if a strict CSP forbids inline scripts. |
| Plain `streamlit run app.py` (no st.App / no stx middleware) | **1.67.0 or older** (verified on 1.60.0 and 1.67.0) | Streamlit 1.67's shell only uses `Array.prototype.toSorted` (Safari 16+). Streamlit's server serves its static HTML directly, so `stx` cannot inject anything into plain `streamlit run` pages; on 1.68/1.69 plain `streamlit run` fails on Safari before 18.4. On Community Cloud, selecting an ASGI main file (e.g. `streamlit run api.py` or `asgi_app.py`) gives the polyfill; the UI-only plain-script fallback needs `streamlit>=1.60,<1.68`. |

The polyfill is a pure ASGI middleware placed innermost in `stx.App`'s
middleware stack: it buffers only 200 `GET` `text/html` responses without
`Content-Encoding`, inserts one inline `<script data-stx-browser-compat>` right
after `<head>`, updates `content-length` and drops a stale `etag`. Other
responses, WebSockets, lifespans and streaming assets pass through untouched.
It fills missing `Iterator.prototype` helpers (`toArray`, `toSorted`, `map`,
`filter`, `take`, `drop`, `flatMap`, `forEach`, `reduce`, `some`, `every`,
`find`) and the `Iterator` global if undefined.

- Theme persistence uses `localStorage` (default) or `sessionStorage`
  (`persist=False`). In sandboxed iframes where storage throws, the errors are
  swallowed and theming still switches in memory for that page load, but the
  choice is not remembered.
- Cross-tab theme sync relies on the `storage` event; browsers that isolate
  storage per tab simply won't sync across tabs.
- Browser storage is per origin (scheme + host + port). All apps on the same
  origin share `stx-theme` unless they pass distinct `storage_key` values.
- Theme mode is `"system"` when selected via `stx.setup(theme="system")`, the
  picker's System row, `window.stx.setTheme("system")` or the toggle; it then
  follows OS `prefers-color-scheme` live for both `stx` components and native
  Streamlit chrome. Explicit themes force both to that theme's light/dark mode
  regardless of the OS. The first-visit default remains explicit `"light"`.
- Native chrome forcing (`lib/nativeTheme.ts`) wraps `window.matchMedia` and
  resets a pinned native Light/Dark selection through Streamlit's main-menu
  radio. It was verified on Streamlit 1.69.0 in Chromium; other Streamlit
  versions may need the reset selector updated. A static `.streamlit/config.toml`
  with a single `[theme]` block (`base = "light"` or `"dark"`) hides that radio
  and pins native chrome, so runtime sync cannot override it (use no `[theme]`
  config or dual `[theme.light]`/`[theme.dark]` blocks). A previously pinned
  native selection may paint briefly before the hidden reset corrects it.
- The E2E suite disables axe-core's `color-contrast` and `region` rules; see
  [capabilities-and-limitations.md](capabilities-and-limitations.md).

## TypeScript UI migration

`streamlit-stx` supports TypeScript custom components (Components V2), ambient
`window.stx` declarations and typed API clients. It does not ship a standalone
React component package or support patching/replacing Streamlit's frontend
shell. Moving a customer-facing UI from Streamlit to a standalone TypeScript
SPA while keeping FastAPI + PyO3 Rust is covered in the
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).

## Packaging compatibility

- Built with `setuptools>=77` and `wheel`; verified with `python -m build`
  (sdist + wheel) and `twine check`. Published to PyPI as `streamlit-stx`
  (0.1.0, 0.1.1, 0.1.2, 0.1.3, 1.0.0, 1.1.0, 1.1.1, 1.1.2, 1.1.3, 1.2.0,
  1.3.0, 1.4.0, 1.5.0, 1.5.1 and 1.5.2), uploaded manually with `twine`.
- `src/streamlit_stx.py` is installed as a top-level module shim, and
  `src/stx` is the package. The console script is `stx` (`stx.cli:main`);
  `python -m stx` works too.
- The wheel ships prebuilt assets, `stx/py.typed`, and the TypeScript
  declaration/helper files in `src/stx/frontend/dist/`; installing from an
  sdist **does not** rebuild them — the sdist includes those files as well, so
  an install from sdist works without Node.
- Installing with `--no-deps` requires Streamlit to be installed separately;
  otherwise pip resolves `streamlit>=1.60`.
- `stx.App` itself imports Starlette (installed with Streamlit). FastAPI is
  only needed for the FastAPI mounting examples (`pip install
  "streamlit-stx[app]>=1.5.2"`), though when FastAPI is installed `import stx`
  imports it eagerly to patch `FastAPI.mount` for automatic
  `CloudProxyMiddleware` wiring (see [`benchmarks.md`](benchmarks.md)).
