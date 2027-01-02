# LinkedIn Post Options — `streamlit-stx` (`v1.5.2`) + Cookbook (`cookbook/cookbook.pdf`)

> **How to publish as a LinkedIn Document Carousel:**
> 1. Click **Start a post** on LinkedIn → **Add a document** → select **`cookbook/cookbook.pdf`** (`36 pages`).
> 2. Suggested Document Title: **`The streamlit-stx Cookbook (v1.5.2) — 14 Tested Recipes, 66 Themes & FastAPI Mounts`**
> 3. The PDF is committed at `cookbook/cookbook.pdf` on `main`: link it as `https://github.com/aiboopathiraj/streamlit-stx/blob/main/cookbook/cookbook.pdf`.

---

## Option 1 — Full Launch Post (Best with `cookbook/cookbook.pdf` attached as LinkedIn Document)

```text
I shipped streamlit-stx 1.5.2 — and put together a 36-page visual Cookbook to go with it. 📘

streamlit-stx (import stx) is a standalone extension kit for Streamlit 1.60+ on Python 3.11+, on the stable 1.x line (Production/Stable classifier):

• 44 component functions (46 public UI functions) — TanStack DataGrid, FilterBar, command palette, dialogs, tabs, stepper, metric/bento cards, bouncing_image, AI chat shells and more; 47 frontend kinds in one prebuilt bundle
• 66 switchable themes (35 DaisyUI + 31 curated) that restyle in the browser cleanly, plus a live System mode that follows OS light/dark for both stx and native Streamlit chrome
• Explicit themes force native chrome — sidebar, headings and native widgets match the chosen light/dark mode over the OS, with 0 reruns
• Zero-call auto-mount — calling your first stx.* component mounts the ≈7 kB runtime automatically (no init, no config file, no Node.js required)
• A real styled loading screen — inline HTML + critical CSS (spinner + accessible status) ships with every mount and stays until the kit stylesheet and React are ready; no unstyled HTML flash, and a styled error if CSS fails
• extra-streamlit-components parity — drop-in Router, CookieManager, TabBarItemData/tab_bar, stepper_bar and bouncing_image: switch `import extra_streamlit_components as stx` to `import stx`
• System theme + native chrome sync (new in 1.5.0) — reserved `theme="system"` selector, picker System row, System-aware toggle, explicit-theme native forcing (resets a pinned native Light/Dark choice invisibly and re-asserts on OS changes)
• Typing + TypeScript (1.4.0) — PEP 561 `py.typed`, named `stx.types` payloads, ambient `window.stx` declarations, zero-dependency `getStx()`/`onStxThemeChange()` helpers and `stx typings` (custom components vs. standalone SPA + FastAPI guide included)
• Public APIs only — no patched Streamlit internals, so native widgets keep working right next to stx
• Streamlit-first + FastAPI seam — stx stays inside Streamlit's batteries-included model and makes the product-scale API seam easier: symmetric ASGI mounting (`api.mount("/", streamlit_app)` or `streamlit_app.mount("/", api)`), CloudProxyMiddleware for stock Swagger/OAuth2 under Community Cloud's `/~/+/`, /healthz, security headers, AppTest/deployment/auth/testing/AI guides. Auth policy, data model, queues and ops remain yours.

The part I care about most: minimal reruns, honestly.
Theme switches (explicit or System/OS changes), typing drafts, drafting multi-field filters, opening overlays, and sorting/filtering/paging a client-side DataGrid stay in the browser (0 reruns). Values that belong in Python commit once — FilterBar sends every changed field together in exactly 1 rerun. No "zero reruns" magic claims.

Swipe through the attached 36-page Cookbook PDF (14 tested recipes + 4 field notes):
quickstart → theming → settings forms → confirm dialogs → tabs/bento/empty states → FilterBar → client & server DataGrid → metrics → command palette → AI chat shell → native multipage → symmetric FastAPI mounts → debugging + rerun cheat sheet.

My two favourite spreads: the 66-theme swatch gallery and the measured Chromium rerun bill table at the end.

Honest test ledger (verified by hand on macOS 12.7.6, Python 3.13.5 / Streamlit 1.69.0 — no CI/CD matrix):
• 263 Python tests passed + `mypy src/stx` clean; Streamlit 1.67.0 and 1.60.0 were last verified on 1.1.2 (228 passed + 3 skipped — the callable stx.App entrypoint tests need Streamlit 1.69+), not re-run for 1.5.2
• 240 Vitest frontend tests across 13 files, typecheck clean (including ambient `window.stx` checks), reproducible production build
• 26/26 Playwright Chromium E2E scenarios covering all 47 frontend kinds, painted border=True width/style/shadow and border=False across the 11 card-like components/themes, overlay-open layout checks (select, dialog, command palette), the styled loading screen with delayed CSS/JS, extras compatibility, explicit-theme native forcing under the opposite OS, pinned-native reset, and System mode following OS changes live; focused WebKit 17.4 showcase smokes were last run on 1.1.2
• Limits, stated plainly: Linux, Windows, Firefox, mobile and Python 3.12/3.14 are untested; no CI workflow — full limits on page 35

Install from PyPI:
pip install streamlit-stx
pip install "streamlit-stx[app]"   # adds the FastAPI mount extra

▶️ 15-min video walkthrough: https://youtu.be/y-g38hxzCmk
📦 PyPI: https://pypi.org/project/streamlit-stx/
💻 GitHub: https://github.com/aiboopathiraj/streamlit-stx
📘 Cookbook PDF: https://github.com/aiboopathiraj/streamlit-stx/blob/main/cookbook/cookbook.pdf

#Streamlit #Python #OpenSource #DataApps #UI #streamlitstx
```

