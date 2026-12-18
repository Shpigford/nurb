import { Vector3 } from "three"
import { it, expect } from "vitest"
import { rimAt } from "./holeRims"

it("accepts a lip on either end, excluding the outside wall and ambiguous picks", () => {
  const hole = { param: "bore", axis: 0, diameter: 8, depth: 6, center: [1, 2, 3] } satisfies import("../types").HoleControl
  const flat = new Vector3(1, 0, 0)
  const inside = new Vector3(0, -1, 0)
  const lip = new Vector3(4, 6.1, 3)
  expect(rimAt([hole], lip, flat, 60)).toBe("bore")
  expect(rimAt([hole], new Vector3(-1.9, 6, 3), inside, 60)).toBe("bore")
  expect(rimAt([hole], lip, inside.negate(), 60)).toBeNull()
  expect(rimAt([hole, hole], lip, flat, 60)).toBeNull()
  expect(rimAt([hole], new Vector3(4, 6.99, 3), flat, 100)).toBeNull()
  expect(rimAt([hole], new Vector3(4, 8, 3), flat, 60)).toBeNull()
})
