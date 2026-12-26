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
const FALLBACK_THEME = "light"

function storageKey(config?: Partial<ThemeConfig> | null): string {
  return config?.storageKey || "stx-theme"
}

export function normalizeTheme(name: unknown): string {
  if (typeof name === "string" && name in THEME_MAP) return name
  return FALLBACK_THEME
}

export function readStoredTheme(config?: Partial<ThemeConfig> | null): string | null {
  try {
    const persist = config?.persist !== false
    const store = persist ? window.localStorage : window.sessionStorage
    const value = store.getItem(storageKey(config))
    return value && value in THEME_MAP ? value : null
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

const ThemeContext = createContext<{ theme: string; setTheme: (name: string) => void }>({
  theme: FALLBACK_THEME,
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
  const [theme, setThemeState] = useState<string>(() => resolveInitialTheme(config))
  const key = storageKey(config)
  const persist = config?.persist !== false

  useEffect(() => {
    function onThemeEvent(event: Event) {
      const detail = (event as CustomEvent<{ theme?: string }>).detail
      if (detail?.theme && detail.theme in THEME_MAP) setThemeState(detail.theme)
    }
    function onStorage(event: StorageEvent) {
      if (event.key === key && event.newValue && event.newValue in THEME_MAP) {
        setThemeState(event.newValue)
      }
    }
    window.addEventListener(THEME_EVENT, onThemeEvent)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener(THEME_EVENT, onThemeEvent)
      window.removeEventListener("storage", onStorage)
    }
  }, [key])

  const setTheme = useCallback(
    (name: string) => {
      setThemeClient(name, { defaultTheme: config?.defaultTheme, persist, storageKey: key })
    },
    [config?.defaultTheme, persist, key],
  )

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
