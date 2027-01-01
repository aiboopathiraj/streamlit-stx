/**
 * Typed access to the browser runtime installed by streamlit-stx.
 *
 * Run `stx typings --out types` in this folder first; `types/window-stx.d.ts`
 * declares `window.stx` and `stx:theme-change`, and `types/stx-client.ts`
 * exports getStx() / onStxThemeChange().
 */

import { getStx, onStxThemeChange } from "./types/stx-client"

/** Render the current theme into an element and keep it in sync. */
export function wireThemeBadge(element: HTMLElement): () => void {
  const render = (theme: string) => {
    element.textContent = theme
  }
  render(getStx().getTheme() ?? "light")
  return onStxThemeChange((detail) => render(detail.theme))
}

/** Switch theme client-side (no rerun, no network request). */
export function pickTheme(name: string): void {
  getStx().setTheme(name)
}
