"""Cookbook recipes 08–14 (two-page spreads)."""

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

# ===========================================================================
# RECIPE 08 — SERVER PAGINATION
# ===========================================================================


def recipe_08() -> None:
    left = (
        recipe_head(
            "08",
            "DATA GRID · SERVER MODE",
            "Pagination that asks Python first",
            "For datasets you cannot ship to the browser, turn on <code class=\"inline\">server_side=True</code>. "
            "The grid sends the page number, Python fetches that slice, and the table renders only what "
            "Python actually returned.",
            (("1 rerun per page", "r1"), ("0 sort / filter work in browser", "r0")),
        )
        + code_card(path="08_server_grid.py")
        + """
<div class="callout lime" style="margin-top:3.8mm">
  <span class="c-icon">⇄</span>
  <div><strong>Why read first?</strong> <code class="inline">data_grid_page("invoices")</code> reads the
    grid's V2 state key <code class="inline">page</code> without rendering anything. Read it <em>before</em>
    the grid so the rows you pass belong to the page the user asked for — no stale frame, no second rerun.</div>
</div>
"""
        + '<div style="margin-top:4mm">'
        + code_card(
            source=(
                "page = stx.data_grid_page(\"invoices\", default=1)\n"
                "offset = (page - 1) * PAGE_SIZE\n"
                "\n"
                "total = db.scalar(\"SELECT COUNT(*) FROM invoices\")\n"
                "rows = db.execute(\n"
                "    \"SELECT * FROM invoices ORDER BY id LIMIT ? OFFSET ?\",\n"
                "    (PAGE_SIZE, offset),\n"
                ").fetchall()\n"
                "\n"
                "stx.data_grid(rows, COLUMNS, key=\"invoices\", page=page,\n"
                "              page_size=PAGE_SIZE, server_side=True, total_rows=total)\n"
            ),
            filename="the same slice, served from SQL",
            meta="pseudocode · LIMIT / OFFSET",
            code_pt=6.9,
        )
        + "</div>"
    )
    add_page("recipe-08", "RECIPE 08 · SERVER PAGINATION", left)

    flow = steps(
        [
            (
                "Read the page",
                "<code class=\"inline\">page = stx.data_grid_page(\"invoices\", default=1)</code> returns a "
                "1-based page number. The default applies before the user has ever changed page.",
            ),
            (
                "Fetch only that slice",
                "<code class=\"inline\">start = (page - 1) * PAGE_SIZE</code>, then query the database or slice "
                "your list. In the recipe, 23 invoices live in Python; a real app would run a <code class=\"inline\">LIMIT "
                "/ OFFSET</code> query.",
            ),
            (
                "Render with the total",
                "Pass <code class=\"inline\">page=page</code>, <code class=\"inline\">server_side=True</code> and "
                "<code class=\"inline\">total_rows=len(ALL_ROWS)</code> so the footer knows how many pages exist. "
                "Changing page commits once; <code class=\"inline\">on_page_change(new_page)</code> receives the new number.",
            ),
        ],
        "indigo",
    )
    compare = kv_table(
        ["", "Client (R07)", "Server (R08)"],
        [
            ("<code class=\"inline\">server_side</code>", "False (default)", "<strong>True</strong>"),
            ("Rows in browser", "All of them", "Only the current page"),
            ("Sort / filter / page", '<span class="cost-badge zero">0</span>', "<strong>Sort / filter not built in</strong>"),
            ("Change page", '<span class="cost-badge zero">0</span>', '<span class="cost-badge one">1</span> Python fetches it'),
            ("State key", "Local UI state", "<code class=\"inline\">page</code> (V2)"),
            ("Needs", "<code class=\"inline\">page_size</code>", "<code class=\"inline\">page</code> + <code class=\"inline\">total_rows</code>"),
        ],
        cls="tight",
    )
    right = (
        right_head(
            "RECIPE 08 · SEE IT",
            "One page at a time, fetched by Python",
            "Server mode moves paging out of the table and into your data layer: the grid reports the page, "
            "Python decides which rows exist on it.",
        )
        + figure(
            "fig_server_grid.jpg",
            "Invoices, five rows per page. The caption under the grid is printed by Python — it changes only "
            "when Python actually receives a new page number.",
            tag="Fig. 8.1",
        )
        + '<div class="grid two-56 gap-4 align-start" style="margin-top:4mm">'
        + panel("The three-step loop", flow)
        + panel("Client or server?", compare)
        + "</div>"
        + '<div style="margin-top:4mm">'
        + panel(
            "Pager arithmetic · page_size = 5",
            kv_table(
                ["Page", "start = (page − 1) × 5", "Python returns", "Footer"],
                [
                    ("1", "0", "INV-2000 … INV-2004 (5 rows)", "Showing 1–5 of 23 · Page 1 of 5"),
                    ("3", "10", "INV-2010 … INV-2014 (5 rows)", "Showing 11–15 of 23 · Page 3 of 5"),
                    ("5", "20", "INV-2020 … INV-2022 (3 rows)", "Showing 21–23 of 23 · Page 5 of 5"),
                ],
                cls="tight",
            ),
        )
        + "</div>"
    )
    add_page("recipe-08-see", "RECIPE 08 · SERVER PAGINATION", right)


