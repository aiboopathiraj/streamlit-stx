"""Cookbook recipes 01–07 (two-page spreads)."""

from __future__ import annotations

from book_lib import (
    add_page,
    bullets,
    callout,
    chips,
    code_card,
    figure,
    kv_table,
    panel,
    recipe_head,
    right_head,
    steps,
    terminal,
    terminal_line,
)


def recipe_01() -> None:
    left = (
        recipe_head(
            "01",
            "FOUNDATIONS · ZERO-CALL AUTO-MOUNT",
            "A polished app in 18 lines",
            "No init call, no config file, no frontend build. Import <code class=\"inline\">stx</code>, "
            "start calling components, and the client runtime mounts itself on the first call.",
            (("0 setup calls", "r0"), ("18 lines", "rn")),
        )
        + code_card(path="01_quickstart.py")
        + """
<div class="grid g2 gap-3" style="margin-top:4.2mm">
  <div class="panel" style="padding:3.3mm 3.9mm 3.5mm">
    <div class="label" style="margin-bottom:1.5mm">RUN IT</div>
    <div class="mono" style="font-size:7.25pt;line-height:1.72;color:#2b3040">
      <span style="color:#7d8394">$</span> pip install streamlit-stx<br>
      <span style="color:#7d8394">$</span> streamlit run app.py
    </div>
  </div>
  <div class="panel soft" style="padding:3.3mm 3.9mm 3.5mm">
    <div class="label" style="margin-bottom:1.4mm">WHAT YOU GET</div>
    <p style="font-size:7.8pt;line-height:1.45">An auto-mounted runtime, 66 themes, a live rerun
      counter and a toast — with zero setup code and no JavaScript to write.</p>
  </div>
</div>
"""
        + '<div class="grid g2 gap-4 align-start" style="margin-top:4.2mm">'
        + panel(
            "What happens on the first run",
            steps(
                [
                    (
                        "Import stays quiet",
                        "<code class=\"inline\">import stx</code> registers nothing yet — no provider, no "
                        "config file, no wrapper app around your script.",
                    ),
                    (
                        "The first call mounts",
                        "<code class=\"inline\">theme_picker()</code> pulls in the ≈7 kB client runtime "
                        "once per script run and hands it the theme config (defaults here). Until its "
                        "stylesheet is ready, an inline HTML+CSS boot loader is shown.",
                    ),
                    (
                        "Only commits come back",
                        "The picker and toggle restyle in the browser. Python reruns only for "
                        "<strong>Say hello</strong> and the input commit.",
                    ),
                ],
                "indigo",
            ),
            kicker="zero calls",
        )
        + panel(
            "Try it — and count the reruns",
            kv_table(
                ["Action in the browser", "Reruns"],
                [
                    ("Pick a palette in <strong>theme_picker</strong>", '<span class="cost-badge zero">0</span>'),
                    ("Flip the <strong>Light / dark</strong> toggle", '<span class="cost-badge zero">0</span>'),
                    ("Type a name, then press Enter", '<span class="cost-badge one">1</span>'),
                    ("Click <strong>Say hello</strong>", '<span class="cost-badge one">1</span>'),
                    ("Let the toast auto-dismiss", '<span class="cost-badge zero">0</span>'),
                ],
                cls="tight",
            ),
            kicker="fig. 1.1",
        )
        + "</div>"
        + '<div class="grid g2 gap-4 align-start" style="margin-top:3.6mm">'
        + panel(
            "Ships in the wheel, not on a CDN",
            "<p>The compiled React 19 / Radix / Tailwind / DaisyUI bundle lives inside the installed "
            "package and is served by Streamlit as a component asset. Nothing to build and no Node. "
            "A styled inline HTML+CSS loading screen covers the first paint.</p>",
        )
        + panel(
            "Setup is opt-in",
            "<p><code class=\"inline\">stx.setup()</code> pins the first-visit theme, storage key and "
            "persistence — useful when you want a specific default or several apps to share an origin "
            "cleanly. Recipe 02 covers the rules; a quickstart does not need it.</p>",
        )
        + "</div>"
    )
    add_page("recipe-01", "RECIPE 01 · FOUNDATIONS", left)

    n1 = panel(
        "01 · Zero-call auto-mount",
        "<p>The first <code class=\"inline\">stx.*</code> call mounts the ≈7 kB client runtime once per "
        "script run, using stored config or defaults. <code class=\"inline\">stx.setup()</code> is optional.</p>",
    )
    n2 = panel(
        "02 · Theme picks stay in the browser",
        "<p><code class=\"inline\">theme_picker</code> and <code class=\"inline\">theme_toggle</code> write "
        "the choice to <code class=\"inline\">localStorage</code> and restyle every mounted component. "
        "With no <code class=\"inline\">on_change</code>, that is 0 reruns.</p>",
    )
    n3 = panel(
        "03 · Reruns are counted, not hidden",
        "<p>Clicking <strong>Say hello</strong> commits a trigger: 1 rerun, and the badge ticks from 1 to 2. "
        "Typing in the input costs nothing until blur or Enter.</p>",
    )
    n4 = panel(
        "04 · Toasts live for one run",
        "<p><code class=\"inline\">stx.toast(...)</code> mounts only on the run triggered by the button. "
        "The next rerun drops it unless that run mounts it again.</p>",
    )
    right = (
        right_head("RECIPE 01 · SEE IT", "What just happened")
        + figure(
            "fig_quickstart.jpg",
            "The recipe running in Chromium with the Nord theme selected; the rerun badge and toast react "
            "only when Python is actually called.",
            tag="Fig. 1.1",
        )
        + """
<div class="stat-strip" style="margin-top:3.6mm">
  <div class="stat"><div class="big">18</div><div class="lbl">lines of Python</div></div>
  <div class="stat"><div class="big">0</div><div class="lbl">setup calls required</div></div>
  <div class="stat"><div class="big">≈7<em> kB</em></div><div class="lbl">client runtime, auto-mounted</div></div>
  <div class="stat"><div class="big">66</div><div class="lbl">themes, switched client-side</div></div>
</div>
<div class="grid g2 gap-3" style="margin-top:3.8mm">"""
        + n1
        + n2
        + n3
        + n4
        + "</div>"
    )
    add_page("recipe-01-see", "RECIPE 01 · FOUNDATIONS", right)


