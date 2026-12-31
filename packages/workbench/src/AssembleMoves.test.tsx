import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { AssemblyPlan, AssemblyStep } from "./api"

const step = (n: number): AssemblyStep => ({ id: `s${n}`, heading: String(n), text: `Step ${n}`, uses: [], pictures: [{ url: `/s/${n}.png`, label: "" }], hardware: [] })
const steps = [step(1), step(2)]
const plan = { title: "Box", steps, needs: { pieces: [], things: [] }, moves: "/moves", shapes: "/shapes" } as AssemblyPlan
const look = { toward: [0.6, -0.6, 0.5], over: false, box: [[0, 0, 0], [10, 10, 10]] }
const told = {
  state: "ready", n: 0, whole: 20, box: [[0, 0, 0], [10, 10, 10]], end: [0, 1],
  shapes: [{ corners: [0, 3], triangles: [20, 1], size: 10 }],
  objects: [{ shape: 0, at: [0, 0, 0] }, { shape: 0, at: [0, 0, 5] }],
  steps: Object.fromEntries([0, 1].map((n) => [`s${n + 1}`, { before: n ? [0] : [], looks: [look], parts: [{ kind: "set", name: "", objects: [n], way: [{ off: [0, 0, 9] }, { off: [0, 0, 0] }], about: [0, 0, 0], group: 0 }] }])),
}
const numbers = new Uint8Array(28)
new Uint16Array(numbers.buffer).set([0, 0, 0, 65535, 0, 0, 0, 65535, 0, 0, 0, 1, 2])

// The library asks the system once and keeps the answer.
let less = false
vi.mock("motion/react", async (original) => ({ ...(await original<object>()), useReducedMotion: () => less }))

let asked: string[]
beforeEach(() => {
  asked = []
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url)
    return url.startsWith("/moves?") ? new Response(JSON.stringify(told)) : url.startsWith("/shapes") ? new Response(numbers) : new Response("{}", { status: 404 })
  })
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})
async function open(calm = false) {
  less = calm
  const { default: AssemblySteps } = await import("./AssemblySteps")
  render(<AssemblySteps projectId="p1" steps={steps} plan={plan} at={0} onStep={() => {}} onRetry={() => {}} />)
  await act(() => new Promise((done) => setTimeout(done, 60)))
}

it("asks for no moves while they are switched off, or for somebody who wants less motion", async () => {
  vi.stubEnv("VITE_NURB_MOVES", "0")
  await open()
  expect(asked.filter((url) => url.startsWith("/moves"))).toEqual([])
  vi.resetModules()
  vi.stubEnv("VITE_NURB_MOVES", "")
  await open(true)
  expect(asked.filter((url) => url.startsWith("/moves"))).toEqual([])
})

it("keeps the picture where the page can't draw in 3D", async () => {
  vi.stubEnv("VITE_NURB_MOVES", "")
  await open()
  expect(asked).toContain("/shapes?n=0")
  expect(screen.getByAltText("Step 1").closest("figure")).not.toHaveClass("opacity-0")
  expect(screen.queryByRole("button", { name: "Pause" })).toBeNull()
  expect(screen.queryByRole("button", { name: "Watch it go together" })).toBeNull()
})

// After an update nurb builds the very same design again on its own, and a film that plays then has to go on.
it("keeps its moves when the same design is built again, and gets others for another shape", async () => {
  vi.stubEnv("VITE_NURB_MOVES", "")
  less = false
  const { default: AssemblySteps } = await import("./AssemblySteps")
  const page = (moves: string, moving: string) => <AssemblySteps projectId="p1" steps={steps.map((one) => ({ ...one }))} plan={{ ...plan, moves, moving }} at={0} onStep={() => {}} onRetry={() => {}} />
  const wait = () => act(() => new Promise((done) => setTimeout(done, 60)))
  const { rerender } = render(page("/moves", "a"))
  await wait()
  rerender(page("/moves2", "a"))
  await wait()
  expect(asked.filter((url) => url.startsWith("/moves"))).toEqual(["/moves?at=s1"])
  rerender(page("/moves3", "b"))
  await wait()
  expect(asked.filter((url) => url.startsWith("/moves"))).toEqual(["/moves?at=s1", "/moves3?at=s1"])
})

// The step that was open before got its way while the film played, and the page broke the film off to show it.
it("never breaks a film off for a better answer", async () => {
  vi.stubEnv("VITE_NURB_MOVES", "")
  less = false
  const stages: { state: { mode: string }; gone: boolean }[] = []
  vi.doMock("@nurb/ui", async (original) => ({
    ...(await original<object>()),
    stageFor: async () => {
      const stage = { state: { mode: "off", playing: false, paused: false, seen: 0, turned: false, beat: -1 }, film: { seconds: 20, marks: [1, 2], end: 9 }, gone: false, play() { this.state.mode = "step" }, watchFilm() { this.state.mode = "film" }, leave(_: unknown, done: () => void) { done() }, dispose() { this.gone = true }, turnBack() {} }
      stages.push(stage)
      return stage
    },
  }))
  const looking = { ...told, more: true, steps: Object.fromEntries(Object.entries(told.steps).map(([id, step]) => [id, { ...step, still: "looking" }])) }
  let answer: object = looking
  vi.stubGlobal("fetch", async (url: string) => (url.startsWith("/moves") ? new Response(JSON.stringify(url.includes("after") && answer === looking ? { state: "working" } : answer)) : new Response(numbers)))
  const { default: AssemblySteps } = await import("./AssemblySteps")
  let film: { watch: () => void } | null = null
  render(<AssemblySteps projectId="p1" steps={steps} plan={{ ...plan, needs: { pieces: [{ name: "A", count: 2 }], things: [] } } as AssemblyPlan} at={0} onStep={() => {}} onRetry={() => {}} onFilm={(now) => void (film = now)} />)
  const wait = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)))
  await wait(60)
  act(() => film!.watch())
  await wait(20)
  expect(stages.at(-1)!.state.mode).toBe("film")
  answer = { ...told, n: 1 }
  await wait(900)
  expect(stages).toHaveLength(1)
  expect(stages[0].gone).toBe(false)
  // Back at the step it is there, and plays.
  await act(async () => screen.getByRole("button", { name: "Back to the steps" }).click())
  await wait(60)
  expect(stages).toHaveLength(2)
  expect(stages[1].state.mode).toBe("step")
  vi.doUnmock("@nurb/ui")
})