# ===========================================================================
# RECIPE 09 — METRICS & BENTO
# ===========================================================================


def recipe_09() -> None:
    left = (
        recipe_head(
            "09",
            "DISPLAY · KPI CARDS, BENTO GRIDS & PROGRESS",
            "Metrics that tell a story",
            "A number alone is a fact; a metric card with a delta, a sparkline and a sentence of context "
            "is a decision. <code class=\"inline\">metric_card</code>, <code class=\"inline\">bento_grid</code> "
            "and <code class=\"inline\">progress</code> are display-only — they render what Python passes and cost "
            "nothing to glance at.",
            (("0 callbacks to wire", "r0"), ("0 state keys to manage", "r0")),
        )
        + code_card(path="09_metrics_bento.py")
        + """
<div class="callout plain" style="margin-top:4mm">
  <span class="c-icon">{ }</span>
  <div><strong>Display components hold no client state.</strong> They re-render on any rerun triggered
    elsewhere on the page, exactly like a chart or a heading. Nothing to reset, nothing to sync — and
    nothing that can trigger a rerun on its own.</div>
</div>
<div class="flow-band" style="margin-top:4mm">
  <div class="flow-node">
    <div class="fn-top"><span class="fn-title">Python computes</span><span class="cost-badge zero">1 script run</span></div>
    <p>Revenue, delta, a sparkline list, tile dicts and a 0–100 value — plain literals or query results.</p>
  </div>
  <div class="flow-arrow">→</div>
  <div class="flow-node hot">
    <div class="fn-top"><span class="fn-title">Props render</span><span class="cost-badge zero">0 callbacks</span></div>
    <p>Every card, tile and bar is a Components V2 element drawn from props; no bridge round-trip to set up.</p>
  </div>
  <div class="flow-arrow">→</div>
  <div class="flow-node lime">
    <div class="fn-top"><span class="fn-title">Reruns pass through</span><span class="cost-badge zero">0 own reruns</span></div>
    <p>A rerun elsewhere re-renders them like a heading. Nothing to reset, nothing to sync.</p>
  </div>
</div>
"""
    )
    add_page("recipe-09", "RECIPE 09 · METRICS & BENTO", left)

    metric_notes = (
        "<p><strong>Label and value</strong> sit on top. Optional pieces, all keyword-only:</p>"
        + bullets(
            [
                "<code class=\"inline\">delta</code> + <code class=\"inline\">delta_suffix</code> — a trend pill; "
                "<code class=\"inline\">trend=\"auto\"</code> infers direction from the sign, or pass up / down / flat.",
                "<code class=\"inline\">sparkline</code> — any short list of numbers, drawn inline.",
                "<code class=\"inline\">icon</code>, <code class=\"inline\">description</code> and <code class=\"inline\">unit</code> "
                "(appended to the value).",
            ],
            "tight",
        )
    )
    bento_notes = (
        "<p>A responsive grid where each tile is a tiny dict. Omitted keys stay clean:</p>"
        + bullets(
            [
                "Item keys: <code class=\"inline\">title</code>, <code class=\"inline\">value</code>, "
                "<code class=\"inline\">description</code>, <code class=\"inline\">tag</code>, <code class=\"inline\">icon</code>, "
                "<code class=\"inline\">accent</code>, <code class=\"inline\">span</code>, <code class=\"inline\">border</code> (per-tile override).",
                "<code class=\"inline\">columns=3</code> default (1–4 allowed); <code class=\"inline\">span</code> "
                "widens a tile 1–4 columns — the lead tile uses 2.",
                "<code class=\"inline\">accent</code> tints the tile: primary, accent, success, warning or muted.",
            ],
            "tight",
        )
    )
    prog_notes = (
        "<p>A labelled bar for a single figure:</p>"
        + bullets(
            [
                "Call <code class=\"inline\">stx.progress(72, label=\"…\")</code> "
                "with a percentage from 0–100.",
                "<code class=\"inline\">indeterminate=True</code> animates when there is no number yet; "
                "<code class=\"inline\">show_value=False</code> hides the percentage.",
                "Pairs naturally with a KPI card when the value is a target, not a total.",
            ],
            "tight",
        )
    )
    right = (
        right_head(
            "RECIPE 09 · SEE IT",
            "Three cards, four tiles, one bar",
            "Everything on this page is rendered from plain Python values in a single script run — no bridge "
            "traffic, no browser storage, no callbacks.",
            (("Display-only", "rn"),),
        )
        + figure(
            "fig_account.jpg",
            "Account overview: three metric cards (delta pill, icon, sparkline), a four-item bento grid with "
            "the lead tile spanning two columns, and a labelled progress bar.",
            tag="Fig. 9.1",
        )
        + '<div class="grid g3 gap-3" style="margin-top:4mm">'
        + panel("metric_card", metric_notes)
        + panel("bento_grid", bento_notes)
        + panel("progress", prog_notes)
        + "</div>"
        + '<div class="grid g2 gap-4 align-start" style="margin-top:3.8mm">'
        + code_card(
            source=(
                "stx.metric_card(\n"
                "    \"Monthly revenue\", \"$48,120\",\n"
                "    delta=12.4, delta_suffix=\"%\",\n"
                "    description=\"vs. last month\",\n"
                "    sparkline=[32, 38, 35, 44,\n"
                "               41, 52, 58, 63],\n"
                "    icon=\"trending-up\", key=\"revenue\",\n"
                ")\n"
            ),
            filename="one KPI, all its context",
            meta="09_metrics_bento.py, reformatted",
            compact=True,
            code_pt=6.7,
        )
        + panel(
            "Layout rules of thumb",
            bullets(
                [
                    "One KPI row holds 2–4 <code class=\"inline\">metric_card</code>s; give the top figure a <code class=\"inline\">delta</code> or <code class=\"inline\">sparkline</code>. <code class=\"inline\">border=False</code> matches native <code class=\"inline\">st.metric</code>.",
                    "In <code class=\"inline\">bento_grid</code>, one <code class=\"inline\">span=2</code> lead tile beside 2–4 single tiles reads better than six equal boxes.",
                    "<code class=\"inline\">progress</code> also takes <code class=\"inline\">max_value=</code> (default 100), so counts like 18 of 25 work without pre-scaling.",
                    "Use <code class=\"inline\">accent</code> for status: <code class=\"inline\">primary</code>, <code class=\"inline\">accent</code>, <code class=\"inline\">success</code>, <code class=\"inline\">warning</code> or <code class=\"inline\">muted</code>.",
                ],
                "tight",
            ),
        )
        + "</div>"
        + '<div style="margin-top:3.6mm">'
        + callout(
            "<strong>Display-only, not static.</strong> These components redraw from whatever Python passes, "
            "so a filter change or a button click updates them on the same rerun. What they never do is hold "
            "client-side state, fire callbacks or trigger a rerun of their own.",
            tone="plain",
            icon="i",
        )
        + "</div>"
    )
    add_page("recipe-09-see", "RECIPE 09 · METRICS & BENTO", right)


