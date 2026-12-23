import { describe, expect, it } from "vitest"
import type { Feature, Measurement, Selected } from "@nurb/ui"
import { featureChip, featureText, joinSpots, measureReadout, measureText, splitSpots, spotPlace, spotText } from "./spot"

describe("spotText", () => {
  it("names the spot in the part's mm and says which way its face points", () => {
    expect(spotText([12.04, -3.96, 42], [0, 0, 1])).toBe("This spot on the part: 12, -4, 42 mm, on a face pointing up.")
    expect(spotText([0, 5.25, 1], [-1, 0, 0])).toBe("This spot on the part: 0, 5.3, 1 mm, on a side face pointing -X.")
    expect(spotText([1, 2, 3], [0.6, 0, 0.8])).toBe("This spot on the part: 1, 2, 3 mm, on a sloped face.")
  })
})

describe("splitSpots", () => {
  const spot = spotText([12, -4, 42], [0, 0, 1])

  it("reads the place back out of a spot sentence", () => {
    expect(spotPlace(spot)).toBe("12, -4, 42")
    expect(spotPlace("make this wall thicker")).toBeNull()
  })

  it("round-trips the spots and the typed words", () => {
    const sent = joinSpots([spot], "make this wall thicker")
    expect(sent).toBe(`${spot}\nmake this wall thicker`)
    expect(splitSpots(sent)).toEqual({ spots: [spot], rest: "make this wall thicker" })
    expect(joinSpots([spot], "")).toBe(spot)
    expect(splitSpots("no spots here")).toEqual({ spots: [], rest: "no spots here" })
  })
})

it("names a spot on the object shown beside the part, and reads it back as a spot", () => {
  const said = spotText([1, 2, 3], [0, 0, 1], "object")
  expect(said).toBe("This spot on the object: 1, 2, 3 mm, on a face pointing up.")
  expect(spotPlace(said)).toBe("1, 2, 3")
})

const face = (at: [number, number, number], more: Partial<Feature> = {}): Feature =>
  ({ kind: "face", at, normal: [0, 0, 1], piece: -1, slack: 0, on: "part", ...more })

describe("measureReadout and measureText", () => {
  const walls: Measurement = { first: face([1, 2, 3]), second: face([4, 6, 3]), spots: 5, gap: { mm: 3.354, from: [1, 2, 3], to: [4, 2, 3], about: false } }

  it("gives the gap to a hundredth, and the clicks' own distance after it", () => {
    expect(measureReadout(walls)).toEqual({ main: "Gap 3.35 mm", more: ["5 mm between the spots you clicked"] })
    expect(measureText(walls)).toBe("Measured gap 3.35 mm between the flat face at (1, 2, 3) and the flat face at (4, 6, 3) mm. 5 mm between the spots you clicked.")
  })

  it("says about when a curve was drawn with flat pieces, and gives a tenth", () => {
    expect(measureReadout({ ...walls, gap: { ...walls.gap!, about: true } }).main).toBe("Gap about 3.4 mm")
  })

  it("says so when the pieces are not where they were built", () => {
    expect(measureReadout({ ...walls, moved: true }, "pulled apart").more).toContain("With the pieces pulled apart")
    expect(measureReadout({ ...walls, moved: true }, "at 90°").more).toContain("With the pieces at 90°")
  })

  it("answers for one hole at once, and gives two holes' centers", () => {
    const hole = face([0, 0, 0], { kind: "hole", across: 5.2, length: 10 })
    expect(measureReadout({ first: hole }).main).toBe("Hole, 5.2 mm across")
    expect(measureReadout({ ...walls, first: hole, second: hole, centers: 20 }).more).toEqual(["Centers 20 mm apart"])
  })

  it("measures spot to spot where there is nothing but spots, and never calls touching a gap", () => {
    expect(measureReadout({ ...walls, gap: { ...walls.gap!, mm: 5 } })).toEqual({ main: "Distance 5 mm", more: [] })
    expect(measureReadout({ ...walls, gap: { ...walls.gap!, mm: 0 } }).main).toBe("These touch")
  })
})

describe("a picked feature", () => {
  const groove = { ...face([-26.4, 38.1, 2.5], { kind: "groove", across: 15, length: 51.5 }), id: "a", count: 8 } as Selected

  it("says what it is, how many there are and where, and reads back as a chip", () => {
    const said = featureText(groove)
    expect(said).toBe("This feature on the part: round groove, 15 mm across, 51.5 mm long, 8 alike, at -26.4, 38.1, 2.5 mm.")
    expect(featureChip(said)).toEqual({ name: "Round groove", detail: "15 mm, 8 alike" })
    expect(splitSpots(joinSpots([said], "make these wider"))).toEqual({ spots: [said], rest: "make these wider" })
  })

  it("names the setting that drives it, and which way a flat face points", () => {
    const said = featureText({ ...face([0, 0, 4]), id: "b", count: 1 } as Selected, "height")
    expect(said).toBe("This feature on the part: flat face, pointing up, at 0, 0, 4 mm. The setting height drives it.")
    expect(featureChip(said)).toEqual({ name: "Flat face", detail: "pointing up" })
    // The agent reads the axis, and a person reads the side.
    const side = featureText({ ...face([0, 0, 4]), normal: [0, -1, 0], id: "c", count: 1 } as Selected)
    expect(side).toContain("pointing -Y")
    expect(featureChip(side)?.detail).toBe("pointing to the front")
    expect(featureChip("make the flat face, at the top, taller")).toBeNull()
  })
})

it("names a click on a scan or a sculpted surface as a spot, which the chat shows as one", () => {
  const said = featureText({ ...face([1, 2, 3]), kind: "spot", id: "d", count: 1 } as Selected)
  expect(said).toBe("This spot on the part: 1, 2, 3 mm, on a face pointing up.")
  expect(spotPlace(said)).toBe("1, 2, 3")
})
