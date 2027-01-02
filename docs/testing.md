# Testing a streamlit-stx app

Streamlit apps have three test layers, and `stx` is designed so each layer can
stay small:

1. **Python logic + `AppTest`** — fast, deterministic script-run tests. They
   catch exceptions, bad state, payload shape and validation errors.
2. **Frontend unit tests (Vitest)** — only relevant if you change the kit's
   React components (the repository's `src/stx/frontend`).
3. **Real-browser E2E (Playwright)** — required whenever you need to prove
   client-side behavior: zero-rerun interactions, theme switching, focus and
   accessibility, DataGrid sorting/filtering, drag/drop, etc.

`AppTest` does **not** execute the browser JavaScript inside Components V2
components. A page can pass `AppTest` while its React component is untested;
use browser E2E for interactions and visual checks.

## 1. Python `AppTest`

The repository's `tests/conftest.py` provides helpers for reading raw
Components V2 payloads (`bidi_elements`, `bidi_payloads`). A simple app-level
test needs none of those internals:

```python
from streamlit.testing.v1 import AppTest


def test_dashboard_renders_twice_without_exceptions() -> None:
    at = AppTest.from_file("app.py", default_timeout=30)
    at.run()
    assert not at.exception
    at.run()  # second run catches lazily seeded session_state bugs
    assert not at.exception
```

For pure functions or callbacks, extract them from the page script and unit
test them directly:

```python
# logic.py
def filter_rows(rows: list[dict], query: str) -> list[dict]:
    needle = query.strip().lower()
    if not needle:
        return rows
    return [row for row in rows if needle in row["name"].lower()]
```

```python
# tests/test_logic.py
from logic import filter_rows


def test_filter_rows_narrows_by_name() -> None:
    rows = [{"name": "Ada"}, {"name": "Grace"}]
    assert filter_rows(rows, "ad") == [{"name": "Ada"}]
    assert filter_rows(rows, "  ") == rows
```

### Inspecting stx state in `AppTest`

Every stateful `stx` wrapper stores its value in
`st.session_state["_stx_<kind>_<key>"]` as a flat dict and returns the value
from the wrapper. Add a temporary `st.write(...)` line in the test script and
read it with `at.markdown`:

```python
from streamlit.testing.v1 import AppTest


def test_step_and_tabs_initial_values() -> None:
    at = AppTest.from_string(
        """
        import streamlit as st
        import stx

        st.write("STEP=" + stx.stepper(["Account", "Plan"], value="Plan", key="s"))
        st.write("TAB=" + stx.tabs(["Overview", "Details"], key="t"))
        """,
        default_timeout=30,
    )
    at.run()
    assert not at.exception
    text = [m.value for m in at.markdown]
    assert "STEP=Plan" in text
    assert "TAB=Overview" in text
    assert at.session_state["_stx_stepper_s"] == {"value": "Plan"}
```

To simulate a value committed by a component in Python tests, set the state
before the run or mutate the widget's state via the wrapper's key. You cannot
click a `stx` button through `AppTest` (the click happens in JavaScript); test
the callback as a plain function and cover the click in Playwright.

### Validating component payloads (repository tests)

The kit's own Python tests assert the JSON sent to the frontend:

```python
def test_payload_contains_items(bidi_payloads) -> None:
    ...
```

See `tests/conftest.py` and `tests/test_components.py` for the pattern used in
this repository. It is useful if you contribute a new component, but most app
tests should assert wrapper return values and page behavior instead.

### What to test with `AppTest`

- the script runs on first run and on a second rerun without exceptions;
- invalid user input (from native widgets/session_state) produces a clean error
  or validation path, not a traceback;
- callbacks update `st.session_state` as expected (unit-test them);
- multipage apps show the expected page; use `at.switch_page("app_pages/x.py")`
  with `st.navigation` + `st.Page`;
- API routes can be tested separately with FastAPI's `TestClient` (needs
  `httpx`), including `Host: demo.streamlit.app` to exercise Cloud status
  remapping.

