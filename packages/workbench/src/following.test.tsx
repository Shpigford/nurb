import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { MotionTrack, ViewerIslandProps } from "@nurb/ui"
import PartView from "./PartView"
import { foundThere, readingTime, type Show } from "./following"
import { FakeSocket, installSocket } from "./socket-stub"
import { part, project } from "./fixtures"

const drawn = vi.hoisted(() => ({ props: null as ViewerIslandProps | null }))
vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: (props: ViewerIslandProps) => {
    drawn.props = props
    return props.anchors?.map((a) => <div key={a.key}>{a.node}</div>)
  },
}))

const hinge: MotionTrack = {
  name: "hinge", at: 0, pieces: [], bodies: [1], axis: [1, 0, 0], origin: [0, 0, 0],
  positions: [0, 90, 178.6, 180], states: ["clear", "clear", "catch", "contact"],
  marks: [{ kind: "catch", at: 178.6, where: [0, 0, 0], depth: 0.67 }],
}
const show = (over: Partial<Show> = {}): Show => ({
  id: "s1", part_id: "part-box", run_id: "b1", turn: "t1", say: "The latch catches here.",
  at: [1, 2, 3], from: [1, -1, 1], across: 40, piece: null, cut: null, motion: null, ...over,
})
const box = { ...part("box", "/box.glb?run=b1") }
box.build = { ...box.build!, stats: { bbox: [40, 30, 20] }, motion: [hinge] }
const page = (props: object = {}, p = box) => <PartView project={project("p1", "First", [p])} partName="box" designer="Claude" chat={<p>chat</p>} {...props} />
const send = (event: object) => act(() => FakeSocket.instances.at(-1)!.emit({ project_id: "p1", ...event }))
const point = (over: Partial<Show> = {}) => send({ kind: "show", id: over.id ?? "s1", show: show(over) })
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
const read = readingTime(show().say) + 20

beforeEach(() => {
  installSocket()
  vi.useFakeTimers()
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal("fetch", () => Promise.resolve(new Response("{}", { status: 404 })))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it("points with the agent's own sentence, and goes when its turn is over and it has been read", async () => {
  render(page())
  point()
  expect(screen.getByText("The latch catches here.")).toBeInTheDocument()
  expect(screen.getByText("Following Claude")).toBeInTheDocument()
  expect(drawn.props?.follow).toMatchObject({ at: [1, 2, 3], from: [1, -1, 1], across: 40 })
  await wait(60_000)
  expect(drawn.props?.follow, "it stays while the agent works").toBeTruthy()
  send({ kind: "show_over", id: "t1" })
  expect(drawn.props?.follow).toBeNull()
  expect(screen.queryByText("Following Claude")).toBeNull()

  point({ id: "s2", turn: "t2" })
  send({ kind: "show_over", id: "t2" })
  expect(screen.getByText("The latch catches here."), "an answer right behind it takes nothing away").toBeInTheDocument()
  await wait(read)
  expect(screen.queryByText("The latch catches here.")).toBeNull()
})

it("shows one after the other, each long enough to read", async () => {
  render(page())
  point()
  point({ id: "s2", say: "And this wall is 2.4 mm." })
  expect(screen.queryByText("And this wall is 2.4 mm.")).toBeNull()
  await wait(read)
  expect(screen.getByText("And this wall is 2.4 mm.")).toBeInTheDocument()
  send({ kind: "show_stopped", id: "t1" })
  expect(screen.queryByText("And this wall is 2.4 mm.")).toBeNull()
})

it("leaves the person's cut and pieces as they had them", async () => {
  render(page())
  fireEvent.click(screen.getByRole("button", { name: /Section/ }))
  act(() => drawn.props!.onSection!({ axis: "x", t: 0.3, flip: true }))
  const mine = drawn.props!.section
  point({ cut: { axis: "z", mm: 4, up: 4, away: 1 }, motion: { track: 0, frame: 2 } })
  await wait(50)
  expect(drawn.props?.section).toMatchObject({ axis: "z", mm: 4, away: 1 })
  expect(drawn.props?.playback?.frame).toBe(2)
  expect(drawn.props?.onSection).toBeUndefined()
  expect(screen.getByText("Pushes past 0.67 mm at 178.6°")).toBeInTheDocument()
  send({ kind: "show_over", id: "t1" })
  await wait(read)
  expect(drawn.props?.section).toBe(mine)
  expect(drawn.props?.playback?.frame).toBe(0)
  expect(screen.getByRole("slider", { name: "Section position" })).toBeInTheDocument()
})

it("stops for the rest of the turn without stopping the agent", async () => {
  const stopAgent = vi.fn()
  render(page({ onStopDesigner: stopAgent }))
  point()
  fireEvent.click(screen.getByRole("button", { name: "Stop following" }))
  expect(drawn.props?.follow).toBeNull()
  expect(stopAgent).not.toHaveBeenCalled()
  expect(screen.getByText("Claude is working")).toBeInTheDocument()
  point({ id: "s2" })
  expect(drawn.props?.follow).toBeNull()
  point({ id: "s3", turn: "t2" })
  expect(drawn.props?.follow, "the next turn may show again").toBeTruthy()
})

it("lets go of the camera when the person turns the part, and keeps what was opened until they put it back", async () => {
  render(page())
  point({ cut: { axis: "z", mm: 4, up: 4, away: 1 } })
  act(() => drawn.props!.onTurned!())
  expect(drawn.props?.follow).toBeNull()
  expect(drawn.props?.section).toMatchObject({ axis: "z", mm: 4 })
  expect(screen.getByText("You turned the view")).toBeInTheDocument()
  point({ id: "s2", say: "Not this one." })
  await wait(read)
  expect(screen.queryByText("Not this one.")).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "Put it back" }))
  expect(drawn.props?.section).toBeNull()
  // With nothing opened or moved there is nothing to put back.
  point({ id: "s3", turn: "t2" })
  act(() => drawn.props!.onTurned!())
  expect(screen.queryByText("You turned the view")).toBeNull()
})