---

## Option 2 — Tight High-Reach Post + First-Comment Links

> Many creators keep external links out of the main post body and drop them in the first comment right after posting. Use Option 2 if you prefer a shorter hook with `cookbook/cookbook.pdf` attached directly to the post.

```text
Stop letting every filter click rerun your whole Python script.

I released streamlit-stx 1.5.2 on PyPI — 44 React/Radix/Tailwind/DaisyUI component functions (46 public UI functions, 47 frontend kinds) and 66 themes plus a live System mode built purely on Streamlit's public Components V2 API. Stable 1.x line, Python 3.11+, Streamlit 1.60+.

What stays in the browser (0 Python reruns):
→ Switching any of the 66 themes (localStorage + CSS variables)
→ System mode following OS light/dark live, including native Streamlit chrome
→ Typing drafts and drafting multi-field filters in stx.filter_bar
→ Opening/closing dialogs, sheets, popovers, command palette
→ Client-side DataGrid sort, filter, and pagination

What crosses to Python (1 clean rerun):
→ Applying FilterBar commits all fields together in 1 rerun
→ Selecting a command, clicking a DataGrid row, or fetching a server page

New in 1.5.2:
• Fixed card borders/shadows disappearing inside Streamlit's shadow-DOM (Bidi) host — Tailwind `--tw-*` defaults are now declared unconditionally so border=True paints its themed 1px border and shadow, while border=False stays transparent
• Fixed the blank page when opening `select` (and other modal overlays) — a host-document rule keeps `body` static during Radix scroll lock so Streamlit's `.stApp` no longer collapses while the dropdown is open

Also in 1.5.1:
• Card-like `border=True|False` on card, metric_card, alert, empty_state, bento_grid/bento_card, data_grid, json_viewer, accordion, thinking_block and filter_bar — border=False drops themed border/shadow without hard-coded colors, across all 66 themes and System mode; bento items can override individually
• Component audit fixes: Combobox keyboard skips disabled options, CommandPalette unique ARIA IDs, Toaster per-toast dismissal/timer, DataGrid safe pagination fallback, AlertDialog requires explicit Confirm/Cancel on Escape

Also in 1.5.0:
• Reserved `theme="system"` selector (setup, picker System row, toggle, `window.stx.setTheme("system")`) that follows the OS light/dark preference live for both stx and native Streamlit chrome
• Explicit themes force Streamlit's sidebar, headings and native widgets to that light/dark mode regardless of the OS — with 0 reruns; a previously pinned native Light/Dark choice is reset invisibly and the mode is re-asserted on OS changes
• Static `[theme]` config note: a single base block pins native chrome; leave it unset or use dual `[theme.light]`/`[theme.dark]` blocks

Also in 1.4.0:
• PEP 561 typing (`py.typed` + `stx.types` TypedDicts) and `mypy`-checked consumer fixtures
• Ambient `window.stx` TypeScript declarations, `getStx()`/`onStxThemeChange()` helpers and the `stx typings` CLI
• TypeScript/custom-frontend guide: custom components vs. a standalone SPA + FastAPI, and OpenAPI-generated typed clients

And in the 1.3.0 line:
• Styled inline HTML+CSS loading screen (never unstyled component HTML; styled error if CSS fails)
• extra-streamlit-components parity: Router, CookieManager, TabBar, StepperBar, BouncingImage
• stx.stepper, an stx info install-name collision guard, and full deployment/testing/auth/AI/product-scale guides

Streamlit-first, FastAPI-ready: symmetric mounting, automatic CloudProxyMiddleware for /~/+/docs on Community Cloud, /healthz and security headers — with honest limits on auth, state and operations.

Swipe the attached 36-page Cookbook PDF for 14 runnable recipes — including native st.navigation multipage and both FastAPI topologies.

Tested by hand (no CI matrix): 263 Python tests + clean mypy + 240 Vitest across 13 files + 26/26 Chromium E2E (all 47 frontend kinds, painted borders + overlay layout checks, native forcing and System mode). Streamlit 1.67.0/1.60.0 and WebKit 17.4 were last verified on 1.1.2. Limits are on page 35.

pip install streamlit-stx

Repo, PyPI, and 15-minute video walkthrough in the first comment 👇

#Streamlit #Python #OpenSource #DataApps #WebDev
```

**First comment to paste immediately after Option 2:**

```text
Links for streamlit-stx (v1.5.2, MIT):

▶️ 15-min YouTube walkthrough: https://youtu.be/y-g38hxzCmk
📦 PyPI: https://pypi.org/project/streamlit-stx/
💻 GitHub source & examples: https://github.com/aiboopathiraj/streamlit-stx
📘 36-page Cookbook PDF: https://github.com/aiboopathiraj/streamlit-stx/blob/main/cookbook/cookbook.pdf
```
