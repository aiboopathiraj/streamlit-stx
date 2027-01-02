# TypeScript support, typing and custom frontends

`streamlit-stx` supports TypeScript in two different places, and it helps to
keep them separate:

1. **TypeScript inside Streamlit** — building a custom component or extending
   this kit's React + TypeScript frontend. Streamlit Components V2 supports
   TypeScript/React, and the entire `streamlit-stx` UI is built that way.
2. **A standalone TypeScript frontend** — a separate SPA/PWA that calls your
   FastAPI routes. This is the right choice when the UI itself is the product
   (mobile-first, offline/PWA, full routing/SSR/SEO, pixel-perfect bespoke UX).

`streamlit-stx` does **not** replace Streamlit's Python server, and a custom
component running inside Streamlit still needs a live Streamlit server and
websocket. Offline/PWA use is the clearest hard boundary: use a standalone
frontend with the FastAPI backend for that. For a customer-facing commercial
SaaS product, the standalone TypeScript frontend + FastAPI path is the
supported shape (optionally with Streamlit + `stx` as an internal/admin
console); see
[`product-scale-fastapi.md`](product-scale-fastapi.md#can-i-build-a-customer-facing-saas-or-commercial-web-app).

## Which approach?

| Requirement | TypeScript custom component inside Streamlit | Custom TypeScript frontend + FastAPI |
| --- | --- | --- |
| One bespoke screen or widget in a Streamlit app | **Best fit** — `st.components.v2.component` or extend the kit | Overkill |
| Keep Python UI, state and fast iteration | **Best fit** | You own routing, state, auth UI and bundling |
| Entire app UI, SSR/SEO, native mobile feel | Constrained by Streamlit's shell and iframe protocol | **Best fit** |
| Offline / PWA / installable app | Not possible: Streamlit needs the Python server | **Best fit** |
| Fine-grained custom auth/cookie flows | Limited by Streamlit session and Community Cloud proxy | **Best fit** |
| Build ownership | You own the TS component build + `st.components.v2` protocol | You own the whole frontend stack |

Streamlit's own guidance is the same trade-off: batteries-included for data,
workflow and AI apps; a custom stack when the UI itself is the product. See
[product-scale-fastapi.md](product-scale-fastapi.md) for the full positioning
and [development.md](development.md#adding-a-component) for adding a kind to
the kit.

## Moving from Streamlit to a TypeScript SPA

The lowest-rewrite path keeps FastAPI + PyO3 Rust and the OpenAPI contract
unchanged while the customer-facing UI moves from Streamlit to a standalone
React/TypeScript app:

- Keep business logic, auth, persistence and SSE/WebSocket streaming in
  FastAPI/PyO3; `st.session_state` stays transient UI state only.
- Generate a typed client from `/openapi.json` (`openapi-typescript` or Orval)
  so the SPA consumes the same contract (`examples/typescript-client/`).
- Reuse the 66 theme palettes (`src/stx/themes.json` → CSS variables) as shared
  Tailwind/DaisyUI tokens, and extract/adapt React component internals from
  `src/stx/frontend/` into a shared UI package (MIT source; no npm component
  package is published yet).
- Build custom React/TS widgets in that shared package from day one so they can
  run inside Streamlit Components V2 now and move into the SPA later.
- Cut over route by route behind a reverse proxy, keeping Streamlit + `stx` as
  the internal/admin console and the FastAPI/PyO3 backend unchanged.

A Vite React SPA served by FastAPI/CDN is simpler for authenticated dashboards;
choose Next.js when you need SSR/SSG/SEO for public marketing pages. See
[`product-scale-fastapi.md`](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa)
for the monorepo layout, reuse table and hybrid fallback.

## Python typing (PEP 561)

`streamlit-stx` 1.5.2 ships `stx/py.typed` in the wheel and sdist, so mypy and
pyright consume the inline annotations automatically. The typed payloads live
in `stx.types` (not added to `stx.__all__`, so the top-level export count stays
77):

```python
from stx.types import (
    HealthPayload,
    SetupResult,
    SetupState,
    ThemeMode,
    ThemePreview,
    ThemeRecord,
    ThemeSource,
    ThemeSummary,
)

health: HealthPayload = stx.health_payload()
themes: list[ThemeSummary] = stx.list_themes(source="daisyui", mode="dark")
full: ThemeRecord = stx.get_theme("nord")
setup: SetupResult = stx.setup(theme="nord", persist=True)
state: SetupState = stx.setup_state()
```

The public helpers are annotated with these types where the payload is stable:

- `stx.health_payload() -> HealthPayload`
- `stx.get_theme(name) -> ThemeRecord`
- `stx.list_themes(...) -> list[ThemeSummary]`
- `stx.setup(...) -> SetupResult`
- `stx.setup_state() -> SetupState`
- `stx.theme_names(...) -> list[str]`

`pyproject.toml` configures mypy (`check_untyped_defs`, unused-ignore
warnings, no implicit optional) and the dev extra includes `mypy`. Consumer
type-check fixtures live in `tests/typing/` and run from `tests/test_typing.py`:

```bash
.venv/bin/python -m mypy src/stx
.venv/bin/python -m pytest -q tests/test_typing.py
```

## Browser runtime types (`window.stx`)

Every `streamlit-stx` page that mounts a component (auto-mounted runtime) or
calls `stx.setup()` installs a small browser helper:

| API | Meaning |
| --- | --- |
| `window.stx.version` | Mounted runtime version string, e.g. `"1.5.2"`. |
| `window.stx.getTheme()` | Currently stored preference (a theme name or `"system"`), or `null` when none is stored. |
| `window.stx.setTheme(name, { force? })` | Switch theme client-side (0 Streamlit reruns, no network request). Pass `"system"` to follow the OS light/dark appearance live; `force: true` also updates the stored Python setup default. |
| `stx:theme-change` DOM event | `CustomEvent<{ theme: string }>` fired on each theme change; `detail.theme` is the selected preference (theme name or `"system"`). |

Copy the ambient declarations and zero-dependency helper into any frontend or
custom component project:

```bash
stx typings --out src/types
# --force overwrites existing files; default output directory is ./stx-types
```

This writes two files:

- `window-stx.d.ts` — declares `StxGlobal`, `StxThemeChangeDetail`,
  `StxSetThemeOptions`, `Window.stx?: StxGlobal`, and adds
  `"stx:theme-change"` to `WindowEventMap`. Add the directory to your
  `tsconfig.json` `"include"` list.
- `stx-client.ts` — zero-dependency helpers:
  - `getStx(): StxGlobal` returns the mounted runtime or throws a clear error
    when it is not mounted yet.
  - `onStxThemeChange(handler): () => void` registers a typed listener and
    returns an unsubscribe function.

```ts
import { getStx, onStxThemeChange } from "./types/stx-client"

const stop = onStxThemeChange((detail) => {
  console.log("theme is now", detail.theme) // detail.theme is string ("nord" or "system")
})
getStx().setTheme("nord", { force: true })
getStx().setTheme("system") // follow the OS light/dark live
stop()
```

Both files ship in `src/stx/frontend/dist/` inside the wheel and sdist. The
files are copied from `src/stx/frontend/types/` at build time; `runtime.ts`
uses the same ambient types so the declarations and implementation cannot
drift. `src/stx/frontend/types/window-stx.typecheck.ts` holds positive and
`@ts-expect-error` negative checks, and `tests/test_typing.py` compiles a
sample project against the output of `stx typings`.

There is **no npm package** (`@streamlit-stx/client`) and no published package
of `.d.ts` files on npm yet; `stx typings` is the supported distribution path.
The wheel still ships prebuilt JS/CSS, so Python users never need Node.js.

## Typed API clients from FastAPI OpenAPI

When FastAPI owns the API, expose its schema and generate a TypeScript client:

```bash
# Local or self-hosted (FastAPI parent or Streamlit parent with api mounted)
npx openapi-typescript http://localhost:8501/openapi.json -o src/api.d.ts

# Streamlit Community Cloud serves the app under /~/+/
npx openapi-typescript https://<your-app>.streamlit.app/~/+/openapi.json -o src/api.d.ts
```

`stx` already makes `/docs`, `/openapi.json`, OAuth2 and "Try it out" work
under the Community Cloud `/~/+/` prefix via `CloudProxyMiddleware`; see
[fastapi-auth.md](fastapi-auth.md) and [community-cloud.md](community-cloud.md).
The generated `paths`/`components` types are standard `openapi-typescript`
output and need no `stx`-specific package.

`examples/typescript-client/` is a small compile-checked example:

- `health.ts` — typed `fetchHealth()` for `GET /healthz`, matching
  `stx.types.HealthPayload` (pass `"/~/+"` as `baseUrl` on Community Cloud).
- `theme.ts` — typed `window.stx` helpers via the copied `stx-client.ts`.
- `README.md` — the exact `stx typings` / `openapi-typescript` / `tsc`
  workflow.

## Verification status (1.5.2)

- `mypy src/stx` passes with `py.typed` and `stx.types`.
- `window-stx.d.ts`, `stx-client.ts` and `runtime.ts` document `"system"` as
  a valid preference alongside bundled theme names; `pnpm typecheck` includes
  positive and `@ts-expect-error` checks, and the Vitest suites cover System
  resolution and native chrome sync.
- Consumer fixtures in `tests/typing/` verify valid calls pass and invalid
  argument/keyword combinations fail.
- `pnpm typecheck` covers `window-stx.d.ts`, the `@ts-expect-error` fixture
  and the helper source; `pnpm test` covers the helper behavior in jsdom.
- `tests/test_typing.py` generates typings with `stx typings` and compiles a
  sample TypeScript project and `examples/typescript-client/` with the
  frontend TypeScript compiler.
- `py.typed`, `window-stx.d.ts` and `stx-client.ts` are checked inside the
  built wheel and sdist before release.
- Not covered: an npm registry package, browser type-checking inside a real
  custom component build, Deno/Bun-specific setups, and TypeScript versions
  other than the one pinned in `src/stx/frontend/package.json`. SaaS/commercial
  product features (auth policy, billing, multi-tenancy, load testing) are
  product engineering, not part of the kit — see
  [`product-scale-fastapi.md`](product-scale-fastapi.md#can-i-build-a-customer-facing-saas-or-commercial-web-app).
