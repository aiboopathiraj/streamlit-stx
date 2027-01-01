#!/usr/bin/env node
/**
 * Capture the additional recipe screenshots (views, server pagination, FastAPI)
 * used by the cookbook. Counterpart to `capture_screenshots.mjs` (examples).
 *
 * Usage (from the repo root, dev venv installed):
 *   node cookbook/capture_recipes.mjs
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
fs.mkdirSync(path.join(__dirname, "rendered"), { recursive: true })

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
        path.join(cache, entry, "chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"),
        path.join(cache, entry, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"),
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
function start(name, args, env = {}) {
  const log = fs.openSync(path.join(__dirname, "rendered", `${name}.log`), "w")
  const child = spawn(python, args, {
    cwd: repoRoot,
    stdio: ["ignore", log, log],
    env: { ...process.env, ...env },
  })
  children.push(child)
  return child
}

function startStreamlit(name, script, port) {
  return start(name, [
    "-m", "streamlit", "run", script,
    "--server.port", String(port),
    "--server.address", "127.0.0.1",
    "--server.headless", "true",
    "--browser.gatherUsageStats", "false",
  ])
}

async function stopAll() {
  for (const child of children) {
    if (child.exitCode === null) {
      try { child.kill("SIGTERM") } catch { /* gone */ }
    }
  }
  await sleep(800)
  for (const child of children) {
    if (child.exitCode === null) {
      try { child.kill("SIGKILL") } catch { /* gone */ }
    }
  }
}

async function openApp(browser, url) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 2,
  })
  await context.addInitScript(() => {
    try { localStorage.setItem("stx-theme", "nord") } catch { /* unavailable */ }
  })
  const page = await context.newPage()
  const errors = []
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text().slice(0, 200)) })
  page.on("pageerror", (err) => errors.push(err.message.slice(0, 200)))
  await page.goto(url, { waitUntil: "domcontentloaded" })
  await page.locator("[data-stx-root]").first().waitFor({ state: "visible", timeout: 45000 })
  await page.waitForTimeout(1800)
  return { context, page, errors }
}

async function shot(page, name) {
  const file = path.join(outDir, name)
  await page.screenshot({ path: file, fullPage: true })
  console.log("saved", path.relative(repoRoot, file))
}

async function main() {
  const chrome = findChrome()
  const ports = { views: await freePort(), server: await freePort(), fastapi: await freePort() }
  let browser
  try {
    startStreamlit("recipe_views", "cookbook/recipes/05_views.py", ports.views)
    startStreamlit("recipe_server", "cookbook/recipes/08_server_grid.py", ports.server)
    start("recipe_fastapi", [
      "-m", "uvicorn", "api:api",
      "--app-dir", path.join(__dirname, "recipes/13_fastapi"),
      "--host", "127.0.0.1", "--port", String(ports.fastapi), "--log-level", "warning",
    ])
    await Promise.all([
      waitForHttp(`http://127.0.0.1:${ports.views}/_stcore/health`),
      waitForHttp(`http://127.0.0.1:${ports.server}/_stcore/health`),
      waitForHttp(`http://127.0.0.1:${ports.fastapi}/healthz`),
    ])
    browser = await chromium.launch({ executablePath: chrome, headless: true })

    // recipe 05 — three views
    {
      const { context, page, errors } = await openApp(browser, `http://127.0.0.1:${ports.views}/`)
      await shot(page, "views-overview.png")
      await page.getByRole("tab", { name: "Orders" }).click()
      await page.waitForTimeout(1100)
      await shot(page, "views-orders.png")
      await page.getByRole("tab", { name: "Limits" }).click()
      await page.waitForTimeout(1100)
      await shot(page, "views-limits.png")
      await context.close()
      if (errors.length) console.log("views console:", errors.slice(0, 3))
    }

    // recipe 08 — server pagination
    {
      const { context, page, errors } = await openApp(browser, `http://127.0.0.1:${ports.server}/`)
      await shot(page, "server-grid.png")
      await context.close()
      if (errors.length) console.log("server grid console:", errors.slice(0, 3))
    }

    // recipe 13 — page mounted inside FastAPI
    {
      const { context, page, errors } = await openApp(browser, `http://127.0.0.1:${ports.fastapi}/`)
      await shot(page, "fastapi-mounted.png")
      await context.close()
      if (errors.length) console.log("fastapi console:", errors.slice(0, 3))
    }
  } finally {
    if (browser) await browser.close().catch(() => {})
    await stopAll()
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
