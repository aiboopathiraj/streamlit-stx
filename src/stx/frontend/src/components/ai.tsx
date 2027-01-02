import { useState } from "react"
import { Brain, ChevronDown, Clock, LoaderCircle, Sparkles } from "lucide-react"
import { useStx, useTrigger } from "@/lib/bridge"
import { Icon } from "@/lib/icons"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* PromptChips                                                         */
/* ------------------------------------------------------------------ */

type Chip = { label: string; value: string; icon?: string; description?: string }

function normalizeChips(raw: unknown): Chip[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item, i) => {
    if (typeof item === "string") return { label: item, value: item }
    const o = (item ?? {}) as Record<string, unknown>
    const label = String(o.label ?? o.value ?? `Prompt ${i + 1}`)
    return {
      label,
      value: String(o.value ?? label),
      icon: o.icon ? String(o.icon) : undefined,
      description: o.description ? String(o.description) : undefined,
    }
  })
}

export function PromptChipsKit() {
  const { props } = useStx()
  const trigger = useTrigger()
  const chips = normalizeChips(props.chips ?? props.items)
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div data-stx-prompt-chips className={cn("flex flex-col gap-2", props.className)}>
      {props.label ? (
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3.5" />
          {String(props.label)}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {chips.map((chip, i) => (
          <button
            key={`${chip.value}-${i}`}
            type="button"
            data-stx-prompt-chip={chip.value}
            title={chip.description}
            onClick={() => {
              setPicked(chip.value)
              trigger("select", chip.value)
            }}
            className={cn(
              "stx-focus-ring group inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium shadow-[0_1px_1px_rgb(0_0_0/0.03)] transition-all hover:-translate-y-px hover:border-primary/40 hover:bg-primary/[0.06] active:translate-y-0",
              picked === chip.value
                ? "border-primary/50 bg-primary/[0.08] text-foreground"
                : "border-border bg-card text-foreground",
            )}
          >
            {chip.icon ? (
              <Icon name={chip.icon} className="size-3.5 shrink-0 text-primary" />
            ) : (
              <Sparkles className="size-3.5 shrink-0 text-primary/80" />
            )}
            {chip.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* ThinkingBlock                                                       */
/* ------------------------------------------------------------------ */

export function ThinkingBlockKit() {
  const { props } = useStx()
  const [open, setOpen] = useState(props.default_open === undefined ? true : Boolean(props.default_open))
  const status = String(props.status || "done")
  const thinking = status === "thinking"
  const error = status === "error"
  const seconds = props.elapsed_seconds
  const content = String(props.content ?? "")
  return (
    <div
      data-stx-thinking-block
      data-status={status}
      className={cn(
        "w-full overflow-hidden rounded-[var(--radius)] border bg-card/60",
        props.border === false ? "border-transparent" : error ? "border-destructive/40" : "border-border",
        props.className,
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="stx-focus-ring flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-xs transition-colors hover:bg-accent/40"
      >
        <span className="flex min-w-0 items-center gap-2">
          {thinking ? (
            <LoaderCircle className="size-3.5 shrink-0 animate-spin text-primary" />
          ) : (
            <Brain className={cn("size-3.5 shrink-0", error ? "text-destructive" : "text-primary")} />
          )}
          <span className="font-medium text-foreground">{String(props.title || "Thinking")}</span>
          {thinking ? (
            <span className="inline-flex items-center gap-1 text-muted-foreground" aria-label="Thinking in progress">
              <span className="stx-thinking-dot size-1 rounded-full bg-muted-foreground" />
              <span className="stx-thinking-dot stx-thinking-dot-2 size-1 rounded-full bg-muted-foreground" />
              <span className="stx-thinking-dot stx-thinking-dot-3 size-1 rounded-full bg-muted-foreground" />
            </span>
          ) : null}
          {seconds !== undefined && seconds !== null && !thinking ? (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Clock className="size-3" />
              {String(seconds)}s
            </span>
          ) : null}
        </span>
        <span className="flex shrink-0 items-center gap-2 text-[11px] font-medium text-muted-foreground">
          {open ? "Hide" : "Show"}
          <ChevronDown className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")} />
        </span>
      </button>
      {open ? (
        <div className="border-t border-border/70 px-4 py-3">
          <p className="stx-scroll max-h-72 overflow-y-auto whitespace-pre-wrap border-l-2 border-border pl-3 text-[13px] leading-relaxed text-muted-foreground">
            {content}
          </p>
        </div>
      ) : null}
    </div>
  )
}
