import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import {
  Popover as PopoverPrimitive,
  RadioGroup as RadioGroupPrimitive,
  Select as SelectPrimitive,
  Slider as SliderPrimitive,
  ToggleGroup as ToggleGroupPrimitive,
} from "radix-ui"
import { Check, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff, Search, X } from "lucide-react"
import { useStx, useStxState } from "@/lib/bridge"
import { usePortalContainer } from "@/lib/portal"
import { Icon } from "@/lib/icons"
import {
  cn,
  formatDisplayDate,
  formatDateISO,
  normalizeOptions,
  parseISODate,
} from "@/lib/utils"
import { buttonVariants, Field, Spinner } from "./ui"

const EMPTY_VALUE = "__stx_empty__"

/* ------------------------------------------------------------------ */
/* Button / Link button                                                */
/* ------------------------------------------------------------------ */

export function ButtonKit() {
  const { props, setTrigger } = useStx()
  const variant = props.variant || "default"
  const size = props.size || "default"
  const [busy, setBusy] = useState(false)
  const loading = Boolean(props.loading) || busy
  const disabled = Boolean(props.disabled) || loading
  const daisy = Boolean(props.daisy)

  const handleClick = () => {
    if (disabled) return
    if (props.confirm) {
      // Client-side confirmation gate (optional); falls through to trigger on confirm.
      if (typeof window !== "undefined" && !window.confirm(String(props.confirm))) return
    }
    setBusy(true)
    setTrigger("clicked", true)
    // If the click does not cause a rerun (e.g., inside st.form), reset shortly.
    window.setTimeout(() => setBusy(false), 1200)
  }

  const content = (
    <>
      {loading ? (
        daisy ? (
          <span className="loading loading-spinner loading-xs" />
        ) : (
          <Spinner className="size-4" />
        )
      ) : props.icon ? (
        <Icon name={props.icon} />
      ) : null}
      {props.label}
      {props.icon_right ? <Icon name={props.icon_right} /> : null}
    </>
  )

  return (
    <div className={cn("stx-flex", props.full_width ? "w-full" : "inline-flex")}>
      <button
        type="button"
        data-stx-button
        aria-busy={loading || undefined}
        title={props.tooltip || undefined}
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          buttonVariants({ variant, size }),
          daisy && "btn",
          daisy &&
            ({
              default: "btn-primary",
              secondary: "btn-secondary",
              destructive: "btn-error",
              outline: "btn-outline",
              ghost: "btn-ghost",
              link: "btn-link",
              success: "btn-success",
            }[variant as string] || "btn-primary"),
          daisy && (size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : size === "icon" || size === "icon-sm" ? "btn-square" : ""),
          props.full_width && "w-full",
          props.className,
        )}
      >
        {content}
      </button>
    </div>
  )
}

export function LinkButtonKit() {
  const { props } = useStx()
  const variant = props.variant || "default"
  const size = props.size || "default"
  const target = props.target || (props.external === false ? undefined : "_blank")
  const isDaisy = Boolean(props.daisy)
  return (
    <div className={cn(props.full_width ? "flex w-full" : "inline-flex")}>
      <a
        href={props.href || "#"}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
        className={cn(
          buttonVariants({ variant, size }),
          isDaisy && "btn",
          isDaisy && "btn-primary",
          props.full_width && "w-full",
          props.className,
        )}
        data-stx-link-button
      >
        {props.icon ? <Icon name={props.icon} /> : null}
        {props.label}
        {props.icon_right ? <Icon name={props.icon_right} /> : null}
      </a>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

function commitOnEnter(event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>, commit: () => void) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault()
    commit()
  }
  if (event.key === "Escape") {
    commit()
  }
}

