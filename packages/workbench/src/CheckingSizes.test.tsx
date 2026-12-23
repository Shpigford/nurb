import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import type { Message } from "@nurb/ui"
import PartView from "./PartView"
import Transcript from "./Transcript"
import { part, project } from "./fixtures"

vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: () => null,
}))

it("says a saved part is still being checked, and stops when the check lands", async () => {
  const waiting = { ...part("body", "/body.glb"), checking_sizes: true }
  const { rerender } = render(<PartView project={project("p1", "First", [waiting])} partName="body" />)
  expect(await screen.findByText("Still checking sizes")).toBeInTheDocument()
  rerender(<PartView project={project("p1", "First", [{ ...waiting, checking_sizes: false }])} partName="body" />)
  await expect.poll(() => screen.queryByText("Still checking sizes")).toBeNull()
})

it("does not offer to build a first design it is still checking", () => {
  const waiting = { ...part("body", ""), checking_sizes: true, build: null }
  render(<PartView project={project("p1", "First", [waiting])} partName="body" />)
  expect(screen.getByText(/It appears here when the check finishes/)).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: /^Build / })).toBeNull()
})

it("leaves out a comparison the agent settled itself", () => {
  const row = (id: string, payload: unknown) => ({ id, role: "assistant", content: null, created_at: "2026-12-22T00:00:00Z", payload }) as Message
  const card = row("a", { type: "designs", part_name: "box", designs: [{ method: "Clip", tradeoff: "Slips off", picture: "" }] })
  const { rerender } = render(<Transcript messages={[card]} />)
  expect(screen.getByText("1. Clip")).toBeInTheDocument()
  rerender(<Transcript messages={[card, row("w", { type: "build", tool: "write_part_source", build: { part_name: "box" } })]} />)
  expect(screen.queryByText("1. Clip")).toBeNull()
})

it("says who wrote each message to a screen reader", () => {
  const said = (id: string, role: string, content: string) => ({ id, role, content, created_at: "2026-12-22T00:00:00Z" }) as Message
  render(<Transcript messages={[said("a", "user", "Thinner"), said("b", "assistant", "Walls are now 2.4 mm.")]} />)
  expect(screen.getByText("You:").parentElement).toHaveTextContent("You: Thinner")
  expect(screen.getByText("nurb:").parentElement).toHaveTextContent("nurb: Walls are now 2.4 mm.")
})

it("folds a turn's notes into one line that opens, and leaves its reply", () => {
  const said = (id: string, role: Message["role"], content: string): Message => ({ id, role, content, created_at: "2026-12-23T00:00:00Z" })
  const noted = { ...said("n", "assistant", "Raise the gables"), payload: { type: "step", tool: "edit_part_source", step: { status: "done" } } } as unknown as Message
  const { container } = render(<Transcript messages={[
    said("a", "user", "A birdhouse"), said("b", "assistant", "I'll sketch it first."), noted, said("c", "assistant", "It's ready."),
  ]} />)
  const line = screen.getByRole("button", { name: "2 steps" })
  expect(line).toHaveAttribute("aria-expanded", "false")
  expect(screen.getByText("It's ready.").closest("[hidden]")).toBeNull()
  // Still in the page, so the browser's own search finds it.
  const folded = screen.getByText("Raise the gables").closest("[hidden]")!
  expect(folded).toHaveAttribute("hidden", "until-found")
  fireEvent(folded, new Event("beforematch"))
  expect(line).toHaveAttribute("aria-expanded", "true")
  expect(container.querySelector("[hidden]")).toBeNull()
  fireEvent.click(line)
  expect(container.querySelectorAll("[hidden]")).toHaveLength(2)
})
