import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { SpringRow } from "./api"
import SpringList from "./SpringList"

const button: SpringRow = {
  kind: "serpentine",
  size: 24,
  travel: 3,
  count: 10,
  strain: 0.003,
  limit: 0.006,
  material: "PLA",
  stand_in: false,
  often: true,
}

describe("SpringList", () => {
  it("says what each spring is, how far it moves and how much of its plastic's stretch it uses", () => {
    render(<SpringList springs={[button]} />)
    expect(screen.getByText("Serpentine spring, 24 mm long")).toBeTruthy()
    expect(screen.getByText("moves 3 mm · 10 folds")).toBeTruthy()
    expect(screen.getByText("50%")).toBeTruthy()
    expect(screen.queryByText(/Bends past/)).toBeNull()
  })

  it("says a spiral's travel in degrees and flags a spring past its limit", () => {
    render(<SpringList springs={[{ ...button, kind: "spiral", size: 44, travel: 180, count: 8.5, strain: 0.012 }]} />)
    expect(screen.getByText("Spiral spring, 44 mm across")).toBeTruthy()
    expect(screen.getByText("turns 180° · 8.5 coils")).toBeTruthy()
    expect(screen.getByText("Bends past what PLA takes")).toBeTruthy()
  })

  it("shows identical springs as one row with a count", () => {
    render(<SpringList springs={[button, button]} />)
    expect(screen.getByText("2 serpentine springs, 24 mm long")).toBeTruthy()
  })
})
