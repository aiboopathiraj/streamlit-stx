import { vi } from "vitest"

type Listener = (event: MediaQueryListEvent) => void

export type FakeMatchMedia = {
  darkQuery: MediaQueryList
  lightQuery: MediaQueryList
  setDark: (dark: boolean) => void
  rawMatchMedia: ReturnType<typeof vi.fn>
}

/**
 * Minimal controllable `window.matchMedia` for jsdom tests. One shared
 * MediaQueryList per query is returned and `setDark` fires change listeners.
 */
export function installMatchMedia(initialDark: boolean): FakeMatchMedia {
  const state = { dark: initialDark }
  const lists = new Map<string, MediaQueryList>()
  const listeners = new Map<string, Set<Listener>>()

  function createList(query: string): MediaQueryList {
    const existing = lists.get(query)
    if (existing) return existing
    const handlers = new Set<Listener>()
    listeners.set(query, handlers)
    const list = {
      media: query,
      get matches() {
        if (query.includes("prefers-color-scheme: dark")) return state.dark
        if (query.includes("prefers-color-scheme: light")) return !state.dark
        return false
      },
      onchange: null,
      addEventListener(type: string, handler: Listener) {
        if (type === "change") handlers.add(handler)
      },
      removeEventListener(type: string, handler: Listener) {
        if (type === "change") handlers.delete(handler)
      },
      addListener(handler: Listener) {
        handlers.add(handler)
      },
      removeListener(handler: Listener) {
        handlers.delete(handler)
      },
      dispatchEvent() {
        return true
      },
    } as unknown as MediaQueryList
    lists.set(query, list)
    return list
  }

  const rawMatchMedia = vi.fn((query: string) => createList(query))
  window.matchMedia = rawMatchMedia as unknown as typeof window.matchMedia

  return {
    darkQuery: createList("(prefers-color-scheme: dark)"),
    lightQuery: createList("(prefers-color-scheme: light)"),
    rawMatchMedia,
    setDark(dark: boolean) {
      if (state.dark === dark) return
      state.dark = dark
      for (const [query, handlers] of listeners) {
        for (const handler of [...handlers]) {
          handler({
            type: "change",
            matches: query.includes("prefers-color-scheme: dark") ? dark : !dark,
            media: query,
          } as MediaQueryListEvent)
        }
      }
    },
  }
}

export function restoreMatchMedia(original: typeof window.matchMedia | undefined): void {
  if (original === undefined) {
    delete (window as unknown as { matchMedia?: unknown }).matchMedia
  } else {
    window.matchMedia = original
  }
}
