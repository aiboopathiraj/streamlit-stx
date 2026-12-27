# Compatibility

## Version support

| Component | Supported | Verified locally in this repo | Notes |
| --- | --- | --- | --- |
| Python | ≥ 3.11 (3.11, 3.12, 3.13, 3.14) | 3.13.5 | `requires-python = ">=3.11"`. The 1.0.0 suite (211 tests) and E2E were executed on 3.13.5. Python 3.11.9 was used for 0.1.x; Python 3.12/3.14 were not run and the repo has no CI workflow. |
| Streamlit | ≥ 1.60 (`dependencies = ["streamlit>=1.60"]`) | 1.69.0, 1.67.0 and 1.60.0 (Py 3.13.5) | Components V2 (`st.components.v2.component`) and `st.App` are required. 1.69.0: 211 passed + full E2E. 1.67.0 and 1.60.0: 208 passed, 3 skipped (the callable-entrypoint live tests, because upstream `st.App` only accepts callables from 1.69). `stx.App` accepts a script path on 1.60+; callable `stx.App(page)` needs **1.69+**. |
| Node.js (frontend dev only) | 24.x used | 24.22.3 | Not needed to use the kit — prebuilt assets ship in the wheel. |
| pnpm (frontend dev only) | 11.x used | 11.0.9 | Only for rebuilding `src/stx/frontend/dist/`. |
| Browser | Chromium (E2E) + Safari 17.x-class WebKit | Chromium (Playwright "Chrome for Testing" build 1228) and Playwright WebKit 17.4 (1.45.3) | Full 20-scenario E2E runs in Chromium. WebKit 17.4 was verified with a focused showcase smoke (44 kinds mounted, button commit, zero errors) on `stx.App`/Streamlit 1.69 (polyfill) and plain `streamlit run`/Streamlit 1.67. Firefox and mobile browsers were not verified locally. |
| OS | OS Independent | macOS 12.7.6 (x86_64) | Linux and Windows endpoints were not run locally. |

There is **no CI/CD workflow** in this repository. Verification is manual on
macOS 12.7.6 (see `docs/development.md` for the commands); the "Verified
locally" column records what was actually executed while building 1.0.0:

- Python 3.13.5 + Streamlit 1.69.0: `ruff`, `pytest -q` (211 passed),
  frontend `pnpm typecheck`, `pnpm test` (192 passed), reproducible `pnpm build`,
  `node tests/e2e/run.mjs` (20/20 scenarios), `python -m build`, `twine check`,
  and clean-venv installs from wheel, sdist and PyPI.
- Python 3.13.5 + Streamlit 1.67.0 and 1.60.0: `pytest -q` (208 passed,
  3 skipped — the three callable-entrypoint live tests, because upstream
  `st.App` lacks callables before 1.69).
- Playwright WebKit 17.4 (1.45.3, with `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`):
  showcase smoke rendered all 44 kinds and committed a button click with zero
  console/page errors for plain `streamlit run` on Streamlit 1.67.0 and for a
  FastAPI-mounted `stx.App` on Streamlit 1.69.0 (polyfill injected).
- Python 3.11/3.12/3.14, Linux and Windows were not run locally for 1.0.0.

## Runtime mode compatibility

