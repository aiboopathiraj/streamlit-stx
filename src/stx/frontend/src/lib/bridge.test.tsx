import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { StxProvider, useStx, useStxLocal, useStxState, useTrigger } from "@/lib/bridge"

function wrapper(overrides: Partial<Parameters<typeof StxProvider>[0]["value"]> = {}) {
  const setState = overrides.setState ?? vi.fn()
  const setTrigger = overrides.setTrigger ?? vi.fn()
  const value = {
    kind: "test",
    props: {},
    initialState: { value: "Ada" },
    events: ["go"],
    frontendKey: "k",
    setState,
    setTrigger,
    ...overrides,
  }
  return { value, setState, setTrigger }
}

function StateHarness({ suffix = "!" }: { suffix?: string }) {
  const [value, setValue] = useStxState<string>("value", "fallback")
  return (
    <div>
      <span data-testid="value">{value}</span>
      <button type="button" onClick={() => setValue(value)}>
        same
      </button>
      <button type="button" onClick={() => setValue((previous) => previous + suffix)}>
        append
      </button>
      <button type="button" onClick={() => setValue("fixed")}>
        fixed
      </button>
    </div>
  )
}

function LocalHarness() {
  const [count, setCount] = useStxLocal<number>("counter", 1)
  const [other, setOther] = useStxState<string>("missing", "fallback")
  return (
    <div>
      <span data-testid="count">{count}</span>
      <span data-testid="other">{other}</span>
      <button type="button" onClick={() => setCount((n) => n + 1)}>
        inc
      </button>
    </div>
  )
}

function TriggerHarness() {
  const trigger = useTrigger()
  const { props } = useStx()
  return (
    <div>
      <span data-testid="kind">{String(props.kind ?? "none")}</span>
      <button type="button" onClick={() => trigger("go", 1)}>
        go
      </button>
      <button type="button" onClick={() => trigger("missing", 2)}>
        missing
      </button>
    </div>
  )
}

describe("useStxState", () => {
  it("initializes from initialState and calls setState only on real changes", async () => {
    const { value, setState } = wrapper()
    render(
      <StxProvider value={value}>
        <StateHarness />
      </StxProvider>,
    )
    expect(screen.getByTestId("value").textContent).toBe("Ada")
    await userEvent.click(screen.getByRole("button", { name: "same" }))
    expect(setState).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "append" }))
    expect(screen.getByTestId("value").textContent).toBe("Ada!")
    expect(setState).toHaveBeenCalledTimes(1)
    expect(setState).toHaveBeenCalledWith("value", "Ada!")
    await userEvent.click(screen.getByRole("button", { name: "fixed" }))
    expect(setState).toHaveBeenLastCalledWith("value", "fixed")
    expect(setState).toHaveBeenCalledTimes(2)
  })

  it("uses the fallback when initialState lacks the key", () => {
    const { value } = wrapper({ initialState: {} })
    render(
      <StxProvider value={value}>
        <LocalHarness />
      </StxProvider>,
    )
    expect(screen.getByTestId("other").textContent).toBe("fallback")
  })

  it("adopts server-pushed changes, but ignores echoes of what was just sent", async () => {
    const { value, setState } = wrapper()
    const view = render(
      <StxProvider value={value}>
        <StateHarness />
      </StxProvider>,
    )
    await userEvent.click(screen.getByRole("button", { name: "append" }))
    expect(screen.getByTestId("value").textContent).toBe("Ada!")
    expect(setState).toHaveBeenCalledWith("value", "Ada!")

    // Server echoes the value we just sent: no visual change, no extra call.
    view.rerender(
      <StxProvider value={{ ...value, initialState: { value: "Ada!", other: 1 } }}>
        <StateHarness />
      </StxProvider>,
    )
    expect(screen.getByTestId("value").textContent).toBe("Ada!")
    expect(setState).toHaveBeenCalledTimes(1)

    // Server pushes a genuinely new value (e.g. session state reset).
    view.rerender(
      <StxProvider value={{ ...value, initialState: { value: "Grace" } }}>
        <StateHarness />
      </StxProvider>,
    )
    expect(screen.getByTestId("value").textContent).toBe("Grace")
    expect(setState).toHaveBeenCalledTimes(1)

    // And local edits continue from the new server value.
    await userEvent.click(screen.getByRole("button", { name: "append" }))
    expect(setState).toHaveBeenLastCalledWith("value", "Grace!")
  })

  it("compares object values structurally", async () => {
    const setState = vi.fn()
    function ObjectHarness() {
      const [value, setValue] = useStxState<{ a: number; b?: number }>("value", { a: 1 })
      return (
        <div>
          <span data-testid="obj">{JSON.stringify(value)}</span>
          <button type="button" onClick={() => setValue({ a: 1 })}>
            equal
          </button>
          <button type="button" onClick={() => setValue({ a: 1, b: 2 })}>
            different
          </button>
        </div>
      )
    }
    const { value } = wrapper({ initialState: { value: { a: 1 } }, setState })
    render(
      <StxProvider value={value}>
        <ObjectHarness />
      </StxProvider>,
    )
    await userEvent.click(screen.getByRole("button", { name: "equal" }))
    expect(setState).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "different" }))
    expect(setState).toHaveBeenCalledWith("value", { a: 1, b: 2 })
    expect(screen.getByTestId("obj").textContent).toBe('{"a":1,"b":2}')
  })

  it("does not crash on circular values when comparing", () => {
    const setState = vi.fn()
    const circular: Record<string, unknown> = { a: 1 }
    circular.self = circular
    function CircularHarness() {
      const [value, setValue] = useStxState<Record<string, unknown>>("value", { a: 0 })
      return (
        <div>
          <span data-testid="c">{Object.keys(value).length}</span>
          <button type="button" onClick={() => setValue(circular)}>
            set
          </button>
        </div>
      )
    }
    const { value } = wrapper({
      initialState: { value: { a: 0 } },
      setState,
    })
    render(
      <StxProvider value={value}>
        <CircularHarness />
      </StxProvider>,
    )
    return userEvent.click(screen.getByRole("button", { name: "set" })).then(() => {
      expect(setState).toHaveBeenCalledTimes(1)
    })
  })
})

