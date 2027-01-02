# Components reference

`import stx` exposes **46 public UI functions**: 44 component functions from
`stx.components` plus `rerun_badge` / `toast` from `stx.runtime`. The
`stx.components` module has 45 exports including the `data_grid_page` helper.
Every component renders through one prebuilt client bundle
(`streamlit-stx.kit`) containing **47 frontend kinds**: the 44 component kinds
plus `rerun_badge`, the internal `toaster` used by `stx.toast`, and the hidden
`cookie_manager` bridge used by `stx.CookieManager`. There is no per-component
iframe — one root is created per component call. `import stx` also exposes the
five `extra-streamlit-components` compatibility exports (see
[Compatibility exports](#compatibility-exports)).

> These components render inside Streamlit through Components V2. They are not
> a standalone React component package for Next.js/SPA use. For the incremental
> path to a TypeScript SPA (generated OpenAPI client, extracted/adapted React
> internals, shared theme tokens), see the
> [maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).

- [Conventions](#conventions)
- [Rerun model](#rerun-model)
- [Controls (16)](#controls-16)
- [Disclosure and overlays (10)](#disclosure-and-overlays-10)
- [Display and layout (16)](#display-and-layout-16)
- [Data and AI composites (4)](#data-and-ai-composites-4)
- [Runtime helpers](#runtime-helpers)
- [Icons](#icons)
- [Validation and errors](#validation-and-errors)

## Conventions

**Signatures** below list the Python parameters. Common trailing keyword
arguments on most components are:

| Argument | Default | Meaning |
| --- | --- | --- |
| `key` | `None` | Explicit identity for the component. A private mount key `_stx_<kind>_<key>` is used internally; duplicate keys in one run raise Streamlit's normal duplicate-element error. |
| `width` | `"stretch"` | CSS width for the component root, e.g. `"content"`, `"320px"`, `"50%"`. |
| `height` | `"content"` | CSS height; use a fixed height for scrollable DataGrids if needed. |

**Border (1.5.1; fixed in 1.5.2 for shadow-DOM hosts).** Card-like components (`card`, `metric_card`, `bento_grid`,
`bento_card`, `alert`, `empty_state`, `data_grid`, `json_viewer`, `accordion`,
`thinking_block`, `filter_bar`) accept `border: bool = True`. The default keeps
the themed card chrome; `border=False` removes the outer border and shadow
(and makes `metric_card` transparent, matching a borderless `st.metric`)
without hard-coding colors, so it works with all 66 themes and System mode.
`bento_grid` items can also override the grid-level default with individual
`"border": False` / `True` keys.

**Options.** Wherever `options` is accepted, each item can be:

```python
"apple"                          # label and value are "apple"
("Apple", "apple")               # (label, value)
{"label": "Apple", "value": "apple", "disabled": False, "description": "...", "icon": "star"}
```

Values are always normalised to strings. `select`/`combobox` default to the
first option when `value=None`; pass `value=""` to start empty.

**Callbacks.** `on_change`, `on_click`, `on_select`, `on_confirm`, `on_cancel`,
`on_action`, `on_page_change`, `on_row_click`, `on_selection_change` accept a
zero-argument callable or a one-argument callable. `stx` inspects the callable
and passes the new value / event payload when the callable accepts a positional
parameter.

**Auto keys.** Without `key=`, the mount key is a hash of the call site
(file:line:function), component kind, and the state/trigger signature. Props
are **not** part of the hash, so two same-kind calls on the same line (for
example inside a loop) collide just like duplicate explicit keys. Pass a unique
`key=` inside loops. Auto keys are stable across reruns of the same file.

**Raw state.** Stateful components keep their value in
`st.session_state["_stx_<kind>_<key>"]` as a flat dict, e.g.
`st.session_state["_stx_input_name"] == {"value": "Ada"}`. Prefer the return
value of the wrapper; read raw state only for debugging (`stx.debug()` shows
it).

**Layout.** Each component is a normal Streamlit element: use `st.columns`,
`st.tabs`, `st.expander`, `st.container` etc. to arrange them. `stx.tabs` and
`stx.stepper` are navigation **bars** only; render the panel below them
yourself.

**Loading screen.** Each mount ships inline HTML + critical CSS for a styled
boot loader (`role="status"`, spinner, "Loading…") in its component HTML. The
kit waits for the shadow-root stylesheet to load before rendering React, so
unstyled component HTML never flashes; a failed stylesheet shows a styled
inline error (`role="alert"`) instead. See
[`architecture.md`](architecture.md#loading-screen-and-anti-fouc).

## Rerun model

Streamlit reruns the script when a component **commits** a state value or
fires a **trigger** event. What the real-browser suite verifies:

| Interaction | Reruns |
| --- | --- |
| `theme_picker` / `theme_toggle` pick, System/OS-appearance changes (without `on_change`) | 0 — client-side only (includes native chrome sync) |
| `theme_picker` / `theme_toggle` pick **with** `on_change` | 1 (callback receives the new preference: theme name or `"system"`) |
| Open/close `dialog`, `alert_dialog`, `sheet`, `popover`, `dropdown_menu`, `command_palette` | 0 |
| Confirm / cancel in `dialog` / `alert_dialog`; select in `dropdown_menu` / `command_palette` | 1 |
| Type in `input` / `textarea` (default) | 0; 1 on blur or Enter (Ctrl/Cmd+Enter for textarea) |
| Type in `input` / `textarea` with `live=True` | 1 per committed change |
| Click `button` / empty-state action / prompt chip | 1 |
| `filter_bar` field edits / reset-draft | 0 |
| `filter_bar` **Apply** or Reset commit | exactly 1 for all changed fields together |
| Client `data_grid`: sort, filter, page | 0 |
| Client `data_grid`: Apply selection / row click | 1 each |
| Server `data_grid`: page change | 1 |
| Stateful controls (`checkbox`, `switch`, `select`, `combobox`, `slider`, `number_input`, `date_picker`, `tabs`, `stepper`, `accordion`, `toggle_group`, groups) | 1 per committed change |

"0 reruns" means Python does not execute. Returning values such as
`stx.button(...)` are `True`/selected only on the rerun caused by that action;
on every other run they return their normal idle value.

## Controls (16)

### `button`

```python
stx.button(label, *, on_click=None, variant="default", size="default",
           icon=None, icon_right=None, disabled=False, loading=False,
           full_width=False, daisy=False, tooltip=None, confirm=None,
           key=None, width="stretch", height="content") -> bool
```

Primary action button. Returns `True` on the run triggered by a click, `False`
otherwise. `variant`: `default`, `secondary`, `destructive`, `outline`,
`ghost`, `link`, `success`. `size`: `sm`, `default`, `lg`, `icon`, `icon-sm`.
`confirm="Are you sure?"` gates the click behind the browser's
`window.confirm` dialog client-side. `daisy=True` adds DaisyUI `btn-*` classes.
`tooltip` sets the native `title` attribute. `loading=True` disables the button
and shows a spinner.

```python
if stx.button("Save", icon="save", on_click=save):   # or inspect the return
    stx.toast("Saved", variant="success", key="saved_toast")
```

### `link_button`

```python
stx.link_button(label, href="#", *, variant="default", size="default",
                icon=None, icon_right=None, external=True, target=None,
                full_width=False, daisy=False, key=None,
                width="stretch", height="content") -> str
```

Anchor styled like a button. Opens `href` directly in the browser — never
reruns. `external=True` sets `target="_blank"` and
`rel="noopener noreferrer"`. Returns `href`.

### `input`

```python
stx.input(label, value="", *, on_change=None, type="text", placeholder=None,
          icon=None, prefix=None, suffix=None, helper=None, error=None,
          disabled=False, required=False, readonly=False, clearable=False,
          autocomplete=None, live=False, key=None, width="stretch",
          height="content") -> str
```

Text input (also `type="password"`, `"email"`, `"url"`, `"search"`, etc.).
Typing is local; it commits on blur or Enter, then reruns once (or on every
committed keystroke with `live=True`). **V2 state key is `value`.** Returns
the current string.

### `textarea`

```python
stx.textarea(label, value="", *, on_change=None, rows=3, max_length=None,
             placeholder=None, helper=None, error=None, disabled=False,
             required=False, readonly=False, live=False, key=None,
             width="stretch", height="content") -> str
```

Multi-line input. Commits on blur or Ctrl/Cmd+Enter unless `live=True`.

### `number_input`

```python
stx.number_input(label, value=None, *, on_change=None, min_value=None,
                 max_value=None, step=1, placeholder=None, helper=None,
                 error=None, disabled=False, required=False, key=None,
                 width="stretch", height="content") -> float | int | None
```

Numeric input with −/+ stepper buttons. Returns `None` when cleared (unless
`required=True`). Non-numeric text is not committed.

### `checkbox`

```python
stx.checkbox(label, value=False, *, on_change=None, description=None,
             disabled=False, error=None, key=None, width="stretch",
             height="content") -> bool
```

Checkbox with optional description. Returns the checked state. State key:
`checked`.

### `switch`

```python
stx.switch(label, value=False, *, on_change=None, description=None,
           disabled=False, key=None, width="stretch", height="content") -> bool
```

Toggle switch (Radix Switch). Returns the on/off state. State key: `checked`.

### `checkbox_group`

```python
stx.checkbox_group(label, options, value=None, *, on_change=None,
                   orientation="vertical", disabled=False, error=None,
                   key=None, width="stretch", height="content") -> list[str]
```

Group of checkboxes. Returns the list of checked values (strings). Treat the
list as an unordered set of selected values.

### `radio_group`

```python
stx.radio_group(label, options, value="", *, on_change=None,
                orientation="vertical", disabled=False, error=None,
                key=None, width="stretch", height="content") -> str
```

Radio group. Returns the selected value as a string.

### `select`

```python
stx.select(label, options, value=None, *, on_change=None, placeholder=None,
           helper=None, error=None, required=False, disabled=False, key=None,
           width="stretch", height="content") -> str
```

Accessible dropdown (Radix Select). First option is selected when
`value=None`; pass `value=""` to show `placeholder`. Returns the selected
value. Selection commits immediately (one rerun).

### `combobox`

```python
stx.combobox(label, options, value=None, *, on_change=None, placeholder=None,
             search_placeholder=None, empty_text=None, helper=None, error=None,
             disabled=False, key=None, width="stretch", height="content") -> str
```

Searchable dropdown: type to filter, arrow keys + Enter to choose. First
option is selected when `value=None`; pass `value=""` to start empty. Returns
the selected value; commit reruns once.

### `slider`

```python
stx.slider(label, min=0, max=100, value=None, *, step=1, on_change=None,
           unit=None, helper=None, error=None, disabled=False, show_value=True,
           key=None, width="stretch", height="content") -> float | int | list[float | int]
```

Single slider, or range slider when `value` is a two-item sequence. When
`value` is `None` the single slider starts at `min`; pass an explicit
two-item list for a range (e.g. `value=[20, 80]`). Returns the number (or list
of two numbers). Commits on release.

### `toggle_group`

```python
stx.toggle_group(label, options, value=None, *, multiple=False, on_change=None,
                 helper=None, error=None, disabled=False, key=None,
                 width="stretch", height="content") -> str | list[str]
```

Segmented control. Single selection returns a string; `multiple=True` expects a
sequence `value` and returns a list.

### `date_picker`

```python
stx.date_picker(label, value=None, *, on_change=None, min_value=None,
                max_value=None, placeholder=None, clearable=True, helper=None,
                error=None, disabled=False, key=None, width="stretch",
                height="content") -> str
```

Calendar picker. Accepts `datetime.date`, `datetime.datetime`, ISO
`"YYYY-MM-DD"` strings or `None`; returns an ISO date string (`""` when
cleared). Invalid values raise `ValueError`/`TypeError` in Python.

### `theme_picker`

```python
stx.theme_picker(*, compact=False, on_change=None, key=None,
                 width="content", height="content") -> str | None
```

Searchable picker for all 66 themes with DaisyUI / Curated / All filters.
When the search box is empty and All is selected, an **Appearance** section
adds a System row that follows the OS light/dark preference live for both
`stx` components and native Streamlit chrome (67 option buttons when visible;
the count and search placeholder still describe the 66 themes). Switching is
client-side and instant: **0 reruns** when `on_change` is omitted. With
`on_change`, picking a theme (or System) fires the callback and reruns once;
the wrapper returns the picked preference (`"system"` or a theme name) on
that run (`None` otherwise). `compact=True` hides the theme label on small
screens.

### `theme_toggle`

```python
stx.theme_toggle(*, label=None, storage_key=None, on_change=None, key=None,
                 width="content", height="content") -> str | None
```

Light/dark toggle. Remembers the last light and last dark non-default theme
picked (`<storage_key>:last-light` / `:last-dark` in `localStorage`). In
System mode it switches to the explicit opposite of the currently resolved OS
mode without writing those markers. 0 reruns unless `on_change` is passed.
See [theming.md](theming.md).

## Disclosure and overlays (10)

### `tabs`

```python
stx.tabs(items, *, value=None, on_change=None, variant="line", label=None,
         key=None, width="stretch", height="content") -> str
```

Accessible tab **bar** only (ARIA tablist, arrow-key navigation). `items`:
strings or `{"label": ..., "value": ...}`. `variant`: `"line"` (default),
`"pills"`, or `"vertical"`. `label` sets the tablist's accessible name
(`"Tabs"` by default). Returns the selected tab value. Selecting a tab commits
the value and reruns once — render the panel from the returned value:

```python
tab = stx.tabs(["Overview", "Orders"], key="view_tabs")
if tab == "Overview":
    ...
else:
    ...
```

### `stepper`

```python
stx.stepper(items, *, value=None, on_change=None, clickable=True,
            linear=False, orientation="horizontal", label=None, key=None,
            width="stretch", height="content") -> str
```

Accessible wizard/progress steps (added in 1.3.0). `items` accepts strings,
numbers, `(label, value)` tuples, or dicts with `label`, `value`, optional
`description`, `icon` and `disabled`. Completed steps show a check mark, the
active step carries `aria-current="step"`, and upcoming steps are muted.
Clicking an enabled, non-active step commits the value and reruns once;
`clickable=False` makes the stepper display-only. `linear=True` restricts
clicks to the next step and already-reached earlier steps (used by
`stx.stepper_bar(..., lock_sequence=True)`). `orientation` is
`"horizontal"` or `"vertical"`. `label` sets the `nav` accessible name
(`"Progress"` by default). Returns the active step value (or `""` for an empty
list); render step content from the returned value. See
[`migrating-extra-streamlit-components.md`](migrating-extra-streamlit-components.md)
for a wizard example.

### `accordion`

```python
stx.accordion(items, *, value=None, multiple=False, on_change=None,
              collapsible=True, variant="default", disabled=False, border=True,
              key=None, width="stretch", height="content") -> str | list[str]
```

Collapsible sections. Items: strings, or
`{"title", "content", "value", "icon"}`. `variant`: `"default"` or
`"separated"`. With `multiple=True`, `value` can be a sequence and the return
is a list. Toggling commits state (one rerun) and
fires `on_change` with the open value(s).

### `dialog`

```python
stx.dialog(trigger_label="Open", *, title=None, description=None, body=None,
           items=None, confirm_label="Continue", cancel_label="Cancel",
           show_cancel=True, size="md", trigger_variant="default",
           trigger_size="default", trigger_icon=None, confirm_variant="default",
           disabled=False, on_confirm=None, on_cancel=None, key=None,
           width="stretch", height="content") -> str | None
```

Modal dialog (Radix Dialog). Opening/closing/Escape/overlay click are local
(no reruns). Confirm and Cancel fire the `confirm` / `cancel` triggers, rerun
once, and call `on_confirm` / `on_cancel`; the wrapper returns `"confirm"` or
`"cancel"` on that run and `None` otherwise. `items` renders a small
label/value table inside the body. `size`: `sm`, `md`, `lg`, `xl`.

### `alert_dialog`

```python
stx.alert_dialog(trigger_label="Open", *, title=None, description=None,
                 body=None, items=None, confirm_label="Continue",
                 cancel_label="Cancel", show_cancel=True, destructive=False,
                 size="md", trigger_variant="outline", trigger_size="default",
                 trigger_icon=None, disabled=False, on_confirm=None,
                 on_cancel=None, key=None, width="stretch", height="content") -> str | None
```

Confirmation variant with Radix AlertDialog semantics (no outside-click or
Escape dismiss — an explicit Confirm/Cancel choice is required;
`destructive=True` styles the confirm button as destructive). Returns
`"confirm"` / `"cancel"` / `None`. See `examples/settings.py`.

### `sheet`

```python
stx.sheet(trigger_label="Open panel", *, title=None, description=None,
          body=None, items=None, side="right", panel_width="26rem",
          trigger_variant="default", trigger_size="default",
          trigger_icon=None, disabled=False, key=None,
          width="stretch", height="content") -> None
```

Slide-over panel from `side`: `right`, `left`, `top`, `bottom`. `items` renders
a label/value table. Opening/closing is client-side (0 reruns); it has no
confirm/cancel triggers.

### `popover`

```python
stx.popover(label="Open popover", *, title=None, content=None, body=None,
            variant="outline", size="default", icon=None, align="start",
            side="bottom", key=None, width="stretch", height="content") -> None
```

Anchored popover with static rich content (`title` + `content`/`body`).
Opening is local (0 reruns).

### `tooltip`

```python
stx.tooltip(label=None, *, content="", icon=None, side="top", delay=200,
            key=None, width="content", height="content") -> None
```

Hover/focus tooltip (Radix Tooltip). Pass `label` for text, or `icon` alone
for an icon-only help button (with accessible label from `content`).
`delay` is in milliseconds; `side`: `top`, `right`, `bottom`, `left`.

### `dropdown_menu`

```python
stx.dropdown_menu(label, items, *, on_select=None, variant="outline",
                  size="default", icon=None, align="start", disabled=False,
                  key=None, width="stretch", height="content") -> str | None
```

Action menu. Items: strings, `"-"`/`"separator"` or `{"separator": True}`, or
dicts `{"label","value","icon","shortcut","destructive","disabled","checked"}`.
Opening and keyboard navigation are local; choosing an item fires `select`,
reruns once, calls `on_select(value)` and returns the value on that run.

### `command_palette`

```python
stx.command_palette(groups=None, *, trigger_label="Search…", placeholder=None,
                    empty_text=None, shortcut_key=None, on_select=None,
                    key=None, width="stretch", height="content") -> str | None
```

Command palette with token search, keyboard navigation (arrows/Enter/Escape)
and optional global shortcut (e.g. `shortcut_key="mod+k"`). `groups`:
`[{"heading": ..., "items": [...]}]`, where items are strings or dicts with
`label`, `value`, `description`, `icon`, `keywords`, `shortcut`; a flat list of
items is also accepted. Filtering is local (0 reruns); selecting fires `select`
and reruns once. The trigger button opens it; `trigger_label` is its text.
Returns the selected item's value on that run.

## Display and layout (16)

### `card`

```python
stx.card(title=None, *, subtitle=None, body=None, items=None, footer=None,
         icon=None, badge=None, badge_variant="secondary", variant="default",
         border=True, key=None, width="stretch", height="content") -> None
```

Content card: header (`title`, `subtitle`, `icon`, `badge`), `body` text,
`items` (strings, `(label, value)` pairs or dicts) as key/value rows, optional
`footer`. `badge_variant`: `default`, `secondary`, `outline`, `success`,
`warning`, `destructive`, `info`, `muted`.

### `metric_card`

```python
stx.metric_card(label, value, *, delta=None, delta_suffix=None, description=None,
                icon=None, trend="auto", sparkline=None, unit=None, border=True,
                key=None, width="stretch", height="content") -> None
```

KPI card. `delta` shows a coloured trend pill (`trend="auto"` infers up/down
from the sign; pass `"up"`/`"down"`/`"flat"` to override),
`delta_suffix` is appended (e.g. `"%"`), `sparkline` is a short numeric
sequence drawn as an inline chart, `unit` is appended to `value`.

### `bento_grid`

```python
stx.bento_grid(items, *, columns=3, border=True, key=None, width="stretch",
               height="content") -> None
```

Responsive 1–4 column bento grid. Each item: a string (title only) or dict
with `title`, `description`, `value`, `tag`, `icon`, `accent` (`primary`,
`accent`, `success`, `warning`, `muted`), `span` (1–4 columns), and `border`
(overrides the grid-level `border` default).

```python
stx.bento_grid([
    {"title": "Enterprise renewals", "value": "18 due", "tag": "Action",
     "icon": "calendar", "accent": "primary", "span": 2},
    {"title": "Open incidents", "value": "1", "tag": "OK", "accent": "success"},
], key="overview")
```

### `bento_card`

```python
stx.bento_card(title, *, description=None, value=None, icon=None, tag=None,
               accent="primary", border=True, key=None, width="stretch",
               height="content") -> None
```

Single bento-style card when you do not need a grid. Prefer `bento_grid` for
multiple cards.

### `badge`

```python
stx.badge(label, *, variant="default", icon=None, dot=False, key=None,
          width="content", height="content") -> None
```

Small status badge. Variants: `default`, `secondary`, `outline`, `success`,
`warning`, `destructive`, `info`, `muted`. `dot=True` prepends a status dot.

### `alert`

```python
stx.alert(title=None, *, description=None, variant="info", icon=None,
          show_icon=True, border=True, key=None, width="stretch",
          height="content") -> None
```

Inline callout. `title` is positional; use `description=` for the body.
Variants: `info` (default), `success`, `warning`, `destructive`, `default`.
`show_icon=False` hides the default icon.

### `avatar`

```python
stx.avatar(name, *, src=None, size="md", status=None, subtitle=None,
           show_name=True, key=None, width="content", height="content") -> None
```

Avatar with initials fallback, optional image `src` (falls back to initials
if the image fails to load), and optional `subtitle`. `size`: `xs`, `sm`,
`md`, `lg`, `xl`. `status` adds a presence dot: `online`/`success` (green),
`busy`/`destructive` (red), `away`/`warning` (amber), anything else muted.

### `bouncing_image`

```python
stx.bouncing_image(image_source, animate=True, animation_time=1500,
                   height=200, width=600, *, alt=None, key=None) -> None
```

Animated image compatible with `extra-streamlit-components`. `image_source`
accepts an `http(s)://` URL, a `data:`/`blob:` URI, or a local image file path
(embedded as a base64 data URI by Python; non-image local files raise
`ValueError`). `animation_time` is one bounce cycle in milliseconds, `height`
and `width` are pixel dimensions, and `animate=False` renders a static image.
The CSS animation respects `prefers-reduced-motion: reduce`. `alt` is the
accessible image description. Use native `st.image` for static images; see
[`migrating-extra-streamlit-components.md`](migrating-extra-streamlit-components.md).

### `separator`

```python
stx.separator(*, label=None, orientation="horizontal", key=None,
              width="stretch", height="content") -> None
```

Horizontal divider with optional centred `label`, or a vertical divider with
`orientation="vertical"`.

### `skeleton`

```python
stx.skeleton(*, count=1, width=None, height=None, circle=False,
             key=None, layout_width="stretch") -> None
```

Pulsing loading placeholders: `count` rows, `circle=True` for avatar shapes.
`width`/`height` are CSS lengths or pixel numbers; `layout_width` is the
component wrapper width.

### `progress`

```python
stx.progress(value=0, *, max_value=100, label=None, show_value=True,
             indeterminate=False, key=None, width="stretch", height="content") -> None
```

Display-only progress bar (re-renders on rerun). `indeterminate=True` animates
without a value; `show_value=False` hides the percentage.

### `kbd`

```python
stx.kbd(keys, *, key=None, width="content", height="content") -> None
```

Keyboard shortcut hint. `keys` is one string (`"mod+k"`, `"Ctrl+K"`) or a list
(`["mod+k", "shift+?"]`); tokens such as `mod`, `shift`, `alt`, `enter`, `esc`
are rendered as keycaps.

### `empty_state`

```python
stx.empty_state(title, *, description=None, icon=None, action_label=None,
                action_icon=None, on_action=None, border=True, key=None,
                width="stretch", height="content") -> bool
```

Empty-state placeholder with an optional action button. Returns `True` on the
run triggered by clicking the action.

### `json_viewer`

```python
stx.json_viewer(data, *, title=None, expanded_depth=2, max_height=None,
                copyable=True, border=True, key=None, width="stretch",
                height="content") -> None
```

Collapsible, syntax-coloured JSON tree with a copy button. `data` must be
JSON-serialisable (`TypeError` otherwise). `expanded_depth` controls how many
levels start open; `max_height` (CSS length or px number) scrolls long payloads.

### `rerun_badge`

```python
stx.rerun_badge(label="Script runs", *, key=None) -> int
```

Renders a badge showing how many times this call has executed in the current
browser session, and returns the count. Because it increments per script run
(not per browser rerun request), use it to demonstrate zero-rerun
interactions. The counter is stored in `st.session_state["__stx_run_count__"]`.
See `examples/dashboard.py`.

### `toast`

```python
stx.toast(description, *, title=None, variant="default", duration=4.0,
          key=None) -> None
```

Toast notification rendered inside the component layer. `variant`: `default`,
`info`, `success`, `warning`, `destructive`, `error`. Auto-dismisses after
`duration` seconds (minimum 0.5) or via its close button.

Like any Streamlit element, the toast exists on the run that **mounts** it and
disappears on the next rerun unless that run mounts it again. Typical use:
mount it from a callback or from the branch that handles a click:

```python
if stx.button("Save", key="save"):
    stx.toast("Saved", title="Done", variant="success", key="save_toast")
```

The E2E suite asserts exactly this lifecycle: appears on the run that mounts
it, gone on the next rerun.

## Data and AI composites (4)

### `data_grid` and `data_grid_page`

```python
stx.data_grid(rows, columns=None, *, title=None, description=None, page_size=10,
              paginated=True, filterable=False, density="comfortable",
              selectable=False, selection_label=None, server_side=False,
              page=None, total_rows=None, filter_placeholder=None,
              empty_text=None, row_click=None, on_row_click=None,
              on_selection_change=None, on_page_change=None, border=True,
              key=None, width="stretch", height="content") -> dict[str, Any]

stx.data_grid_page(key, default=1) -> int
```

TanStack Table v8 table.

**Rows and columns.** `rows` is a sequence of dicts, a sequence of row
sequences (requires `columns`), or a pandas DataFrame. `columns` is a sequence
of strings or dicts:

```python
{"key": "amount", "label": "Amount", "sortable": True, "align": "right",
 "format": "number", "badge_variant": "info", "width": 120}
```

`format`: `auto` (default: numbers get locale formatting), `number`,
`badge` (pill-styled cell; common status words like "paid"/"failed" map to
badge tones automatically, or set `badge_variant`), `mono`/`code`, `date`,
`boolean`, `progress` (0–100 bar), or plain text. If `columns` is omitted,
keys are inferred from the row dicts in first-seen order.

**Client mode (`server_side=False`, default).** Sorting, global filtering
(`filterable=True`) and pagination (`paginated=True`, `page_size`) are done in
the browser: **0 reruns**. Selection and row click are triggers:

- `selectable=True` (or passing `on_selection_change`) shows checkboxes and an
  apply button labelled `selection_label` ("Apply selection" by default).
  Applying fires `selection_change` → 1 rerun; `on_selection_change(rows)`
  receives a list of row **dicts**, and `result["selected_rows"]` holds them on
  that run.
- `on_row_click` (or `row_click=True`) makes rows clickable: 1 rerun,
  `on_row_click({"index": <index in rows>, "row": <dict>})`, and
  `result["clicked_row"]`.
- Client selection state is kept in browser component state for the lifetime of
  the component key. The E2E suite observes that a checked selection survives
  an unrelated rerun (e.g. FilterBar Apply) — do not rely on this as durable
  storage; it is client UI state, not Python state.

**Server mode (`server_side=True`).** The grid keeps exactly one V2 state key,
`page` (1-based), and changing page reruns once. Read the page **before**
rendering so Python can fetch that slice:

```python
page = stx.data_grid_page("orders", default=1)
rows = fetch_orders(page=page, page_size=10)
total = count_orders()
stx.data_grid(
    rows, columns, key="orders", page=page, page_size=10,
    server_side=True, total_rows=total, on_page_change=load_callback,
)
```

`on_page_change` receives the new page number. In server mode the page
indicator derives from the state `page`; in client mode it derives from the
filtered row count.

**Return value.** A dict `{"page": int, "selected_rows": list | None,
"clicked_row": dict | None}` for the current run. Only the run triggered by
the relevant action contains `selected_rows` / `clicked_row`; other runs get
`None`.

```python
result = stx.data_grid(
    rows, [{"key": "order", "label": "Order", "format": "mono"},
           {"key": "amount", "label": "Amount", "format": "number", "align": "right"}],
    title="Orders", page_size=8, filterable=True, selectable=True,
    selection_label="Use selected rows",
    on_selection_change=lambda selected: st.session_state.__setitem__("selected", selected),
    key="orders",
)
```

**V2 quirk (documented limitation).** Streamlit Components V2 skips
`on_<key>_change` callbacks for a state key named `value` whose value is a
dict. `filter_bar` therefore stores its state under the key `filters`.
`data_grid` uses `page` for page state and triggers for selection/row clicks.

### `filter_bar`

```python
stx.filter_bar(fields, *, value=None, title="Filters", hint=None,
               apply_label=None, reset_label=None, show_reset=True,
               loading=False, border=True, on_change=None, key=None,
               width="stretch", height="content") -> dict[str, Any]
```

Draft-locally, apply-once filter bar. Fields are strings (a text field) or
dicts:

```python
{"name": "q", "label": "Search", "type": "text", "placeholder": "Order or customer…",
 "span": 1, "default": ""}
{"name": "region", "label": "Region", "type": "select",
 "options": [{"label": "All regions", "value": "all"}, {"label": "EU", "value": "eu"}],
 "include_all": False, "all_label": "All regions", "default": "all"}
{"name": "plans", "label": "Plans", "type": "chips", "options": ["Starter", "Growth"]}
```

Field types: `text`, `select`, `date`, `toggle`, `chips`, `number`. Defaults:
`[]` for chips, `False` for toggle, `""` otherwise, unless `default` is given.
`select` fields include an "all" option (`include_all=True` by default); set
`include_all=False` to omit it or `all_label` to rename it.

- Editing any field is local React state → **0 reruns**.
- **Apply** commits the entire draft as one state change → **exactly 1 rerun**,
  no matter how many fields changed; `on_change(value)` receives the applied
  dict and the wrapper returns it.
- Reset restores defaults and commits at most one rerun.
- `loading=True` disables the controls and shows a busy state (for
  `st.fragment` or manual spinner usage).
- The applied dict is stored under the V2 state key `filters` (see the quirk
  above), mirrored in `st.session_state["_stx_filter_bar_<key>"] == {"filters": {...}}`.

The wrapper always returns the applied filter dict normalised against the
field defaults.

### `prompt_chips`

```python
stx.prompt_chips(chips, *, label=None, on_select=None, key=None,
                 width="stretch", height="content") -> str | None
```

Clickable suggestion chips for chat/AI UIs. Each chip is a string or
`{"label", "value", "icon", "description"}`. Clicking fires the `select`
trigger: 1 rerun, `on_select(value)`, and the wrapper returns the value on
that run (`None` otherwise). In `examples/ai_chat.py` it appends a turn.

### `thinking_block`

```python
stx.thinking_block(content="", *, title="Thinking", status="done",
                   elapsed_seconds=None, default_open=True, border=True,
                   key=None, width="stretch", height="content") -> None
```

Collapsible "thinking" / reasoning panel for AI interfaces. `status`:
`thinking` (animated indicator), `done`, or `error`. `elapsed_seconds` shows a
duration badge. Expanding/collapsing is local (0 reruns).

## Runtime helpers

```python
stx.setup(*, theme=None, persist=True, storage_key="stx-theme", force=False, mount=True) -> dict
stx.setup_state() -> dict
stx.theme_names(*, source=None, mode=None, search=None) -> list[str]
stx.debug(*, expanded=True) -> dict
```

- `setup()` is **optional**; see the README section on zero-call auto-mount.
  Call it before components when you use it. Returns
  `{"theme", "persist", "storage_key", "force", "effective_default"}` and stores
  the config in `st.session_state["__stx_setup__"]`. `theme` accepts one of the
  66 theme names or the reserved selector `"system"` (case-insensitive, stored
  as `"system"`) to follow the OS light/dark appearance live for both `stx`
  and native Streamlit chrome. Unknown theme names raise `ValueError`.
- `setup_state()` returns the stored config (`{"theme": None, "persist": True,
  "storage_key": "stx-theme"}` if `setup()` was never called).
- `theme_names(...)` is a convenience wrapper over `stx.list_themes`.
- `debug()` renders an expander with setup config, component count, and raw
  state per tracked component, and returns the same info as a dict.

Theme registry functions (`list_themes`, `get_theme`, `is_theme`,
`theme_count`, `streamlit_theme_options`, `streamlit_theme_toml`,
`write_streamlit_theme`, `DEFAULT_THEME`) are documented in
[theming.md](theming.md). `stx.App`, `health_route`, `health_payload` and
`DEFAULT_SECURITY_HEADERS` are documented in [architecture.md](architecture.md).

## Compatibility exports

Shipped in 1.3.0 for drop-in migration from `extra-streamlit-components`:

| Export | Kind / implementation |
| --- | --- |
| `stx.Router` | Pure Python `?nav=` router |
| `stx.CookieManager` | Hidden `cookie_manager` kind (zero-height component bridge) |
| `stx.TabBarItemData`, `stx.tab_bar` | Adapter over `stx.tabs` |
| `stx.stepper_bar` | Adapter over `stx.stepper` (`linear=lock_sequence`) |
| `stx.bouncing_image` | `bouncing_image` kind (also listed under Display and layout) |

Full parity notes, call signatures, differences and Cloud cookie caveats:
[`migrating-extra-streamlit-components.md`](migrating-extra-streamlit-components.md).

## Icons

`icon=`, `icon_right=`, `trigger_icon=`, `action_icon=` accept kebab-case,
snake_case or camelCase names resolved against a bundled, tree-shaken Lucide
subset (unknown names render nothing). Available names:

`activity`, `alert-circle`, `alert-triangle`, `arrow-down`, `arrow-down-right`,
`arrow-right`, `arrow-up`, `arrow-up-right`, `bar-chart`, `bell`, `book-open`,
`bot`, `brain`, `calendar`, `check`, `check-circle`, `chevron-down`,
`chevron-left`, `chevron-right`, `chevron-up`, `chevrons-up-down`, `circle`,
`clock`, `code`, `columns`, `command`, `copy`, `cpu`, `credit-card`, `database`,
`download`, `edit`, `external-link`, `eye`, `eye-off`, `file-text`, `filter`,
`folder`, `gauge`, `globe`, `grip-vertical`, `help-circle`, `home`, `info`,
`keyboard`, `layers`, `layout-dashboard`, `layout-grid`, `link`, `list-filter`,
`loader-circle`, `lock`, `log-out`, `mail`, `map-pin`, `maximize`, `menu`,
`message-square`, `minus`, `monitor`, `moon`, `more-horizontal`,
`more-vertical`, `palette`, `pie-chart`, `play`, `plus`, `refresh-cw`, `rocket`,
`rotate-ccw`, `save`, `search`, `send`, `settings`, `shield`,
`sliders-horizontal`, `sparkles`, `star`, `sun`, `table`, `tag`, `terminal`,
`trash`, `trending-down`, `trending-up`, `upload`, `user`, `users`, `x`, `zap`.

## Validation and errors

Python wrappers validate eagerly and raise standard exceptions:

- `TypeError` for wrong parameter types (non-string `label`, non-sequence
  `options`, non-serialisable `json_viewer` data, …).
- `ValueError` for invalid enum-like options (unknown `variant`, bad
  `orientation`, duplicate filter field names, unknown `thinking_block`
  status, bad `date_picker` strings, `page_size < 1`, unknown theme names,
  non-image `bouncing_image` path, invalid `CookieManager` names/options,
  invalid `Router` routes or defaults).
- Duplicate component keys in a run raise Streamlit's own
  `StreamlitDuplicateElementKey` error.
- Unknown component kinds cannot be reached through Python; the frontend's
  registry error boundary is covered by frontend unit tests.