| How you run it | Supported | Notes |
| --- | --- | --- |
| `streamlit run script.py` with `stx.*` components | Yes | The standard mode. Components V2 works, and the client runtime auto-mounts on the first `stx.*` call. |
| `streamlit run` script that embeds a plain `st.App("main.py", ...)` | Yes | Streamlit discovers top-level `st.App(...)`. `stx.health_route()` can be passed in `routes=[...]` to get the same health JSON. |
| `python app.py` / `uvicorn module:app` / `fastapi dev` with `app = stx.App("main.py", ...)` (script path) | Yes | Verified live with uvicorn on Streamlit 1.60.0 and 1.69.0 by Python tests. `app.run()` is inherited from `st.App`; automated suites serve under uvicorn. |
| `app = stx.App(page)` (zero-argument callable) + `uvicorn module:app` / FastAPI `app.mount("/", stx.App(page))` | Yes on Streamlit 1.69+ | Verified live in the E2E suite (1.69.0) and parameterized Python live tests. On Streamlit 1.60–1.68 callables raise a `TypeError` with guidance; pass a script path instead. See `examples/api_app.py` (callable form, so it needs 1.69+). A callable can also build a multipage `st.navigation(...)` itself (live-tested on 1.69.0). |
| FastAPI `api.mount("/", stx.App(Path("app.py")))` with `FastAPI(lifespan=streamlit_app.lifespan())` (script path) | Yes | Verified live on 1.60.0 and 1.69.0 (`examples/showcase_api.py`, `examples/multipage/api.py`): API routes registered before the mount keep precedence; `/healthz`, the Streamlit shell and security headers come from `stx.App`. Browser-verified on 1.69.0. |
| Native multipage `st.navigation` + `st.Page` (`streamlit run app.py` or mounted via `stx.App("app.py")`) | Yes | Verified with `AppTest` page switching + reruns on 1.60.0 and 1.69.0 (`examples/multipage/`), and in Chromium on 1.69.0 for navigation, theme persistence, shared session state and deep links. `st.Page(..., help=...)` needs a newer Streamlit than 1.60.0; the example omits it for 1.60+ compatibility. |
| `streamlit run app.py` where `app.py` defines `app = stx.App(...)` and no other recognised ASGI assignment | **No** | `streamlit run`'s AST discovery (tested on 1.60.0 and 1.69.0) recognises top-level `st.App(...)`, `FastAPI(...)` and `Starlette(...)` assignments, but not `stx.App(...)`. The file is run as a plain Streamlit script and the app object is never served. Use `python app.py` or `uvicorn`. |
| `streamlit run examples/api_app.py` (module with `api = FastAPI(...)` and `app = stx.App(page)`) | Yes on Streamlit 1.69+ | Detection picks the FastAPI `api` assignment and serves it via uvicorn (`api_app:api`); the example uses callable `stx.App(page)`, so 1.69+ is required. On 1.60–1.68 use a script-path `stx.App` under uvicorn instead. |
| **Streamlit Community Cloud (maximum)** — ASGI main file with top-level `api = FastAPI(...)` (e.g. a wrapper mounting `stx.App`) | Only via Streamlit 1.69+'s `streamlit run` ASGI discovery | Community Cloud runs only `streamlit run <main file>`. On 1.69+ that command detects a top-level `FastAPI(...)`/`st.App(...)` assignment, imports the module and serves it with uvicorn in-process on the single public port — so Streamlit UI, `/api/*`, Swagger UI (`/docs`), `/healthz`, `stx.App` headers and the browser-compat polyfill all work. Verified locally with `streamlit run examples/showcase_api.py` on 1.69.0; Community Cloud does not officially document ASGI hosting, so verify on deploy. |
| **Streamlit Community Cloud (UI-only fallback)** — plain `streamlit run app.py` | Streamlit UI only | Community Cloud runs only the Streamlit script; no ASGI wrapper is executed. `stx.*` components, themes and auto-mount work. FastAPI routes (`/api/*`), Swagger UI (`/docs`), `/healthz`, `stx.App` security headers and the browser-compat polyfill are **not available** there. For Safari before 18.4 pin `streamlit>=1.60,<1.68` in `requirements.txt`. Use self-hosted uvicorn (EC2/Docker/local) when you need FastAPI/Swagger/`stx.App`. |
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

- **Maximum setup (Streamlit 1.69+):** make the main file an ASGI module with
  a top-level `api = FastAPI(...)` assignment (for example a wrapper that
  mounts `stx.App`, like `examples/showcase_api.py`) and install the `[app]`
  extra. `streamlit run` auto-detects FastAPI and serves it with uvicorn
  in-process, so FastAPI routes, Swagger UI (`/docs`), `stx.App`'s `/healthz`,
  security headers, browser-compat polyfill and the Streamlit page all work on
  the single Community Cloud port. Verified locally with
  `streamlit run examples/showcase_api.py` on 1.69.0 (`/`, `/docs`,
  `/api/*`, `/healthz`, `/_stcore/health` all 200). Community Cloud does not
  officially document ASGI hosting; check on deploy.
- **UI-only fallback:** a plain Streamlit script (`streamlit run app.py`) gets
  `stx.*` components, themes and auto-mount only; FastAPI routes, `/docs`,
  `stx.App`'s `/healthz`, its headers and polyfill do not exist there. Pin
  `streamlit>=1.60,<1.68` for Safari before 18.4 without a polyfill. Use EC2,
  Docker, a VPS or local `uvicorn`/`python api.py` when you need a documented,
  guaranteed FastAPI + Swagger deployment.

### Streamlit 1.69 ASGI discovery imports the script in bare mode

On Streamlit 1.69+, `streamlit run app.py` parses the script for top-level
`st.App(...)`, `FastAPI(...)` or `Starlette(...)` assignments. When one is
found, Streamlit serves the module through uvicorn and imports it before any
browser connects, so **all top-level module code runs in bare mode** without a
script run context. Native `st.*` calls then log Streamlit's own
`missing ScriptRunContext` / `Session state does not function` warnings (stx
calls now return their defaults silently; see below).

Keep the Streamlit page script separate from the FastAPI wrapper:

