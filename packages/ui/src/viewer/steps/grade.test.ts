import { beforeEach, expect, it, vi } from "vitest"
import type { Grade } from "./grade"

let gradeFor: typeof import("./grade").gradeFor
let GRADES: Grade[]
let tried: number[]
let chip: string
/** A computer that takes this long for each grade. */
const takes = (...ms: (number | null)[]) => async (grade: Grade) => (tried.push(GRADES.indexOf(grade)), ms[GRADES.indexOf(grade)])
beforeEach(async () => {
  tried = []
  chip = "Apple GPU"
  vi.resetModules()
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation((() => ({ getExtension: () => ({ loseContext() {} }), getParameter: () => chip })) as never)
  ;({ gradeFor, GRADES } = await import("./grade"))
})

it("draws as richly as the computer keeps up with, and asks it once for each design", async () => {
  expect(await gradeFor("plant", takes(8, 5, 3))).toBe(GRADES[0])
  expect(await gradeFor("plant", takes(900, 900, 900))).toBe(GRADES[0])
  expect(tried).toEqual([0])
  // A larger design can need less, and from then on nothing richer is tried.
  expect(await gradeFor("cart", takes(300, 30, 20))).toBe(GRADES[1])
  expect(await gradeFor("robot", takes(1, 30, 20))).toBe(GRADES[1])
  expect(tried).toEqual([0, 0, 1, 1])
})

it("never draws the richest one where there is no graphics chip, which can take it seconds", async () => {
  chip = "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)"
  expect(await gradeFor("cart", takes(2000, 500, 50))).toBe(GRADES[2])
  expect(tried).toEqual([2])
})

it("leaves the pictures where nothing keeps up, and tries again later, because the computer may just be busy", async () => {
  expect(await gradeFor("cart", takes(900, 700, 300))).toBeNull()
  expect(await gradeFor("cart", takes(900, 700, 90))).toBe(GRADES[2])
  // The page was hidden meanwhile, and nobody can say.
  expect(await gradeFor("other", takes(null, null, null))).toBe(GRADES[2])
})
