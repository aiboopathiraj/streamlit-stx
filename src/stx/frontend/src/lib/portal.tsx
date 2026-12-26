import { createContext, useContext } from "react"

/**
 * Container element inside the component's ShadowRoot that portaled overlays
 * (dialogs, popovers, select menus, toasts) render into. Because it lives
 * inside `.stx-root`, all theme CSS variables and compiled Tailwind styles
 * apply to portaled content without leaking into Streamlit's main page.
 */
export const PortalContext = createContext<HTMLElement | null>(null)

export function usePortalContainer(): HTMLElement | null {
  return useContext(PortalContext)
}
