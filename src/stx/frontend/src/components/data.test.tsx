import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { q, qa, renderKit } from "@/test/helpers"

const PEOPLE = [
  { name: "Grace", role: "Admiral", age: 85 },
  { name: "Ada", role: "Engineer", age: 36 },
  { name: "Linus", role: "Maintainer", age: 56 },
  { name: "Margaret", role: "Director", age: 87 },
  { name: "Alan", role: "Logician", age: 41 },
]

const COLUMNS = [
  { key: "name", label: "Name", sortable: true },
  { key: "role", label: "Role", sortable: true },
  { key: "age", label: "Age", sortable: true, align: "right" },
]

function rowNames(container: HTMLElement): string[] {
  return qa(container, "tbody tr").map((tr) => tr.querySelector("td")?.textContent ?? "")
}

describe("DataGridKit", () => {
  it("renders columns, rows and summary", () => {
    const { container } = renderKit("data_grid", {
      props: { title: "People", columns: COLUMNS, rows: PEOPLE },
    })
    expect(screen.getByRole("table", { name: "People" })).toBeInTheDocument()
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Name", "Role", "Age"])
    expect(rowNames(container)).toEqual(["Grace", "Ada", "Linus", "Margaret", "Alan"])
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("Showing 1–5 of 5 rows")
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument()
  })

  it("sorts ascending, descending and back with header clicks", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("data_grid", {
      props: { title: "People", columns: COLUMNS, rows: PEOPLE, paginated: false },
    })
    const ageHeader = screen.getByRole("columnheader", { name: /Age/ })
    const sortButton = screen.getByRole("button", { name: /Age/ })
    // TanStack sorts numeric columns descending first by default.
    await user.click(sortButton)
    expect(ageHeader).toHaveAttribute("aria-sort", "descending")
    expect(rowNames(container)).toEqual(["Margaret", "Grace", "Linus", "Alan", "Ada"])
    await user.click(sortButton)
    expect(ageHeader).toHaveAttribute("aria-sort", "ascending")
    expect(rowNames(container)).toEqual(["Ada", "Alan", "Linus", "Grace", "Margaret"])
    await user.click(sortButton)
    expect(ageHeader).toHaveAttribute("aria-sort", "none")
    expect(rowNames(container)).toEqual(["Grace", "Ada", "Linus", "Margaret", "Alan"])
  })

  it("does not sort non-sortable columns", () => {
    const { container } = renderKit("data_grid", {
      props: { columns: [{ key: "name", label: "Name", sortable: false }, "role"], rows: PEOPLE, paginated: false },
    })
    expect(screen.queryByRole("button", { name: /Name/ })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: /role/ })).toBeInTheDocument()
    expect(rowNames(container)).toHaveLength(5)
  })

  it("filters rows client-side and shows the empty state", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("data_grid", {
      props: { columns: COLUMNS, rows: PEOPLE, filterable: true, filter_placeholder: "Find people…" },
    })
    const filter = q(container, "[data-stx-datagrid-filter]") as HTMLInputElement
    await user.type(filter, "engineer")
    expect(rowNames(container)).toEqual(["Ada"])
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("Showing 1–1 of 1 row")
    // The page indicator must follow the filtered row count, not total rows.
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument()
    await user.clear(filter)
    await user.type(filter, "zzzzz")
    expect(screen.getByText("No rows to display.")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Clear filter" }))
    expect(rowNames(container)).toHaveLength(5)
  })

  it("paginates client-side rows", async () => {
    const user = userEvent.setup()
    const rows = Array.from({ length: 23 }, (_, i) => ({ id: i + 1, name: `Row ${String(i + 1).padStart(2, "0")}`, value: i }))
    const { container } = renderKit("data_grid", {
      props: {
        columns: ["name", "value"],
        rows,
        page_size: 10,
      },
    })
    expect(rowNames(container)).toHaveLength(10)
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument()
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("Showing 1–10 of 23 rows")
    expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(true)
    await user.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument()
    expect(rowNames(container)[0]).toBe("Row 11")
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("Showing 11–20 of 23 rows")
    await user.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument()
    expect(rowNames(container)).toHaveLength(3)
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true)
    await user.click(screen.getByRole("button", { name: "Previous page" }))
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument()
  })

  it("falls back to a safe page size and page when props are non-numeric", () => {
    const rows = Array.from({ length: 23 }, (_, i) => ({ name: `Row ${i + 1}` }))
    const view = renderKit("data_grid", {
      props: { columns: ["name"], rows, page_size: "not-a-number" },
    })
    expect(rowNames(view.container)).toHaveLength(10)
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument()
    view.unmount()

    const server = renderKit("data_grid", {
      props: { columns: ["name"], rows, server_side: true, total_rows: 42, page: "nope", page_size: 10 },
      state: { page: "nope" },
    })
    expect(screen.getByText("Page 1 of 5")).toBeInTheDocument()
    expect(server.container.querySelector("[data-stx-datagrid-summary]")).toHaveTextContent("Showing 1–10 of 42 (42 total) rows")
  })

  it("selects rows and emits the selected row objects", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue, setStateValue } = renderKit("data_grid", {
      props: { columns: COLUMNS, rows: PEOPLE, paginated: false, selectable: true, selection_label: "Use selection" },
      events: ["selection_change"],
    })
    expect(screen.queryByRole("button", { name: /Use selection/ })).not.toBeInTheDocument()
    const rowBoxes = screen.getAllByRole("checkbox", { name: /Select row/ })
    expect(rowBoxes).toHaveLength(5)
    await user.click(rowBoxes[0])
    await user.click(rowBoxes[2])
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("2 selected")
    const apply = screen.getByRole("button", { name: "Use selection (2)" })
    await user.click(apply)
    expect(setTriggerValue).toHaveBeenCalledWith("selection_change", [PEOPLE[0], PEOPLE[2]])
    expect(setStateValue).not.toHaveBeenCalled()
  })

  it("supports select-all on the current page", async () => {
    const user = userEvent.setup()
    const rows = Array.from({ length: 12 }, (_, i) => ({ name: `Row ${i + 1}` }))
    const { container } = renderKit("data_grid", {
      props: { columns: ["name"], rows, page_size: 5, selectable: true },
      events: ["selection_change"],
    })
    await user.click(screen.getByRole("checkbox", { name: "Select all rows on this page" }))
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("5 selected")
    await user.click(screen.getByRole("checkbox", { name: "Select row 1" }))
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("4 selected")
  })

  it("emits row_click but ignores clicks on interactive children", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("data_grid", {
      props: { columns: COLUMNS, rows: PEOPLE, paginated: false, selectable: true, row_click: true },
      events: ["row_click", "selection_change"],
    })
    const cells = qa(container, "tbody tr")[1].querySelectorAll("td")
    await user.click(cells[1])
    expect(setTriggerValue).toHaveBeenCalledWith("row_click", { index: 1, row: PEOPLE[1] })
    await user.click(screen.getByRole("checkbox", { name: "Select row 3" }))
    expect(setTriggerValue).toHaveBeenCalledTimes(1)
  })

  it("does not emit row_click when row_click is falsy", async () => {
    const user = userEvent.setup()
    const { container, setTriggerValue } = renderKit("data_grid", {
      props: { columns: COLUMNS, rows: PEOPLE, paginated: false },
      events: ["row_click"],
    })
    await user.click(qa(container, "tbody tr")[0].querySelectorAll("td")[0])
    expect(setTriggerValue).not.toHaveBeenCalled()
  })

  it("uses the committed server page state and requests pages via 'page'", async () => {
    const user = userEvent.setup()
    const rows = Array.from({ length: 10 }, (_, i) => ({ name: `Server row ${i + 11}` }))
    const { container, setStateValue, setTriggerValue } = renderKit("data_grid", {
      props: {
        columns: ["name"],
        rows,
        server_side: true,
        total_rows: 42,
        page: 1,
        page_size: 10,
        filterable: true,
        selectable: true,
      },
      state: { page: 1 },
      events: ["selection_change"],
    })
    expect(container.querySelector("[data-stx-datagrid-filter]")).toBeNull()
    expect(screen.getByText("Page 1 of 5")).toBeInTheDocument()
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("Showing 1–10 of 42 (42 total) rows")
    expect(qa(container, "tbody tr")[0].querySelectorAll("td")[1].textContent).toBe("Server row 11")
    await user.click(screen.getByRole("button", { name: "Next page" }))
    expect(setStateValue).toHaveBeenCalledWith("page", 2)
    // The client optimistically reflects the requested page while Python reruns.
    expect(screen.getByText("Page 2 of 5")).toBeInTheDocument()
    // Server-side sorting is disabled.
    expect(screen.queryByRole("button", { name: /name/ })).not.toBeInTheDocument()
    expect(setTriggerValue).not.toHaveBeenCalled()
  })

  it("renders the committed server page passed in state", () => {
    const rows = Array.from({ length: 2 }, (_, i) => ({ name: `Tail row ${i + 41}` }))
    const { container } = renderKit("data_grid", {
      props: { columns: ["name"], rows, server_side: true, total_rows: 42, page: 1, page_size: 10 },
      state: { page: 5 },
    })
    expect(screen.getByText("Page 5 of 5")).toBeInTheDocument()
    expect(rowNames(container)).toEqual(["Tail row 41", "Tail row 42"])
    expect(q(container, "[data-stx-datagrid-summary]")).toHaveTextContent("Showing 41–42 of 42 (42 total) rows")
  })

  it("clamps an out-of-range server page and handles empty server results", () => {
    const view = renderKit("data_grid", {
      props: { columns: ["name"], rows: [], server_side: true, total_rows: 0, page_size: 10 },
      state: { page: 99 },
    })
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument()
    expect(view.container.querySelector("[data-stx-datagrid-summary]")).toHaveTextContent("0 rows")
    expect(screen.getByText("No rows to display.")).toBeInTheDocument()
  })

  it("formats special cell values, badges and custom empty text", () => {
    const rows = [{ name: "Ada", score: 98.6, active: true, status: "ok", when: "2026-12-26", empty: null, flag: false }]
    const { container } = renderKit("data_grid", {
      props: {
        columns: [
          { key: "name", label: "Name" },
          { key: "score", label: "Score", format: "progress" },
          { key: "active", label: "Active", format: "boolean" },
          { key: "status", label: "Status", format: "badge", badge_variant: "success" },
          { key: "when", label: "When", format: "date" },
          { key: "empty", label: "Empty" },
          { key: "flag", label: "Flag", format: "boolean" },
        ],
        rows,
        paginated: false,
      },
    })
    const cells = Array.from(container.querySelectorAll("tbody tr td")).map((td) => td.textContent)
    expect(cells[1]).toContain("99%")
    expect(cells[2]).toContain("Yes")
    expect(cells[3]).toContain("ok")
    expect(cells[4]).toMatch(/2026/)
    expect(cells[5]).toBe("—")
    expect(cells[6]).toContain("No")
    expect(qa(container, "tbody tr td")[3].querySelector("span")).toHaveTextContent("ok")
  })

  it("renders empty_text when there are no columns or rows", () => {
    const { container } = renderKit("data_grid", { props: { columns: [], rows: [], empty_text: "Nothing to show" } })
    expect(screen.getByText("Nothing to show")).toBeInTheDocument()
    expect(container.querySelector("[data-stx-datagrid]")).not.toBeNull()
  })
})