- `examples/showcase.py` is the plain Streamlit page; `examples/showcase_api.py`
  wraps it with `stx.App(...)` and mounts it on FastAPI.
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
| `get_script_run_ctx()` from `streamlit.runtime.scriptrunner_utils.script_run_context` (fallback `streamlit.runtime.scriptrunner`) and a fresh per-run `cursors` mapping on each rerun | `_renderer.py` auto-mount state token | This is the one non-top-level Streamlit path used, defensively. If it moves or changes semantics, auto-mount stops happening (broad fallback: no auto-mount; `stx.setup()` still works). Nothing is patched. |
| `st.App` (Streamlit ≥ 1.60; callable entrypoints in ≥ 1.69) | `app.py` | Without it, `stx.App` raises `RuntimeError` on construction; `stx.health_route()` and all components remain usable. On 1.60–1.68 only script-path entrypoints are accepted; if a future version changes `st.App`'s signature, the feature check falls back to the Streamlit version. |
| Session state (`st.session_state`) and `st.session_state` callbacks inside Components V2 callbacks | wrappers, runtime, `_renderer.py` | Core to state persistence and callbacks. |

The V2 callback result shape read by `mount()` is a flat dict of changed
state keys and triggers. State lives under private mount keys
`_stx_<kind>_<key>`, so collisions with user session-state keys are unlikely
but possible if you use the same prefix.

## `stx.App` limitations

- **`streamlit run` does not discover `stx.App`.** It detects plain scripts and
  top-level `st.App(...)`, `FastAPI(...)` and `Starlette(...)` assignments;
  serve `stx.App` with `python app.py` or `uvicorn`.
- **No `stx.App` features on Streamlit Community Cloud.** Community Cloud runs
  only `streamlit run <entrypoint>` and does not execute ASGI wrappers, so
  `/healthz`, security headers, the browser-compat polyfill, FastAPI routes and
  Swagger UI (`/docs`) are unavailable there; self-host under uvicorn for those.
  Pin Streamlit `<1.68` on Community Cloud for Safari before 18.4.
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
  without `lifespan=` keeps `st.App`'s auto-start path.
- **No CORS, auth, rate limiting or CSP.** The kit only adds the three
  conservative headers listed in the README; bring your own middleware for
  anything else (pass `middleware=[...]`; yours runs after the security
  headers middleware).
- **Headers are lowercase on the wire.** `SecurityHeadersMiddleware` adds
  header names lowercased (HTTP headers are case-insensitive) and never
  replaces a header already present on a response, including one added by
  your routes.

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
| `stx.App` (`python app.py`, `uvicorn api:api`, FastAPI mount) | 1.69.0 (1.68.0 too) | `stx.App` injects a feature-detected Iterator Helpers polyfill into the HTML shell by default (`browser_compat=True`). Browsers with native support are unaffected. Disable with `browser_compat=False` (e.g. strict CSP) or whitelist the hash of `stx._compat.compat_script_tag()`. |
| `streamlit run app.py` | **1.67.0 or older** | Streamlit 1.67's shell only uses `Array.prototype.toSorted` (Safari 16+). Streamlit's server serves its static HTML directly, so `stx` cannot inject anything into plain `streamlit run` pages. On Community Cloud, selecting an ASGI main file with Streamlit 1.69+ (e.g. `streamlit run api.py`) gives the polyfill through `stx.App`; the UI-only plain-script fallback needs `streamlit>=1.60,<1.68`. |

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
- System `prefers-color-scheme` is not consulted; the default theme is
  `"light"` until a user picks a theme or the script calls
  `stx.setup(theme=...)`.
- The E2E suite disables axe-core's `color-contrast` and `region` rules; see
  [capabilities-and-limitations.md](capabilities-and-limitations.md).

## Packaging compatibility

- Built with `setuptools>=77` and `wheel`; verified with `python -m build`
  (sdist + wheel) and `twine check`. Published to PyPI as `streamlit-stx`
  (0.1.0, 0.1.1, 0.1.2, 0.1.3 and 1.0.0), uploaded manually with `twine`.
- `src/streamlit_stx.py` is installed as a top-level module shim, and
  `src/stx` is the package. The console script is `stx` (`stx.cli:main`);
  `python -m stx` works too.
- The wheel ships prebuilt assets; installing from an sdist **does not**
  rebuild them — the sdist includes `src/stx/frontend/dist/` as well, so an
  install from sdist works without Node.
- Installing with `--no-deps` requires Streamlit to be installed separately;
  otherwise pip resolves `streamlit>=1.60`.
- `stx.App` itself imports Starlette (installed with Streamlit). FastAPI is
  only needed for the FastAPI mounting example (`pip install "streamlit-stx[app]"`).
