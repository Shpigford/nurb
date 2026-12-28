import { BoxGeometry } from "three"
import { expect, test } from "vitest"
import { seenFrom, shownFrom } from "./facing"

/** The same scenes, with the same answers, are in engine/tests/test_facing.py. */
const boxes = (...rows: [number, number, number, number, number, number][]) =>
  rows.flatMap(([w, d, h, x, y, z]) => {
    const box = new BoxGeometry(w, d, h).toNonIndexed().translate(x, y, z)
    return [...box.getAttribute("position").array]
  })
const THING = boxes([100, 30, 80, 0, 0, 40])
const WALL = [200, 6, 160, 0, 20, 50] as [number, number, number, number, number, number]
const ISO = [0.7, -0.75, 0.6] as const
const SEATED = [-0.375, -0.927, 0.364] as const

test.each([
  ["nothing around it", []],
  ["a lamp in front of a wall", [WALL]],
  ["a shelf in a corner", [WALL, [6, 200, 160, -60, 0, 50]]],
  ["on a desk with a pot before it", [[300, 200, 4, 0, 0, -2], [40, 40, 50, 0, -60, 25]]],
] as [string, [number, number, number, number, number, number][]][])("%s is seen as before", (_, around) => {
  expect(seenFrom(THING, boxes(...around), ISO)).toBe(ISO)
})

test("a wall on the side the camera stands on sends it to the other side", () => {
  const around = boxes([200, 6, 160, 0, -20, 50])
  expect(seenFrom(THING, around, ISO)).toEqual([-0.7, 0.75, 0.6])
  expect(seenFrom(THING, around, SEATED)).toEqual([0.375, 0.927, 0.364])
  expect(seenFrom(THING, boxes(WALL, [6, 200, 160, 60, 0, 50]), ISO)).toEqual([-0.7, -0.75, 0.6])
})

test("a thing with walls all round is seen from where it always was", () => {
  const around = boxes([200, 6, 160, 0, -60, 50], [200, 6, 160, 0, 60, 50], [6, 200, 160, -90, 0, 50], [6, 200, 160, 90, 0, 50], [200, 200, 6, 0, 0, 130])
  expect(shownFrom(THING, around, ISO)).toBeLessThan(0.35)
  expect(seenFrom(THING, around, ISO)).toBe(ISO)
})
