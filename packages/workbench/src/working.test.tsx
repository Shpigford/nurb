import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { ComponentProps } from "react"
import PartView from "./PartView"
import { installSocket } from "./socket-stub"
import { part, project } from "./fixtures"

vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: () => null,
}))

beforeEach(() => {
  installSocket()
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal("fetch", () => Promise.resolve(new Response("{}", { status: 404 })))
})
afterEach(() => vi.unstubAllGlobals())

const badge = { ...part("badge", "/badge.glb?run=b1"), assembly: "clicker" }
const clicker = { ...part("clicker", "/clicker.glb?run=b2"), uses: ["badge"] }
clicker.build = { ...clicker.build!, stats: { assembles: true } }
const set = { ...project("p1", "Clicker", [badge, clicker]), folder: true }
const page = (props: Partial<ComponentProps<typeof PartView>> = {}) => (
  <PartView project={set} partName="clicker" onSelectPart={() => {}} chat={<p>chat</p>} designer="Claude" onStopDesigner={() => {}} {...props} />
)
const signs = () => ({
  frame: !!screen.queryByTestId("working-frame"),
  bar: !!screen.queryByText("Claude is working"),
  stop: !!screen.queryByRole("button", { name: "Stop" }),
})
const on = { frame: true, bar: true, stop: true }
const off = { frame: false, bar: false, stop: false }

it("keeps the frame and the bar with Stop in every view of the project", async () => {
  const { rerender } = render(page())
  expect(signs()).toEqual(on)
  for (const view of ["Print", "Assemble", "Design"]) {
    await act(async () => fireEvent.click(screen.getByRole("radio", { name: view })))
    expect(signs(), view).toEqual(on)
  }
  rerender(page({ partName: "badge" }))
  expect(signs(), "a piece").toEqual(on)
  rerender(page({ partName: null }))
  expect(signs(), "the overview").toEqual(on)
  await act(async () => rerender(page({ designer: null })))
  expect(signs(), "ended while away").toEqual(off)
  await act(async () => rerender(page({ designer: null, turnEnded: "stopped" })))
  expect(signs()).toEqual(off)
})

it("says when the turn is about something else, and goes there", () => {
  const stop = vi.fn()
  const onOpen = vi.fn()
  render(page({ onStopDesigner: stop, elsewhere: { where: "on Paw star", open: "Open it", onOpen } }))
  expect(signs()).toEqual(on)
  expect(screen.getByText("on Paw star")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "Open it" }))
  expect(onOpen).toHaveBeenCalledOnce()
  fireEvent.click(screen.getByRole("button", { name: "Stop" }))
  expect(stop).toHaveBeenCalledOnce()
})

it("still says Stopping after a switch, until the turn has ended", () => {
  const { rerender } = render(page({ stopping: true }))
  rerender(page({ stopping: true, partName: "badge" }))
  expect(screen.getByRole("button", { name: "Stopping" })).toBeDisabled()
})

it("keeps them in Make for a part with nothing to print", async () => {
  const plate = part("plate", "/plate.glb?run=b3")
  plate.build = { ...plate.build!, stats: { making: { printed: 0, rows: [{ how: "ordered", name: "Plate", count: 1, material: "steel" }] } } }
  render(page({ project: project("p2", "Plate", [plate]), partName: "plate" }))
  await act(async () => fireEvent.click(screen.getByRole("radio", { name: "Make" })))
  expect(screen.getByRole("complementary", { name: "Make" })).toBeInTheDocument()
  expect(signs()).toEqual(on)
})