export function InputKit() {
  const { props } = useStx()
  const id = useId()
  const [value, setValue] = useStxState<string>("value", String(props.value ?? ""))
  const [draft, setDraft] = useState(value)
  const [showPassword, setShowPassword] = useState(false)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setDraft(value)
  }, [value, focused])

  const commit = useCallback(() => {
    if (draft !== value) setValue(draft)
  }, [draft, value, setValue])

  const type = props.type === "password" && showPassword ? "text" : props.type || "text"
  const iconLeft = props.prefix_icon || props.icon
  const hasPrefix = Boolean(props.prefix || iconLeft)
  const hasSuffix = Boolean(props.suffix || props.clearable || props.type === "password")

  return (
    <Field
      label={props.label}
      helper={props.helper}
      error={props.error}
      htmlFor={id}
      required={props.required}
      className={props.className}
    >
      <div className="relative flex items-center">
        {hasPrefix ? (
          <span className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center gap-1.5 pl-3 text-xs text-muted-foreground">
            {iconLeft ? <Icon name={iconLeft} className="size-4" /> : null}
            {props.prefix ? <span>{props.prefix}</span> : null}
          </span>
        ) : null}
        <input
          id={id}
          data-stx-input
          type={type}
          value={draft}
          placeholder={props.placeholder || ""}
          disabled={Boolean(props.disabled)}
          readOnly={Boolean(props.readonly)}
          required={Boolean(props.required)}
          autoComplete={props.autocomplete || "off"}
          aria-invalid={props.error ? true : undefined}
          onChange={(e) => {
            setDraft(e.target.value)
            if (props.live) setValue(e.target.value)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            commit()
          }}
          onKeyDown={(e) => commitOnEnter(e, commit)}
          className={cn(
            "input input-bordered h-9 w-full rounded-[var(--radius-field)] bg-background text-sm text-foreground shadow-none transition-shadow placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40",
            hasPrefix && (props.prefix ? "pl-[4.6rem]" : "pl-9"),
            hasSuffix && "pr-9",
            props.error && "input-error",
          )}
        />
        <div className="absolute inset-y-0 right-0 flex items-center gap-0.5 pr-1.5">
          {props.clearable && draft ? (
            <button
              type="button"
              aria-label="Clear input"
              className="stx-focus-ring rounded p-1 text-muted-foreground hover:text-foreground"
              onClick={() => {
                setDraft("")
                setValue("")
              }}
            >
              <X className="size-3.5" />
            </button>
          ) : null}
          {props.type === "password" ? (
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="stx-focus-ring rounded p-1 text-muted-foreground hover:text-foreground"
              onClick={() => setShowPassword((s) => !s)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          ) : null}
          {props.suffix ? (
            <span className="px-1.5 text-xs text-muted-foreground">{props.suffix}</span>
          ) : null}
        </div>
      </div>
    </Field>
  )
}

export function TextareaKit() {
  const { props } = useStx()
  const id = useId()
  const [value, setValue] = useStxState<string>("value", String(props.value ?? ""))
  const [draft, setDraft] = useState(value)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setDraft(value)
  }, [value, focused])

  const commit = useCallback(() => {
    if (draft !== value) setValue(draft)
  }, [draft, value, setValue])

  return (
    <Field
      label={props.label}
      helper={props.helper}
      error={props.error}
      htmlFor={id}
      required={props.required}
      className={props.className}
      action={
        props.max_length ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {draft.length}/{props.max_length}
          </span>
        ) : undefined
      }
    >
      <textarea
        id={id}
        data-stx-textarea
        value={draft}
        rows={props.rows || 3}
        placeholder={props.placeholder || ""}
        disabled={Boolean(props.disabled)}
        readOnly={Boolean(props.readonly)}
        maxLength={props.max_length || undefined}
        aria-invalid={props.error ? true : undefined}
        onChange={(e) => {
          setDraft(e.target.value)
          if (props.live) setValue(e.target.value)
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false)
          commit()
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            commit()
          }
        }}
        className={cn(
          "textarea textarea-bordered w-full rounded-[var(--radius-field)] bg-background text-sm leading-relaxed text-foreground shadow-none placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40",
          props.error && "textarea-error",
        )}
      />
    </Field>
  )
}

