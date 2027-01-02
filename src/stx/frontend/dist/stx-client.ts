/// <reference path="./window-stx.d.ts" />

/**
 * Zero-dependency TypeScript helpers for the browser runtime installed by
 * `streamlit-stx`.
 *
 * Copy these helpers and `window-stx.d.ts` into a project with:
 *
 *   stx typings --out src/types
 *
 * The runtime attaches `window.stx` after the first `stx.*` component (or
 * `stx.setup()`) mounts. `getStx()` turns a missing runtime into a clear error
 * and `onStxThemeChange()` gives a typed listener with an unsubscribe handle.
 * Theme selections are bundled theme names or the reserved `"system"` selector
 * (which follows the OS light/dark appearance live).
 */

export type StxThemeChangeHandler = (
  detail: StxThemeChangeDetail,
  event: CustomEvent<StxThemeChangeDetail>,
) => void

/** Return the mounted `window.stx` runtime or throw a clear error. */
export function getStx(): StxGlobal {
  if (typeof window === "undefined" || !window.stx) {
    throw new Error(
      "streamlit-stx runtime is not mounted yet. Render an stx component or call stx.setup() first, then call getStx().",
    )
  }
  return window.stx
}

/**
 * Subscribe to `stx:theme-change` events. Returns an unsubscribe function.
 */
export function onStxThemeChange(handler: StxThemeChangeHandler): () => void {
  const listener = (event: CustomEvent<StxThemeChangeDetail>) => {
    handler(event.detail, event)
  }
  window.addEventListener("stx:theme-change", listener)
  return () => window.removeEventListener("stx:theme-change", listener)
}
