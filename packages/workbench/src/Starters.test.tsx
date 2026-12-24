import { expect, it } from "vitest"
import { columnsFor } from "./Starters"

it("puts more cards in a row as the window grows, with the rows as full as they get", () => {
  const widths = [640, 852, 1090, 2000]
  expect(widths.map((width) => columnsFor(21, width))).toEqual([3, 4, 5, 7])
  expect(widths.map((width) => columnsFor(12, width))).toEqual([3, 4, 4, 6])
  expect(widths.map((width) => columnsFor(10, width))).toEqual([3, 4, 5, 5])
  expect(widths.map((width) => columnsFor(2, width))).toEqual([2, 2, 2, 2])
})
