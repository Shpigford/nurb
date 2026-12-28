import { render, screen, within } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import type { WhatIsKnown } from "./api"
import PartView from "./PartView"
import { part, project } from "./fixtures"

vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: () => <p>the stage</p>,
}))

const found: WhatIsKnown = {
  title: "What I found out",
  rows: [{ what: "Its chip", value: "ESP32-S3", note: "Read on your photo" }],
  open_title: "What I don’t know yet",
  open: [{ what: "How long it is", value: "?", note: "Without the silver plug. For the case" }],
  picture: { url: "/api/looked-up/m1.png", width: 300, height: 700, says: "Drawing of the small board" },
}
const draft = { ...part("new_part_1", ""), id: "a", source: null, build: null, revision: 0, revision_id: null }
const view = (one: object, designer: string | null = null) => (
  <PartView project={{ ...project("p1", "First", [{ ...draft, ...one }]), folder: false, spec: null, measurements: [] }} partName={null} designer={designer} chat={<p>chat</p>} />
)

it("shows what was found, where it is from and what only they can see", () => {
  render(view({ looked_up: found }, "Claude"))
  const card = screen.getByRole("region", { name: "What I found out" })
  expect(within(card).getByText("Read on your photo")).toBeInTheDocument()
  expect(within(card).getByRole("heading", { name: "What I don’t know yet" })).toBeInTheDocument()
  expect(within(card).getByText("?")).toBeInTheDocument()
  expect(screen.getByRole("img", { name: "Drawing of the small board" })).toBeInTheDocument()
  expect(screen.queryByText("the stage")).toBeNull()
})

it("says that nurb knows it once nothing is open, and gives way to the first outline", () => {
  const { rerender } = render(view({ looked_up: { ...found, title: "nurb knows this one now", open: [] } }))
  expect(screen.getByRole("region", { name: "nurb knows this one now" })).toBeInTheDocument()
  expect(screen.queryByText("What I don’t know yet")).toBeNull()
  rerender(view({ looked_up: found, sketch: { id: "sketch-1", shapes: [], motion: null } }, "Claude"))
  expect(screen.getByText("the stage")).toBeInTheDocument()
  expect(screen.queryByText("What I found out")).toBeNull()
})
