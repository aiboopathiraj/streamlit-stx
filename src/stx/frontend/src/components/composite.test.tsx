import { act, fireEvent, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { KitApp } from "@/app"
import { resetNativeThemeForTests } from "@/lib/nativeTheme"
import { q, renderKit } from "@/test/helpers"
import { installMatchMedia, restoreMatchMedia } from "@/test/media"

const ORIGINAL_MATCH_MEDIA = window.matchMedia

afterEach(() => {
  resetNativeThemeForTests()
  restoreMatchMedia(ORIGINAL_MATCH_MEDIA)
})

describe("ThemePickerKit", () => {
  it("switches theme client-side, persists it, and emits change only when registered", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue, setStateValue } = renderKit("theme_picker", {
      events: ["change"],
      theme: { defaultTheme: "light", storageKey: "stx-theme" },
    })
    await user.click(q(container, "[data-stx-theme-picker-trigger]"))
    const search = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-theme-search]")
      if (!el) throw new Error("theme search not mounted")
      return el
    })
    await user.type(search, "dracula")
    const option = await waitFor(() => {
      const el = document.querySelector<HTMLButtonElement>('[data-stx-theme-option="dracula"]')
      if (!el) throw new Error("dracula option not found")
      return el
    })
    expect(document.querySelectorAll("[data-stx-theme-option]")).toHaveLength(1)
    await user.click(option)
    expect(window.localStorage.getItem("stx-theme")).toBe("dracula")
    expect(setTriggerValue).toHaveBeenCalledWith("change", "dracula")
    expect(setStateValue).not.toHaveBeenCalled()
    expect(container.querySelector("[data-stx-root]")?.getAttribute("data-stx-theme")).toBe("dracula")
  })

  it("does not emit change when Python did not register it", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("theme_picker", { events: [] })
    await user.click(q(container, "[data-stx-theme-picker-trigger]"))
    const option = await waitFor(() => {
      const el = document.querySelector<HTMLButtonElement>('[data-stx-theme-option="dracula"]')
      if (!el) throw new Error("dracula option not found")
      return el
    })
    await user.click(option)
    expect(window.localStorage.getItem("stx-theme")).toBe("dracula")
    expect(setTriggerValue).not.toHaveBeenCalled()
  })

  it("offers a System option that follows the OS live and stores the raw preference", async () => {
    const media = installMatchMedia(true)
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("theme_picker", {
      events: ["change"],
      theme: { defaultTheme: "light", storageKey: "stx-theme" },
    })
    await user.click(q(container, "[data-stx-theme-picker-trigger]"))
    await waitFor(() => expect(document.querySelector("[data-stx-theme-search]")).not.toBeNull())
    expect(document.querySelectorAll("[data-stx-theme-option]")).toHaveLength(67)
    const system = document.querySelector<HTMLButtonElement>('[data-stx-theme-option="system"]')!
    expect(system).toHaveAttribute("aria-pressed", "false")
    await user.click(system)

    expect(window.localStorage.getItem("stx-theme")).toBe("system")
    expect(container.querySelector("[data-stx-root]")?.getAttribute("data-stx-theme")).toBe("dark")
    expect(setTriggerValue).toHaveBeenCalledWith("change", "system")
    const trigger = q(container, "[data-stx-theme-picker-trigger]")
    expect(trigger).toHaveTextContent("System")
    expect(trigger).toHaveAttribute("aria-label", "Theme: System (Dark). Change theme")

    // OS appearance changes update the resolved theme with no rerun or new event.
    act(() => {
      media.setDark(false)
    })
    expect(container.querySelector("[data-stx-root]")?.getAttribute("data-stx-theme")).toBe("light")
    expect(trigger).toHaveAttribute("aria-label", "Theme: System (Light). Change theme")
  })

  it("hides the System row while filtering by source or search text", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("theme_picker", { events: [] })
    await user.click(q(container, "[data-stx-theme-picker-trigger]"))
    await waitFor(() => expect(document.querySelector("[data-stx-theme-search]")).not.toBeNull())
    expect(document.querySelector('[data-stx-theme-option="system"]')).not.toBeNull()

    await user.click(screen.getByRole("tab", { name: "Curated" }))
    expect(document.querySelector('[data-stx-theme-option="system"]')).toBeNull()

    await user.click(screen.getByRole("tab", { name: "All" }))
    const search = document.querySelector<HTMLInputElement>("[data-stx-theme-search]")!
    await user.type(search, "dracula")
    expect(document.querySelectorAll("[data-stx-theme-option]")).toHaveLength(1)
    expect(document.querySelector('[data-stx-theme-option="system"]')).toBeNull()
  })

  it("shows System as active when the stored preference is system", async () => {
    installMatchMedia(false)
    window.localStorage.setItem("stx-theme", "system")
    const user = userEvent.setup()
    const { container } = renderKit("theme_picker", { events: [] })
    expect(container.querySelector("[data-stx-root]")?.getAttribute("data-stx-theme")).toBe("light")
    expect(q(container, "[data-stx-theme-picker-trigger]")).toHaveAttribute(
      "aria-label",
      "Theme: System (Light). Change theme",
    )
    await user.click(q(container, "[data-stx-theme-picker-trigger]"))
    await waitFor(() => expect(document.querySelector("[data-stx-theme-search]")).not.toBeNull())
    expect(document.querySelector('[data-stx-theme-option="system"]')).toHaveAttribute("aria-pressed", "true")
    expect(document.querySelector('[data-stx-theme-option="light"]')).toHaveAttribute("aria-pressed", "false")
  })

  it("filters by source tab and shows an empty state", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("theme_picker", { events: [] })
    await user.click(q(container, "[data-stx-theme-picker-trigger]"))
    await waitFor(() => expect(document.querySelector("[data-stx-theme-search]")).not.toBeNull())
    await user.click(screen.getByRole("tab", { name: "Curated" }))
    const daisyOptions = Array.from(document.querySelectorAll<HTMLElement>("[data-stx-theme-option]"))
    expect(daisyOptions.length).toBeGreaterThan(0)
    for (const el of daisyOptions) {
      expect(["light", "dark"]).not.toContain(el.dataset.stxThemeOption)
    }
    const search = document.querySelector<HTMLInputElement>("[data-stx-theme-search]")!
    await user.type(search, "zzzz-nothing")
    expect(screen.getByText(/No themes match/)).toBeInTheDocument()
  })
})

