import { expect, it } from "vitest"
import type { FaceControl, HoleControl, Param, Params } from "@nurb/ui"
import { shows, sizeChange } from "./sizeChange"
import { sizeHandles } from "./sizeHandles"

const float = (name: string, value: number): Param => ({ name, kind: "float", default: value })
const face = (over: Partial<FaceControl>): FaceControl => ({ param: "wall", axis: 0, center: [-38, 0, 2], sign: 1, travel: 1, position: false, ...over })
const bore: HoleControl = { param: "bore", center: [0, 0, 0], axis: 2, diameter: 6, depth: 4 }

function going(params: Param[], values: Params, box: [number, number, number], stats = {}, shown?: Map<string, boolean>) {
  return sizeChange({ params, values, built: {}, box, stats, handles: sizeHandles(params, {}, box), shown })
}

const plate = [float("width", 80), float("depth", 60), float("bore", 6), float("wall", 2), float("catch", 0.6)]

it("draws the outline, the hole and the side the engine knows", () => {
  expect(going(plate, { width: 90 }, [80, 60, 4])).toEqual({ outline: { x: 90 } })
  expect(going(plate, { bore: 8 }, [80, 60, 4], { hole_controls: [bore] })).toEqual({ holes: [{ hole: bore, diameter: 8 }] })
  // The same hole, from a parameter that is its radius.
  expect(going([float("bore", 3)], { bore: 4 }, [80, 60, 4], { hole_controls: [bore] })?.holes?.[0].diameter).toBe(8)
  const walls = [face({}), face({ center: [38, 0, 2], sign: -1, travel: -1 })]
  expect(going(plate, { wall: 3 }, [80, 60, 20], { face_controls: walls })).toEqual({ sides: walls.map((f) => ({ face: f, by: 1 })) })
  const ends = [face({ param: "length", sign: -1, travel: -0.5 }), face({ param: "length", sign: 1, travel: 0.5 })]
  expect(going([float("length", 80)], { length: 70 }, [80, 60, 4], { face_controls: ends })).toEqual({ outline: { x: 70 } })
})

it("draws nothing rather than guess", () => {
  expect(going(plate, {}, [80, 60, 4])).toBeNull()
  expect(going(plate, { catch: 0.7 }, [80, 60, 4])).toBeNull()
  // One known size beside an unknown one is half an answer.
  expect(going(plate, { width: 90, catch: 0.7 }, [80, 60, 4])).toBeNull()
  // A round part is as deep as it is wide, and one number does both.
  expect(going([float("diameter", 40)], { diameter: 50 }, [40, 40, 10])).toBeNull()
  expect(going(plate, { width: 90 }, [80, 60, 4], {}, new Map([["width", false]]))).toBeNull()
  // Two sizes that agree today are still two sizes.
  expect(going([float("width", 40), float("depth", 40)], { width: 50 }, [40, 40, 10])).toEqual({ outline: { x: 50 } })
})

it("takes a rib as long as the part for a rib, until a build shows it is the part", () => {
  const ribbed = [float("rib_width", 60)]
  expect(going(ribbed, { rib_width: 49 }, [60, 40, 16])).toBeNull()
  expect(going(ribbed, { rib_width: 49 }, [60, 40, 16], {}, new Map([["rib_width", true]]))).toEqual({ outline: { x: 49 } })
})

it("learns from a build what a size moves", () => {
  const was = { box: [80, 160, 4] as [number, number, number], values: {} }
  const now = (box: [number, number, number], values: Params = { width: 90 }) => shows(plate, was, { box, values })
  expect(now([90, 160, 4])).toEqual(["width", true])
  expect(now([90, 180, 4])).toEqual(["width", false]) // it moves the depth as well
  expect(now([80, 160, 4])).toEqual(["width", false]) // it moves nothing of the box
  expect(now([86, 160, 4])).toEqual(["width", false]) // not by as much as it changed
  expect(now([90, 180, 4], { width: 90, depth: 70 })).toBeNull()
})