describe("useStxLocal and useStx", () => {
  it("keeps local state across rerenders without notifying Python", async () => {
    const { value, setState } = wrapper({ initialState: { counter: 5, missing: "server" } })
    const view = render(
      <StxProvider value={value}>
        <LocalHarness />
      </StxProvider>,
    )
    expect(screen.getByTestId("count").textContent).toBe("5")
    expect(screen.getByTestId("other").textContent).toBe("server")
    await userEvent.click(screen.getByRole("button", { name: "inc" }))
    expect(screen.getByTestId("count").textContent).toBe("6")
    expect(setState).not.toHaveBeenCalled()

    // A rerun with a different initial value does not reset the local ref.
    view.rerender(
      <StxProvider value={{ ...value, initialState: { counter: 100, missing: "server2" } }}>
        <LocalHarness />
      </StxProvider>,
    )
    expect(screen.getByTestId("count").textContent).toBe("6")
    expect(screen.getByTestId("other").textContent).toBe("server2")
  })

  it("useTrigger only fires events Python registered", async () => {
    const { value, setTrigger } = wrapper({ events: ["go"] })
    render(
      <StxProvider value={value}>
        <TriggerHarness />
      </StxProvider>,
    )
    await userEvent.click(screen.getByRole("button", { name: "go" }))
    expect(setTrigger).toHaveBeenCalledTimes(1)
    expect(setTrigger).toHaveBeenCalledWith("go", 1)
    await userEvent.click(screen.getByRole("button", { name: "missing" }))
    expect(setTrigger).toHaveBeenCalledTimes(1)
  })

  it("useTrigger fires nothing when Python registered no events", async () => {
    const { value, setTrigger } = wrapper({ events: [] })
    render(
      <StxProvider value={value}>
        <TriggerHarness />
      </StxProvider>,
    )
    await userEvent.click(screen.getByRole("button", { name: "go" }))
    expect(setTrigger).not.toHaveBeenCalled()
  })

  it("throws a clear error outside StxProvider", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined)
    function Outside() {
      const { kind } = useStx()
      return <span>{kind}</span>
    }
    expect(() => render(<Outside />)).toThrow("stx component rendered outside StxProvider")
    errorSpy.mockRestore()
  })
})
