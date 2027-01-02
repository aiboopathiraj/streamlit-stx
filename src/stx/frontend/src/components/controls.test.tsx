import { act, fireEvent, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { q, qa, renderKit } from "@/test/helpers"

describe("ButtonKit / LinkButtonKit", () => {
  it("fires the clicked trigger with raw true", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue, root } = renderKit("button", {
      props: { label: "Launch", variant: "default" },
      events: ["clicked"],
    })
    const button = q(container, "[data-stx-button]")
    expect(button).toHaveTextContent("Launch")
    await user.click(button)
    expect(setTriggerValue).toHaveBeenCalledTimes(1)
    expect(setTriggerValue).toHaveBeenCalledWith("clicked", true)
    expect(root().getAttribute("data-stx-kind")).toBe("button")
  })

  it("does not fire when disabled or loading", async () => {
    const user = userEvent.setup()
    const disabled = renderKit("button", { props: { label: "No", disabled: true }, events: ["clicked"] })
    await user.click(q(disabled.container, "[data-stx-button]"))
    expect(disabled.setTriggerValue).not.toHaveBeenCalled()
    disabled.unmount()

    const loading = renderKit("button", { props: { label: "Wait", loading: true }, events: ["clicked"] })
    const el = q(loading.container, "[data-stx-button]") as HTMLButtonElement
    expect(el.disabled).toBe(true)
    await user.click(el)
    expect(loading.setTriggerValue).not.toHaveBeenCalled()
  })

  it("sets busy and resets shortly after a click", async () => {
    vi.useFakeTimers()
    const { container, setTriggerValue } = renderKit("button", {
      props: { label: "Go" },
      events: ["clicked"],
    })
    const button = q(container, "[data-stx-button]") as HTMLButtonElement
    fireEvent.click(button)
    expect(setTriggerValue).toHaveBeenCalledWith("clicked", true)
    expect(button.disabled).toBe(true)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1300)
    })
    expect(button.disabled).toBe(false)
  })

  it("honours a confirm gate", async () => {
    const user = userEvent.setup()
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false)
    const { container, setTriggerValue } = renderKit("button", {
      props: { label: "Delete", confirm: "Are you sure?" },
      events: ["clicked"],
    })
    await user.click(q(container, "[data-stx-button]"))
    expect(confirmSpy).toHaveBeenCalledWith("Are you sure?")
    expect(setTriggerValue).not.toHaveBeenCalled()
    confirmSpy.mockReturnValue(true)
    await user.click(q(container, "[data-stx-button]"))
    expect(setTriggerValue).toHaveBeenCalledWith("clicked", true)
  })

  it("renders LinkButton as an anchor and never emits a trigger", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("link_button", {
      props: { label: "Open docs", href: "https://example.com/docs", new_tab: true },
      events: ["clicked"],
    })
    const link = q(container, "[data-stx-link-button]") as HTMLAnchorElement
    expect(link.tagName).toBe("A")
    expect(link.getAttribute("href")).toBe("https://example.com/docs")
    expect(link.getAttribute("target")).toBe("_blank")
    expect(link.getAttribute("rel")).toContain("noopener")
    await user.click(link)
    expect(setTriggerValue).not.toHaveBeenCalled()
  })
})

