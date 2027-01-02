import { fireEvent, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { q, renderKit } from "@/test/helpers"

describe("DialogKit / AlertDialogKit", () => {
  it("opens a dialog, confirms, and triggers confirm + closes", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("dialog", {
      props: {
        trigger_label: "Publish",
        title: "Publish release?",
        description: "This will notify subscribers.",
        body: "Version 0.1.0 will be published.",
        confirm_label: "Publish now",
        cancel_label: "Not yet",
      },
      events: ["confirm", "cancel"],
    })
    await user.click(q(container, "[data-stx-dialog-trigger]"))
    const dialog = await screen.findByRole("dialog")
    expect(dialog).toHaveTextContent("Publish release?")
    expect(dialog).toHaveTextContent("This will notify subscribers.")
    expect(dialog).toHaveTextContent("Version 0.1.0 will be published.")
    await user.click(screen.getByRole("button", { name: "Publish now" }))
    expect(setTriggerValue).toHaveBeenCalledWith("confirm", true)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("cancels from the cancel button and the close button", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("dialog", {
      props: { trigger_label: "Open", title: "Details" },
      events: ["confirm", "cancel"],
    })
    await user.click(q(container, "[data-stx-dialog-trigger]"))
    await screen.findByRole("dialog")
    await user.click(screen.getByRole("button", { name: "Cancel" }))
    expect(setTriggerValue).toHaveBeenLastCalledWith("cancel", true)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

    await user.click(q(container, "[data-stx-dialog-trigger]"))
    await screen.findByRole("dialog")
    await user.click(screen.getByRole("button", { name: "Close dialog" }))
    expect(setTriggerValue).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("closes a regular dialog with Escape locally without emitting cancel", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("dialog", {
      props: { trigger_label: "Open", title: "Details" },
      events: ["confirm", "cancel"],
    })
    await user.click(q(container, "[data-stx-dialog-trigger]"))
    await screen.findByRole("dialog")
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(setTriggerValue).not.toHaveBeenCalled()
  })

  it("keeps alert dialogs open on Escape and never emits cancel for dismissal", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("alert_dialog", {
      props: { trigger_label: "Delete", title: "Delete item?", body: "Cannot be undone." },
      events: ["confirm", "cancel"],
    })
    await user.click(q(container, "[data-stx-dialog-trigger]"))
    await screen.findByRole("alertdialog")
    await user.keyboard("{Escape}")
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    expect(setTriggerValue).not.toHaveBeenCalled()
  })

  it("renders an alert dialog for kind=alert_dialog and hides cancel when asked", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("alert_dialog", {
      props: { trigger_label: "Delete", title: "Delete item?", body: "Cannot be undone.", show_cancel: false, items: ["Owner: Ada"] },
    })
    await user.click(q(container, "[data-stx-dialog-trigger]"))
    const dialog = await screen.findByRole("alertdialog")
    expect(dialog).toHaveTextContent("Delete item?")
    expect(dialog).toHaveTextContent("Owner: Ada")
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument()
  })

  it("does not open when the trigger is disabled", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("dialog", { props: { disabled: true, trigger_label: "Open" } })
    await user.click(q(container, "[data-stx-dialog-trigger]"))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})

describe("SheetKit", () => {
  it("opens a sheet panel and closes with the close button", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("sheet", {
      props: {
        trigger_label: "Filters",
        title: "Advanced filters",
        description: "Refine the result set",
        body: "Panel body copy",
        items: [{ label: "Rows", value: "120" }],
        side: "left",
      },
    })
    await user.click(q(container, "[data-stx-sheet-trigger]"))
    const sheet = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-stx-sheet-content]")
      if (!el) throw new Error("sheet not mounted")
      return el
    })
    expect(sheet).toHaveTextContent("Advanced filters")
    expect(sheet).toHaveTextContent("Refine the result set")
    expect(sheet).toHaveTextContent("Panel body copy")
    expect(sheet).toHaveTextContent("120")
    expect(sheet.className).toContain("stx-sheet-left")
    await user.click(screen.getByRole("button", { name: "Close panel" }))
    await waitFor(() => expect(document.querySelector("[data-stx-sheet-content]")).toBeNull())
  })
})

describe("PopoverKit / TooltipKit", () => {
  it("opens popover content", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("popover", {
      props: { label: "What is this?", title: "Scoring", content: "Rates are normalized." },
    })
    await user.click(q(container, "[data-stx-popover-trigger]"))
    expect(await screen.findByText("Rates are normalized.")).toBeInTheDocument()
    expect(screen.getByText("Scoring")).toBeInTheDocument()
  })

  it("shows a tooltip on hover", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("tooltip", {
      props: { label: "Help", content: "Explains the metric", delay: 0 },
    })
    await user.hover(q(container, "[data-stx-tooltip-trigger]"))
    const tip = await screen.findByText("Explains the metric")
    expect(tip).toBeInTheDocument()
  })
})

describe("DropdownMenuKit", () => {
  it("opens and emits select with the item value", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("dropdown_menu", {
      props: {
        label: "Actions",
        items: [{ label: "Edit", value: "edit" }, { separator: true }, { label: "Delete", value: "delete", destructive: true }],
      },
      events: ["select"],
    })
    await user.click(q(container, "[data-stx-dropdown-trigger]"))
    const item = await screen.findByRole("menuitem", { name: "Delete" })
    await user.click(item)
    expect(setTriggerValue).toHaveBeenCalledWith("select", "delete")
  })

  it("ignores disabled items", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("dropdown_menu", {
      props: { label: "Actions", items: [{ label: "Archive", value: "archive", disabled: true }, { label: "Copy", value: "copy" }] },
      events: ["select"],
    })
    await user.click(q(container, "[data-stx-dropdown-trigger]"))
    await screen.findByRole("menuitem", { name: "Archive" })
    const disabled = screen.getByRole("menuitem", { name: "Archive" })
    expect(disabled).toHaveAttribute("aria-disabled", "true")
    await user.click(disabled)
    expect(setTriggerValue).not.toHaveBeenCalled()
  })
})

