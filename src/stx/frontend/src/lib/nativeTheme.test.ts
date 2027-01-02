import { afterEach, beforeEach, describe, expect, it } from "vitest"
import {
  getSystemMediaQuery,
  resetNativeThemeForTests,
  syncNativeTheme,
  systemPrefersDark,
  themeModeFor,
} from "@/lib/nativeTheme"
import { installMatchMedia, restoreMatchMedia } from "@/test/media"

function mountStreamlitRoot(): void {
  document.body.innerHTML = '<div class="stApp"></div>'
}

function nativeKey(): string {
  return `stActiveTheme-${window.location.pathname}-v2`
}

function setNativeSelection(value: "System" | "Light" | "Dark"): void {
  window.localStorage.setItem(nativeKey(), JSON.stringify(value))
}

function readNativeSelection(): string | null {
  const raw = window.localStorage.getItem(nativeKey())
  return raw ? (JSON.parse(raw) as string) : null
}

function countAfterprint(): { count: () => number; stop: () => void } {
  let count = 0
  const listener = () => {
    count += 1
  }
  window.addEventListener("afterprint", listener)
  return { count: () => count, stop: () => window.removeEventListener("afterprint", listener) }
}

async function flushTimers(): Promise<void> {
  await new Promise<void>((resolve) => window.setTimeout(resolve, 10))
}

function installFakeMenu(options: { systemItem?: boolean; selfClose?: boolean } = {}) {
  const { systemItem = true, selfClose = true } = options
  const button = document.createElement("button")
  button.setAttribute("data-testid", "stMainMenuButton")
  let popover: HTMLElement | null = null
  let item: HTMLButtonElement | null = null
  const clicks = { button: 0, item: 0 }

  const removePopover = () => {
    popover?.remove()
    popover = null
    item = null
  }

  button.addEventListener("click", () => {
    clicks.button += 1
    if (popover) {
      removePopover()
      return
    }
    popover = document.createElement("div")
    popover.setAttribute("data-testid", "stMainMenuPopover")
    if (systemItem) {
      item = document.createElement("button")
      item.setAttribute("data-testid", "stMainMenuItem-theme-System")
      item.addEventListener("click", () => {
        clicks.item += 1
        setNativeSelection("System")
        if (selfClose) removePopover()
      })
      popover.appendChild(item)
    }
    document.body.appendChild(popover)
  })
  document.body.appendChild(button)
  return { button, clicks, popover: () => popover }
}

let originalMatchMedia: typeof window.matchMedia | undefined

beforeEach(() => {
  originalMatchMedia = window.matchMedia
  window.localStorage.clear()
  document.body.innerHTML = ""
})

afterEach(() => {
  resetNativeThemeForTests()
  restoreMatchMedia(originalMatchMedia)
  window.localStorage.clear()
  document.body.innerHTML = ""
})

describe("theme mode mapping", () => {
  it("maps curated and DaisyUI themes to light/dark and system to system", () => {
    expect(themeModeFor("nord")).toBe("light")
    expect(themeModeFor("dracula")).toBe("dark")
    expect(themeModeFor("supabase")).toBe("dark")
    expect(themeModeFor("system")).toBe("system")
    expect(themeModeFor("not-a-theme")).toBe("light")
  })
})

