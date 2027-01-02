import { useState, type ReactNode } from "react"
import {
  AlertDialog as AlertDialogPrimitive,
  Dialog as DialogPrimitive,
  DropdownMenu as DropdownPrimitive,
  Popover as PopoverPrimitive,
  Tooltip as TooltipPrimitive,
} from "radix-ui"
import { Check, ChevronDown, Info, X } from "lucide-react"
import { useStx, useTrigger } from "@/lib/bridge"
import { usePortalContainer } from "@/lib/portal"
import { Icon } from "@/lib/icons"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "./ui"

/* ------------------------------------------------------------------ */
/* Dialog / AlertDialog (self-contained with a trigger button)         */
/* ------------------------------------------------------------------ */

function BodyText({ body, items }: { body?: unknown; items?: unknown }) {
  const text = body === undefined || body === null ? "" : String(body)
  const list = Array.isArray(items) ? items.map(String) : []
  if (!text && list.length === 0) return null
  return (
    <div className="grid gap-3 text-sm leading-relaxed text-muted-foreground">
      {text ? <p className="whitespace-pre-wrap">{text}</p> : null}
      {list.length > 0 ? (
        <ul className="grid list-disc gap-1.5 pl-5 marker:text-muted-foreground">
          {list.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function DialogKit() {
  const { props, kind } = useStx()
  const trigger = useTrigger()
  const portal = usePortalContainer()
  const [open, setOpen] = useState(false)
  const alert = kind === "alert_dialog" || Boolean(props.alert)
  const size = props.size || "md"
  const width =
    { sm: "24rem", md: "32rem", lg: "44rem", xl: "56rem" }[size as string] ?? "32rem"
  const body = <BodyText body={props.body} items={props.items} />

  const footer = (
    <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      {props.show_cancel !== false ? (
        <button
          type="button"
          data-stx-dialog-cancel
          className={buttonVariants({ variant: "outline" })}
          onClick={() => {
            setOpen(false)
            trigger("cancel", true)
          }}
        >
          {props.cancel_label || "Cancel"}
        </button>
      ) : null}
      <button
        type="button"
        data-stx-dialog-confirm
        className={buttonVariants({ variant: props.confirm_variant || "default" })}
        onClick={() => {
          setOpen(false)
          trigger("confirm", true)
        }}
      >
        {props.confirm_label || "Continue"}
      </button>
    </div>
  )

  const triggerButton = (
    <button
      type="button"
      data-stx-dialog-trigger
      disabled={Boolean(props.disabled)}
      className={buttonVariants({
        variant: props.trigger_variant || (alert ? "outline" : "default"),
        size: props.trigger_size || "default",
      })}
    >
      {props.trigger_icon ? <Icon name={props.trigger_icon} /> : null}
      {props.trigger_label || "Open"}
    </button>
  )

  const TitlePrimitive = alert ? AlertDialogPrimitive.Title : DialogPrimitive.Title
  const DescriptionPrimitive = alert ? AlertDialogPrimitive.Description : DialogPrimitive.Description
  const titleText = props.title ? String(props.title) : String(props.trigger_label || "Dialog")

  const content = (
    <div
      className="stx-dialog-content"
      data-stx-dialog-content
      style={{ ["--stx-dialog-width" as string]: width }}
    >
      <div className="grid gap-1.5 pr-8">
        <TitlePrimitive asChild>
          <h2 className={cn("stx-heading text-lg font-semibold leading-tight tracking-tight", !props.title && "sr-only")}>
            {titleText}
          </h2>
        </TitlePrimitive>
        {props.description ? (
          <DescriptionPrimitive asChild>
            <p className="text-sm text-muted-foreground">{props.description}</p>
          </DescriptionPrimitive>
        ) : null}
      </div>
      <div className="mt-4">{body}</div>
      {footer}
      <button
        type="button"
        aria-label="Close dialog"
        className="stx-focus-ring absolute right-4 top-4 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        onClick={() => {
          setOpen(false)
          trigger("cancel", true)
        }}
      >
        <X className="size-4" />
      </button>
    </div>
  )

  if (alert) {
    return (
      <AlertDialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <AlertDialogPrimitive.Trigger asChild>{triggerButton}</AlertDialogPrimitive.Trigger>
        <AlertDialogPrimitive.Portal container={portal ?? undefined}>
          <AlertDialogPrimitive.Overlay className="stx-overlay stx-animate-in" />
          <AlertDialogPrimitive.Content
            className="relative"
            {...(props.description ? {} : { "aria-describedby": undefined })}
            onEscapeKeyDown={(event) => event.preventDefault()}
          >
            {content}
          </AlertDialogPrimitive.Content>
        </AlertDialogPrimitive.Portal>
      </AlertDialogPrimitive.Root>
    )
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>{triggerButton}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal container={portal ?? undefined}>
        <DialogPrimitive.Overlay className="stx-overlay stx-animate-in" />
        <DialogPrimitive.Content
          className="relative"
          {...(props.description ? {} : { "aria-describedby": undefined })}
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          {content}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/* ------------------------------------------------------------------ */
/* Sheet / Drawer                                                      */
/* ------------------------------------------------------------------ */

const SHEET_CLASSES: Record<string, string> = {
  right: "stx-sheet-right stx-animate-slide-right",
  left: "stx-sheet-left stx-animate-slide-left",
  top: "stx-sheet-top stx-animate-slide-top",
  bottom: "stx-sheet-bottom stx-animate-slide-bottom",
}

export function SheetKit() {
  const { props } = useStx()
  const portal = usePortalContainer()
  const [open, setOpen] = useState(false)
  const side = String(props.side || "right")
  const width = props.width || "26rem"
  const variable = side === "left" || side === "right" ? "--stx-sheet-width" : "--stx-sheet-height"
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          data-stx-sheet-trigger
          disabled={Boolean(props.disabled)}
          className={buttonVariants({
            variant: props.trigger_variant || "default",
            size: props.trigger_size || "default",
          })}
        >
          {props.trigger_icon ? <Icon name={props.trigger_icon} /> : null}
          {props.trigger_label || "Open panel"}
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal container={portal ?? undefined}>
        <DialogPrimitive.Overlay className="stx-overlay stx-animate-in" />
        <DialogPrimitive.Content
          data-stx-sheet-content
          className={cn("stx-sheet-content", SHEET_CLASSES[side] || SHEET_CLASSES.right)}
          style={{ [variable as string]: String(width) }}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="grid gap-1">
              <DialogPrimitive.Title asChild>
                <h2 className="stx-heading text-base font-semibold leading-tight">
                  {props.title || String(props.trigger_label || "Panel")}
                </h2>
              </DialogPrimitive.Title>
              {props.description ? (
                <DialogPrimitive.Description asChild>
                  <p className="text-xs text-muted-foreground">{props.description}</p>
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Close panel"
              className="stx-focus-ring inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="stx-scroll flex-1 overflow-y-auto p-5">
            {props.body ? (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {String(props.body)}
              </p>
            ) : null}
            {Array.isArray(props.items) && props.items.length > 0 ? (
              <div className="stx-scroll overflow-x-auto">
                <table className="w-full text-sm">
                  <tbody>
                    {(props.items as Array<Record<string, unknown>>).map((item, i) => (
                      <tr key={i} className="border-b border-border last:border-0">
                        <td className="py-2 pr-3 text-muted-foreground">{String(item.label ?? "")}</td>
                        <td className="py-2 text-right font-medium tabular-nums">{String(item.value ?? "")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
          <div className="border-t border-border px-5 py-3 text-[11px] text-muted-foreground">
            Press <kbd className="kbd kbd-xs">Esc</kbd> to close
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/* ------------------------------------------------------------------ */
/* Popover (static rich content anchored to a trigger)                 */
/* ------------------------------------------------------------------ */

export function PopoverKit() {
  const { props } = useStx()
  const portal = usePortalContainer()
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          data-stx-popover-trigger
          className={buttonVariants({
            variant: props.variant || "outline",
            size: props.size || "default",
          })}
        >
          {props.icon ? <Icon name={props.icon} /> : null}
          {props.label || "Open popover"}
          <ChevronDown className="size-3.5 opacity-60" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={portal ?? undefined}>
        <PopoverPrimitive.Content
          align={props.align || "start"}
          side={props.side || "bottom"}
          sideOffset={6}
          aria-label={props.title ? String(props.title) : String(props.label || "More information")}
          className="stx-animate-in z-[2147483002] w-72 max-w-[calc(100vw-2rem)] rounded-[var(--radius)] border border-border bg-popover p-4 text-popover-foreground shadow-lg outline-none"
        >
          {props.title ? (
            <div className="mb-1 text-sm font-semibold">{String(props.title)}</div>
          ) : null}
          {props.content ? (
            <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-muted-foreground">
              {String(props.content)}
            </p>
          ) : null}
          {props.body ? <div className="text-[13px] leading-relaxed">{String(props.body)}</div> : null}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

export function TooltipKit() {
  const { props } = useStx()
  const portal = usePortalContainer()
  const triggerLabel = props.label ? String(props.label) : null
  return (
    <TooltipPrimitive.Root delayDuration={Number(props.delay ?? 200)}>
      <TooltipPrimitive.Trigger asChild>
        <button
          type="button"
          data-stx-tooltip-trigger
          aria-label={props.icon && !triggerLabel ? String(props.content || "More info") : undefined}
          className={cn(
            "stx-focus-ring inline-flex cursor-help items-center gap-1 rounded-sm text-sm text-foreground decoration-dotted underline-offset-4 hover:underline",
            props.icon && !triggerLabel && "size-6 justify-center rounded-full text-muted-foreground hover:bg-accent hover:no-underline",
          )}
        >
          {triggerLabel}
          {props.icon ? <Icon name={props.icon} className="size-4" /> : null}
        </button>
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={portal ?? undefined}>
        <TooltipPrimitive.Content
          side={props.side || "top"}
          sideOffset={6}
          className="stx-animate-in z-[2147483003] max-w-xs rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs leading-snug text-popover-foreground shadow-md"
        >
          {String(props.content || "")}
          <TooltipPrimitive.Arrow className="fill-popover" width={10} height={5} />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

/* ------------------------------------------------------------------ */
/* Dropdown menu                                                       */
/* ------------------------------------------------------------------ */

type MenuItem = {
  separator?: boolean
  label?: string
  value?: string
  icon?: string
  shortcut?: string
  destructive?: boolean
  disabled?: boolean
  checked?: boolean
}

function normalizeMenuItems(items: unknown): MenuItem[] {
  if (!Array.isArray(items)) return []
  return items.map((raw) => {
    if (typeof raw === "string") return { label: raw, value: raw }
    const o = (raw ?? {}) as Record<string, unknown>
    if (o.separator) return { separator: true }
    const label = String(o.label ?? o.value ?? "")
    return {
      label,
      value: String(o.value ?? label),
      icon: o.icon ? String(o.icon) : undefined,
      shortcut: o.shortcut ? String(o.shortcut) : undefined,
      destructive: Boolean(o.destructive),
      disabled: Boolean(o.disabled),
      checked: o.checked === undefined ? undefined : Boolean(o.checked),
    }
  })
}

export function DropdownMenuKit() {
  const { props } = useStx()
  const trigger = useTrigger()
  const portal = usePortalContainer()
  const items = normalizeMenuItems(props.items)
  return (
    <DropdownPrimitive.Root>
      <DropdownPrimitive.Trigger asChild>
        <button
          type="button"
          data-stx-dropdown-trigger
          disabled={Boolean(props.disabled)}
          className={buttonVariants({
            variant: props.variant || "outline",
            size: props.size || "default",
          })}
        >
          {props.icon ? <Icon name={props.icon} /> : null}
          {props.label || "Options"}
          <ChevronDown className="size-3.5 opacity-60" />
        </button>
      </DropdownPrimitive.Trigger>
      <DropdownPrimitive.Portal container={portal ?? undefined}>
        <DropdownPrimitive.Content
          align={props.align || "start"}
          sideOffset={6}
          className="stx-animate-in z-[2147483002] min-w-[11rem] overflow-hidden rounded-[var(--radius)] border border-border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {items.map((item, idx) =>
            item.separator ? (
              <DropdownPrimitive.Separator
                key={`sep-${idx}`}
                className="my-1 h-px bg-border"
              />
            ) : (
              <DropdownPrimitive.Item
                key={`${item.value}-${idx}`}
                data-stx-dropdown-item={item.value}
                disabled={item.disabled}
                onSelect={() => trigger("select", item.value)}
                className={cn(
                  "relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
                  item.destructive && "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive",
                )}
              >
                {item.icon ? <Icon name={item.icon} className="size-4" /> : null}
                <span className="flex-1">{item.label}</span>
                {item.shortcut ? (
                  <span className="text-[11px] tracking-wide text-muted-foreground">{item.shortcut}</span>
                ) : null}
                {item.checked ? <Check className="size-3.5" /> : null}
              </DropdownPrimitive.Item>
            ),
          )}
        </DropdownPrimitive.Content>
      </DropdownPrimitive.Portal>
    </DropdownPrimitive.Root>
  )
}

export function TooltipProvider({ children }: { children: ReactNode }) {
  return <TooltipPrimitive.Provider delayDuration={200}>{children}</TooltipPrimitive.Provider>
}
