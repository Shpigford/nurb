import { useEffect } from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import PartView from "./PartView"
import { part, project } from "./fixtures"

const seen = vi.hoisted(() => ({ pieces: 0 }))

// A viewer that counts the pieces it was given, hands a click on one back, and shows how
// far apart they are.
vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return {
    ...actual,
    ViewerIsland: ({
      onPiece,
      onPieces,
      explode,
    }: {
      onPiece?: ((part: string) => void) | null
      onPieces?: (count: number) => void
      explode?: number
    }) => {
      useEffect(() => onPieces?.(seen.pieces), [onPieces])
      return (
        <div data-testid="viewer" data-explode={explode ?? 0}>
          <button onClick={() => onPiece?.("peg")}>Click the peg</button>
        </div>
      )
    },
  }
})

const chart = { ...part("chore_chart", "/glb/chart.glb"), id: "part-chart", uses: ["board", "peg"] }
const board = { ...part("board", "/glb/board.glb"), id: "part-board", assembly: "chore_chart" }
const peg = { ...part("peg", "/glb/peg.glb"), id: "part-peg", assembly: "chore_chart" }
const home = project("p1", "Chores", [chart, board, peg])

beforeEach(() => {
  seen.pieces = 0
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} })
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }))
})
afterEach(() => vi.unstubAllGlobals())

it("opens the part a clicked piece is", () => {
  seen.pieces = 2
  const onSelectPart = vi.fn()
  render(<PartView project={home} partName="chore_chart" onSelectPart={onSelectPart} />)
  fireEvent.click(screen.getByRole("button", { name: "Click the peg" }))
  expect(onSelectPart).toHaveBeenCalledWith("peg")
})

it("pulls the pieces apart from a slider, which only an assembly the viewer can split gets", () => {
  seen.pieces = 2
  const { unmount } = render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} />)
  fireEvent.change(screen.getByRole("slider", { name: "Pull apart" }), { target: { value: "0.6" } })
  expect(screen.getByTestId("viewer").dataset.explode).toBe("0.6")
  unmount()

  // Built before pieces had names, the viewer finds none, so there is nothing to pull.
  seen.pieces = 0
  render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} />)
  expect(screen.queryByRole("slider", { name: "Pull apart" })).toBeNull()
})

it("keeps View and Measure on one row when the measurement prompt grows", () => {
  seen.pieces = 2
  render(<PartView project={home} partName="chore_chart" onPointAt={() => {}} />)
  fireEvent.click(screen.getByRole("button", { name: "Measure" }))
  const row = screen.getByRole("button", { name: "Click first spot" }).parentElement!
  expect(row).toHaveClass("flex")
  expect(row).not.toHaveClass("flex-wrap")
  const view = screen.getByRole("button", { name: "View" })
  expect(row).toContainElement(view)
  fireEvent.click(view)
  expect(screen.getByRole("menu")).toHaveClass("left-0")
})
