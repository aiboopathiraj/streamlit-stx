import { cleanup, render } from "@testing-library/react"
import { afterEach, vi } from "vitest"
import { KitApp, type KitData, type KitThemeConfig } from "@/app"

export type RenderKitOptions = {
  props?: Record<string, unknown>
  state?: Record<string, unknown>
  events?: string[]
  theme?: KitThemeConfig
  key?: string
  frontendKey?: string
}

export const DEFAULT_TEST_THEME: KitThemeConfig = {
  defaultTheme: "light",
  persist: true,
  storageKey: "stx-theme",
}

/** Render a kit component with mocked Streamlit V2 setters. */
export function renderKit(kind: string, options: RenderKitOptions = {}) {
  const setStateValue = vi.fn()
  const setTriggerValue = vi.fn()
  const payload: KitData = {
    kind,
    key: options.key ?? `_stx_${kind}_test`,
    props: options.props ?? {},
    state: options.state ?? {},
    events: options.events ?? [],
    theme: options.theme ?? DEFAULT_TEST_THEME,
  }
  const view = render(
    <KitApp
      payload={payload}
      frontendKey={options.frontendKey ?? "test-key"}
      setStateValue={setStateValue}
      setTriggerValue={setTriggerValue}
    />,
  )
  const root = () => {
    const element = view.container.querySelector<HTMLElement>("[data-stx-root]")
    if (!element) throw new Error("stx root not rendered")
    return element
  }
  return { ...view, setStateValue, setTriggerValue, payload, root }
}

/** Query inside a kit render's container (including its portal layer). */
export function q<T extends Element = HTMLElement>(container: HTMLElement, selector: string): T {
  const element = container.querySelector<T>(selector)
  if (!element) throw new Error(`No element for selector: ${selector}`)
  return element
}

export function qa<T extends Element = HTMLElement>(container: HTMLElement, selector: string): T[] {
  return Array.from(container.querySelectorAll<T>(selector))
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
  delete (window as unknown as { stx?: unknown }).stx
})
