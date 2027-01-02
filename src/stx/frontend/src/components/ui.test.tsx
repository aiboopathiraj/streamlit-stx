import { fireEvent, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it } from "vitest"
import { q, qa, renderKit } from "@/test/helpers"

describe("TabsKit", () => {
  const items = [
    { label: "Overview", value: "overview" },
    { label: "Metrics", value: "metrics" },
    { label: "Logs", value: "logs", disabled: true },
    { label: "Settings", value: "settings" },
  ]

  it("renders tabs with the selected value and commits clicks", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("tabs", {
      props: { items, value: "overview", label: "Sections" },
      state: { value: "overview" },
    })
    const list = screen.getByRole("tablist", { name: "Sections" })
    expect(list).toBeInTheDocument()
    const tabs = screen.getAllByRole("tab")
    expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "false"])
    expect(q(container, '[data-stx-tab="logs"]')).toBeDisabled()
    await user.click(q(container, '[data-stx-tab="metrics"]'))
    expect(setStateValue).toHaveBeenCalledWith("value", "metrics")
    expect(q(container, '[data-stx-tab="metrics"]')).toHaveAttribute("aria-selected", "true")
  })

  it("supports arrow, Home and End keyboard navigation, skipping disabled tabs", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("tabs", {
      props: { items, value: "overview" },
      state: { value: "overview" },
    })
    const first = q(container, '[data-stx-tab="overview"]')
    first.focus()
    await user.keyboard("{ArrowRight}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", "metrics")
    await user.keyboard("{ArrowRight}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", "settings")
    await user.keyboard("{ArrowRight}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", "overview")
    await user.keyboard("{ArrowLeft}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", "settings")
    await user.keyboard("{Home}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", "overview")
    await user.keyboard("{End}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", "settings")
  })

  it("falls back to the first option when no value is given", () => {
    const { container } = renderKit("tabs", { props: { items } })
    expect(q(container, '[data-stx-tab="overview"]')).toHaveAttribute("aria-selected", "true")
  })

  it("renders an empty list without crashing", () => {
    const { container } = renderKit("tabs", { props: {} })
    expect(container.querySelectorAll('[role="tab"]')).toHaveLength(0)
  })
})

describe("StepperKit", () => {
  const items = [
    { label: "Account", value: "account", description: "Your details" },
    { label: "Plan", value: "plan", description: "Choose a tier" },
    { label: "Review", value: "review", disabled: true },
  ]

  it("marks complete/current/upcoming steps and commits clicks", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("stepper", {
      props: { items, value: "plan", label: "Checkout" },
      state: { value: "plan" },
    })
    expect(screen.getByRole("navigation", { name: "Checkout" })).toBeInTheDocument()
    expect(q(container, '[data-stx-step="account"]')).toHaveAttribute("data-state", "complete")
    expect(q(container, '[data-stx-step="plan"]')).toHaveAttribute("data-state", "current")
    expect(q(container, '[data-stx-step="review"]')).toHaveAttribute("data-state", "upcoming")
    expect(q(container, '[data-stx-step-button="plan"]')).toHaveAttribute("aria-current", "step")
    expect(q(container, '[data-stx-step-button="review"]')).toBeDisabled()
    await user.click(q(container, '[data-stx-step-button="account"]'))
    expect(setStateValue).toHaveBeenCalledWith("value", "account")
    expect(q(container, '[data-stx-step="account"]')).toHaveAttribute("data-state", "current")
    expect(q(container, '[data-stx-step="plan"]')).toHaveAttribute("data-state", "upcoming")
  })

  it("does not commit when clickable is false or the step is already active", async () => {
    const user = userEvent.setup()
    const locked = renderKit("stepper", {
      props: { items, value: "account", clickable: false },
      state: { value: "account" },
    })
    expect(q(locked.container, '[data-stx-step-button="plan"]')).toBeDisabled()
    await user.click(q(locked.container, '[data-stx-step-button="account"]'))
    expect(locked.setStateValue).not.toHaveBeenCalled()
    locked.unmount()

    const active = renderKit("stepper", {
      props: { items, value: "account" },
      state: { value: "account" },
    })
    await user.click(q(active.container, '[data-stx-step-button="account"]'))
    expect(active.setStateValue).not.toHaveBeenCalled()
  })

  it("falls back to the first step and handles an empty list", () => {
    const { container } = renderKit("stepper", { props: { items } })
    expect(q(container, '[data-stx-step="account"]')).toHaveAttribute("data-state", "current")
    const empty = renderKit("stepper", { props: { items: [] } })
    expect(empty.container.querySelector("[data-stx-stepper]")).toHaveAttribute("data-empty", "true")
  })
})

