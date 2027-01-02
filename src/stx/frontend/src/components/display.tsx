import { useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Icon } from "@/lib/icons"
import { useStx, useTrigger } from "@/lib/bridge"
import { Badge, Card, CardContent, CardHeader, CardTitle, Separator } from "./ui"

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

export function CardKit() {
  const { props } = useStx()
  const variant = String(props.variant || "default")
  return (
    <Card
      data-stx-card
      className={cn(
        "w-full overflow-hidden",
        variant === "elevated" && "shadow-[0_10px_30px_-12px_rgb(0_0_0/0.25)]",
        variant === "outline" && "shadow-none",
        variant === "ghost" && "border-transparent bg-transparent shadow-none",
        variant === "accent" && "border-primary/30 bg-primary/[0.04]",
        props.border === false && "border-transparent shadow-none",
        props.className,
      )}
    >
      {props.title || props.subtitle || props.icon || props.badge ? (
        <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
          <div className="flex min-w-0 items-start gap-3">
            {props.icon ? (
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[calc(var(--radius)-2px)] border border-border bg-muted text-muted-foreground">
                <Icon name={props.icon} className="size-4" />
              </span>
            ) : null}
            <div className="grid min-w-0 gap-1">
              {props.title ? <CardTitle className="truncate">{String(props.title)}</CardTitle> : null}
              {props.subtitle ? (
                <p className="text-xs leading-relaxed text-muted-foreground">{String(props.subtitle)}</p>
              ) : null}
            </div>
          </div>
          {props.badge ? (
            <Badge variant={props.badge_variant || "secondary"}>{String(props.badge)}</Badge>
          ) : null}
        </CardHeader>
      ) : null}
      {props.body ? (
        <CardContent className={cn(!(props.title || props.subtitle || props.icon) && "pt-5")}>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {String(props.body)}
          </p>
        </CardContent>
      ) : null}
      {props.items && Array.isArray(props.items) && props.items.length > 0 ? (
        <CardContent className={cn(!(props.title || props.subtitle || props.icon) && "pt-5")}>
          <ul className="grid gap-2">
            {(props.items as unknown[]).map((raw, i) => {
              const item = typeof raw === "string" ? { label: raw } : (raw as Record<string, unknown>)
              return (
                <li key={i} className="flex items-start justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className="size-1.5 shrink-0 rounded-full bg-primary/70" />
                    {String(item.label ?? "")}
                  </span>
                  <span className="font-medium tabular-nums text-foreground">
                    {item.value === undefined ? "" : String(item.value)}
                  </span>
                </li>
              )
            })}
          </ul>
        </CardContent>
      ) : null}
      {props.footer ? (
        <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
          {String(props.footer)}
        </div>
      ) : null}
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* MetricCard                                                          */
/* ------------------------------------------------------------------ */

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null
  const width = 120
  const height = 36
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = max - min || 1
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * width
    const y = height - 3 - ((p - min) / span) * (height - 6)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const line = `M ${coords.join(" L ")}`
  const area = `${line} L ${width},${height} L 0,${height} Z`
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-9 w-28 shrink-0 overflow-visible"
      role="img"
      aria-label="Sparkline trend"
    >
      <path d={area} fill="color-mix(in oklab, var(--primary) 14%, transparent)" />
      <path
        d={line}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={coords[coords.length - 1].split(",")[0]}
        cy={coords[coords.length - 1].split(",")[1]}
        r={2.4}
        fill="var(--primary)"
      />
    </svg>
  )
}

const DELTA_TONE = {
  up: "text-[color-mix(in_oklab,var(--success)_78%,var(--foreground))] bg-[color-mix(in_oklab,var(--success)_14%,transparent)]",
  down: "text-[color-mix(in_oklab,var(--destructive)_80%,var(--foreground))] bg-[color-mix(in_oklab,var(--destructive)_13%,transparent)]",
  flat: "text-muted-foreground bg-muted",
} as const

