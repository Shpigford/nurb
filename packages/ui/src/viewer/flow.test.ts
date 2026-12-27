import { expect, it } from "vitest"
import { alongTube } from "./flow"

it("measures along a tube that bends, and not through the air", () => {
  // A flat ribbon in the shape of a U: 10 up, 1 across, 10 down.
  const way: [number, number][] = [...Array.from({ length: 11 }, (_, y) => [0, y] as [number, number]), ...Array.from({ length: 11 }, (_, y) => [1, 10 - y] as [number, number])]
  const corners: number[] = []
  for (let n = 0; n + 1 < way.length; n++) {
    const [[a, b], [c, d]] = [way[n], way[n + 1]]
    corners.push(a, b, 0, c, d, 0, a, b, 0.2, c, d, 0, c, d, 0.2, a, b, 0.2)
  }
  const along = alongTube(corners, null, [0, -1, 0])
  const at = (x: number, y: number) => along[corners.findIndex((_, i) => i % 3 === 0 && corners[i] === x && corners[i + 1] === y) / 3]
  expect(at(0, 0)).toBeLessThan(0.02)
  expect(at(0, 10)).toBeCloseTo(0.48, 1)
  expect(at(1, 0)).toBeGreaterThan(0.98)
})
