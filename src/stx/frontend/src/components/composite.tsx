import { useEffect, useMemo, useRef, useState } from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react"
import { THEMES, THEME_MAP, type ThemeMeta } from "@/generated/themes"
import { useStx, useStxState, useTrigger } from "@/lib/bridge"
import { usePortalContainer } from "@/lib/portal"
import { useTheme } from "@/lib/theme"
import { cn, normalizeOptions } from "@/lib/utils"
import { SelectField } from "./controls"
import { Spinner } from "./ui"

/* ------------------------------------------------------------------ */
/* ThemePicker                                                         */
/* ------------------------------------------------------------------ */

function groupThemes(themes: ThemeMeta[]): Array<{ label: string; items: ThemeMeta[] }> {
  const groups: Array<{ label: string; items: ThemeMeta[] }> = [
    { label: "Featured", items: [] },
    { label: "DaisyUI", items: [] },
    { label: "Curated", items: [] },
  ]
  for (const theme of themes) {
    if (theme.name === "light" || theme.name === "dark") groups[0].items.push(theme)
    else if (theme.source === "daisyui") groups[1].items.push(theme)
    else groups[2].items.push(theme)
  }
  return groups.filter((g) => g.items.length > 0)
}

function ThemeOption({
  theme,
  active,
  onPick,
}: {
  theme: ThemeMeta
  active: boolean
  onPick: (name: string) => void
}) {
  return (
    <button
      type="button"
      data-stx-theme-option={theme.name}
      aria-pressed={active}
      title={theme.description}
      onClick={() => onPick(theme.name)}
      className={cn(
        "stx-focus-ring flex w-full cursor-pointer flex-col gap-1.5 rounded-[calc(var(--radius)-2px)] border p-2 text-left transition-all hover:-translate-y-px hover:border-primary/50 hover:shadow-sm",
        active ? "border-primary bg-primary/[0.06] ring-1 ring-primary/30" : "border-border bg-card",
      )}
    >
      <span
        className="relative flex h-9 w-full items-center gap-1 overflow-hidden rounded-md border px-1.5"
        style={{ background: theme.preview.bg, borderColor: theme.preview.card, color: theme.preview.fg }}
      >
        <span className="size-2.5 rounded-full" style={{ background: theme.preview.primary }} />
        <span className="size-2.5 rounded-full" style={{ background: theme.preview.accent }} />
        <span className="size-2.5 rounded-full" style={{ background: theme.preview.card }} />
        <span className="ml-auto h-4 w-8 rounded-sm" style={{ background: theme.preview.card }} />
        <span className="h-4 w-4 rounded-sm" style={{ background: theme.preview.primary }} />
        {active ? (
          <span className="absolute right-1 top-1 inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
            <Check className="size-2.5" />
          </span>
        ) : null}
      </span>
      <span className="flex items-center justify-between gap-1">
        <span className="truncate text-xs font-medium">{theme.label}</span>
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {theme.mode === "dark" ? "dark" : "light"}
        </span>
      </span>
    </button>
  )
}

