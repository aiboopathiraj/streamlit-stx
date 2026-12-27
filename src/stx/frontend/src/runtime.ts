import type {
  FrontendRenderer,
  FrontendRendererArgs,
} from "@streamlit/component-v2-lib"

/**
 * Tiny client runtime mounted by `stx.setup()`.
 *
 * - Synchronizes the Python-requested initial theme into browser storage.
 * - Broadcasts `stx:theme-change` so every mounted kit component restyles
 *   immediately (zero Streamlit reruns, zero network requests).
 * - Only re-applies a Python theme when `stx.setup(theme=...)` changes, or when
 *   `force=True`, so a client-side pick is not overwritten on every rerun.
 */

type RuntimeData = {
  theme?: string | null
  force?: boolean
  storageKey?: string
  persist?: boolean
}

const DEFAULT_STORAGE_KEY = "stx-theme"
const VERSION = "1.2.0"

let current: { storageKey: string; persist: boolean } = {
  storageKey: DEFAULT_STORAGE_KEY,
  persist: true,
}

function storage(data?: RuntimeData): Storage | null {
  try {
    const persist = data?.persist !== false
    return persist ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

function read(data: RuntimeData | undefined, key: string): string | null {
  try {
    return storage(data)?.getItem(key) ?? null
  } catch {
    return null
  }
}

function write(data: RuntimeData | undefined, key: string, value: string): void {
  try {
    storage(data)?.setItem(key, value)
  } catch {
    /* storage may be unavailable in sandboxed hosts */
  }
}

function dispatchTheme(theme: string): void {
  window.dispatchEvent(new CustomEvent("stx:theme-change", { detail: { theme } }))
}

function installGlobal(): void {
  const w = window as unknown as {
    stx?: {
      version: string
      getTheme: () => string | null
      setTheme: (name: string, options?: { force?: boolean }) => void
    }
  }
  if (w.stx && w.stx.version === VERSION) return
  w.stx = {
    version: VERSION,
    getTheme: () => {
      try {
        return storage(current)?.getItem(current.storageKey) ?? null
      } catch {
        return null
      }
    },
    setTheme: (name: string, options?: { force?: boolean }) => {
      const value = String(name)
      write(current, current.storageKey, value)
      if (options?.force) write(current, `${current.storageKey}:setup`, value)
      dispatchTheme(value)
    },
  }
}

const runtime: FrontendRenderer = (args: FrontendRendererArgs) => {
  installGlobal()
  const data = ((args.data ?? {}) as RuntimeData) || {}
  current = {
    storageKey: data.storageKey || DEFAULT_STORAGE_KEY,
    persist: data.persist !== false,
  }

  const key = current.storageKey
  const setupKey = `${key}:setup`
  const theme = typeof data.theme === "string" && data.theme ? data.theme : null

  if (theme) {
    const lastSetup = read(data, setupKey)
    const force = Boolean(data.force)
    if (force || lastSetup !== theme) {
      write(data, setupKey, theme)
      write(data, key, theme)
      dispatchTheme(theme)
    } else {
      // Keep components in sync with whatever is stored (e.g. first mount).
      const stored = read(data, key)
      if (stored) dispatchTheme(stored)
      else {
        write(data, key, theme)
        dispatchTheme(theme)
      }
    }
  } else {
    const stored = read(data, key)
    if (stored) dispatchTheme(stored)
  }
  return () => undefined
}

export default runtime