describe("CommandPaletteKit", () => {
  const groups = [
    {
      heading: "Navigate",
      items: [
        { label: "Open dashboard", value: "dashboard", description: "Main metrics", shortcut: "G D" },
        { label: "Open settings", value: "settings", keywords: "prefs config" },
      ],
    },
    {
      heading: "Actions",
      items: [{ label: "Create dataset", value: "dataset" }, { label: "Refresh cache", value: "refresh" }],
    },
  ]

  it("opens from the trigger, filters, and selects with click", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("command_palette", {
      props: { groups, trigger_label: "Jump to…", placeholder: "Search commands…" },
      events: ["select"],
    })
    const trigger = q(container, "[data-stx-command-trigger]")
    expect(trigger).toHaveTextContent("Jump to…")
    await user.click(trigger)
    const input = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-command-input]")
      if (!el) throw new Error("command input not mounted")
      return el
    })
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(document.querySelectorAll("[data-stx-command-item]")).toHaveLength(4)
    await user.type(input, "prefs config")
    expect(document.querySelectorAll("[data-stx-command-item]")).toHaveLength(1)
    expect(screen.getByRole("option", { name: /Open settings/ })).toBeInTheDocument()
    await user.click(screen.getByRole("option", { name: /Open settings/ }))
    expect(setTriggerValue).toHaveBeenCalledWith("select", "settings")
    await waitFor(() => expect(document.querySelector("[data-stx-command-input]")).toBeNull())
  })

  it("supports arrow navigation and Enter", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("command_palette", {
      props: { groups },
      events: ["select"],
    })
    await user.click(q(container, "[data-stx-command-trigger]"))
    const input = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-command-input]")
      if (!el) throw new Error("command input not mounted")
      return el
    })
    await user.keyboard("{ArrowDown}{Enter}")
    expect(setTriggerValue).toHaveBeenCalledWith("select", "settings")
    expect(input.isConnected).toBe(false)
  })

  it("opens with Ctrl/Cmd+K and closes with Escape; ignores unregistered events", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("command_palette", {
      props: { groups },
      events: [],
    })
    fireEvent.keyDown(window, { key: "k", ctrlKey: true, metaKey: true })
    await waitFor(() => expect(document.querySelector("[data-stx-command-input]")).not.toBeNull())
    await user.keyboard("{Escape}")
    await waitFor(() => expect(document.querySelector("[data-stx-command-input]")).toBeNull())
    // Opens again and picks an item without emitting when no event registered.
    fireEvent.keyDown(window, { key: "k", ctrlKey: true, metaKey: true })
    const input = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-command-input]")
      if (!el) throw new Error("command input not mounted")
      return el
    })
    await user.type(input, "refresh{Enter}")
    expect(setTriggerValue).not.toHaveBeenCalled()
    expect(container.querySelector("[data-stx-command-trigger]")).not.toBeNull()
  })

  it("generates unique list and option ids for multiple palettes", async () => {
    const user = userEvent.setup()
    const first = renderKit("command_palette", { props: { groups }, frontendKey: "one" })
    const second = renderKit("command_palette", { props: { groups }, frontendKey: "two" })

    await user.click(q(first.container, "[data-stx-command-trigger]"))
    const firstInput = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-command-input]")
      if (!el) throw new Error("first command input not mounted")
      return el
    })
    const firstListId = firstInput.getAttribute("aria-controls") || ""
    const firstItemIds = Array.from(document.querySelectorAll("[data-stx-command-item]")).map((el) => el.id)
    expect(firstListId).not.toBe("stx-command-list")
    expect(document.getElementById(firstListId)).not.toBeNull()
    await user.keyboard("{Escape}")
    await waitFor(() => expect(document.querySelector("[data-stx-command-input]")).toBeNull())

    await user.click(q(second.container, "[data-stx-command-trigger]"))
    const secondInput = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-command-input]")
      if (!el) throw new Error("second command input not mounted")
      return el
    })
    const secondListId = secondInput.getAttribute("aria-controls") || ""
    const secondItemIds = Array.from(document.querySelectorAll("[data-stx-command-item]")).map((el) => el.id)
    expect(secondListId).not.toBe(firstListId)
    expect(secondListId).not.toBe("stx-command-list")
    expect(document.getElementById(secondListId)).not.toBeNull()
    const allItemIds = [...firstItemIds, ...secondItemIds]
    expect(new Set(allItemIds).size).toBe(allItemIds.length)
  })

  it("shows the empty state when nothing matches", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("command_palette", {
      props: { groups, empty_text: "Nothing matched." },
    })
    await user.click(q(container, "[data-stx-command-trigger]"))
    const input = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>("[data-stx-command-input]")
      if (!el) throw new Error("command input not mounted")
      return el
    })
    await user.type(input, "zzzz")
    expect(screen.getByText("Nothing matched.")).toBeInTheDocument()
    await user.keyboard("{Enter}")
    expect(document.querySelector("[data-stx-command-input]")).not.toBeNull()
  })
})
