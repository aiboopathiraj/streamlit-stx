import { THEME_MODES } from "../generated/themeModes"

/**
 * Synchronise native Streamlit chrome with the selected stx theme.
 *
 * Native Streamlit 1.69 follows the OS when its active theme is
 * "Use system setting" (or "Custom Theme Auto" for dual `[theme.light]` /
 * `[theme.dark]` config). For an explicit stx theme we:
 *
 *   1. make sure native Streamlit is in its System/Auto slot (if the user had
 *      previously pinned native Light/Dark, reset it through Streamlit's own
 *      main-menu theme radio without leaving the menu visible), then
 *   2. temporarily override `window.matchMedia("(prefers-color-scheme: dark)")`
 *      to report the requested mode and dispatch `afterprint`, which is the
 *      event native Streamlit's theme provider listens to.
 *
 * In `"system"` mode the override is removed and native follows the OS live.
 * A static `[theme]` config pins native chrome to that config (Streamlit shows
 * no theme radio in that case), so it cannot be overridden from the browser;
 * that limitation is documented in docs/theming.md.
 */

export type NativeThemeMode = "light" | "dark" | "system"

const DARK_QUERY = "(prefers-color-scheme: dark)"
const MENU_BUTTON = '[data-testid="stMainMenuButton"]'
const SYSTEM_MENU_ITEM = '[data-testid="stMainMenuItem-theme-System"]'
const MENU_POPOVER = '[data-testid="stMainMenuPopover"]'
const NATIVE_KEY_PREFIX = "stActiveTheme-"
const NATIVE_KEY_SUFFIX = "-v2"

let rawMatchMedia: ((query: string) => MediaQueryList) | null = null
let rawUnbound: typeof window.matchMedia | null = null
let wrapper: typeof window.matchMedia | null = null
let overrideMode: "light" | "dark" | null = null
let lastAppliedMode: NativeThemeMode | null = null
let requestedMode: NativeThemeMode | null = null
let syncSeq = 0
let queue: Promise<void> = Promise.resolve()
let resetPromise: Promise<boolean> | null = null
let systemMedia: MediaQueryList | null = null
let systemListener: (() => void) | null = null

function rawMatcher(): ((query: string) => MediaQueryList) | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null
  if (wrapper && window.matchMedia === wrapper) return rawMatchMedia
  // Capture (or re-capture in tests) the host implementation before wrapping.
  rawUnbound = window.matchMedia
  rawMatchMedia = window.matchMedia.bind(window)
  return rawMatchMedia
}

export function systemPrefersDark(): boolean {
  const raw = rawMatcher()
  return raw ? raw(DARK_QUERY).matches : false
}

export function getSystemMediaQuery(): MediaQueryList | null {
  const raw = rawMatcher()
  return raw ? raw(DARK_QUERY) : null
}

export function themeModeFor(preference: string): NativeThemeMode {
  if (preference === "system") return "system"
  return THEME_MODES[preference] ?? "light"
}

function isStreamlitPage(): boolean {
  return typeof document !== "undefined" && document.querySelector(".stApp") !== null
}

function nativeKey(): string {
  return `${NATIVE_KEY_PREFIX}${window.location.pathname}${NATIVE_KEY_SUFFIX}`
}

function readNativeSelection(): string | null {
  try {
    const raw = window.localStorage.getItem(nativeKey())
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return typeof parsed === "string" ? parsed : null
  } catch {
    return null
  }
}

function writeNativeSelection(value: "System" | "Light" | "Dark"): void {
  try {
    window.localStorage.setItem(nativeKey(), JSON.stringify(value))
  } catch {
    /* storage may be unavailable */
  }
}

function needsNativeReset(): boolean {
  const stored = readNativeSelection()
  return stored === "Light" || stored === "Dark"
}

function makeOverrideQuery(
  original: MediaQueryList,
  query: string,
  mode: "light" | "dark",
): MediaQueryList {
  const normalized = query.replace(/\s+/g, " ").trim().toLowerCase()
  let matches: boolean | null = null
  if (normalized.includes("prefers-color-scheme: dark")) matches = mode === "dark"
  else if (normalized.includes("prefers-color-scheme: light")) matches = mode === "light"
  if (matches === null || matches === original.matches) return original
  return {
    media: original.media,
    matches,
    onchange: original.onchange,
    addEventListener: original.addEventListener.bind(original),
    removeEventListener: original.removeEventListener.bind(original),
    addListener: original.addListener?.bind(original) ?? (() => undefined),
    removeListener: original.removeListener?.bind(original) ?? (() => undefined),
    dispatchEvent: original.dispatchEvent.bind(original),
  } as MediaQueryList
}

function installOverride(mode: "light" | "dark"): void {
  const raw = rawMatcher()
  if (!raw || !rawUnbound) return
  overrideMode = mode
  if (!wrapper) {
    const rawForWrapper = raw
    wrapper = ((query: string) => {
      const original = rawForWrapper(query)
      if (!overrideMode) return original
      return makeOverrideQuery(original, query, overrideMode)
    }) as typeof window.matchMedia
  }
  if (window.matchMedia !== wrapper) window.matchMedia = wrapper
}

function clearOverride(): void {
  overrideMode = null
  if (wrapper && rawUnbound && window.matchMedia === wrapper) {
    window.matchMedia = rawUnbound
  }
}

