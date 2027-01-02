/**
 * Ambient TypeScript declarations for the browser runtime installed by
 * `streamlit-stx` (`window.stx` and the `stx:theme-change` DOM event).
 *
 * Copy these declarations into a project with:
 *
 *   stx typings --out src/types
 *
 * Then include the generated `window-stx.d.ts` in your `tsconfig.json`
 * (`"include": ["src", "src/types"]`). The runtime is only present after an
 * `stx.*` component (or `stx.setup()`) has mounted in the page, so treat
 * `window.stx` as optional and use `getStx()` from `stx-client.ts` when you
 * want a clear error if it is missing.
 */

type StxSetThemeOptions = {
  /**
   * Also replace the Python `stx.setup(theme=...)` default so later reruns
   * keep this choice instead of re-applying the old setup theme.
   */
  force?: boolean
}

type StxThemeChangeDetail = {
  /**
   * The newly selected bundled theme name (for example `"nord"`) or the
   * reserved `"system"` selector that follows the OS appearance live.
   */
  readonly theme: string
}

type StxGlobal = {
  /** Package version of the mounted runtime (for example `"1.5.2"`). */
  readonly version: string
  /**
   * Return the currently stored preference (`"nord"` or `"system"`), or
   * `null` when none is stored.
   */
  readonly getTheme: () => string | null
  /**
   * Switch the theme client-side (no Streamlit rerun, no network request).
   * Pass `"system"` to follow the OS light/dark appearance live.
   */
  readonly setTheme: (name: string, options?: StxSetThemeOptions) => void
}

interface Window {
  /** Installed by the stx runtime; absent until a component/setup mounts. */
  stx?: StxGlobal
}

interface WindowEventMap {
  "stx:theme-change": CustomEvent<StxThemeChangeDetail>
}
