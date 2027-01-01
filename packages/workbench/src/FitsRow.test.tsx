import { expect, test } from "vitest"
import type { FitRow } from "./api"
import { fitsRow } from "./FitsRow"

const row = (more: Partial<FitRow>): FitRow => ({ fit: "foot", says: "Stands in the small square holes.", side: "gives", added: true, count: 2, apart: 25.4, ...more })

test("a part says in how many places it goes on, in the person's own unit", () => {
  expect(fitsRow([row({})], [])).toBe("Goes on in two places, 25.4\u00a0mm apart.")
  expect(fitsRow([row({})], [], "in")).toBe("Goes on in two places, 1\u00a0in apart.")
  expect(fitsRow([row({ count: 1, apart: undefined })], [])).toBe("Goes on in one place.")
  expect(fitsRow([row({ count: 10 })], [])).toBe("Goes on in 10 places, 25.4\u00a0mm apart.")
})

test("a base and a tile say it another way", () => {
  expect(fitsRow([row({ added: false })], [])).toBe("Others go onto this one.")
  const edge = { fit: "edge", says: "Drops in from above." }
  expect(fitsRow([row({ added: false }), row({ ...edge, added: true }), row({ ...edge, added: false })], [])).toBe("Drops in from above.")
})

test("nothing says that a part fits when it doesn't, or belongs to no system", () => {
  expect(fitsRow([row({})], [{ rule: "fit_loose" }])).toBeNull()
  expect(fitsRow([row({})], [{ rule: "overhang" }])).not.toBeNull()
  expect(fitsRow(undefined, [])).toBeNull()
})