describe("AccordionKit", () => {
  const items = [
    { title: "What is stx?", value: "q1", content: "A Streamlit extension kit." },
    { title: "Does it rerun?", value: "q2", content: "Only on the triggers you register." },
    { title: "Themes?", value: "q3", content: "66 bundled themes." },
  ]

  it("expands the item matching initial value and toggles on click", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("accordion", {
      props: { items, value: "q1", collapsible: true },
      state: { value: "q1" },
    })
    const triggers = qa(container, "[data-stx-accordion-trigger]")
    expect(triggers[0]).toHaveAttribute("aria-expanded", "true")
    expect(q(container, '[data-stx-accordion-content="q1"]')).toHaveTextContent("A Streamlit extension kit.")
    await user.click(triggers[1])
    expect(setStateValue).toHaveBeenCalledWith("value", "q2")
    expect(triggers[1]).toHaveAttribute("aria-expanded", "true")
    expect(triggers[0]).toHaveAttribute("aria-expanded", "false")
    await user.click(triggers[1])
    expect(setStateValue).toHaveBeenLastCalledWith("value", "")
  })

  it("supports multiple open items", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("accordion", {
      props: { items, multiple: true, value: ["q1"] },
      state: { value: ["q1"] },
    })
    const triggers = qa(container, "[data-stx-accordion-trigger]")
    await user.click(triggers[1])
    expect(setStateValue).toHaveBeenLastCalledWith("value", ["q1", "q2"])
  })

  it("accepts string items and non-collapsible mode", () => {
    const { container } = renderKit("accordion", {
      props: { items: ["First", "Second"], collapsible: false },
    })
    const triggers = qa(container, "[data-stx-accordion-trigger]")
    expect(triggers).toHaveLength(2)
    expect(triggers[0]).toHaveTextContent("First")
  })
})

