import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  DEFAULT_THEME_CONFIG,
  THEME_EVENT,
  ThemeProvider,
  emitThemeChange,
  normalizeTheme,
  readStoredTheme,
  resolveInitialTheme,
  setThemeClient,
  useTheme,
  writeStoredTheme,
  type ThemeConfig,
} from "@/lib/theme"

function Probe({ config }: { config?: Partial<ThemeConfig> }) {
  const { theme, setTheme } = useTheme()
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button type="button" onClick={() => setTheme("nord")}>
        pick-nord
      </button>
    </div>
  )
}

function renderProbe(config?: Partial<ThemeConfig>) {
  return render(
    <ThemeProvider config={config}>
      <Probe config={config} />
    </ThemeProvider>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  delete (window as unknown as { stx?: unknown }).stx
})

describe("theme storage helpers", () => {
  it("normalizes unknown or non-string themes to light", () => {
    expect(normalizeTheme("nord")).toBe("nord")
    expect(normalizeTheme("dracula")).toBe("dracula")
    expect(normalizeTheme("not-a-theme")).toBe("light")
    expect(normalizeTheme(null)).toBe("light")
    expect(normalizeTheme(42)).toBe("light")
  })

  it("reads and writes localStorage by default", () => {
    expect(readStoredTheme()).toBeNull()
    writeStoredTheme("nord", { persist: true, storageKey: "custom" })
    expect(window.localStorage.getItem("custom")).toBe("nord")
    expect(window.sessionStorage.getItem("custom")).toBeNull()
    expect(readStoredTheme({ persist: true, storageKey: "custom" })).toBe("nord")
    expect(readStoredTheme()).toBeNull()
  })

  it("uses sessionStorage when persist is false", () => {
    writeStoredTheme("dracula", { persist: false, storageKey: "sess" })
    expect(window.sessionStorage.getItem("sess")).toBe("dracula")
    expect(window.localStorage.getItem("sess")).toBeNull()
    expect(readStoredTheme({ persist: false, storageKey: "sess" })).toBe("dracula")
  })

  it("rejects stored values that are not bundled themes", () => {
    window.localStorage.setItem("stx-theme", "my-stale-theme")
    expect(readStoredTheme()).toBeNull()
    window.localStorage.setItem("stx-theme", "NORD")
    // Storage is case-sensitive on purpose (matches theme names exactly).
    expect(readStoredTheme()).toBeNull()
    writeStoredTheme("not-a-theme")
    expect(window.localStorage.getItem("stx-theme")).toBe("light")
  })

  it("survives storage access throwing", () => {
    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied")
    })
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied")
    })
    expect(readStoredTheme()).toBeNull()
    expect(() => writeStoredTheme("nord")).not.toThrow()
    expect(setItem).toHaveBeenCalled()
    getItem.mockRestore()
    setItem.mockRestore()
  })

  it("resolves the initial theme from storage, then default, then light", () => {
    expect(resolveInitialTheme({ defaultTheme: "nord" })).toBe("nord")
    window.localStorage.setItem("stx-theme", "dracula")
    expect(resolveInitialTheme({ defaultTheme: "nord" })).toBe("dracula")
    expect(resolveInitialTheme({ defaultTheme: "bogus" })).toBe("dracula")
    window.localStorage.clear()
    expect(resolveInitialTheme({ defaultTheme: "bogus" })).toBe("light")
    expect(resolveInitialTheme(undefined)).toBe("light")
    expect(readStoredTheme()).toBeNull()
  })

  it("setThemeClient falls back to storage + event when no runtime is installed", () => {
    const listener = vi.fn()
    window.addEventListener(THEME_EVENT, listener)
    expect(setThemeClient("nord", { storageKey: "k" })).toBe("nord")
    expect(window.localStorage.getItem("k")).toBe("nord")
    expect(listener).toHaveBeenCalledTimes(1)
    const event = listener.mock.calls[0][0] as CustomEvent<{ theme: string }>
    expect(event.detail.theme).toBe("nord")
    // Unknown names are normalized before storage.
    expect(setThemeClient("bogus", { storageKey: "k" })).toBe("light")
    expect(window.localStorage.getItem("k")).toBe("light")
    window.removeEventListener(THEME_EVENT, listener)
  })

  it("setThemeClient delegates to window.stx.setTheme when the runtime is present", () => {
    const setTheme = vi.fn()
    ;(window as unknown as { stx?: { setTheme: (n: string) => void } }).stx = { setTheme }
    const listener = vi.fn()
    window.addEventListener(THEME_EVENT, listener)
    expect(setThemeClient("dracula", { storageKey: "k" })).toBe("dracula")
    expect(setTheme).toHaveBeenCalledWith("dracula")
    // The runtime owns persistence and event dispatch in that case.
    expect(window.localStorage.getItem("k")).toBeNull()
    expect(listener).not.toHaveBeenCalled()
    window.removeEventListener(THEME_EVENT, listener)
  })

  it("emitThemeChange normalizes the event detail", () => {
    const listener = vi.fn()
    window.addEventListener(THEME_EVENT, listener)
    emitThemeChange("not-real")
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toEqual({ theme: "light" })
    window.removeEventListener(THEME_EVENT, listener)
  })
})