def recipe_02() -> None:
    term = terminal(
        [
            terminal_line("stx theme export claude", "# writes .streamlit/config.toml"),
            terminal_line("stx theme show claude", "# tokens + generated TOML"),
            terminal_line("stx theme export dracula --stdout", "# preview only"),
        ],
        head="shell · native Streamlit theme export",
    )
    left = (
        recipe_head(
            "02",
            "THEMING · SETUP & STORAGE",
            "Own the theme, not the reruns",
            "<code class=\"inline\">stx.setup()</code> is optional — but when you use it, call it before any "
            "component. It sets the first-visit theme, chooses where the browser remembers picks, and never "
            "overwrites a user's choice unless you ask it to.",
            (("0 reruns", "r0"), ("1 setup config", "r1")),
        )
        + code_card(path="02_theming.py")
        + f'<div style="margin-top:4mm">{term}</div>'
        + """
<div class="callout plain" style="margin-top:3.4mm">
  <span class="c-icon">i</span>
  <div><strong>Native chrome now follows stx.</strong> Explicit stx themes force Streamlit's own headings,
    inputs, sidebar and widgets to the same light/dark mode; System follows the OS live. Exporting a static
    palette to <code class="inline">config.toml</code> still works, but restart to apply it and note a single
    <code class="inline">[theme]</code> block pins native chrome.</div>
</div>
"""
        + '<div class="grid g2 gap-4 align-start" style="margin-top:3.4mm">'
        + panel(
            "The setup signature",
            '<div class="mono" style="font-size:6.6pt;line-height:1.55;background:#f4f0e6;'
            'border:0.22mm solid var(--line);border-radius:1.8mm;padding:1.8mm 2.4mm;margin-bottom:2mm">'
            'stx.setup(*, theme=None, persist=True,<br>&nbsp;&nbsp;storage_key=<span style="color:#7a5d00">'
            '"stx-theme"</span>, force=False, mount=True)</div>'
            + bullets(
                [
                    "<code class=\"inline\">theme</code>: first-visit palette or <code class=\"inline\">\"system\"</code> (follow OS live). <code class=\"inline\">force=True</code>: re-apply every run.",
                    "<code class=\"inline\">persist</code>: localStorage or sessionStorage (per origin via <code class=\"inline\">storage_key</code>); <code class=\"inline\">mount=False</code>: no auto-mount.",
                ],
                "tight",
            ),
        )
        + panel(
            "When to call it",
            bullets(
                [
                    "Call before any <code class=\"inline\">stx.*</code> call; read it back later with <code class=\"inline\">stx.setup_state()</code>.",
                    "Skip it for auto-mount defaults; Recipe 01 never calls it. First visit uses the default light theme.",
                ],
                "tight",
            ),
        )
        + "</div>"
    )
    add_page("recipe-02", "RECIPE 02 · THEMING", left)

    rules = (
        '<div class="theme-rules">'
        '<div class="theme-rule"><div class="tr-code">first visit</div><div class="tr-txt">'
        "<code class=\"inline\">theme=\"claude\"</code> is applied and remembered for this browser.</div></div>"
        '<div class="theme-rule"><div class="tr-code">reload</div><div class="tr-txt">'
        "The user's own pick survives. An unchanged setup theme never overrides a client-side choice.</div></div>"
        '<div class="theme-rule"><div class="tr-code">force=True</div><div class="tr-txt">'
        "Re-applies the Python theme on <strong>every run</strong>, overriding browser picks.</div></div>"
        '<div class="theme-rule"><div class="tr-code">storage_key</div><div class="tr-txt">'
        "Give apps on one origin separate memory — or set <code class=\"inline\">persist=False</code> for "
        "sessionStorage instead of localStorage.</div></div>"
        "</div>"
    )
    js = (
        '<div class="terminal"><div class="term-head"><span class="file"><span class="dots"><i></i><i></i>'
        "<i></i></span>browser console · global helper</span></div>"
        '<div class="term-body" style="font-size:6.55pt;line-height:1.68">'
        '<span class="t-c">// installed by the tiny runtime</span>\n'
        'window.stx.version                <span class="t-c">// "1.5.1"</span>\n'
        'window.stx.setTheme(<span class="t-g">"dracula"</span>)     <span class="t-c">// 0 reruns</span>\n'
        'window.stx.setTheme(<span class="t-g">"system"</span>)      <span class="t-c">// follow OS live</span>\n'
        'window.<span class="t-v">addEventListener</span>(<span class="t-g">"stx:theme-change"</span>,\n'
        '  e =&gt; console.log(e.detail.theme))'
        "</div></div>"
    )
    right = (
        right_head(
            "RECIPE 02 · SEE IT",
            "Theme rules that stick",
            "Setup config is read by Python on each run; the switch itself happens in the browser.",
        )
        + '<div class="grid gap-5 align-start" style="grid-template-columns:0.92fr 1.08fr">'
        + figure(
            "fig_picker.jpg",
            "The picker lists all 66 themes plus a System row with live preview swatches, All / DaisyUI / Curated "
            "filters and a search box. Picking one closes the popover and restyles every mounted component instantly.",
            tag="Fig. 2.1",
        )
        + '<div class="panel" style="padding:4mm 4.2mm 4.2mm"><div class="panel-title">'
        '<span>Setup rules in four lines</span><span class="pt-kicker">stx.setup()</span></div>'
        + rules
        + "</div></div>"
        + '<div class="grid g2 gap-4" style="margin-top:4.2mm">'
        + panel(
            "Native chrome, synced live",
            "<p>Explicit stx themes match Streamlit's own chrome to light or dark; System follows the OS live. "
            "You can still export a static palette to <code class=\"inline\">config.toml</code> — restart to apply "
            "it, and pass <code class=\"inline\">--force</code> to overwrite.</p>"
            '<div style="margin-top:2.6mm">'
            + terminal(
                [
                    terminal_line("stx theme export nord --force"),
                    terminal_line("stx theme export dracula --stdout"),
                ],
                head="shell",
            )
            + "</div>",
        )
        + panel(
            "Talk to the runtime",
            "<p>The mounted runtime exposes a tiny global helper and a DOM event. Use them for custom "
            "controls, demos or cross-tab experiments.</p>"
            f'<div style="margin-top:2.6mm">{js}</div>',
        )
        + "</div>"
        + '<div class="grid g3 gap-3" style="margin-top:4.2mm">'
        + panel(
            "localStorage · default",
            "<p><code class=\"inline\">persist=True</code>. The pick survives reloads and new tabs on the "
            "same origin, namespaced by <code class=\"inline\">storage_key</code>.</p>",
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + panel(
            "sessionStorage · per tab",
            "<p><code class=\"inline\">persist=False</code>. The pick lasts for this tab only and resets when "
            "the tab closes — useful for demos and kiosks.</p>",
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + panel(
            "Pinned · force=True",
            "<p>Python's theme re-applies on every run and overrides stored picks. The browser can still "
            "preview another palette locally until the next rerun.</p>",
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + "</div>"
    )
    add_page("recipe-02-see", "RECIPE 02 · THEMING", right)


def recipe_03() -> None:
    left = (
        recipe_head(
            "03",
            "FORMS · CALLBACKS & SESSION STATE",
            "A settings form that commits on cue",
            "Draft text locally, commit on blur or Enter, and route every field into one plain Python dict. "
            "It is the form you already know how to write, with tokens that follow any of the 66 themes.",
            (("1 rerun per commit", "r1"), ("0 while typing", "r0")),
        )
        + code_card(path="03_settings.py", start=1, end=43)
        + """
<div class="callout lime" style="margin-top:3.8mm">
  <span class="c-icon">λ</span>
  <div><strong>Callback in one line:</strong> <code class="inline">save("name")</code> returns a one-argument
    callable. stx inspects it, passes the committed value, and <code class="inline">st.session_state</code>
    stays your single source of truth. The rest of the file is continued on the facing page <span class="sym">→</span></div>
</div>
"""
    )
    add_page("recipe-03", "RECIPE 03 · FORMS & CALLBACKS", left)

    note = panel(
        "What commits, and when",
        bullets(
            [
                "<strong>input</strong> — 0 reruns while typing; 1 on blur or Enter.",
                "<strong>select</strong>, <strong>switch</strong>, <strong>checkbox_group</strong> — 1 rerun when the value changes.",
                "<strong>avatar</strong>, <strong>rerun_badge</strong>, <strong>toast</strong> — display only; no reruns of their own.",
                "Session-state updates are batched into the single commit rerun.",
            ],
            "tight lime-bullets",
        ),
    )
    raw_note = callout(
        "<strong>Raw state is a flat dict.</strong> Every stateful component also writes "
        "<code class=\"inline\">st.session_state[\"_stx_input_name_input\"] == {\"value\": \"Ada Lovelace\"}</code> "
        "(after a browser commit). Prefer return values in app code; read raw state when debugging — "
        "<code class=\"inline\">stx.debug()</code> shows it for you.",
        tone="plain",
        icon="{ }",
    )
    right = (
        right_head(
            "RECIPE 03 · CONTINUED + SEE IT",
            "Wire it up. Watch it commit.",
            "The second half of <code class=\"inline\">03_settings.py</code>, then the result running in the browser.",
        )
        + code_card(path="03_settings.py", start=44, end=70)
        + '<div class="grid g2 gap-4 align-start" style="margin-top:4.2mm">'
        + figure(
            "fig_settings.jpg",
            "Profile block, avatar, inputs and selects on the Nord theme; the rerun badge only moves on committed values.",
            tag="Fig. 3.1",
            tight=True,
        )
        + note
        + "</div>"
        + f'<div style="margin-top:3.8mm">{raw_note}</div>'
    )
    add_page("recipe-03-see", "RECIPE 03 · FORMS & CALLBACKS", right)


def recipe_04() -> None:
    flow = """
<div class="flow-band">
  <div class="flow-node">
    <div class="fn-top"><span class="fn-title">Open the dialog</span><span class="cost-badge zero">0 reruns</span></div>
    <p>Radix handles focus, Esc and overlay state locally in the browser.</p>
  </div>
  <div class="flow-arrow">→</div>
  <div class="flow-node hot">
    <div class="fn-top"><span class="fn-title">Confirm or cancel</span><span class="cost-badge one">1 rerun</span></div>
    <p>The trigger commits. The wrapper returns <code class="inline">"confirm"</code> or <code class="inline">"cancel"</code> on this run only.</p>
  </div>
  <div class="flow-arrow">→</div>
  <div class="flow-node lime">
    <div class="fn-top"><span class="fn-title">Mount a toast</span><span class="cost-badge zero">0 reruns</span></div>
    <p>Rendered by the decision branch; gone on the next run unless mounted again.</p>
  </div>
</div>
"""
    left = (
        recipe_head(
            "04",
            "OVERLAYS · DIALOGS, ALERT DIALOGS & TOASTS",
            "Confirm before impact",
            "Destructive actions deserve a pause, not a page rerun. <code class=\"inline\">dialog</code> and "
            "<code class=\"inline\">alert_dialog</code> open in the browser for free; Python only hears about "
            "the decision when someone confirms or cancels.",
            (("0 reruns to open", "r0"), ("1 rerun to decide", "r1")),
        )
        + code_card(path="04_dialogs.py")
        + f'<div style="margin-top:4.4mm">{flow}</div>'
        + '<div style="margin-top:3.8mm">'
        + callout(
            "<strong>Dismissal is a feature.</strong> <code class=\"inline\">dialog</code> closes on "
            "Esc or an overlay click because cancelling is a valid answer — 0 reruns, no callback. "
            "<code class=\"inline\">alert_dialog</code> ignores both, so an irreversible choice "
            "needs an explicit button; only the confirm or cancel click commits (1 rerun).",
            tone="plain",
        )
        + "</div>"
    )
    add_page("recipe-04", "RECIPE 04 · DIALOGS & TOASTS", left)

    contract = kv_table(
        ["Moment", "Reruns & return"],
        [
            ("Open / close either overlay", '<span class="cost-badge zero">0</span> &nbsp;Browser only'),
            ("<strong>dialog</strong> confirm / cancel", '<span class="cost-badge one">1</span> &nbsp;Returns the string once'),
            ("<strong>dialog</strong> Esc / overlay click", '<span class="cost-badge zero">0</span> &nbsp;Dismissed locally'),
            ("<strong>alert_dialog</strong> outside click / Esc", "Ignored — intentional friction"),
            ("<strong>toast</strong> mount", '<span class="cost-badge zero">0</span> &nbsp;Display-only, one run'),
        ],
        cls="tight",
    )
    right = (
        right_head(
            "RECIPE 04 · SEE IT",
            "A pause, then a decision",
            "The alert dialog rendered over the settings example — clear consequence, clear escape hatch.",
        )
        + figure(
            "fig_dialog.jpg",
            "The reset confirmation with a soft overlay, descriptive copy and a deliberately secondary "
            "“Keep my settings” action.",
            tag="Fig. 4.1",
        )
        + '<div class="grid g2 gap-4 align-start" style="margin-top:4mm">'
        + panel("The contract", contract, cls="")
        + panel(
            "Design notes",
            bullets(
                [
                    "<strong>Use <code class=\"inline\">dialog</code> for choices</strong> that can be dismissed safely: forms, previews, details. Esc and overlay clicks close it for free.",
                    "<strong>Use <code class=\"inline\">alert_dialog</code> for irreversible steps.</strong> Outside clicks and Esc do not dismiss it; <code class=\"inline\">destructive=True</code> styles the confirm action.",
                    "<strong>Toasts are moments, not state.</strong> They render inside the component layer, auto-dismiss after <code class=\"inline\">duration</code> seconds (minimum 0.5) and vanish on the next rerun unless remounted.",
                ],
                "tight",
            ),
        )
        + "</div>"
        + '<div class="grid g2 gap-4 align-start" style="margin-top:3.8mm">'
        + code_card(
            source=(
                "choice = stx.alert_dialog(\n"
                "    \"Delete project…\",\n"
                "    title=\"Delete project?\",\n"
                "    destructive=True,\n"
                "    key=\"delete_dialog\",\n"
                ")\n"
                "if choice == \"confirm\":\n"
                "    stx.toast(\n"
                "        \"Project deleted.\",\n"
                "        title=\"Deleted\",\n"
                "        variant=\"destructive\",\n"
                "        key=\"delete_toast\",\n"
                "    )\n"
            ),
            filename="the post-decision branch",
            meta="from 04_dialogs.py",
            code_pt=6.9,
        )
        + panel(
            "Toast vocabulary &amp; timing",
            chips(["default", "info", "success", "warning", "destructive", "error"], "indigo-chip")
            + bullets(
                [
                    "The first argument is the description; <code class=\"inline\">title=</code> adds the bold first line.",
                    "<code class=\"inline\">duration</code> is in seconds (default 4.0, clamped to ≥ 0.5); a close button lets the user dismiss it sooner.",
                    "Mount it from the branch that earned it. On the next rerun it is gone unless that run mounts it again.",
                ],
                "tight",
            ),
        )
        + "</div>"
    )
    add_page("recipe-04-see", "RECIPE 04 · DIALOGS & TOASTS", right)


def recipe_05() -> None:
    left = recipe_head(
        "05",
        "DISCLOSURE · TABS, ACCORDION & EMPTY STATES",
        "One bar, three views",
        "<code class=\"inline\">stx.tabs</code> is an accessible tab bar, not a container. It returns the "
        "selected value, so the panel below is ordinary Python control flow — bento cards, an empty state, "
        "or an accordion.",
        (("1 rerun per view change", "r1"), ("Tabs · Accordion · Empty state", "rn")),
    ) + code_card(path="05_views.py")
    add_page("recipe-05", "RECIPE 05 · TABS, ACCORDION & EMPTY STATES", left)

    stack = (
        figure(
            "fig_views_overview.jpg",
            caption_html="<strong>Overview</strong> <span class=\"sym\">→</span> <code class=\"inline\">stx.bento_grid</code> with a span-2 lead card.",
            tag="Overview",
            tight=True,
        )
        + figure(
            "fig_views_orders.jpg",
            caption_html="<strong>Orders</strong> <span class=\"sym\">→</span> <code class=\"inline\">stx.empty_state</code> with an optional Refresh action.",
            tag="Orders",
            tight=True,
        )
        + figure(
            "fig_views_limits.jpg",
            caption_html="<strong>Limits</strong> <span class=\"sym\">→</span> <code class=\"inline\">stx.accordion</code> with the open value returned to Python.",
            tag="Limits",
            tight=True,
        )
    )
    cards = (
        '<div class="grid g3 gap-3" style="margin-top:4mm">'
        + panel(
            "tabs",
            "<p>Returns the selected value; switching costs 1 rerun because the panel is rendered in Python. "
            "Variants: <code class=\"inline\">line</code>, <code class=\"inline\">pills</code>, "
            "<code class=\"inline\">vertical</code>.</p>",
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + panel(
            "empty_state",
            "<p>Icon, title, description and an optional action. Clicking the action returns "
            "<code class=\"inline\">True</code> once (1 rerun); render it without an action for pure guidance.</p>",
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + panel(
            "accordion",
            "<p>Returns the open section value, or a list when <code class=\"inline\">multiple=True</code>. "
            "Use <code class=\"inline\">collapsible=False</code> to keep one section open, or "
            "<code class=\"inline\">variant=\"separated\"</code> for cards.</p>",
        ).replace('class="panel "', 'class="panel" style="padding:3.4mm 3.7mm 3.6mm"')
        + "</div>"
    )
    right = (
        right_head(
            "RECIPE 05 · SEE IT",
            "Three panels, one tab bar",
            "All three states were captured from the recipe itself in Chromium, switching only the tab.",
        )
        + f'<div class="fig-stack">{stack}</div>'
        + cards
    )
    add_page("recipe-05-see", "RECIPE 05 · TABS, ACCORDION & EMPTY STATES", right)


def recipe_06() -> None:
    left = (
        recipe_head(
            "06",
            "FILTER BAR · DRAFT LOCALLY, APPLY ONCE",
            "Draft filters, apply once",
            "Three filter fields, one Apply button, one rerun. <code class=\"inline\">filter_bar</code> keeps "
            "drafts in the browser, normalises the applied dict, and commits every changed field together.",
            (("0 reruns to draft", "r0"), ("1 rerun to apply", "r1")),
        )
        + code_card(path="06_filterbar.py")
        + """
<div class="callout lime" style="margin-top:3.8mm">
  <span class="c-icon">✓</span>
  <div><strong>One Apply, one rerun.</strong> Editing fields, toggling chips and clearing inputs are local
    React state. Apply commits the whole normalised dict in exactly one rerun; Reset restores defaults and
    commits at most one.</div>
</div>
"""
    )
    add_page("recipe-06", "RECIPE 06 · FILTER BAR", left)

    fields_table = kv_table(
        ["Field type", "Best for"],
        [
            ("<code class=\"inline\">text</code>", "Free text: order id, customer, email…"),
            ("<code class=\"inline\">select</code>", "One-of-many; adds an “All” option by default"),
            ("<code class=\"inline\">chips</code>", "Multi-select toggles such as plans or tags"),
            ("<code class=\"inline\">date</code> · <code class=\"inline\">toggle</code> · <code class=\"inline\">number</code>", "Dates, booleans and numeric bounds"),
        ],
        cls="tight",
    )
    applied = """
<div class="json-card" style="font-size:7pt;line-height:1.62">
<span class="jp">{</span>
  <span class="jk">"q"</span><span class="jp">:</span> <span class="js">""</span><span class="jp">,</span>
  <span class="jk">"region"</span><span class="jp">:</span> <span class="js">"all"</span><span class="jp">,</span>
  <span class="jk">"plans"</span><span class="jp">:</span> <span class="jp">[]</span>
<span class="jp">}</span>
</div>
"""
    right = (
        right_head(
            "RECIPE 06 · SEE IT",
            "Drafting is free. Applying is one rerun.",
            "The dashboard example uses the same <code class=\"inline\">filter_bar</code>: change every field, "
            "then press Apply and watch the run counter move once.",
        )
        + figure(
            "fig_dashboard_hero.jpg",
            "Title, theme controls, the three-field FilterBar and Summary cards in the bundled dashboard example "
            "(Nord theme). Python only receives the applied filter dict.",
            tag="Fig. 6.1",
        )
        + '<div class="grid g2 gap-4 align-start" style="margin-top:4mm">'
        + panel(
            "The field menu",
            fields_table
            + "<p style=\"margin-top:2.2mm\">Defaults are <code class=\"inline\">[]</code> for chips, "
            "<code class=\"inline\">False</code> for toggle and <code class=\"inline\">\"\"</code> otherwise, "
            "unless a field supplies <code class=\"inline\">default</code>.</p>",
        )
        + panel(
            "What Python receives",
            applied
            + "<p style=\"margin-top:2.4mm\">The wrapper returns this applied dict on every run; "
            "<code class=\"inline\">on_change(value)</code> receives it on the Apply rerun. State lives under the "
            "V2 key <code class=\"inline\">filters</code> (mirrored at "
            "<code class=\"inline\">_stx_filter_bar_&lt;key&gt;</code>).</p>",
        )
        + "</div>"
        + '<div class="grid g2 gap-4 align-start" style="margin-top:3.4mm">'
        + code_card(
            source=(
                "filters = stx.filter_bar(\n"
                "    [{\"name\": \"q\", \"type\": \"text\"},\n"
                "     {\"name\": \"region\", \"type\": \"select\",\n"
                "      \"options\": [\"All\", \"EU\", \"NA\"]},\n"
                "     {\"name\": \"plans\", \"type\": \"chips\",\n"
                "      \"options\": [\"Starter\", \"Growth\"]}],\n"
                "    key=\"orders\", on_change=apply_filters,\n"
                ")\n"
            ),
            filename="fields, compactly",
            meta="from 06_filterbar.py",
            compact=True,
            code_pt=6.5,
        )
        + panel(
            "Options beyond the fields",
            bullets(
                [
                    "<code class=\"inline\">title</code> / <code class=\"inline\">hint</code> label the bar (either can be <code class=\"inline\">None</code>); <code class=\"inline\">apply_label</code> / <code class=\"inline\">reset_label</code> rename buttons.",
                    "<code class=\"inline\">show_reset=False</code> hides Reset; <code class=\"inline\">loading=True</code> puts Apply in a pending state while your query runs.",
                    "<code class=\"inline\">value=</code> seeds the applied dict; Reset returns to each field's <code class=\"inline\">default</code> (or <code class=\"inline\">[]</code> / <code class=\"inline\">False</code> / <code class=\"inline\">\"\"</code>).",
                ],
                "tight",
            ),
        )
        + "</div>"
    )
    add_page("recipe-06-see", "RECIPE 06 · FILTER BAR", right)


def recipe_07() -> None:
    left = (
        recipe_head(
            "07",
            "DATA GRID · CLIENT MODE",
            "The client-side DataGrid",
            "TanStack Table inside a Streamlit component. Sort, filter and paginate locally for free; send "
            "rows or clicks back to Python only when someone asks for it.",
            (("0 reruns to sort / filter / page", "r0"), ("1 rerun to act", "r1")),
        )
        + code_card(path="07_client_grid.py")
        + """
<div class="callout plain" style="margin-top:3.6mm">
  <span class="c-icon">{ }</span>
  <div>The wrapper returns <code class="inline">{"page": int, "selected_rows": list | None, "clicked_row": dict | None}</code>.
    Only the run triggered by <code class="inline">Apply selection</code> or a row click carries the rows / row.</div>
</div>
"""
    )
    add_page("recipe-07", "RECIPE 07 · CLIENT DATA GRID", left)

    c1 = panel(
        '<span class="cost-badge zero">0 reruns</span> &nbsp;Sort, filter, page',
        "<p>TanStack Table sorts, globally filters and paginates rows inside the browser. The grid keeps "
        "its own paging and filter UI state; Python does not run.</p>",
    )
    c2 = panel(
        '<span class="cost-badge one">1 rerun</span> &nbsp;Apply selection',
        "<p>Check rows and press the selection button. <code class=\"inline\">on_selection_change(rows)</code> "
        "gets a list of row dicts; <code class=\"inline\">result[\"selected_rows\"]</code> holds them on that run.</p>",
    )
    c3 = panel(
        '<span class="cost-badge one">1 rerun</span> &nbsp;Click a row',
        "<p><code class=\"inline\">on_row_click(event)</code> receives a dict with "
        "<code class=\"inline\">index</code> (position in <code class=\"inline\">rows</code>) and "
        "<code class=\"inline\">row</code> (the row dict); "
        "<code class=\"inline\">result[\"clicked_row\"]</code> carries the row.</p>",
    )
    right = (
        right_head(
            "RECIPE 07 · SEE IT",
            "Local table, deliberate commits",
            "Sort, search and page as much as you like: Python is only called when a row click or a selection "
            "actually needs it.",
        )
        + figure(
            "fig_grid.jpg",
            "The Orders table in the bundled dashboard: TanStack headers with sort controls, a global filter, "
            "badge and mono cell formats, and a footer pager — all client-side.",
            tag="Fig. 7.1",
        )
        + f'<div class="grid g3 gap-3" style="margin-top:3.8mm">{c1}{c2}{c3}</div>'
        + '<div class="panel" style="margin-top:3.6mm;padding:3.4mm 4mm 3.6mm">'
        '<div class="panel-title" style="margin-bottom:1.7mm"><span>Column formats &amp; layout options</span>'
        '<span class="pt-kicker">data_grid</span></div>'
        + chips(
            [
                "auto", "number", "badge", "mono / code", "date", "boolean", "progress", "text",
                "align: right", "width", "density", "selectable", "filterable", "paginated",
            ],
            "indigo-chip",
        )
        + '<p style="margin-top:2.2mm">Omit <code class="inline">columns</code> to infer keys from row dicts, '
        "or pass a pandas DataFrame. A checked selection survives unrelated reruns while the component stays "
        "mounted — treat it as client UI state, not durable storage.</p></div>"
    )
    add_page("recipe-07-see", "RECIPE 07 · CLIENT DATA GRID", right)
