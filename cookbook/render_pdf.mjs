#!/usr/bin/env node
/**
 * Print cookbook/rendered/cookbook.html to cookbook.pdf with Playwright
 * Chromium, after auditing every fixed A4 sheet for silent clipping.
 *
 * Usage (from the repo root):
 *   node cookbook/render_pdf.mjs                # audit + PDF
 *   node cookbook/render_pdf.mjs --audit-only   # audit and print measurements
 *   node cookbook/render_pdf.mjs --out path.pdf
 */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, "..")
const requireFrontend = createRequire(path.join(repoRoot, "src/stx/frontend/package.json"))
const { chromium } = requireFrontend("playwright-core")

const args = process.argv.slice(2)
const auditOnly = args.includes("--audit-only")
const outArg = args.indexOf("--out")
const outPath = path.resolve(repoRoot, outArg >= 0 ? args[outArg + 1] : "cookbook.pdf")
const htmlPath = path.join(__dirname, "rendered", "cookbook.html")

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

if (!fs.existsSync(htmlPath)) {
  console.error("Missing cookbook/rendered/cookbook.html — run build_cookbook.py first.")
  process.exit(1)
}

const browser = await chromium.launch({ executablePath: findChrome(), headless: true })
let exitCode = 0
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1400 } })
  const pageErrors = []
  page.on("pageerror", (err) => pageErrors.push(err.message))
  page.on("console", (msg) => {
    if (msg.type() === "error") pageErrors.push(msg.text())
  })
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" })
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  // Fonts are system fonts on macOS, but make sure every figure decoded.
  await page.waitForFunction(() =>
    Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
  )

  const report = await page.evaluate(() => {
    const MM = 96 / 25.4
    const sheets = Array.from(document.querySelectorAll("section.sheet"))
    const rows = []
    const failures = []
    for (let i = 0; i < sheets.length; i += 1) {
      const sheet = sheets[i]
      const id = sheet.id || `#${i + 1}`
      const label = `${String(i + 1).padStart(2, "0")} ${id}`
      const main = sheet.querySelector(".sheet-main")
      const sheetRect = sheet.getBoundingClientRect()
      if (Math.abs(sheetRect.width / MM - 210) > 0.6 || Math.abs(sheetRect.height / MM - 297) > 0.6) {
        failures.push(`${label}: sheet is ${(sheetRect.width / MM).toFixed(1)}×${(sheetRect.height / MM).toFixed(1)}mm (want 210×297)`)
      }
      if (sheet.scrollHeight > sheet.clientHeight + 1) {
        failures.push(`${label}: sheet scrollHeight ${sheet.scrollHeight} > clientHeight ${sheet.clientHeight}`)
      }
      if (!main) {
        rows.push({ label, raw: true })
        continue
      }
      const mainRect = main.getBoundingClientRect()
      const overflowY = main.scrollHeight - main.clientHeight
      const overflowX = main.scrollWidth - main.clientWidth
      // Last visible child bottom in mm below the main box top.
      const elems = Array.from(main.querySelectorAll("*"))
      let lowest = 0
      let deepestOverflow = null
      let widestOverflow = null
      const tol = 1.0
      const clipped = new Set()
      for (const el of elems) {
        const style = getComputedStyle(el)
        if (style.display === "none" || style.visibility === "hidden") continue
        const rect = el.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) continue
        const bottomOver = rect.bottom - (mainRect.bottom + tol)
        const rightOver = rect.right - (mainRect.right + tol)
        const topOver = mainRect.top - (rect.top + tol)
        const leftOver = mainRect.left - (rect.left + tol)
        lowest = Math.max(lowest, rect.bottom - mainRect.top)
        const tag = `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""}`
        if (bottomOver > 0.5 || rightOver > 0.5 || topOver > 0.5 || leftOver > 0.5) {
          // A direct child may be clipped by its own overflow:hidden ancestor inside main;
          // those cases are caught by the container scroll checks below. Record anything
          // that escapes main itself.
          const sig = `${tag}|${bottomOver.toFixed(1)}|${rightOver.toFixed(1)}|${topOver.toFixed(1)}`
          if (!clipped.has(sig)) {
            clipped.add(sig)
            if (rightOver > 0.5) widestOverflow = `${tag} overflows right by ${(rightOver / MM).toFixed(2)}mm: ${el.textContent.trim().slice(0, 60)}`
            if (bottomOver > 0.5) deepestOverflow = `${tag} overflows bottom by ${(bottomOver / MM).toFixed(2)}mm: ${el.textContent.trim().slice(0, 60)}`
            if (topOver > 0.5 || leftOver > 0.5) deepestOverflow = `${tag} escapes top/left (${(topOver / MM).toFixed(2)}mm / ${(leftOver / MM).toFixed(2)}mm)`
          }
        }
      }
      // Inner clipping: code cards, frames, tables, JSON cards.
      const inner = []
      for (const card of main.querySelectorAll(".code-card")) {
        const body = card.querySelector(".code-body")
        const pre = card.querySelector("pre")
        if (pre && pre.scrollWidth > pre.clientWidth + 1) {
          inner.push(`code pre overflows horizontally by ${((pre.scrollWidth - pre.clientWidth) / MM).toFixed(2)}mm (${card.querySelector(".file")?.textContent.trim()})`)
        }
        if (body && body.scrollHeight > body.clientHeight + 1) {
          inner.push(`code body scrollHeight ${body.scrollHeight} > ${body.clientHeight}`)
        }
        const cardRect = card.getBoundingClientRect()
        if (cardRect.bottom > mainRect.bottom + 1) {
          inner.push(`code card bottom overflows main by ${((cardRect.bottom - mainRect.bottom) / MM).toFixed(2)}mm`)
        }
      }
      for (const el of main.querySelectorAll(".panel, .frame, .json-card, .terminal, .callout, .table, .cheat-table, .swatch-grid, .gallery-foot, .stat-strip")) {
        const rect = el.getBoundingClientRect()
        if (rect.right > mainRect.right + 1) {
          inner.push(`${el.className.split(" ")[0]} overflows right by ${((rect.right - mainRect.right) / MM).toFixed(2)}mm`)
        }
        if (rect.bottom > mainRect.bottom + 1) {
          // Already reported via lowest, keep the worst 3 only.
          inner.push(`${el.className.split(" ")[0]} overflows bottom by ${((rect.bottom - mainRect.bottom) / MM).toFixed(2)}mm (${el.textContent.trim().slice(0, 40)})`)
        }
        if (el.classList.contains("panel") || el.classList.contains("json-card") || el.classList.contains("terminal")) {
          if (el.scrollHeight > el.clientHeight + 1) inner.push(`.${el.className.split(" ")[0]} scrollHeight ${el.scrollHeight} > ${el.clientHeight}`)
        }
      }
      // Nowrap text overflowing its parent horizontally (chips / pills / code spans).
      for (const el of main.querySelectorAll(".pill, .chip, .cost-badge, .toc-title, .toc-page, code.inline, .theme-rule .tr-code")) {
        const rect = el.getBoundingClientRect()
        if (rect.right > mainRect.right + 1) {
          inner.push(`${el.className.split(" ")[0]} "${el.textContent.trim().slice(0, 24)}" past right edge`)
        }
      }
      const usedMM = lowest / MM
      const availMM = mainRect.height / MM
      rows.push({
        label,
        chapter: sheet.querySelector(".chapter-label")?.textContent.trim() || "",
        usedMM: Number(usedMM.toFixed(1)),
        availMM: Number(availMM.toFixed(1)),
        spareMM: Number((availMM - usedMM).toFixed(1)),
        overflowX,
        overflowY,
        preCount: main.querySelectorAll(".code-card pre").length,
      })
      if (overflowY > 1) failures.push(`${label}: .sheet-main overflows vertically by ${(overflowY / MM).toFixed(2)}mm`)
      if (overflowX > 1) failures.push(`${label}: .sheet-main overflows horizontally by ${(overflowX / MM).toFixed(2)}mm`)
      if (deepestOverflow) failures.push(`${label}: ${deepestOverflow}`)
      if (widestOverflow) failures.push(`${label}: ${widestOverflow}`)
      for (const msg of inner.slice(0, 12)) failures.push(`${label}: ${msg}`)
    }
    return { rows, failures }
  })

  console.log("sheet audit (used / available inside .sheet-main):")
  for (const r of report.rows) {
    if (r.raw) {
      console.log(`  ${r.label.padEnd(22)} raw sheet`)
    } else {
      const warn = r.spareMM < 2 ? "  <-- tight" : ""
      console.log(
        `  ${r.label.padEnd(22)} ${String(r.usedMM).padStart(6)} / ${String(r.availMM).padStart(5)} mm  spare ${String(r.spareMM).padStart(6)} mm${warn}`,
      )
    }
  }
  if (report.failures.length) {
    console.log(`\n${report.failures.length} overflow problem(s):`)
    for (const f of report.failures.slice(0, 60)) console.log("  - " + f)
    exitCode = 1
  } else {
    console.log("\nNo overflow detected in any sheet.")
  }
  if (pageErrors.length) {
    console.log(`\n${pageErrors.length} page error(s):`)
    for (const e of pageErrors.slice(0, 20)) console.log("  - " + e)
    exitCode = 1
  }

  if (!auditOnly) {
    const pdf = await page.pdf({
      path: outPath,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" },
      outline: true,
      tagged: true,
    })
    console.log(`\nWrote ${path.relative(repoRoot, outPath)} (${(pdf.length / 1024).toFixed(0)} kB)`)
  }
} finally {
  await browser.close()
}

process.exit(exitCode)