describe("Display components", () => {
  it("CardKit renders header, body, items and footer", () => {
    const { container } = renderKit("card", {
      props: {
        title: "Deployment",
        subtitle: "Production cluster",
        badge: "Healthy",
        badge_variant: "success",
        body: "All replicas are serving traffic.",
        items: [{ label: "Replicas", value: 3 }, "Region: eu-west-1"],
        footer: "Updated 2 minutes ago",
      },
    })
    const card = q(container, "[data-stx-card]")
    expect(card).toHaveTextContent("Deployment")
    expect(card).toHaveTextContent("Production cluster")
    expect(card).toHaveTextContent("Healthy")
    expect(card).toHaveTextContent("All replicas are serving traffic.")
    expect(card).toHaveTextContent("Replicas")
    expect(card).toHaveTextContent("3")
    expect(card).toHaveTextContent("Region: eu-west-1")
    expect(card).toHaveTextContent("Updated 2 minutes ago")
  })

  it("CardKit skips the header when no header props are set", () => {
    const { container } = renderKit("card", { props: { body: "Just the body" } })
    expect(container.querySelector("[data-slot='card-header']")).toBeNull()
    expect(container).toHaveTextContent("Just the body")
  })

  it("supports border=False on cards and callouts", () => {
    const card = renderKit("card", { props: { title: "Plain", border: false } })
    expect(q(card.container, "[data-stx-card]").className).toContain("border-transparent")
    card.unmount()

    const bordered = renderKit("metric_card", { props: { label: "Bordered", value: 1 } })
    expect(q(bordered.container, "[data-stx-metric-card]").className).not.toContain("border-transparent")
    bordered.unmount()

    const metric = renderKit("metric_card", { props: { label: "Plain", value: 1, border: false } })
    const metricEl = q(metric.container, "[data-stx-metric-card]")
    expect(metricEl.className).toContain("border-transparent")
    expect(metricEl.className).toContain("bg-transparent")
    metric.unmount()

    const alert = renderKit("alert", { props: { title: "Note", border: false } })
    expect(q(alert.container, "[data-stx-alert]").className).toContain("border-transparent")
    alert.unmount()

    const empty = renderKit("empty_state", { props: { title: "Nothing", border: false } })
    expect(q(empty.container, "[data-stx-empty-state]").className).toContain("border-transparent")
    empty.unmount()

    const grid = renderKit("bento_grid", {
      props: { items: [{ title: "A" }, { title: "B", border: true }], border: false },
    })
    const gridCards = qa(grid.container, "[data-stx-bento-grid] > div > div")
    expect(gridCards[0].className).toContain("border-transparent")
    expect(gridCards[1].className).not.toContain("border-transparent")
    grid.unmount()

    const bento = renderKit("bento_card", { props: { title: "Solo", border: false } })
    expect(q(bento.container, "[data-stx-bento-grid], [data-stx-root] div.group")?.className).toContain("border-transparent")
    bento.unmount()

    const thinking = renderKit("thinking_block", { props: { content: "Step", border: false } })
    expect(q(thinking.container, "[data-stx-thinking-block]").className).toContain("border-transparent")
    thinking.unmount()

    const accordion = renderKit("accordion", {
      props: {
        variant: "separated",
        items: [{ title: "Q1", value: "q1", content: "A1" }],
        border: false,
      },
    })
    expect(q(accordion.container, "[data-stx-accordion-item]").className).toContain("border-transparent")
    accordion.unmount()

    const defaultAccordion = renderKit("accordion", {
      props: { items: [{ title: "Q1", value: "q1", content: "A1" }], border: false },
    })
    expect(q(defaultAccordion.container, "[data-stx-accordion-item]").parentElement?.className).toContain("border-transparent")
  })

  it("MetricCardKit formats positive, negative and non-numeric deltas", () => {
    const up = renderKit("metric_card", {
      props: { label: "Requests", value: "12,480", unit: "req/s", delta: 12.5, delta_suffix: "%", sparkline: [1, 3, 2, 5, 4, 9] },
    })
    expect(up.container.querySelector("[data-stx-metric-card]")).toHaveTextContent("Requests")
    expect(up.container).toHaveTextContent("12,480")
    expect(up.container).toHaveTextContent("req/s")
    const delta = up.container.querySelector("[data-stx-metric-delta]")
    expect(delta).toHaveTextContent("+12.5%")
    expect(delta?.className).toContain("var(--success)")
    expect(up.container.querySelector("svg")).not.toBeNull()
    up.unmount()

    const down = renderKit("metric_card", { props: { label: "Errors", value: "42", delta: -3 } })
    expect(down.container.querySelector("[data-stx-metric-delta]")).toHaveTextContent("-3")
    expect(down.container.querySelector("[data-stx-metric-delta]")?.className).toContain("var(--destructive)")
    down.unmount()

    const flat = renderKit("metric_card", { props: { label: "Uptime", value: "99.9", delta: "stable", trend: "flat" } })
    expect(flat.container.querySelector("[data-stx-metric-delta]")).toHaveTextContent("stable")
    flat.unmount()

    const none = renderKit("metric_card", { props: { label: "Uptime", value: "99.9" } })
    expect(none.container.querySelector("[data-stx-metric-delta]")).toBeNull()
  })

  it("BadgeKit and AlertKit render variants and roles", () => {
    const badge = renderKit("badge", { props: { label: "Beta", variant: "warning", dot: true } })
    expect(badge.container.textContent).toContain("Beta")
    badge.unmount()

    const alert = renderKit("alert", {
      props: { variant: "destructive", title: "Upload failed", description: "The file was too large.", icon: "upload" },
    })
    const el = q(alert.container, "[data-stx-alert]")
    expect(el).toHaveAttribute("role", "alert")
    expect(el).toHaveTextContent("Upload failed")
    expect(el).toHaveTextContent("The file was too large.")
  })

  it("AvatarKit shows initials, falls back to a name glyph, and supports images", () => {
    const initials = renderKit("avatar", { props: { name: "Ada Lovelace", size: "lg" } })
    expect(initials.container.textContent).toContain("AL")
    expect(initials.container).toHaveTextContent("Ada Lovelace")
    initials.unmount()

    const single = renderKit("avatar", { props: { name: "Plato", show_name: false } })
    expect(single.container.textContent).toBe("PL")
    single.unmount()

    const img = renderKit("avatar", { props: { name: "Ada", src: "https://example.com/ada.png" } })
    const image = img.container.querySelector("img")
    expect(image).toHaveAttribute("src", "https://example.com/ada.png")
    expect(image).toHaveAttribute("alt", "Ada")
  })

  it("SeparatorKit, SkeletonKit, ProgressKit and KbdKit render expected semantics", () => {
    const sep = renderKit("separator", { props: { label: "or continue with" } })
    expect(sep.container).toHaveTextContent("or continue with")
    sep.unmount()

    const skeleton = renderKit("skeleton", { props: { count: 3, circle: true, className: "custom" } })
    const sk = q(skeleton.container, "[data-stx-skeleton]")
    expect(sk.children).toHaveLength(3)
    expect(sk).toHaveAttribute("aria-hidden", "true")
    skeleton.unmount()

    const progress = renderKit("progress", { props: { label: "Upload", value: 25, max_value: 50 } })
    const bar = screen.getByRole("progressbar", { name: "Upload" })
    expect(bar).toHaveAttribute("aria-valuenow", "25")
    expect(bar).toHaveAttribute("aria-valuemax", "50")
    expect(progress.container).toHaveTextContent("50%")
    progress.unmount()

    const indeterminate = renderKit("progress", { props: { indeterminate: true } })
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow")
    indeterminate.unmount()

    const kbd = renderKit("kbd", { props: { keys: ["ctrl+k", "shift+?"] } })
    expect(qa(kbd.container, "kbd").map((k) => k.textContent)).toEqual(["Ctrl", "k", "⇧", "?"])
  })

  it("EmptyStateKit emits an action trigger", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("empty_state", {
      props: {
        icon: "inbox",
        title: "No runs yet",
        description: "Trigger a run to see results.",
        action_label: "New run",
        action_icon: "plus",
      },
      events: ["action"],
    })
    const root = q(container, "[data-stx-empty-state]")
    expect(root).toHaveTextContent("No runs yet")
    expect(root).toHaveTextContent("Trigger a run to see results.")
    await user.click(q(container, "[data-stx-empty-action]"))
    expect(setTriggerValue).toHaveBeenCalledWith("action", true)
  })

  it("BentoGridKit and BentoCardKit render items with spans", () => {
    const grid = renderKit("bento_grid", {
      props: {
        columns: 4,
        items: [
          { title: "Latency", value: "42ms", description: "p95", tag: "Live", icon: "activity", accent: "success", span: 2 },
          { title: "Errors", value: "0.1%" },
          { title: "Throughput", value: "9.2k/s" },
        ],
      },
    })
    const gridEl = q(grid.container, "[data-stx-bento-grid]")
    expect(gridEl.className).toContain("lg:grid-cols-4")
    expect(gridEl.children).toHaveLength(3)
    expect(gridEl.children[0].className).toContain("sm:col-span-2")
    expect(gridEl).toHaveTextContent("Latency")
    expect(gridEl).toHaveTextContent("42ms")
    expect(gridEl).toHaveTextContent("p95")
    expect(gridEl).toHaveTextContent("Live")
    grid.unmount()

    const card = renderKit("bento_card", {
      props: { title: "Solo card", value: 7, description: "Standalone bento", tag: "New", accent: "accent" },
    })
    expect(card.container).toHaveTextContent("Solo card")
    expect(card.container).toHaveTextContent("Standalone bento")
  })
})

