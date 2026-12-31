import { Vector3 } from "three"
import { expect, it } from "vitest"
import springs from "../../../../../engine/tests/springs_given.json"
import { bendOf, given, timelineOf, vec, Way, type Look, type Part, type Spring } from "./way"

// The engine held every step against these sums. A page that bends a hook in another way draws it through the wall.
it("bends a spring just as the engine does", () => {
  for (const { spring, share, points, bent } of springs) {
    points.forEach((point, n) => {
      const now = given(vec(point), [bendOf(spring as unknown as Spring)], share)
      expect(now.distanceTo(vec(bent[n]))).toBeLessThan(1e-4)
    })
  }
})

const screw = (group: number, name = "screw"): Part => ({ kind: "screw", name, objects: [group], way: [{ off: [0, 0, 30] }, { off: [0, 0, 0] }], about: [0, 0, 0], held: 8, group })
const look = (x: number): Look => ({ toward: [0.6, -0.6, 0.5], over: false, box: [[x, 0, 0], [x + 5, 5, 40]] })
const line = (looks: Look[], parts: Part[]) => timelineOf({ looks, parts: parts.map((part) => ({ part, way: new Way(part, 5) })), first: false }, 100, null, false)

it("lets alike pieces overlap in time only where their ways can't meet", () => {
  const far = line([look(0), look(20)], [screw(0), screw(1)])
  expect(far.phases).toHaveLength(1)
  expect(far.phases[0].items[1].start).toBeLessThan(far.phases[0].items[0].end)
  const near = line([look(0), look(3)], [screw(0), screw(1)])
  expect(near.phases[0].items[1].start).toBeGreaterThanOrEqual(near.phases[0].items[0].end)
  // Other pieces come after it, with a look of their own.
  const other = line([look(0), look(20)], [screw(0), screw(1, "nut")])
  expect(other.phases[1].items[0].start).toBeGreaterThan(other.phases[0].items[0].end)
})

it("doesn't turn the thing over for screws alone in a short film, and they go in once their piece sits", () => {
  const over: Look = { ...look(0), over: true }
  const parts = [{ ...screw(0, "side"), kind: "set" }, screw(1), screw(2)]
  const step = { looks: [look(0), over, over], parts: parts.map((part) => ({ part, way: new Way(part, 5) })), first: false }
  expect(timelineOf(step, 100, null, true).phases.map((phase) => phase.look.over)).toEqual([false, true])
  const short = timelineOf(step, 100, null, true, true)
  expect(short.phases.map((phase) => phase.look.over)).toEqual([false])
  const [side, ...screws] = short.phases[0].items
  expect(screws).toHaveLength(2)
  for (const one of screws) expect(one.start).toBeGreaterThan(side.end)
})

it("lets screws go in with their piece once somebody knows them, all at once where they go the same way", () => {
  const parts = [{ ...screw(0, "side"), kind: "set" }, screw(1), screw(2, "longer")]
  const at = (toward: Look["toward"]): Look => ({ ...look(0), toward })
  const lasts = (looks: Look[], known: boolean) => timelineOf({ looks, parts: parts.map((part) => ({ part, way: new Way(part, 5) })), first: false }, 100, null, true, true, known)
  const near = [look(0), at([0.6, 0.6, 0.5]), at([0.6, 0.6, 0.5])]
  expect(lasts(near, false).phases).toHaveLength(2)
  const known = lasts(near, true)
  expect(known.phases).toHaveLength(1)
  const [side, one, other] = known.phases[0].items
  expect(one.start).toBeGreaterThan(side.end)
  expect(other.start).toBeLessThan(one.end)
  // From the back nobody would see them, so the eye still goes there.
  expect(lasts([look(0), at([-0.6, 0.6, 0.5]), at([-0.6, 0.6, 0.5])], true).phases).toHaveLength(2)
})

it("moves evenly between two poses, and a lid on a thread turns one round for each pitch", () => {
  const lid = new Way({ ...screw(0), kind: "thread", pitch: 4, threaded: 8 }, 5)
  expect(lid.pose(lid.long).turn.angleTo(lid.pose(lid.long - 4).turn)).toBeCloseTo(0, 5)
  expect(lid.pose(lid.long).turn.angleTo(lid.pose(lid.long - 2).turn)).toBeCloseTo(Math.PI, 5)
  expect(lid.pose(lid.long - 12).off.distanceTo(new Vector3(0, 0, 12))).toBeLessThan(1e-9)
})