export function ThemePickerKit() {
  const { props, events } = useStx()
  const trigger = useTrigger()
  const portal = usePortalContainer()
  const { theme, preference, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [source, setSource] = useState<"all" | "daisyui" | "curated">("all")
  const current = THEME_MAP[theme] ?? THEMES[0]
  const isSystem = preference === "system"
  const showSystemOption = query.trim() === "" && source === "all"

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = THEMES.filter((t) => {
      if (source === "daisyui" && t.source !== "daisyui") return false
      if (source === "curated" && t.source !== "curated") return false
      if (!q) return true
      return `${t.name} ${t.label} ${t.category}`.toLowerCase().includes(q)
    })
    return groupThemes(filtered)
  }, [query, source])

  const count = useMemo(() => groups.reduce((n, g) => n + g.items.length, 0), [groups])

  const pick = (name: string) => {
    setTheme(name)
    setOpen(false)
    if (events.includes("change")) trigger("change", name)
  }

  return (
    <div className={cn("inline-flex max-w-full", props.className)}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger asChild>
          <button
            type="button"
            data-stx-theme-picker-trigger
            aria-label={`Theme: ${isSystem ? `System (${current.label})` : current.label}. Change theme`}
            className="stx-focus-ring inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent/50 data-[state=open]:ring-2 data-[state=open]:ring-ring/40"
          >
            <Palette className="size-4 text-primary" />
            <span className={cn("truncate", props.compact && "hidden sm:inline")}>
              {isSystem ? "System" : current.label}
            </span>
            <span
              className="hidden size-2 rounded-full sm:inline-block"
              style={{ background: current.preview.primary }}
            />
            <ChevronDown className="size-3.5 opacity-60" />
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal container={portal ?? undefined}>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={6}
            aria-label="Choose a theme"
            data-stx-theme-picker
            className="stx-animate-in z-[2147483002] w-[min(26rem,calc(100vw-2rem))] overflow-hidden rounded-[var(--radius)] border border-border bg-popover text-popover-foreground shadow-xl outline-none"
          >
            <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                data-stx-theme-search
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${THEMES.length} themes…`}
                aria-label="Search themes"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{count}</span>
            </div>
            <div className="flex items-center gap-1 border-b border-border px-3 py-2" role="tablist" aria-label="Theme source">
              {(
                [
                  ["all", "All"],
                  ["daisyui", "DaisyUI"],
                  ["curated", "Curated"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={source === value}
                  data-stx-theme-source={value}
                  onClick={() => setSource(value)}
                  className={cn(
                    "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    source === value
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="stx-scroll max-h-[min(26rem,60vh)] overflow-y-auto p-2">
              {showSystemOption ? (
                <div className="mb-2">
                  <div className="px-1 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Appearance
                  </div>
                  <button
                    type="button"
                    data-stx-theme-option="system"
                    aria-pressed={isSystem}
                    title="Follow your operating system's light or dark appearance."
                    onClick={() => pick("system")}
                    className={cn(
                      "stx-focus-ring flex w-full cursor-pointer items-center gap-3 rounded-[calc(var(--radius)-2px)] border p-2 text-left transition-colors",
                      isSystem
                        ? "border-primary bg-primary/[0.06] ring-1 ring-primary/30"
                        : "border-border bg-card hover:border-primary/50",
                    )}
                  >
                    <span
                      className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border text-foreground"
                      style={{
                        borderColor: "var(--border)",
                        background:
                          "linear-gradient(135deg, #f8fafc 0 50%, #1e293b 50% 100%)",
                      }}
                    >
                      <Monitor className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium">System</span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        Follows your OS appearance live (currently {current.label.toLowerCase()})
                      </span>
                    </span>
                    {isSystem ? <Check className="size-4 shrink-0 text-primary" /> : null}
                  </button>
                </div>
              ) : null}
              {groups.length === 0 ? (
                <div className="px-3 py-8 text-center text-sm text-muted-foreground">
                  No themes match “{query}”.
                </div>
              ) : (
                groups.map((group) => (
                  <div key={group.label} className="mb-2 last:mb-0">
                    <div className="px-1 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {group.label}
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {group.items.map((themeItem) => (
                        <ThemeOption
                          key={themeItem.name}
                          theme={themeItem}
                          active={!isSystem && themeItem.name === theme}
                          onPick={pick}
                        />
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center justify-between border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
              <span>Switching themes is client-side — no rerun.</span>
              <span className="font-mono">{isSystem ? `system · ${current.name}` : current.name}</span>
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* ThemeToggle                                                         */
/* ------------------------------------------------------------------ */

export function ThemeToggleKit() {
  const { props, events, kind } = useStx()
  const trigger = useTrigger()
  const { theme, preference, setTheme } = useTheme()
  const current = THEME_MAP[theme] ?? THEMES[0]
  const enabled = kind !== "theme_toggle_disabled"
  const isDark = current.mode === "dark"
  const storageKey = String(props.storage_key || "stx-theme")

  const toggle = () => {
    if (!enabled) return
    if (preference === "system") {
      // From System, toggle to the explicit opposite of what the OS resolves to.
      const next = isDark ? "light" : "dark"
      setTheme(next)
      if (events.includes("change")) trigger("change", next)
      return
    }
    try {
      const lightKey = `${storageKey}:last-light`
      const darkKey = `${storageKey}:last-dark`
      let next = isDark ? "light" : "dark"
      if (isDark) {
        if (current.name !== "dark") window.localStorage.setItem(darkKey, current.name)
        const remembered = window.localStorage.getItem(lightKey)
        next = remembered && THEME_MAP[remembered] && THEME_MAP[remembered].mode === "light" ? remembered : "light"
      } else {
        if (current.name !== "light") window.localStorage.setItem(lightKey, current.name)
        const remembered = window.localStorage.getItem(darkKey)
        next = remembered && THEME_MAP[remembered] && THEME_MAP[remembered].mode === "dark" ? remembered : "dark"
      }
      setTheme(next)
      if (events.includes("change")) trigger("change", next)
    } catch {
      /* storage unavailable */
    }
  }

  return (
    <button
      type="button"
      data-stx-theme-toggle
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={isDark}
      title={props.label ? String(props.label) : isDark ? "Switch to light" : "Switch to dark"}
      onClick={toggle}
      className={cn(
        "stx-focus-ring inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent/50",
        props.label ? "w-auto" : "w-9 px-0",
        props.className,
      )}
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      {props.label ? <span>{String(props.label)}</span> : null}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Toaster                                                             */
/* ------------------------------------------------------------------ */

const TOAST_ICONS: Record<string, { icon: typeof Info; tone: string }> = {
  default: { icon: Bell, tone: "text-foreground" },
  info: { icon: Info, tone: "text-info" },
  success: { icon: CheckCircle2, tone: "text-[color-mix(in_oklab,var(--success)_80%,var(--foreground))]" },
  warning: { icon: AlertTriangle, tone: "text-[color-mix(in_oklab,var(--warning)_80%,var(--foreground))]" },
  destructive: { icon: AlertCircle, tone: "text-destructive" },
  error: { icon: AlertCircle, tone: "text-destructive" },
}

type ToastItem = { id: string; title?: string; description: string; variant: string; duration: number }

function toastSignature(item: ToastItem): string {
  return `${item.title ?? ""}\u0000${item.description}\u0000${item.variant}\u0000${item.duration}`
}

export function ToasterKit() {
  const { props } = useStx()
  const items = useMemo<ToastItem[]>(() => {
    const raw = Array.isArray(props.toasts) ? props.toasts : props.toast ? [props.toast] : []
    return raw.map((t: Record<string, unknown>, i: number) => ({
      id: String(t.id ?? `toast-${i}`),
      title: t.title ? String(t.title) : undefined,
      description: String(t.description ?? ""),
      variant: String(t.variant ?? "default"),
      duration: Number(t.duration ?? 4),
    }))
  }, [props.toasts, props.toast])
  // Dismissal is tied to an id + content signature: a new toast that reuses a
  // dismissed id (different copy or after the old one left props) shows again.
  const [dismissed, setDismissed] = useState<Record<string, string>>({})
  const timers = useRef<number[]>([])

  useEffect(() => {
    const ids = new Set(items.map((item) => item.id))
    setDismissed((prev) => {
      const keep = Object.entries(prev).filter(([id]) => ids.has(id))
      return keep.length === Object.keys(prev).length ? prev : Object.fromEntries(keep)
    })
  }, [items])

  useEffect(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    for (const item of items) {
      const signature = toastSignature(item)
      const ms = Math.max(0.5, item.duration) * 1000
      timers.current.push(
        window.setTimeout(
          () => setDismissed((prev) => (prev[item.id] === signature ? prev : { ...prev, [item.id]: signature })),
          ms,
        ),
      )
    }
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t))
      timers.current = []
    }
  }, [items])

  const visible = items.filter((item) => dismissed[item.id] !== toastSignature(item))
  if (visible.length === 0) return null

  return (
    <div
      data-stx-toaster
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-0 right-0 z-[2147483004] flex w-[min(24rem,100vw)] flex-col gap-2 p-4"
    >
      {visible.map((item) => {
        const meta = TOAST_ICONS[item.variant] ?? TOAST_ICONS.default
        const ToastIcon = meta.icon
        return (
          <div
            key={item.id}
            role="status"
            data-stx-toast={item.variant}
            className="pointer-events-auto stx-animate-toast relative flex items-start gap-3 overflow-hidden rounded-[var(--radius)] border border-border bg-popover p-4 pr-9 text-popover-foreground shadow-[0_16px_40px_-12px_rgb(0_0_0/0.35)]"
          >
            <ToastIcon className={cn("mt-0.5 size-4 shrink-0", meta.tone)} />
            <div className="grid min-w-0 gap-0.5">
              {item.title ? <div className="text-sm font-semibold leading-snug">{item.title}</div> : null}
              <div className="text-[13px] leading-relaxed text-muted-foreground">{item.description}</div>
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() =>
                setDismissed((prev) => ({ ...prev, [item.id]: toastSignature(item) }))
              }
              className="stx-focus-ring absolute right-2 top-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* RerunBadge                                                          */
/* ------------------------------------------------------------------ */

export function RerunBadgeKit() {
  const { props } = useStx()
  const count = Number(props.count ?? 0)
  return (
    <div className="inline-flex w-fit" data-stx-rerun-badge={count} title="Counted on the Python side for this session">
      <span
        key={count}
        className="stx-animate-enter inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground shadow-sm"
      >
        <Activity className="size-3.5 text-primary" />
        <span>{String(props.label || "Script runs")}</span>
        <span className="rounded-full bg-primary/10 px-1.5 py-px text-[11px] font-semibold tabular-nums text-primary">
          {count}
        </span>
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* FilterBar — inert drafts, one state commit on Apply                 */
/* ------------------------------------------------------------------ */

type FilterField = {
  name: string
  label: string
  type: string
  placeholder?: string
  options?: Array<{ label: string; value: string; disabled?: boolean; description?: string }>
  defaultValue?: unknown
  includeAll?: boolean
  allLabel?: string
  span?: number
}

function normalizeFields(raw: unknown): FilterField[] {
  if (!Array.isArray(raw)) return []
  return raw.map((f, i) => {
    const o = (f ?? {}) as Record<string, unknown>
    const name = String(o.name ?? `field_${i + 1}`)
    const type = ["text", "select", "date", "toggle", "chips", "number"].includes(String(o.type))
      ? String(o.type)
      : "text"
    return {
      name,
      label: String(o.label ?? name),
      type,
      placeholder: o.placeholder ? String(o.placeholder) : undefined,
      options: o.options ? normalizeOptions(o.options) : undefined,
      defaultValue: o.default,
      includeAll: o.include_all !== false,
      allLabel: o.all_label ? String(o.all_label) : "All",
      span: o.span ? Number(o.span) : 1,
    }
  })
}

function defaultsFor(fields: FilterField[]): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const field of fields) {
    if (field.defaultValue !== undefined) out[field.name] = field.defaultValue
    else if (field.type === "chips") out[field.name] = []
    else if (field.type === "toggle") out[field.name] = false
    else out[field.name] = ""
  }
  return out
}

function normalizeValues(fields: FilterField[], value: unknown): Record<string, unknown> {
  const base = defaultsFor(fields)
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const field of fields) {
      const v = (value as Record<string, unknown>)[field.name]
      if (v !== undefined) base[field.name] = v
    }
  }
  return base
}

function stable(values: Record<string, unknown>): string {
  return JSON.stringify(
    Object.keys(values)
      .sort()
      .map((k) => [k, values[k]]),
  )
}

export function FilterBarKit() {
  const { props } = useStx()
  const fields = useMemo(() => normalizeFields(props.fields), [props.fields])
  const defaults = useMemo(() => defaultsFor(fields), [fields])
  const initial = useMemo(() => normalizeValues(fields, props.value), [fields, props.value])
  // NOTE: this state key is "filters" (not "value") because Streamlit's
  // Components V2 JSON-diff dispatch skips callbacks for a state key named
  // "value" whose value is itself a dict (it unwraps {"value": {...}}).
  const [applied, setApplied] = useStxState<Record<string, unknown>>("filters", initial)
  const normalizedApplied = useMemo(() => normalizeValues(fields, applied), [fields, applied])
  const [draft, setDraft] = useState<Record<string, unknown>>(normalizedApplied)
  const appliedKey = stable(normalizedApplied)
  const lastAppliedKey = useRef(appliedKey)

  useEffect(() => {
    if (lastAppliedKey.current !== appliedKey) {
      lastAppliedKey.current = appliedKey
      setDraft(normalizedApplied)
    }
  }, [appliedKey, normalizedApplied])

  const dirty = stable(draft) !== appliedKey
  const canReset = stable(draft) !== stable(defaults) || appliedKey !== stable(defaults)
  const activeCount = fields.filter((f) => {
    const v = normalizedApplied[f.name]
    const d = defaults[f.name]
    return Array.isArray(v) ? v.length > 0 : typeof v === "boolean" ? v !== Boolean(d) : String(v ?? "") !== "" && String(v) !== String(d ?? "")
  }).length

  const setField = (name: string, value: unknown) => setDraft((prev) => ({ ...prev, [name]: value }))

  const apply = () => {
    if (!dirty) return
    setApplied(draft)
  }

  const reset = () => {
    setDraft(defaults)
    if (appliedKey !== stable(defaults)) setApplied(defaults)
  }

  const gridClass =
    fields.length === 1
      ? "grid-cols-1"
      : fields.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"

  return (
    <div
      data-stx-filterbar
      className={cn(
        "w-full rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        props.border === false && "border-transparent shadow-none",
        props.className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-primary" />
          <span className="stx-heading text-sm font-semibold tracking-tight">{String(props.title || "Filters")}</span>
          {activeCount > 0 ? (
            <span
              data-stx-filterbar-active
              className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-primary"
            >
              {activeCount} active
            </span>
          ) : null}
        </div>
        <span className="hidden text-[11px] text-muted-foreground sm:block">{String(props.hint || "Draft locally, applied in one rerun.")}</span>
      </div>

      <div className={cn("grid gap-3", gridClass)}>
        {fields.map((field) => {
          const id = `stx-filter-${field.name}`
          const value = draft[field.name]
          return (
            <div key={field.name} className="flex min-w-0 flex-col gap-1.5">
              {field.type !== "toggle" ? (
                <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
                  {field.label}
                </label>
              ) : null}
              {field.type === "select" ? (
                <SelectField
                  id={id}
                  value={String(value ?? "")}
                  onChange={(v) => setField(field.name, v)}
                  options={[
                    ...(field.includeAll ? [{ label: field.allLabel || "All", value: "" }] : []),
                    ...(field.options ?? []),
                  ]}
                  placeholder={field.placeholder || field.allLabel || "All"}
                />
              ) : field.type === "date" ? (
                <input
                  id={id}
                  data-stx-filter-field={field.name}
                  type="date"
                  value={String(value ?? "")}
                  onChange={(e) => setField(field.name, e.target.value)}
                  className="input input-bordered h-9 w-full rounded-[var(--radius-field)] bg-background text-sm text-foreground shadow-none focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              ) : field.type === "number" ? (
                <input
                  id={id}
                  data-stx-filter-field={field.name}
                  type="number"
                  value={value === null || value === undefined ? "" : String(value)}
                  onChange={(e) => setField(field.name, e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder={field.placeholder}
                  className="input input-bordered h-9 w-full rounded-[var(--radius-field)] bg-background text-sm tabular-nums text-foreground shadow-none focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              ) : field.type === "toggle" ? (
                <label
                  htmlFor={id}
                  className="flex h-9 cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm shadow-sm"
                >
                  <span className="truncate">{field.label}</span>
                  <input
                    id={id}
                    data-stx-filter-field={field.name}
                    type="checkbox"
                    className="toggle toggle-primary toggle-sm shrink-0"
                    checked={Boolean(value)}
                    onChange={(e) => setField(field.name, e.target.checked)}
                  />
                </label>
              ) : field.type === "chips" ? (
                <div
                  id={id}
                  data-stx-filter-field={field.name}
                  role="group"
                  aria-label={field.label}
                  className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-[var(--radius-field)] border border-input bg-background px-2 py-1.5 shadow-sm"
                >
                  {(field.options ?? []).map((opt) => {
                    const arr = Array.isArray(value) ? (value as string[]) : []
                    const on = arr.includes(opt.value)
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        data-stx-filter-chip={opt.value}
                        aria-pressed={on}
                        onClick={() =>
                          setField(field.name, on ? arr.filter((v) => v !== opt.value) : [...arr, opt.value])
                        }
                        className={cn(
                          "cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
                          on
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <input
                  id={id}
                  data-stx-filter-field={field.name}
                  type="text"
                  value={String(value ?? "")}
                  onChange={(e) => setField(field.name, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      apply()
                    }
                  }}
                  placeholder={field.placeholder}
                  className="input input-bordered h-9 w-full rounded-[var(--radius-field)] bg-background text-sm text-foreground shadow-none focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <span className="text-[11px] text-muted-foreground" data-stx-filterbar-status>
          {dirty ? "Unapplied changes" : "Up to date"}
        </span>
        <div className="flex items-center gap-2">
          {props.show_reset !== false ? (
            <button
              type="button"
              data-stx-filter-reset
              disabled={!canReset}
              onClick={reset}
              className="stx-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] border border-input bg-background px-3 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40"
            >
              <RotateCcw className="size-3.5" />
              {String(props.reset_label || "Reset")}
            </button>
          ) : null}
          <button
            type="button"
            data-stx-filter-apply
            disabled={!dirty}
            onClick={apply}
            className="stx-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] bg-primary px-3.5 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-40"
          >
            {props.loading ? <Spinner className="size-3.5" /> : null}
            {String(props.apply_label || "Apply filters")}
          </button>
        </div>
      </div>
    </div>
  )
}