# ===========================================================================
# RECIPE 10 — COMMAND PALETTE
# ===========================================================================


def recipe_10() -> None:
    left = (
        recipe_head(
            "10",
            "OVERLAYS · COMMAND PALETTE, MENUS & SHORTCUT HINTS",
            "A command palette for everything",
            "One search box for navigation, actions and settings — opened by a trigger button or a global "
            "shortcut. Typing and arrow-key navigation happen in the browser; only the chosen value crosses "
            "to Python.",
            (("0 reruns to search", "r0"), ("1 rerun to select", "r1")),
        )
        + code_card(path="10_command_palette.py")
        + """
<div class="callout lime" style="margin-top:3.8mm">
  <span class="c-icon">⌘</span>
  <div><strong>One choice, one value.</strong> <code class="inline">command_palette</code> returns the selected
    item's <code class="inline">value</code> on the rerun it causes (otherwise <code class="inline">None</code>).
    The recipe uses that run to mount a success toast, and remembers the choice in
    <code class="inline">st.session_state["last_action"]</code> via the <code class="inline">on_select</code> callback.</div>
</div>
"""
    )
    add_page("recipe-10", "RECIPE 10 · COMMAND PALETTE", left)

    palette_notes = (
        "<p><strong>Groups with headings</strong>, or a flat list of items. Each item can carry:</p>"
        + chips(
            [
                "label", "value", "icon", "description", "keywords", "shortcut",
            ],
            "indigo-chip",
        )
        + "<p style=\"margin-top:2.4mm\">Search matches labels, descriptions and keywords locally. "
        "Arrow keys move, Enter selects, Esc closes. <code class=\"inline\">shortcut_key=\"mod+k\"</code> "
        "opens it from anywhere on the page (<span class=\"sym\">⌘</span>K on macOS, Ctrl+K elsewhere). "
        "<code class=\"inline\">shortcut=\"⌘⇧Q\"</code> on an item simply displays that hint beside it.</p>"
    )
    menu_notes = (
        "<p><strong>Dropdown actions with a return value.</strong> "
        "<code class=\"inline\">stx.dropdown_menu(label, items, ...)</code> returns the chosen item's "
        "<code class=\"inline\">value</code> on the run it causes.</p>"
        + bullets(
            [
                "Items: strings, <code class=\"inline\">\"-\"</code> or <code class=\"inline\">{\"separator\": True}</code>, "
                "or dicts with <code class=\"inline\">label</code>, <code class=\"inline\">value</code>, "
                "<code class=\"inline\">icon</code>, <code class=\"inline\">shortcut</code>, <code class=\"inline\">destructive</code>, "
                "<code class=\"inline\">disabled</code>, <code class=\"inline\">checked</code>.",
                "Opening and keyboard navigation are local; choosing fires <code class=\"inline\">select</code>, "
                "reruns once, calls <code class=\"inline\">on_select(value)</code> and returns the value on that run.",
            ],
            "tight",
        )
    )
    kbd_notes = (
        "<p><strong>Show shortcuts, don't explain them.</strong> <code class=\"inline\">stx.kbd</code> turns "
        "tokens into keycaps.</p>"
        + chips(["mod+k", "shift+?", "enter", "esc", "alt+↑"], "lime-chip")
        + "<p style=\"margin-top:2.4mm\">Pass one string or a list; <code class=\"inline\">mod</code>, "
        "<code class=\"inline\">shift</code>, <code class=\"inline\">alt</code>, <code class=\"inline\">enter</code> "
        "and <code class=\"inline\">esc</code> are rendered as keys. Purely visual, zero reruns.</p>"
    )
    right = (
        right_head(
            "RECIPE 10 · SEE IT",
            "Search locally. Commit deliberately.",
            "The palette from the bundled AI chat example (Dracula theme), shown open over the page. The "
            "recipe's own palette uses the same component with a Nord theme and a <span class=\"sym\">⌘</span>K / Ctrl+K shortcut.",
        )
        + figure(
            "fig_palette.jpg",
            "Token search, grouped results, icons and keyboard footer. The overlay sits above the page; the "
            "script does not run until an item is selected.",
            tag="Fig. 10.1",
            tight=True,
        )
        + '<div class="grid g3 gap-3" style="margin-top:4mm">'
        + panel("command_palette", palette_notes)
        + panel("dropdown_menu", menu_notes)
        + panel("kbd", kbd_notes)
        + "</div>"
    )
    add_page("recipe-10-see", "RECIPE 10 · COMMAND PALETTE", right)


