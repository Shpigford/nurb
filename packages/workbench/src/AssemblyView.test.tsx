import { useEffect, type ReactNode, type RefObject } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { ChatPanel, type PictureWish, type Selected, type TakePicture } from "@nurb/ui"
import PartView from "./PartView"
import type { PegboardRow } from "./api"
import { part, project } from "./fixtures"

const seen = vi.hoisted(() => ({ pieces: [] as { part: string; index: number }[], wishes: [] as object[], fails: false }))

// A viewer that finds the pieces it was given, hands a click on one back, and shows how far
// apart they are, which are hidden and what stands beside the one that was clicked.
vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return {
    ...actual,
    ViewerIsland: ({
      onPiece,
      onPieces,
      explode,
      hiddenPieces,
      piece,
      names,
      picture,
    }: {
      onPiece?: ((piece: { part: string; index: number } | null, at?: Selected | null) => void) | null
      onPieces?: (pieces: { part: string; index: number }[]) => void
      explode?: number
      hiddenPieces?: readonly number[]
      piece?: { index: number; node: ReactNode } | null
      names?: ((part: string) => string) | null
      picture?: RefObject<TakePicture | null>
    }) => {
      if (picture) picture.current = async (wish: PictureWish) => {
        seen.wishes.push(wish)
        if (seen.fails) throw new Error("This computer has no room for the picture.")
        return new Blob(["a picture"])
      }
      useEffect(() => onPieces?.(seen.pieces), [onPieces, seen.pieces])
      return (
        <div data-testid="viewer" data-explode={explode ?? 0} data-hidden={hiddenPieces?.join(",")} data-names={names ? seen.pieces.map((one) => names(one.part)).join(",") : undefined}>
          <button onClick={() => onPiece?.({ part: "peg", index: 2 }, { kind: "face", at: [1, 2, 3], normal: [0, 0, 1], piece: 2, slack: 0, on: "part", id: "top", count: 1 })}>Click the peg</button>
          <button onClick={() => onPiece?.(null)}>Click the bed</button>
          {piece?.node}
        </div>
      )
    },
  }
})

const HOOKS: PegboardRow = { board: "SKÅDIS", kind: "hook", facing: "back", face: [0, 0, 40, 40], pitch: [40, 40], active: [[20, 20]], available: [[20, 20]] }
const chart = { ...part("chore_chart", "/glb/chart.glb"), id: "part-chart", uses: ["board", "peg"] }
const board = { ...part("board", "/glb/board.glb"), id: "part-board", assembly: "chore_chart" }
const peg = { ...part("peg", "/glb/peg.glb"), id: "part-peg", assembly: "chore_chart" }
const home = project("p1", "Chores", [chart, board, peg])

beforeEach(() => {
  seen.pieces = []
  seen.wishes = []
  seen.fails = false
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} })
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }))
})
afterEach(() => vi.unstubAllGlobals())

const three = [{ part: "board", index: 0 }, { part: "peg", index: 1 }, { part: "peg", index: 2 }]
const viewer = () => screen.getByTestId("viewer").dataset
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

it("names a clicked piece and opens it as a part only when asked", () => {
  seen.pieces = three
  const onSelectPart = vi.fn()
  render(<PartView project={home} partName="chore_chart" onSelectPart={onSelectPart} />)
  press("Click the peg")
  expect(onSelectPart).not.toHaveBeenCalled()
  expect(screen.getByRole("group", { name: "Peg actions" })).toHaveTextContent("Peg2 of 2")
  // Nobody to ask, so nothing offers to.
  expect(screen.queryByRole("button", { name: "Change" })).toBeNull()
  press("Open this part")
  expect(onSelectPart).toHaveBeenCalledWith("peg")
})

it("puts the actions away on Escape and on a click somewhere else", () => {
  seen.pieces = three
  render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} />)
  press("Click the peg")
  fireEvent.keyDown(window, { key: "Escape" })
  expect(screen.queryByRole("group", { name: "Peg actions" })).toBeNull()
  press("Click the peg")
  press("Click the bed")
  expect(screen.queryByRole("group", { name: "Peg actions" })).toBeNull()
})

