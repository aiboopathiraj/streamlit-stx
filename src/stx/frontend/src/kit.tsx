import type {
  FrontendRenderer,
  FrontendRendererArgs,
} from "@streamlit/component-v2-lib"
import { createRoot, type Root } from "react-dom/client"
import { KitApp, type KitData } from "@/app"
import "@/styles.css"

type Instance = {
  root: Root
  mount: HTMLElement
  latestArgs: FrontendRendererArgs | null
  cssReady: boolean
  cssPending: boolean
  cssFailed: boolean
}

const instances = new WeakMap<HTMLElement | ShadowRoot, Instance>()

function createMount(parentElement: HTMLElement | ShadowRoot, frontendKey: string): Instance {
  const mount = document.createElement("div")
  mount.setAttribute("data-stx-mount", "")
  parentElement.appendChild(mount)
  const prefix = `stx-${String(frontendKey || "component").replace(/[^a-zA-Z0-9_-]/g, "-")}-`
  return {
    root: createRoot(mount, { identifierPrefix: prefix }),
    mount,
    latestArgs: null,
    cssReady: false,
    cssPending: false,
    cssFailed: false,
  }
}

function bootElement(parent: HTMLElement | ShadowRoot): HTMLElement | null {
  return parent.querySelector<HTMLElement>("[data-stx-boot]")
}

function removeBoot(parent: HTMLElement | ShadowRoot): void {
  bootElement(parent)?.remove()
}

function markBootFailed(parent: HTMLElement | ShadowRoot, message: string): void {
  const boot = bootElement(parent)
  if (!boot) return
  boot.setAttribute("data-stx-boot-error", "true")
  boot.removeAttribute("role")
  boot.setAttribute("role", "alert")
  const label = boot.querySelector<HTMLElement>("[data-stx-boot-label]")
  if (label) label.textContent = message
  const spinner = boot.querySelector<HTMLElement>("[data-stx-boot-spinner]")
  spinner?.remove()
  console.error(`streamlit-stx: ${message}`)
}

function stylesheetLinks(parent: HTMLElement | ShadowRoot): HTMLLinkElement[] {
  return Array.from(parent.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
}

function stylesheetLoaded(link: HTMLLinkElement): boolean {
  try {
    return link.sheet !== null && link.sheet !== undefined
  } catch {
    return false
  }
}

function waitForStylesheets(parent: HTMLElement | ShadowRoot): Promise<boolean> {
  const links = stylesheetLinks(parent)
  if (links.length === 0) return Promise.resolve(true)
  return Promise.all(
    links.map(
      (link) =>
        new Promise<boolean>((resolve) => {
          if (stylesheetLoaded(link)) {
            resolve(true)
            return
          }
          let settled = false
          const done = (ok: boolean) => {
            if (settled) return
            settled = true
            resolve(ok)
          }
          link.addEventListener("load", () => done(true), { once: true })
          link.addEventListener("error", () => done(false), { once: true })
          // A cached stylesheet can finish between the check above and listener setup.
          queueMicrotask(() => {
            if (stylesheetLoaded(link)) done(true)
          })
        }),
    ),
  ).then((results) => results.every(Boolean))
}

function normalizePayload(raw: unknown): KitData {
  const payload = (raw ?? {}) as KitData
  // Defensive defaults for partial payloads.
  return {
    kind: typeof payload.kind === "string" ? payload.kind : "",
    key: typeof payload.key === "string" ? payload.key : undefined,
    props: payload.props && typeof payload.props === "object" ? payload.props : {},
    state: payload.state && typeof payload.state === "object" ? payload.state : {},
    events: Array.isArray(payload.events) ? payload.events : [],
    theme: payload.theme && typeof payload.theme === "object" ? payload.theme : {},
  }
}

function renderInstance(
  parentElement: HTMLElement | ShadowRoot,
  instance: Instance,
  args: FrontendRendererArgs,
): void {
  instance.root.render(
    <KitApp
      payload={normalizePayload(args.data)}
      frontendKey={String(args.key || "")}
      setStateValue={(name, value) => args.setStateValue(name, value)}
      setTriggerValue={(name, value) => args.setTriggerValue(name, value)}
      onReady={() => removeBoot(parentElement)}
    />,
  )
}

const renderer: FrontendRenderer = (args: FrontendRendererArgs) => {
  const { parentElement } = args

  let instance = instances.get(parentElement)
  if (!instance) {
    instance = createMount(parentElement, args.key)
    instances.set(parentElement, instance)
  }
  instance.latestArgs = args

  if (instance.cssFailed) {
    // Keep the critical-CSS error state visible instead of mounting unstyled HTML.
  } else if (instance.cssReady) {
    renderInstance(parentElement, instance, args)
  } else if (!instance.cssPending) {
    instance.cssPending = true
    const current = instance
    void waitForStylesheets(parentElement).then((ok) => {
      if (instances.get(parentElement) !== current) return
      current.cssPending = false
      if (!ok) {
        current.cssFailed = true
        markBootFailed(parentElement, "streamlit-stx styles failed to load.")
        return
      }
      current.cssReady = true
      if (current.latestArgs) {
        renderInstance(parentElement, current, current.latestArgs)
      }
    })
  }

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
