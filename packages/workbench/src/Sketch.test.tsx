import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import type { ComponentProps } from "react"
import type { Sketch, ViewerIslandProps } from "@nurb/ui"
import PartView from "./PartView"
import { part, project } from "./fixtures"

const drawn = vi.hoisted(() => ({ props: null as ViewerIslandProps | null, mounts: 0 }))

vi.mock("@nurb/ui", async (importOriginal) => {
  const { useEffect } = await import("react")
  return {
    ...(await importOriginal<typeof import("@nurb/ui")>()),
    ViewerIsland: (props: ViewerIslandProps) => {
      drawn.props = props
      useEffect(() => void drawn.mounts++, [])
      return null
    },
  }
})

afterEach(() => {
  drawn.props = null
  drawn.mounts = 0
})

const sketch: Sketch = {
  id: "sketch-1",
  shapes: [{ kind: "box", label: "Body", size: [10, 10, 10], at: [0, 0, 5], axis: "z", rotate: [0, 0, 0], inner: null, repeat: [] }],
  motion: null,
}
const draft = { ...part("new_part_1", ""), id: "a", source: null, build: null, revision: 0, revision_id: null }
const view = (one: object, props: Partial<ComponentProps<typeof PartView>> = {}) => (
  <PartView project={{ ...project("p1", "First", [{ ...draft, ...one }]), folder: false, spec: null, measurements: [] }} partName={null} designer={null} chat={<p>chat</p>} {...props} />
)

it("shows an empty bed, who is working and what they are doing, until there is a sketch", () => {
  const stop = vi.fn()
  render(view({}, { designer: "Claude", onStopDesigner: stop }))
  expect(drawn.props).toMatchObject({ glbUrl: null, sketch: null })
  expect(drawn.props?.bed).toBeTruthy()
  expect(screen.getByText("Claude is working")).toBeInTheDocument()
  expect(screen.getByText("Thinking it through")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "Stop" }))
  expect(stop).toHaveBeenCalledOnce()
  expect(screen.getByRole("button", { name: "Stopping" })).toBeDisabled()
})

it("offers nothing to measure or download while there is only a sketch", () => {
  const { rerender } = render(view({ sketch }, { designer: "Claude" }))
  expect(drawn.props?.sketch).toBe(sketch)
  const nothing = () => {
    expect(screen.queryByRole("button", { name: /download/i })).toBeNull()
    expect(screen.queryByRole("button", { name: /measure/i })).toBeNull()
  }
  nothing()
  // The first write is in and its build is still running, or did not work.
  rerender(view({ sketch, source: "x", revision: 1, revision_id: "r1" }, { designer: "Claude" }))
  expect(drawn.props?.sketch).toBe(sketch)
  nothing()
})

it("keeps one viewer from the bed to the real part, and says it is finished for a moment", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
  const built = { ...part("clip", "/clip.glb"), id: "a", sketch: null }
  const { rerender } = render(view({}, { designer: "Claude" }))
  rerender(view({ sketch }, { designer: "Claude" }))
  rerender(view(built, { designer: "Claude" }))
  expect(drawn.props).toMatchObject({ sketch: null })
  expect(drawn.props?.glbUrl).toContain("/clip.glb")
  expect(drawn.mounts).toBe(1)
  rerender(view(built, { turnEnded: "finished" }))
  expect(screen.getByText("Finished")).toBeInTheDocument()
  await act(() => vi.advanceTimersByTimeAsync(4_000))
  vi.useRealTimers()
  await expect.poll(() => screen.queryByText("Finished")).toBeNull()
})

it("keeps the sketch for a question, and drops it when the turn breaks off", () => {
  const { rerender } = render(view({ sketch }, { designer: "Claude" }))
  rerender(view({ sketch }, { turnEnded: "finished" }))
  expect(drawn.props?.sketch).toBe(sketch)
  expect(screen.queryByText("Finished")).toBeNull()
  expect(screen.getByText(/Send a message in the chat to carry on/)).toBeInTheDocument()

  drawn.props = null
  rerender(view({ sketch }, { turnEnded: "stopped" }))
  expect(drawn.props).toBeNull()
  expect(screen.getByText("Stopped before the first version")).toBeInTheDocument()
  rerender(view({ sketch }, { turnEnded: "failed" }))
  expect(screen.getByText("The first version didn’t get made")).toBeInTheDocument()
  // Somebody else picks the part up, and the old stop has nothing to say about that.
  rerender(view({ sketch: { ...sketch, id: "sketch-2" } }, { turnEnded: "failed" }))
  expect((drawn.props as ViewerIslandProps | null)?.sketch?.id).toBe("sketch-2")
})

it("outlines a change on the part it is about", () => {
  render(view({ ...part("clip", "/clip.glb"), id: "a", sketch }, { designer: "Claude" }))
  expect(drawn.props?.glbUrl).toContain("/clip.glb")
  expect(drawn.props?.sketch).toBe(sketch)
})

it("does not start measuring from the keyboard before there is a shape", () => {
  const { rerender } = render(view({ sketch }, { designer: "Claude" }))
  fireEvent.keyDown(window, { key: "m" })
  fireEvent.keyDown(window, { key: "s" })
  rerender(view({ ...part("clip", "/clip.glb"), id: "a" }, { designer: "Claude" }))
  expect(screen.queryByText("Click first spot")).toBeNull()
  expect(drawn.props?.section).toBeNull()
})