describe("ThemeToggleKit", () => {
  it("toggles light to dark and back", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("theme_toggle", {
      events: ["change"],
      theme: { defaultTheme: "light" },
    })
    const toggle = q(container, "[data-stx-theme-toggle]")
    expect(toggle).toHaveAttribute("aria-label", "Switch to dark theme")
    await user.click(toggle)
    expect(window.localStorage.getItem("stx-theme")).toBe("dark")
    expect(container.querySelector("[data-stx-root]")?.getAttribute("data-stx-theme")).toBe("dark")
    expect(setTriggerValue).toHaveBeenLastCalledWith("change", "dark")
    await user.click(toggle)
    expect(window.localStorage.getItem("stx-theme")).toBe("light")
    expect(setTriggerValue).toHaveBeenLastCalledWith("change", "light")
  })

  it("remembers the last non-default theme on each side", async () => {
    const user = userEvent.setup()
    window.localStorage.setItem("stx-theme", "dracula")
    const { container } = renderKit("theme_toggle", {
      events: [],
      theme: { defaultTheme: "dracula" },
    })
    const toggle = q(container, "[data-stx-theme-toggle]")
    await user.click(toggle)
    expect(window.localStorage.getItem("stx-theme")).toBe("light")
    expect(window.localStorage.getItem("stx-theme:last-dark")).toBe("dracula")
    await user.click(toggle)
    expect(window.localStorage.getItem("stx-theme")).toBe("dracula")
  })

  it("toggles from System to the explicit opposite of the resolved OS mode", async () => {
    const user = userEvent.setup()
    installMatchMedia(true)
    window.localStorage.setItem("stx-theme", "system")
    const { container, setTriggerValue } = renderKit("theme_toggle", {
      events: ["change"],
      theme: { defaultTheme: "light" },
    })
    const toggle = q(container, "[data-stx-theme-toggle]")
    expect(toggle).toHaveAttribute("aria-label", "Switch to light theme")
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    expect(container.querySelector("[data-stx-root]")?.getAttribute("data-stx-theme")).toBe("dark")

    await user.click(toggle)
    expect(window.localStorage.getItem("stx-theme")).toBe("light")
    expect(window.localStorage.getItem("stx-theme:last-light")).toBeNull()
    expect(window.localStorage.getItem("stx-theme:last-dark")).toBeNull()
    expect(container.querySelector("[data-stx-root]")?.getAttribute("data-stx-theme")).toBe("light")
    expect(setTriggerValue).toHaveBeenCalledWith("change", "light")
  })

  it("toggles from System on a light OS to explicit dark", async () => {
    const user = userEvent.setup()
    installMatchMedia(false)
    window.localStorage.setItem("stx-theme", "system")
    const { container, setTriggerValue } = renderKit("theme_toggle", {
      events: ["change"],
      theme: { defaultTheme: "light" },
    })
    const toggle = q(container, "[data-stx-theme-toggle]")
    expect(toggle).toHaveAttribute("aria-label", "Switch to dark theme")
    expect(toggle).toHaveAttribute("aria-pressed", "false")

    await user.click(toggle)
    expect(window.localStorage.getItem("stx-theme")).toBe("dark")
    expect(window.localStorage.getItem("stx-theme:last-light")).toBeNull()
    expect(window.localStorage.getItem("stx-theme:last-dark")).toBeNull()
    expect(container.querySelector("[data-stx-root]")?.getAttribute("data-stx-theme")).toBe("dark")
    expect(setTriggerValue).toHaveBeenCalledWith("change", "dark")
  })

  it("does not emit a trigger when no change event is registered", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("theme_toggle", { events: [] })
    await user.click(q(container, "[data-stx-theme-toggle]"))
    expect(window.localStorage.getItem("stx-theme")).toBe("dark")
    expect(setTriggerValue).not.toHaveBeenCalled()
  })
})

