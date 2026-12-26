import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value))) {
    return Number(value)
  }
  return fallback
}

export function formatNumber(value: unknown, digits = 2): string {
  const n = asNumber(value, NaN)
  if (Number.isNaN(n)) return String(value ?? "")
  if (Number.isInteger(n)) return n.toLocaleString()
  return n.toLocaleString(undefined, { maximumFractionDigits: digits })
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function parseISODate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [y, m, d] = value.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return date
}

export function formatDisplayDate(value: string | null | undefined): string {
  const date = parseISODate(value)
  if (!date) return ""
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
}

export function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text))
  }
  return Promise.resolve(fallbackCopy(text))
}

function fallbackCopy(text: string): boolean {
  try {
    const ta = document.createElement("textarea")
    ta.value = text
    ta.setAttribute("readonly", "")
    ta.style.position = "fixed"
    ta.style.opacity = "0"
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand("copy")
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function jsonSafe(value: unknown): unknown {
  if (value === undefined) return null
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    return String(value)
  }
}

export function uid(prefix = "stx"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}

/** Normalize options that can be strings or {label, value} objects. */
export function normalizeOptions(
  options: unknown,
): Array<{ label: string; value: string; description?: string; disabled?: boolean; icon?: string }> {
  if (!Array.isArray(options)) return []
  return options.map((opt) => {
    if (typeof opt === "string" || typeof opt === "number") {
      return { label: String(opt), value: String(opt) }
    }
    const o = (opt ?? {}) as Record<string, unknown>
    const value = o.value !== undefined ? o.value : o.label
    return {
      label: String(o.label ?? value ?? ""),
      value: String(value ?? ""),
      description: o.description !== undefined ? String(o.description) : undefined,
      disabled: Boolean(o.disabled),
      icon: o.icon !== undefined && o.icon !== null ? String(o.icon) : undefined,
    }
  })
}
