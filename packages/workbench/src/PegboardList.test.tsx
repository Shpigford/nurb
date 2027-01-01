import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { PegboardRow } from "./api"
import PegboardList from "./PegboardList"

const skadis: PegboardRow = {
  board: "SKÅDIS",
  kind: "hook",
  pitch: [20, 40],
  facing: "-Y",
  face: [-50, -60, 50, 60],
  active: [
    [-40, 40],
    [40, 40],
  ],
  available: [
    [-40, 40],
    [-20, 20],
    [0, 40],
    [40, 40],
  ],
}

describe("PegboardList", () => {
  it("says the board, how many holes have a hook and how far apart they are", () => {
    const { container } = render(<PegboardList boards={[skadis]} />)
    expect(screen.getByText("SKÅDIS hooks, 2 of 4 holes")).toBeTruthy()
    expect(screen.getByText("On the front · holes 20 mm across, 40 mm up")).toBeTruthy()
    // A mark for every hole the face has room for, filled where a hook went.
    expect(container.querySelectorAll("svg rect[data-used]")).toHaveLength(2)
    expect(container.querySelectorAll("svg rect")).toHaveLength(1 + 4)
  })

  it("says T-clips for their seats, on the same holes", () => {
    render(<PegboardList boards={[{ ...skadis, kind: "seat" }]} />)
    expect(screen.getByText("SKÅDIS T-clips, 2 of 4 holes")).toBeTruthy()
    expect(screen.getByText("T-clip")).toBeTruthy()
  })

  it("calls Multiconnect slots places, spaced for the board", () => {
    render(<PegboardList boards={[{ ...skadis, board: "openGrid", kind: "slot", pitch: [28, 28], facing: "down", active: [[0, 47]], available: [[0, 47]] }]} />)
    expect(screen.getByText("Multiconnect slots, 1 of 1 places")).toBeTruthy()
    expect(screen.getByText("On the face pointing down · 28 mm apart for openGrid")).toBeTruthy()
  })
})