function dispatchAfterprint(): void {
  try {
    window.dispatchEvent(new Event("afterprint"))
  } catch {
    /* non-DOM environment */
  }
}

function ensureSystemListener(): void {
  const raw = rawMatcher()
  if (!raw || systemListener) return
  const media = raw(DARK_QUERY)
  const listener = () => {
    if (!overrideMode) return
    // Native Streamlit also listens for OS changes and flips to the new OS
    // value. Re-assert the explicit override after its own handler has run.
    window.setTimeout(() => {
      if (overrideMode) dispatchAfterprint()
    }, 0)
  }
  if (typeof media.addEventListener === "function") {
    media.addEventListener("change", listener)
  } else {
    media.addListener?.(listener)
  }
  systemMedia = media
  systemListener = listener
}

function waitForElement(selector: string, timeoutMs: number): Promise<HTMLElement | null> {
  const existing = document.querySelector<HTMLElement>(selector)
  if (existing) return Promise.resolve(existing)
  return new Promise((resolve) => {
    const started = Date.now()
    const timer = window.setInterval(() => {
      const element = document.querySelector<HTMLElement>(selector)
      if (element) {
        window.clearInterval(timer)
        resolve(element)
      } else if (Date.now() - started >= timeoutMs) {
        window.clearInterval(timer)
        resolve(null)
      }
    }, 10)
  })
}

async function waitForNativeSystem(timeoutMs: number): Promise<boolean> {
  if (readNativeSelection() === "System") return true
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 10))
    if (readNativeSelection() === "System") return true
  }
  return readNativeSelection() === "System"
}

async function closeMenu(button: HTMLElement, openedHere: boolean): Promise<void> {
  await new Promise<void>((resolve) => window.setTimeout(resolve, 0))
  if (!document.querySelector(MENU_POPOVER)) return
  if (openedHere) button.click()
  else window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
  await new Promise<void>((resolve) => window.setTimeout(resolve, 0))
  if (document.querySelector(MENU_POPOVER)) {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
  }
}

async function resetNativeToSystem(): Promise<boolean> {
  if (!needsNativeReset()) return true
  if (typeof document === "undefined") return false

  const button = await waitForElement(MENU_BUTTON, 600)
  if (!button) {
    // Toolbar hidden / embedded: at least make the next load start in System.
    writeNativeSelection("System")
    return false
  }

  // Keep the programmatic menu interaction invisible (it lasts a few frames).
  const style = document.createElement("style")
  style.textContent = `${MENU_POPOVER}{visibility:hidden !important;opacity:0 !important;pointer-events:none !important;}`
  document.head.appendChild(style)
  let openedHere = false
  try {
    let item = document.querySelector<HTMLElement>(SYSTEM_MENU_ITEM)
    if (!item) {
      button.click()
      openedHere = true
      item = await waitForElement(SYSTEM_MENU_ITEM, 350)
    }
    if (!item) {
      // Static `[theme]` config (or a custom menu without theme radios). Keep
      // storage best-effort so a later load starts from System.
      writeNativeSelection("System")
      await closeMenu(button, openedHere)
      return false
    }
    item.click()
    const becameSystem = await waitForNativeSystem(150)
    await closeMenu(button, openedHere)
    return becameSystem
  } finally {
    style.remove()
  }
}

function ensureNativeReset(): Promise<boolean> {
  if (!needsNativeReset()) return Promise.resolve(true)
  if (!resetPromise) {
    resetPromise = resetNativeToSystem().finally(() => {
      resetPromise = null
    })
  }
  return resetPromise
}

/**
 * Apply the effective stx theme preference to native Streamlit chrome.
 * Safe to call repeatedly; only changes the DOM when needed.
 */
export function syncNativeTheme(preference: string): Promise<void> {
  const mode = themeModeFor(preference)
  if (!isStreamlitPage() || !rawMatcher()) return Promise.resolve()
  ensureSystemListener()
  const desiredOverride = mode === "system" ? null : mode
  if (
    mode === requestedMode &&
    mode === lastAppliedMode &&
    overrideMode === desiredOverride &&
    !needsNativeReset()
  ) {
    return Promise.resolve()
  }
  requestedMode = mode
  const seq = ++syncSeq
  const task = async (): Promise<void> => {
    if (seq !== syncSeq) return
    if (mode === "system") clearOverride()
    else installOverride(mode)
    if (needsNativeReset()) {
      await ensureNativeReset()
      if (seq !== syncSeq) return
      if (mode === "system") clearOverride()
      else installOverride(mode)
    }
    dispatchAfterprint()
    if (seq === syncSeq) lastAppliedMode = mode
  }
  const run = queue.then(task, task)
  queue = run.catch(() => undefined)
  return run
}

/** Test-only reset of module state; not part of the public `window.stx` API. */
export function resetNativeThemeForTests(): void {
  clearOverride()
  if (systemMedia && systemListener) {
    if (typeof systemMedia.removeEventListener === "function") {
      systemMedia.removeEventListener("change", systemListener)
    } else {
      systemMedia.removeListener?.(systemListener)
    }
  }
  systemMedia = null
  systemListener = null
  rawMatchMedia = null
  rawUnbound = null
  wrapper = null
  overrideMode = null
  lastAppliedMode = null
  requestedMode = null
  syncSeq = 0
  queue = Promise.resolve()
  resetPromise = null
  if (typeof window !== "undefined") delete (window as unknown as { stx?: unknown }).stx
}
