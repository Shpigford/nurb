import { render, screen, within } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import type { WhatItTakes } from "./api"
import PartView from "./PartView"
import { part, project } from "./fixtures"

vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: () => <p>the stage</p>,
}))

const thing = (name: string, note: string) => ({ name, note, url: `/api/needed/m1/${name}.png`, width: 100, height: 80 })
const needed: WhatItTakes = {
  id: "m1",
  groups: [
    { title: "You have these", things: [thing("Pump", "Goes in the glass")] },
    { title: "One thing to get", things: [thing("Soft tube, 30 cm", "6 mm inside")] },
  ],
}
const draft = { ...part("new_part_1", ""), id: "a", source: null, build: null, revision: 0, revision_id: null }
const view = (one: object, designer: string | null = null) => (
  <PartView project={{ ...project("p1", "First", [{ ...draft, ...one }]), folder: false, spec: null, measurements: [] }} partName={null} designer={designer} chat={<p>chat</p>} />
)

it("shows what it takes while somebody thinks, and after their question", () => {
  const { rerender } = render(view({ needed }, "Claude"))
  const row = screen.getByRole("region", { name: "One thing to get" })
  expect(within(row).getByText("Soft tube, 30 cm")).toBeInTheDocument()
  expect(within(row).getByText("6 mm inside")).toBeInTheDocument()
  expect(screen.queryByText("the stage")).toBeNull()
  rerender(view({ needed }))
  expect(screen.getByRole("region", { name: "You have these" })).toBeInTheDocument()
  expect(screen.queryByText("No design yet")).toBeNull()
})

it("gives the stage to the first outline and the first shape", () => {
  const sketch = { id: "sketch-1", shapes: [], motion: null }
  const { rerender } = render(view({ needed, sketch }, "Claude"))
  expect(screen.getByText("the stage")).toBeInTheDocument()
  expect(screen.queryByText("You have these")).toBeNull()
  rerender(view({ ...part("clip", "/clip.glb"), id: "a", needed }))
  expect(screen.queryByText("You have these")).toBeNull()
})

it("says under the list what it costs and that a computer is needed", () => {
  render(view({ needed: { ...needed, words: ["About $39 to buy, without shipping.", "You also need a computer with a USB port, once, to put the code on."] } }))
  expect(screen.getByText(/About \$39 to buy/)).toBeInTheDocument()
  expect(screen.getByText(/You also need a computer/)).toBeInTheDocument()
})
