import { Mesh, OrthographicCamera, RingGeometry } from "three"
import { expect, it } from "vitest"
import { flatten, rimAround } from "./rimAround"

// One px to the mm, with the ring's middle at 200, 200.
const camera = new OrthographicCamera(-200, 200, 200, -200, 0.1, 100)
camera.position.z = 10
camera.updateMatrixWorld()
const ring = (inner: number, outer: number) => flatten([new Mesh(new RingGeometry(inner, outer, 64))], camera, { left: 0, top: 0, width: 400, height: 400 }, null)

it("takes a click inside a hole to the nearest edge around it", () => {
  const rim = rimAround(ring(50, 150), 230, 200)!
  expect(rim.off).toBeCloseTo(20, 0)
  expect(rim.way).toEqual([1, 0])
})

it("finds a rim of any thickness at any distance", () => {
  for (const inner of [10, 37, 73, 140]) {
    for (const off of [0, 0.3, 0.6, 0.9]) expect(rimAround(ring(inner, inner + 2), 200, 200 + off * inner)?.off).toBeLessThanOrEqual(inner)
  }
})

it("leaves a click beside the part alone", () => {
  expect(rimAround(ring(50, 150), 380, 200)).toBeUndefined()
  expect(rimAround(ring(50, 150), 310, 310)).toBeUndefined()
})
