import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

export type StxBridgeValue = {
  kind: string
  props: Record<string, any>
  initialState: Record<string, any>
  events: string[]
  frontendKey: string
  setState: (name: string, value: unknown) => void
  setTrigger: (name: string, value: unknown) => void
}

const StxContext = createContext<StxBridgeValue | null>(null)

export function StxProvider({
  value,
  children,
}: {
  value: Omit<StxBridgeValue, "props" | "kind"> & { kind: string; props?: Record<string, any> }
  children: ReactNode
}) {
  const full: StxBridgeValue = {
    kind: value.kind,
    props: value.props ?? {},
    initialState: value.initialState ?? {},
    events: value.events ?? [],
    frontendKey: value.frontendKey,
    setState: value.setState,
    setTrigger: value.setTrigger,
  }
  return <StxContext.Provider value={full}>{children}</StxContext.Provider>
}

export function useStx(): StxBridgeValue {
  const value = useContext(StxContext)
  if (!value) throw new Error("stx component rendered outside StxProvider")
  return value
}

/** Fire a trigger only if Python registered an event listener for it. */
export function useTrigger() {
  const bridge = useStx()
  return useCallback(
    (name: string, value: unknown) => {
      if (bridge.events.includes(name)) bridge.setTrigger(name, value)
    },
    [bridge],
  )
}

function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== typeof b) return false
  if (a && b && typeof a === "object") {
    try {
      return JSON.stringify(a) === JSON.stringify(b)
    } catch {
      return false
    }
  }
  return false
}

/**
 * Persistent component state backed by Streamlit Components V2 state values.
 * Local updates are instant; Python is only notified when the value changes.
 * Changes pushed from Python (session state reset) are reflected back.
 */
export function useStxState<T>(name: string, fallback: T) {
  const bridge = useStx()
  const serverValue = (
    bridge.initialState && name in bridge.initialState ? bridge.initialState[name] : fallback
  ) as T
  const [value, setLocal] = useState<T>(serverValue)
  const lastSentRef = useRef<T>(serverValue)
  const latestServerRef = useRef<T>(serverValue)
  latestServerRef.current = serverValue

  useEffect(() => {
    if (!sameValue(serverValue, lastSentRef.current)) {
      lastSentRef.current = serverValue
      setLocal(serverValue)
    }
  }, [serverValue])

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      setLocal((previous) => {
        const resolved =
          typeof next === "function" ? (next as (prev: T) => T)(previous) : next
        if (!sameValue(resolved, lastSentRef.current)) {
          lastSentRef.current = resolved
          bridge.setState(name, resolved)
        }
        return resolved
      })
    },
    [bridge, name],
  )

  return [value, setValue] as const
}

/** Local-only state that survives reruns through Streamlit's state store. */
export function useStxLocal<T>(name: string, fallback: T) {
  const bridge = useStx()
  const ref = useRef<T>(
    bridge.initialState && name in bridge.initialState
      ? (bridge.initialState[name] as T)
      : fallback,
  )
  const [, force] = useState(0)
  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(ref.current) : next
      ref.current = resolved
      force((n) => n + 1)
    },
    [],
  )
  return [ref.current, setValue] as const
}
