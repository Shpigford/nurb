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

it("keeps every tool in one row and restores the assembly sliders after picking", () => {
  seen.pieces = 2
  render(<PartView project={home} partName="chore_chart" onPointAt={() => {}} />)
  fireEvent.change(screen.getByRole("slider", { name: "Pull apart" }), { target: { value: "0.6" } })
  fireEvent.keyDown(window, { key: "s" })
  const row = screen.getByRole("group", { name: "Part tools" })
  expect(row).toHaveClass("flex")
  expect(row).not.toHaveClass("flex-wrap")
  for (const name of ["View", "Measure", "Label a spot", "Hang on a board", "Point at the part"]) {
    expect(row).toContainElement(screen.getByRole("button", { name }))
  }
  expect(row).not.toContainElement(screen.getByRole("slider", { name: "Section position" }))
  const measure = screen.getByRole("button", { name: "Measure" })
  fireEvent.click(measure)
  expect(measure).toHaveAttribute("aria-pressed", "true")
  expect(row).not.toContainElement(screen.getByText("Click first spot"))
  expect(screen.getByTestId("viewer").dataset.explode).toBe("0")
  expect(screen.queryByRole("slider", { name: "Pull apart" })).toBeNull()
  expect(screen.queryByRole("slider", { name: "Section position" })).toBeNull()
  fireEvent.click(measure)
  expect(screen.getByRole("slider", { name: "Pull apart" })).toHaveValue("0.6")
  expect(screen.getByRole("slider", { name: "Section position" })).toBeInTheDocument()
  expect(screen.getByTestId("viewer").dataset.explode).toBe("0.6")
  fireEvent.click(screen.getByRole("button", { name: "View" }))
  expect(screen.getByRole("menu")).toHaveClass("left-0")
})

it("keeps the board tool available to cancel a face pick", () => {
  const ask = vi.fn()
  render(<PartView project={home} partName="chore_chart" onPointAt={ask} />)
  const board = () => screen.getByRole("button", { name: "Hang on a board" })
  fireEvent.click(board())
  fireEvent.click(screen.getByRole("menuitem", { name: "Multiboard wall" }))
  expect(board()).toHaveAttribute("aria-pressed", "true")
  expect(screen.getByText("Click the face that goes on the board")).toBeVisible()
  fireEvent.click(board())
  expect(screen.queryByText("Click the face that goes on the board")).toBeNull()
  expect(board()).toHaveAttribute("aria-haspopup", "menu")
  expect(ask).not.toHaveBeenCalled()
})
