import { Component, useEffect, useState, type ComponentType, type ErrorInfo, type ReactNode } from "react"
import { PortalContext } from "@/lib/portal"
import { installHostStyleFixes } from "@/lib/host"
import { StxProvider } from "@/lib/bridge"
import { ThemeProvider, useTheme } from "@/lib/theme"
import { AccordionKit, StepperKit, TabsKit } from "@/components/disclosure"
import {
  BadgeKit,
  AlertKit,
  AvatarKit,
  BentoCardKit,
  BentoGridKit,
  CardKit,
  EmptyStateKit,
  KbdKit,
  MetricCardKit,
  ProgressKit,
  SeparatorKit,
  SkeletonKit,
} from "@/components/display"
import { CommandPaletteKit } from "@/components/command"
import {
  FilterBarKit,
  RerunBadgeKit,
  ThemePickerKit,
  ThemeToggleKit,
  ToasterKit,
} from "@/components/composite"
import { DataGridKit, JsonViewerKit } from "@/components/data"
import { PromptChipsKit, ThinkingBlockKit } from "@/components/ai"
import { BouncingImageKit, CookieManagerKit } from "@/components/extras"
import {
  CheckboxGroupKit,
  CheckboxKit,
  ComboboxKit,
  DatePickerKit,
  InputKit,
  LinkButtonKit,
  NumberInputKit,
  RadioGroupKit,
  SelectKit,
  SliderKit,
  SwitchKit,
  TextareaKit,
  ToggleGroupKit,
} from "@/components/controls"
import {
  DialogKit,
  DropdownMenuKit,
  PopoverKit,
  SheetKit,
  TooltipKit,
  TooltipProvider,
} from "@/components/overlays"
import { ButtonKit } from "@/components/controls"

function UnknownKind({ kind }: { kind: string }) {
  return (
    <div
      role="alert"
      className="rounded-[var(--radius)] border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
    >
      Unknown streamlit-stx component kind: <code className="font-mono">{kind}</code>
    </div>
  )
}

class KitErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Surface render failures in the browser console for debugging.
    console.error("streamlit-stx component error", error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          data-stx-error
          className="rounded-[var(--radius)] border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <div className="font-semibold">This component failed to render.</div>
          <div className="mt-1 font-mono text-xs opacity-80">{this.state.error.message}</div>
        </div>
      )
    }
    return this.props.children
  }
}

const KIT_REGISTRY: Record<string, ComponentType> = {
  button: ButtonKit,
  link_button: LinkButtonKit,
  input: InputKit,
  textarea: TextareaKit,
  number_input: NumberInputKit,
  checkbox: CheckboxKit,
  switch: SwitchKit,
  checkbox_group: CheckboxGroupKit,
  radio_group: RadioGroupKit,
  select: SelectKit,
  combobox: ComboboxKit,
  slider: SliderKit,
  toggle_group: ToggleGroupKit,
  date_picker: DatePickerKit,
  tabs: TabsKit,
  stepper: StepperKit,
  bouncing_image: BouncingImageKit,
  cookie_manager: CookieManagerKit,
  accordion: AccordionKit,
  dialog: DialogKit,
  alert_dialog: DialogKit,
  sheet: SheetKit,
  popover: PopoverKit,
  tooltip: TooltipKit,
  dropdown_menu: DropdownMenuKit,
  command_palette: CommandPaletteKit,
  card: CardKit,
  metric_card: MetricCardKit,
  badge: BadgeKit,
  alert: AlertKit,
  avatar: AvatarKit,
  separator: SeparatorKit,
  skeleton: SkeletonKit,
  progress: ProgressKit,
  kbd: KbdKit,
  empty_state: EmptyStateKit,
  bento_grid: BentoGridKit,
  bento_card: BentoCardKit,
  data_grid: DataGridKit,
  json_viewer: JsonViewerKit,
  prompt_chips: PromptChipsKit,
  thinking_block: ThinkingBlockKit,
  theme_picker: ThemePickerKit,
  theme_toggle: ThemeToggleKit,
  toaster: ToasterKit,
  rerun_badge: RerunBadgeKit,
  filter_bar: FilterBarKit,
}

export type KitThemeConfig = {
  defaultTheme?: string
  persist?: boolean
  storageKey?: string
}

export type KitData = {
  kind: string
  key?: string
  props?: Record<string, unknown>
  state?: Record<string, unknown>
  events?: string[]
  theme?: KitThemeConfig
}

function KitShell({
  payload,
  frontendKey,
  setStateValue,
  setTriggerValue,
  onReady,
}: {
  payload: KitData
  frontendKey: string
  setStateValue: (name: string, value: unknown) => void
  setTriggerValue: (name: string, value: unknown) => void
  onReady?: () => void
}) {
  const { theme } = useTheme()
  const [portal, setPortal] = useState<HTMLElement | null>(null)
  useEffect(() => {
    installHostStyleFixes()
    onReady?.()
    // Only notify once for the initial mount of this kit instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const kind = String(payload.kind || "")
  const Kit = KIT_REGISTRY[kind]
  return (
    <div
      className="stx-root"
      data-stx-root
      data-stx-kind={kind}
      data-stx-key={payload.key || frontendKey}
      data-stx-theme={theme}
    >
      <PortalContext.Provider value={portal}>
        <TooltipProvider>
          <StxProvider
            value={{
              kind,
              props: payload.props ?? {},
              initialState: payload.state ?? {},
              events: payload.events ?? [],
              frontendKey,
              setState: (name, value) => setStateValue(name, value),
              setTrigger: (name, value) => setTriggerValue(name, value),
            }}
          >
            <KitErrorBoundary>
              {Kit ? <Kit /> : <UnknownKind kind={kind} />}
            </KitErrorBoundary>
          </StxProvider>
        </TooltipProvider>
        <div ref={setPortal} className="stx-portal" data-stx-portal />
      </PortalContext.Provider>
    </div>
  )
}

export function KitApp(props: {
  payload: KitData
  frontendKey: string
  setStateValue: (name: string, value: unknown) => void
  setTriggerValue: (name: string, value: unknown) => void
  onReady?: () => void
}) {
  return (
    <ThemeProvider config={props.payload.theme}>
      <KitShell
        payload={props.payload}
        frontendKey={props.frontendKey}
        setStateValue={props.setStateValue}
        setTriggerValue={props.setTriggerValue}
        onReady={props.onReady}
      />
    </ThemeProvider>
  )
}