export function NumberInputKit() {
  const { props } = useStx()
  const id = useId()
  const initial = props.value === undefined || props.value === null ? "" : String(props.value)
  const [value, setValue] = useStxState<number | null>("value", props.value === undefined ? null : Number(props.value))
  const [draft, setDraft] = useState(initial)
  const min = props.min === undefined || props.min === null ? undefined : Number(props.min)
  const max = props.max === undefined || props.max === null ? undefined : Number(props.max)
  const step = Number(props.step ?? 1)

  useEffect(() => {
    setDraft(value === null || value === undefined ? "" : String(value))
  }, [value])

  const clamp = (n: number) => {
    let out = n
    if (min !== undefined) out = Math.max(min, out)
    if (max !== undefined) out = Math.min(max, out)
    return out
  }

  const commit = (raw: string | number | null) => {
    if (raw === "" || raw === null) {
      if (props.required) {
        setDraft(String(value ?? ""))
        return
      }
      setDraft("")
      setValue(null)
      return
    }
    const n = Number(raw)
    if (Number.isNaN(n)) {
      setDraft(String(value ?? ""))
      return
    }
    const next = clamp(n)
    setDraft(String(next))
    setValue(next)
  }

  return (
    <Field label={props.label} helper={props.helper} error={props.error} htmlFor={id} className={props.className}>
      <div className="join w-full">
        <button
          type="button"
          aria-label="Decrease value"
          disabled={Boolean(props.disabled) || (min !== undefined && Number(value) <= min)}
          className="btn btn-outline join-item h-9 min-h-0 px-3"
          onClick={() => commit((Number(value) || 0) - step)}
        >
          −
        </button>
        <input
          id={id}
          data-stx-number-input
          type="number"
          inputMode="decimal"
          value={draft}
          min={min}
          max={max}
          step={step}
          disabled={Boolean(props.disabled)}
          placeholder={props.placeholder || ""}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commit(draft)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              commit(draft)
            }
          }}
          className={cn(
            "input input-bordered join-item h-9 w-full rounded-none bg-background text-center text-sm tabular-nums text-foreground shadow-none focus:outline-none focus:ring-2 focus:ring-ring/40",
            props.error && "input-error",
          )}
        />
        <button
          type="button"
          aria-label="Increase value"
          disabled={Boolean(props.disabled) || (max !== undefined && Number(value) >= max)}
          className="btn btn-outline join-item h-9 min-h-0 px-3"
          onClick={() => commit((Number(value) || 0) + step)}
        >
          +
        </button>
      </div>
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Checkbox, switch, radio, groups                                     */
/* ------------------------------------------------------------------ */

export function CheckboxKit() {
  const { props } = useStx()
  const id = useId()
  const [checked, setChecked] = useStxState<boolean>("checked", Boolean(props.value ?? props.checked ?? false))
  return (
    <div className={cn("flex flex-col gap-1", props.className)}>
      <div className="flex items-start gap-2.5">
        <input
          id={id}
          data-stx-checkbox
          type="checkbox"
          className={cn("checkbox checkbox-primary checkbox-sm mt-0.5 shrink-0", props.error && "checkbox-error")}
          checked={checked}
          disabled={Boolean(props.disabled)}
          onChange={(e) => setChecked(e.target.checked)}
        />
        <div className="grid gap-0.5 leading-none">
          <label htmlFor={id} className="cursor-pointer text-sm font-medium leading-snug">
            {props.label}
          </label>
          {props.description ? (
            <p className="text-xs leading-snug text-muted-foreground">{props.description}</p>
          ) : null}
        </div>
      </div>
      {props.error ? <p className="text-xs font-medium text-destructive">{props.error}</p> : null}
    </div>
  )
}

