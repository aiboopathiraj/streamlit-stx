/// <reference path="../types/window-stx.d.ts" />

import type {
  FrontendRenderer,
  FrontendRendererArgs,
} from "@streamlit/component-v2-lib"
import { syncNativeTheme } from "./lib/nativeTheme"
import { installHostStyleFixes } from "./lib/host"

/**
 * Tiny client runtime mounted by `stx.setup()`.
 *
 * - Synchronizes the Python-requested initial theme into browser storage.
 * - Broadcasts `stx:theme-change` so every mounted kit component restyles
 *   immediately (zero Streamlit reruns, zero network requests).
 * - Only re-applies a Python theme when `stx.setup(theme=...)` changes, or when
 *   `force=True`, so a client-side pick is not overwritten on every rerun.
 * - Synchronises native Streamlit chrome with the effective theme (`"system"`
 *   follows the OS live; explicit themes override the OS).
 */

type RuntimeData = {
  theme?: string | null
  force?: boolean
  storageKey?: string
  persist?: boolean
}

const DEFAULT_STORAGE_KEY = "stx-theme"
const VERSION = "1.5.2"

let current: { storageKey: string; persist: boolean } = {
  storageKey: DEFAULT_STORAGE_KEY,
  persist: true,
}
let currentPreference: string | null = null

function syncNative(preference: string | null): void {
  // Keep the synergy with native Streamlit chrome; no-op without a native page.
  void syncNativeTheme(preference ?? "light")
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
  installHostStyleFixes()
  if (window.stx && window.stx.version === VERSION) return
  const api: StxGlobal = {
    version: VERSION,
    getTheme: () => {
      try {
        return storage(current)?.getItem(current.storageKey) ?? null
      } catch {
        return null
      }
    },
    setTheme: (name: string, options?: StxSetThemeOptions) => {
      const raw = String(name)
      const value = raw.trim().toLowerCase() === "system" ? "system" : raw
      currentPreference = value
      write(current, current.storageKey, value)
      if (options?.force) write(current, `${current.storageKey}:setup`, value)
      dispatchTheme(value)
      syncNative(value)
    },
  }
  window.stx = api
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
      currentPreference = theme
      dispatchTheme(theme)
    } else {
      // Keep components in sync with whatever is stored (e.g. first mount).
      const stored = read(data, key)
      if (stored) {
        currentPreference = stored
        dispatchTheme(stored)
      } else {
        write(data, key, theme)
        currentPreference = theme
        dispatchTheme(theme)
      }
    }
  } else {
    const stored = read(data, key)
    if (stored) {
      currentPreference = stored
      dispatchTheme(stored)
    } else {
      currentPreference = "light"
    }
  }
  syncNative(currentPreference)
  return () => undefined
}

export default runtime