describe("native Streamlit theme synchronisation", () => {
  it("is a no-op outside a Streamlit page", async () => {
    const media = installMatchMedia(false)
    const afterprint = countAfterprint()
    await syncNativeTheme("dracula")
    expect(afterprint.count()).toBe(0)
    expect(media.rawMatchMedia).not.toHaveBeenCalled()
    expect(window.matchMedia).toBe(media.rawMatchMedia)
    afterprint.stop()
  })

  it("forces explicit dark/light via a temporary matchMedia override and afterprint", async () => {
    mountStreamlitRoot()
    const media = installMatchMedia(false)
    const afterprint = countAfterprint()
    const raw = window.matchMedia

    await syncNativeTheme("dracula")
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(true)
    expect(window.matchMedia("(prefers-color-scheme: light)").matches).toBe(false)
    expect(afterprint.count()).toBe(1)
    expect(readNativeSelection()).toBeNull()

    // Repeated sync with the same mode is deduplicated.
    await syncNativeTheme("supabase")
    expect(afterprint.count()).toBe(1)

    await syncNativeTheme("nord")
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(false)
    expect(window.matchMedia("(prefers-color-scheme: light)").matches).toBe(true)
    expect(afterprint.count()).toBe(2)

    // System restores the host matcher and lets native follow the OS.
    await syncNativeTheme("system")
    expect(window.matchMedia).toBe(raw)
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(false)
    expect(afterprint.count()).toBe(3)
    afterprint.stop()
  })

  it("re-asserts an explicit override when the OS appearance changes", async () => {
    mountStreamlitRoot()
    const media = installMatchMedia(false)
    const afterprint = countAfterprint()

    await syncNativeTheme("dracula")
    expect(afterprint.count()).toBe(1)

    media.setDark(true)
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(true)
    await flushTimers()
    expect(afterprint.count()).toBe(2)

    media.setDark(false)
    // Even though the OS is now light, the explicit dark preference wins.
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(true)
    await flushTimers()
    expect(afterprint.count()).toBe(3)

    // In System mode OS changes need no re-assertion; native handles them.
    await syncNativeTheme("system")
    const afterSystem = afterprint.count()
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(false)
    media.setDark(true)
    await flushTimers()
    expect(afterprint.count()).toBe(afterSystem)
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(true)
    afterprint.stop()
  })

  it("temporarily hides and resets a pinned native Light/Dark selection to System", async () => {
    mountStreamlitRoot()
    installMatchMedia(false)
    setNativeSelection("Light")
    const menu = installFakeMenu()
    const afterprint = countAfterprint()

    await syncNativeTheme("dracula")

    expect(menu.clicks.button).toBe(1)
    expect(menu.clicks.item).toBe(1)
    expect(readNativeSelection()).toBe("System")
    expect(menu.popover()).toBeNull()
    expect(document.head.querySelector("style")).toBeNull()
    expect(afterprint.count()).toBe(1)
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(true)
    afterprint.stop()
  })

  it("closes the native menu itself when clicking System does not close it", async () => {
    mountStreamlitRoot()
    installMatchMedia(true)
    setNativeSelection("Dark")
    const menu = installFakeMenu({ selfClose: false })
    const afterprint = countAfterprint()

    await syncNativeTheme("nord")

    expect(readNativeSelection()).toBe("System")
    expect(menu.popover()).toBeNull()
    expect(menu.clicks.button).toBe(2)
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(false)
    expect(afterprint.count()).toBe(1)
    afterprint.stop()
  })

  it("forces an already-System native theme without opening the menu", async () => {
    mountStreamlitRoot()
    installMatchMedia(false)
    setNativeSelection("System")
    const menu = installFakeMenu()
    const afterprint = countAfterprint()

    await syncNativeTheme("dracula")

    expect(menu.clicks.button).toBe(0)
    expect(menu.clicks.item).toBe(0)
    expect(readNativeSelection()).toBe("System")
    expect(afterprint.count()).toBe(1)
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(true)
    afterprint.stop()
  })

  it("degrades gracefully when Streamlit offers no theme menu item (static [theme] config)", async () => {
    mountStreamlitRoot()
    installMatchMedia(false)
    setNativeSelection("Light")
    const menu = installFakeMenu({ systemItem: false })
    const afterprint = countAfterprint()

    await syncNativeTheme("dracula")

    expect(menu.clicks.button).toBe(2)
    expect(menu.clicks.item).toBe(0)
    // Best-effort storage keeps the next load starting from System.
    expect(readNativeSelection()).toBe("System")
    expect(menu.popover()).toBeNull()
    expect(afterprint.count()).toBe(1)
    afterprint.stop()
  })

  it("uses the host media query for System state reads", () => {
    mountStreamlitRoot()
    const media = installMatchMedia(true)
    expect(systemPrefersDark()).toBe(true)
    expect(getSystemMediaQuery()).toBe(media.darkQuery)
    media.setDark(false)
    expect(systemPrefersDark()).toBe(false)
  })
})
