import { act, render, renderHook, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { MotionTrack, Playback } from "@nurb/ui"
import type { NextStep, Part } from "./api"
import PartView from "./PartView"
import { useSweep } from "./MotionBar"
import { NextSteps, useNextSteps } from "./nextSteps"
import { part, project } from "./fixtures"
import { installSocket } from "./socket-stub"

let countPieces: ((pieces: { part: string; index: number }[]) => void) | undefined
const viewer = vi.hoisted(() => ({ props: {} as Record<string, unknown> }))
vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: (props: Record<string, unknown> & { onPieces?: (pieces: { part: string; index: number }[]) => void }) => {
    viewer.props = props
    countPieces = props.onPieces
    return null
  },
}))

beforeEach(() => {
  installSocket()
  vi.stubGlobal("fetch", async () => new Response("", { status: 404 }))
})
afterEach(() => vi.unstubAllGlobals())

const PRINT = { id: "print_file", label: "Print this part" }

/** Stands in for the app's chat, which is where the steps show. */
function Chat({ onSay }: { onSay?: (text: string) => void }) {
  return <div data-testid="chat"><NextSteps steps={useNextSteps()} onPick={(step) => (step.say ? onSay?.(step.say) : step.run?.())} /></div>
}
const show = (next_steps: NextStep[], over: Partial<Part> = {}, onSay?: (text: string) => void) =>
  render(<PartView project={project("p1", "First", [{ ...part("lid", "/lid.glb"), ...over, next_steps }])} partName="lid" chat={<Chat onSay={onSay} />} />)

it("opens Print from the chat, and leaves the step out once it is there", async () => {
  show([PRINT])
  expect(screen.queryByRole("complementary", { name: "Print" })).toBeNull()
  await userEvent.click(within(screen.getByTestId("chat")).getByRole("button", { name: "Print this part" }))
  expect(screen.getByRole("complementary", { name: "Print" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Download 3MF" })).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "Print this part" })).toBeNull()
})

it("sends a fix in words, and points at the problem", async () => {
  const said: string[] = []
  const finding = { rule: "thin", severity: "fail" as const, message: "thin", where: [1, 2, 3] as [number, number, number] }
  const base = part("lid", "/lid.glb")
  show(
    [{ id: "fix", label: "Fix this", say: "Fix the thin wall." }, { id: "show_problem", label: "Show the problem" }],
    { build: { ...base.build!, findings: [finding] } },
    (text) => said.push(text),
  )
  await userEvent.click(screen.getByRole("button", { name: "Fix this" }))
  expect(said).toEqual(["Fix the thin wall."])
  await userEvent.click(screen.getByRole("button", { name: "Show the problem" }))
  expect(viewer.props.highlight).toBe(0)
})

it("pulls apart only a model that has pieces, and leaves out a step it does not know", async () => {
  show([PRINT, { id: "pull_apart", label: "Pull it apart" }, { id: "from_next_year", label: "Fly it" }])
  expect(screen.queryByRole("button", { name: "Pull it apart" })).toBeNull()
  expect(screen.queryByRole("button", { name: "Fly it" })).toBeNull()
  act(() => countPieces?.([{ part: "a", index: 0 }, { part: "b", index: 1 }]))
  await userEvent.click(screen.getByRole("button", { name: "Pull it apart" }))
  expect(viewer.props.explode).toBe(1)
})

it("leaves the conversation alone while the page moves, and still does what the page would do now", async () => {
  // Every render of the page once took all of the chat with it, so a slider beside a long
  // conversation moved at 20 frames a second.
  const drawn = vi.fn()
  function Counted() {
    drawn()
    return <NextSteps steps={useNextSteps()} onPick={(step) => step.run?.()} />
  }
  render(<PartView project={project("p1", "First", [{ ...part("lid", "/lid.glb"), next_steps: [{ id: "pull_apart", label: "Pull it apart" }] }])} partName="lid" chat={<Counted />} />)
  act(() => countPieces?.([{ part: "a", index: 0 }, { part: "b", index: 1 }]))
  const before = drawn.mock.calls.length
  const cut = viewer.props.onSection as ((s: unknown) => void) | undefined
  for (const t of [0.2, 0.4, 0.6]) act(() => cut!({ axis: "z", t }))
  expect((viewer.props.section as { t: number }).t).toBe(0.6)
  expect(drawn).toHaveBeenCalledTimes(before)
  await userEvent.click(screen.getByRole("button", { name: "Pull it apart" }))
  expect(viewer.props.explode).toBe(1)
})

it("offers nothing while a size check is still running", () => {
  show([PRINT], { checking_sizes: true })
  expect(screen.queryByRole("group", { name: "Next steps" })).toBeNull()
})

it("plays a motion out and back, and lets go when somebody takes hold of it", () => {
  vi.useFakeTimers()
  const track = { positions: [0, 45, 90], at: 0, states: [], name: "lid" } as unknown as MotionTrack
  const frames: number[] = []
  let frame = 0
  const playback = () => ({ tracks: [track], track, frame, seek: (_: MotionTrack, next: number) => { frame = next; frames.push(next) } }) as Playback
  const { result, rerender } = renderHook(() => useSweep(playback()))
  const tick = () => { vi.advanceTimersByTime(300); rerender() }
  result.current()
  for (let i = 0; i < 6; i++) tick()
  expect(frames).toEqual([0, 1, 2, 1, 0])
  frames.length = 0
  result.current()
  tick()
  frame = 2
  rerender()
  tick()
  expect(frames).toEqual([0])
  vi.useRealTimers()
})

it("offers colors in the chat, and nowhere in the settings", async () => {
  const said: string[] = []
  show([PRINT, { id: "colors", label: "Suggest colors", say: "Suggest colors for it." }], { params: [{ name: "body_color", kind: "color", default: "#1a1a1a" }] }, (text) => said.push(text))
  // With a color to pick in the card there is nothing left for the settings.
  expect(screen.queryByRole("button", { name: "Part settings" })).toBeNull()
  await userEvent.click(screen.getByRole("button", { name: /Suggest/ }))
  expect(said).toEqual(["Suggest colors for it."])
})
