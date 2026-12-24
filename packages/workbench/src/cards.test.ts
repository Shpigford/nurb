import { describe, expect, it } from "vitest"
import { partCard, priced } from "./cards"
import { part } from "./fixtures"

describe("priced", () => {
  it("is the part at its defaults, not where the sliders were left (#520)", () => {
    const bracket = part("bracket", "/b.glb")
    bracket.overrides = { wall: 6 }
    bracket.build!.slice = { kind: "slice", seconds: 1800, grams: 15 }
    bracket.default_slice = { kind: "slice", seconds: 600, grams: 5 }
    expect(priced(bracket)).toEqual({ seconds: 600, grams: 5 })

    bracket.default_slice = null
    expect(priced(bracket)).toBeNull()
  })
})

describe("partCard", () => {
  const built = { status: "ok" as const, id: "r1", started_at: "t0", finished_at: "t1", thumbnail_url: null, stats: {} }
  const hook = { id: "p1", name: "hook", title: null, assembly: null, revision: 1, archived: false, source: "x" }

  it("calls a built part with a failed check one that needs a fix, and ignores a warning", () => {
    expect(partCard({ ...hook, build: { ...built, passed: false } }).status).toBe("fix")
    expect(partCard({ ...hook, build: { ...built, passed: true, findings: [{ rule: "requirement", severity: "fail", message: "missed" }] } }).status).toBe("fix")
    expect(partCard({ ...hook, build: { ...built, passed: true, findings: [{ rule: "orientation", severity: "warn", message: "side" }] } }).status).toBe("built")
    expect(partCard({ ...hook, build: built }).status).toBe("built")
  })

  it("knows a part with pieces that are not printed", () => {
    expect(partCard({ ...hook, build: { ...built, stats: { making: { printed: 1, rows: [{ how: "sheet", name: "Seat", count: 1 }] } } } }).mixed).toBe(true)
    expect(partCard({ ...hook, build: built }).mixed).toBe(false)
  })
})