it("leaves a tool on the first Escape, though a piece was clicked in it", () => {
  seen.pieces = three
  render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} />)
  press("Section")
  press("Click the peg")
  fireEvent.keyDown(window, { key: "Escape" })
  expect(screen.queryByRole("slider", { name: "Section position" })).toBeNull()
  expect(screen.queryByRole("group", { name: "Peg actions" })).toBeNull()
})

it("lets go of a clicked piece when a rebuild changes which pieces there are", () => {
  seen.pieces = three
  const view = render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} />)
  press("Click the peg")
  seen.pieces = [{ part: "board", index: 0 }, { part: "board", index: 1 }, { part: "peg", index: 2 }]
  view.rerender(<PartView project={{ ...home }} partName="chore_chart" onSelectPart={() => {}} />)
  expect(screen.queryByRole("group", { name: "Peg actions" })).toBeNull()
})

it("hides a piece, or everything else, and brings them all back", () => {
  seen.pieces = three
  render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} />)
  press("Click the peg")
  press("Hide")
  expect(viewer().hidden).toBe("2")
  expect(screen.queryByRole("group", { name: "Peg actions" })).toBeNull()
  expect(screen.getByText("1 piece hidden")).toBeVisible()
  press("Show all")
  expect(viewer().hidden).toBe("")
  expect(screen.queryByRole("button", { name: "Show all" })).toBeNull()

  press("Click the peg")
  press("Show only this")
  expect(viewer().hidden).toBe("0,1")
  expect(screen.getByText("Showing only peg")).toBeVisible()
})

it("starts a message about the piece, with the chat open to finish it in", () => {
  seen.pieces = three
  const ask = vi.fn()
  render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} onPointAt={ask} chat={<ChatPanel strip={{ label: "Chat" }} composer={null}><p>Conversation text</p></ChatPanel>} />)
  fireEvent.click(screen.getByRole("button", { name: /^Fold the chat/ }))
  press("Click the peg")
  press("Change")
  expect(ask).toHaveBeenCalledWith("Change the peg: ")
  expect(screen.getByText("Conversation text")).toBeVisible()
})

it("sends the clicked place along with a change to its piece", () => {
  seen.pieces = three
  const ask = vi.fn()
  const pick = vi.fn()
  render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} onPointAt={ask} onPickFeature={pick} />)
  press("Click the peg")
  press("Change")
  expect(ask).toHaveBeenCalledWith("Change the peg: ")
  expect(pick).toHaveBeenLastCalledWith("This feature on the part: flat face, pointing up, at 1, 2, 3 mm.")
})

it("says nothing about where a motion stands, until it is somewhere it was not saved", () => {
  const turn = { name: "turn_angle", kind: "float" as const, default: 0, pose: true }
  const show = (over: object) => render(<PartView project={project("p1", "Chores", [{ ...chart, params: [turn], ...over }])} partName="chore_chart" onPointAt={() => {}} />)
  show({}).unmount()
  expect(screen.queryByText("Not saved yet")).toBeNull()
  show({ overrides: { turn_angle: 40 } })
  expect(screen.getByText("Turn angle 40°")).toBeVisible()
  fireEvent.click(screen.getByRole("button", { name: "Undo" }))
  expect(screen.queryByText("Not saved yet")).toBeNull()
})

it("pulls the pieces apart, which only an assembly the viewer can split offers", () => {
  seen.pieces = three
  const { unmount } = render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} />)
  press("Pull apart")
  expect(viewer().explode).toBe("1")
  fireEvent.change(screen.getByRole("slider", { name: "Pull apart" }), { target: { value: "0.6" } })
  expect(viewer().explode).toBe("0.6")
  press("Done")
  expect(viewer().explode).toBe("0")
  unmount()

  // Built before pieces had names, the viewer finds none, so there is nothing to pull.
  seen.pieces = []
  render(<PartView project={home} partName="chore_chart" onSelectPart={() => {}} />)
  expect(screen.queryByRole("button", { name: "Pull apart" })).toBeNull()
})

