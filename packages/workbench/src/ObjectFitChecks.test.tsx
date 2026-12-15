import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import ObjectFitChecks from "./ObjectFitChecks"

it("keeps access separate from travel and offers to draft a check only for missing evidence", async () => {
  const ask = vi.fn()
  const { rerender } = render(<ObjectFitChecks fit={{ insert: "-Z", access: null }} onAsk={ask} />)
  expect(screen.getByText(/insertion and removal/)).toBeTruthy()
  expect(screen.getByText(/unchecked/)).toBeTruthy()
  await userEvent.click(screen.getByRole("button", { name: "Ask to check access" }))
  expect(ask).toHaveBeenCalledWith(expect.stringContaining("controls"))
  rerender(<ObjectFitChecks fit={{ insert: "-Z", access: null }} />)
  expect(screen.queryByRole("button")).toBeNull()
  rerender(<ObjectFitChecks fit={{ insert: "-Z", access: [] }} onAsk={ask} />)
  expect(screen.queryByText(/unchecked|Checked space/)).toBeNull()
  rerender(<ObjectFitChecks fit={{ insert: null, access: ["buttons"] }} onAsk={ask} />)
  expect(screen.getByText("Checked space for buttons.")).toBeTruthy()
  expect(screen.queryByText(/insertion/)).toBeNull()
})

it("shows the sampled opening and offers a request until the maximum is checked", async () => {
  const ask = vi.fn()
  const span = { axis: "diameter", label: "outside diameter", name: "cup_max_diameter", opening_mm: 74.8, question: "Include the rim." }
  const { rerender } = render(
    <ObjectFitChecks fit={{ insert: "-Z", access: [], spans: [{ ...span, measured_mm: null, state: "unconfirmed" }] }} onAsk={ask} />
  )
  expect(screen.getByText(/74.8 mm opening.*Confirm outside diameter/)).toBeTruthy()
  await userEvent.click(screen.getByRole("button", { name: "Ask to check fit" }))
  expect(ask).toHaveBeenCalledWith(expect.stringContaining("Include the rim."))
  rerender(<ObjectFitChecks fit={{ insert: "-Z", access: [], spans: [{ ...span, measured_mm: 74.2, state: "checked" }] }} onAsk={ask} />)
  expect(screen.getByText(/74.8 mm opening.*74.2 mm outside diameter/)).toBeTruthy()
  expect(screen.queryByRole("button")).toBeNull()
})

it("asks for the support location instead of an overall maximum", async () => {
  const ask = vi.fn()
  const section = { object: "mug", along: "z", across: "y", at_mm: 18 }
  const span = {
    axis: "diameter", label: "body diameter", name: "body", opening_mm: 76, section,
    question: "Measure 18 mm from the base.", measured_mm: null, state: "unconfirmed" as const,
  }
  render(<ObjectFitChecks fit={{ insert: "-Z", access: [], spans: [span] }} onAsk={ask} />)
  expect(screen.getByText(/76 mm between supports/)).toBeTruthy()
  await userEvent.click(screen.getByRole("button", { name: "Ask to check fit" }))
  expect(ask).toHaveBeenCalledWith(expect.stringContaining("18 mm from the base"))
  expect(ask.mock.calls[0][0]).not.toContain("widest")
})

it("offers a repair even for a checked width, and replaces it on rebuild", async () => {
  const ask = vi.fn()
  const span = {
    axis: "Y", label: "case width", name: "case", opening_mm: 42, measured_mm: 41, state: "checked" as const,
    question: "Measure the case.", section: { object: "case", along: "x", across: "y", at_mm: 50 },
  }
  const note = "Try guides 24 mm high."
  const { rerender } = render(
    <ObjectFitChecks fit={{ insert: "-Z", access: [], spans: [{ ...span, clearance_note: note }] }} onAsk={ask} />
  )
  await userEvent.click(screen.getByRole("button", { name: "Ask to adjust fit" }))
  expect(ask.mock.calls[0][0]).toContain(note)
  expect(ask.mock.calls[0][0]).not.toContain("Measure the case")
  rerender(<ObjectFitChecks fit={{ insert: "-Z", access: [], spans: [{
    ...span, extra_mm: 1, clearance: { axis: "Y", status: "estimated", gaps_mm: [0.6, 0.5], play_mm: 1.1 },
  }] }} onAsk={ask} />)
  expect(screen.getByText("1 mm extra at the measured section")).toBeTruthy()
  expect(screen.getByText("Scan estimate · 1.1 mm of play along Y")).toBeTruthy()
  expect(screen.queryByRole("button")).toBeNull()
  rerender(<ObjectFitChecks fit={{ insert: "-Z", access: [], spans: [{
    ...span, clearance_note: "Verify the reading.", clearance: { axis: "Y", status: "uncertain", gaps_mm: [2, 3], play_mm: 5 },
  }] }} onAsk={ask} />)
  expect(screen.queryByText(/Scan estimate/)).toBeNull()
  expect(screen.queryByText(/extra at the measured section/)).toBeNull()
  expect(screen.getByRole("button", { name: "Ask to check fit" })).toBeTruthy()
})

it("keeps measured allowances and scan estimates separate for both directions", () => {
  const span = {
    state: "checked" as const, question: "Measure the case.", measured_mm: 40, opening_mm: 42, extra_mm: 2,
    section: { object: "case", along: "z", across: "x", at_mm: 10 },
  }
  render(<ObjectFitChecks fit={{ insert: "-Z", access: [], spans: [
    { ...span, axis: "X", label: "case width", name: "width",
      clearance: { axis: "X", status: "estimated", gaps_mm: [0.5, 0.4], play_mm: 0.9 } },
    { ...span, axis: "Y", label: "case depth", name: "depth", measured_mm: 54, opening_mm: 55, extra_mm: 1,
      section: { ...span.section, across: "y", at_mm: 6 },
      clearance: { axis: "Y", status: "estimated", gaps_mm: [0.6, 0.6], play_mm: 1.2 } },
  ] }} />)
  const width = screen.getByText(/40 mm case width/).textContent
  const depth = screen.getByText(/54 mm case depth/).textContent
  expect(width).toContain("2 mm extra")
  expect(width).toContain("0.9 mm of play along X")
  expect(depth).toContain("1 mm extra")
  expect(depth).toContain("1.2 mm of play along Y")
})
