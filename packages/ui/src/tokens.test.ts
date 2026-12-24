import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const css = readFileSync(resolve(__dirname, "../tokens.css"), "utf8")
const [first, second] = css.split(':root[data-theme="dark"]')
const read = (text: string) => Object.fromEntries([...text.matchAll(/--color-([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]))
const themes = { light: read(first), dark: { ...read(first), ...read(second) } }

const light = (hex: string) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a: string, b: string) => {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

describe.each(Object.entries(themes))("%s", (_, color) => {
  // White on this orange is 3.2:1. The maintainer chose it over near-black at 5.5:1, so 4.5:1 is not asked for here.
  it("words on the accent are white, and read better hovered than at rest", () => {
    expect(color.accent).toBe("#ff5230")
    expect(color["on-accent"]).toBe("#ffffff")
    expect(contrast(color["on-accent"], color["accent-hover"])).toBeGreaterThan(contrast(color["on-accent"], color.accent))
  })
  it.each(["ground", "raised", "stage", "line-soft", "accent-wash", "picked", "pass-wash", "warn-wash", "fail-wash"])("muted words on %s can be read", (ground) => {
    expect(contrast(color.muted, color[ground])).toBeGreaterThanOrEqual(4.5)
  })
})