export function SwitchKit() {
  const { props } = useStx()
  const id = useId()
  const [checked, setChecked] = useStxState<boolean>("checked", Boolean(props.value ?? props.checked ?? false))
  return (
    <div className={cn("flex flex-col gap-1", props.className)}>
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-0.5">
          <label htmlFor={id} className="cursor-pointer text-sm font-medium leading-snug">
            {props.label}
          </label>
          {props.description ? (
            <p className="text-xs leading-snug text-muted-foreground">{props.description}</p>
          ) : null}
        </div>
        <input
          id={id}
          data-stx-switch
          type="checkbox"
          role="switch"
          className="toggle toggle-primary toggle-sm shrink-0"
          checked={checked}
          disabled={Boolean(props.disabled)}
          onChange={(e) => setChecked(e.target.checked)}
        />
      </div>
    </div>
  )
}

export function CheckboxGroupKit() {
  const { props } = useStx()
  const groupId = useIdSafe()
  const options = useMemo(() => normalizeOptions(props.options), [props.options])
  const [value, setValue] = useStxState<string[]>("value", Array.isArray(props.value) ? props.value.map(String) : [])
  const toggle = (optValue: string, on: boolean) => {
    const set = new Set(value)
    if (on) set.add(optValue)
    else set.delete(optValue)
    setValue(options.map((o) => o.value).filter((v) => set.has(v)))
  }
  return (
    <fieldset className={cn("flex flex-col gap-2", props.className)} disabled={Boolean(props.disabled)}>
      {props.label ? <legend className="mb-1 text-[13px] font-medium">{props.label}</legend> : null}
      <div className={cn("grid gap-2.5", props.orientation === "horizontal" ? "grid-cols-2" : "grid-cols-1")}>
        {options.map((opt, idx) => {
          const id = `${groupId}-${idx}`
          const checked = value.includes(opt.value)
          return (
            <div key={opt.value} className="flex items-start gap-2.5">
              <input
                id={id}
                type="checkbox"
                className="checkbox checkbox-primary checkbox-sm mt-0.5"
                checked={checked}
                disabled={opt.disabled || Boolean(props.disabled)}
                onChange={(e) => toggle(opt.value, e.target.checked)}
              />
              <div className="grid gap-0.5 leading-none">
                <label htmlFor={id} className="cursor-pointer text-sm leading-snug">
                  {opt.label}
                </label>
                {opt.description ? (
                  <span className="text-xs leading-snug text-muted-foreground">{opt.description}</span>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
      {props.error ? <p className="text-xs font-medium text-destructive">{props.error}</p> : null}
    </fieldset>
  )
}

// Stable id helper usable in loops via a single prefix per render.
function useIdSafe() {
  return useId().replace(/[^a-zA-Z0-9_-]/g, "")
}

export function RadioGroupKit() {
  const { props } = useStx()
  const options = useMemo(() => normalizeOptions(props.options), [props.options])
  const [value, setValue] = useStxState<string>("value", String(props.value ?? ""))
  const groupId = useIdSafe()
  return (
    <fieldset className={cn("flex flex-col gap-2", props.className)}>
      {props.label ? <legend className="mb-1 text-[13px] font-medium">{props.label}</legend> : null}
      <RadioGroupPrimitive.Root
        value={value || undefined}
        onValueChange={(v) => setValue(v)}
        disabled={Boolean(props.disabled)}
        className={cn("grid gap-2.5", props.orientation === "horizontal" ? "auto-cols-fr grid-flow-col" : "grid-cols-1")}
        aria-label={props.label || "Options"}
      >
        {options.map((opt, idx) => {
          const id = `${groupId}-${idx}`
          return (
            <div key={opt.value} className="flex items-start gap-2.5">
              <RadioGroupPrimitive.Item
                id={id}
                value={opt.value}
                disabled={opt.disabled}
                className="stx-focus-ring mt-0.5 flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-background transition-colors data-[state=checked]:border-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RadioGroupPrimitive.Indicator className="block size-2 rounded-full bg-primary" />
              </RadioGroupPrimitive.Item>
              <div className="grid gap-0.5 leading-none">
                <label htmlFor={id} className="cursor-pointer text-sm leading-snug">
                  {opt.label}
                </label>
                {opt.description ? (
                  <span className="text-xs leading-snug text-muted-foreground">{opt.description}</span>
                ) : null}
              </div>
            </div>
          )
        })}
      </RadioGroupPrimitive.Root>
      {props.error ? <p className="text-xs font-medium text-destructive">{props.error}</p> : null}
    </fieldset>
  )
}

/* ------------------------------------------------------------------ */
/* Select (Radix)                                                      */
/* ------------------------------------------------------------------ */

export function SelectField({
  value,
  onChange,
  options,
  placeholder = "Select…",
  disabled,
  id,
  ariaLabel,
  invalid,
  className,
}: {
  value: string
  onChange: (value: string) => void
  options: Array<{ label: string; value: string; disabled?: boolean; description?: string }>
  placeholder?: string
  disabled?: boolean
  id?: string
  ariaLabel?: string
  invalid?: boolean
  className?: string
}) {
  const portal = usePortalContainer()
  const radixValue = value === "" ? undefined : value || undefined
  return (
    <SelectPrimitive.Root
      value={radixValue === EMPTY_VALUE ? undefined : radixValue}
      onValueChange={(v) => onChange(v === EMPTY_VALUE ? "" : v)}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        data-stx-select-trigger
        className={cn(
          "stx-focus-ring flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm text-foreground shadow-sm transition-colors hover:bg-accent/40 data-[placeholder]:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:ring-2 data-[state=open]:ring-ring/40",
          invalid && "border-destructive",
          className,
        )}
      >
        <span className="truncate text-left">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-4 shrink-0 opacity-60" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal container={portal ?? undefined}>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className="z-[2147483002] max-h-[min(20rem,var(--radix-select-content-available-height))] min-w-[8rem] overflow-hidden rounded-[var(--radius)] border border-border bg-popover text-popover-foreground shadow-lg stx-animate-in"
          style={{ width: "var(--radix-select-trigger-width)" }}
        >
          <SelectPrimitive.Viewport className="stx-scroll max-h-72 overflow-y-auto p-1">
            {options.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value || EMPTY_VALUE}
                value={opt.value === "" ? EMPTY_VALUE : opt.value}
                disabled={opt.disabled}
                className="stx-focus-ring relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
              >
                <div className="flex flex-col">
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                  {opt.description ? (
                    <span className="text-[11px] text-muted-foreground">{opt.description}</span>
                  ) : null}
                </div>
                <SelectPrimitive.ItemIndicator className="absolute right-2 flex size-3.5 items-center justify-center">
                  <Check className="size-3.5" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export function SelectKit() {
  const { props } = useStx()
  const id = useId()
  const options = useMemo(() => normalizeOptions(props.options), [props.options])
  const [value, setValue] = useStxState<string>("value", String(props.value ?? ""))
  return (
    <Field label={props.label} helper={props.helper} error={props.error} htmlFor={id} required={props.required} className={props.className}>
      <SelectField
        id={id}
        value={value}
        onChange={setValue}
        options={options}
        placeholder={props.placeholder || "Select…"}
        disabled={Boolean(props.disabled)}
        invalid={Boolean(props.error)}
        ariaLabel={typeof props.label === "string" ? props.label : undefined}
      />
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Combobox (searchable)                                               */
/* ------------------------------------------------------------------ */

export function ComboboxKit() {
  const { props } = useStx()
  const id = useId()
  const portal = usePortalContainer()
  const options = useMemo(() => normalizeOptions(props.options), [props.options])
  const [value, setValue] = useStxState<string>("value", String(props.value ?? ""))
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q))
  }, [options, query])

  const firstEnabled = (start: number, step: 1 | -1) => {
    if (filtered.length === 0) return 0
    let index = start
    while (index >= 0 && index < filtered.length) {
      if (!filtered[index].disabled) return index
      index += step
    }
    return -1
  }

  useEffect(() => {
    const first = firstEnabled(0, 1)
    setActive(first >= 0 ? first : 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, open, filtered])

  useEffect(() => {
    if (!open) setQuery("")
  }, [open])

  const choose = (optValue: string) => {
    setValue(optValue)
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActive((i) => {
        const next = firstEnabled(i + 1, 1)
        return next >= 0 ? next : i
      })
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActive((i) => {
        const prev = firstEnabled(i - 1, -1)
        return prev >= 0 ? prev : i
      })
    } else if (event.key === "Enter") {
      event.preventDefault()
      const opt = filtered[active]
      if (opt && !opt.disabled) choose(opt.value)
    } else if (event.key === "Escape") {
      setOpen(false)
    }
  }

  return (
    <Field label={props.label} helper={props.helper} error={props.error} htmlFor={id} className={props.className}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger asChild>
          <button
            id={id}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            data-stx-combobox-trigger
            disabled={Boolean(props.disabled)}
            className={cn(
              "stx-focus-ring flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm text-foreground shadow-sm transition-colors hover:bg-accent/40 disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:ring-2 data-[state=open]:ring-ring/40",
              props.error && "border-destructive",
            )}
          >
            <span className={cn("truncate", !selected && "text-muted-foreground")}>
              {selected ? selected.label : props.placeholder || "Select…"}
            </span>
            <ChevronDown className="size-4 shrink-0 opacity-60" />
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal container={portal ?? undefined}>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={4}
            aria-label={typeof props.label === "string" && props.label ? `${props.label} options` : "Choose an option"}
            className="z-[2147483002] w-[var(--radix-popover-trigger-width)] min-w-[220px] overflow-hidden rounded-[var(--radius)] border border-border bg-popover p-0 text-popover-foreground shadow-lg stx-animate-in"
            onOpenAutoFocus={(e) => {
              e.preventDefault()
              const input = (e.currentTarget as HTMLElement | null)?.querySelector?.("input")
              ;(input as HTMLInputElement | null)?.focus()
            }}
          >
            <div className="flex items-center gap-2 border-b border-border px-3">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                data-stx-combobox-input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={props.search_placeholder || "Search…"}
                className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                aria-label="Search options"
                aria-controls={`${id}-listbox`}
                aria-activedescendant={filtered[active] ? `${id}-opt-${active}` : undefined}
              />
            </div>
            <div
              id={`${id}-listbox`}
              ref={listRef}
              role="listbox"
              className="stx-scroll max-h-64 overflow-y-auto p-1"
            >
              {filtered.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                  {props.empty_text || "No results found."}
                </div>
              ) : (
                filtered.map((opt, idx) => (
                  <button
                    key={opt.value}
                    id={`${id}-opt-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={opt.value === value}
                    disabled={opt.disabled}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => choose(opt.value)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-sm disabled:pointer-events-none disabled:opacity-50",
                      idx === active && "bg-accent text-accent-foreground",
                    )}
                  >
                    <span className="flex flex-col">
                      <span>{opt.label}</span>
                      {opt.description ? (
                        <span className="text-[11px] text-muted-foreground">{opt.description}</span>
                      ) : null}
                    </span>
                    {opt.value === value ? <Check className="size-3.5 shrink-0" /> : null}
                  </button>
                ))
              )}
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Slider (Radix)                                                      */
/* ------------------------------------------------------------------ */

export function SliderKit() {
  const { props } = useStx()
  const isRange = Array.isArray(props.value)
  const min = Number(props.min ?? 0)
  const max = Number(props.max ?? 100)
  const step = Number(props.step ?? 1)
  const initial = isRange
    ? [(props.value as number[])[0] ?? min, (props.value as number[])[1] ?? max]
    : Number(props.value ?? min)
  const [value, setValue] = useStxState<number | number[]>("value", initial)
  const committed = Array.isArray(value) ? value : [value]
  const [draft, setDraft] = useState<number[]>(committed)
  const sliderLabel = typeof props.label === "string" && props.label ? props.label : "Slider"
  const thumbLabel = (index: number) => {
    if (!isRange) return sliderLabel
    if (index === 0) return `${sliderLabel} minimum`
    if (index === draft.length - 1) return `${sliderLabel} maximum`
    return `${sliderLabel} value ${index + 1}`
  }

  useEffect(() => {
    setDraft(committed)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(committed)])

  return (
    <Field
      label={props.label}
      helper={props.helper}
      error={props.error}
      className={props.className}
      action={
        props.show_value !== false ? (
          <span className="text-xs tabular-nums text-muted-foreground">
            {isRange ? `${draft[0]} – ${draft[1]}` : `${draft[0]}${props.unit || ""}`}
          </span>
        ) : undefined
      }
    >
      <SliderPrimitive.Root
        className="relative flex h-6 w-full touch-none select-none items-center"
        min={min}
        max={max}
        step={step}
        value={draft}
        disabled={Boolean(props.disabled)}
        onValueChange={(v) => setDraft(v)}
        onValueCommit={(v) => setValue(isRange ? v : v[0])}
        aria-label={sliderLabel}
      >
        <SliderPrimitive.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-muted">
          <SliderPrimitive.Range className="absolute h-full bg-primary" />
        </SliderPrimitive.Track>
        {draft.map((_, i) => (
          <SliderPrimitive.Thumb
            key={i}
            aria-label={thumbLabel(i)}
            className="stx-focus-ring block size-4 cursor-grab rounded-full border-2 border-primary bg-background shadow transition-transform hover:scale-110 active:cursor-grabbing active:scale-110"
          />
        ))}
      </SliderPrimitive.Root>
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Toggle group / segmented control                                    */
/* ------------------------------------------------------------------ */

export function ToggleGroupKit() {
  const { props } = useStx()
  const options = useMemo(() => normalizeOptions(props.options), [props.options])
  const multiple = props.type === "multiple"
  const [value, setValue] = useStxState<string | string[]>(
    "value",
    multiple ? (Array.isArray(props.value) ? props.value.map(String) : []) : String(props.value ?? ""),
  )
  return (
    <Field label={props.label} helper={props.helper} error={props.error} className={props.className}>
      <ToggleGroupPrimitive.Root
        type={multiple ? "multiple" : "single"}
        value={value as any}
        onValueChange={(v: string | string[]) => {
          if (multiple) setValue(Array.isArray(v) ? v : [])
          else setValue(v || "")
        }}
        disabled={Boolean(props.disabled)}
        className="inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-[var(--radius-field)] border border-border bg-muted p-1"
      >
        {options.map((opt) => (
          <ToggleGroupPrimitive.Item
            key={opt.value}
            value={opt.value}
            disabled={opt.disabled}
            className="stx-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[calc(var(--radius)-4px)] px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm"
          >
            {opt.icon ? <Icon name={opt.icon} className="size-3.5" /> : null}
            {opt.label}
          </ToggleGroupPrimitive.Item>
        ))}
      </ToggleGroupPrimitive.Root>
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Date picker + calendar                                              */
/* ------------------------------------------------------------------ */

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

export function MonthCalendar({
  month,
  onMonthChange,
  selected,
  onSelect,
  minDate,
  maxDate,
}: {
  month: Date
  onMonthChange: (next: Date) => void
  selected: Date | null
  onSelect: (date: Date) => void
  minDate?: Date | null
  maxDate?: Date | null
}) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = new Date(first)
  start.setDate(1 - first.getDay())
  const cells: Date[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    cells.push(d)
  }
  const todayISO = formatDateISO(new Date())
  const isDisabled = (d: Date) =>
    (minDate && d < new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())) ||
    (maxDate && d > new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate()))
  return (
    <div className="w-[17rem] select-none">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          className="stx-focus-ring inline-flex size-7 items-center justify-center rounded-md hover:bg-accent"
          onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="text-sm font-semibold" aria-live="polite">
          {MONTHS[month.getMonth()]} {month.getFullYear()}
        </div>
        <button
          type="button"
          aria-label="Next month"
          className="stx-focus-ring inline-flex size-7 items-center justify-center rounded-md hover:bg-accent"
          onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((d) => {
          const iso = formatDateISO(d)
          const outside = d.getMonth() !== month.getMonth()
          const isSelected = selected && iso === formatDateISO(selected)
          const disabled = Boolean(isDisabled(d))
          return (
            <button
              key={iso}
              type="button"
              data-date={iso}
              disabled={disabled}
              aria-label={d.toDateString()}
              aria-pressed={Boolean(isSelected)}
              onClick={() => onSelect(d)}
              className={cn(
                "stx-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors disabled:pointer-events-none disabled:opacity-30",
                outside ? "text-muted-foreground/50" : "text-foreground",
                iso === todayISO && !isSelected && "ring-1 ring-inset ring-ring/50 font-semibold",
                isSelected
                  ? "bg-primary text-primary-foreground hover:bg-primary"
                  : "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function DatePickerKit() {
  const { props } = useStx()
  const id = useId()
  const portal = usePortalContainer()
  const [value, setValue] = useStxState<string>("value", String(props.value ?? ""))
  const selected = parseISODate(value)
  const minDate = parseISODate(props.min)
  const maxDate = parseISODate(props.max)
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState<Date>(selected || new Date())

  useEffect(() => {
    if (open) setMonth(selected || new Date())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <Field label={props.label} helper={props.helper} error={props.error} htmlFor={id} className={props.className}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <div className="relative flex items-center">
          <PopoverPrimitive.Trigger asChild>
            <button
              id={id}
              type="button"
              data-stx-datepicker-trigger
              disabled={Boolean(props.disabled)}
              className={cn(
                "stx-focus-ring flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-left text-sm shadow-sm transition-colors hover:bg-accent/40 disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:ring-2 data-[state=open]:ring-ring/40",
                !selected && "text-muted-foreground",
                selected && props.clearable !== false && "pr-9",
                props.error && "border-destructive",
              )}
            >
              <span className="flex items-center gap-2 truncate">
                <Icon name="calendar" className="size-4 text-muted-foreground" />
                {selected ? formatDisplayDate(value) : props.placeholder || "Pick a date"}
              </span>
              {selected && props.clearable !== false ? null : (
                <ChevronDown className="size-4 shrink-0 opacity-60" />
              )}
            </button>
          </PopoverPrimitive.Trigger>
          {selected && props.clearable !== false ? (
            <button
              type="button"
              aria-label="Clear date"
              onClick={() => setValue("")}
              className="stx-focus-ring absolute right-1.5 inline-flex size-6 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <PopoverPrimitive.Portal container={portal ?? undefined}>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={4}
            aria-label={typeof props.label === "string" && props.label ? `${props.label} calendar` : "Choose a date"}
            className="z-[2147483002] w-auto rounded-[var(--radius)] border border-border bg-popover p-3 text-popover-foreground shadow-lg stx-animate-in"
          >
            <MonthCalendar
              month={month}
              onMonthChange={setMonth}
              selected={selected}
              minDate={minDate}
              maxDate={maxDate}
              onSelect={(date) => {
                setValue(formatDateISO(date))
                setOpen(false)
              }}
            />
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
              <button
                type="button"
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setValue("")
                  setOpen(false)
                }}
              >
                Clear
              </button>
              <button
                type="button"
                className="text-xs font-medium text-primary hover:underline"
                onClick={() => {
                  const today = new Date()
                  setMonth(today)
                  setValue(formatDateISO(today))
                  setOpen(false)
                }}
              >
                Today
              </button>
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </Field>
  )
}
