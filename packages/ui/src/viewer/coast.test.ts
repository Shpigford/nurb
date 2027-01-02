import { expect, it } from "vitest"
import { PerspectiveCamera } from "three"
import { PartControls } from "./PartControls"

it("coasts as far in the same time on a screen with 60 pictures a second and on one with 120", () => {
  const turned = (rate: number) => {
    const camera = new PerspectiveCamera()
    camera.up.set(0, 0, 1)
    camera.position.set(0, -100, 0)
    const canvas = document.createElement("canvas")
    Object.defineProperty(canvas, "clientHeight", { value: 100 })
    const controls = new PartControls(camera, canvas)
    controls.update()
    controls.push(0, 0, 0.5, 0, 1)
    for (let frame = 0; frame < rate / 10; frame++) {
      controls.settle(1000 / rate)
      controls.update()
    }
    const angle = controls.getAzimuthalAngle()
    controls.dispose()
    return angle
  }
  expect(turned(120)).toBeCloseTo(turned(60), 5)
  expect(Math.abs(turned(60))).toBeGreaterThan(0.1)
})
