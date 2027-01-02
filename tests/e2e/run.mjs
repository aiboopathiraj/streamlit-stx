#!/usr/bin/env node
/**
 * Real-browser end-to-end checks for streamlit-stx.
 *
 * What it does:
 *   1. Starts the plain Streamlit fixture (`tests/e2e/app.py`) with
 *      `python -m streamlit run` on a free port.
 *   2. Starts the `stx.App` fixture (`tests/e2e/app_stx.py`) with uvicorn
 *      because `streamlit run` does not auto-detect `stx.App` subclasses.
 *   3. Drives both with Playwright (cached "Chrome for Testing" or
 *      STX_CHROME_PATH) and asserts behaviour, rerun counts, theming,
 *      DataGrid modes, FilterBar commits, toasts, accessibility (axe-core)
 *      and zero console/page errors.
 *
 * Usage (from the repo root, with the dev venv installed):
 *   node tests/e2e/run.mjs
 *
 * Optional environment:
 *   STX_CHROME_PATH   path to a Chromium/Chrome executable
 *   STX_PYTHON        Python interpreter (default: .venv/bin/python)
 *   STX_E2E_HEADFUL=1 show the browser
 */
import { spawn } from "node:child_process"
import fs from "node:fs"
import net from "node:net"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, "../..")
const frontendDir = path.join(repoRoot, "src/stx/frontend")
const requireFrontend = createRequire(path.join(frontendDir, "package.json"))
const { chromium } = requireFrontend("playwright-core")
const axeSource = fs.readFileSync(
  path.join(frontendDir, "node_modules/axe-core/axe.min.js"),
  "utf8",
)

const python =
  process.env.STX_PYTHON ||
  (fs.existsSync(path.join(repoRoot, ".venv/bin/python"))
    ? path.join(repoRoot, ".venv/bin/python")
    : "python3")

const CHROME_CANDIDATES = [
  process.env.STX_CHROME_PATH,
  "/Users/boopathiraj/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/opt/google/chrome/chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean)

const EXPECTED_KINDS = [
  "accordion",
  "alert",
  "alert_dialog",
  "avatar",
  "badge",
  "bento_card",
  "bento_grid",
  "bouncing_image",
  "button",
  "card",
  "checkbox",
  "checkbox_group",
  "combobox",
  "command_palette",
  "cookie_manager",
  "data_grid",
  "date_picker",
  "dialog",
  "dropdown_menu",
  "empty_state",
  "filter_bar",
  "input",
  "json_viewer",
  "kbd",
  "link_button",
  "metric_card",
  "number_input",
  "popover",
  "progress",
  "prompt_chips",
  "radio_group",
  "rerun_badge",
  "select",
  "separator",
  "sheet",
  "skeleton",
  "slider",
  "stepper",
  "switch",
  "tabs",
  "textarea",
  "theme_picker",
  "theme_toggle",
  "thinking_block",
  "toaster",
  "toggle_group",
  "tooltip",
]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function expect(cond, message) {
  if (!cond) throw new Error(message)
}

const results = []

async function scenario(name, fn) {
  try {
    await fn()
    results.push({ name, ok: true })
    console.log(`  \u2713 ${name}`)
  } catch (error) {
    results.push({ name, ok: false, error: error.message })
    console.error(`  \u2717 ${name}\n      ${String(error.message).split("\n").join("\n      ")}`)
  }
}

  const assertOverlayAppVisible = async (page, label) => {
    const layout = await page.evaluate(() => {
      const app = document.querySelector('[data-testid="stApp"]')
      const bodyStyle = getComputedStyle(document.body)
      return {
        appHeight: app ? app.getBoundingClientRect().height : 0,
        bodyPosition: bodyStyle.position,
        scrollLocked: document.body.hasAttribute("data-scroll-locked"),
      }
    })
    expect(
      layout.appHeight > 400,
      `${label}: Streamlit app collapsed behind overlay (height=${layout.appHeight}, bodyPosition=${layout.bodyPosition})`,
    )
    expect(
      layout.bodyPosition !== "relative",
      `${label}: body became position:relative while the overlay was open`,
    )
  }

async function waitUntil(fn, desc, timeout = 15000, interval = 120) {
  const started = Date.now()
  let lastError = null
  while (Date.now() - started < timeout) {
    try {
      const value = await fn()
      if (value) return value
    } catch (error) {
      lastError = error
    }
    await sleep(interval)
  }
  throw new Error(
    `Timed out after ${timeout}ms waiting for ${desc}${lastError ? ` (last error: ${lastError.message})` : ""}`,
  )
}

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.once("error", reject)
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address()
      srv.close(() => resolve(port))
    })
  })
}

const children = []
const serverLogs = new Map()

function startProcess(name, args) {
  const child = spawn(python, args, {
    cwd: repoRoot,
    env: { ...process.env, PYTHONUNBUFFERED: "1", STREAMLIT_BROWSER_GATHER_USAGE_STATS: "false" },
    stdio: ["ignore", "pipe", "pipe"],
  })
  let log = ""
  const append = (chunk) => {
    log += chunk.toString()
    if (log.length > 30000) log = log.slice(-30000)
  }
  child.stdout.on("data", append)
  child.stderr.on("data", append)
  child.on("exit", (code, signal) => {
    append(`\n[${name}] exited code=${code} signal=${signal}\n`)
  })
  children.push({ name, child })
  serverLogs.set(name, () => log)
  return child
}

async function stopProcess(name) {
  const entry = children.find((c) => c.name === name)
  if (!entry || entry.child.exitCode !== null) return
  entry.child.kill("SIGTERM")
  await Promise.race([
    new Promise((resolve) => entry.child.once("exit", resolve)),
    sleep(2000),
  ])
  if (entry.child.exitCode === null) entry.child.kill("SIGKILL")
}

async function waitForHttp(url, timeout = 40000) {
  await waitUntil(
    async () => {
      try {
        const res = await fetch(url)
        return res.ok
      } catch {
        return false
      }
    },
    `HTTP ${url}`,
    timeout,
    200,
  )
}

function watchPage(page, label) {
  const errors = []
  page.setDefaultTimeout(8000)
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`[${label}] console.error: ${msg.text().slice(0, 400)}`)
  })
  page.on("pageerror", (error) => errors.push(`[${label}] pageerror: ${error.message}`))
  return errors
}

async function readState(page) {
  return page.evaluate(() => {
    const el = document.querySelector("[data-e2e-state]")
    if (!el) return null
    try {
      return JSON.parse(el.textContent || "")
    } catch {
      return null
    }
  })
}

async function waitState(page, predicate, desc, timeout = 15000) {
  return waitUntil(
    async () => {
      const state = await readState(page)
      return state && predicate(state) ? state : false
    },
    desc,
    timeout,
  )
}

async function rootThemes(page) {
  return page
    .locator("[data-stx-root]")
    .evaluateAll((els) => [...new Set(els.map((el) => el.getAttribute("data-stx-theme") || ""))].sort())
}

async function waitThemes(page, expected, desc) {
  return waitUntil(async () => {
    const themes = await rootThemes(page)
    return themes.length === 1 && themes[0] === expected
  }, desc || `all kit roots to use theme ${expected}`)
}

async function nativeIsDark(page) {
  return page.evaluate(() => {
    const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(getComputedStyle(document.body).backgroundColor)
    if (!match) return null
    const [r, g, b] = match.slice(1, 4).map(Number)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128
  })
}

async function waitNativeMode(page, dark, desc, timeout = 8000) {
  return waitUntil(async () => (await nativeIsDark(page)) === dark, desc, timeout, 100)
}

async function nativeSelection(page) {
  return page.evaluate(() => {
    const raw = localStorage.getItem(`stActiveTheme-${location.pathname}-v2`)
    if (raw === null) return null
    try {
      return JSON.parse(raw)
    } catch {
      return raw
    }
  })
}

async function nativeMenuVisible(page) {
  return page.evaluate(() => document.querySelector('[data-testid="stMainMenuPopover"]') !== null)
}

const sameState = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function chromeExecutable() {
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate && fs.existsSync(candidate)) return candidate
  }
  const bundled = chromium.executablePath()
  if (bundled && fs.existsSync(bundled)) return bundled
  throw new Error(
    "No Chromium/Chrome executable found. Set STX_CHROME_PATH or run `pnpm exec playwright install chromium` in src/stx/frontend.",
  )
}

async function runAxe(page, { colorContrast = false } = {}) {
  if (!(await page.evaluate(() => Boolean(window.axe)))) {
    await page.addScriptTag({ content: axeSource })
  }
  return page.evaluate(async (enableContrast) => {
    const result = await window.axe.run(document, {
      rules: {
        "color-contrast": { enabled: enableContrast },
        // Streamlit's own skip link/headers live outside component shadow roots;
        // page-level landmark rules are framework chrome, not kit markup.
        region: { enabled: false },
      },
    })
    return {
      violations: result.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.slice(0, 6).map((n) => `${JSON.stringify(n.target)} :: ${n.html.slice(0, 140)}`),
      })),
    }
  }, colorContrast)
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const artifactsDir = path.join(__dirname, "artifacts")
fs.mkdirSync(artifactsDir, { recursive: true })