describe("AI components", () => {
  it("PromptChipsKit emits select with the chip value and marks the pick", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("prompt_chips", {
      props: {
        label: "Suggested prompts",
        chips: [
          { label: "Summarize", value: "summarize", description: "Summarize the document", icon: "file-text" },
          "Extract actions",
        ],
      },
      events: ["select"],
    })
    expect(q(container, "[data-stx-prompt-chips]")).toHaveTextContent("Suggested prompts")
    const chips = qa(container, "[data-stx-prompt-chip]")
    expect(chips).toHaveLength(2)
    expect(chips[1]).toHaveTextContent("Extract actions")
    await user.click(chips[0])
    expect(setTriggerValue).toHaveBeenCalledWith("select", "summarize")
    await user.click(chips[1])
    expect(setTriggerValue).toHaveBeenLastCalledWith("select", "Extract actions")
    await user.click(chips[0])
    expect(setTriggerValue).toHaveBeenCalledTimes(3)
  })

  it("PromptChipsKit accepts items alias", () => {
    const { container } = renderKit("prompt_chips", { props: { items: ["One", "Two"] }, events: [] })
    expect(qa(container, "[data-stx-prompt-chip]").map((c) => c.textContent)).toEqual(["One", "Two"])
  })

  it("ThinkingBlockKit collapses, collapses by default when asked, and shows status", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("thinking_block", {
      props: { title: "Reasoning", content: "Step 1\nStep 2", elapsed_seconds: 3, status: "done" },
    })
    const block = q(container, "[data-stx-thinking-block]")
    expect(block).toHaveAttribute("data-status", "done")
    expect(block).toHaveTextContent("Reasoning")
    expect(block).toHaveTextContent("3s")
    expect(block).toHaveTextContent("Step 1")
    const toggle = screen.getByRole("button", { name: /Reasoning/ })
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    expect(block).not.toHaveTextContent("Step 1")
    await user.click(toggle)
    expect(block).toHaveTextContent("Step 2")

    const collapsed = renderKit("thinking_block", { props: { content: "Hidden", default_open: false } })
    expect(collapsed.container.querySelector("[data-stx-thinking-block]")).not.toHaveTextContent("Hidden")
    collapsed.unmount()

    const thinking = renderKit("thinking_block", { props: { content: "Hmm", status: "thinking" } })
    expect(thinking.container.querySelector("[data-stx-thinking-block]")).toHaveAttribute("data-status", "thinking")
    expect(screen.getByLabelText("Thinking in progress")).toBeInTheDocument()
    thinking.unmount()

    const errored = renderKit("thinking_block", { props: { content: "Oops", status: "error" } })
    expect(errored.container.querySelector("[data-stx-thinking-block]")).toHaveAttribute("data-status", "error")
    expect(errored.container.querySelector("[data-stx-thinking-block]")?.className).toContain("border-destructive/40")
  })
})

