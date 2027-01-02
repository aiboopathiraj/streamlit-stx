import { useEffect, useMemo, useState } from "react"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Copy,
  Minus,
  Search,
  X,
} from "lucide-react"
import { useStx, useStxState, useTrigger } from "@/lib/bridge"
import { cn, copyText, formatDisplayDate } from "@/lib/utils"
import { Badge } from "./ui"

/* ------------------------------------------------------------------ */
/* DataGrid (TanStack Table v8)                                        */
/* ------------------------------------------------------------------ */

type GridColumn = {
  key: string
  label: string
  sortable: boolean
  align: "left" | "right" | "center"
  format: string
  width?: string
  badgeVariant?: string
}

function normalizeColumns(raw: unknown): GridColumn[] {
  if (!Array.isArray(raw)) return []
  return raw.map((col, i) => {
    if (typeof col === "string") {
      return { key: col, label: col, sortable: true, align: "left", format: "auto" }
    }
    const c = (col ?? {}) as Record<string, unknown>
    const key = String(c.key ?? c.accessor ?? c.id ?? `col-${i}`)
    const align = c.align === "right" || c.align === "center" ? c.align : "left"
    return {
      key,
      label: String(c.label ?? c.header ?? key),
      sortable: c.sortable !== false,
      align,
      format: String(c.format ?? "auto"),
      width: c.width === undefined ? undefined : typeof c.width === "number" ? `${c.width}px` : String(c.width),
      badgeVariant: c.badge_variant ? String(c.badge_variant) : undefined,
    }
  })
}

const BADGE_BY_VALUE: Record<string, string> = {
  active: "success",
  completed: "success",
  success: "success",
  healthy: "success",
  paid: "success",
  pending: "warning",
  processing: "info",
  running: "info",
  warning: "warning",
  failed: "destructive",
  error: "destructive",
  cancelled: "destructive",
  inactive: "muted",
  draft: "muted",
}

