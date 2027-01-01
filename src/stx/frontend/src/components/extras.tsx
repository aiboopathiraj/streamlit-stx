import { useEffect, useMemo, useRef } from "react"
import { useStx, useStxState } from "@/lib/bridge"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* BouncingImage: static or animated image with explicit dimensions    */
/* ------------------------------------------------------------------ */

export function BouncingImageKit() {
  const { props } = useStx()
  const src = String(props.src ?? props.image_source ?? props.image ?? "")
  const animate = props.animate !== false
  const time = Math.max(100, Number(props.animation_time ?? 1500) || 1500)
  const height = Math.max(1, Number(props.height ?? 200) || 200)
  const width = Math.max(1, Number(props.width ?? 600) || 600)
  const alt = String(props.alt ?? "")

  if (!src) {
    return <div className={cn("w-full", props.className)} data-stx-bouncing-image data-empty="true" />
  }

  return (
    <div
      data-stx-bouncing-image
      data-animate={animate ? "true" : "false"}
      className={cn("flex w-full items-center justify-center overflow-hidden", props.className)}
    >
      <img
        src={src}
        alt={alt}
        width={Math.round(width)}
        height={Math.round(height)}
        draggable={false}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          animationDuration: animate ? `${time}ms` : undefined,
        }}
        className={cn(
          "max-w-full object-contain",
          animate ? "stx-bouncing-image" : "stx-bouncing-image-static",
        )}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* CookieManager: hidden bridge to document.cookie                     */
/* ------------------------------------------------------------------ */

function cookieNameValid(name: string): boolean {
  return /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(name)
}

function decodeCookieValue(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown
  } catch {
    return raw
  }
}

function parseDocumentCookies(): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (typeof document === "undefined" || typeof document.cookie !== "string") return out
  for (const part of document.cookie.split(";")) {
    const idx = part.indexOf("=")
    if (idx === -1) continue
    const name = part.slice(0, idx).trim()
    if (!name || name in out) continue
    let raw = part.slice(idx + 1).trim()
    try {
      raw = decodeURIComponent(raw)
    } catch {
      /* keep raw value when malformed */
    }
    out[name] = decodeCookieValue(raw)
  }
  return out
}

function serializeCookieValue(value: unknown): string {
  return typeof value === "string" ? value : JSON.stringify(value)
}

function formatExpires(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toUTCString()
}

function buildCookieString(name: string, value: unknown, options: unknown): string | null {
  if (!cookieNameValid(name)) return null
  const opts = (options && typeof options === "object" ? options : {}) as Record<string, unknown>
  const parts = [`${name}=${encodeURIComponent(serializeCookieValue(value))}`]
  const path = typeof opts.path === "string" && opts.path ? opts.path : "/"
  parts.push(`Path=${path}`)
  const maxAge = opts.maxAge ?? opts.max_age
  if (typeof maxAge === "number" && Number.isFinite(maxAge)) parts.push(`Max-Age=${Math.floor(maxAge)}`)
  const expires = formatExpires(opts.expires)
  if (expires) parts.push(`Expires=${expires}`)
  if (typeof opts.domain === "string" && opts.domain) parts.push(`Domain=${opts.domain}`)
  if (opts.secure === true) parts.push("Secure")
  const sameSiteRaw = opts.sameSite ?? opts.same_site
  if (sameSiteRaw === true) {
    parts.push("SameSite=Strict")
  } else if (typeof sameSiteRaw === "string") {
    const site = sameSiteRaw.toLowerCase()
    if (site === "strict" || site === "lax" || site === "none") {
      parts.push(`SameSite=${site[0].toUpperCase()}${site.slice(1)}`)
    }
  }
  return parts.join("; ")
}

function sameCookieMap(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const aKeys = Object.keys(a).sort()
  const bKeys = Object.keys(b).sort()
  if (aKeys.length !== bKeys.length) return false
  for (let i = 0; i < aKeys.length; i += 1) {
    if (aKeys[i] !== bKeys[i]) return false
    if (JSON.stringify(a[aKeys[i]]) !== JSON.stringify(b[bKeys[i]])) return false
  }
  return true
}

export function CookieManagerKit() {
  const { props } = useStx()
  const [, setCookies] = useStxState<Record<string, unknown>>("cookies", {})
  const opKey = useMemo(
    () =>
      JSON.stringify({
        method: props.method ?? "getAll",
        cookie: props.cookie ?? null,
        value: props.value ?? null,
        options: props.options ?? null,
      }),
    [props.method, props.cookie, props.value, props.options],
  )
  const lastOpRef = useRef<string | null>(null)

  useEffect(() => {
    if (typeof document === "undefined" || typeof document.cookie !== "string") return
    const method = String(props.method ?? "getAll")
    try {
      // Mutations run once per operation payload; getAll (and every rerun)
      // always refreshes from document.cookie so external/other-mount cookie
      // changes reach Python.
      if (method !== "getAll" && lastOpRef.current !== opKey) {
        lastOpRef.current = opKey
        if (method === "set") {
          const line = buildCookieString(String(props.cookie ?? ""), props.value, props.options)
          if (line) document.cookie = line
        } else if (method === "delete") {
          const name = String(props.cookie ?? "")
          if (cookieNameValid(name)) {
            const opts = (props.options && typeof props.options === "object"
              ? props.options
              : {}) as Record<string, unknown>
            const line = buildCookieString(name, "", {
              ...opts,
              path: typeof opts.path === "string" && opts.path ? opts.path : "/",
              expires: "Thu, 01 Jan 1970 00:00:00 GMT",
              maxAge: 0,
            })
            if (line) document.cookie = line
          }
        }
      }
      const next = parseDocumentCookies()
      setCookies((previous) => (sameCookieMap(previous, next) ? previous : next))
    } catch {
      /* cookie access can be blocked by browser privacy settings */
    }
  })

  // Hidden zero-height bridge: renders nothing visible or focusable.
  return <div data-stx-cookie-manager hidden aria-hidden="true" />
}