# ===========================================================================
# RECIPE 11 — AI CHAT
# ===========================================================================


def recipe_11() -> None:
    left = (
        recipe_head(
            "11",
            "AI · PROMPT CHIPS, THINKING BLOCKS & JSON",
            "An AI chat shell, minus the API key",
            "The hard part of an AI interface is not the call to a model — it is the chat shell around it. "
            "This recipe builds one with native <code class=\"inline\">st.chat_message</code> / "
            "<code class=\"inline\">st.chat_input</code> plus three stx pieces: prompt chips, a collapsible "
            "reasoning block and a JSON viewer.",
            (("1 rerun per prompt", "r1"), ("0 reruns to expand reasoning", "r0")),
        )
        + code_card(path="11_ai_chat.py", code_pt=6.85)
        + """
<div class="callout lime" style="margin-top:3.6mm">
  <span class="c-icon">AI</span>
  <div><strong>Swap <code class="inline">answer()</code> for your model.</strong> The dictionary lookup is a
    stand-in so the recipe runs offline. Keep the shapes — a user message, an assistant message, and an
    optional <code class="inline">reasoning</code> string — and the UI around your real call is already done.</div>
</div>
"""
    )
    add_page("recipe-11", "RECIPE 11 · AI CHAT SHELL", left)

    chips_notes = (
        "<p><strong>Suggested prompts with a return value.</strong> Each chip is a string or a dict with "
        "<code class=\"inline\">label</code>, <code class=\"inline\">value</code>, <code class=\"inline\">icon</code> "
        "and <code class=\"inline\">description</code>.</p>"
        "<p>Clicking fires the <code class=\"inline\">select</code> trigger: <strong>1 rerun</strong>, "
        "<code class=\"inline\">on_select(value)</code>, and the wrapper returns the value on that run. "
        "The recipe's callback appends the question and the canned answer to "
        "<code class=\"inline\">st.session_state[\"messages\"]</code>.</p>"
    )
    thinking_notes = (
        "<p><strong>A collapsible reasoning panel.</strong> "
        "<code class=\"inline\">stx.thinking_block(...)</code> folds chain-of-thought-style text behind a "
        "title row with status and timing.</p>"
        + bullets(
            [
                "<code class=\"inline\">status</code>: <code class=\"inline\">\"thinking\"</code> (animated indicator), "
                "<code class=\"inline\">\"done\"</code> or <code class=\"inline\">\"error\"</code>.",
                "<code class=\"inline\">elapsed_seconds</code> adds a duration badge; "
                "<code class=\"inline\">default_open</code> sets the initial fold.",
                "Expanding or collapsing is local React state — <strong>0 reruns</strong>.",
            ],
            "tight",
        )
    )
    json_notes = (
        "<p><strong>Inspect the conversation.</strong> <code class=\"inline\">stx.json_viewer(data, ...)</code> is a "
        "collapsible, syntax-coloured tree with a copy button.</p>"
        + bullets(
            [
                "The recipe nests it in a native <code class=\"inline\">st.expander</code> inside the chat-style "
                "transcript, so it stays out of the way until opened.",
                "<code class=\"inline\">expanded_depth</code> controls how many levels start open.",
                "<code class=\"inline\">max_height</code> scrolls long payloads; data must be JSON-serialisable.",
            ],
            "tight",
        )
    )
    right = (
        right_head(
            "RECIPE 11 · SEE IT",
            "A transcript that shows its work",
            "Captured with the Dracula theme: prompt chips at the top, user and assistant turns from native "
            "chat elements, and reasoning folded into a thinking block above each reply.",
        )
        + figure(
            "fig_aichat.jpg",
            "The chat shell in dark mode: suggestion chips, a thinking block with its duration badge, and the "
            "conversation state inspectable in the JSON viewer.",
            tag="Fig. 11.1",
        )
        + '<div class="grid g3 gap-3" style="margin-top:4mm">'
        + panel("prompt_chips", chips_notes)
        + panel("thinking_block", thinking_notes)
        + panel("json_viewer", json_notes)
        + "</div>"
    )
    add_page("recipe-11-see", "RECIPE 11 · AI CHAT SHELL", right)