function formatCell(value: unknown, column: GridColumn) {
  if (value === null || value === undefined || value === "") {
    return <span className="text-muted-foreground/60">—</span>
  }
  if (column.format === "badge") {
    const text = String(value)
    return (
      <Badge variant={(BADGE_BY_VALUE[text.toLowerCase()] || column.badgeVariant || "secondary") as never}>
        {text}
      </Badge>
    )
  }
  if (column.format === "boolean") {
    const truthy = value === true || value === "true" || value === 1 || value === "yes"
    return truthy ? (
      <span className="inline-flex items-center gap-1 text-[color-mix(in_oklab,var(--success)_80%,var(--foreground))]">
        <Check className="size-3.5" /> Yes
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Minus className="size-3.5" /> No
      </span>
    )
  }
  if (column.format === "progress") {
    const n = Math.max(0, Math.min(100, Number(value) || 0))
    return (
      <span className="flex items-center gap-2">
        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
          <span className="block h-full rounded-full bg-primary" style={{ width: `${n}%` }} />
        </span>
        <span className="text-xs tabular-nums text-muted-foreground">{Math.round(n)}%</span>
      </span>
    )
  }
  if (column.format === "date") {
    return <span className="tabular-nums">{formatDisplayDate(String(value)) || String(value)}</span>
  }
  if (column.format === "mono" || column.format === "code") {
    return <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">{String(value)}</code>
  }
  if (column.format === "number" || (column.format === "auto" && typeof value === "number")) {
    const n = Number(value)
    if (Number.isFinite(n)) {
      return <span className="tabular-nums">{n.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
    }
  }
  return <span>{String(value)}</span>
}

export function DataGridKit() {
  const { props } = useStx()
  const trigger = useTrigger()
  const columns = useMemo(() => normalizeColumns(props.columns), [props.columns])
  const rows = useMemo<Record<string, unknown>[]>(
    () => (Array.isArray(props.rows) ? (props.rows as Record<string, unknown>[]) : []),
    [props.rows],
  )
  const parsedPageSize = Number(props.page_size)
  const pageSize =
    Number.isFinite(parsedPageSize) && parsedPageSize >= 1 ? Math.floor(parsedPageSize) : 10
  const paginated = props.paginated !== false
  const filterable = Boolean(props.filterable) && !props.server_side
  const selectable = Boolean(props.selectable)
  const serverSide = Boolean(props.server_side)
  const density = props.density === "compact" ? "py-1.5" : "py-2.5"

  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  // Server-side pagination is a single persistent state key ("page", 1-based).
  const parsedPage = Number(props.page)
  const initialPage = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1
  const [serverPage, setServerPage] = useStxState<number>("page", initialPage)
  const [clientPagination, setClientPagination] = useState<PaginationState>({ pageIndex: 0, pageSize })

  useEffect(() => {
    setClientPagination((p) => (p.pageSize === pageSize ? p : { ...p, pageSize, pageIndex: 0 }))
  }, [pageSize])

  const rawTotalRows = Number(props.total_rows ?? rows.length)
  const totalRows = serverSide
    ? Number.isFinite(rawTotalRows)
      ? Math.max(0, Math.floor(rawTotalRows))
      : rows.length
    : rows.length
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize))
  const rawServerPage = Number(serverPage)
  const currentServerPage =
    Number.isFinite(rawServerPage) && rawServerPage >= 1 ? Math.floor(rawServerPage) : initialPage

  const pagination: PaginationState = serverSide
    ? { pageIndex: Math.min(Math.max(0, currentServerPage - 1), pageCount - 1), pageSize }
    : clientPagination

  const handlePaginationChange = (updater: PaginationState | ((old: PaginationState) => PaginationState)) => {
    const next = typeof updater === "function" ? updater(pagination) : updater
    if (serverSide) {
      setServerPage(next.pageIndex + 1)
    } else {
      setClientPagination(next)
    }
  }

  const columnDefs = useMemo<ColumnDef<Record<string, unknown>>[]>(() => {
    const defs: ColumnDef<Record<string, unknown>>[] = []
    if (selectable) {
      defs.push({
        id: "__select",
        enableSorting: false,
        enableGlobalFilter: false,
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all rows on this page"
            className="checkbox checkbox-primary checkbox-xs"
            checked={table.getIsAllPageRowsSelected()}
            ref={(el) => {
              if (el) el.indeterminate = table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
            }}
            onChange={(e) => table.toggleAllPageRowsSelected(e.target.checked)}
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select row ${row.index + 1}`}
            className="checkbox checkbox-primary checkbox-xs"
            checked={row.getIsSelected()}
            onChange={(e) => row.toggleSelected(e.target.checked)}
          />
        ),
      })
    }
    for (const col of columns) {
      defs.push({
        id: col.key,
        accessorFn: (row) => row[col.key],
        enableSorting: col.sortable && !serverSide,
        enableGlobalFilter: true,
        header: col.label,
        cell: (info) => formatCell(info.getValue(), col),
      })
    }
    return defs
  }, [columns, selectable, serverSide])

  const table = useReactTable({
    data: rows,
    columns: columnDefs,
    state: { sorting, globalFilter, rowSelection, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: handlePaginationChange,
    getRowId: (row) => String(rows.indexOf(row)),
    globalFilterFn: (row, _columnId, filterValue) => {
      const q = String(filterValue).trim().toLowerCase()
      if (!q) return true
      return columns.some((col) => String(row.original[col.key] ?? "").toLowerCase().includes(q))
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: serverSide,
    pageCount: serverSide ? pageCount : undefined,
    autoResetPageIndex: !serverSide,
  })

  const pageRows = table.getRowModel().rows
  const filteredCount = serverSide ? totalRows : table.getFilteredRowModel().rows.length
  const start = filteredCount === 0 ? 0 : pagination.pageIndex * pageSize + 1
  const end = Math.min(filteredCount, (pagination.pageIndex + 1) * pageSize)
  const selectedIds = Object.entries(rowSelection)
    .filter(([, on]) => on)
    .map(([id]) => Number(id.replace(/^row-/, "")))
    .filter((n) => Number.isInteger(n))

  return (
    <div
      data-stx-datagrid
      className={cn(
        "w-full overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        props.border === false && "border-transparent shadow-none",
        props.className,
      )}
    >
      {props.title || filterable || selectable ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="grid gap-0.5">
            {props.title ? (
              <div className="stx-heading text-sm font-semibold tracking-tight">{String(props.title)}</div>
            ) : null}
            {props.description ? (
              <div className="text-xs text-muted-foreground">{String(props.description)}</div>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectable && selectedIds.length > 0 ? (
              <button
                type="button"
                data-stx-datagrid-selection-apply
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] bg-primary px-3 text-xs font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
                onClick={() => {
                  const payload = selectedIds.map((i) => rows[i]).filter(Boolean)
                  trigger("selection_change", payload)
                }}
              >
                {String(props.selection_label || "Apply selection")} ({selectedIds.length})
              </button>
            ) : null}
            {filterable ? (
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  data-stx-datagrid-filter
                  value={globalFilter}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  placeholder={String(props.filter_placeholder || "Filter rows…")}
                  aria-label="Filter table rows"
                  className="h-8 w-56 rounded-[var(--radius-field)] border border-input bg-background pl-8 pr-7 text-xs shadow-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
                />
                {globalFilter ? (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => setGlobalFilter("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="stx-scroll overflow-x-auto">
        <table className="w-full border-collapse text-sm" aria-label={String(props.title || props.aria_label || "Data table")}>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border bg-muted/40">
                {headerGroup.headers.map((header) => {
                  const col = header.column.id === "__select" ? null : columns.find((c) => c.key === header.column.id)
                  const sorted = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : header.column.getCanSort() ? "none" : undefined}
                      style={col?.width ? { width: col.width } : undefined}
                      className={cn(
                        "whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
                        col?.align === "right" ? "text-right" : col?.align === "center" ? "text-center" : "text-left",
                        header.column.id === "__select" && "w-9 pr-0",
                      )}
                    >
                      {header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            "stx-focus-ring inline-flex cursor-pointer items-center gap-1 rounded-sm uppercase tracking-wider transition-colors hover:text-foreground",
                            col?.align === "right" && "flex-row-reverse",
                          )}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === "asc" ? (
                            <ArrowUp className="size-3" />
                          ) : sorted === "desc" ? (
                            <ArrowDown className="size-3" />
                          ) : (
                            <ChevronsUpDown className="size-3 opacity-50" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(1, table.getAllColumns().length)} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  {String(props.empty_text || "No rows to display.")}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr
                  key={row.id}
                  data-stx-datagrid-row={row.index}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className={cn(
                    "border-b border-border/70 transition-colors last:border-0 hover:bg-accent/40 data-[state=selected]:bg-primary/[0.06]",
                    props.row_click && "cursor-pointer",
                  )}
                  onClick={(event) => {
                    if (!props.row_click) return
                    const target = event.target as HTMLElement
                    if (target.closest("button,input,a,select,textarea")) return
                    trigger("row_click", { index: row.index, row: rows[row.index] })
                  }}
                >
                  {row.getVisibleCells().map((cell) => {
                    const col = cell.column.id === "__select" ? null : columns.find((c) => c.key === cell.column.id)
                    return (
                      <td
                        key={cell.id}
                        className={cn(
                          "whitespace-nowrap px-4 text-[13px]",
                          density,
                          col?.align === "right" ? "text-right" : col?.align === "center" ? "text-center" : "text-left",
                          cell.column.id === "__select" && "w-9 pr-0",
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {paginated || selectable ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
          <div data-stx-datagrid-summary>
            {filteredCount === 0
              ? "0 rows"
              : `Showing ${start}–${end} of ${filteredCount.toLocaleString()}${serverSide && totalRows !== rows.length ? ` (${totalRows.toLocaleString()} total)` : ""} row${filteredCount === 1 ? "" : "s"}`}
            {selectable && selectedIds.length > 0 ? ` · ${selectedIds.length} selected` : ""}
          </div>
          {paginated ? (
            <div className="flex items-center gap-2">
              <span className="tabular-nums">
                Page {pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  data-stx-datagrid-prev
                  aria-label="Previous page"
                  disabled={!table.getCanPreviousPage()}
                  onClick={() => table.previousPage()}
                  className="stx-focus-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-input bg-background transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  data-stx-datagrid-next
                  aria-label="Next page"
                  disabled={!table.getCanNextPage()}
                  onClick={() => table.nextPage()}
                  className="stx-focus-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-input bg-background transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* JSON viewer                                                         */
/* ------------------------------------------------------------------ */

function valueKind(value: unknown): "object" | "array" | "string" | "number" | "boolean" | "null" | "other" {
  if (value === null) return "null"
  if (Array.isArray(value)) return "array"
  if (typeof value === "object") return "object"
  if (typeof value === "string") return "string"
  if (typeof value === "number") return "number"
  if (typeof value === "boolean") return "boolean"
  return "other"
}

const VALUE_CLASS: Record<string, string> = {
  string: "text-[color-mix(in_oklab,var(--success)_72%,var(--foreground))]",
  number: "text-[color-mix(in_oklab,var(--info)_78%,var(--foreground))]",
  boolean: "text-[color-mix(in_oklab,var(--warning)_75%,var(--foreground))]",
  null: "text-muted-foreground italic",
  other: "text-foreground",
}

function JsonLeaf({ value }: { value: unknown }) {
  const kind = valueKind(value)
  if (kind === "string") return <span className={VALUE_CLASS.string}>"{String(value)}"</span>
  if (kind === "null") return <span className={VALUE_CLASS.null}>null</span>
  if (kind === "boolean" || kind === "number") return <span className={VALUE_CLASS[kind]}>{String(value)}</span>
  return <span className="text-muted-foreground">{String(value)}</span>
}

function JsonNode({
  name,
  value,
  depth,
  defaultOpenDepth,
  isLast,
}: {
  name: string | null
  value: unknown
  depth: number
  defaultOpenDepth: number
  isLast: boolean
}) {
  const kind = valueKind(value)
  const branch = kind === "object" || kind === "array"
  const [open, setOpen] = useState(depth < defaultOpenDepth)
  const entries: Array<[string, unknown]> = !branch
    ? []
    : kind === "array"
      ? (value as unknown[]).map((v, i) => [String(i), v])
      : Object.entries(value as Record<string, unknown>)

  if (!branch) {
    return (
      <div className="flex gap-1.5 leading-6">
        {name !== null ? <span className="text-muted-foreground">{name}:</span> : null}
        <JsonLeaf value={value} />
        {!isLast ? <span className="text-muted-foreground">,</span> : null}
      </div>
    )
  }

  const openBrace = kind === "array" ? "[" : "{"
  const closeBrace = kind === "array" ? "]" : "}"
  const count = entries.length
  const summary = kind === "array" ? `[${count} item${count === 1 ? "" : "s"}]` : `{${count} key${count === 1 ? "" : "s"}}`
  return (
    <div className="leading-6">
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? `Collapse ${name ?? "root"}` : `Expand ${name ?? "root"}`}
          onClick={() => setOpen((o) => !o)}
          className="stx-focus-ring inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} />
        </button>
        {name !== null ? <span className="text-muted-foreground">{name}:</span> : null}
        <span className="text-muted-foreground">{openBrace}</span>
        {!open ? (
          <>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground hover:text-foreground"
            >
              {summary}
            </button>
            <span className="text-muted-foreground">{closeBrace}{!isLast ? "," : ""}</span>
          </>
        ) : null}
      </div>
      {open ? (
        <>
          <div className="ml-3 border-l border-border/70 pl-3">
            {entries.map(([k, v], i) => (
              <JsonNode
                key={k}
                name={kind === "array" ? String(i) : /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}
                value={v}
                depth={depth + 1}
                defaultOpenDepth={defaultOpenDepth}
                isLast={i === entries.length - 1}
              />
            ))}
          </div>
          <div className="flex gap-1.5 leading-6">
            <span className="text-muted-foreground">{closeBrace}</span>
            {!isLast ? <span className="text-muted-foreground">,</span> : null}
          </div>
        </>
      ) : null}
    </div>
  )
}

export function JsonViewerKit() {
  const { props } = useStx()
  const [copied, setCopied] = useState(false)
  const text = useMemo(() => {
    try {
      return JSON.stringify(props.data ?? null, null, 2)
    } catch {
      return String(props.data)
    }
  }, [props.data])
  const defaultOpenDepth = Math.max(0, Number(props.expanded_depth ?? 2))
  return (
    <div
      data-stx-json-viewer
      className={cn(
        "w-full overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground",
        props.border === false && "border-transparent shadow-none",
        props.className,
      )}
    >
      {props.title || props.copyable !== false ? (
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <span className="stx-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {String(props.title || props.root_label || "JSON")}
          </span>
          {props.copyable !== false ? (
            <button
              type="button"
              data-stx-json-copy
              onClick={() => {
                void copyText(text).then((ok) => {
                  if (!ok) return
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1600)
                })
              }}
              className="stx-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          ) : null}
        </div>
      ) : null}
      <div
        className="stx-scroll overflow-auto p-4 font-mono text-xs leading-relaxed"
        style={{ maxHeight: typeof props.max_height === "number" ? `${props.max_height}px` : String(props.max_height || "24rem") }}
      >
        <JsonNode
          name={props.root_label ? null : null}
          value={props.data ?? null}
          depth={0}
          defaultOpenDepth={defaultOpenDepth}
          isLast
        />
      </div>
    </div>
  )
}
