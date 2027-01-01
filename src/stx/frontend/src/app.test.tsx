import { act, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { KitApp, type KitData } from "@/app"
import { THEME_EVENT } from "@/lib/theme"

const KINDS: Array<[string, Record<string, unknown>]> = [
  ["button", { label: "Save" }],
  ["link_button", { label: "Docs", href: "https://example.com" }],
  ["input", { label: "Name", value: "Ada" }],
  ["textarea", { label: "Notes", value: "Hello" }],
  ["number_input", { label: "Count", value: 3 }],
  ["checkbox", { label: "Agree", value: true }],
  ["switch", { label: "Notifications", value: false }],
  ["checkbox_group", { label: "Tags", value: ["a"], options: ["a", "b"] }],
  ["radio_group", { label: "Plan", value: "pro", options: ["free", "pro"] }],
  ["select", { label: "Fruit", value: "apple", options: ["apple", "pear"] }],
  ["combobox", { label: "Country", value: "in", options: [{ label: "India", value: "in" }] }],
  ["slider", { label: "Volume", value: 40 }],
  ["toggle_group", { label: "View", value: "grid", options: ["grid", "list"] }],
  ["date_picker", { label: "Date", value: "2026-12-26" }],
  ["tabs", { items: [{ label: "Overview", value: "overview", content: "One" }] }],
  ["stepper", { items: [{ label: "Account", value: "account" }, { label: "Plan", value: "plan" }] }],
  ["bouncing_image", { src: "https://example.com/logo.png", animate: true, animation_time: 1500, height: 200, width: 600 }],
  ["cookie_manager", { method: "getAll" }],
  ["accordion", { items: [{ label: "Q1", value: "q1", content: "A1" }] }],
  ["dialog", { trigger_label: "Open", title: "Confirm", body: "Proceed?" }],
  ["alert_dialog", { trigger_label: "Delete", title: "Sure?", body: "This is permanent." }],
  ["sheet", { trigger_label: "Details", title: "Details", body: "Panel body" }],
  ["popover", { label: "Info", title: "Popover", content: "Body" }],
  ["tooltip", { label: "Hover", content: "Tooltip text" }],
  ["dropdown_menu", { label: "Menu", items: [{ label: "Edit", value: "edit" }, { separator: true }] }],
  ["command_palette", { groups: [{ heading: "Actions", items: [{ label: "Go home", value: "home" }] }] }],
  ["card", { title: "Card", body: "Body" }],
  ["metric_card", { title: "Revenue", value: "$1,200", delta: "+12%" }],
  ["badge", { label: "New" }],
  ["alert", { title: "Heads up", body: "Something happened" }],
  ["avatar", { name: "Ada Lovelace" }],
  ["separator", { label: "or" }],
  ["skeleton", { width: "8rem", height: "1rem" }],
  ["progress", { value: 60 }],
  ["kbd", { keys: ["Ctrl", "K"] }],
  ["empty_state", { title: "Nothing here", description: "Add an item" }],
  ["bento_grid", { items: [{ title: "A", body: "a" }, { title: "B", body: "b" }] }],
  ["bento_card", { title: "Card", body: "Body", badge: "Beta" }],
  [
    "data_grid",
    {
      title: "People",
      columns: ["name", "role"],
      rows: [
        { name: "Ada", role: "Engineer" },
        { name: "Grace", role: "Admiral" },
      ],
    },
  ],
  ["json_viewer", { data: { a: 1, b: [true, null] } }],
  ["prompt_chips", { label: "Try", chips: ["Summarize", "Explain"] }],
  ["thinking_block", { content: "Step 1", elapsed_seconds: 2 }],
  ["theme_picker", {}],
  ["theme_toggle", {}],
  ["toaster", { toast: { title: "Saved", description: "All good", variant: "success" } }],
  ["rerun_badge", { count: 3 }],
  [
    "filter_bar",
    {
      title: "Filters",
      fields: [
        { name: "q", label: "Search", type: "text" },
        { name: "region", label: "Region", type: "select", options: ["us", "eu"] },
      ],
    },
  ],
]

function renderRaw(payload: Partial<KitData>, key = "frontend-key") {
  const setStateValue = vi.fn()
  const setTriggerValue = vi.fn()
  const view = render(
    <KitApp
      payload={{ kind: "button", ...payload }}
      frontendKey={key}
      setStateValue={setStateValue}
      setTriggerValue={setTriggerValue}
    />,
  )
  const root = () => {
    const shell = view.container.querySelector<HTMLElement>("[data-stx-root]")
    if (!shell) throw new Error("stx root not rendered")
    return shell
  }
  return { ...view, setStateValue, setTriggerValue, root }
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe("KitApp registry", () => {
  it.each(KINDS)("renders kind %s", (kind, props) => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined)
    const { root } = renderRaw({ kind, props, state: {} }, `stx-${kind}-key`)
    const shell = root()
    expect(shell.getAttribute("data-stx-kind")).toBe(kind)
    expect(shell.getAttribute("data-stx-key")).toBe(`stx-${kind}-key`)
    expect(shell.querySelector('[role="alert"]')?.textContent ?? "").not.toContain("Unknown streamlit-stx component kind")
    expect(errorSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })

  it("covers the full registry (47 kinds)", () => {
    expect(KINDS).toHaveLength(47)
    expect(new Set(KINDS.map(([kind]) => kind)).size).toBe(47)
  })

  it("renders an accessible error for unknown kinds", () => {
    const { container } = renderRaw({ kind: "does_not_exist", props: {}, state: {} })
    const alert = container.querySelector('[role="alert"]')
    expect(alert?.textContent).toContain("Unknown streamlit-stx component kind")
    expect(alert?.textContent).toContain("does_not_exist")
  })

  it("isolates render errors in the error boundary", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined)
    const exploding: Record<string, unknown> = {}
    Object.defineProperty(exploding, "title", {
      enumerable: true,
      get() {
        throw new Error("boom from props")
      },
    })
    const { container } = renderRaw({ kind: "card", props: exploding, state: {} })
    const alert = container.querySelector("[data-stx-error]")
    expect(alert?.textContent).toContain("This component failed to render.")
    expect(alert?.textContent).toContain("boom from props")
    errorSpy.mockRestore()
  })

  it("creates a portal container inside the root", () => {
    const { container } = renderRaw({ kind: "popover", props: { label: "Open" } })
    const root = container.querySelector("[data-stx-root]")!
    expect(root.querySelector("[data-stx-portal]")).not.toBeNull()
  })

  it("uses a nested data-stx-root wrapper and exposes the resolved theme", () => {
    window.localStorage.setItem("stx-theme", "nord")
    const { container } = renderRaw({ kind: "badge", props: { label: "Hi" }, theme: { defaultTheme: "light" } })
    const root = container.querySelector("[data-stx-root]") as HTMLElement
    expect(root.getAttribute("data-stx-theme")).toBe("nord")
    expect(container.querySelector(".stx-root")).toBe(root)
  })

  it("restyles immediately when stx:theme-change fires (no remount)", () => {
    const { container } = renderRaw({ kind: "rerun_badge", props: { count: 1 }, theme: { defaultTheme: "light" } })
    const root = container.querySelector("[data-stx-root]") as HTMLElement
    expect(root.getAttribute("data-stx-theme")).toBe("light")
    act(() => {
      window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: "dracula" } }))
    })
    expect(root.getAttribute("data-stx-theme")).toBe("dracula")
  })

  it("accepts missing or malformed optional payload fields", () => {
    const { container } = renderRaw({ kind: "button", props: { label: "No state" } })
    expect(screen.getByRole("button", { name: "No state" })).toBeInTheDocument()
    expect(container.querySelector("[data-stx-kind]")).not.toBeNull()
  })
})
