# TypeScript client example

A minimal typed browser client for a Streamlit + FastAPI app that uses
`streamlit-stx`.

```bash
# 1) Copy the ambient declarations and zero-dependency helpers.
stx typings --out types

# 2) Generate types for your own FastAPI routes (optional).
npx openapi-typescript http://localhost:8501/openapi.json -o types/api.d.ts

# 3) Type-check this folder with your own TypeScript install.
npx tsc --project tsconfig.json
```

- `health.ts` — typed `fetchHealth()` for `GET /healthz`, matching
  `stx.types.HealthPayload`. On Streamlit Community Cloud the app is served
  under `/~/+/`, so pass `"/~/+"` as `baseUrl` when fetching from outside the
  proxy prefix.
- `theme.ts` — typed access to `window.stx` (`getStx()`), the
  `stx:theme-change` event (`onStxThemeChange()`), and client-side
  `setTheme()`.

The runtime only exists after an `stx.*` component or `stx.setup()` has
mounted in the page, so `getStx()` throws a clear error until then. A custom
TypeScript component inside Streamlit still needs the live Streamlit server;
for an offline or full-screen SPA, keep the FastAPI backend and build the
frontend separately. See `docs/typescript.md`.
