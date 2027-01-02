import { beforeEach, describe, expect, it } from "vitest"
import { installHostStyleFixes } from "@/lib/host"

beforeEach(() => {
  document.getElementById("stx-host-scroll-fix")?.remove()
})

describe("host style fixes", () => {
  it("installs one host-document rule that keeps body static while scroll-locked", () => {
    installHostStyleFixes()
    installHostStyleFixes()
    const styles = document.querySelectorAll("#stx-host-scroll-fix")
    expect(styles).toHaveLength(1)
    const css = styles[0]?.textContent ?? ""
    expect(css).toContain("html body[data-scroll-locked]")
    expect(css).toContain("position:static !important")
  })
})
