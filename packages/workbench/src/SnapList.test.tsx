import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { SnapRow } from "./api"
import SnapList, { snapState } from "./SnapList"

const arm: SnapRow = {
  kind: "arm",
  size: 24,
  depth: 1.85,
  strain: 0.0059,
  limit: 0.006,
  material: "PLA",
  stand_in: false,
  often: true,
  release: false,
}

describe("SnapList", () => {
  it("says what each snap is and how much of its plastic's stretch it uses", () => {
    render(<SnapList snaps={[arm]} />)
    expect(screen.getByText("Snap arm, 24 mm long")).toBeTruthy()
    expect(screen.getByText(/1.85 mm hook · opens often · holds until pressed/)).toBeTruthy()
    expect(screen.getByText("98%")).toBeTruthy()
    expect(screen.queryByText(/Stretches past/)).toBeNull()
  })

  it("shows identical snaps as one row with a count", () => {
    render(<SnapList snaps={[arm, arm]} />)
    expect(screen.getByText("2 snap arms, 24 mm long")).toBeTruthy()
    expect(screen.getAllByText("98%")).toHaveLength(1)
  })

  it("flags a snap past its limit, warning while it is under the one-time limit", () => {
    expect(snapState({ ...arm, strain: 0.008 })).toBe("warn")
    expect(snapState({ ...arm, strain: 0.012 })).toBe("fail")
    expect(snapState({ ...arm, often: false, limit: 0.01, strain: 0.012 })).toBe("fail")
    render(<SnapList snaps={[{ ...arm, kind: "ring", size: 60, strain: 0.02, release: true }]} />)
    expect(screen.getByText("Stretches past what PLA takes")).toBeTruthy()
    expect(screen.getByText(/pulls apart/)).toBeTruthy()
  })

  it("shows an old clip's real percent without calling it a fault", () => {
    render(<SnapList snaps={[{ ...arm, strain: 0.0088, old: true }]} />)
    expect(screen.getByText("147%").className).not.toMatch(/warn|fail/)
    expect(screen.queryByText(/Too much/)).toBeNull()
  })

  it("says when a material has no published limit", () => {
    render(<SnapList snaps={[{ ...arm, material: "TPU", stand_in: true }]} />)
    expect(screen.getByText(/TPU has no published limit/)).toBeTruthy()
  })
})
