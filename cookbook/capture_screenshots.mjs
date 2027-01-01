#!/usr/bin/env node
/**
 * Capture real screenshots of the bundled examples for the cookbook PDF.
 *
 * Starts each example with `streamlit run` on a free local port, opens it in
 * Chromium (Playwright), and saves PNGs into `cookbook/screenshots/`.
 *
 * Usage (from the repo root, with the dev venv installed):
 *   node cookbook/capture_screenshots.mjs
 *
 * Optional environment:
 *   STX_CHROME_PATH  path to a Chromium/Chrome executable
 *   STX_PYTHON       Python interpreter (default: .venv/bin/python)
 */
import { spawn } from "node:child_process"
import fs from "node:fs"
import net from "node:net"
import os from "node:os"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, "..")
const outDir = path.join(__dirname, "screenshots")
fs.mkdirSync(outDir, { recursive: true })

const requireFrontend = createRequire(path.join(repoRoot, "src/stx/frontend/package.json"))
const { chromium } = requireFrontend("playwright-core")

const python =
  process.env.STX_PYTHON ||
  (fs.existsSync(path.join(repoRoot, ".venv/bin/python"))
    ? path.join(repoRoot, ".venv/bin/python")
    : "python3")

function findChrome() {
  const candidates = [process.env.STX_CHROME_PATH]
  const cache = path.join(os.homedir(), "Library/Caches/ms-playwright")
  if (fs.existsSync(cache)) {
    for (const entry of fs.readdirSync(cache).sort().reverse()) {
      if (!entry.startsWith("chromium-")) continue
      candidates.push(
        path.join(
          cache,
          entry,
          "chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
        ),
        path.join(
          cache,
          entry,
          "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
        ),
      )
    }
  }
  candidates.push(
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  )
  const found = candidates.find((c) => c && fs.existsSync(c))
  if (!found) throw new Error("No Chromium/Chrome executable found; set STX_CHROME_PATH")
  return found
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.on("error", reject)
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

async function waitForHttp(url, timeout = 60000) {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      /* not ready yet */
    }
    await sleep(250)
  }
  throw new Error(`timed out waiting for ${url}`)
}

const children = []

function startExample(name, script, port, env = {}) {
  const log = fs.openSync(path.join(__dirname, "rendered", `${name}.log`), "w")
  const child = spawn(
    python,
    [
      "-m",
      "streamlit",
      "run",
      script,
      "--server.port",
      String(port),
      "--server.address",
      "127.0.0.1",
      "--server.headless",
      "true",
      "--browser.gatherUsageStats",
      "false",
    ],
    { cwd: repoRoot, stdio: ["ignore", log, log], env: { ...process.env, ...env } },
  )
  children.push(child)
  return child
}

async function stopAll() {
  for (const child of children) {
    if (child.exitCode === null) {
      try {
        child.kill("SIGTERM")
      } catch {
        /* already gone */
      }
    }
  }
  await sleep(800)
  for (const child of children) {
    if (child.exitCode === null) {
      try {
        child.kill("SIGKILL")
      } catch {
        /* already gone */
      }
    }
  }
}

async function openApp(browser, url, { theme, width = 1440, height = 960, selector = "[data-stx-root]" } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
  })
  if (theme) {
    await context.addInitScript((t) => {
      try {
        localStorage.setItem("stx-theme", t)
      } catch {
        /* storage unavailable */
      }
    }, theme)
  }
  const page = await context.newPage()
  const errors = []
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 200))
  })
  page.on("pageerror", (err) => errors.push(err.message.slice(0, 200)))
  await page.goto(url, { waitUntil: "domcontentloaded" })
  await page.locator(selector).first().waitFor({ state: "visible", timeout: 45000 })
  await page.locator("[data-stx-theme-picker-trigger]").first().waitFor({ state: "visible", timeout: 15000 }).catch(() => {})
  await page.waitForTimeout(1800)
  return { context, page, errors }
}

async function shot(page, name, { fullPage = false } = {}) {
  const file = path.join(outDir, name)
  await page.screenshot({ path: file, fullPage })
  console.log("saved", path.relative(repoRoot, file))
}