// Keep fireEvent referenced for future timer-based tests.
void fireEvent


describe("StepperKit linear sequence", () => {
  const items = [
    { label: "Ready", value: "0" },
    { label: "Get Set", value: "1" },
    { label: "Go", value: "2" },
  ]

  it("allows only the next step and earlier steps when linear is true", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("stepper", {
      props: { items, value: "0", linear: true },
      state: { value: "0" },
    })
    expect(q(container, '[data-stx-step-button="0"]')).not.toBeDisabled()
    expect(q(container, '[data-stx-step-button="1"]')).not.toBeDisabled()
    expect(q(container, '[data-stx-step-button="2"]')).toBeDisabled()
    await user.click(q(container, '[data-stx-step-button="2"]'))
    expect(setStateValue).not.toHaveBeenCalled()

    setStateValue.mockClear()
    const midway = renderKit("stepper", {
      props: { items, value: "1", linear: true },
      state: { value: "1" },
    })
    expect(q(midway.container, '[data-stx-step-button="0"]')).not.toBeDisabled()
    expect(q(midway.container, '[data-stx-step-button="2"]')).not.toBeDisabled()
    await user.click(q(midway.container, '[data-stx-step-button="2"]'))
    expect(midway.setStateValue).toHaveBeenCalledWith("value", "2")
  })
})

