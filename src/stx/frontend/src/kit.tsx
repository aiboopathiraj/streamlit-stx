import type {
  FrontendRenderer,
  FrontendRendererArgs,
} from "@streamlit/component-v2-lib"
import { createRoot, type Root } from "react-dom/client"
import { KitApp, type KitData } from "@/app"
import "@/styles.css"

type Instance = { root: Root; mount: HTMLElement }

const instances = new WeakMap<HTMLElement | ShadowRoot, Instance>()

function createMount(parentElement: HTMLElement | ShadowRoot, frontendKey: string): Instance {
  const mount = document.createElement("div")
  mount.setAttribute("data-stx-mount", "")
  parentElement.appendChild(mount)
  const prefix = `stx-${String(frontendKey || "component").replace(/[^a-zA-Z0-9_-]/g, "-")}-`
  return { root: createRoot(mount, { identifierPrefix: prefix }), mount }
}

const renderer: FrontendRenderer = (args: FrontendRendererArgs) => {
  const { parentElement } = args

  let instance = instances.get(parentElement)
  if (!instance) {
    instance = createMount(parentElement, args.key)
    instances.set(parentElement, instance)
  }

  const payload = ((args.data ?? {}) as KitData) || { kind: "" }
  // Defensive defaults for partial payloads.
  const normalized: KitData = {
    kind: typeof payload.kind === "string" ? payload.kind : "",
    key: typeof payload.key === "string" ? payload.key : undefined,
    props: payload.props && typeof payload.props === "object" ? payload.props : {},
    state: payload.state && typeof payload.state === "object" ? payload.state : {},
    events: Array.isArray(payload.events) ? payload.events : [],
    theme: payload.theme && typeof payload.theme === "object" ? payload.theme : {},
  }

  instance.root.render(
    <KitApp
      payload={normalized}
      frontendKey={String(args.key || "")}
      setStateValue={(name, value) => args.setStateValue(name, value)}
      setTriggerValue={(name, value) => args.setTriggerValue(name, value)}
    />,
  )

  return () => {
    // Streamlit re-runs this effect whenever the data payload changes, which
    // React handles by calling the previous cleanup and then rendering again.
    // Defer teardown to a macrotask and only unmount if the mount is really
    // gone, so local UI state (open dialogs, drafts, theme) survives reruns.
    const mounted = instances.get(parentElement)
    if (!mounted) return
    window.setTimeout(() => {
      if (mounted.mount.isConnected) return
      if (instances.get(parentElement) === mounted) instances.delete(parentElement)
      mounted.root.unmount()
      mounted.mount.remove()
    }, 0)
  }
}

export default renderer
