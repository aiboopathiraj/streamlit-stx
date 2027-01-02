import { useMemo, useRef, type KeyboardEvent } from "react"
import { Accordion as AccordionPrimitive } from "radix-ui"
import { ChevronDown } from "lucide-react"
import { useStx, useStxState } from "@/lib/bridge"
import { Icon } from "@/lib/icons"
import { cn, normalizeOptions } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* Tabs: accessible tab bar that persists the selected value           */
/* ------------------------------------------------------------------ */

export function TabsKit() {
  const { props } = useStx()
  const options = useMemo(() => normalizeOptions(props.items ?? props.options), [props.items, props.options])
  const [value, setValue] = useStxState<string>(
    "value",
    String(props.value ?? options[0]?.value ?? ""),
  )
  const listRef = useRef<HTMLDivElement>(null)
  const variant = props.variant || "line"

  const focusAndSelect = (nextValue: string) => {
    setValue(nextValue)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? [],
    )
    if (buttons.length === 0) return
    const current = buttons.findIndex((b) => b.dataset.value === value)
    let next = -1
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (current + 1 + buttons.length) % buttons.length
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (current - 1 + buttons.length) % buttons.length
    } else if (event.key === "Home") {
      next = 0
    } else if (event.key === "End") {
      next = buttons.length - 1
    }
    if (next >= 0) {
      event.preventDefault()
      buttons[next].focus()
      focusAndSelect(buttons[next].dataset.value || "")
    }
  }

  return (
    <div className={cn("w-full", props.className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={props.label || "Tabs"}
        aria-orientation={props.orientation === "vertical" ? "vertical" : "horizontal"}
        onKeyDown={onKeyDown}
        className={cn(
          "stx-scroll flex max-w-full overflow-x-auto",
          variant === "line" && "gap-1 border-b border-border",
          variant === "pills" &&
            "inline-flex w-fit max-w-full items-center gap-1 rounded-[var(--radius-field)] border border-border bg-muted p-1",
          variant === "vertical" && "flex-col items-stretch gap-1 border-l border-border",
        )}
      >
        {options.map((opt) => {
          const selected = opt.value === value
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              data-value={opt.value}
              data-stx-tab={opt.value}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              disabled={opt.disabled}
              onClick={() => focusAndSelect(opt.value)}
              className={cn(
                "stx-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
                variant === "line" &&
                  cn(
                    "-mb-px border-b-2 px-3 py-2",
                    selected
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                  ),
                variant === "pills" &&
                  cn(
                    "rounded-[calc(var(--radius)-4px)] px-3 py-1.5 text-xs",
                    selected
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  ),
                variant === "vertical" &&
                  cn(
                    "-ml-px border-l-2 px-3 py-2 text-left",
                    selected
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                  ),
              )}
            >
              <span className="inline-flex min-w-0 flex-col items-start">
                <span className="inline-flex items-center gap-1.5">
                  {opt.icon ? <Icon name={opt.icon} className="size-4" /> : null}
                  {opt.label}
                </span>
                {opt.description ? (
                  <span className="text-[11px] font-normal leading-4 text-muted-foreground">
                    {opt.description}
                  </span>
                ) : null}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Stepper: accessible progress steps that commit on click             */
/* ------------------------------------------------------------------ */

export function StepperKit() {
  const { props } = useStx()
  const options = useMemo(() => normalizeOptions(props.items ?? props.steps), [props.items, props.steps])
  const [value, setValue] = useStxState<string>(
    "value",
    String(props.value ?? options[0]?.value ?? ""),
  )
  const orientation = props.orientation === "vertical" ? "vertical" : "horizontal"
  const clickable = props.clickable !== false
  const linear = props.linear === true
  const activeIndex = options.findIndex((opt) => opt.value === value)

  const selectStep = (nextValue: string) => {
    if (!clickable || nextValue === value) return
    setValue(nextValue)
  }

  if (options.length === 0) {
    return <div className={cn("w-full", props.className)} data-stx-stepper data-empty="true" />
  }

  return (
    <nav
      aria-label={props.label || "Progress"}
      data-stx-stepper
      data-orientation={orientation}
      className={cn("w-full", props.className)}
    >
      <ol
        className={cn(
          orientation === "vertical" ? "flex flex-col gap-3" : "flex w-full items-start gap-2",
        )}
      >
        {options.map((opt, index) => {
          const state =
            activeIndex === -1
              ? "upcoming"
              : index < activeIndex
                ? "complete"
                : index === activeIndex
                  ? "current"
                  : "upcoming"
          const lockedBySequence = linear && activeIndex !== -1 && index > activeIndex + 1
          const disabled = Boolean(opt.disabled) || !clickable || lockedBySequence
          return (
            <li
              key={opt.value}
              data-stx-step={opt.value}
              data-state={state}
              className={cn(
                "relative min-w-0",
                orientation === "vertical"
                  ? "flex w-full items-start gap-3 pb-3 last:pb-0"
                  : index === options.length - 1
                    ? "flex-none"
                    : "flex flex-1 items-start gap-2",
              )}
            >
              {orientation === "vertical" && index < options.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute left-[11px] top-7 h-[calc(100%-1.75rem)] w-px bg-border"
                />
              ) : null}
              <button
                type="button"
                data-stx-step-button={opt.value}
                aria-current={state === "current" ? "step" : undefined}
                disabled={disabled}
                onClick={() => selectStep(opt.value)}
                className={cn(
                  "stx-focus-ring group flex min-w-0 items-start gap-2.5 rounded-[var(--radius-field)] text-left",
                  disabled ? "cursor-default" : "cursor-pointer",
                  orientation === "vertical" && "w-full",
                )}
              >
                <span
                  data-stx-step-marker
                  className={cn(
                    "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                    state === "complete" &&
                      "border-primary bg-primary text-primary-foreground",
                    state === "current" &&
                      "border-primary bg-background text-primary ring-2 ring-primary/20",
                    state === "upcoming" &&
                      "border-border bg-muted text-muted-foreground",
                    disabled && "opacity-60",
                  )}
                >
                  {state === "complete" ? (
                    <Icon name="check" className="size-3.5" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </span>
                <span className="min-w-0 pt-0.5">
                  <span
                    className={cn(
                      "block text-sm font-medium leading-5",
                      state === "upcoming" ? "text-muted-foreground" : "text-foreground",
                      disabled && "opacity-60",
                    )}
                  >
                    {opt.label}
                  </span>
                  {opt.description ? (
                    <span
                      className={cn(
                        "mt-0.5 block text-xs leading-4 text-muted-foreground",
                        disabled && "opacity-60",
                      )}
                    >
                      {opt.description}
                    </span>
                  ) : null}
                </span>
              </button>
              {orientation === "horizontal" && index < options.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-3 h-px min-w-3 flex-1 transition-colors",
                    state === "complete" ? "bg-primary" : "bg-border",
                  )}
                />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Accordion                                                           */
/* ------------------------------------------------------------------ */

function toAccordionItems(items: unknown): Array<{ value: string; title: string; content: string; icon?: string }> {
  if (!Array.isArray(items)) return []
  return items.map((raw, idx) => {
    if (typeof raw === "string") {
      return { value: `item-${idx + 1}`, title: raw, content: "" }
    }
    const o = (raw ?? {}) as Record<string, unknown>
    const title = String(o.title ?? o.label ?? o.value ?? `Item ${idx + 1}`)
    const value = String(o.value ?? `item-${idx + 1}`)
    return {
      value,
      title,
      content: o.content === undefined || o.content === null ? "" : String(o.content),
      icon: o.icon ? String(o.icon) : undefined,
    }
  })
}

export function AccordionKit() {
  const { props } = useStx()
  const items = useMemo(() => toAccordionItems(props.items), [props.items])
  const multiple = Boolean(props.multiple)
  const initial = multiple
    ? Array.isArray(props.value)
      ? props.value.map(String)
      : []
    : String(props.value ?? "")
  const [value, setValue] = useStxState<string | string[]>("value", initial)

  return (
    <div className={cn("w-full", props.className)}>
      <AccordionPrimitive.Root
        type={multiple ? "multiple" : "single"}
        collapsible={props.collapsible !== false}
        value={value as never}
        onValueChange={(v: string | string[]) => setValue(v)}
        disabled={Boolean(props.disabled)}
        className={cn(
          "w-full",
          props.variant === "separated"
            ? "flex flex-col gap-2"
            : "divide-y divide-border rounded-[var(--radius)] border border-border bg-card",
          props.variant !== "separated" && props.border === false && "border-transparent",
        )}
      >
        {items.map((item) => (
          <AccordionPrimitive.Item
            key={item.value}
            value={item.value}
            data-stx-accordion-item={item.value}
            className={cn(
              props.variant === "separated" && "overflow-hidden rounded-[var(--radius)] border border-border bg-card",
              props.variant === "separated" && props.border === false && "border-transparent",
            )}
          >
            <AccordionPrimitive.Header className="flex">
              <AccordionPrimitive.Trigger
                data-stx-accordion-trigger={item.value}
                className="stx-focus-ring group flex flex-1 cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-accent/50 [&[data-state=open]>svg.chevron]:rotate-180"
              >
                <span className="flex items-center gap-2">
                  {item.icon ? <Icon name={item.icon} className="size-4 text-muted-foreground" /> : null}
                  {item.title}
                </span>
                <ChevronDown className="chevron size-4 shrink-0 text-muted-foreground transition-transform duration-200" />
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            <AccordionPrimitive.Content
              data-stx-accordion-content={item.value}
              className="overflow-hidden text-sm text-muted-foreground data-[state=closed]:animate-[stx-fade-out_150ms_ease-in] data-[state=open]:animate-[stx-fade-in_180ms_ease-out]"
            >
              <div className="whitespace-pre-wrap px-4 pb-4 leading-relaxed">{item.content}</div>
            </AccordionPrimitive.Content>
          </AccordionPrimitive.Item>
        ))}
      </AccordionPrimitive.Root>
    </div>
  )
}