# ===========================================================================
# RECIPE 12 — NATIVE MULTIPAGE
# ===========================================================================


def recipe_12() -> None:
    left = (
        recipe_head(
            "12",
            "APPS · NATIVE STREAMLIT MULTIPAGE",
            "Native multipage, with shared polish",
            "No custom router and no page registry: this is Streamlit's own <code class=\"inline\">st.navigation</code> "
            "and <code class=\"inline\">st.Page</code>. The shared script sets the theme once, paints the same "
            "chrome on every page, and lets <code class=\"inline\">nav.run()</code> execute the selected page script.",
            (("0 custom routing", "r0"), ("1 script per page", "rn")),
        )
        + code_card(path="12_multipage/app.py")
        + """
<div class="callout lime" style="margin-top:3.8mm">
  <span class="c-icon">▤</span>
  <div><strong>Chrome first, page second.</strong> <code class="inline">stx.setup(theme="nord")</code> and the
    theme controls live in <code class="inline">app.py</code>, before <code class="inline">st.navigation(...)</code>.
    Page scripts stay focused on their own content, and a theme picked on Home is still applied when you
    navigate to Analytics.</div>
</div>
"""
    )
    add_page("recipe-12", "RECIPE 12 · MULTIPAGE", left)

    rules = (
        '<div style="display:flex;gap:2.5mm;align-items:flex-start">'
        '<div style="flex:1">'
        + panel(
            "Layout of a multipage app",
            "<p><code class=\"inline\">app.py</code> is the entry point you run. "
            "<code class=\"inline\">app_pages/</code> holds one plain Streamlit script per page — "
            "<strong>not</strong> <code class=\"inline\">pages/</code>, which would trigger Streamlit's legacy "
            "auto-discovery. Give every <code class=\"inline\">st.Page</code> a unique "
            "<code class=\"inline\">url_path</code> (<code class=\"inline\">home</code>, "
            "<code class=\"inline\">analytics</code>, <code class=\"inline\">settings</code>); mark one as "
            "<code class=\"inline\">default=True</code>.</p>",
            cls="soft",
        ).replace('class="panel soft"', 'class="panel soft" style="padding:3.4mm 3.8mm 3.6mm"')
        + "</div></div>"
    )
    right = (
        right_head(
            "RECIPE 12 · SEE IT",
            "Three pages, one design system",
            "Home and Analytics from the recipe running in Chromium. The top navigation, the picker and the "
            "toggle are drawn once in <code class=\"inline\">app.py</code>; each page script supplies only its content.",
        )
        + '<div class="shot-pair">'
        + figure(
            "fig_multipage_home.jpg",
            caption_html="<strong>Home</strong> — workspace name committed through <code class=\"inline\">stx.input</code>, "
            "then three metric cards.",
            tag="Home",
        )
        + figure(
            "fig_multipage_analytics.jpg",
            caption_html="<strong>Analytics</strong> — the workspace name arrives via shared "
            "<code class=\"inline\">st.session_state</code>; a client-side DataGrid renders the rows.",
            tag="Analytics",
        )
        + "</div>"
        + f'<div style="margin-top:3.4mm">{code_card(path="12_multipage/app_pages/analytics.py", compact=True)}</div>'
        + f'<div style="margin-top:3.4mm">{rules}</div>'
    )
    add_page("recipe-12-see", "RECIPE 12 · MULTIPAGE", right)