describe("ToasterKit", () => {
  it("renders a single toast and dismisses it", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("toaster", {
      props: { toast: { title: "Saved", description: "Dataset uploaded", variant: "success", duration: 30 } },
    })
    expect(q(container, "[data-stx-toaster]")).toHaveAttribute("aria-live", "polite")
    expect(screen.getByRole("status")).toHaveTextContent("Saved")
    expect(screen.getByRole("status")).toHaveTextContent("Dataset uploaded")
    expect(screen.getByRole("status")).toHaveAttribute("data-stx-toast", "success")
    await user.click(screen.getByRole("button", { name: "Dismiss notification" }))
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  it("renders nothing when no toast is provided", () => {
    const { container } = renderKit("toaster", { props: {} })
    expect(container.querySelector("[data-stx-toaster]")).toBeNull()
  })

  it("auto-dismisses after the duration", async () => {
    vi.useFakeTimers()
    const { container } = renderKit("toaster", {
      props: { toasts: [{ id: "a", description: "Quick", duration: 1 }] },
    })
    expect(container.querySelector("[data-stx-toaster]")).not.toBeNull()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1100)
    })
    expect(container.querySelector("[data-stx-toaster]")).toBeNull()
  })

  it("does not restart another toast's timer when one is dismissed", () => {
    vi.useFakeTimers()
    const { container } = renderKit("toaster", {
      props: {
        toasts: [
          { id: "a", description: "First", duration: 1 },
          { id: "b", description: "Second", duration: 2 },
        ],
      },
    })
    act(() => {
      vi.advanceTimersByTime(500)
    })
    fireEvent.click(container.querySelectorAll('button[aria-label="Dismiss notification"]')[0])
    expect(screen.getAllByRole("status")).toHaveLength(1)
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(container.querySelector("[data-stx-toaster]")).toBeNull()
  })

  it("shows a new toast when a dismissed id is reused with new content", async () => {
    const user = userEvent.setup()
    const view = renderKit("toaster", {
      props: { toast: { id: "reused", description: "First message", duration: 30 } },
    })
    expect(screen.getByRole("status")).toHaveTextContent("First message")
    await user.click(screen.getByRole("button", { name: "Dismiss notification" }))
    expect(screen.queryByRole("status")).not.toBeInTheDocument()

    view.rerender(
      <KitApp
        payload={{
          ...view.payload,
          props: { toast: { id: "reused", description: "Second message", duration: 30 } },
        }}
        frontendKey="test-key"
        setStateValue={view.setStateValue}
        setTriggerValue={view.setTriggerValue}
      />,
    )
    expect(await screen.findByRole("status")).toHaveTextContent("Second message")
  })

  it("renders multiple toasts in order and uses the default variant", () => {
    const { container } = renderKit("toaster", {
      props: {
        toasts: [
          { id: "1", description: "First", duration: 30 },
          { id: "2", description: "Second", variant: "warning", duration: 30 },
        ],
      },
    })
    const toasts = Array.from(container.querySelectorAll("[data-stx-toast]"))
    expect(toasts.map((t) => t.getAttribute("data-stx-toast"))).toEqual(["default", "warning"])
    expect(toasts.map((t) => t.textContent)).toEqual([expect.stringContaining("First"), expect.stringContaining("Second")])
  })
})

