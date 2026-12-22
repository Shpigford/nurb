import { Group, PerspectiveCamera, Vector3 } from "three"
import { expect, it } from "vitest"
import { cameraOf, viewOf } from "./views"

const part = new Group()
part.position.set(5, -3, 2) // where plating put it
part.updateMatrixWorld()
const camera = (aspect = 1.5) => new PerspectiveCamera(45, aspect, 0.1, 1000)

it("brings the camera back to where a view was saved", () => {
  const view = camera()
  view.position.set(60, -70, 50)
  const target = new Vector3(4, 2, 9)
  const saved = viewOf("Latch", part, view, target)
  expect(saved.at).toEqual([-1, 5, 7])
  const back = cameraOf(saved, part, view)
  expect(back.position.distanceTo(view.position)).toBeLessThan(1e-6)
  expect(back.target.distanceTo(target)).toBeLessThan(1e-6)
})

it("shows as many mm in a tall window as in a wide one", () => {
  const latch = { name: "Latch", at: [0, 0, 0] as [number, number, number], from: [1, -1, 1] as [number, number, number], across: 40 }
  const far = (aspect: number) => {
    const { position, target } = cameraOf(latch, part, camera(aspect))
    return position.distanceTo(target)
  }
  const half = Math.tan((22.5 * Math.PI) / 180)
  expect(2 * far(1.5) * half).toBeCloseTo(40)
  expect(2 * far(0.5) * half * 0.5).toBeCloseTo(40)
})

it("keeps a heading when it looks straight down", () => {
  const { position, target } = cameraOf({ name: "Top", at: [0, 0, 0], from: [0, 0, 1], across: 40 }, part, camera())
  expect(position.y).toBeLessThan(target.y)
})