export function MetricCardKit() {
  const { props } = useStx()
  const rawDelta = props.delta
  const hasDelta = rawDelta !== undefined && rawDelta !== null && rawDelta !== ""
  const deltaNumber = typeof rawDelta === "number" ? rawDelta : Number(rawDelta)
  const numeric = hasDelta && Number.isFinite(deltaNumber)
  let tone: keyof typeof DELTA_TONE = "flat"
  if (numeric) {
    const trend = props.trend && props.trend !== "auto" ? String(props.trend) : deltaNumber > 0 ? "up" : deltaNumber < 0 ? "down" : "flat"
    tone = trend === "up" ? "up" : trend === "down" ? "down" : "flat"
  } else if (props.trend && props.trend in DELTA_TONE) {
    tone = props.trend as keyof typeof DELTA_TONE
  }
  const deltaText = hasDelta
    ? `${numeric && deltaNumber > 0 ? "+" : ""}${String(rawDelta)}${props.delta_suffix ? String(props.delta_suffix) : ""}`
    : ""
  return (
    <Card
      data-stx-metric-card
      className={cn(
        "relative w-full overflow-hidden p-5",
        props.border === false && "border-transparent bg-transparent shadow-none",
        props.className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1.5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {props.icon ? <Icon name={props.icon} className="size-3.5" /> : null}
            {String(props.label ?? "")}
          </div>
          <div className="stx-heading flex items-baseline gap-1.5 text-[28px] font-semibold leading-none tracking-tight tabular-nums">
            {String(props.value ?? "—")}
            {props.unit ? (
              <span className="text-sm font-medium text-muted-foreground">{String(props.unit)}</span>
            ) : null}
          </div>
        </div>
        {Array.isArray(props.sparkline) && props.sparkline.length > 1 ? (
          <Sparkline points={(props.sparkline as unknown[]).map(Number).filter(Number.isFinite)} />
        ) : props.icon ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[calc(var(--radius)-2px)] bg-muted text-muted-foreground">
            <Icon name={props.icon} className="size-4" />
          </span>
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {hasDelta ? (
          <span
            data-stx-metric-delta
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
              DELTA_TONE[tone],
            )}
          >
            {tone === "up" ? <Icon name="trending-up" className="size-3" /> : null}
            {tone === "down" ? <Icon name="trending-down" className="size-3" /> : null}
            {deltaText}
          </span>
        ) : null}
        {props.description ? (
          <span className="text-xs text-muted-foreground">{String(props.description)}</span>
        ) : null}
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

export function BadgeKit() {
  const { props } = useStx()
  return (
    <span className="inline-flex">
      <Badge
        data-stx-badge
        variant={props.variant || "default"}
        icon={props.dot ? undefined : props.icon}
        className={cn("h-5 gap-1.5", props.className)}
      >
        {props.dot ? <span className="size-1.5 rounded-full bg-current" /> : null}
        {String(props.label ?? "")}
      </Badge>
    </span>
  )
}

const ALERT_STYLES: Record<string, { box: string; icon: string; iconName: string }> = {
  info: {
    box: "border-[color-mix(in_oklab,var(--info)_35%,var(--border))] bg-[color-mix(in_oklab,var(--info)_9%,var(--background))]",
    icon: "text-info",
    iconName: "info",
  },
  success: {
    box: "border-[color-mix(in_oklab,var(--success)_35%,var(--border))] bg-[color-mix(in_oklab,var(--success)_9%,var(--background))]",
    icon: "text-[color-mix(in_oklab,var(--success)_80%,var(--foreground))]",
    iconName: "check-circle",
  },
  warning: {
    box: "border-[color-mix(in_oklab,var(--warning)_40%,var(--border))] bg-[color-mix(in_oklab,var(--warning)_10%,var(--background))]",
    icon: "text-[color-mix(in_oklab,var(--warning)_80%,var(--foreground))]",
    iconName: "alert-triangle",
  },
  destructive: {
    box: "border-[color-mix(in_oklab,var(--destructive)_38%,var(--border))] bg-[color-mix(in_oklab,var(--destructive)_8%,var(--background))]",
    icon: "text-destructive",
    iconName: "alert-circle",
  },
  default: { box: "border-border bg-card", icon: "text-muted-foreground", iconName: "sparkles" },
}

export function AlertKit() {
  const { props } = useStx()
  const style = ALERT_STYLES[String(props.variant || "info")] ?? ALERT_STYLES.info
  const iconName = props.icon ? String(props.icon) : style.iconName
  return (
    <div
      role={props.variant === "destructive" || props.variant === "warning" ? "alert" : "status"}
      data-stx-alert
      className={cn(
        "flex w-full items-start gap-3 rounded-[var(--radius)] border px-4 py-3 text-sm",
        style.box,
        props.border === false && "border-transparent",
        props.className,
      )}
    >
      {props.show_icon !== false ? (
        <Icon name={iconName} className={cn("mt-0.5 size-4 shrink-0", style.icon)} />
      ) : null}
      <div className="grid min-w-0 gap-1">
        {props.title ? (
          <div className="stx-heading font-semibold leading-snug tracking-tight">{String(props.title)}</div>
        ) : null}
        {props.description ? (
          <div className="text-[13px] leading-relaxed text-muted-foreground">{String(props.description)}</div>
        ) : null}
      </div>
    </div>
  )
}

const AVATAR_SIZES: Record<string, string> = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-lg",
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function AvatarKit() {
  const { props } = useStx()
  const name = String(props.name ?? "")
  const size = AVATAR_SIZES[String(props.size || "md")] ?? AVATAR_SIZES.md
  const [failed, setFailed] = useState(false)
  return (
    <span className={cn("inline-flex items-center gap-2.5", props.className)}>
      <span className={cn("relative inline-flex shrink-0", size)}>
        <span
          data-stx-avatar
          className={cn(
            "flex size-full select-none items-center justify-center overflow-hidden rounded-full border border-border bg-muted font-semibold text-muted-foreground",
            size,
          )}
        >
          {props.src && !failed ? (
            <img
              src={String(props.src)}
              alt={name}
              className="size-full object-cover"
              onError={() => setFailed(true)}
            />
          ) : (
            initials(name)
          )}
        </span>
        {props.status ? (
          <span
            aria-label={`Status: ${String(props.status)}`}
            className={cn(
              "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-background",
              props.status === "online" || props.status === "success"
                ? "bg-success"
                : props.status === "busy" || props.status === "destructive"
                  ? "bg-destructive"
                  : props.status === "away" || props.status === "warning"
                    ? "bg-warning"
                    : "bg-muted-foreground",
            )}
          />
        ) : null}
      </span>
      {props.show_name !== false && name ? (
        <span className="grid min-w-0 leading-tight">
          <span className="truncate text-sm font-medium">{name}</span>
          {props.subtitle ? (
            <span className="truncate text-xs text-muted-foreground">{String(props.subtitle)}</span>
          ) : null}
        </span>
      ) : null}
    </span>
  )
}

export function SeparatorKit() {
  const { props } = useStx()
  return (
    <div className={cn("w-full", props.orientation === "vertical" ? "inline-flex w-auto py-1" : "py-1", props.className)}>
      <Separator orientation={props.orientation || "horizontal"} label={props.label ? String(props.label) : undefined} />
    </div>
  )
}

export function SkeletonKit() {
  const { props } = useStx()
  const count = Math.max(1, Math.min(20, Number(props.count || 1)))
  return (
    <div className={cn("grid w-full gap-2", props.className)} aria-hidden="true" data-stx-skeleton>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn("stx-shimmer relative overflow-hidden bg-muted", props.circle ? "rounded-full" : "rounded-md")}
          style={{
            width: typeof props.width === "number" ? `${props.width}px` : String(props.width || "100%"),
            height: typeof props.height === "number" ? `${props.height}px` : String(props.height || "1rem"),
            maxWidth: i === count - 1 && count > 1 ? "72%" : undefined,
          }}
        />
      ))}
    </div>
  )
}

