import { expect, it } from "vitest"
import { likeness } from "./likeness"

it("compares a part with an everyday thing only when it is near, whichever way the part lies", () => {
  expect(likeness([19, 90, 64])).toBe("About as big as a deck of cards")
  expect(likeness([60, 190, 90])).toBe("About as big as a brick")
  // As long as a brick, and far too thin for one.
  expect(likeness([20, 192, 12])).toBe("About as long as a new pencil")
  expect(likeness([500, 300, 200])).toBeNull()
  expect(likeness(null)).toBeNull()
})