describe("RerunBadgeKit", () => {
  it("shows the rerun count from Python", () => {
    const { container } = renderKit("rerun_badge", { props: { count: 7, label: "Runs" } })
    const badge = q(container, "[data-stx-rerun-badge]")
    expect(badge).toHaveAttribute("data-stx-rerun-badge", "7")
    expect(badge).toHaveTextContent("Runs")
    expect(badge).toHaveTextContent("7")
  })
})

const FILTER_FIELDS = [
  { name: "q", label: "Search", type: "text", placeholder: "Name…" },
  { name: "region", label: "Region", type: "select", options: [{ label: "US", value: "us" }, { label: "EU", value: "eu" }] },
  { name: "tags", label: "Tags", type: "chips", options: ["alpha", "beta"] },
  { name: "from", label: "From", type: "date" },
  { name: "min", label: "Minimum", type: "number" },
  { name: "only_active", label: "Only active", type: "toggle" },
]

describe("FilterBarKit", () => {
  it("edits drafts locally and commits once on Apply", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("filter_bar", {
      props: { title: "Orders", fields: FILTER_FIELDS },
      state: { filters: { q: "", region: "", tags: [], from: "", min: "", only_active: false } },
    })
    const text = q(container, '[data-stx-filter-field="q"]') as HTMLInputElement
    const apply = q(container, "[data-stx-filter-apply]") as HTMLButtonElement
    expect(apply.disabled).toBe(true)
    expect(q(container, "[data-stx-filterbar-status]")).toHaveTextContent("Up to date")
    await user.type(text, "ada")
    expect(setStateValue).not.toHaveBeenCalled()
    expect(q(container, "[data-stx-filterbar-status]")).toHaveTextContent("Unapplied changes")
    expect(apply.disabled).toBe(false)

    await user.click(q(container, '[data-stx-filter-chip="alpha"]'))
    await user.click(q(container, '[data-stx-filter-field="only_active"]'))
    await user.type(q(container, '[data-stx-filter-field="min"]'), "5")
    fireEvent.change(q(container, '[data-stx-filter-field="from"]'), { target: { value: "2026-01-02" } })
    expect(setStateValue).not.toHaveBeenCalled()

    await user.click(apply)
    expect(setStateValue).toHaveBeenCalledTimes(1)
    expect(setStateValue).toHaveBeenCalledWith("filters", {
      q: "ada",
      region: "",
      tags: ["alpha"],
      from: "2026-01-02",
      min: 5,
      only_active: true,
    })
    expect(q(container, "[data-stx-filterbar-status]")).toHaveTextContent("Up to date")
    expect(q(container, "[data-stx-filterbar-active]")).toHaveTextContent("5 active")
    expect(apply.disabled).toBe(true)
  })

  it("commits on Enter in a text field and skips an unchanged draft", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("filter_bar", {
      props: { fields: [{ name: "q", label: "Search", type: "text" }] },
      state: { filters: { q: "seed" } },
    })
    const text = q(container, '[data-stx-filter-field="q"]') as HTMLInputElement
    await user.clear(text)
    await user.type(text, "fresh{Enter}")
    expect(setStateValue).toHaveBeenCalledTimes(1)
    expect(setStateValue).toHaveBeenCalledWith("filters", { q: "fresh" })
    await user.click(q(container, "[data-stx-filter-apply]"))
    expect(setStateValue).toHaveBeenCalledTimes(1)
  })

  it("resets draft and applied values to defaults in one commit", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("filter_bar", {
      props: { fields: FILTER_FIELDS },
      state: { filters: { q: "x", region: "", tags: ["beta"], from: "", min: "", only_active: true } },
    })
    const reset = q(container, "[data-stx-filter-reset]") as HTMLButtonElement
    expect(reset.disabled).toBe(false)
    await user.click(reset)
    expect(setStateValue).toHaveBeenCalledTimes(1)
    expect(setStateValue).toHaveBeenCalledWith("filters", {
      q: "",
      region: "",
      tags: [],
      from: "",
      min: "",
      only_active: false,
    })
    expect((q(container, '[data-stx-filter-field="q"]') as HTMLInputElement).value).toBe("")
    expect(reset.disabled).toBe(true)
  })

  it("resets only the draft when nothing has been applied yet", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("filter_bar", {
      props: { fields: [{ name: "q", label: "Search", type: "text", default: "preset" }] },
      state: { filters: { q: "preset" } },
    })
    const text = q(container, '[data-stx-filter-field="q"]') as HTMLInputElement
    expect(text.value).toBe("preset")
    await user.type(text, " more")
    await user.click(q(container, "[data-stx-filter-reset]"))
    expect(setStateValue).not.toHaveBeenCalled()
    expect(text.value).toBe("preset")
  })

  it("adopts server-applied filters pushed on rerun", async () => {
    const { container, rerender, setStateValue } = renderKit("filter_bar", {
      props: { fields: [{ name: "q", label: "Search", type: "text" }] },
      state: { filters: { q: "old" } },
    })
    const text = () => q(container, '[data-stx-filter-field="q"]') as HTMLInputElement
    await userEvent.setup().type(text(), " draft")
    expect(text().value).toBe("old draft")
    const { KitApp } = await import("@/app")
    const payload = {
      kind: "filter_bar",
      key: "_stx_filter_bar_test",
      props: { fields: [{ name: "q", label: "Search", type: "text" }] },
      state: { filters: { q: "server" } },
      events: [],
      theme: { defaultTheme: "light", persist: true, storageKey: "stx-theme" },
    }
    rerender(
      <KitApp
        payload={payload}
        frontendKey="test-key"
        setStateValue={setStateValue}
        setTriggerValue={vi.fn()}
      />,
    )
    await waitFor(() => expect(text().value).toBe("server"))
  })

  it("uses the 'filters' state key (never 'value')", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("filter_bar", {
      props: { fields: [{ name: "q", label: "Search", type: "text" }] },
      state: { filters: { q: "" } },
    })
    await user.type(q(container, '[data-stx-filter-field="q"]'), "ok{Enter}")
    expect(setStateValue).toHaveBeenCalledWith("filters", { q: "ok" })
    for (const call of setStateValue.mock.calls) expect(call[0]).toBe("filters")
  })

  it("removes the border and shadow when border is false", () => {
    const { container } = renderKit("filter_bar", {
      props: { fields: [{ name: "q", label: "Search", type: "text" }], border: false },
    })
    const bar = q(container, "[data-stx-filterbar]")
    expect(bar.className).toContain("border-transparent")
    expect(bar.className).toContain("shadow-none")
  })

  it("hides reset when show_reset is false", () => {
    const { container } = renderKit("filter_bar", {
      props: { fields: [{ name: "q", type: "text" }], show_reset: false, apply_label: "Go", reset_label: "Clear" },
      state: { filters: {} },
    })
    expect(container.querySelector("[data-stx-filter-reset]")).toBeNull()
    expect(q(container, "[data-stx-filter-apply]")).toHaveTextContent("Go")
  })
})
