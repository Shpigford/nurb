import { fireEvent, render, screen, within } from "@testing-library/react"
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

it("keeps a place for a product's photo, and nothing moves when it comes or doesn't", () => {
  const probe = { name: "Debug probe", note: "Loads it" }
  const list = (photo: { url: string; width: number; height: number } | null | undefined): WhatItTakes => ({
    id: "m2",
    groups: [{ title: "What it takes", things: [{ ...probe, ...(photo === undefined ? {} : { photo }) }, thing("Solder", "For the joints"), { name: "Odd thing", note: "No picture" }] }],
  })
  const order = () => screen.getAllByRole("listitem").map((one) => one.textContent)
  const { rerender, container } = render(view({ needed: list(null) }))
  const before = order()
  expect(before).toEqual(["Debug probeLoads it", "SolderFor the joints", "Odd thingNo picture"])
  rerender(view({ needed: list({ url: "/api/products/a.jpg?v=1", width: 124, height: 88 }) }))
  const photo = container.querySelector("img[src*='/api/products/']")!
  expect(photo.parentElement).toHaveClass("opacity-0")
  fireEvent.load(photo)
  expect(photo.parentElement).not.toHaveClass("opacity-0")
  expect(order()).toEqual(before)
  rerender(view({ needed: list(undefined) }))
  expect(order()).toEqual(before)
})

it("puts what has no picture below the others, with its words alone", () => {
  const { container } = render(view({ needed: { id: "m3", groups: [{ title: "What it takes", things: [{ name: "Odd thing", note: "No picture" }, thing("Solder", "For the joints")] }] } }))
  expect(screen.getAllByRole("listitem").map((one) => one.textContent)).toEqual(["SolderFor the joints", "Odd thingNo picture"])
  expect(container.querySelectorAll("li img")).toHaveLength(1)
})