export function ProgressKit() {
  const { props } = useStx()
  const indeterminate = Boolean(props.indeterminate)
  const max = Number(props.max_value ?? 100) || 100
  const value = Number(props.value ?? 0)
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={cn("grid w-full gap-1.5", props.className)} data-stx-progress>
      {props.label || props.show_value !== false ? (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">{props.label ? String(props.label) : ""}</span>
          {props.show_value !== false && !indeterminate ? (
            <span className="tabular-nums text-muted-foreground">{Math.round(pct)}%</span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        aria-label={props.label ? String(props.label) : "Progress"}
        className="relative h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full bg-primary transition-[width] duration-300 ease-out",
            indeterminate && "stx-progress-indeterminate w-1/3",
          )}
          style={indeterminate ? undefined : { width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function KbdKit() {
  const { props } = useStx()
  const raw = Array.isArray(props.keys) ? props.keys.map(String) : String(props.keys ?? "").split(/\s+/)
  const combos = raw.map((s) => s.trim()).filter(Boolean)
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-1", props.className)} data-stx-kbd>
      {combos.map((combo, i) => (
        <span key={i} className="inline-flex items-center gap-0.5">
          {combo.split("+").map((part, j) => (
            <kbd key={j} className="kbd kbd-sm">
              {part === "mod" ? "⌘" : part === "ctrl" ? "Ctrl" : part === "shift" ? "⇧" : part === "alt" ? "⌥" : part}
            </kbd>
          ))}
        </span>
      ))}
    </span>
  )
}

export function EmptyStateKit() {
  const { props } = useStx()
  const trigger = useTrigger()
  return (
    <div
      data-stx-empty-state
      className={cn(
        "flex w-full flex-col items-center justify-center gap-3 rounded-[var(--radius)] border border-dashed border-border bg-card/40 px-6 py-12 text-center",
        props.border === false && "border-transparent",
        props.className,
      )}
    >
      {props.icon ? (
        <span className="flex size-11 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm">
          <Icon name={props.icon} className="size-5" />
        </span>
      ) : null}
      <div className="grid max-w-sm gap-1">
        <div className="stx-heading text-base font-semibold tracking-tight">{String(props.title ?? "")}</div>
        {props.description ? (
          <p className="text-sm leading-relaxed text-muted-foreground">{String(props.description)}</p>
        ) : null}
      </div>
      {props.action_label ? (
        <button
          type="button"
          data-stx-empty-action
          onClick={() => trigger("action", true)}
          className="mt-1 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] bg-primary px-3 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          {props.action_icon ? <Icon name={props.action_icon} className="size-3.5" /> : null}
          {String(props.action_label)}
        </button>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Bento                                                               */
/* ------------------------------------------------------------------ */

const SPAN_CLASSES: Record<number, string> = {
  1: "",
  2: "sm:col-span-2",
  3: "sm:col-span-2 lg:col-span-3",
  4: "sm:col-span-2 lg:col-span-4",
}

const BENTO_ACCENTS: Record<string, string> = {
  primary: "before:bg-[radial-gradient(60%_80%_at_20%_0%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent)]",
  accent: "before:bg-[radial-gradient(60%_80%_at_20%_0%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent)]",
  success: "before:bg-[radial-gradient(60%_80%_at_20%_0%,color-mix(in_oklab,var(--success)_20%,transparent),transparent)]",
  warning: "before:bg-[radial-gradient(60%_80%_at_20%_0%,color-mix(in_oklab,var(--warning)_22%,transparent),transparent)]",
  muted: "",
}

function BentoCardBody({
  item,
  border = true,
}: {
  item: Record<string, unknown>
  border?: boolean
}) {
  const accent = String(item.accent || "primary")
  const showBorder = item.border === undefined ? border : Boolean(item.border)
  return (
    <div
      className={cn(
        "group relative flex h-full w-full flex-col gap-2 overflow-hidden rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-all duration-200 before:pointer-events-none before:absolute before:inset-0 before:opacity-80 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_14px_36px_-18px_rgb(0_0_0/0.35)]",
        BENTO_ACCENTS[accent] ?? BENTO_ACCENTS.primary,
        !showBorder && "border-transparent shadow-none hover:border-transparent hover:shadow-none",
      )}
    >
      <div className="relative flex items-center justify-between gap-2">
        {item.icon ? (
          <span className="flex size-8 items-center justify-center rounded-[calc(var(--radius)-2px)] border border-border bg-background/80 text-foreground shadow-sm">
            <Icon name={String(item.icon)} className="size-4" />
          </span>
        ) : (
          <span />
        )}
        {item.tag ? (
          <span className="rounded-full border border-border bg-background/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {String(item.tag)}
          </span>
        ) : null}
      </div>
      <div className="relative mt-1 grid gap-1">
        {item.value !== undefined && item.value !== null && item.value !== "" ? (
          <div className="stx-heading text-2xl font-semibold leading-none tracking-tight tabular-nums">
            {String(item.value)}
          </div>
        ) : null}
        <div className="stx-heading text-[15px] font-semibold leading-snug tracking-tight">
          {String(item.title ?? "")}
        </div>
        {item.description ? (
          <p className="text-[13px] leading-relaxed text-muted-foreground">{String(item.description)}</p>
        ) : null}
      </div>
    </div>
  )
}

export function BentoGridKit() {
  const { props } = useStx()
  const columns = Math.max(1, Math.min(4, Number(props.columns || 3)))
  const colClass = { 1: "grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns]
  const items = Array.isArray(props.items) ? (props.items as Array<Record<string, unknown>>) : []
  return (
    <div data-stx-bento-grid className={cn("grid w-full gap-4", colClass, props.className)}>
      {items.map((item, i) => {
        const rawSpan = Number(item.span || 1)
        const span = rawSpan >= 4 ? 4 : rawSpan >= 3 ? 3 : rawSpan >= 2 ? 2 : 1
        return (
          <div key={i} className={SPAN_CLASSES[span]}>
            <BentoCardBody item={item} border={props.border !== false} />
          </div>
        )
      })}
    </div>
  )
}

export function BentoCardKit() {
  const { props } = useStx()
  return <BentoCardBody item={props as Record<string, unknown>} />
}