describe("BouncingImageKit", () => {
  it("renders a sized image with bounce animation when animate is true", () => {
    const { container } = renderKit("bouncing_image", {
      props: {
        src: "https://example.com/logo.png",
        animate: true,
        animation_time: 1200,
        height: 180,
        width: 320,
        alt: "Logo",
      },
    })
    const img = q<HTMLImageElement>(container, "img")
    expect(img).toHaveAttribute("src", "https://example.com/logo.png")
    expect(img).toHaveAttribute("alt", "Logo")
    expect(img).toHaveAttribute("width", "320")
    expect(img).toHaveAttribute("height", "180")
    expect(img).toHaveClass("stx-bouncing-image")
    expect(img.style.animationDuration).toBe("1200ms")
    expect(q(container, "[data-stx-bouncing-image]")).toHaveAttribute("data-animate", "true")
  })

  it("is static when animate is false and handles an empty source", () => {
    const { container } = renderKit("bouncing_image", {
      props: { src: "data:image/png;base64,AAAA", animate: false, height: 80, width: 120 },
    })
    const img = q<HTMLImageElement>(container, "img")
    expect(img).toHaveClass("stx-bouncing-image-static")
    expect(img.style.animationDuration).toBe("")
    const empty = renderKit("bouncing_image", { props: { src: "" } })
    expect(empty.container.querySelector("[data-stx-bouncing-image]")).toHaveAttribute("data-empty", "true")
  })
})

describe("CookieManagerKit", () => {
  function clearCookies() {
    for (const part of document.cookie.split(";")) {
      const name = part.split("=")[0]?.trim()
      if (name) document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0`
    }
  }

  beforeEach(() => {
    clearCookies()
  })

  it("reads and parses all readable cookies for getAll", () => {
    document.cookie = "plain=hello; Path=/"
    document.cookie = "count=42; Path=/"
    document.cookie = "flag=true; Path=/"
    const { container, setStateValue } = renderKit("cookie_manager", {
      props: { method: "getAll" },
      state: { cookies: {} },
    })
    const root = q(container, "[data-stx-cookie-manager]")
    expect(root).toHaveAttribute("hidden")
    expect(setStateValue).toHaveBeenCalledWith("cookies", { plain: "hello", count: 42, flag: true })
  })

  it("sets, encodes and deletes cookies", () => {
    const setting = renderKit("cookie_manager", {
      props: {
        method: "set",
        cookie: "session",
        value: "a b",
        options: { path: "/", same_site: "strict", expires: "2030-01-01T00:00:00Z" },
      },
      state: { cookies: {} },
    })
    expect(document.cookie).toContain("session=a%20b")
    expect(setting.setStateValue).toHaveBeenCalledWith("cookies", { session: "a b" })
    setting.unmount()

    const deleting = renderKit("cookie_manager", {
      props: { method: "delete", cookie: "session", options: { path: "/" } },
      state: { cookies: { session: "a b" } },
    })
    expect(document.cookie).not.toContain("session=")
    expect(deleting.setStateValue).toHaveBeenCalledWith("cookies", {})
  })

  it("does not loop when the stored cookie map already matches", () => {
    document.cookie = "theme=nord; Path=/"
    const { setStateValue } = renderKit("cookie_manager", {
      props: { method: "getAll" },
      state: { cookies: { theme: "nord" } },
    })
    expect(setStateValue).not.toHaveBeenCalled()
  })
})
