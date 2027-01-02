import { expect, test } from "vitest"
import { raiseWater, standingWater, waterMesh } from "./water"

const said = (level: number[], deep: number[]) => ({
  corner: [10, 20] as [number, number], side: 2, tall: 3, wide: 3, rows: btoa(String.fromCharCode(...new Uint8Array(new Float32Array([...level, ...deep]).buffer))),
})
const none = NaN

test("water is drawn where it stands, and rises from the floor to there", () => {
  const water = standingWater(said([5, 5, none, 5, 5, none, none, none, none], [3, 1, none, 3, 1, none, none, none, none]))
  const mesh = waterMesh(water)
  const spots = mesh.geometry.getAttribute("position")
  expect(spots.count).toBe(4)
  expect([spots.getX(0), spots.getY(0), spots.getZ(0)]).toEqual([10, 20, 5])
  expect(mesh.geometry.index!.count).toBe(6)
  raiseWater(mesh, water, 0)
  expect(spots.getZ(0)).toBeCloseTo(2, 5) // the deepest place begins on its floor
  expect(spots.getZ(1)).toBeCloseTo(3.95, 5) // and a shallow one hidden under its own
  raiseWater(mesh, water, 1)
  expect(spots.getZ(1)).toBe(5)
})

test("no water hangs between two hollows that stand at different heights", () => {
  const water = standingWater(said([5, 9, none, 5, 9, none, none, none, none], [3, 3, none, 3, 3, none, none, none, none]))
  expect(waterMesh(water).geometry.index!.count).toBe(0)
})
