import type { ReactNode } from "react"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { HandSpot } from "@nurb/ui"
import PartView from "./PartView"
import { part, project } from "./fixtures"

type Hand = (spot: HandSpot | null, piece: { part: string; index: number } | null) => void
const seen = vi.hoisted(() => ({ onHand: undefined as unknown, onSelect: undefined as unknown }))

// A viewer that hands a click back and shows what stands beside it.
vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return {
    ...actual,
    ViewerIsland: ({ onHand, onSelect, anchors, sketch }: { onHand?: unknown; onSelect?: unknown; anchors?: { key: string; node: ReactNode }[]; sketch?: { shapes: { size: number[] }[] } | null }) => {
      seen.onHand = onHand
      seen.onSelect = onSelect
      return <div data-testid="viewer" data-plug={sketch?.shapes[0].size[0]}>{anchors?.map((a) => <div key={a.key}>{a.node}</div>)}</div>
    },
  }
})

const hole: HandSpot = { id: "m:1", kind: "hole", at: [10, 5, 4], normal: [0, 0, 1], shown: [10, 5, 4] }
const edge: HandSpot = { ...hole, id: "m:2", kind: "round" }
const bracket = { ...part("bracket", "/glb/bracket.glb?run=1"), id: "part-1", revision_id: "rev-1" }
const home = project("p1", "Bracket", [bracket])

let answers: Record<string, unknown>
let sent: { url: string; body: Record<string, unknown> }[]
beforeEach(() => {
  answers = { "hand/plan": { id: "plan-1", part_id: "part-1", part: "bracket", size: 4, asks: [] } }
  sent = []
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const key = Object.keys(answers).find((k) => String(url).endsWith(k))
    if (init?.method === "POST") sent.push({ url: String(url), body: JSON.parse(String(init.body)) })
    return key ? new Response(JSON.stringify(answers[key]), { status: 200 }) : new Response("{}", { status: 404 })
  })
})
afterEach(() => vi.unstubAllGlobals())

const click = (spot: HandSpot | null) => act(() => (seen.onHand as Hand)(spot, null))
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }))
const show = (more: Partial<Parameters<typeof PartView>[0]> = {}, at = home) => render(<PartView project={at} partName="bracket" {...more} />)

it("offers one action beside the click and puts the size in the card", async () => {
  show()
  click(hole)
  const menu = screen.getByRole("group", { name: "Change by hand" })
  expect(menu.querySelectorAll("button")).toHaveLength(1)
  expect(menu.querySelector("input")).toBeNull()
  press("Add a hole here")
  expect(screen.queryByRole("group", { name: "Change by hand" })).toBeNull()
  await waitFor(() => expect(screen.getByRole("button", { name: "Add hole" })).toBeEnabled())
  fireEvent.change(screen.getByLabelText(/Diameter/), { target: { value: "6.5" } })
  expect(screen.getByTestId("viewer").dataset.plug).toBe("6.5")
  answers["/hand"] = { part_id: "part-1", revision_id: "rev-2", before: "rev-1", param: "added_hole", problems: [], later: [] }
  press("Add hole")
  await screen.findByText("6.5 mm hole added")
  expect(sent.at(-1)!.body).toEqual({ plan: "plan-1", size: 6.5, stay: {} })
  answers["revisions/rev-1/restore"] = { revision_id: "rev-3", revision: 3 }
  press("Undo")
  await waitFor(() => expect(screen.queryByText("6.5 mm hole added")).toBeNull())
  expect(sent.at(-1)!.body).toEqual({ expected_revision_id: "rev-2" })
})

it("says why not and starts the message in the chat", async () => {
  const ask = vi.fn()
  answers["hand/plan"] = { refused: "This edge sits on the print bed." }
  show({ onPointAt: ask })
  click(edge)
  press("Round this edge")
  await screen.findByText("This edge sits on the print bed.")
  press("Ask in the chat")
  expect(ask).toHaveBeenCalledWith("Round the edge at 10, 5, 4 mm, on a face pointing up.")
  expect(screen.queryByText("This edge sits on the print bed.")).toBeNull()
})

it("keeps the number box open for a size that does not fit", async () => {
  show()
  click(edge)
  press("Round this edge")
  await waitFor(() => expect(screen.getByRole("button", { name: "Round edge" })).toBeEnabled())
  answers["/hand"] = { refused: "This edge won't round at 9 mm. 5 mm fits.", size: true }
  fireEvent.change(screen.getByLabelText(/Radius/), { target: { value: "9" } })
  press("Round edge")
  await screen.findByText(/5 mm fits/)
  expect(screen.getByRole("button", { name: "Round edge" })).toBeDisabled()
  fireEvent.change(screen.getByLabelText(/Radius/), { target: { value: "5" } })
  expect(screen.queryByText(/5 mm fits/)).toBeNull()
  expect(screen.getByRole("button", { name: "Round edge" })).toBeEnabled()
})

it("asks which one to follow before it saves", async () => {
  answers["hand/plan"] = { id: "plan-1", part_id: "part-1", part: "bracket", size: 4, asks: [{ param: "bracket_count", count: 3, options: [{ id: "low", say: "2nd from the front" }, { id: "high", say: "2nd from the back" }] }] }
  show()
  click(hole)
  press("Add a hole here")
  const follow = await screen.findByLabelText("2nd from the back")
  expect(screen.getByRole("button", { name: "Add hole" })).toBeDisabled()
  fireEvent.click(follow)
  expect(screen.getByRole("button", { name: "Add hole" })).toBeEnabled()
})

