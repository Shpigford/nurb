import { describe, it, expect } from "vitest"
import { readSize, adjustable, decimals, typedNumber, dirtyValues, numberedRows, paramLayout, paramWords, sliderRange, tidy } from "./paramsState"
import type { Param } from "../types"

const width: Param = { name: "width", kind: "float", default: 40.0 }
const count: Param = { name: "count", kind: "int", default: 4, description: "how many" }
const flag: Param = { name: "flag", kind: "bool", default: false }
const name: Param = { name: "label", kind: "str", default: "x" }

describe("paramsState", () => {
  it("groups only a plain numbered run of one kind", () => {
    const rows = (names: string[], kind: Param["kind"] = "bool") =>
      numberedRows(names.map((name): Param => ({ name, kind, default: 1 }))).map((row) => ("items" in row ? `${row.label} ${row.items.map((i) => i.number).join(" ")}` : (row as Param).name))
    expect(rows(["tag_01", "active_01", "tag_02", "active_02", "lid"])).toEqual(["Tag 01 02", "Active 01 02", "lid"])
    expect(rows(["row2", "row0", "row1"])).toEqual(["Row 0 1 2"])
    expect(rows(["shelf_1_mm", "shelf_2_mm"], "float")).toEqual(["Shelf 1 2"])
    // A gap, a start that is no first one, one alone, a second number, or a kind with a tall row of its own.
    for (const apart of [["leg_1", "leg_3"], ["m3", "m4"], ["tag_01"], ["cell_1_1", "cell_1_2"]]) expect(rows(apart)).toEqual(apart)
    expect(rows(["ink_1", "ink_2"], "color")).toEqual(["ink_1", "ink_2"])
    expect(numberedRows([{ name: "a_1", kind: "bool", default: true }, { name: "a_2", kind: "str", default: "" }] as Param[])).toHaveLength(2)
  })

  it("leaves a size's unit to its box", () => {
    expect(paramWords({ name: "drawer_mm", kind: "float" })).toBe("Drawer")
    expect(paramWords({ name: "lid_deg", kind: "int" })).toBe("Lid")
    expect(paramWords({ name: "tag_mm", kind: "str" })).toBe("Tag mm")
  })

  it("spans half to double and never starts a positive int at zero", () => {
    expect(sliderRange(40, false)).toEqual({ lo: 20, hi: 80, step: 1 })
    expect(sliderRange(4, true)).toEqual({ lo: 2, hi: 8, step: 1 })
    expect(sliderRange(1, true).lo).toBe(1)
    const zero = sliderRange(0, false)
    expect(zero.lo).toBe(0)
    expect(zero.hi).toBe(1)
  })

  it("keeps a negative default inside its range", () => {
    const range = sliderRange(-3, false)
    expect(range.lo).toBeLessThanOrEqual(-3)
    expect(range.hi).toBeGreaterThanOrEqual(-3)
  })

  it("never gives an int slider fewer than four stops", () => {
    const range = sliderRange(1, true)
    expect(range.hi - range.lo).toBeGreaterThanOrEqual(4)
  })

  it("keeps a fractional default on the step grid", () => {
    expect(sliderRange(9.5, false)).toEqual({ lo: 4.7, hi: 19, step: 0.1 })
    expect(sliderRange(92.5, false)).toEqual({ lo: 46.2, hi: 185, step: 0.1 })
    expect(sliderRange(0.25, false).step).toBe(0.01)
  })

  it("tidies to a number someone would write", () => {
    expect(tidy(0.30000000000000004, 0.1)).toBe(0.3)
    expect(tidy(42.00000001, 1)).toBe(42)
  })

  it("counts written decimal places and caps runaway fractions", () => {
    expect(decimals(12)).toBe(0)
    expect(decimals(9.5)).toBe(1)
    expect(decimals(1 / 3)).toBe(4)
    expect(decimals(1e-7)).toBe(0)
  })

  it("gives controls to everything but a default the engine cannot carry", () => {
    expect(adjustable(width) && adjustable(count) && adjustable(flag)).toBe(true)
    expect(adjustable(name)).toBe(true)
    expect(adjustable({ name: "pick", kind: "choice", default: "a", options: ["a"] })).toBe(true)
    expect(adjustable({ name: "tuple", kind: "other" as Param["kind"], default: "(1, 2)" })).toBe(false)
    // A float("nan") default reaches the page as null, and a slider has no range for it.
    expect(adjustable({ name: "tweak", kind: "float", default: null as unknown as number })).toBe(false)
  })

  it("keeps only what differs from the declared default", () => {
    const params = [width, count, flag, name]
    expect(dirtyValues(params, {})).toEqual({})
    expect(dirtyValues(params, { width: 40.0, count: 4 })).toEqual({})
    expect(dirtyValues(params, { width: 55, flag: true })).toEqual({ width: 55, flag: true })
  })
})


describe("paramLayout", () => {
  const f = (name: string, extra: Partial<Param> = {}): Param => ({ name, kind: "float", default: 1, ...extra })

  it("leaves an untagged part exactly as it was", () => {
    const rows = [f("a"), f("b")]
    expect(paramLayout(rows)).toEqual({ lead: rows, folds: [] })
  })

  it("leads with main, groups in signature order, and the rest under More", () => {
    const got = paramLayout([f("w", { group: "Size" }), f("t", { main: true, group: "Text" }), f("x"), f("h", { group: "Size" })])
    expect(got.lead.map((p) => p.name)).toEqual(["t"])
    expect(got.folds.map((g) => [g.name, g.params.map((p) => p.name)])).toEqual([
      ["Size", ["w", "h"]],
      ["More", ["x"]],
    ])
  })
})

it("reads a typed size with a comma or a unit, and nothing else", () => {
  expect(["2.5", "2,5", " 2.5 mm ", "-4"].map(typedNumber)).toEqual([2.5, 2.5, 2.5, -4])
  expect(["", " ", "mm", "abc", "1,234.5"].map(typedNumber)).toEqual([NaN, NaN, NaN, NaN, NaN])
})

it("takes inches for a size in mm, and only where they are said", () => {
  const width = { name: "width", kind: "float" as const, default: 100 }
  expect(["4 in", "4-1/2 in", "4 1/2\"", "101,6", "101.6 mm", "120"].map((text) => readSize(width, text))).toEqual([101.6, 114.3, 114.3, 101.6, 101.6, 120])
  expect(["4-1/2", "four", "", "in"].map((text) => readSize(width, text))).toEqual([NaN, NaN, NaN, NaN])
  // Nobody has four inches of brackets, or an angle in them.
  expect(readSize({ name: "bracket_count", kind: "int", default: 4 }, "4 in")).toBeNaN()
  expect(readSize({ name: "lean_angle", kind: "float", default: 4 }, "4 in")).toBeNaN()
})