async function main() {
  const chrome = findChrome()
  console.log("Chromium:", chrome)
  const apps = {
    quickstart: { script: "examples/quickstart.py" },
    dashboard: { script: "examples/dashboard.py" },
    settings: { script: "examples/settings.py" },
    ai_chat: {
      script: "examples/ai_chat.py",
      // Native Streamlit chrome in dark mode so the dark Dracula components
      // sit on a matching page (equivalent to exporting the native theme).
      env: { STREAMLIT_THEME_BASE: "dark" },
    },
    multipage: { script: "examples/multipage/app.py" },
    showcase: { script: "examples/showcase.py" },
  }
  for (const [name, app] of Object.entries(apps)) {
    app.port = await freePort()
    app.base = `http://127.0.0.1:${app.port}`
  }
  let browser
  try {
    for (const [name, app] of Object.entries(apps)) {
      startExample(name, app.script, app.port, app.env)
    }
    for (const app of Object.values(apps)) {
      await waitForHttp(`${app.base}/_stcore/health`)
    }
    console.log("All examples healthy; launching browser ...")
    browser = await chromium.launch({ executablePath: chrome, headless: true })

    // --- quickstart ---------------------------------------------------------
    {
      const { context, page, errors } = await openApp(browser, `${apps.quickstart.base}/`)
      await shot(page, "quickstart-light.png", { fullPage: true })
      await context.close()
      if (errors.length) console.log("quickstart (light) console:", errors.slice(0, 3))
    }
    {
      const { context, page, errors } = await openApp(browser, `${apps.quickstart.base}/`, { theme: "nord" })
      await shot(page, "quickstart-nord.png", { fullPage: true })
      await context.close()
      if (errors.length) console.log("quickstart (nord) console:", errors.slice(0, 3))
    }

    // --- dashboard ----------------------------------------------------------
    {
      const { context, page, errors } = await openApp(browser, `${apps.dashboard.base}/`, { theme: "light" })
      await shot(page, "dashboard-light.png", { fullPage: true })
      await context.close()
      if (errors.length) console.log("dashboard (light) console:", errors.slice(0, 3))
    }
    {
      const { context, page, errors } = await openApp(browser, `${apps.dashboard.base}/`, { theme: "nord" })
      await shot(page, "dashboard.png", { fullPage: true })
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.locator("[data-stx-theme-picker-trigger]").first().click()
      await page.locator("[data-stx-theme-search]").first().waitFor({ state: "visible", timeout: 8000 })
      await page.waitForTimeout(500)
      await shot(page, "dashboard-picker.png")
      await context.close()
      if (errors.length) console.log("dashboard (nord) console:", errors.slice(0, 3))
    }
    {
      const { context, page, errors } = await openApp(browser, `${apps.dashboard.base}/`, {
        theme: "nord",
        height: 1080,
      })
      const orders = page.getByRole("heading", { name: "Orders", exact: true }).last()
      await orders.scrollIntoViewIfNeeded()
      await page.waitForTimeout(700)
      await shot(page, "dashboard-orders.png")
      await page.evaluate(() => {
        const main = document.querySelector('[data-testid="stMain"]') || document.scrollingElement
        main?.scrollBy(0, 380)
      })
      await page.waitForTimeout(700)
      await shot(page, "dashboard-grid.png")
      await context.close()
      if (errors.length) console.log("dashboard (orders) console:", errors.slice(0, 3))
    }

    // --- settings -----------------------------------------------------------
    {
      const { context, page, errors } = await openApp(browser, `${apps.settings.base}/`)
      await shot(page, "settings.png", { fullPage: true })
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.locator("[data-stx-dialog-trigger]").first().click()
      await page.locator("[data-stx-dialog-content]").first().waitFor({ state: "visible", timeout: 8000 })
      await page.waitForTimeout(600)
      await shot(page, "settings-dialog.png")
      await context.close()
      if (errors.length) console.log("settings console:", errors.slice(0, 3))
    }
    {
      const { context, page, errors } = await openApp(browser, `${apps.settings.base}/`, { height: 1040 })
      await page.getByRole("heading", { name: "Security and data", exact: true }).scrollIntoViewIfNeeded()
      await page.waitForTimeout(700)
      await shot(page, "settings-security.png")
      await context.close()
      if (errors.length) console.log("settings (security) console:", errors.slice(0, 3))
    }

    // --- ai chat ------------------------------------------------------------
    {
      const { context, page, errors } = await openApp(browser, `${apps.ai_chat.base}/`)
      await shot(page, "ai-chat.png", { fullPage: true })
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.locator("[data-stx-command-trigger]").first().click()
      await page.locator("[data-stx-command-input]").first().waitFor({ state: "visible", timeout: 8000 })
      await page.waitForTimeout(600)
      await shot(page, "ai-chat-palette.png")
      await context.close()
      if (errors.length) console.log("ai_chat console:", errors.slice(0, 3))
    }

    // --- multipage ----------------------------------------------------------
    {
      const { context, page, errors } = await openApp(browser, `${apps.multipage.base}/`)
      await page.getByRole("heading", { name: "Home", exact: true }).waitFor({ timeout: 20000 })
      await page.waitForTimeout(1000)
      await shot(page, "multipage-home.png", { fullPage: true })
      await page.getByRole("link", { name: "Analytics" }).first().click()
      await page.getByRole("heading", { name: "Analytics", exact: true }).waitFor({ timeout: 25000 })
      await page.locator("[data-stx-datagrid]").first().waitFor({ state: "visible", timeout: 25000 })
      await page.waitForTimeout(1500)
      await shot(page, "multipage-analytics.png", { fullPage: true })
      await context.close()
      if (errors.length) console.log("multipage console (includes benign upstream probes):", errors.slice(0, 3))
    }

    // --- showcase -----------------------------------------------------------
    {
      const { context, page, errors } = await openApp(browser, `${apps.showcase.base}/`)
      await shot(page, "showcase.png", { fullPage: true })
      await page.getByRole("heading", { name: "Display", exact: true }).scrollIntoViewIfNeeded()
      await page.waitForTimeout(700)
      await shot(page, "showcase-display.png")
      await page.getByRole("heading", { name: "Data", exact: true }).scrollIntoViewIfNeeded()
      await page.waitForTimeout(700)
      await shot(page, "showcase-data.png")
      await context.close()
      if (errors.length) console.log("showcase console:", errors.slice(0, 3))
    }
  } finally {
    if (browser) await browser.close().catch(() => {})
    await stopAll()
  }
}

main().catch(async (err) => {
  console.error(err)
  await stopAll()
  process.exit(1)
})
