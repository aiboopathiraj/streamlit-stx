# Compatibility

## Version support

| Component | Supported | Verified locally in this repo | Notes |
| --- | --- | --- | --- |
| Python | ≥ 3.11 (3.11, 3.12, 3.13, 3.14) | 3.13.5 and 3.11.9 | `requires-python = ">=3.11"`. 3.13.5 (full suite + E2E) and 3.11.9 (pytest suite) were executed locally. Python 3.12/3.14 were not run; the repo has no CI workflow. |
| Streamlit | ≥ 1.60 (`dependencies = ["streamlit>=1.60"]`) | 1.69.0 (Py 3.13.5) and 1.60.0 (Py 3.11.9) | Components V2 (`st.components.v2.component`) and `st.App` are required. `stx` components work on both versions. `stx.App` accepts a script path on 1.60+; callable entrypoints (`stx.App(page)`) need **1.69+** (upstream `st.App` only added callables in 1.69). |
| Node.js (frontend dev only) | 24.x used | 24.22.3 | Not needed to use the kit — prebuilt assets ship in the wheel. |
| pnpm (frontend dev only) | 11.x used | 11.0.9 | Only for rebuilding `src/stx/frontend/dist/`. |
| Browser | Modern Chromium | Chromium (Playwright "Chrome for Testing" build 1228, macOS) | Firefox, Safari, mobile browsers were not verified locally. |
| OS | OS Independent | macOS 12.7.6 (x86_64) | Linux and Windows endpoints were not run locally. |

There is **no CI/CD workflow** in this repository. Verification is manual on
macOS 12.7.6 (see `docs/development.md` for the commands); the "Verified
locally" column records what was actually executed while building 0.1.x:

- Python 3.13.5 + Streamlit 1.69.0: `ruff`, `pytest -q` (195 passed),
  frontend `pnpm typecheck`, `pnpm test` (192 passed), reproducible `pnpm build`,
  `node tests/e2e/run.mjs` (20/20 scenarios), `python -m build`, `twine check`,
  and clean-venv installs from wheel, sdist and PyPI.
- Python 3.11.9 + Streamlit 1.60.0: `pytest -q` (192 passed, 3 skipped — the
  three callable-entrypoint live tests, because upstream `st.App` lacks
  callables before 1.69; the script-path `stx.App`, FastAPI-mount and
  multipage example tests pass).
- Python 3.12/3.14, other Streamlit versions, Linux and Windows were not run
  locally.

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
| `AppTest.from_file(...)` / `AppTest.from_string(...)` | Yes | Used for Python-level tests (payloads, state, examples). |
| Jupyter / bare Python with no Streamlit runtime | Imports yes, mounting no | `import stx` and validation work; component mounts are no-ops outside a script run. Auto-mount is skipped in bare mode. |

Multipage deep-link note: a hard load of a page URL such as `/analytics` makes
Streamlit 1.60.0 and 1.69.0 itself request relative `_stcore/health` and
`_stcore/host-config` probes under the page path, which 404 and log two benign
console errors. The page and its `stx` components still render, and the stored
theme is kept; client-side navigation and the root URL produce no such probes.
The E2E suite asserts only those two upstream probes are allowed after a hard
deep link.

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
  (0.1.0, 0.1.1, 0.1.2 and 0.1.3), uploaded manually with `twine`.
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