# ===========================================================================
# RECIPE 13 — FASTAPI MOUNT
# ===========================================================================


def recipe_13() -> None:
    left = (
        recipe_head(
            "13",
            "DEPLOYMENT · FASTAPI + STREAMLIT, ONE ORIGIN",
            "Your API and your app, one origin",
            "Serve REST endpoints and the Streamlit page from one process — <strong>either framework can own "
            "<code class=\"inline\">/</code></strong>. <code class=\"inline\">api.py</code> mounts the page under "
            "FastAPI; <code class=\"inline\">asgi_app.py</code> mounts FastAPI under a plain "
            "<code class=\"inline\">st.App</code>. Mounting is symmetric in streamlit-stx 1.5.2 — Streamlit "
            "stays batteries-included for the UI; FastAPI adds the product-scale API seam.",
            (("1 origin", "r0"), ("1 lifespan", "rn")),
        )
        + code_card(
            path="13_fastapi/api.py",
            meta="A · FastAPI owns / · 33 lines",
        )
        + """
<div class="callout lime" style="margin-top:3.8mm">
  <span class="c-icon">↔</span>
  <div><strong>B · Swap the parent — <code class="inline">asgi_app.py</code>.</strong> Define the same
    <code class="inline">api</code> and routes, then use plain <code class="inline">st.App</code> (not
    <code class="inline">stx.App</code>) so <code class="inline">streamlit run asgi_app.py</code> discovers it.
    stx adds <code class="inline">.mount()</code>, <code class="inline">standard_routes()</code> (adds
    <code class="inline">/healthz</code>) and <code class="inline">standard_middleware()</code>; mount FastAPI last.</div>
</div>
"""
        + f'<div style="margin-top:3.2mm">{code_card(path="13_fastapi/asgi_app.py", start=24, end=34, compact=True)}</div>'
    )
    add_page("recipe-13", "RECIPE 13 · FASTAPI MOUNT", left)

    run_panel = panel(
        "Run either topology",
        terminal(
            [
                terminal_line('pip install "streamlit-stx[app]"'),
                terminal_line("uvicorn api:api --port 8501", "FastAPI parent"),
                terminal_line("streamlit run asgi_app.py", "Streamlit parent"),
                terminal_line("curl localhost:8501/api/health"),
            ],
            head="shell",
        )
        + "<p style=\"margin-top:2.2mm\">FastAPI and uvicorn are optional extras; "
        "<code class=\"inline\">/docs</code> lists the API.</p>",
    )
    cloud_panel = panel(
        "On Community Cloud: /~/+/docs",
        bullets(
            [
                "Cloud proxies under <code class=\"inline\">/~/+/</code>: Swagger UI is "
                "<code class=\"inline\">https://&lt;app&gt;.streamlit.app/~/+/docs</code> (root "
                "<code class=\"inline\">/docs</code> is Cloud's shell). Since 1.2.0 both mount topologies attach "
                "<code class=\"inline\">CloudProxyMiddleware</code> automatically, so stock /docs, "
                "OAuth2/<code class=\"inline\">HTTPBearer</code> and <em>Try it out</em> work under "
                "<code class=\"inline\">/~/+/docs</code>; manual prefix is only for custom docs HTML.",
                "Product-scale: Streamlit state is per process (sticky sessions + external store for replicas); "
                "auth, DB and ops stay yours. Guide: <code class=\"inline\">docs/product-scale-fastapi.md</code>.",
            ],
            "tight",
        ),
    )
    right = (
        right_head(
            "RECIPE 13 · SEE IT",
            "Same port, two personalities",
            "The Streamlit page at <code class=\"inline\">/</code> with the theme picker, a metric card and a "
            "bento tile — served from the same process that answers <code class=\"inline\">/api/health</code> and "
            "<code class=\"inline\">/api/items</code>, whichever parent owns <code class=\"inline\">/</code>.",
        )
        + figure(
            "fig_fastapi_mounted.jpg",
            caption_html="The mounted page script (<code class=\"inline\">app.py</code>) in Nord. Its layout is ordinary "
            "Streamlit + stx; nothing about it mentions FastAPI.",
            tag="Fig. 13.1",
        )
        + f'<div style="margin-top:3mm">{code_card(path="13_fastapi/app.py", compact=True)}</div>'
        + f'<div class="grid g2 gap-3 align-start" style="margin-top:3mm">{run_panel}{cloud_panel}</div>'
    )
    add_page("recipe-13-see", "RECIPE 13 · FASTAPI MOUNT", right)