If the app may later gain a standalone TypeScript SPA, treat the FastAPI
contract as the stable surface: test routes, auth, and SSE/WebSocket streaming
directly (not only through `AppTest`), and typecheck the OpenAPI-generated
client. The [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa)
explains what carries over and what must be rebuilt.

## 2. Browser E2E with Playwright

Use Playwright against a running Streamlit/ASGI app when asserting:

- clicks, typing, dialogs, command palette, tabs/accordion/stepper, DataGrid;
- rerun counts (via `stx.rerun_badge` and reading the rendered count);
- client theme switching and reload persistence;
- accessibility (for example `axe-core`);
- network errors and console errors.

The repository's `tests/e2e/run.mjs` starts fixtures on free ports, launches
Playwright Chromium, and runs 26 scenarios (including the styled loading-screen
and `extra-streamlit-components` compatibility checks, painted `border=True`
border/shadow and `border=False` card chrome across the 11 card-like
components/themes, overlay-open layout checks (select, dialog, command palette
keep `.stApp` non-zero with `body` static), explicit-theme native chrome
forcing under the opposite OS, native Light/Dark reset, System mode following
OS changes live, and picker/toggle System semantics). Run it with:

```bash
cd src/stx/frontend && pnpm install   # once; provides playwright-core + axe-core
cd ../../..
node tests/e2e/run.mjs
# or test an installed wheel / different Python:
STX_PYTHON=/tmp/stx-wheel-venv/bin/python node tests/e2e/run.mjs
```

Minimal standalone Playwright check:

```js
import { chromium } from "playwright-core"

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
const errors = []
page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()))
page.on("pageerror", (err) => errors.push(err.message))

await page.goto("http://127.0.0.1:8501/", { waitUntil: "domcontentloaded" })
await page.locator("[data-stx-kind]").first().waitFor()

// Custom components mount one root per call, with stable data attributes.
const step = page.locator('[data-stx-step-button="plan"]')
await step.click()
await page.locator('[data-stx-step="plan"]').waitFor()

if (errors.length) throw new Error(errors.join("\n"))
await browser.close()
```

Useful selectors emitted by the kit:

| Selector | Meaning |
| --- | --- |
| `[data-stx-root][data-stx-kind="<kind>"][data-stx-key="_stx_<kind>_<key>"]` | one mounted component |
| `[data-stx-error]` | kit error boundary or render failure |
| `[data-stx-theme-picker-trigger]` | theme picker button |
| `[data-stx-theme-option="system"]` | System row inside the open theme picker (visible only with an empty search on the All tab) |
| `[data-stx-tab="<value>"]`, `[data-stx-step-button="<value>"]` | tab / stepper controls |
| `[data-stx-datagrid]`, `[data-stx-toast]` | grid root / toast |
| `[data-stx-kind]` count | every kind mounted (showcase/test fixture) |

Use `page.waitForTimeout` sparingly; prefer waiting on a visible locator or a
state condition. For rerun-count assertions, read the `rerun_badge` text before
and after an interaction and confirm it did not change for client-side actions.

## 3. Running the repository suite

```bash
.venv/bin/ruff check src tests scripts examples cookbook
.venv/bin/pytest -q
(cd src/stx/frontend && pnpm typecheck && pnpm test && pnpm build)
node tests/e2e/run.mjs
```

The repository has no CI workflow; run these locally before releases. The
frontend build must be rerun after changing `src/stx/frontend/src` so the
prebuilt `src/stx/frontend/dist` shipped in the wheel includes the changes.

## 4. Debugging failures

- `stx info` — version, asset manifest check, Streamlit/`st.App` capability,
  component list, and a warning if the unrelated PyPI `stx` package is
  installed.
- `stx.debug()` — prints the current setup/theme/session state in the page.
- Browser console — kit render errors log `streamlit-stx component error` and
  render the `[data-stx-error]` box instead of a blank iframe.
- `AppTest` exception — inspect the traceback from `at.exception`; usually a
  validation `ValueError`/`TypeError` from a wrapper or a user callback.
- Asset errors — `stx info` exits non-zero if `runtime-*.js`, `kit-*.js` or
  `style-*.css` are missing/ambiguous; reinstall the wheel.
