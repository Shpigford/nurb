import { describe, expect, it } from "vitest"
import type { Param } from "@nurb/ui"
import { sideCalled, sizeHandles } from "./sizeHandles"

const float = (name: string, value: number): Param => ({ name, kind: "float", default: value })

describe("sizeHandles", () => {
  it("puts each size on the axis its value is the extent of", () => {
    const params = [float("width", 80), float("height", 120), float("wall", 2)]
    const got = sizeHandles(params, {}, [80, 120, 2])
    expect(got.map((h) => [h.param.name, h.axis])).toEqual([
      ["width", "x"],
      ["height", "y"],
    ])
  })

  it("reads the values the part was built at, not its defaults", () => {
    const got = sizeHandles([float("width", 80)], { width: 95 }, [95, 10, 10])
    expect(got.map((h) => h.axis)).toEqual(["x"])
  })

  it("gives a square box's sizes to the axes their names say", () => {
    const params = [float("depth", 50), float("width", 50), float("height", 50)]
    const got = sizeHandles(params, {}, [50, 50, 50])
    expect(got.map((h) => [h.param.name, h.axis])).toEqual([
      ["width", "x"],
      ["depth", "y"],
      ["height", "z"],
    ])
  })

  it("leaves out a detail, a count, a locked size and a size that does not match", () => {
    const params: Param[] = [
      float("chamfer_size", 1),
      float("hole_diameter", 10),
      { name: "width_units", kind: "int", default: 2 },
      float("length", 60),
      float("inner_width", 76),
    ]
    expect(sizeHandles(params, {}, [80, 10, 1])).toEqual([])
    expect(sizeHandles([float("length", 60)], {}, [60, 5, 5], new Set(["length"]))).toEqual([])
  })

  it("has nothing to say without a box", () => {
    expect(sizeHandles([float("width", 80)], {}, undefined)).toEqual([])
  })
})

it("never calls two sides of one part the same", () => {
  expect(sideCalled("z", ["length", "height", "thickness_base"]).name).toBe("height")
  expect(sideCalled("z", ["length", "height"])).toEqual({ name: "thickness", word: "thick" })
  expect(sideCalled("z", ["width", "wall"])).toEqual({ name: "height", word: "high" })
  expect(sideCalled("x", ["shelf_width"]).name).toBe("length")
})
