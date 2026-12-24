import { afterEach, expect, it } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import TapeMeasure, { marksOf } from "./TapeMeasure"

afterEach(cleanup)

it("has a mark for each thing, and a long one at every fifth", () => {
  const marks = marksOf(14)
  expect(marks).toHaveLength(13)
  expect(marks.filter(({ long }) => long)).toHaveLength(2)
  expect(marks[0].at).toBeCloseTo(43.9, 1)
})

it("never draws marks too close to tell apart, whatever the count", () => {
  for (const total of [2, 27, 28, 60, 199, 1000, 54321]) {
    const at = marksOf(total).map((mark) => mark.at)
    for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBeGreaterThanOrEqual(7)
    expect(at.length).toBeGreaterThan(0)
    expect(Math.max(...at)).toBeLessThan(226)
  }
})

it("says the real count, also at zero and when it goes back", () => {
  const { rerender } = render(<TapeMeasure done={0} total={14} label="Getting the steps ready" />)
  const bar = screen.getByRole("progressbar", { name: "Getting the steps ready" })
  expect(bar.getAttribute("aria-valuenow")).toBe("0")
  rerender(<TapeMeasure done={9} total={14} label="Getting the steps ready" />)
  rerender(<TapeMeasure done={2} total={39} label="Getting the steps ready" />)
  expect([bar.getAttribute("aria-valuenow"), bar.getAttribute("aria-valuemax")]).toEqual(["2", "39"])
})