describe("JsonViewerKit", () => {
  it("renders nested data expanded up to the configured depth and toggles nodes", async () => {
    const user = userEvent.setup()
    const { container } = renderKit("json_viewer", {
      props: { title: "Payload", data: { user: { name: "Ada", roles: ["admin", "author"] }, count: 2, ok: true, none: null } },
    })
    expect(container).toHaveTextContent("Payload")
    expect(container).toHaveTextContent('"Ada"')
    expect(container).toHaveTextContent("count:")
    expect(container).toHaveTextContent("null")
    // Depth 2 is the default: the roles array is summarized, not expanded.
    expect(container).not.toHaveTextContent("admin")
    await user.click(screen.getByRole("button", { name: "[2 items]" }))
    expect(container).toHaveTextContent("admin")
    expect(container).toHaveTextContent("author")
    const collapse = screen.getByRole("button", { name: /Collapse root/ })
    await user.click(collapse)
    expect(screen.getByRole("button", { name: /Expand root/ })).toBeInTheDocument()
    expect(container).not.toHaveTextContent('"Ada"')
    expect(container).toHaveTextContent("{4 keys}")
    await user.click(screen.getByRole("button", { name: "{4 keys}" }))
    expect(container).toHaveTextContent('"Ada"')
  })

  it("shows collapsed summaries for deeper levels", () => {
    const { container } = renderKit("json_viewer", {
      props: { data: { a: { b: { c: { d: 1 } } } }, expanded_depth: 1 },
    })
    expect(container).toHaveTextContent("{1 key}")
  })

  it("copies the pretty-printed JSON and shows Copied feedback", async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    const { container } = renderKit("json_viewer", { props: { data: { a: 1 } } })
    await user.click(q(container, "[data-stx-json-copy]"))
    expect(writeText).toHaveBeenCalledWith(JSON.stringify({ a: 1 }, null, 2))
    await waitFor(() => expect(q(container, "[data-stx-json-copy]")).toHaveTextContent("Copied"))
  })

  it("hides copy when copyable is false and tolerates circular data", () => {
    const circular: Record<string, unknown> = { a: 1 }
    circular.self = circular
    const { container } = renderKit("json_viewer", { props: { data: circular, copyable: false, title: "Raw" } })
    expect(container.querySelector("[data-stx-json-copy]")).toBeNull()
    expect(container).toHaveTextContent("Raw")
    expect(container).toHaveTextContent("self:")
    expect(container).toHaveTextContent("{2 keys}")
  })
})
