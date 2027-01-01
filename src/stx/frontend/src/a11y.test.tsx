import axe from "axe-core"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it } from "vitest"
import { q, renderKit } from "@/test/helpers"

const AXE_OPTIONS: axe.RunOptions = {
  rules: {
    // jsdom has no layout/canvas, so pixel contrast checks cannot run here.
    "color-contrast": { enabled: false },
    // We test isolated component fragments, not full pages.
    region: { enabled: false },
    "landmark-one-main": { enabled: false },
    "page-has-heading-one": { enabled: false },
  },
}

async function scan(label: string) {
  const results = await axe.run(document.body, AXE_OPTIONS)
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => n.target.join(" ")),
  }))
  expect(summary, `axe violations for ${label}`).toEqual([])
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("accessibility (axe-core, jsdom)", () => {
  it("controls: button, input, checkbox, switch, select, slider", async () => {
    renderKit("button", { props: { label: "Save", variant: "default" } })
    renderKit("input", { props: { label: "Email", value: "ada@example.com", placeholder: "you@example.com" } })
    renderKit("checkbox", { props: { label: "Accept terms", value: false, description: "Required to continue" } })
    renderKit("switch", { props: { label: "Notifications", value: true } })
    renderKit("select", {
      props: { label: "Region", value: "eu", options: [{ label: "Europe", value: "eu" }, { label: "US", value: "us" }] },
    })
    renderKit("slider", { props: { label: "Volume", value: 30 } })
    await scan("form controls")
  })

  it("disclosure and display: tabs, accordion, cards, alerts, progress, empty state", async () => {
    renderKit("tabs", {
      props: { label: "Sections", items: [{ label: "Overview", value: "a" }, { label: "Usage", value: "b" }] },
    })
    renderKit("stepper", {
      props: { label: "Checkout", value: "plan", items: [{ label: "Account", value: "account" }, { label: "Plan", value: "plan" }] },
    })
    renderKit("accordion", {
      props: {
        items: [
          { title: "Question one", value: "q1", content: "Answer one" },
          { title: "Question two", value: "q2", content: "Answer two" },
        ],
      },
    })
    renderKit("card", { props: { title: "Summary", body: "Everything is healthy.", badge: "OK" } })
    renderKit("metric_card", { props: { label: "Latency", value: "42ms", delta: -5, delta_suffix: "%" } })
    renderKit("alert", { props: { variant: "warning", title: "Heads up", description: "Usage is at 80%." } })
    renderKit("progress", { props: { label: "Upload", value: 70 } })
    renderKit("empty_state", { props: { title: "Nothing yet", description: "Create the first item.", action_label: "New item" } })
    renderKit("json_viewer", { props: { title: "Payload", data: { ok: true, count: 2 } } })
    renderKit("bouncing_image", {
      props: { src: "https://example.com/logo.png", animate: false, height: 80, width: 120, alt: "Product logo" },
    })
    renderKit("cookie_manager", { props: { method: "getAll" }, state: { cookies: {} } })
    await scan("display + disclosure")
  })

  it("data grid with selection, filter and pagination", async () => {
    renderKit("data_grid", {
      props: {
        title: "Users",
        columns: [{ key: "name", label: "Name" }, { key: "role", label: "Role" }],
        rows: [
          { name: "Ada", role: "Engineer" },
          { name: "Grace", role: "Admiral" },
        ],
        selectable: true,
        filterable: true,
        page_size: 1,
      },
      events: ["selection_change", "row_click"],
    })
    await scan("data grid")
  })

  it("filter bar with every field type", async () => {
    renderKit("filter_bar", {
      props: {
        title: "Filters",
        fields: [
          { name: "q", label: "Search", type: "text" },
          { name: "region", label: "Region", type: "select", options: ["us", "eu"] },
          { name: "tags", label: "Tags", type: "chips", options: ["alpha", "beta"] },
          { name: "from", label: "From", type: "date" },
          { name: "min", label: "Minimum", type: "number" },
          { name: "only_active", label: "Only active", type: "toggle" },
        ],
      },
      state: { filters: {} },
    })
    await scan("filter bar")
  })

  it("dialog and alert dialog when open", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("dialog", {
      props: { trigger_label: "Publish", title: "Publish release?", description: "This notifies subscribers.", body: "Version 0.1.0", confirm_label: "Publish" },
    })
    await user.click(q(container, "[data-stx-dialog-trigger]"))
    await scan("open dialog")
    document.body.innerHTML = ""

    const second = renderKit("alert_dialog", {
      props: { trigger_label: "Delete", title: "Delete dataset?", body: "This cannot be undone.", show_cancel: true },
    })
    await user.click(q(second.container, "[data-stx-dialog-trigger]"))
    await scan("open alert dialog")
  })

  it("command palette and theme picker when open", async () => {
    const user = userEvent.setup()
    const cmd = renderKit("command_palette", {
      props: {
        groups: [
          { heading: "Navigate", items: [{ label: "Open dashboard", value: "dashboard", description: "Main metrics" }] },
        ],
      },
    })
    await user.click(q(cmd.container, "[data-stx-command-trigger]"))
    await scan("open command palette")
    document.body.innerHTML = ""

    const picker = renderKit("theme_picker")
    await user.click(q(picker.container, "[data-stx-theme-picker-trigger]"))
    await scan("open theme picker")
  })
})
