/**
 * Compile-time fixture for the ambient window declarations. `pnpm typecheck`
 * fails if an `@ts-expect-error` line starts passing or a valid line breaks.
 */

const version: string | undefined = window.stx?.version
const current: string | null | undefined = window.stx?.getTheme()

window.stx?.setTheme("nord")
window.stx?.setTheme("nord", { force: true })

window.addEventListener("stx:theme-change", (event) => {
  const theme: string = event.detail.theme
  void theme
})

// @ts-expect-error theme names must be strings
window.stx?.setTheme(123)

// @ts-expect-error force must be a boolean
window.stx?.setTheme("nord", { force: "yes" })

// @ts-expect-error the runtime only accepts `force`
window.stx?.setTheme("nord", { persist: true })

// @ts-expect-error getTheme takes no arguments
window.stx?.getTheme("nord")

void version
void current
