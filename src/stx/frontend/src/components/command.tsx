import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { CornerDownLeft, Search } from "lucide-react"
import { useStx, useTrigger } from "@/lib/bridge"
import { usePortalContainer } from "@/lib/portal"
import { Icon } from "@/lib/icons"
import { cn } from "@/lib/utils"

type CommandItem = {
  label: string
  value: string
  description?: string
  icon?: string
  keywords?: string
  shortcut?: string
}
type CommandGroup = { heading?: string; items: CommandItem[] }

function normalizeGroups(groups: unknown): CommandGroup[] {
  if (!Array.isArray(groups)) return []
  return groups
    .map((group) => {
      const g = (group ?? {}) as Record<string, unknown>
      const rawItems = Array.isArray(g.items) ? g.items : []
      const items: CommandItem[] = rawItems.map((raw, i) => {
        if (typeof raw === "string") return { label: raw, value: raw }
        const o = (raw ?? {}) as Record<string, unknown>
        const label = String(o.label ?? o.value ?? `Item ${i + 1}`)
        return {
          label,
          value: String(o.value ?? label),
          description: o.description ? String(o.description) : undefined,
          icon: o.icon ? String(o.icon) : undefined,
          keywords: o.keywords ? String(o.keywords) : undefined,
          shortcut: o.shortcut ? String(o.shortcut) : undefined,
        }
      })
      return { heading: g.heading ? String(g.heading) : undefined, items }
    })
    .filter((g) => g.items.length > 0)
}

function isMac(): boolean {
  if (typeof navigator === "undefined") return false
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "")
}

function matches(item: CommandItem, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = `${item.label} ${item.description ?? ""} ${item.keywords ?? ""} ${item.value}`.toLowerCase()
  return q.split(/\s+/).every((token) => haystack.includes(token))
}

export function CommandPaletteKit() {
  const { props } = useStx()
  const trigger = useTrigger()
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const listId = `${uid}-list`
  const itemId = (index: number) => `${uid}-item-${index}`
  const portal = usePortalContainer()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const groups = useMemo(() => normalizeGroups(props.groups), [props.groups])

  const filtered = useMemo(
    () => groups.map((g) => ({ ...g, items: g.items.filter((item) => matches(item, query)) })).filter((g) => g.items.length > 0),
    [groups, query],
  )
  const flat = useMemo(() => filtered.flatMap((g) => g.items), [filtered])

  useEffect(() => {
    setActive(0)
  }, [query, open])

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      const mod = isMac() ? event.metaKey : event.ctrlKey
      const key = event.key.toLowerCase()
      if (mod && (key === "k" || (props.shortcut_key && key === String(props.shortcut_key).toLowerCase()))) {
        event.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [props.shortcut_key])

  useEffect(() => {
    if (!open) setQuery("")
  }, [open])

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-command-index="${active}"]`)
    el?.scrollIntoView({ block: "nearest" })
  }, [active, open])

  const choose = (item: CommandItem) => {
    setOpen(false)
    trigger("select", item.value)
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActive((i) => (flat.length === 0 ? 0 : (i + 1) % flat.length))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActive((i) => (flat.length === 0 ? 0 : (i - 1 + flat.length) % flat.length))
    } else if (event.key === "Enter") {
      event.preventDefault()
      const item = flat[active]
      if (item) choose(item)
    }
  }

  let runningIndex = -1
  return (
    <div className="w-full">
      <button
        type="button"
        data-stx-command-trigger
        onClick={() => setOpen(true)}
        className="group flex h-9 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-accent/40 hover:text-foreground"
      >
        <Search className="size-4 shrink-0 opacity-70" />
        <span className="flex-1 truncate text-left">{props.trigger_label || "Search…"}</span>
        <kbd className="kbd kbd-xs hidden sm:inline-flex">{isMac() ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal container={portal ?? undefined}>
          <DialogPrimitive.Overlay className="stx-overlay stx-animate-in" />
          <DialogPrimitive.Content
            data-stx-command-palette
            aria-label={props.trigger_label || "Command palette"}
            className="stx-command-content stx-animate-in"
          >
            <DialogPrimitive.Title className="sr-only">
              {props.trigger_label || "Command palette"}
            </DialogPrimitive.Title>
            <div className="flex items-center gap-2 border-b border-border px-4">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                data-stx-command-input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKeyDown}
                placeholder={props.placeholder || "Type a command or search…"}
                aria-label="Search commands"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={flat[active] ? itemId(active) : undefined}
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="kbd kbd-xs">Esc</kbd>
            </div>
            <div
              id={listId}
              ref={listRef}
              role="listbox"
              className="stx-scroll max-h-[min(22rem,60vh)] overflow-y-auto p-2"
            >
              {flat.length === 0 ? (
                <div className="px-3 py-10 text-center text-sm text-muted-foreground">
                  {props.empty_text || "No results found."}
                </div>
              ) : (
                filtered.map((group, gi) => (
                  <div key={`${group.heading ?? "group"}-${gi}`} className="mb-1 last:mb-0">
                    {group.heading ? (
                      <div className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {group.heading}
                      </div>
                    ) : null}
                    {group.items.map((item) => {
                      runningIndex += 1
                      const index = runningIndex
                      const selected = index === active
                      return (
                        <button
                          key={item.value}
                          id={itemId(index)}
                          data-command-index={index}
                          data-stx-command-item={item.value}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onMouseEnter={() => setActive(index)}
                          onClick={() => choose(item)}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-3 rounded-[calc(var(--radius)-2px)] px-2.5 py-2 text-left text-sm transition-colors",
                            selected
                              ? "bg-accent text-accent-foreground"
                              : "text-foreground hover:bg-accent/60",
                          )}
                        >
                          {item.icon ? (
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                              <Icon name={item.icon} className="size-3.5" />
                            </span>
                          ) : (
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                              <Search className="size-3.5" />
                            </span>
                          )}
                          <span className="grid min-w-0 flex-1 gap-0.5">
                            <span className="truncate font-medium">{item.label}</span>
                            {item.description ? (
                              <span className="truncate text-xs text-muted-foreground">{item.description}</span>
                            ) : null}
                          </span>
                          {item.shortcut ? (
                            <span className="text-[11px] text-muted-foreground">{item.shortcut}</span>
                          ) : null}
                          {selected ? <CornerDownLeft className="size-3.5 shrink-0 text-muted-foreground" /> : null}
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <kbd className="kbd kbd-xs">↑</kbd>
                <kbd className="kbd kbd-xs">↓</kbd>
                to navigate
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="kbd kbd-xs">↵</kbd>
                to select
              </span>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  )
}