# ===========================================================================
# RECIPE 14 — DEBUG + RERUN CHEAT SHEET
# ===========================================================================


def recipe_14() -> None:
    sample_json = """<span class="jp">{</span>
  <span class="jk">"streamlit_stx"</span><span class="jp">:</span> <span class="js">"1.5.2"</span><span class="jp">,</span>
  <span class="jk">"streamlit"</span><span class="jp">:</span> <span class="js">"1.69.0"</span><span class="jp">,</span>
  <span class="jk">"themes"</span><span class="jp">:</span> <span class="jn">66</span><span class="jp">,</span>
  <span class="jk">"run_counter"</span><span class="jp">:</span> <span class="jn">3</span><span class="jp">,</span>
  <span class="jk">"setup"</span><span class="jp">:</span> <span class="jp">{</span><span class="jk">"theme"</span><span class="jp">:</span> <span class="js">"nord"</span><span class="jp">,</span> <span class="jk">"persist"</span><span class="jp">:</span> <span class="jn">true</span><span class="jp">,</span> …<span class="jp">}</span><span class="jp">,</span>
  <span class="jk">"components"</span><span class="jp">:</span> <span class="jp">{</span>
    <span class="jk">"_stx_input_name"</span><span class="jp">:</span> <span class="jp">{</span>
      <span class="jk">"kind"</span><span class="jp">:</span> <span class="js">"input"</span><span class="jp">,</span>
      <span class="jk">"state"</span><span class="jp">:</span> <span class="jp">{</span><span class="jk">"value"</span><span class="jp">:</span> <span class="js">"Ada"</span><span class="jp">}</span>
    <span class="jp">}</span>
  <span class="jp">}</span>
<span class="jp">}</span>"""
    left = (
        recipe_head(
            "14",
            "OPERATIONS · DEBUG(), RAW STATE & RERUN COSTS",
            "Debug what Python actually sees",
            "<code class=\"inline\">stx.debug()</code> is one line that renders an expander and returns the same "
            "information as a dict: versions, setup config, theme count, the run counter, and the raw tool "
            "state Python holds for each mounted component.",
            (("0 hidden state", "r0"), ("1 line to inspect", "rn")),
        )
        + code_card(path="14_debug.py")
        + '<div class="grid two-56 gap-3 align-start" style="margin-top:3.8mm">'
        + f'<div class="json-card" style="font-size:6.35pt;line-height:1.52">{sample_json}</div>'
        + panel(
            "Reading the shape",
            bullets(
                [
                    "<code class=\"inline\">setup</code> is what <code class=\"inline\">stx.setup()</code> stored — "
                    "<code class=\"inline\">setup_state()</code> returns it without rendering.",
                    "<code class=\"inline\">run_counter</code> mirrors the session's script-run counter; "
                    "<code class=\"inline\">rerun_badge</code> is the visible version.",
                    "<code class=\"inline\">components</code> maps each V2 state key (for example "
                    "<code class=\"inline\">_stx_input_name</code>) to its kind and current state. An input shows "
                    "nothing until a browser commit arrives.",
                ],
                "tight",
            ),
        )
        + "</div>"
        + '<div class="grid g2 gap-4 align-start" style="margin-top:3.6mm">'
        + panel(
            "Four ways to look inside",
            kv_table(
                ["Call", "Renders", "Returns"],
                [
                    ("<code class=\"inline\">stx.debug()</code>", "Expander", "Same dict"),
                    ("<code class=\"inline\">stx.setup_state()</code>", "—", "Stored setup"),
                    ("<code class=\"inline\">stx.rerun_badge()</code>", "Badge", "Run count"),
                    ("<code class=\"inline\">st.session_state[\"_stx_input_name\"]</code>", "—", "Raw state"),
                ],
                cls="tight",
            ),
        )
        + panel(
            "When the output surprises you",
            bullets(
                [
                    "A component is missing from <code class=\"inline\">components</code>: it has not committed yet — inputs commit on blur or Enter, <code class=\"inline\">filter_bar</code> on Apply.",
                    "A key changes between runs: pass an explicit <code class=\"inline\">key=</code>; auto keys derive from the state and trigger signature.",
                    "Sharing a bug report? The dict is JSON-serialisable: versions, theme count, setup, run counter and raw components.",
                ],
                "tight",
            ),
        )
        + "</div>"
    )
    add_page("recipe-14", "RECIPE 14 · DEBUG & RERUN COSTS", left)

    def cost(label: str) -> str:
        cls = {"0 reruns": "zero", "1 rerun": "one"}.get(label, "multi")
        return f'<span class="cost-badge {cls}">{label}</span>'

    rows_html = ""
    for group, items in [
        (
            "Browser-only — 0 reruns",
            [
                ("Switch theme in theme_picker / theme_toggle, incl. System (no on_change)", "0 reruns", "localStorage"),
                ("Open or close dialog, sheet, popover, tooltip", "0 reruns", "Radix state"),
                ("Dismiss a dialog with Esc or overlay click", "0 reruns", "Closes locally"),
                ("Type in input / textarea (live=False)", "0 reruns", "Draft until blur / Enter"),
                ("Draft filters in filter_bar", "0 reruns", "Draft until Apply"),
                ("Client data_grid: sort, filter, change page", "0 reruns", "TanStack Table"),
                ("Search command_palette, navigate arrows / Esc", "0 reruns", "Local filtering"),
                ("Expand or collapse thinking_block", "0 reruns", "Local state"),
                ("Toast display and auto-dismiss", "0 reruns", "One mount, then gone"),
            ],
        ),
        (
            "Commits to Python — 1 rerun each",
            [
                ("button click (and empty_state action)", "1 rerun", "Trigger"),
                ("input / textarea commit (or every keystroke with live=True)", "1 rerun", "Value commit"),
                ("select, combobox, switch, checkbox, slider, number_input", "1 rerun", "Stateful control"),
                ("checkbox_group, radio_group, toggle_group, date_picker", "1 rerun", "Stateful control"),
                ("tabs selection, accordion section", "1 rerun", "Returns selection"),
                ("filter_bar Apply or Reset", "1 rerun", "All changed fields together"),
                ("Client data_grid: Apply selection or row click", "1 rerun", "Each action once"),
                ("Server data_grid: change page", "1 rerun", "Python fetches slice"),
                ("command_palette / dropdown_menu select, prompt_chips click", "1 rerun", "Returns value"),
                ("dialog confirm or cancel (returns \"confirm\" / \"cancel\")", "1 rerun", "Decision only"),
                ("theme_picker / theme_toggle with on_change", "1 rerun", "Callback fires"),
            ],
        ),
        (
            "Display-only — no reruns of their own",
            [
                ("metric_card, bento_grid, card, badge, alert, avatar", "0 reruns", "Re-render on parent run"),
                ("progress, kbd, skeleton, separator, json_viewer", "0 reruns", "Display only"),
                ("rerun_badge, toast, thinking_block", "0 reruns", "No callbacks"),
            ],
        ),
    ]:
        rows_html += f'<tr class="group-row"><td colspan="3">{group}</td></tr>'
        for label, c, note in items:
            rows_html += f'<tr><td>{label}</td><td class="cost">{cost(c)}</td><td class="commit">{note}</td></tr>'
    table = (
        '<table class="cheat-table"><thead><tr><th>Action</th><th>Cost</th><th>Where the state lives</th></tr></thead>'
        f"<tbody>{rows_html}</tbody></table>"
    )
    right = (
        right_head(
            "RECIPE 14 · KEEP THE RECEIPT",
            "The rerun cheat sheet",
            "What actually triggers a Streamlit rerun in streamlit-stx 1.5.2 — the rules behind every pill in "
            "this book. These are the behaviours the real-browser E2E suite asserts, not estimates.",
            (("Measured in Chromium", "rn"),),
        )
        + table
        + '<div class="callout plain" style="margin-top:3.4mm">'
        '<span class="c-icon">i</span>'
        "<div><strong>The rule behind the table:</strong> a rerun happens when a value commits to Python "
        "(state change or trigger). Cosmetic, draft and overlay state stays in the browser. Server-side "
        "paging and callback forms of theme controls opt into a rerun because Python has work to do.</div>"
        "</div>"
    )
    add_page("recipe-14-see", "RECIPE 14 · DEBUG & RERUN COSTS", right)
