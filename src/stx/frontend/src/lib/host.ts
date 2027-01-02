const HOST_STYLE_ID = "stx-host-scroll-fix"

/**
 * Streamlit renders Components V2 inside a shadow root and positions `.stApp`
 * absolutely against the initial containing block. Radix modal layers use
 * `react-remove-scroll`, which injects `body[data-scroll-locked] { position:
 * relative !important }` into the host document while a select/dialog is open.
 * Streamlit's body has zero height, so making it the containing block collapses
 * `.stApp` to 0px and leaves a blank white page. Keep the body static while
 * scroll-locked; the lock's overflow/pointer behavior still applies.
 */
export function installHostStyleFixes(): void {
  if (typeof document === "undefined") return
  if (document.getElementById(HOST_STYLE_ID)) return
  const style = document.createElement("style")
  style.id = HOST_STYLE_ID
  style.textContent = "html body[data-scroll-locked]{position:static !important;}"
  document.head.appendChild(style)
}