const streamlitPort = await freePort()
const appPort = await freePort()
const multipagePort = await freePort()
const base = `http://127.0.0.1:${streamlitPort}`
const appBase = `http://127.0.0.1:${appPort}`
const multipageBase = `http://127.0.0.1:${multipagePort}`
let browser

try {
  console.log(`Starting Streamlit fixture on ${base} ...`)
  startProcess("streamlit", [
    "-m",
    "streamlit",
    "run",
    "tests/e2e/app.py",
    "--server.port",
    String(streamlitPort),
    "--server.address",
    "127.0.0.1",
    "--server.headless",
    "true",
    "--browser.gatherUsageStats",
    "false",
  ])
  console.log(`Starting stx.App fixture on ${appBase} ...`)
  startProcess("uvicorn", [
    "-m",
    "uvicorn",
    "app_stx:app",
    "--app-dir",
    "tests/e2e",
    "--host",
    "127.0.0.1",
    "--port",
    String(appPort),
    "--log-level",
    "warning",
  ])
  console.log(`Starting multipage FastAPI example on ${multipageBase} ...`)
  startProcess("multipage", [
    "-m",
    "uvicorn",
    "examples.multipage.api:api",
    "--host",
    "127.0.0.1",
    "--port",
    String(multipagePort),
    "--log-level",
    "warning",
  ])

  await waitForHttp(`${base}/_stcore/health`)
  await waitForHttp(`${appBase}/healthz`)
  await waitForHttp(`${multipageBase}/healthz`)
  console.log("Servers ready. Launching browser ...\n")

  browser = await chromium.launch({
    executablePath: chromeExecutable(),
    headless: process.env.STX_E2E_HEADFUL !== "1",
  })

  // -------------------------------------------------------------------------
  // Scenario: every bundled component kind mounts (?suite=all)
  // -------------------------------------------------------------------------
  await scenario("all 47 component kinds render without errors (?suite=all)", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } })
    const page = await context.newPage()
    const errors = watchPage(page, "all")
    await page.goto(`${base}/?suite=all`, { waitUntil: "domcontentloaded" })
    await waitUntil(
      async () => (await page.locator("[data-stx-kind]").count()) >= EXPECTED_KINDS.length,
      `all ${EXPECTED_KINDS.length} kit roots to mount`,
      30000,
    )
    const kinds = await page
      .locator("[data-stx-kind]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-stx-kind")))
    const unique = [...new Set(kinds)].sort()
    expect(
      kinds.length === EXPECTED_KINDS.length,
      `expected ${EXPECTED_KINDS.length} roots, got ${kinds.length}: ${unique.join(", ")}`,
    )
    const missing = EXPECTED_KINDS.filter((kind) => !unique.includes(kind))
    const extra = unique.filter((kind) => !EXPECTED_KINDS.includes(kind))
    expect(missing.length === 0 && extra.length === 0, `kind mismatch missing=[${missing}] extra=[${extra}]`)
    expect((await page.locator("[data-stx-error]").count()) === 0, "a component rendered the error boundary")
    expect(
      (await page.locator('[role="alert"]').filter({ hasText: "Unknown streamlit-stx" }).count()) === 0,
      "an unknown-kind alert was rendered",
    )
    await waitThemes(page, "nord")
    const toast = page.locator("[data-stx-toast]").first()
    await toast.waitFor({ state: "visible", timeout: 5000 })
    expect((await toast.textContent()).includes("All kinds rendered"), "toast description missing in all suite")
    expect(
      (await page.locator('[data-stx-key="_stx_card_all_card"]').textContent()).includes("Card"),
      "card content missing",
    )
    expect(
      (await page.locator('[data-stx-key="_stx_tabs_all_tabs"]').textContent()).includes("One"),
      "tabs content missing",
    )
    await sleep(400)
    expect(errors.length === 0, errors.join("\n"))
    await page.screenshot({ path: path.join(artifactsDir, "all-kinds.png"), fullPage: false })
    await context.close()
  })

  // -------------------------------------------------------------------------
  // Scenario: border customization on card-like components (?suite=borders)
  // -------------------------------------------------------------------------
  await scenario("border=False removes card chrome across themes and components", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } })
    const page = await context.newPage()
    const errors = watchPage(page, "borders")
    await page.goto(`${base}/?suite=borders`, { waitUntil: "domcontentloaded" })
    await waitUntil(
      async () => (await page.locator("[data-stx-kind]").count()) >= 22,
      "all border-customization roots to mount",
      30000,
    )
    await waitThemes(page, "nord")
    const readChrome = async (selector, useParent = false) =>
      page.locator(selector).first().evaluate((el, parent) => {
        const target = (parent ? el.parentElement : el)
        if (!target) throw new Error("border target missing")
        const style = getComputedStyle(target)
        return {
          border: style.borderTopColor,
          borderWidth: style.borderTopWidth,
          borderStyle: style.borderTopStyle,
          shadow: style.boxShadow,
          bg: style.backgroundColor,
        }
      }, useParent)
    const pairs = [
      ["card", '[data-stx-key="_stx_card_border_card"] [data-stx-card]', '[data-stx-key="_stx_card_border_card_flat"] [data-stx-card]', false],
      ["metric_card", '[data-stx-key="_stx_metric_card_border_metric"] [data-stx-metric-card]', '[data-stx-key="_stx_metric_card_border_metric_flat"] [data-stx-metric-card]', false],
      ["alert", '[data-stx-key="_stx_alert_border_alert"] [data-stx-alert]', '[data-stx-key="_stx_alert_border_alert_flat"] [data-stx-alert]', false],
      ["empty_state", '[data-stx-key="_stx_empty_state_border_empty"] [data-stx-empty-state]', '[data-stx-key="_stx_empty_state_border_empty_flat"] [data-stx-empty-state]', false],
      ["bento_grid", '[data-stx-key="_stx_bento_grid_border_grid"] [data-stx-bento-grid] > div > div', '[data-stx-key="_stx_bento_grid_border_grid_flat"] [data-stx-bento-grid] > div > div', false],
      ["bento_card", '[data-stx-key="_stx_bento_card_border_bento"] .group', '[data-stx-key="_stx_bento_card_border_bento_flat"] .group', false],
      ["data_grid", '[data-stx-key="_stx_data_grid_border_table"] [data-stx-datagrid]', '[data-stx-key="_stx_data_grid_border_table_flat"] [data-stx-datagrid]', false],
      ["json_viewer", '[data-stx-key="_stx_json_viewer_border_json"] [data-stx-json-viewer]', '[data-stx-key="_stx_json_viewer_border_json_flat"] [data-stx-json-viewer]', false],
      ["accordion", '[data-stx-key="_stx_accordion_border_accordion"] [data-stx-accordion-item]', '[data-stx-key="_stx_accordion_border_accordion_flat"] [data-stx-accordion-item]', true],
      ["thinking_block", '[data-stx-key="_stx_thinking_block_border_thinking"] [data-stx-thinking-block]', '[data-stx-key="_stx_thinking_block_border_thinking_flat"] [data-stx-thinking-block]', false],
      ["filter_bar", '[data-stx-key="_stx_filter_bar_border_filter"] [data-stx-filterbar]', '[data-stx-key="_stx_filter_bar_border_filter_flat"] [data-stx-filterbar]', false],
    ]
    const shadowed = new Set(["card", "metric_card", "bento_grid", "bento_card", "data_grid", "filter_bar"])
    const hasVisibleShadow = (shadow) =>
      shadow !== "none" &&
      shadow.replace(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px/g, "").replace(/[,\s]/g, "") !== ""
    for (const [name, borderedSel, flatSel, parent] of pairs) {
      const bordered = await readChrome(borderedSel, parent)
      const flat = await readChrome(flatSel, parent)
      expect(
        bordered.borderWidth !== "0px" && bordered.borderStyle !== "none",
        `${name}: border=True must paint a real border (width=${bordered.borderWidth}, style=${bordered.borderStyle}, color=${bordered.border})`,
      )
      if (shadowed.has(name)) {
        expect(
          hasVisibleShadow(bordered.shadow),
          `${name}: border=True should keep its card shadow (got ${bordered.shadow})`,
        )
      }
      expect(
        flat.border === "rgba(0, 0, 0, 0)" && bordered.border !== flat.border,
        `${name}: border=False should be transparent (bordered=${bordered.border}, flat=${flat.border})`,
      )
      expect(
        !hasVisibleShadow(flat.shadow),
        `${name}: border=False should remove shadow (got ${flat.shadow})`,
      )
    }
    const metricFlat = await readChrome('[data-stx-key="_stx_metric_card_border_metric_flat"] [data-stx-metric-card]')
    expect(metricFlat.bg === "rgba(0, 0, 0, 0)", `metric_card border=False should be transparent (got ${metricFlat.bg})`)
    const bentoGridFlat = await page
      .locator('[data-stx-key="_stx_bento_grid_border_grid_flat"] [data-stx-bento-grid] > div > div')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).borderTopColor))
    expect(
      bentoGridFlat.length === 2 && bentoGridFlat[0] === "rgba(0, 0, 0, 0)" && bentoGridFlat[1] !== "rgba(0, 0, 0, 0)",
      `bento_grid per-item border override failed: ${JSON.stringify(bentoGridFlat)}`,
    )
    await sleep(300)
    expect(errors.length === 0, errors.join("\n"))
    await page.screenshot({ path: path.join(artifactsDir, "borders.png"), fullPage: true })
    await context.close()
  })

  // -------------------------------------------------------------------------
  // System / explicit theme behaviour against native Streamlit chrome
  // -------------------------------------------------------------------------
  await scenario("explicit light stx theme forces native chrome light under a dark OS, even when native was pinned Dark", async () => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      colorScheme: "dark",
    })
    const page = await context.newPage()
    const errors = watchPage(page, "theme-force-light")
    await page.addInitScript(() => {
      localStorage.setItem(
        `stActiveTheme-${location.pathname}-v2`,
        JSON.stringify("Dark"),
      )
    })
    await page.goto(`${base}/?suite=interact`, { waitUntil: "domcontentloaded" })
    await page.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 25000 })
    await waitThemes(page, "nord")
    await waitState(page, (s) => s.runs === 1, "theme force light initial state")
    await waitNativeMode(page, false, "native chrome forced light for explicit nord under dark OS")
    await waitUntil(
      async () => (await nativeSelection(page)) === "System",
      "pinned native Dark selection to reset to System",
    )
    expect(!(await nativeMenuVisible(page)), "native main menu popover stayed open after the System reset")

    // OS flips light then back to dark: the explicit stx theme must keep native light.
    await page.emulateMedia({ colorScheme: "light" })
    await sleep(400)
    await waitNativeMode(page, false, "native chrome stays light after OS flips to light")
    await page.emulateMedia({ colorScheme: "dark" })
    await sleep(500)
    await waitNativeMode(page, false, "native chrome stays light after OS flips back to dark")
    await waitThemes(page, "nord")
    await sleep(300)
    expect((await readState(page)).runs === 1, "forced native theme sync caused a rerun")
    expect(errors.length === 0, errors.join("\n"))
    await context.close()
  })

  await scenario("explicit dark stx theme forces native chrome dark under a light OS and System follows OS live via window.stx", async () => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      colorScheme: "light",
    })
    const page = await context.newPage()
    const errors = watchPage(page, "theme-force-dark")
    await page.goto(`${base}/?suite=auto`, { waitUntil: "domcontentloaded" })
    await page.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 25000 })
    await waitThemes(page, "light")
    const before = await waitState(page, (s) => s.runs === 1, "theme force dark initial state")
    await waitNativeMode(page, false, "default explicit light forces native light")

    await page.locator("[data-stx-theme-picker-trigger]").click()
    await page.locator("[data-stx-theme-search]").fill("dracula")
    await waitUntil(
      async () => (await page.locator("[data-stx-theme-option]").count()) === 1,
      "theme search to filter to dracula",
    )
    await page.locator('[data-stx-theme-option="dracula"]').click()
    await waitThemes(page, "dracula")
    await waitNativeMode(page, true, "native chrome forced dark for explicit dracula under light OS")

    // OS flips dark then back to light: explicit dracula must stay dark.
    await page.emulateMedia({ colorScheme: "dark" })
    await sleep(400)
    await waitNativeMode(page, true, "native chrome stays dark after OS flips to dark")
    await page.emulateMedia({ colorScheme: "light" })
    await sleep(500)
    await waitNativeMode(page, true, "native chrome stays dark after OS flips back to light")

    // Reserved system selector via the JavaScript API follows the OS live.
    await page.evaluate(() => window.stx.setTheme("system"))
    await waitThemes(page, "light", "stx components follow OS light in system mode")
    await waitNativeMode(page, false, "native chrome follows OS light in system mode")
    await page.emulateMedia({ colorScheme: "dark" })
    await waitThemes(page, "dark", "stx components follow OS dark in system mode")
    await waitNativeMode(page, true, "native chrome follows OS dark in system mode")
    await page.emulateMedia({ colorScheme: "light" })
    await waitThemes(page, "light", "stx components follow OS light again in system mode")
    await waitNativeMode(page, false, "native chrome follows OS light again in system mode")
    expect(
      (await page.evaluate(() => localStorage.getItem("stx-theme"))) === "system",
      "system selector was not stored verbatim",
    )
    await sleep(400)
    expect(sameState(before, await readState(page)), "theme and native syncing caused a rerun")
    expect(errors.length === 0, errors.join("\n"))
    await context.close()
  })

  await scenario("System picker row and toggle follow the OS live with 0 reruns", async () => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      colorScheme: "light",
    })
    const page = await context.newPage()
    const errors = watchPage(page, "theme-system-ui")
    await page.goto(`${base}/?suite=auto`, { waitUntil: "domcontentloaded" })
    await page.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 25000 })
    await waitThemes(page, "light")
    const before = await waitState(page, (s) => s.runs === 1, "theme system UI initial state")
    const trigger = page.locator("[data-stx-theme-picker-trigger]")

    await trigger.click()
    await page.locator("[data-stx-theme-search]").waitFor({ state: "visible", timeout: 5000 })
    expect(
      (await page.locator("[data-stx-theme-option]").count()) === 67,
      "picker should show 66 themes plus the System row",
    )
    const systemRow = page.locator('[data-stx-theme-option="system"]')
    expect((await systemRow.getAttribute("aria-pressed")) === "false", "System row should start inactive")

    // The System row is hidden while searching or filtering by source.
    await page.locator("[data-stx-theme-search]").fill("dracula")
    await waitUntil(
      async () => (await page.locator("[data-stx-theme-option]").count()) === 1,
      "theme search to hide the System row",
    )
    expect((await systemRow.count()) === 0, "System row should hide during search")
    await page.locator("[data-stx-theme-search]").fill("")
    await waitUntil(
      async () => (await page.locator("[data-stx-theme-option]").count()) === 67,
      "clearing search to restore the System row",
    )
    await page.locator('[data-stx-theme-source="curated"]').click()
    expect((await systemRow.count()) === 0, "System row should hide on the Curated tab")
    await page.locator('[data-stx-theme-source="all"]').click()
    await waitUntil(async () => (await systemRow.count()) === 1, "All tab to restore the System row")

    await systemRow.click()
    await waitThemes(page, "light", "System resolves to light under a light OS")
    await waitNativeMode(page, false, "native chrome light for System under light OS")
    await waitUntil(async () => (await page.locator("[data-stx-theme-picker]").count()) === 0, "picker to close after System pick")
    expect(
      (await page.evaluate(() => localStorage.getItem("stx-theme"))) === "system",
      "System preference was not stored verbatim",
    )
    expect(
      (await trigger.getAttribute("aria-label")) === "Theme: System (Light). Change theme",
      `unexpected System trigger label: ${await trigger.getAttribute("aria-label")}`,
    )

    // Reopen: the System row is the active choice, not the resolved light palette.
    await trigger.click()
    await page.locator("[data-stx-theme-search]").waitFor({ state: "visible", timeout: 5000 })
    const activeRow = page.locator('[data-stx-theme-option="system"]')
    expect((await activeRow.getAttribute("aria-pressed")) === "true", "System row should be active")
    expect(
      (await page.locator('[data-stx-theme-option="light"]').getAttribute("aria-pressed")) === "false",
      "resolved light palette should not be marked active in System mode",
    )
    await page.keyboard.press("Escape")
    await waitUntil(async () => (await page.locator("[data-stx-theme-picker]").count()) === 0, "picker to close with Escape")

    // OS appearance changes update both stx and native chrome live with no rerun.
    await page.emulateMedia({ colorScheme: "dark" })
    await waitThemes(page, "dark", "System stx components follow OS dark")
    await waitNativeMode(page, true, "native chrome follows OS dark in System mode")
    expect(
      (await trigger.getAttribute("aria-label")) === "Theme: System (Dark). Change theme",
      "System trigger label did not update with the OS",
    )
    await page.emulateMedia({ colorScheme: "light" })
    await waitThemes(page, "light", "System stx components follow OS light again")
    await waitNativeMode(page, false, "native chrome follows OS light again in System mode")

    // From System on a light OS, toggling chooses the explicit opposite (dark).
    await page.locator("[data-stx-theme-toggle]").click()
    await waitThemes(page, "dark", "toggle from System on light OS selects explicit dark")
    await waitNativeMode(page, true, "explicit dark from toggle forces native dark")
    expect(
      (await page.evaluate(() => localStorage.getItem("stx-theme"))) === "dark",
      "toggle from System did not store explicit dark",
    )
    expect(
      await page.evaluate(
        () =>
          localStorage.getItem("stx-theme:last-light") === null &&
          localStorage.getItem("stx-theme:last-dark") === null,
      ),
      "toggle from System should not write last-light/last-dark markers",
    )

    // From System on a dark OS, toggling chooses explicit light and forces native light.
    await page.emulateMedia({ colorScheme: "dark" })
    await trigger.click()
    await page.locator("[data-stx-theme-search]").waitFor({ state: "visible", timeout: 5000 })
    await page.locator('[data-stx-theme-option="system"]').click()
    await waitThemes(page, "dark", "System resolves dark under a dark OS")
    await page.locator("[data-stx-theme-toggle]").click()
    await waitThemes(page, "light", "toggle from System on dark OS selects explicit light")
    await waitNativeMode(page, false, "explicit light from toggle forces native light under dark OS")
    expect(
      (await page.evaluate(() => localStorage.getItem("stx-theme"))) === "light",
      "toggle from System under dark OS did not store explicit light",
    )

    await sleep(400)
    expect(sameState(before, await readState(page)), "System picker/toggle interactions caused a rerun")
    expect(errors.length === 0, errors.join("\n"))
    await page.screenshot({ path: path.join(artifactsDir, "theme-system.png"), fullPage: false })
    await context.close()
  })

  // -------------------------------------------------------------------------
  // Interact suite (one page, shared Streamlit session)
  // -------------------------------------------------------------------------
  const interactContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await interactContext.newPage()
  const interactErrors = watchPage(page, "interact")
  const assetResponses = []
  page.on("response", (response) => {
    const url = response.url()
    if (url.includes("/_stcore/bidi-components/")) {
      assetResponses.push({ url, status: response.status() })
    }
  })
  let loaded = false

  await scenario("boot loading screen is styled HTML+CSS until assets load (never unstyled HTML)", async () => {
    for (const delayAsset of ["css", "js"]) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
      const slowPage = await context.newPage()
      const errors = watchPage(slowPage, `boot-${delayAsset}`)
      await slowPage.route(/bidi-components\/streamlit-stx\.kit\/(style-|kit-)/, async (route) => {
        const url = route.request().url()
        const isCss = url.includes("/style-")
        if ((delayAsset === "css" && isCss) || (delayAsset === "js" && !isCss)) {
          await new Promise((resolve) => setTimeout(resolve, 900))
        }
        await route.continue()
      })
      await slowPage.goto(`${base}/?suite=boot`, { waitUntil: "domcontentloaded" })
      const boot = slowPage.locator("[data-stx-boot]").first()
      await boot.waitFor({ state: "visible", timeout: 10000 })
      const info = await boot.evaluate((el) => {
        const spinner = el.querySelector("[data-stx-boot-spinner]")
        return {
          display: getComputedStyle(el).display,
          alignItems: getComputedStyle(el).alignItems,
          spinnerAnimation: spinner ? getComputedStyle(spinner).animationName : "",
          text: el.textContent || "",
          roots: document.querySelectorAll("[data-stx-root]").length,
        }
      })
      expect(info.display === "flex", `boot screen not styled as flex (${delayAsset}): ${JSON.stringify(info)}`)
      expect(info.alignItems === "center", `boot screen alignment lost (${delayAsset}): ${JSON.stringify(info)}`)
      expect(info.spinnerAnimation.includes("stx-boot-spin"), `boot spinner animation missing (${delayAsset}): ${JSON.stringify(info)}`)
      expect(info.text.includes("Loading"), `boot label missing (${delayAsset}): ${JSON.stringify(info)}`)
      expect(info.roots === 0, `unstyled kit rendered before assets ready (${delayAsset}): ${info.roots} roots`)
      await slowPage.locator("[data-stx-root]").first().waitFor({ state: "visible", timeout: 25000 })
      await waitUntil(async () => (await slowPage.locator("[data-stx-boot]").count()) === 0, `boot loader removal (${delayAsset})`, 10000)
      expect(errors.length === 0, errors.join("\n"))
      await context.close()
    }
  })

  await scenario("interact page loads with setup(theme='nord') and 16 mounted roots", async () => {
    await page.goto(`${base}/?suite=interact`, { waitUntil: "domcontentloaded" })
    await page.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 25000 })
    await waitUntil(
      async () => (await page.locator("[data-stx-root]").count()) >= 16,
      "16 interact roots to mount",
      20000,
    )
    await waitThemes(page, "nord")
    const state = await waitState(page, (s) => s.runs === 1, "initial state with runs == 1")
    expect(state.name === "Ada" && state.fruit === "apple" && state.srv_page === 1, `unexpected initial state: ${JSON.stringify(state)}`)
    loaded = true
    await page.screenshot({ path: path.join(artifactsDir, "interact-initial.png"), fullPage: false })
  })

  await scenario("theme picker switches 66 themes plus System client-side with exactly 0 reruns", async () => {
    expect(loaded, "page did not load")
    const before = await readState(page)
    const bgBefore = await page
      .locator('[data-stx-key="_stx_button_go"] [data-stx-button]')
      .evaluate((el) => getComputedStyle(el).backgroundColor)
    const initialStorage = await page.evaluate(() => ({
      theme: localStorage.getItem("stx-theme"),
      setup: localStorage.getItem("stx-theme:setup"),
    }))
    expect(initialStorage.theme === "nord" && initialStorage.setup === "nord", `runtime did not seed storage: ${JSON.stringify(initialStorage)}`)

    await page.locator("[data-stx-theme-picker-trigger]").click()
    await page.locator("[data-stx-theme-picker]").waitFor({ state: "visible", timeout: 5000 })
    const optionCount = await page.locator("[data-stx-theme-option]").count()
    expect(optionCount === 67, `expected 67 theme options (66 themes + System), got ${optionCount}`)
    expect(
      (await page.locator('[data-stx-theme-option="system"]').count()) === 1,
      "System option missing from the theme picker",
    )
    await page.locator("[data-stx-theme-search]").fill("dracula")
    await waitUntil(async () => (await page.locator("[data-stx-theme-option]").count()) === 1, "theme search to filter to 1 option")
    await page.locator('[data-stx-theme-option="dracula"]').click()
    await waitThemes(page, "dracula")
    await waitUntil(async () => (await page.locator("[data-stx-theme-picker]").count()) === 0, "theme popover to close")
    const storage = await page.evaluate(() => ({
      theme: localStorage.getItem("stx-theme"),
      setup: localStorage.getItem("stx-theme:setup"),
    }))
    expect(storage.theme === "dracula" && storage.setup === "nord", `unexpected storage after pick: ${JSON.stringify(storage)}`)
    const bgAfter = await page
      .locator('[data-stx-key="_stx_button_go"] [data-stx-button]')
      .evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(bgBefore !== bgAfter, `button background did not change (${bgBefore})`)
    await sleep(800)
    const after = await readState(page)
    expect(sameState(before, after), `theme switch caused a rerun/state change:\nbefore=${JSON.stringify(before)}\nafter=${JSON.stringify(after)}`)
  })

  await scenario("theme toggle switches dark/light client-side with 0 reruns", async () => {
    const before = await readState(page)
    await page.locator("[data-stx-theme-toggle]").click()
    await waitThemes(page, "light")
    await sleep(600)
    expect(sameState(before, await readState(page)), "toggle (to light) caused a rerun")
    expect((await page.evaluate(() => localStorage.getItem("stx-theme"))) === "light", "storage not updated to light")
    await page.locator("[data-stx-theme-toggle]").click()
    await waitThemes(page, "dracula")
    await sleep(600)
    expect(sameState(before, await readState(page)), "toggle (back to remembered dark) caused a rerun")
    expect((await page.evaluate(() => localStorage.getItem("stx-theme"))) === "dracula", "storage did not restore dracula")
  })

  await scenario("client theme survives a browser reload despite setup(theme='nord')", async () => {
    await page.reload({ waitUntil: "domcontentloaded" })
    await page.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 25000 })
    await waitUntil(async () => (await page.locator("[data-stx-root]").count()) >= 16, "16 roots after reload", 20000)
    await waitThemes(page, "dracula", "theme dracula to persist across reload")
    await waitState(page, (s) => s.runs === 1, "fresh state after reload")
    const storage = await page.evaluate(() => ({
      theme: localStorage.getItem("stx-theme"),
      setup: localStorage.getItem("stx-theme:setup"),
    }))
    expect(storage.theme === "dracula" && storage.setup === "nord", `setup overrode the stored pick: ${JSON.stringify(storage)}`)
  })

  await scenario("command palette filters items and commits one selection rerun", async () => {
    const before = await readState(page)
    await page.locator("[data-stx-command-trigger]").click()
    await page.locator("[data-stx-command-input]").waitFor({ state: "visible", timeout: 5000 })
    await assertOverlayAppVisible(page, "command palette")
    await page.locator("[data-stx-command-input]").fill("report")
    await waitUntil(
      async () => (await page.locator("[data-stx-command-item]").count()) === 1,
      "command palette to filter to Create report",
    )
    await page.locator('[data-stx-command-item="report"]').click()
    await waitState(
      page,
      (s) => s.cmd_selected === "report" && s.runs === before.runs + 1,
      "cmd_selected=report with runs+1",
    )
    await waitUntil(async () => (await page.locator("[data-stx-command-input]").count()) === 0, "command palette to close")
  })

  await scenario("dialog opens client-side (0 reruns), confirm and cancel each rerun once", async () => {
    const before = await readState(page)
    await page.locator('[data-stx-key="_stx_dialog_dlg"] [data-stx-dialog-trigger]').click()
    await page.locator("[data-stx-dialog-content]").waitFor({ state: "visible", timeout: 5000 })
    await assertOverlayAppVisible(page, "dialog")
    expect((await page.locator("[data-stx-dialog-content]").textContent()).includes("Publish release?"), "dialog title missing")
    await sleep(500)
    expect(sameState(before, await readState(page)), "opening the dialog triggered a rerun")
    await page.locator("[data-stx-dialog-confirm]").click()
    await waitState(
      page,
      (s) => s.dialog_result === "confirm" && s.runs === before.runs + 1,
      "dialog_result=confirm with runs+1",
    )
    await waitUntil(async () => (await page.locator("[data-stx-dialog-content]").count()) === 0, "dialog to close")

    await page.locator('[data-stx-key="_stx_dialog_dlg"] [data-stx-dialog-trigger]').click()
    await page.locator("[data-stx-dialog-cancel]").waitFor({ state: "visible", timeout: 5000 })
    await page.locator("[data-stx-dialog-cancel]").click()
    await waitState(
      page,
      (s) => s.dialog_result === "cancel" && s.runs === before.runs + 2,
      "dialog_result=cancel with runs+2",
    )
    await waitUntil(async () => (await page.locator("[data-stx-dialog-content]").count()) === 0, "dialog to close after cancel")
  })

  await scenario("input commit-on-Enter (typing alone does not rerun)", async () => {
    const before = await readState(page)
    const input = page.locator('[data-stx-key="_stx_input_name"] [data-stx-input]')
    expect((await input.inputValue()) === "Ada", `expected initial input value Ada, got ${await input.inputValue()}`)
    await input.fill("Grace")
    await sleep(600)
    const mid = await readState(page)
    expect(mid.runs === before.runs && mid.name === "Ada", `typing before Enter committed/reran: ${JSON.stringify(mid)}`)
    await input.press("Enter")
    await waitState(page, (s) => s.name === "Grace" && s.runs === before.runs + 1, "name=Grace with runs+1")
    expect((await input.inputValue()) === "Grace", "input did not keep committed value after rerun")
  })

  await scenario("select and combobox choose options and commit via callbacks", async () => {
    let before = await readState(page)
    await page.locator('[data-stx-key="_stx_select_fruit"] [data-stx-select-trigger]').click()
    const fruitOption = page.locator('[role="option"]').filter({ hasText: /banana/ })
    await fruitOption.waitFor({ state: "visible", timeout: 5000 })
    await assertOverlayAppVisible(page, "select menu")
    await fruitOption.click()
    await waitState(page, (s) => s.fruit === "banana" && s.runs === before.runs + 1, "fruit=banana with runs+1")
    expect(
      (await page.locator('[data-stx-key="_stx_select_fruit"] [data-stx-select-trigger]').textContent()).includes("banana"),
      "select trigger did not show banana",
    )

    before = await readState(page)
    await page.locator('[data-stx-key="_stx_combobox_country"] [data-stx-combobox-trigger]').click()
    await page.locator("[data-stx-combobox-input]").waitFor({ state: "visible", timeout: 5000 })
    await page.locator("[data-stx-combobox-input]").fill("ire")
    const countryOption = page.locator('button[role="option"]').filter({ hasText: "Ireland" })
    await countryOption.waitFor({ state: "visible", timeout: 5000 })
    await countryOption.click()
    await waitState(page, (s) => s.country === "ie" && s.runs === before.runs + 1, "country=ie with runs+1")
    expect(
      (await page.locator('[data-stx-key="_stx_combobox_country"] [data-stx-combobox-trigger]').textContent()).includes("Ireland"),
      "combobox trigger did not show Ireland",
    )
  })

  await scenario("prompt chips emit select once per click", async () => {
    const before = await readState(page)
    await page.locator('[data-stx-key="_stx_prompt_chips_prompts"] [data-stx-prompt-chip="extract"]').click()
    await waitState(page, (s) => s.prompt_pick === "extract" && s.runs === before.runs + 1, "prompt_pick=extract with runs+1")
  })

  await scenario("filter bar drafts locally (0 reruns) and applies all fields in exactly 1 rerun", async () => {
    const before = await readState(page)
    const fb = page.locator('[data-stx-key="_stx_filter_bar_filters"]')
    await fb.locator('[data-stx-filter-field="q"]').fill("Needle")
    await fb.locator("[data-stx-select-trigger]").click()
    const euOption = page.locator('[role="option"]').filter({ hasText: /^\s*EU\s*$/ })
    await euOption.waitFor({ state: "visible", timeout: 5000 })
    await euOption.click()
    await fb.locator('[data-stx-filter-chip="alpha"]').click()
    expect((await fb.locator("[data-stx-filterbar-status]").textContent()).trim() === "Unapplied changes", "status did not show Unapplied changes")
    expect(await fb.locator("[data-stx-filter-apply]").isEnabled(), "apply button stayed disabled with dirty drafts")
    await sleep(900)
    const mid = await readState(page)
    expect(sameState(before, mid), `drafting filters triggered a rerun/callback: ${JSON.stringify(mid)}`)

    await fb.locator("[data-stx-filter-apply]").click()
    const applied = await waitState(
      page,
      (s) => s.filter_commits === 1 && s.runs === before.runs + 1,
      "filter_commits=1 with runs+1",
    )
    expect(
      JSON.stringify(applied.applied_filters) === JSON.stringify({ q: "Needle", region: "eu", tags: ["alpha"] }),
      `unexpected applied_filters: ${JSON.stringify(applied.applied_filters)}`,
    )
    await waitUntil(
      async () => (await fb.locator("[data-stx-filterbar-status]").textContent()).trim() === "Up to date",
      "filter bar to show Up to date after apply",
    )
    expect((await fb.locator('[data-stx-filter-field="q"]').inputValue()) === "Needle", "q draft lost after apply")
    expect((await fb.locator("[data-stx-select-trigger]").textContent()).includes("EU"), "region draft lost after apply")
    expect((await fb.locator('[data-stx-filter-chip="alpha"]').getAttribute("aria-pressed")) === "true", "chip draft lost after apply")
    const activeBadge = await fb.locator("[data-stx-filterbar-active]").textContent()
    expect(activeBadge.includes("3 active"), `expected 3 active badge, got ${activeBadge}`)
  })

  await scenario("client DataGrid: row_click and selection each rerun once; sort/filter/page are 0-rerun", async () => {
    let state = await readState(page)
    const grid = page.locator('[data-stx-key="_stx_data_grid_client_grid"]')
    const summary = grid.locator("[data-stx-datagrid-summary]")
    const firstRowName = () => grid.locator("tbody tr").first().locator("td").nth(1).textContent()
    const bodyText = async () => (await grid.textContent()) || ""
    expect((await summary.textContent()).includes("Showing 1\u201310 of 23 rows"), `unexpected initial summary: ${await summary.textContent()}`)
    expect((await bodyText()).includes("Page 1 of 3"), "missing Page 1 of 3")

    // Row click -> callback + 1 rerun.
    expect((await firstRowName()) === "client-01", `unexpected first row: ${await firstRowName()}`)
    await grid.locator("tbody tr").first().locator("td").nth(1).click()
    state = await waitState(
      page,
      (s) =>
        s.client_clicked &&
        s.client_clicked.index === 0 &&
        s.client_clicked.name === "client-01" &&
        s.runs === state.runs + 1,
      "client_clicked={index:0,name:client-01} with runs+1",
    )

    // Selection -> apply emits selection_change + 1 rerun.
    const row2 = grid.locator("tbody tr").filter({ hasText: "client-02" })
    await row2.locator('input[type="checkbox"]').click()
    const applySelection = grid.locator("[data-stx-datagrid-selection-apply]")
    await applySelection.waitFor({ state: "visible", timeout: 5000 })
    expect((await applySelection.textContent()).includes("Use selection (1)"), `unexpected selection apply label: ${await applySelection.textContent()}`)
    expect((await summary.textContent()).includes("1 selected"), "summary missing selected count")
    await applySelection.click()
    state = await waitState(
      page,
      (s) =>
        JSON.stringify(s.client_selected) === JSON.stringify(["client-02"]) && s.runs === state.runs + 1,
      "client_selected=['client-02'] with runs+1",
    )
    const selectionPersisted = (await grid.locator("[data-stx-datagrid-selection-apply]").count()) > 0
    console.log(`      note: client DataGrid selection persisted across rerun = ${selectionPersisted}`)
    if (selectionPersisted) {
      await grid.locator("tbody tr").filter({ hasText: "client-02" }).locator('input[type="checkbox"]').click()
      await waitUntil(async () => (await grid.locator("[data-stx-datagrid-selection-apply]").count()) === 0, "selection to clear")
    }

    // Sorting is client-side (TanStack): first click desc, second click asc.
    const runsBeforeLocal = (await readState(page)).runs
    const stateBeforeLocal = JSON.stringify(await readState(page))
    const scoreHeader = grid.locator("thead th").filter({ hasText: "Score" })
    await grid.locator("thead button").filter({ hasText: "Score" }).click()
    await waitUntil(async () => (await firstRowName()) === "client-09", "descending sort to put client-09 first")
    expect((await scoreHeader.getAttribute("aria-sort")) === "descending", "aria-sort not descending after first click")
    await grid.locator("thead button").filter({ hasText: "Score" }).click()
    await waitUntil(async () => (await firstRowName()) === "client-01", "ascending sort to put client-01 first")
    expect((await scoreHeader.getAttribute("aria-sort")) === "ascending", "aria-sort not ascending after second click")

    // Filtering is client-side.
    await grid.locator("[data-stx-datagrid-filter]").fill("Design")
    await waitUntil(
      async () => (await summary.textContent()).includes("Showing 1\u20136 of 6 rows") && (await bodyText()).includes("Page 1 of 1"),
      "client filter to Design (6 rows, 1 page)",
    )
    const teamCells = await grid.locator("tbody tr td:nth-child(3)").allTextContents()
    expect(teamCells.length === 6 && teamCells.every((t) => t.trim() === "Design"), `unexpected filtered teams: ${JSON.stringify(teamCells)}`)
    await grid.locator("[data-stx-datagrid-filter]").fill("")
    await waitUntil(async () => (await summary.textContent()).includes("Showing 1\u201310 of 23 rows"), "filter clear to restore 23 rows")

    // Pagination is client-side; ascending sort means page 2 starts with client-21.
    await grid.locator("[data-stx-datagrid-next]").click()
    await waitUntil(
      async () => (await summary.textContent()).includes("Showing 11\u201320 of 23 rows") && (await bodyText()).includes("Page 2 of 3"),
      "client pagination to page 2",
    )
    expect((await firstRowName()) === "client-21", `expected client-21 first on sorted page 2, got ${await firstRowName()}`)
    await grid.locator("[data-stx-datagrid-prev]").click()
    await waitUntil(
      async () => (await summary.textContent()).includes("Showing 1\u201310 of 23 rows") && (await firstRowName()) === "client-01",
      "client pagination back to page 1",
    )
    await sleep(700)
    const afterLocal = await readState(page)
    expect(afterLocal.runs === runsBeforeLocal && JSON.stringify(afterLocal) === stateBeforeLocal, `client-side sort/filter/page caused a rerun: ${JSON.stringify(afterLocal)}`)
  })

  await scenario("server DataGrid: page changes rerun once and drive Python pages", async () => {
    let state = await readState(page)
    const srv = page.locator('[data-stx-key="_stx_data_grid_srv"]')
    const summary = srv.locator("[data-stx-datagrid-summary]")
    const firstRowName = () => srv.locator("tbody tr").first().locator("td").nth(1).textContent()
    expect((await summary.textContent()).includes("Showing 1\u201310 of 23 (23 total) rows"), `unexpected server summary: ${await summary.textContent()}`)
    expect((await srv.textContent()).includes("Page 1 of 3"), "missing Page 1 of 3")
    expect((await firstRowName()) === "page-1-row-1", `unexpected server row: ${await firstRowName()}`)
    expect((await srv.locator("thead button").count()) === 0, "server-side grid should disable sorting buttons")

    await srv.locator("[data-stx-datagrid-next]").click()
    state = await waitState(page, (s) => s.srv_page === 2 && s.runs === state.runs + 1, "srv_page=2 with runs+1")
    await waitUntil(
      async () =>
        (await summary.textContent()).includes("Showing 11\u201320 of 23 (23 total) rows") &&
        (await srv.textContent()).includes("Page 2 of 3") &&
        (await firstRowName()) === "page-2-row-1",
      "server page 2 rows/summary",
    )

    await srv.locator("[data-stx-datagrid-prev]").click()
    state = await waitState(page, (s) => s.srv_page === 1 && s.runs === state.runs + 1, "srv_page=1 with runs+1")
    await waitUntil(async () => (await firstRowName()) === "page-1-row-1", "server page 1 rows after prev")

    await srv.locator("tbody tr").first().locator('input[type="checkbox"]').click()
    const apply = srv.locator("[data-stx-datagrid-selection-apply]")
    await apply.waitFor({ state: "visible", timeout: 5000 })
    await apply.click()
    await waitState(
      page,
      (s) => JSON.stringify(s.srv_selected) === JSON.stringify(["page-1-row-1"]) && s.runs === state.runs + 1,
      "srv_selected=['page-1-row-1'] with runs+1",
    )
  })

  await scenario("toast appears on the run that mounts it and disappears on the next rerun", async () => {
    const before = await readState(page)
    await page.locator('[data-stx-key="_stx_button_toast_trigger"] [data-stx-button]').click()
    await page.locator('[data-stx-toast="success"]').waitFor({ state: "visible", timeout: 8000 })
    const toastText = await page.locator('[data-stx-toast="success"]').textContent()
    expect(toastText.includes("Saved successfully") && toastText.includes("Done"), `unexpected toast text: ${toastText}`)
    const state = await waitState(page, (s) => s.runs === before.runs + 1, "toast trigger rerun")
    await page.locator('[data-stx-key="_stx_button_rerun"] [data-stx-button]').click()
    await waitState(page, (s) => s.runs === state.runs + 1, "another rerun")
    await waitUntil(async () => (await page.locator("[data-stx-toast]").count()) === 0, "toast to be removed by the next rerun", 5000)
  })

  await scenario("no console errors, no kit errors, and all prebuilt component assets returned 200", async () => {
    expect(interactErrors.length === 0, interactErrors.join("\n"))
    expect((await page.locator("[data-stx-error]").count()) === 0, "kit error boundary rendered")
    const badAssets = assetResponses.filter((r) => r.status !== 200)
    expect(badAssets.length === 0, `bad asset responses: ${JSON.stringify(badAssets)}`)
    const urls = [...new Set(assetResponses.map((r) => r.url))]
    for (const pattern of ["style-", "kit-", "runtime-"]) {
      expect(urls.some((u) => u.includes(pattern) && u.endsWith(pattern.includes("style-") ? ".css" : ".js")), `missing asset request matching ${pattern}: ${urls.join(", ")}`)
    }
    await page.screenshot({ path: path.join(artifactsDir, "interact-final.png"), fullPage: false })
  })

  await interactContext.close()

  // -------------------------------------------------------------------------
  // Zero-call auto-mount (no stx.setup() anywhere in the script)
  // -------------------------------------------------------------------------
  await scenario("zero-call auto-mount: no setup() call still mounts runtime and syncs themes with 0 reruns", async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    const autoPage = await context.newPage()
    const errors = watchPage(autoPage, "auto")
    const assets = []
    autoPage.on("response", (response) => {
      if (response.url().includes("/_stcore/bidi-components/")) {
        assets.push({ url: response.url(), status: response.status() })
      }
    })
    await autoPage.goto(`${base}/?suite=auto`, { waitUntil: "domcontentloaded" })
    await autoPage.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 25000 })
    await waitUntil(async () => (await autoPage.locator("[data-stx-root]").count()) >= 5, "5 auto roots to mount", 20000)
    await waitThemes(autoPage, "light", "auto-mount default theme light")
    const before = await waitState(autoPage, (s) => s.runs === 1 && s.clicks === 0, "auto suite initial state")
    expect(
      assets.some((a) => a.url.includes("runtime-") && a.status === 200),
      `runtime asset was not auto-mounted/requested: ${JSON.stringify(assets)}`,
    )

    await autoPage.locator("[data-stx-theme-picker-trigger]").click()
    await autoPage.locator("[data-stx-theme-search]").fill("dracula")
    await autoPage.locator('[data-stx-theme-option="dracula"]').click()
    await waitThemes(autoPage, "dracula")
    await sleep(700)
    expect(sameState(before, await readState(autoPage)), "theme switch in auto-mount page caused a rerun")

    await autoPage.locator("[data-stx-theme-toggle]").click()
    await waitThemes(autoPage, "light")
    await autoPage.locator("[data-stx-theme-toggle]").click()
    await waitThemes(autoPage, "dracula")
    const storage = await autoPage.evaluate(() => ({
      theme: localStorage.getItem("stx-theme"),
      setup: localStorage.getItem("stx-theme:setup"),
    }))
    expect(
      storage.theme === "dracula" && storage.setup === null,
      `auto-mount should not write a setup marker: ${JSON.stringify(storage)}`,
    )

    await autoPage.reload({ waitUntil: "domcontentloaded" })
    await autoPage.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 25000 })
    await waitUntil(async () => (await autoPage.locator("[data-stx-root]").count()) >= 5, "5 auto roots after reload", 20000)
    await waitThemes(autoPage, "dracula", "auto-mount theme dracula after reload")
    await waitState(autoPage, (s) => s.runs === 1, "auto suite fresh state after reload")

    const beforeClick = await readState(autoPage)
    await autoPage.locator('[data-stx-key="_stx_button_auto_button"] [data-stx-button]').click()
    await waitState(
      autoPage,
      (s) => s.clicks === 1 && s.runs === beforeClick.runs + 1,
      "auto suite button callback with runs+1",
    )
    expect(errors.length === 0, errors.join("\n"))
    await autoPage.screenshot({ path: path.join(artifactsDir, "auto.png") })
    await context.close()
  })

  // -------------------------------------------------------------------------
  // extra-streamlit-components compatibility (Router, TabBar, StepperBar,
  // CookieManager, BouncingImage)
  // -------------------------------------------------------------------------
  await scenario("extra compatibility: Router, TabBar, StepperBar, CookieManager and BouncingImage work in a browser", async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 1000 } })
    const extrasPage = await context.newPage()
    const errors = watchPage(extrasPage, "extras")
    await extrasPage.goto(`${base}/?suite=extras`, { waitUntil: "domcontentloaded" })
    await extrasPage.locator("[data-e2e-route-view]").waitFor({ state: "visible", timeout: 25000 })
    await waitState(extrasPage, (s) => s.route === "/" && s.tab === 1 && s.stage === 0, "extras initial state")
    expect((await extrasPage.locator("[data-e2e-route-view]").textContent()) === "home", "router initial view is not home")

    // BouncingImage renders the data URI and runs the bounce animation.
    const bounce = extrasPage.locator('[data-stx-key="_stx_bouncing_image_extras_bounce"] [data-stx-bouncing-image] img')
    await bounce.waitFor({ state: "visible", timeout: 10000 })
    await waitUntil(
      async () => await bounce.evaluate((img) => img.complete && img.naturalWidth === 40 && img.naturalHeight === 20),
      "bouncing image to load (40x20)",
    )
    const animation = await bounce.evaluate((img) => ({
      name: getComputedStyle(img).animationName,
      duration: getComputedStyle(img).animationDuration,
    }))
    expect(animation.name === "stx-bounce-image", `unexpected animation name: ${JSON.stringify(animation)}`)
    expect(animation.duration === "1.2s", `unexpected animation duration: ${JSON.stringify(animation)}`)

    // Hidden zero-height cookie bridge must not reserve visible content.
    expect((await extrasPage.locator('[data-stx-key="_stx_cookie_manager_extras_cookies"] [data-stx-cookie-manager]').getAttribute("hidden")) !== null, "cookie manager bridge is not hidden")

    // TabBar commits the integer id and reruns once.
    await waitState(extrasPage, (s) => s.route === "/" && s.tab === 1 && s.stage === 0, "extras baseline")
    await extrasPage.locator('[data-stx-key="_stx_tabs_extras_tabbar"] [data-stx-tab="2"]').click()
    await waitState(extrasPage, (s) => s.tab === 2, "tab_bar selection to commit id 2")
    await waitUntil(async () => (await extrasPage.locator('[data-stx-key="_stx_tabs_extras_tabbar"]').textContent()).includes("Full table"), "tab description rendered")

    // StepperBar lock_sequence: only next step is clickable until reached.
    const step2 = extrasPage.locator('[data-stx-key="_stx_stepper_extras_stepper"] [data-stx-step-button="2"]')
    expect(await step2.isDisabled(), "stepper_bar step 2 should be locked at step 0")
    await extrasPage.locator('[data-stx-key="_stx_stepper_extras_stepper"] [data-stx-step-button="1"]').click()
    await waitState(extrasPage, (s) => s.stage === 1, "stepper_bar next step commit")
    await waitUntil(async () => !(await step2.isDisabled()), "stepper_bar step 2 to unlock")
    await step2.click()
    await waitState(extrasPage, (s) => s.stage === 2, "stepper_bar final step commit")

    // CookieManager: set -> document.cookie + Python rerun -> get_all -> delete.
    const cookieBridge = extrasPage.locator('[data-stx-key="_stx_cookie_manager_extras_cookies"] [data-stx-cookie-manager]')
    expect((await cookieBridge.count()) === 1, "cookie manager component did not mount")
    await extrasPage.locator('[data-stx-key="_stx_button_extras_set_cookie"] [data-stx-button]').click()
    await waitState(
      extrasPage,
      (s) => s.cookies && s.cookies.session === "abc",
      "CookieManager get_all() to observe session=abc after set",
      20000,
    )
    const rawCookie = await extrasPage.evaluate(() => document.cookie)
    expect(rawCookie.includes("session=abc"), `document.cookie missing session=abc: ${rawCookie}`)
    await extrasPage.locator('[data-stx-key="_stx_button_extras_delete_cookie"] [data-stx-button]').click()
    await waitState(
      extrasPage,
      (s) => s.cookies && !("session" in s.cookies),
      "CookieManager get_all() to drop session after delete",
      20000,
    )
    expect(!(await extrasPage.evaluate(() => document.cookie)).includes("session="), "document.cookie still contains session after delete")

    // Router updates ?nav= and reruns to the matching view.
    await extrasPage.locator('[data-stx-key="_stx_button_extras_go_about"] [data-stx-button]').click()
    await waitUntil(async () => (await extrasPage.locator("[data-e2e-route-view]").textContent()) === "about", "router route view to switch to about", 15000)
    expect(new URL(extrasPage.url()).searchParams.get("nav") === "/about", `nav query param did not update: ${extrasPage.url()}`)
    expect((await readState(extrasPage)).route === "/about", "router route state not /about")
    expect(errors.length === 0, errors.join("\n"))
    await extrasPage.screenshot({ path: path.join(artifactsDir, "extras.png") })
    await context.close()
  })

  // -------------------------------------------------------------------------
  // Accessibility scan (axe-core in real Chromium; structural rules)
  // -------------------------------------------------------------------------
  await scenario("axe-core structural scan passes on interact and all-kinds pages", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } })
    const scanPage = await context.newPage()
    const errors = watchPage(scanPage, "axe")
    await scanPage.goto(`${base}/?suite=interact`, { waitUntil: "domcontentloaded" })
    await scanPage.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 25000 })
    await waitUntil(async () => (await scanPage.locator("[data-stx-root]").count()) >= 16, "interact roots for axe", 20000)
    await sleep(500)
    const interactResult = await runAxe(scanPage)
    expect(interactResult.violations.length === 0, `interact axe violations: ${JSON.stringify(interactResult.violations, null, 2)}`)
    await scanPage.goto(`${base}/?suite=all`, { waitUntil: "domcontentloaded" })
    await waitUntil(
      async () => (await scanPage.locator("[data-stx-kind]").count()) >= EXPECTED_KINDS.length,
      "all kinds for axe",
      30000,
    )
    await sleep(500)
    const allResult = await runAxe(scanPage)
    expect(allResult.violations.length === 0, `all-kinds axe violations: ${JSON.stringify(allResult.violations, null, 2)}`)
    expect(errors.length === 0, errors.join("\n"))
    await context.close()
  })

  // -------------------------------------------------------------------------
  // stx.App (uvicorn): health endpoint, security headers, real page
  // -------------------------------------------------------------------------
  await scenario("stx.App serves /healthz, security headers and a working Streamlit page", async () => {
    const health = await fetch(`${appBase}/healthz`)
    expect(health.status === 200, `health status ${health.status}`)
    const body = await health.json()
    expect(body.status === "ok" && body.service === "streamlit-stx", `unexpected health body: ${JSON.stringify(body)}`)
    expect(body.version === "1.5.2" && typeof body.streamlit === "string" && typeof body.uptime_seconds === "number", `unexpected health fields: ${JSON.stringify(body)}`)
    expect(health.headers.get("content-type")?.includes("application/json"), "health content-type not JSON")
    expect(health.headers.get("cache-control") === "no-store", `cache-control=${health.headers.get("cache-control")}`)
    expect(health.headers.get("x-content-type-options") === "nosniff", "missing nosniff on health")
    expect(health.headers.get("referrer-policy") === "strict-origin-when-cross-origin", "missing referrer-policy on health")
    expect(health.headers.get("x-frame-options") === "SAMEORIGIN", "missing x-frame-options on health")
    expect(health.headers.get("content-security-policy") === null, "stx.App must not add a CSP header")

    const root = await fetch(`${appBase}/`)
    expect(root.status === 200, `root status ${root.status}`)
    expect(root.headers.get("x-content-type-options") === "nosniff", "missing nosniff on /")
    expect(root.headers.get("content-type")?.includes("text/html"), "root content-type is not HTML")
    const rootHtml = await root.text()
    expect(rootHtml.includes('id="root"') || rootHtml.includes("<html"), "root HTML is not a Streamlit page shell")

    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    const appPage = await context.newPage()
    const errors = watchPage(appPage, "app")
    await appPage.goto(`${appBase}/`, { waitUntil: "domcontentloaded" })
    await appPage
      .locator('[data-stx-key="_stx_button_app_button"] [data-stx-button]')
      .waitFor({ state: "visible", timeout: 25000 })
    await waitThemes(appPage, "nord")
    await waitUntil(
      async () => (await appPage.locator("[data-e2e-clicks]").textContent()) === "0",
      "initial click count 0",
    )
    await appPage.locator('[data-stx-key="_stx_button_app_button"] [data-stx-button]').click()
    await waitUntil(
      async () => (await appPage.locator("[data-e2e-clicks]").textContent()) === "1",
      "click count to become 1 after rerun",
      10000,
    )
    await sleep(300)
    expect(errors.length === 0, errors.join("\n"))
    await appPage.screenshot({ path: path.join(artifactsDir, "app.png"), fullPage: false })
    await context.close()
  })

  // -------------------------------------------------------------------------
  // Multipage example + FastAPI mount (examples/multipage)
  // -------------------------------------------------------------------------
  await scenario("multipage example mounts in FastAPI with API routes and stx.App health/headers", async () => {
    const pagesResponse = await fetch(`${multipageBase}/api/pages`)
    expect(pagesResponse.status === 200, `api/pages status ${pagesResponse.status}`)
    const pagesBody = await pagesResponse.json()
    expect(
      JSON.stringify(pagesBody.pages.map((p) => p.url_path)) === JSON.stringify(["home", "analytics", "settings"]),
      `unexpected pages: ${JSON.stringify(pagesBody)}`,
    )

    const health = await fetch(`${multipageBase}/healthz`)
    expect(health.status === 200, `mounted health status ${health.status}`)
    const body = await health.json()
    expect(body.status === "ok" && body.service === "streamlit-stx", `unexpected mounted health: ${JSON.stringify(body)}`)
    expect(health.headers.get("cache-control") === "no-store", "mounted health cache-control missing")
    expect(health.headers.get("x-content-type-options") === "nosniff", "mounted health missing nosniff")
    expect(health.headers.get("x-frame-options") === "SAMEORIGIN", "mounted health missing x-frame-options")

    const deepLink = await fetch(`${multipageBase}/analytics`)
    expect(deepLink.status === 200, `deep link status ${deepLink.status}`)
    expect(deepLink.headers.get("x-content-type-options") === "nosniff", "deep link missing nosniff")
    const html = await deepLink.text()
    expect(html.includes('id="root"') || html.includes("<html"), "deep-link HTML is not a Streamlit page shell")
  })

  await scenario("multipage UI switches pages, persists theme and shares session state through FastAPI", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
    const mpPage = await context.newPage()
    const errors = watchPage(mpPage, "multipage")
    const failedRequests = []
    mpPage.on("response", (response) => {
      if (response.status() >= 400 && response.url().startsWith(multipageBase)) {
        failedRequests.push(`${response.status()} ${new URL(response.url()).pathname}`)
      }
    })
    await mpPage.goto(`${multipageBase}/`, { waitUntil: "domcontentloaded" })
    await mpPage.getByRole("heading", { name: "Home", exact: true }).waitFor({ timeout: 30000 })
    await mpPage.locator("[data-stx-theme-picker-trigger]").waitFor({ state: "visible", timeout: 30000 })
    await waitThemes(mpPage, "nord")
    expect((await mpPage.locator('[data-stx-kind="bento_grid"]').count()) === 1, "home bento_grid missing")

    // Client-side theme pick (0 reruns) must survive page switches.
    await mpPage.locator("[data-stx-theme-picker-trigger]").click()
    await mpPage.locator("[data-stx-theme-search]").fill("dracula")
    await waitUntil(
      async () => (await mpPage.locator("[data-stx-theme-option]").count()) === 1,
      "theme search to filter to 1 option",
    )
    await mpPage.locator('[data-stx-theme-option="dracula"]').click()
    await waitThemes(mpPage, "dracula")

    // Commit shared workspace state (one rerun), then navigate.
    const workspaceInput = mpPage.locator('[data-stx-key="_stx_input_mp_workspace_input"] [data-stx-input]')
    await workspaceInput.fill("Orion")
    await workspaceInput.press("Enter")
    await waitUntil(
      async () => (await mpPage.locator("body").innerText()).includes("Current workspace: Orion"),
      "shared workspace state to commit",
      15000,
    )
    await waitThemes(mpPage, "dracula")

    await mpPage.getByRole("link", { name: /Analytics/ }).first().click()
    await mpPage.getByRole("heading", { name: "Analytics", exact: true }).waitFor({ timeout: 30000 })
    await mpPage.locator('[data-stx-kind="data_grid"]').waitFor({ timeout: 30000 })
    await waitThemes(mpPage, "dracula")
    expect(new URL(mpPage.url()).pathname === "/analytics", `expected /analytics, got ${mpPage.url()}`)
    const analyticsText = await mpPage.locator("body").innerText()
    expect(analyticsText.includes("Orion"), "shared workspace state missing on Analytics")

    await mpPage.getByRole("link", { name: /Settings/ }).first().click()
    await mpPage.getByRole("heading", { name: "Settings", exact: true }).waitFor({ timeout: 30000 })
    await mpPage.locator('[data-stx-kind="json_viewer"]').waitFor({ timeout: 30000 })
    await waitThemes(mpPage, "dracula")
    expect(new URL(mpPage.url()).pathname === "/settings", `expected /settings, got ${mpPage.url()}`)
    expect(errors.length === 0, errors.join("\n"))

    // Deep link directly to a page: route, page render and stored theme all survive.
    errors.length = 0
    failedRequests.length = 0
    await mpPage.goto(`${multipageBase}/analytics`, { waitUntil: "domcontentloaded" })
    await mpPage.getByRole("heading", { name: "Analytics", exact: true }).waitFor({ timeout: 30000 })
    await mpPage.locator('[data-stx-kind="data_grid"]').waitFor({ timeout: 30000 })
    await waitThemes(mpPage, "dracula")
    await sleep(300)
    // A hard deep link/reload makes Streamlit itself probe
    // `<page>/_stcore/health` and `<page>/_stcore/host-config`, which 404 and
    // log two benign console errors (observed on Streamlit 1.60.0 and 1.69.0).
    // The page still renders. Allow only those upstream probes here.
    const allowedProbes = new Set(["/analytics/_stcore/health", "/analytics/_stcore/host-config"])
    const unexpectedProbes = failedRequests.filter(
      (entry) => !allowedProbes.has(entry.replace(/^\d+ /, "")),
    )
    expect(
      unexpectedProbes.length === 0,
      `unexpected failed requests after deep link: ${unexpectedProbes.join(", ")}`,
    )
    const unexpectedErrors = errors.filter((message) => !message.includes("status of 404"))
    expect(unexpectedErrors.length === 0, unexpectedErrors.join("\n"))
    expect(errors.length <= 2, `unexpected deep-link console errors: ${errors.join("\n")}`)
    await mpPage.screenshot({ path: path.join(artifactsDir, "multipage-analytics.png"), fullPage: false })
    await context.close()
  })
} catch (error) {
  results.push({ name: "e2e harness", ok: false, error: error.message })
  console.error(`\nE2E harness error: ${error.stack || error.message}`)
} finally {
  if (browser) await browser.close().catch(() => undefined)
  for (const { name } of [...children]) {
    await stopProcess(name)
  }
  for (const [name, getLog] of serverLogs) {
    const log = getLog()
    if (log.trim()) fs.writeFileSync(path.join(artifactsDir, `${name}.log`), log)
  }
}

const failed = results.filter((r) => !r.ok)
console.log(`\nE2E summary: ${results.length - failed.length} passed, ${failed.length} failed`)
if (failed.length > 0) {
  for (const [name, getLog] of serverLogs) {
    const tail = getLog().trim().split("\n").slice(-15).join("\n")
    if (tail) console.error(`\n--- last ${name} log lines ---\n${tail}`)
  }
  process.exit(1)
}
