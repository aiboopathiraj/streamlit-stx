import { beforeEach, describe, expect, it, vi } from "vitest"
import runtime from "@/runtime"
import { THEME_EVENT } from "@/lib/theme"
import { getStx, onStxThemeChange } from "../types/stx-client"

type RuntimeWindow = {
  stx?: {
    version: string
    getTheme: () => string | null
    setTheme: (name: string, options?: { force?: boolean }) => void
  }
}

type RuntimeData = {
  theme?: string | null
  force?: boolean
  persist?: boolean
  storageKey?: string
}

function run(data: RuntimeData) {
  const args = {
    data,
    key: "runtime-key",
    parentElement: document.createElement("div"),
    setStateValue: vi.fn(),
    setTriggerValue: vi.fn(),
  }
  return runtime(args as never)
}

function captureThemeEvents(): { events: string[]; stop: () => void } {
  const events: string[] = []
  const listener = (event: Event) => {
    events.push((event as CustomEvent<{ theme: string }>).detail.theme)
  }
  window.addEventListener(THEME_EVENT, listener)
  return { events, stop: () => window.removeEventListener(THEME_EVENT, listener) }
}

beforeEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
  delete (window as unknown as RuntimeWindow).stx
})

describe("theme runtime (runtime.ts)", () => {
  it("installs window.stx and applies the initial theme", () => {
    const { events, stop } = captureThemeEvents()
    const cleanup = run({ theme: "nord", persist: true, storageKey: "stx-theme" })
    expect(typeof cleanup).toBe("function")
    const api = (window as unknown as RuntimeWindow).stx!
    expect(api.version).toBe("1.5.0")
    expect(api.getTheme()).toBe("nord")
    expect(window.localStorage.getItem("stx-theme")).toBe("nord")
    expect(window.localStorage.getItem("stx-theme:setup")).toBe("nord")
    expect(events).toEqual(["nord"])
    stop()
  })

  it("does not overwrite a client-side pick when the setup theme is unchanged", () => {
    const { events, stop } = captureThemeEvents()
    run({ theme: "nord" })
    expect(events).toEqual(["nord"])
    // User picks dracula client-side (e.g. via the theme picker or window.stx).
    window.localStorage.setItem("stx-theme", "dracula")
    run({ theme: "nord" })
    expect(events).toEqual(["nord", "dracula"])
    expect(window.localStorage.getItem("stx-theme")).toBe("dracula")
    stop()
  })

  it("applies a changed setup theme", () => {
    const { events, stop } = captureThemeEvents()
    run({ theme: "nord" })
    window.localStorage.setItem("stx-theme", "dracula")
    run({ theme: "gruvbox" })
    expect(window.localStorage.getItem("stx-theme")).toBe("gruvbox")
    expect(window.localStorage.getItem("stx-theme:setup")).toBe("gruvbox")
    expect(events).toEqual(["nord", "gruvbox"])
    stop()
  })

  it("force=True re-applies the same setup theme over a client pick", () => {
    const { events, stop } = captureThemeEvents()
    run({ theme: "nord" })
    window.localStorage.setItem("stx-theme", "dracula")
    run({ theme: "nord", force: true })
    expect(window.localStorage.getItem("stx-theme")).toBe("nord")
    expect(events).toEqual(["nord", "nord"])
    stop()
  })

  it("applies the explicit theme once when the stored setup marker is missing", () => {
    const { events, stop } = captureThemeEvents()
    window.localStorage.setItem("stx-theme", "dracula")
    run({ theme: "nord" })
    // No setup marker means this setup theme has never been applied before.
    expect(events).toEqual(["nord"])
    expect(window.localStorage.getItem("stx-theme")).toBe("nord")
    expect(window.localStorage.getItem("stx-theme:setup")).toBe("nord")
    stop()
  })

  it("with no setup theme, dispatches the stored choice and writes nothing", () => {
    let captured = captureThemeEvents()
    run({ theme: null })
    expect(captured.events).toEqual([])
    captured.stop()

    window.localStorage.setItem("stx-theme", "ocean")
    captured = captureThemeEvents()
    run({})
    expect(captured.events).toEqual(["ocean"])
    expect(window.localStorage.getItem("stx-theme:setup")).toBeNull()
    captured.stop()
  })

  it("honours persist=false and custom storage keys", () => {
    const { events, stop } = captureThemeEvents()
    run({ theme: "nord", persist: false, storageKey: "team-theme" })
    expect(window.sessionStorage.getItem("team-theme")).toBe("nord")
    expect(window.sessionStorage.getItem("team-theme:setup")).toBe("nord")
    expect(window.localStorage.getItem("team-theme")).toBeNull()
    expect((window as unknown as RuntimeWindow).stx!.getTheme()).toBe("nord")
    expect(events).toEqual(["nord"])
    stop()
  })

  it("remembers the full theme name when it is used as the default", () => {
    run({ theme: "dracula" })
    expect(window.localStorage.getItem("stx-theme:setup")).toBe("dracula")
    run({ theme: "dracula" })
    expect(window.localStorage.getItem("stx-theme")).toBe("dracula")
  })

  it("window.stx.setTheme writes storage and dispatches; force records setup", () => {
    const { events, stop } = captureThemeEvents()
    run({ theme: "nord" })
    const api = (window as unknown as RuntimeWindow).stx!
    api.setTheme("ocean")
    expect(window.localStorage.getItem("stx-theme")).toBe("ocean")
    expect(window.localStorage.getItem("stx-theme:setup")).toBe("nord")
    expect(events).toEqual(["nord", "ocean"])

    api.setTheme("forest", { force: true })
    expect(window.localStorage.getItem("stx-theme")).toBe("forest")
    expect(window.localStorage.getItem("stx-theme:setup")).toBe("forest")
    expect(events).toEqual(["nord", "ocean", "forest"])
    stop()
  })

  it("routes window.stx.setTheme to the most recently mounted storage target", () => {
    run({ theme: "nord", storageKey: "first" })
    run({ theme: "nord", persist: false, storageKey: "second" })
    const api = (window as unknown as RuntimeWindow).stx!
    api.setTheme("dracula")
    expect(window.sessionStorage.getItem("second")).toBe("dracula")
    expect(window.localStorage.getItem("first")).toBe("nord")
    expect(api.getTheme()).toBe("dracula")
  })

  it("stores the reserved system preference verbatim and round-trips it", () => {
    const { events, stop } = captureThemeEvents()
    run({ theme: "system", persist: true, storageKey: "stx-theme" })
    const api = (window as unknown as RuntimeWindow).stx!
    expect(api.getTheme()).toBe("system")
    expect(window.localStorage.getItem("stx-theme")).toBe("system")
    expect(window.localStorage.getItem("stx-theme:setup")).toBe("system")
    expect(events).toEqual(["system"])

    api.setTheme(" System ")
    expect(api.getTheme()).toBe("system")
    expect(window.localStorage.getItem("stx-theme")).toBe("system")
    expect(events).toEqual(["system", "system"])
    stop()
  })

  it("keeps a single global runtime object across mounts", () => {
    run({ theme: "nord" })
    const first = (window as unknown as RuntimeWindow).stx
    run({ theme: "dracula" })
    expect((window as unknown as RuntimeWindow).stx).toBe(first)
  })

  it("survives storage being unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    expect(() => run({ theme: "nord", force: true })).not.toThrow()
    const api = (window as unknown as RuntimeWindow).stx!
    expect(api.getTheme()).toBeNull()
    expect(() => api.setTheme("dracula")).not.toThrow()
  })

  it("returns a cleanup function from every mount", () => {
    const first = run({ theme: "nord" })
    const second = run({})
    expect(typeof first === "function" ? first() : undefined).toBeUndefined()
    expect(typeof second === "function" ? second() : undefined).toBeUndefined()
  })
})

describe("stx-client helpers", () => {
  it("getStx throws a clear error before the runtime mounts", () => {
    expect(() => getStx()).toThrow(/streamlit-stx runtime is not mounted yet/)
  })

  it("getStx returns the mounted runtime and supports force", () => {
    run({ theme: "nord" })
    const api = getStx()
    expect(api).toBe(window.stx)
    expect(api.getTheme()).toBe("nord")
    api.setTheme("dracula", { force: true })
    expect(api.getTheme()).toBe("dracula")
    expect(window.localStorage.getItem("stx-theme:setup")).toBe("dracula")
  })

  it("onStxThemeChange delivers detail/event and unsubscribes", () => {
    run({ theme: "nord" })
    const seen: Array<{ theme: string; type: string }> = []
    const stop = onStxThemeChange((detail, event) => {
      seen.push({ theme: detail.theme, type: event.type })
    })
    window.stx?.setTheme("forest")
    expect(seen).toEqual([{ theme: "forest", type: THEME_EVENT }])
    stop()
    window.stx?.setTheme("ocean")
    expect(seen).toEqual([{ theme: "forest", type: THEME_EVENT }])
  })
})
