import { describe, expect, it } from "vitest"
import { priced } from "./cards"
import { part } from "./fixtures"

describe("priced", () => {
  it("is the part at its defaults, not where the sliders were left (#520)", () => {
    const bracket = part("bracket", "/b.glb")
    bracket.overrides = { wall: 6 }
    bracket.build!.slice = { kind: "slice", seconds: 1800, grams: 15 }
    bracket.default_slice = { kind: "slice", seconds: 600, grams: 5 }
    expect(priced(bracket)).toEqual({ seconds: 600, grams: 5 })

    bracket.default_slice = null
    expect(priced(bracket)).toBeNull()
  })
})