it("names the pieces until somebody turns that off, and a title wins over the file", () => {
  seen.pieces = three
  render(<PartView project={project("p1", "Chores", [chart, { ...board, title: "Chore board" }, peg])} partName="chore_chart" />)
  expect(viewer().names).toBe("Chore board,Peg,Peg")
  press("View")
  fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Piece names" }))
  expect(viewer().names).toBeUndefined()
})

it("saves the pulled-apart view with one press, and copies it or saves it another way from the menu", async () => {
  seen.pieces = three
  const files: string[] = []
  const copied: Blob[] = []
  render(<PartView project={home} partName="chore_chart" onSaveFile={async (name) => (files.push(name), "Downloads")} onCopyPicture={async (picture) => void copied.push(picture)} />)
  press("Pull apart")
  const other = async (name: string) => {
    press("Other ways to save the picture")
    await act(async () => fireEvent.click(screen.getByRole("menuitem", { name })))
  }
  await act(async () => press("Save picture"))
  expect(files).toEqual(["Chore chart, pulled apart.png"])
  expect(screen.getByRole("button", { name: "Saved" })).toBeInTheDocument()
  await other("Copy picture")
  expect(copied).toHaveLength(1)
  await other("Save without a background")
  await other("Save as a line drawing (SVG)")
  expect(files.slice(1)).toEqual(["Chore chart, pulled apart.png", "Chore chart, pulled apart.svg"])
  expect(seen.wishes).toEqual([{ ground: "light", as: "png" }, { ground: "light", as: "png" }, { ground: "none", as: "png" }, { ground: "light", as: "svg" }])

  seen.fails = true
  vi.spyOn(console, "error").mockImplementation(() => {})
  await other("Save on a dark background")
  expect(files).toHaveLength(3)
  expect(screen.getByRole("button", { name: "Not saved" })).toBeEnabled()
})

it("swaps the bar for a tool's own controls, one tool at a time", () => {
  seen.pieces = three
  render(<PartView project={home} partName="chore_chart" onPointAt={() => {}} />)
  const names = () => Array.from(screen.getByRole("group", { name: "Part tools" }).querySelectorAll("button")).map((b) => b.textContent)
  expect(names()).toEqual(["View", "Measure", "Section", "Pull apart", "Label"])
  press("Pull apart")
  expect(screen.queryByRole("group", { name: "Part tools" })).toBeNull()
  // A key starts another tool, and the pieces go back together first.
  fireEvent.keyDown(window, { key: "s" })
  expect(viewer().explode).toBe("0")
  expect(screen.getByRole("slider", { name: "Section position" })).toBeInTheDocument()
  expect(screen.queryByRole("slider", { name: "Pull apart" })).toBeNull()
  fireEvent.keyDown(screen.getByRole("slider", { name: "Section position" }), { key: "Escape" })
  expect(names()).toContain("Pull apart")
})

it("offers a board only to a part that hangs on one", () => {
  const ask = vi.fn()
  const { rerender } = render(<PartView project={home} partName="chore_chart" onPointAt={ask} />)
  expect(screen.queryByRole("button", { name: "Hang on a board" })).toBeNull()

  const hook = { ...chart, build: { ...chart.build!, stats: { ...chart.build!.stats, pegboard: [HOOKS] } } }
  rerender(<PartView project={{ ...home, parts: [hook, board, peg] }} partName="chore_chart" onPointAt={ask} />)
  press("Hang on a board")
  fireEvent.click(screen.getByRole("menuitem", { name: "Multiboard wall" }))
  expect(screen.getByText("Click the face that goes on the board")).toBeVisible()
  press("Done")
  expect(screen.getByRole("button", { name: "Hang on a board" })).toHaveAttribute("aria-haspopup", "menu")
  expect(ask).not.toHaveBeenCalled()
})
