import { describe, expect, it } from "vitest"
import type { Param } from "../types"
import { readSize, saidIn, sizeSaid } from "./paramsState"

const at = (value: number, more: Partial<Param> = {}): Param => ({ name: "width", kind: "float", default: value, unit: "in", mm: 1, ...more })

describe("a size said in inches", () => {
  it.each([[762, "30"], [725.4875, "28-9/16"], [17.9, "0.705"], [3.175, "1/8"], [0.2, "0.0079"], [-38.1, "-1-1/2"], [0, "0"], [726, "28.583"]])("shows %d mm as %s", (mm, text) => {
    expect(saidIn(at(mm))!.text(mm)).toBe(text)
  })

  it.each([["28-9/16", 725.4875], ["28 9/16 in", 725.4875], ["9/16", 14.2875], ["28.5\"", 723.9], ["28,5", 723.9], ["18 mm", 18], ["-1-1/2", -38.1], ["1/3", 8.466667]])("takes %s", (text, mm) => {
    expect(readSize(at(762), text)).toBe(mm)
  })

  it.each(["", "wide", "1/0", "3-", "1/2/3", "--5", "2 ft", "1e3"])("makes no size of %j", (text) => {
    expect(Number.isFinite(readSize(at(762), text))).toBe(false)
  })

  it("knows its own words for a size it can't say exactly", () => {
    for (const text of ["0.705", "0.705 in", "0.705\""]) expect(saidIn(at(17.9))!.same(text, 17.9)).toBe(true)
  })

  it("steps by a sixteenth, and by a sixty-fourth under an inch", () => {
    const said = saidIn(at(762))!
    expect(said.snap(762 + said.step)).toBe(763.5875)
    expect(saidIn(at(17.9))!.step).toBeCloseTo(25.4 / 64)
  })

  it("takes only whole inches where the source holds a whole number", () => {
    const whole: Param = { ...at(30, { mm: 25.4 }), kind: "int" }
    expect(readSize(whole, "28-9/16")).toBeNaN()
    expect(readSize(whole, "28")).toBe(28)
  })
})

it("says a source's inches in mm for somebody who works in mm", () => {
  const param = at(30, { unit: "mm", mm: 25.4 })
  expect(saidIn(param)!.text(30)).toBe("762")
  expect(readSize(param, "700")).toBe(27.559055)
  expect(saidIn(param)!.text(27.559055)).toBe("700")
})

it("leaves every other size as it was", () => {
  const plain = { name: "width", kind: "float" as const, default: 762 }
  expect(saidIn(plain)).toBeNull()
  expect(sizeSaid(plain, 762)).toBeNull()
  // A whole number of mm can't hold a sixteenth.
  expect(saidIn({ ...at(762), kind: "int" })).toBeNull()
  expect(readSize(plain, "28-9/16")).toBeNaN()
})
