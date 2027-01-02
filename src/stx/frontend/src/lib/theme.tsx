import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { THEME_MAP } from "@/generated/themes"
import { getSystemMediaQuery, syncNativeTheme, systemPrefersDark } from "@/lib/nativeTheme"

export type ThemeConfig = {
  defaultTheme: string
  persist: boolean
  storageKey?: string
}

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  defaultTheme: "light",
  persist: true,
  storageKey: "stx-theme",
}

export const THEME_EVENT = "stx:theme-change"
/** Reserved selector for "follow the operating system light/dark preference". */
export const SYSTEM_THEME = "system"
const FALLBACK_THEME = "light"

export type ThemePreference = string

export function isThemeSelection(name: unknown): name is string {
  return typeof name === "string" && (name === SYSTEM_THEME || name in THEME_MAP)
}

function storageKey(config?: Partial<ThemeConfig> | null): string {
  return config?.storageKey || "stx-theme"
}

export function normalizeTheme(name: unknown): string {
  if (typeof name === "string" && (name === SYSTEM_THEME || name in THEME_MAP)) return name
  return FALLBACK_THEME
}

/** Resolve the raw preference (possibly `"system"`) to a bundled theme name. */
export function resolveThemeName(preference: string, prefersDark?: boolean): string {
  if (preference === SYSTEM_THEME) {
    const dark = prefersDark ?? systemPrefersDark()
    return dark ? "dark" : "light"
  }
  return normalizeTheme(preference)
}

export function readStoredTheme(config?: Partial<ThemeConfig> | null): string | null {
  try {
    const persist = config?.persist !== false
    const store = persist ? window.localStorage : window.sessionStorage
    const value = store.getItem(storageKey(config))
    return isThemeSelection(value) ? value : null
  } catch {
    return null
  }
}

export function writeStoredTheme(name: string, config?: Partial<ThemeConfig> | null): void {
  try {
    const persist = config?.persist !== false
    const store = persist ? window.localStorage : window.sessionStorage
    store.setItem(storageKey(config), normalizeTheme(name))
  } catch {
    /* storage may be unavailable in sandboxed hosts */
  }
}

export function emitThemeChange(name: string): void {
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: normalizeTheme(name) } }))
}

/** Client-side theme switch. Delegates to the runtime when present. */
export function setThemeClient(name: string, config?: Partial<ThemeConfig> | null): string {
  const theme = normalizeTheme(name)
  const runtime = (window as unknown as { stx?: { setTheme?: (n: string) => void } }).stx
  if (runtime && typeof runtime.setTheme === "function") {
    runtime.setTheme(theme)
  } else {
    writeStoredTheme(theme, config)
    emitThemeChange(theme)
  }
  return theme
}

export function resolveInitialTheme(config?: Partial<ThemeConfig> | null): string {
  const fallback = normalizeTheme(config?.defaultTheme)
  const stored = readStoredTheme(config)
  return stored ?? fallback
}

type ThemeContextValue = {
  /** Resolved bundled theme name used for rendering (`light`/`dark`/palette). */
  theme: string
  /** Raw preference, which may be the reserved `"system"` selector. */
  preference: string
  setTheme: (name: string) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: FALLBACK_THEME,
  preference: FALLBACK_THEME,
  setTheme: () => undefined,
})

export function useTheme() {
  return useContext(ThemeContext)
}

export function ThemeProvider({
  config,
  children,
}: {
  config?: Partial<ThemeConfig> | null
  children: ReactNode
}) {
  const [preference, setPreference] = useState<string>(() => resolveInitialTheme(config))
  const [systemDark, setSystemDark] = useState<boolean>(() => systemPrefersDark())
  const key = storageKey(config)
  const persist = config?.persist !== false

  useEffect(() => {
    const media = getSystemMediaQuery()
    if (!media) return
    function onSystemChange(event: MediaQueryListEvent) {
      setSystemDark(Boolean(event.matches))
    }
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onSystemChange)
      return () => media.removeEventListener("change", onSystemChange)
    }
    // Safari < 14 fallback.
    const legacy = media as MediaQueryList & {
      addListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void
      removeListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void
    }
    legacy.addListener?.(onSystemChange)
    return () => legacy.removeListener?.(onSystemChange)
  }, [])

  useEffect(() => {
    function onThemeEvent(event: Event) {
      const next = (event as CustomEvent<{ theme?: string }>).detail?.theme
      if (isThemeSelection(next)) setPreference(next)
    }
    function onStorage(event: StorageEvent) {
      if (event.key === key && isThemeSelection(event.newValue)) {
        setPreference(event.newValue)
      }
    }
    window.addEventListener(THEME_EVENT, onThemeEvent)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener(THEME_EVENT, onThemeEvent)
      window.removeEventListener("storage", onStorage)
    }
  }, [key])

  useEffect(() => {
    void syncNativeTheme(preference)
  }, [preference])

  const setTheme = useCallback(
    (name: string) => {
      setThemeClient(name, { defaultTheme: config?.defaultTheme, persist, storageKey: key })
    },
    [config?.defaultTheme, persist, key],
  )

  const theme = resolveThemeName(preference, systemDark)
  const value = useMemo(() => ({ theme, preference, setTheme }), [theme, preference, setTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