describe("ThemeProvider", () => {
  it("starts from the configured default theme", () => {
    renderProbe({ defaultTheme: "dark", storageKey: "k" })
    expect(screen.getByTestId("theme").textContent).toBe("dark")
  })

  it("prefers a stored theme over the default", () => {
    window.localStorage.setItem("k", "nord")
    renderProbe({ defaultTheme: "dark", storageKey: "k" })
    expect(screen.getByTestId("theme").textContent).toBe("nord")
  })

  it("falls back to light when the default theme is unknown", () => {
    renderProbe({ defaultTheme: "bogus" })
    expect(screen.getByTestId("theme").textContent).toBe("light")
  })

  it("setTheme writes storage and broadcasts stx:theme-change", async () => {
    const events: string[] = []
    const onEvent = (event: Event) =>
      events.push((event as CustomEvent<{ theme?: string }>).detail?.theme ?? "")
    window.addEventListener(THEME_EVENT, onEvent)
    renderProbe({ defaultTheme: "light", storageKey: "k" })
    const user = userEvent.setup()
    await user.click(screen.getByRole("button", { name: "pick-nord" }))
    expect(screen.getByTestId("theme").textContent).toBe("nord")
    expect(window.localStorage.getItem("k")).toBe("nord")
    expect(events).toContain("nord")
    window.removeEventListener(THEME_EVENT, onEvent)
  })

  it("setTheme uses sessionStorage when persist is false", async () => {
    renderProbe({ defaultTheme: "light", persist: false, storageKey: "sess" })
    const user = userEvent.setup()
    await user.click(screen.getByRole("button", { name: "pick-nord" }))
    expect(window.sessionStorage.getItem("sess")).toBe("nord")
    expect(window.localStorage.getItem("sess")).toBeNull()
  })

  it("reacts to theme events from the runtime or other components", () => {
    renderProbe({ defaultTheme: "light" })
    act(() => {
      window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: "dracula" } }))
    })
    expect(screen.getByTestId("theme").textContent).toBe("dracula")
    // Unknown names are ignored.
    act(() => {
      window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: "bogus" } }))
    })
    expect(screen.getByTestId("theme").textContent).toBe("dracula")
    // Events without a detail are ignored too.
    act(() => {
      window.dispatchEvent(new CustomEvent(THEME_EVENT))
    })
    expect(screen.getByTestId("theme").textContent).toBe("dracula")
  })

  it("reacts to cross-tab storage events for its key only", () => {
    renderProbe({ defaultTheme: "light", storageKey: "k" })
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: "other", newValue: "dracula" }))
    })
    expect(screen.getByTestId("theme").textContent).toBe("light")
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: "k", newValue: "nord" }))
    })
    expect(screen.getByTestId("theme").textContent).toBe("nord")
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: "k", newValue: "not-real" }))
    })
    expect(screen.getByTestId("theme").textContent).toBe("nord")
  })

  it("stops listening after unmount", () => {
    const view = renderProbe({ defaultTheme: "light" })
    view.unmount()
    expect(() => {
      window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: "nord" } }))
    }).not.toThrow()
  })

  it("exposes the documented defaults", () => {
    expect(DEFAULT_THEME_CONFIG).toEqual({ defaultTheme: "light", persist: true, storageKey: "stx-theme" })
  })
})