it("waits for a person who is measuring, and never shows what was checked on another shape", async () => {
  const { rerender } = render(page())
  fireEvent.click(screen.getByRole("button", { name: /Measure/ }))
  point()
  expect(drawn.props?.follow).toBeNull()
  expect(drawn.props?.measuring).toBe(true)
  fireEvent.click(screen.getByRole("button", { name: "Done" }))
  expect(drawn.props?.follow).toBeTruthy()

  const next = { ...box, build: { ...box.build!, id: "b2", glb_url: "/box.glb?run=b2" } }
  rerender(page({}, next))
  expect(drawn.props?.follow).toBeNull()
  point({ id: "s2" })
  expect(drawn.props?.follow).toBeNull()
  point({ id: "s3", run_id: "b2" })
  expect(drawn.props?.follow).toMatchObject({ id: "s3" })
  point({ id: "s4", part_id: "part-other" })
  await wait(read)
  expect(drawn.props?.follow).toMatchObject({ id: "s3" })
})

it("stays where it swung to when the project is read again", async () => {
  const { rerender } = render(page())
  point({ motion: { track: 0, frame: 2 } })
  await wait(50)
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  rerender(page({}, { ...box, build: { ...box.build!, motion: [{ ...hinge }] } }))
  expect(drawn.props?.playback?.frame).toBe(2)
  await wait(50)
  expect(drawn.props?.playback?.frame).toBe(2)
})

it("keeps what was opened for a person who turned the view, whoever the agent is", async () => {
  render(page({ designer: undefined }))
  point({ cut: { axis: "z", mm: 4, up: 4, away: 1 } })
  act(() => drawn.props!.onTurned!())
  await wait(30_000)
  expect(screen.getByRole("button", { name: "Put it back" })).toBeInTheDocument()
  point({ id: "s2", turn: "t2" })
  expect(drawn.props?.follow, "a new turn may show again").toMatchObject({ id: "s2" })
})

it("ends by itself on a page that cannot know when the agent is done", async () => {
  render(page({ designer: undefined }))
  point()
  expect(screen.getByText("Following the agent")).toBeInTheDocument()
  await wait(read)
  expect(screen.queryByText("Following the agent")).toBeNull()
})

it("ends on Escape", () => {
  render(page())
  point()
  fireEvent.keyDown(window, { key: "Escape" })
  expect(drawn.props?.follow).toBeNull()
})

it("says what the build found, in place of what the agent says it found", () => {
  const at = (frame: number, state: MotionTrack["states"][number]) =>
    foundThere(show({ motion: { track: 0, frame } }), [{ ...hinge, states: hinge.states.map(() => state) }])
  expect(at(1, "overlap")).toBe("Jams at 90°")
  expect(at(1, "clear")).toBe("Clear at 90°")
  expect(foundThere(show({ cut: { axis: "z", mm: 4, up: 4, away: 1 } }), [hinge])).toBe("Cut 4 mm from the bottom")
  expect(foundThere(show(), [hinge])).toBeUndefined()
})