it("shows a new problem with Undo, and says a tight spot is tight", async () => {
  show()
  click({ ...hole, tight: true })
  expect(screen.getByText("Too close to the edge for a hole")).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "Add a hole here" })).toBeNull()
  click(hole)
  press("Add a hole here")
  await waitFor(() => expect(screen.getByRole("button", { name: "Add hole" })).toBeEnabled())
  answers["/hand"] = { part_id: "part-1", revision_id: "rev-2", before: "rev-1", param: "added_hole", problems: ["A wall is 0.4 mm thick."], later: [] }
  press("Add hole")
  await screen.findByText("This caused a new problem")
  expect(screen.getByText("A wall is 0.4 mm thick.")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled()
})

it.each([
  ["a mesh nurb fixed", { build: { ...bracket.build!, stats: { ...bracket.build!.stats, meshes: [{ path: "meshes/duck.stl", mended: "One pinhole closed." }] } } }],
  ["a mesh", { build: { ...bracket.build!, stats: { ...bracket.build!.stats, meshes: ["meshes/duck.stl"] } } }],
  ["a part cut for the bed", { build: { ...bracket.build!, stats: { ...bracket.build!.stats, pieces: 2 } } }],
  ["an archived part", { archived: true }],
])("offers nothing on %s", (_, change) => {
  show({}, project("p1", "Bracket", [{ ...bracket, ...change } as typeof bracket]))
  expect(seen.onHand).toBeUndefined()
})

it("still works on a solid made from a file that nurb fixed", () => {
  const stats = { ...bracket.build!.stats, meshes: [{ path: "meshes/box.stl", mended: "One pinhole closed.", solid: true as const }] }
  show({}, project("p1", "Bracket", [{ ...bracket, build: { ...bracket.build!, stats } } as typeof bracket]))
  expect(seen.onHand).toBeDefined()
})

it("offers nothing while an agent works on the part", () => {
  show({ designer: "Claude" })
  expect(seen.onHand).toBeUndefined()
})

it("opens the number box again for a hole made before", async () => {
  const made = { name: "added_hole", kind: "hole", param: "added_hole", size: 4, at: [10, 5, 4], facing: [0, 0, 1] }
  show({}, project("p1", "Bracket", [{ ...bracket, build: { ...bracket.build!, stats: { ...bracket.build!.stats, hand_edits: [made] } } } as typeof bracket]))
  act(() => (seen.onSelect as (feature: unknown) => void)({ id: "m:3", kind: "hole", at: [10, 7, 3], normal: [0, -1, 0], across: 4, length: 4, axis: [0, 0, 1], center: [10, 5, 2], piece: -1, slack: 0, on: "part", count: 1 }))
  press("Change its size")
  expect(screen.getByRole("button", { name: "Save size" })).toBeDisabled()
  answers["/apply"] = { revision_id: "rev-2", revision: 2, written: ["added_hole"], skipped: [] }
  fireEvent.change(screen.getByLabelText(/Diameter/), { target: { value: "6" } })
  press("Save size")
  await screen.findByText("Diameter 4 to 6 mm")
  expect(sent.at(-1)!.body).toMatchObject({ values: { added_hole: 6 }, expected_revision_id: "rev-1", trying: {} })
  expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled()
})

it("never swaps a typed size for the one it worked out", async () => {
  let land = () => {}
  const landed = new Promise<void>((done) => (land = done))
  const real = globalThis.fetch
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (String(url).endsWith("hand/plan")) await landed
    return real(url, init)
  })
  answers["hand/plan"] = { id: "plan-1", part_id: "part-1", part: "bracket", size: 2, asks: [] }
  answers["/hand"] = { refused: "no" }
  show()
  click(hole)
  press("Add a hole here")
  fireEvent.change(screen.getByLabelText(/Diameter/), { target: { value: "4.5" } })
  fireEvent.change(screen.getByLabelText(/Diameter/), { target: { value: "4" } })
  land()
  await waitFor(() => expect(screen.getByRole("button", { name: "Add hole" })).toBeEnabled())
  press("Add hole")
  await waitFor(() => expect(sent.at(-1)!.body).toMatchObject({ size: 4 }))
})

it("reads a size with a comma or its unit, and counts one problem once", async () => {
  show()
  click(hole)
  press("Add a hole here")
  await waitFor(() => expect(screen.getByRole("button", { name: "Add hole" })).toBeEnabled())
  answers["/hand"] = { part_id: "part-1", revision_id: "rev-2", before: "rev-1", param: "added_hole", problems: ["thin wall", "thin wall", "floating"], later: [] }
  fireEvent.change(screen.getByLabelText(/Diameter/), { target: { value: "2,5 mm" } })
  press("Add hole")
  await screen.findByText("This caused 2 new problems")
  expect(screen.getByText("Thin wall")).toBeInTheDocument()
  expect(sent.at(-1)!.body).toMatchObject({ size: 2.5 })
})

it("lets the engine stop when the card is closed early", async () => {
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (init?.method === "POST") sent.push({ url: String(url), body: JSON.parse(String(init.body)) })
    return String(url).endsWith("hand/plan") ? new Promise<Response>(() => {}) : new Response("{}", { status: 404 })
  })
  show()
  click(hole)
  press("Add a hole here")
  press("Cancel")
  await waitFor(() => expect(sent.at(-1)!.url).toMatch(/call-off$/))
  expect(sent.at(-1)!.body.attempt).toBe(sent.find((s) => s.url.endsWith("hand/plan"))!.body.attempt)
})
