# Theming

`streamlit-stx` ships **66 themes**: 35 DaisyUI built-in palettes and 31
curated palettes adapted from PyDataUI (MIT). 43 are light and 23 are dark.
On top of those, the reserved selector `"system"` follows the operating
system's light/dark preference live. Every `stx.*` component reads the active
theme from a per-root CSS variable scope, so switching is instant and never
reruns Python.

> **Recommended with every Streamlit app:** for the baseline theme setup and
> production conventions see [`recommended-stack.md`](recommended-stack.md) and
> [`production-internal-dashboards.md`](production-internal-dashboards.md).

- [How switching works](#how-switching-works)
- [System mode and native Streamlit chrome](#system-mode-and-native-streamlit-chrome)
- [Setup and auto-mount interactions](#setup-and-auto-mount-interactions)
- [Storage keys, events and JavaScript API](#storage-keys-events-and-javascript-api)
- [Theme picker and toggle](#theme-picker-and-toggle)
- [Token model and CSS variables](#token-model-and-css-variables)
- [Native Streamlit theme export](#native-streamlit-theme-export)
- [Python API](#python-api)
- [Theme catalogue](#theme-catalogue)
- [Limitations and accessibility notes](#limitations-and-accessibility-notes)

## How switching works

1. Each component mount sends `theme: {defaultTheme, persist, storageKey}`
   from Python (from `stx.setup()` or the defaults: `"light"`, `True`,
   `"stx-theme"`).
2. The component's `ThemeProvider` resolves the initial **preference**:
   the stored value in `localStorage` (or `sessionStorage` when `persist=False`)
   under `storageKey`, otherwise `defaultTheme`. The preference is either a
   bundled theme name or the reserved selector `"system"`.
3. `"system"` is resolved to the bundled `"light"` or `"dark"` theme from the
   OS `prefers-color-scheme` media query, live. The root element gets
   `data-stx-theme="<resolved theme>"`; all tokens are plain CSS variables
   scoped to that selector (`[data-stx-theme="nord"] { --primary: … }`). The
   raw preference (possibly `"system"`) stays in storage and `getTheme()`.
4. `theme_picker` / `theme_toggle` (or `window.stx.setTheme(name)`) write the
   new preference to storage and dispatch `stx:theme-change` on `window`.
   Every mounted component listens and updates its `data-stx-theme`
   immediately — **zero Streamlit reruns, zero network requests**.
5. On reruns, the tiny runtime component (`streamlit-stx.runtime`, ≈ 7 kB)
   reconciles the Python-requested `theme` with browser storage:
   - `theme` is `None`: never overwrite the user's stored choice.
   - `theme` differs from the last setup-applied value (`<storageKey>:setup`):
     write it and broadcast.
   - same value as last setup-applied: keep the user's stored choice.
   - `force=True`: re-apply `theme` on every run, overriding the user's pick.
6. The runtime and every `ThemeProvider` also synchronise **native Streamlit
   chrome** with the effective preference — see
   [System mode and native Streamlit chrome](#system-mode-and-native-streamlit-chrome).

## System mode and native Streamlit chrome

The reserved selector `"system"` follows the OS light/dark appearance live for
both `stx` components and native Streamlit chrome (sidebar, headings, native
widgets), with zero reruns:

```python
stx.setup(theme="system")        # first visit follows the OS live
# or from the browser API:
# window.stx.setTheme("system")
# or pick "System" in stx.theme_picker()
```

- In System mode, `stx` resolves to the bundled `light` theme on a light OS and
  the bundled `dark` theme on a dark OS. When the OS flips, every mounted
  component and native Streamlit chrome flip with it; the preference stays
  `"system"` in storage and `window.stx.getTheme()`.
- Choosing any of the 66 explicit themes forces **both** `stx` components and
  native Streamlit chrome to that theme's light/dark mode regardless of the OS
  setting. For example, `stx.setup(theme="supabase")` (a dark curated palette)
  keeps `stx` dark and native chrome dark even on a light OS, and switching to
  `nord` (light) keeps both light even on a dark OS.
- With no `stx.setup()` call and no stored choice, the effective default is the
  explicit `"light"` theme, so native chrome is forced light too. Pass
  `theme="system"` to follow the OS instead.
- `theme_toggle` from System switches to the explicit opposite of what the OS
  currently resolves to (light OS → explicit `dark`; dark OS → explicit
  `light`). `on_change` receives `"system"` when System is picked.

### How native chrome is synchronised

The runtime and `ThemeProvider`s run in the top page context (Streamlit
Components V2 mounts isolated components in an open shadow root in the main
document). For an explicit `stx` theme they:

1. Ensure Streamlit's own active theme is its System/Auto slot. If the browser
   previously pinned native `Light` or `Dark`, the runtime clicks Streamlit's
   own main-menu theme radio for System while the popover is hidden with a
   temporary style, then closes it. The interaction takes roughly 150 ms and
   never shows the menu.
2. Temporarily wrap `window.matchMedia("(prefers-color-scheme: dark)")` to
   report the requested mode and dispatch `afterprint`, which is the event
   Streamlit's theme provider listens to. Streamlit then applies its own dark
   or light theme.
3. Re-assert the explicit mode when the real OS appearance changes, so native
   chrome stays on the explicit `stx` theme instead of flipping back to the OS.

In System mode no override is installed: native chrome stays in its System/Auto
slot and follows the OS itself, alongside `stx` components.

Limitations and caveats:

- **A static `[theme]` config pins native chrome.** Streamlit hides its theme
  radio when `.streamlit/config.toml` contains a single `[theme]` block with
  `base = "light"` or `base = "dark"`, and applies that palette unconditionally.
  In that case native chrome cannot be overridden from the browser, so it can
  disagree with an explicit `stx` theme. For live theming leave `[theme]`
  unset (or use a dual `[theme.light]` / `[theme.dark]` config, which keeps the
  System/Auto choice) and let `stx` drive the theme.
- `stx theme export` writes that static single-theme config for apps that want
  a fixed native palette; it is not used by the runtime sync.
- Native synchronisation was verified on **Streamlit 1.69.0** (Chromium). It
  relies on Streamlit's native `afterprint`/`prefers-color-scheme` behaviour
  and on the main-menu `data-testid` names used to reset a previously pinned
  native selection. Other Streamlit versions may need that reset selector
  updated; forcing works whenever native starts in System/Auto.
- The hidden native reset runs on mount, so a previously pinned native
  Light/Dark selection may paint briefly before being corrected.

## Setup and auto-mount interactions

`stx.setup()` is optional. Calling any `stx.*` component first in a script run
auto-mounts the runtime once, using stored setup config or defaults
(`theme=None`, `persist=True`, `storage_key="stx-theme"`).

| Call pattern | Result |
| --- | --- |
| No `stx.setup()` at all | Runtime auto-mounts on first component with `theme=None`; browser's stored preference is kept, `"light"` (explicit, forces native chrome light) on a first visit. |
| `stx.setup()` before components | Runtime mounts once with your config; auto-mount is a no-op. |
| `stx.setup(theme="system")` before components, every run | First visit follows the OS light/dark appearance live for both `stx` components and native Streamlit chrome; a client pick persists across reloads because the setup value did not change. |
| `stx.setup(theme="nord")` before components, every run | First visit applies `nord` and forces native chrome light (even on a dark OS); a client pick (e.g. `dracula` or `system`) persists across reloads because the setup value did not change. |
| `stx.setup(theme="nord", force=True)` before components | `nord` is applied on every run, overriding client picks. |
| `stx.setup(theme="nord")` **after** a component in the same run | Runtime already auto-mounted this run, so the new theme is stored for the **next** run. **Call `setup()` before components.** |
| `stx.setup(mount=False)` before components | No runtime is mounted this run and auto-mount is suppressed for this run; components still receive the theme as their default. |
| `STX_AUTO_MOUNT=0` in the environment | Auto-mount disabled process-wide; only an explicit `stx.setup()` mounts the runtime. Accepts `0`, `false`, `no`, `off`. |

`stx.setup()` parameters:

| Parameter | Default | Meaning |
| --- | --- | --- |
| `theme` | `None` | Initial theme name (one of the 66) or the reserved selector `"system"` to follow the OS live. `None` leaves the stored choice untouched. |
| `persist` | `True` | Store in `localStorage`; `False` uses `sessionStorage`. |
| `storage_key` | `"stx-theme"` | Storage key for the selected theme. |
| `force` | `False` | Re-apply `theme` on every run. |
| `mount` | `True` | `False` skips mounting and suppresses auto-mount for this run. |

`stx.setup_state()` returns the stored config dict
(`{"theme": None, "persist": True, "storage_key": "stx-theme"}` before any
`setup()` call). The config lives in `st.session_state["__stx_setup__"]`.

## Storage keys, events and JavaScript API

With the default `storage_key="stx-theme"`:

| Key | Written by | Purpose |
| --- | --- | --- |
| `stx-theme` | runtime, picker, toggle, `window.stx.setTheme` | Current preference: a bundled theme name or `"system"`. |
| `stx-theme:setup` | runtime when a Python-requested theme is applied | Last setup theme applied, so unchanged values do not override client picks. |
| `stx-theme:last-light` / `stx-theme:last-dark` | `theme_toggle` | Last non-default light/dark theme, so toggling returns to your palette. |

- Custom event: `window.addEventListener("stx:theme-change", (e) => e.detail.theme)`.
- Cross-tab sync: `ThemeProvider` also listens to `storage` events for the
  active `storageKey`.
- Global helper installed by the runtime:

  ```js
  window.stx.version            // "1.5.2"
  window.stx.getTheme()         // current stored preference ("nord", "system") or null
  window.stx.setTheme("dracula")              // client-side switch, 0 reruns
  window.stx.setTheme("dracula", {force: true}) // also pins <storageKey>:setup
  window.stx.setTheme("system")               // follow the OS light/dark live
  ```

- TypeScript declarations for `window.stx` and `stx:theme-change`, plus the
  zero-dependency `getStx()` / `onStxThemeChange()` helpers, are copied into
  a project with `stx typings --out DIR`. See [`typescript.md`](typescript.md).
- Python helpers return named payload types from `stx.types`:
  `stx.get_theme(name) -> ThemeRecord`, `stx.list_themes(...) ->
  list[ThemeSummary]`, and `stx.setup_state() -> SetupState`.

- If `localStorage`/`sessionStorage` is unavailable (sandboxed iframe, privacy
  mode), storage errors are swallowed and the in-memory theme still switches.

## Theme picker and toggle

```python
stx.theme_picker(key="picker")                      # 0 reruns
stx.theme_picker(compact=True, key="picker_top")    # hides label on small screens
stx.theme_picker(on_change=lambda name: ..., key="picker_cb")  # 1 rerun per pick

stx.theme_toggle(key="toggle")                      # icon-only square
stx.theme_toggle(label="Theme", key="toggle_lbl")   # icon + label
stx.theme_toggle(on_change=lambda name: ..., key="toggle_cb")
```

- `theme_picker` lists all 66 themes with preview swatches, a search box and
  All / DaisyUI / Curated filters. It also has a **System** row at the top
  under "Appearance" when the search box is empty and the All tab is active;
  the row shows what the OS currently resolves to. The search placeholder
  still says "Search 66 themes…" and the count tracks the 66 themed rows; with
  System visible there are 67 option buttons. Picking closes the popover and
  switches instantly. In System mode the System row is marked active instead
  of the resolved light/dark palette.
- `theme_toggle` flips between the current light/dark family. From `nord` it
  goes to the last dark theme (default `dark`); from `dracula` it returns to
  the last light theme (default `light`). From System it switches to the
  explicit opposite of the resolved OS mode and does not write the
  `:last-light` / `:last-dark` markers.
- `on_change`, when passed, receives the new preference (a theme name or
  `"system"`) and reruns once. Without it, neither component registers a
  callback and never reruns Python.
- Both accept `key`, `width`, `height`; bottom footers note that switching is
  client-side.

## Token model and CSS variables

Theme CSS is generated by `scripts/generate_themes.py` into
`src/stx/frontend/src/generated/themes.css` (CSS variables), `themes.ts`
(picker metadata), `themeModes.ts` (each palette's light/dark mode for native
synchronisation), and `src/stx/themes.json` (Python registry). Each theme
block defines:

- **DaisyUI 5 tokens**: `--color-base-100`, `--color-base-200`,
  `--color-base-300`, `--color-base-content`, `--color-primary`,
  `--color-primary-content`, `--color-secondary`, `--color-secondary-content`,
  `--color-accent`, `--color-accent-content`, `--color-neutral`,
  `--color-neutral-content`, `--color-info`, `--color-info-content`,
  `--color-success`, `--color-success-content`, `--color-warning`,
  `--color-warning-content`, `--color-error`, `--color-error-content`,
  `--radius-selector`, `--radius-field`, `--radius-box`, `--size-selector`,
  `--size-field`, `--border`, `--depth`, `--noise`.
- **shadcn-style semantic tokens** derived from them: `--background`,
  `--foreground`, `--card`, `--card-foreground`, `--popover`,
  `--popover-foreground`, `--primary`, `--primary-foreground`, `--secondary`,
  `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`,
  `--accent-foreground`, `--destructive`, `--destructive-foreground`,
  `--border`, `--input`, `--ring`, `--chart-1..5`, sidebar tokens,
  `--radius`, `--font-body`, `--font-heading`, `--heading-tracking`.
- `.stx-root` maps `--success`/`--warning`/`--info` and font/foreground
  defaults. Tailwind 4's `@theme inline` maps these into utilities such as
  `bg-primary`, `text-muted-foreground`, `border-border`.
- `isolate_styles=True` on the component keeps kit CSS from leaking into
  Streamlit's page; no global CSS reset is injected.

The same generated tokens (`src/stx/frontend/src/generated/themes.css` and
`src/stx/themes.json`) can seed a shared Tailwind/DaisyUI preset for a future
standalone TypeScript SPA, so brand palettes carry over during the
[maximum-reuse migration](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).
The kit CSS itself stays scoped to Streamlit components; it is not a published
component-library stylesheet.

To inspect a palette: `stx theme show nord` prints tokens and the generated
native Streamlit theme. `stx.get_theme("nord")` returns the full record
(`name`, `label`, `category`, `source`, `mode`, `description`, `tokens`,
`daisy`, `preview`, fonts, radius) as a copy.

## Native Streamlit theme export

Native Streamlit widgets and app chrome are styled by Streamlit's own theme
provider. When `stx` runs, the runtime synchronises that provider with the
active `stx` theme (System mode follows the OS; explicit themes force the
matching light/dark mode). You can **also** pin a static native palette via
`[theme]` config — generate it from any bundled theme:

```bash
stx theme export nord                     # writes .streamlit/config.toml
stx theme export catppuccin -o .streamlit/config.toml --force
stx theme export dracula --stdout         # print TOML to stdout
```

Example output (`stx theme export nord --stdout`, abbreviated):

```toml
[theme]
base = "light"
primaryColor = "#5e81ac"
backgroundColor = "#eceff4"
secondaryBackgroundColor = "#e5e9f0"
textColor = "#2e3440"
font = "ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
headingFont = "…"
baseRadius = "0.5rem"
buttonRadius = "0.25rem"
borderColor = "#ced1d7"
linkColor = "#5e81ac"
codeBackgroundColor = "#e5e9f0"
redColor = "#bf616a"
orangeColor = "#ebcb8b"
…
```

- `write_streamlit_theme(name, path, force=False)` creates parent
  directories, refuses to overwrite an existing file unless `force=True`
  (`FileExistsError`), and returns the path.
- `streamlit_theme_toml(name)` returns the TOML text;
  `streamlit_theme_options(name)` returns the flat dict (oklch tokens are
  converted to sRGB hex; `base` is the theme's light/dark mode).
- Restart Streamlit after editing `config.toml`. The exported native theme is
  one static palette per app and is not used by the runtime sync; a single
  `[theme]` block also disables the runtime's ability to override native
  chrome (see [System mode and native Streamlit chrome](#system-mode-and-native-streamlit-chrome)).
- For live `stx`-driven native theming, leave `[theme]` unset (or use dual
  `[theme.light]` / `[theme.dark]` blocks) instead of exporting a static base.
- Unknown names raise `KeyError` with a "Did you mean" hint (CLI exit code 2);
  CLI validation tests cover all 66 themes.

## Python API

```python
import stx

stx.theme_count()                          # 66
stx.theme_names()                          # all names in display order
stx.theme_names(mode="dark")               # 23 dark themes
stx.theme_names(source="curated", search="neo")  # ['cyber_neo', 'gitdiagram', 'neo_amber', 'neo_lime', 'neo_sky', 'tokyo_night']
stx.list_themes(source="daisyui", mode="light", search="nord")
stx.get_theme("nord")                      # full record (copy)
stx.is_theme("nord")                       # True
stx.DEFAULT_THEME                          # "light"
stx.streamlit_theme_toml("nord")           # TOML string
stx.streamlit_theme_options("nord")        # dict of native [theme] keys
stx.write_streamlit_theme("nord", ".streamlit/config.toml")
```

`list_themes()` returns dicts with `name`, `label`, `category`, `source`
(`"daisyui"` | `"curated"`), `mode` (`"light"` | `"dark"`), `description`,
`preview` (`bg`, `card`, `primary`, `accent`, `fg`). Unknown values for
`source`/`mode` raise `ValueError`; `get_theme` raises `KeyError` for unknown
names and `TypeError` for non-strings.

CLI equivalents: `stx theme list [--source ...] [--mode ...] [--search ...]
[--json]`, `stx theme show NAME [--json]`, `stx theme export NAME [-o PATH]
[--force] [--stdout]`, `stx theme count`.

## Theme catalogue

### Curated palettes (31)

| Theme | Mode | Source | Description |
| --- | --- | --- | --- |
| `arc` | light | curated | Translucent spatial browser chrome: soft pastel iris/peach backdrop, frosted blur panels, vivid iris (#7C3AED), and rose shimmer. |
| `aurora_glass` | light | curated | VisionOS / Arc frosted glass aesthetic: ambient mesh gradient canvas, translucent panels, sapphire iris (#5B5FE8) & cyan aura. |
| `bauhaus` | light | curated | Gallery chalk backdrop paired with signal vermilion, architectural cobalt accent, and crisp structural geometry. |
| `catppuccin` | dark | curated | Beloved pastel dark/light theme: Catppuccin Mocha (#1E1E2E) + Mauve (#CBA6F7) dark default, Latte (#EFF1F5) daylight mode. |
| `claude` | light | curated | Warm parchment paper (#FAF9F5), iconic terracotta coral (#D97757), warm charcoal ink, and classical serif headings inspired by Claude web. |
| `claude_retro` | light | curated | Antique vellum paper, sienna terracotta, library sage accent, and classical serif typography for timeless web journals and tools. |
| `cursor` | dark | curated | AI-native code editor chrome: deep carbon midnight (#09090D), sharp electric cobalt (#3B82F6) focus rings, and quiet slate panels. |
| `cyber_neo` | light | curated | High-voltage cyber neo-brutalism: warm cream paper (#FFFBEB), electric voltage yellow (#FACC15) CTAs, magenta accent, and 2.5px ink blocks. |
| `espresso` | light | curated | Warm oat cream, roasted mahogany copper, and golden crema highlights crafted for cozy developer studios and notebooks. |
| `figma` | light | curated | Design studio canvas: neutral light workbench (#F5F5F5), vibrant selection blue (#0D99FF), and FigJam orchid accent (#A259FF). |
| `gitdiagram` | light | curated | Inspired by gitdiagram.com: pastel lilac canvas (#F2E6FF), electric orchid (#BF81FD) CTAs, crisp 2.5px ink borders, and hard offset block shadows. |
| `lavender` | light | curated | Crisp alabaster canvas accented by refined soft iris and periwinkle slate for modern AI workspaces and SaaS apps. |
| `linear` | dark | curated | Signature Linear desktop aesthetic: deep steel obsidian (#0B0C10), translucent hairline surfaces, and crisp #5E6AD2 indigo. |
| `matcha` | light | curated | Calming washi rice paper canvas with ceremonial matcha green, bamboo sage, and soft classical serif headers. |
| `midnight_ink` | dark | curated | Low-glare nocturne obsidian surface with luminous copper-amber primary and teal slate highlights (defaults to dark mode). |
| `mintlify` | light | curated | Developer documentation aesthetic: luminous mint-white paper (#FAFFFD), emerald (#0D9373 / #18E299) highlights, and hairline clarity. |
| `monokai` | dark | curated | Iconic Monokai Pro dev palette: warm charcoal plum (#2D2A2E), bright amber gold (#FFD866) primary accents, and coral/cyan balance. |
| `neo_amber` | light | curated | Teenage Engineering / retro Mac pop: warm putty canvas (#FFF6E5), bold tangerine (#FF6B35) buttons, and inked offset panels. |
| `neo_lime` | light | curated | Gumroad / acid brutalism: raw chalk paper (#FAF9F0), electric lime (#B8F227) CTAs, bold ink frames, and hard drop shadows. |
| `neo_sky` | light | curated | Excalidraw / blueprint pop: cool ice sky canvas (#ECFEFF), cyan spark (#22D3EE) triggers, and architectural black frames. |
| `nordic` | light | curated | Airy Scandinavian gallery mist, deep fjord cobalt, and frosted teal balance with clean modernist geometry. |
| `notion` | light | curated | Minimalist block workspace: crisp white canvas, warm stone sidebar (#F7F6F3), graphite ink (#37352F), and calm Notion blue (#2383E2). |
| `openai` | light | curated | Clean conversational AI aesthetic: ultra-crisp paper white (#FFFFFF), signature emerald (#10A37F), and calm carbon dark mode (#212121). |
| `paperback` | light | curated | Warm ivory bookstock, oxblood crimson primary, and antique brass highlights built for long-form reading and scholarly interfaces. |
| `perplexity` | light | curated | Answer-engine clarity: off-white editorial surface (#FCFBF8), crisp serif display titles, and signature deep teal (#20808D). |
| `raycast` | dark | curated | Sleek macOS command launcher aesthetic: obsidian slate (#0C0D10), vivid crimson coral (#FF6363) actions, hairline borders, and crisp contrast. |
| `stripe` | light | curated | Elevated fintech canvas (#F6F9FC) with multi-stop crisp shadows, Stripe blurple (#635BFF), and fresh mint accents. |
| `sunset_retro` | light | curated | Warm apricot paper, analog persimmon primary, and mustard gold accent with welcoming mid-century editorial curves. |
| `supabase` | dark | curated | Developer database & auth studio palette: matte charcoal (#121212), signature Supabase emerald (#3ECF8E), crisp borders. |
| `tokyo_night` | dark | curated | Neon midnight indigo studio inspired by Tokyo Night: deep storm sky (#1A1B26), electric periwinkle blue (#7AA2F7). |
| `vercel` | dark | curated | Ultra-crisp Next.js / Vercel edge aesthetic: pure obsidian black (#000000), hairline #262626 borders, stark contrast CTAs. |

### DaisyUI built-in palettes (35)

| Theme | Mode | Source | Description |
| --- | --- | --- | --- |
| `light` | light | daisyui | DaisyUI built-in light theme. |
| `dark` | dark | daisyui | DaisyUI built-in dark theme. |
| `abyss` | dark | daisyui | DaisyUI built-in dark theme. |
| `acid` | light | daisyui | DaisyUI built-in light theme. |
| `aqua` | dark | daisyui | DaisyUI built-in dark theme. |
| `autumn` | light | daisyui | DaisyUI built-in light theme. |
| `black` | dark | daisyui | DaisyUI built-in dark theme. |
| `bumblebee` | light | daisyui | DaisyUI built-in light theme. |
| `business` | dark | daisyui | DaisyUI built-in dark theme. |
| `caramellatte` | light | daisyui | DaisyUI built-in light theme. |
| `cmyk` | light | daisyui | DaisyUI built-in light theme. |
| `coffee` | dark | daisyui | DaisyUI built-in dark theme. |
| `corporate` | light | daisyui | DaisyUI built-in light theme. |
| `cupcake` | light | daisyui | DaisyUI built-in light theme. |
| `cyberpunk` | light | daisyui | DaisyUI built-in light theme. |
| `dim` | dark | daisyui | DaisyUI built-in dark theme. |
| `dracula` | dark | daisyui | DaisyUI built-in dark theme. |
| `emerald` | light | daisyui | DaisyUI built-in light theme. |
| `fantasy` | light | daisyui | DaisyUI built-in light theme. |
| `forest` | dark | daisyui | DaisyUI built-in dark theme. |
| `garden` | light | daisyui | DaisyUI built-in light theme. |
| `halloween` | dark | daisyui | DaisyUI built-in dark theme. |
| `lemonade` | light | daisyui | DaisyUI built-in light theme. |
| `lofi` | light | daisyui | DaisyUI built-in light theme. |
| `luxury` | dark | daisyui | DaisyUI built-in dark theme. |
| `night` | dark | daisyui | DaisyUI built-in dark theme. |
| `nord` | light | daisyui | DaisyUI built-in light theme. |
| `pastel` | light | daisyui | DaisyUI built-in light theme. |
| `retro` | light | daisyui | DaisyUI built-in light theme. |
| `silk` | light | daisyui | DaisyUI built-in light theme. |
| `sunset` | dark | daisyui | DaisyUI built-in dark theme. |
| `synthwave` | dark | daisyui | DaisyUI built-in dark theme. |
| `valentine` | light | daisyui | DaisyUI built-in light theme. |
| `winter` | light | daisyui | DaisyUI built-in light theme. |
| `wireframe` | light | daisyui | DaisyUI built-in light theme. |

## Limitations and accessibility notes

- **No public custom-theme registration API in 1.0.** Themes are compiled
  into the bundle at build time. To add one, extend `scripts/generate_themes.py`
  (curated tokens) or DaisyUI inputs and rebuild (`python
  scripts/generate_themes.py && pnpm build`). See
  [development.md](development.md).
- **System mode follows the OS live, but explicit themes win.** Use
  `stx.setup(theme="system")`, the picker's System row or
  `window.stx.setTheme("system")` to follow OS light/dark. Any of the 66
  explicit themes forces both `stx` and native chrome to that mode; the
  default first-visit theme remains explicit `"light"`.
- **Static native `[theme]` config cannot be overridden.** A single `[theme]`
  block with `base = "light"` or `"dark"` pins Streamlit's native chrome, and
  Streamlit hides its theme radio in that mode. Leave `[theme]` unset or use
  dual `[theme.light]` / `[theme.dark]` blocks for runtime synchronisation.
  Native forcing was verified on Streamlit 1.69.0 in Chromium; the hidden
  reset relies on Streamlit's main-menu `data-testid` names and a brief
  prior-native paint is possible when the browser had pinned Light/Dark.
- **Contrast is not guaranteed for every token.** Semantic tokens are derived
  with `color-mix`; some muted text combinations are below WCAG AA 4.5:1. The
  E2E axe-core scan therefore disables the `color-contrast` rule; for example
  Nord muted text (`#6d727c`) measures ≈ 3.96–4.19:1 against its surfaces.
  Treat the 66 palettes as visual themes, not as certified accessible themes,
  and check your own combinations.
- **`localStorage` is per-origin.** Theme choice is shared by all apps on the
  same scheme/host/port. Use distinct `storage_key` values to isolate apps.
- **Native export uses hex approximations.** oklch theme values are converted
  to sRGB hex for Streamlit's config; minor rounding differences from the kit
  CSS are expected.