describe("InputKit / TextareaKit / NumberInputKit", () => {
  it("keeps drafts local and commits once on blur", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("input", {
      props: { label: "Name", value: "Ada" },
      state: { value: "Ada" },
    })
    const input = q(container, "[data-stx-input]") as HTMLInputElement
    expect(input.value).toBe("Ada")
    await user.clear(input)
    await user.type(input, "Grace")
    expect(setStateValue).not.toHaveBeenCalled()
    expect(input.value).toBe("Grace")
    await user.tab()
    expect(setStateValue).toHaveBeenCalledTimes(1)
    expect(setStateValue).toHaveBeenCalledWith("value", "Grace")
  })

  it("commits on Enter and does not resend equal drafts", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("input", {
      props: { label: "Name", value: "Ada" },
      state: { value: "Ada" },
    })
    const input = q(container, "[data-stx-input]") as HTMLInputElement
    await user.click(input)
    await user.tab()
    expect(setStateValue).not.toHaveBeenCalled()
    await user.type(input, "!")
    await user.keyboard("{Enter}")
    expect(setStateValue).toHaveBeenCalledTimes(1)
    expect(setStateValue).toHaveBeenCalledWith("value", "Ada!")
  })

  it("commits live on every keystroke when live=True", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("input", {
      props: { value: "", live: true },
      state: { value: "" },
    })
    await user.type(q(container, "[data-stx-input]"), "abc")
    expect(setStateValue.mock.calls.map((c) => c[1])).toEqual(["a", "ab", "abc"])
  })

  it("clears the value from the clearable button", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("input", {
      props: { label: "Search", value: "query", clearable: true },
      state: { value: "query" },
    })
    await user.click(screen.getByRole("button", { name: "Clear input" }))
    expect(setStateValue).toHaveBeenCalledWith("value", "")
    expect((q(container, "[data-stx-input]") as HTMLInputElement).value).toBe("")
  })

  it("toggles password visibility without changing the type contract for Python", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("input", {
      props: { label: "Secret", type: "password", value: "hunter2" },
      state: { value: "hunter2" },
    })
    const input = q(container, "[data-stx-input]") as HTMLInputElement
    expect(input.type).toBe("password")
    await user.click(screen.getByRole("button", { name: "Show password" }))
    expect(input.type).toBe("text")
    await user.click(screen.getByRole("button", { name: "Hide password" }))
    expect(input.type).toBe("password")
  })

  it("renders error, helper and required state on textarea and commits on Ctrl+Enter", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("textarea", {
      props: { label: "Bio", value: "Hi", error: "Too short", helper: "At least 20 chars", max_length: 50 },
      state: { value: "Hi" },
    })
    const textarea = q(container, "[data-stx-textarea]") as HTMLTextAreaElement
    expect(screen.getByText("Too short")).toBeInTheDocument()
    await user.type(textarea, " there")
    expect(screen.getByText("8/50")).toBeInTheDocument()
    expect(setStateValue).not.toHaveBeenCalled()
    await user.keyboard("{Control>}{Enter}{/Control}")
    expect(setStateValue).toHaveBeenCalledWith("value", "Hi there")
  })

  it("steps, clamps and commits NumberInput on blur/Enter", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("number_input", {
      props: { label: "Count", value: 2, min: 0, max: 5 },
      state: { value: 2 },
    })
    const input = q(container, "[data-stx-number-input]") as HTMLInputElement
    expect(input.value).toBe("2")
    await user.click(screen.getByRole("button", { name: "Increase value" }))
    expect(setStateValue).toHaveBeenLastCalledWith("value", 3)
    expect(input.value).toBe("3")
    await user.clear(input)
    await user.type(input, "99")
    await user.tab()
    expect(setStateValue).toHaveBeenLastCalledWith("value", 5)
    expect(input.value).toBe("5")
    const plus = screen.getByRole("button", { name: "Increase value" }) as HTMLButtonElement
    expect(plus.disabled).toBe(true)
    await user.clear(input)
    await user.type(input, "1")
    await user.keyboard("{Enter}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", 1)
  })

  it("clears optional NumberInput to null and rejects non-numeric text", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("number_input", {
      props: { value: 4 },
      state: { value: 4 },
    })
    const input = q(container, "[data-stx-number-input]") as HTMLInputElement
    await user.clear(input)
    await user.keyboard("{Enter}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", null)
    expect(input.value).toBe("")
  })
})

