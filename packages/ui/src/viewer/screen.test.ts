import { BoxGeometry, Matrix4 } from "three"
import { expect, it } from "vitest"
import { glassOn } from "./screen"

it("finds the glass of a screen by its size, however the box is turned", () => {
  for (const turn of [0, 0.7, Math.PI]) {
    const box = new BoxGeometry(29.3, 1.4, 26.3).applyMatrix4(new Matrix4().makeRotationZ(turn).setPosition(5, -20, 30))
    const found = glassOn(box.getAttribute("position").array, box.index!.array, [29.4, 26.6])!
    expect(found.high).toBeCloseTo(26.3, 1)
    expect(Math.abs(found.facing.z)).toBeLessThan(0.01)
    expect(found.middle.z).toBeCloseTo(30, 1)
    expect(glassOn(box.getAttribute("position").array, box.index!.array, [40, 26])).toBeNull()
  }
  const lying = new BoxGeometry(29.4, 26.6, 1.4)
  expect(glassOn(lying.getAttribute("position").array, lying.index!.array, [29.4, 26.6])).toBeNull()
})
