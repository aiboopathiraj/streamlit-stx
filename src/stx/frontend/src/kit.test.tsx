import { act } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import renderer from "@/kit"

function args(parent: HTMLElement, data: unknown, key = "frontend-key") {
  return {
    data,
    key,
    parentElement: parent,
    setStateValue: vi.fn(),
    setTriggerValue: vi.fn(),
  }
}

async function flush(ms = 0) {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms))
  })
}

afterEach(() => {
  document.body.innerHTML = ""
  vi.restoreAllMocks()
})

describe("kit renderer entrypoint", () => {
  it("mounts into a new child and forwards payloads and callbacks", async () => {
    const parent = document.createElement("div")
    document.body.appendChild(parent)
    const a = args(parent, {
      kind: "button",
      key: "_stx_button_1",
      props: { label: "Run pipeline" },
      state: {},
      events: ["clicked"],
      theme: { defaultTheme: "nord", persist: true, storageKey: "stx-theme" },
    })
    let cleanup: (() => void) | void = undefined
    await act(async () => {
      cleanup = renderer(a as never)
    })
    await flush()
    const mount = parent.querySelector<HTMLElement>("[data-stx-mount]")
    expect(mount).not.toBeNull()
    expect(parent.children).toHaveLength(1)
    const root = parent.querySelector<HTMLElement>("[data-stx-root]")!
    expect(root.getAttribute("data-stx-kind")).toBe("button")
    expect(root.getAttribute("data-stx-theme")).toBe("nord")
    const button = parent.querySelector<HTMLButtonElement>("[data-stx-button]")!
    expect(button).toHaveTextContent("Run pipeline")
    await act(async () => {
      button.click()
    })
    expect(a.setTriggerValue).toHaveBeenCalledWith("clicked", true)
    expect(typeof cleanup).toBe("function")
    await act(async () => {
      cleanup?.()
    })
    await flush()
    // Still connected, so cleanup must not tear down the mount.
    expect(parent.querySelector("[data-stx-mount]")).not.toBeNull()
  })

  it("reuses the same mount across rerenders and keeps local state", async () => {
    const parent = document.createElement("div")
    document.body.appendChild(parent)
    const first = args(parent, {
      kind: "filter_bar",
      key: "_stx_filter_bar_1",
      props: { fields: [{ name: "q", label: "Search", type: "text" }] },
      state: { filters: { q: "server" } },
      events: [],
      theme: {},
    })
    let cleanup1: (() => void) | void = undefined
    await act(async () => {
      cleanup1 = renderer(first as never)
    })
    await flush()
    const mount = parent.querySelector("[data-stx-mount]")
    const input = parent.querySelector<HTMLInputElement>('[data-stx-filter-field="q"]')!
    expect(input.value).toBe("server")

    // Simulate an effect cleanup + rerun (a second renderer call with new data).
    const second = args(parent, {
      kind: "filter_bar",
      key: "_stx_filter_bar_1",
      props: { fields: [{ name: "q", label: "Search", type: "text" }] },
      state: { filters: { q: "server-2" } },
      events: [],
      theme: {},
    })
    let cleanup2: (() => void) | void = undefined
    await act(async () => {
      cleanup1?.()
      cleanup2 = renderer(second as never)
    })
    await flush(20)
    expect(parent.querySelectorAll("[data-stx-mount]")).toHaveLength(1)
    expect(parent.querySelector("[data-stx-mount]")).toBe(mount)
    expect(parent.querySelector<HTMLInputElement>('[data-stx-filter-field="q"]')!.value).toBe("server-2")
    expect(typeof cleanup2).toBe("function")
  })

  it("unmounts after the mount is removed and creates a fresh mount later", async () => {
    const parent = document.createElement("div")
    document.body.appendChild(parent)
    const data = {
      kind: "badge",
      props: { label: "First" },
      state: {},
      events: [],
      theme: {},
    }
    let cleanup: (() => void) | void = undefined
    await act(async () => {
      cleanup = renderer(args(parent, data) as never)
    })
    await flush()
    const mount = parent.querySelector("[data-stx-mount]")!
    mount.remove()
    await act(async () => {
      cleanup?.()
    })
    await flush(20)
    expect(parent.querySelector("[data-stx-mount]")).toBeNull()

    await act(async () => {
      renderer(args(parent, { ...data, props: { label: "Second" } }) as never)
    })
    await flush()
    expect(parent.querySelector("[data-stx-mount]")).not.toBeNull()
    expect(parent).toHaveTextContent("Second")
  })

  it("normalizes partial payloads and surfaces unknown kinds as alerts", async () => {
    const parent = document.createElement("div")
    document.body.appendChild(parent)
    await act(async () => {
      renderer(args(parent, { kind: 42, props: null, state: [], events: "nope", theme: "x" }) as never)
    })
    await flush()
    const root = parent.querySelector<HTMLElement>("[data-stx-root]")!
    expect(root.getAttribute("data-stx-kind")).toBe("")
    const alert = parent.querySelector('[role="alert"]')
    expect(alert?.textContent).toContain("Unknown streamlit-stx component kind")
  })

  it("handles a completely missing data payload", async () => {
    const parent = document.createElement("div")
    document.body.appendChild(parent)
    await act(async () => {
      renderer(args(parent, undefined) as never)
    })
    await flush()
    expect(parent.querySelector("[data-stx-root]")).not.toBeNull()
    expect(parent.textContent).toContain("Unknown streamlit-stx component kind")
  })

  it("keeps the inline-CSS boot loader until the stylesheet loads, then removes it", async () => {
    const parent = document.createElement("div")
    const style = document.createElement("style")
    style.textContent = "[data-stx-boot]{display:flex}"
    const boot = document.createElement("div")
    boot.setAttribute("data-stx-boot", "")
    boot.innerHTML = '<span data-stx-boot-spinner></span><span data-stx-boot-label>Loading...</span>'
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "style-test.css"
    const anchor = document.createElement("div")
    anchor.setAttribute("data-stx-kit-anchor", "")
    parent.append(style, boot, link, anchor)
    document.body.appendChild(parent)

    await act(async () => {
      renderer(
        args(parent, { kind: "button", props: { label: "Ready" }, state: {}, events: [] }) as never,
      )
    })
    await flush()
    // JS is ready but CSS is still loading: no unstyled kit HTML may render.
    expect(parent.querySelector("[data-stx-root]")).toBeNull()
    expect(parent.querySelector("[data-stx-boot]")).not.toBeNull()

    await act(async () => {
      link.dispatchEvent(new Event("load"))
      await Promise.resolve()
    })
    await flush()
    expect(parent.querySelector("[data-stx-root]")).not.toBeNull()
    expect(parent.textContent).toContain("Ready")
    expect(parent.querySelector("[data-stx-boot]")).toBeNull()
  })

  it("shows a styled error instead of unstyled HTML when CSS fails", async () => {
    const parent = document.createElement("div")
    const boot = document.createElement("div")
    boot.setAttribute("data-stx-boot", "")
    boot.innerHTML = '<span data-stx-boot-spinner></span><span data-stx-boot-label>Loading...</span>'
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "style-missing.css"
    parent.append(boot, link)
    document.body.appendChild(parent)
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined)

    await act(async () => {
      renderer(
        args(parent, { kind: "button", props: { label: "Should not render" }, state: {}, events: [] }) as never,
      )
    })
    await act(async () => {
      link.dispatchEvent(new Event("error"))
      await Promise.resolve()
    })
    await flush()
    expect(parent.querySelector("[data-stx-root]")).toBeNull()
    const errorBoot = parent.querySelector("[data-stx-boot]")!
    expect(errorBoot.getAttribute("data-stx-boot-error")).toBe("true")
    expect(errorBoot.getAttribute("role")).toBe("alert")
    expect(errorBoot.textContent).toContain("styles failed to load")
    expect(parent.querySelector("[data-stx-boot-spinner]")).toBeNull()
    expect(errors).toHaveBeenCalled()
  })

  it("child checkboxes get unique ids per mount prefix", async () => {
    const one = document.createElement("div")
    const two = document.createElement("div")
    document.body.append(one, two)
    await act(async () => {
      renderer(args(one, { kind: "checkbox", props: { label: "Agree" }, state: {} }, "key/one") as never)
      renderer(args(two, { kind: "checkbox", props: { label: "Agree" }, state: {} }, "key/two") as never)
    })
    await flush()
    const idOne = one.querySelector<HTMLInputElement>("[data-stx-checkbox]")!.id
    const idTwo = two.querySelector<HTMLInputElement>("[data-stx-checkbox]")!.id
    expect(idOne).not.toBe(idTwo)
    expect(idOne).toContain("stx-key-one-")
    expect(idTwo).toContain("stx-key-two-")
  })
})