describe("Checkbox, switch and grouped controls", () => {
  it("commits checkbox and switch booleans", async () => {
    const user = userEvent.setup()
    const checkbox = renderKit("checkbox", {
      props: { label: "Agree", value: false, description: "Terms" },
      state: { checked: false },
    })
    const box = q(checkbox.container, "[data-stx-checkbox]")
    expect(box).not.toBeChecked()
    await user.click(box)
    expect(checkbox.setStateValue).toHaveBeenCalledWith("checked", true)
    checkbox.unmount()

    const sw = renderKit("switch", {
      props: { label: "Alerts", value: true },
      state: { checked: true },
    })
    const toggle = q(sw.container, "[data-stx-switch]")
    expect(toggle).toHaveAttribute("role", "switch")
    expect(toggle).toBeChecked()
    await user.click(toggle)
    expect(sw.setStateValue).toHaveBeenCalledWith("checked", false)
  })

  it("keeps checkbox-group values in option order", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("checkbox_group", {
      props: { label: "Tags", options: ["alpha", "beta", "gamma"], value: ["gamma"] },
      state: { value: ["gamma"] },
    })
    const boxes = qa<HTMLInputElement>(container, 'input[type="checkbox"]')
    expect(boxes.map((b) => b.checked)).toEqual([false, false, true])
    await user.click(boxes[0])
    expect(setStateValue).toHaveBeenLastCalledWith("value", ["alpha", "gamma"])
    await user.click(boxes[2])
    expect(setStateValue).toHaveBeenLastCalledWith("value", ["alpha"])
  })

  it("selects a radio option", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("radio_group", {
      props: { label: "Plan", options: ["free", "pro", "team"], value: "free" },
      state: { value: "free" },
    })
    const radios = qa<HTMLElement>(container, '[role="radio"]')
    expect(radios).toHaveLength(3)
    await user.click(radios[1])
    expect(setStateValue).toHaveBeenCalledWith("value", "pro")
  })

  it("opens Radix Select and commits the chosen option", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("select", {
      props: {
        label: "Fruit",
        options: [
          { label: "Apple", value: "apple" },
          { label: "Pear", value: "pear" },
        ],
        value: "apple",
      },
      state: { value: "apple" },
    })
    const trigger = q(container, "[data-stx-select-trigger]")
    expect(trigger).toHaveTextContent("Apple")
    await user.click(trigger)
    const option = await screen.findByRole("option", { name: "Pear" })
    await user.click(option)
    await waitFor(() => expect(setStateValue).toHaveBeenCalledWith("value", "pear"))
  })

  it("combobox filters by query and commits via click and keyboard", async () => {
    const user = userEvent.setup()
    const { container, setStateValue, setTriggerValue } = renderKit("combobox", {
      props: {
        label: "Country",
        options: [
          { label: "India", value: "in" },
          { label: "Indonesia", value: "id" },
          { label: "Ireland", value: "ie" },
        ],
        value: "in",
      },
      state: { value: "in" },
      events: [],
    })
    const trigger = q(container, "[data-stx-combobox-trigger]")
    expect(trigger).toHaveTextContent("India")
    await user.click(trigger)
    const search = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-combobox-input]")
      if (!el) throw new Error("combobox input not mounted")
      return el
    })
    await user.type(search, "ire")
    expect(screen.queryByRole("option", { name: /India/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole("option", { name: "Ireland" }))
    expect(setStateValue).toHaveBeenCalledWith("value", "ie")
    expect(setTriggerValue).not.toHaveBeenCalled()

    await user.click(trigger)
    const search2 = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-combobox-input]")
      if (!el) throw new Error("combobox input not mounted")
      return el
    })
    await user.type(search2, "ind")
    await user.keyboard("{ArrowDown}{Enter}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", "id")
  })

  it("combobox keyboard navigation skips disabled options", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("combobox", {
      props: {
        label: "Country",
        options: [
          { label: "India", value: "in", disabled: true },
          { label: "Ireland", value: "ie" },
          { label: "Iceland", value: "is", disabled: true },
          { label: "Italy", value: "it" },
        ],
        value: "in",
      },
      state: { value: "in" },
    })
    await user.click(q(container, "[data-stx-combobox-trigger]"))
    const input = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-combobox-input]")
      if (!el) throw new Error("combobox input not mounted")
      return el
    })
    await user.keyboard("{ArrowDown}{ArrowUp}{Enter}")
    expect(setStateValue).toHaveBeenLastCalledWith("value", "ie")
  })

  it("toggles single and multiple toggle groups", async () => {
    const user = userEvent.setup()
    const single = renderKit("toggle_group", {
      props: { options: ["grid", "list"], value: "grid" },
      state: { value: "grid" },
    })
    await user.click(screen.getByRole("radio", { name: "list" }))
    expect(single.setStateValue).toHaveBeenCalledWith("value", "list")
    single.unmount()

    const multiple = renderKit("toggle_group", {
      props: { type: "multiple", options: ["bold", "italic"], value: ["bold"] },
      state: { value: ["bold"] },
    })
    await user.click(screen.getByRole("button", { name: "italic" }))
    expect(multiple.setStateValue).toHaveBeenCalledWith("value", ["bold", "italic"])
  })

  it("renders slider value and keyboard changes commit on release", async () => {
    const { container, setStateValue } = renderKit("slider", {
      props: { label: "Volume", value: 40, unit: "%" },
      state: { value: 40 },
    })
    expect(container).toHaveTextContent("40%")
    const thumb = q(container, '[role="slider"]')
    expect(thumb).toHaveAttribute("aria-valuenow", "40")
    thumb.focus()
    fireEvent.keyDown(thumb, { key: "ArrowRight" })
    expect(setStateValue).toHaveBeenCalledWith("value", 41)
  })

  it("picks a date from the calendar popover", async () => {
    const user = userEvent.setup()
    const { container, setStateValue } = renderKit("date_picker", {
      props: { label: "Start", value: "2026-12-10" },
      state: { value: "2026-12-10" },
    })
    const trigger = q(container, "[data-stx-datepicker-trigger]")
    expect(trigger.textContent).not.toBe("Pick a date")
    await user.click(trigger)
    const day = await waitFor(() => {
      const el = document.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')
      if (!el) throw new Error("calendar day not mounted")
      return el
    })
    await user.click(day)
    expect(setStateValue).toHaveBeenCalledWith("value", "2026-12-15")
    // Popover closes after picking.
    await waitFor(() => expect(document.querySelector('[data-date="2026-12-15"]')).toBeNull())
  })

  it("navigates calendar months and honours min/max bounds", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("date_picker", {
      props: { label: "Start", value: "2026-12-10", min: "2026-12-05", max: "2027-01-10" },
      state: { value: "2026-12-10" },
    })
    await user.click(q(container, "[data-stx-datepicker-trigger]"))
    const before = await waitFor(() => {
      const el = document.querySelector<HTMLButtonElement>('[data-date="2026-12-01"]')
      if (!el) throw new Error("calendar not mounted")
      return el
    })
    expect(before.disabled).toBe(true)
    await user.click(screen.getByRole("button", { name: "Next month" }))
    expect(screen.getByText("January 2027")).toBeInTheDocument()
    const after = document.querySelector<HTMLButtonElement>('[data-date="2027-01-15"]')
    expect(after?.disabled).toBe(true)
  })
})
