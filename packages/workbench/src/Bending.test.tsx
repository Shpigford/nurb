import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import Bending, { bendingSaid } from "./Bending"

const setup = {
  grams: 500, span_mm: 100, width_mm: 20, thickness_mm: 5, material: "pla",
  orientation: "edge" as const, walls: 3, infill: 100,
}

it("summarizes the outcome, with the load to try until there is a figure", () => {
  const waiting = { message: "Awaiting validation.", setup }
  const known = { message: "Agent explanation", setup, deflection_mm: [1.2, 1.8] as [number, number] }
  expect([waiting, known, { message: "Clamp the first 20 mm." }, { message: "More details?", question: "weight" as const }].map((report) => bendingSaid(report))).toEqual(["500 g at the tip", "1.20–1.80 mm", "Unsupported", "Needs input"])
  const view = render(<Bending report={waiting} />)
  expect(screen.getByText("Test setup")).toBeVisible()
  expect(screen.getByText(/500 g at the tip · 100 mm past the clamp/)).toBeVisible()
  expect(screen.getByText(/PLA · On edge/)).toBeVisible()
  expect(screen.queryByText(/walls|infill/)).toBeNull()

  view.rerender(<Bending report={known} />)
  expect(screen.getByText("1.20–1.80 mm after 10 seconds")).toBeVisible()
  expect(screen.getByText("This is not a safe load rating.")).toBeVisible()
  expect(screen.queryByText("Agent explanation")).toBeNull()

  view.rerender(<Bending report={{ message: "Clamp the first 20 mm." }} />)
  expect(screen.queryByText(/500 g|On edge|1.20/)).toBeNull()
  expect(screen.getByText(/Clamp/).textContent).toContain("20\u00a0mm")
})

it.each(["weight", "load", "support", "use"] as const)("offers a chat draft for missing %s", (question) => {
  const onAsk = vi.fn()
  const report = { question, message: "More details?" }
  const view = render(<Bending report={report} onAsk={onAsk} />)
  expect(onAsk).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole("button", { name: "Answer in chat" }))
  expect(onAsk).toHaveBeenCalledWith(expect.stringMatching(/.+ $/))
  view.rerender(<Bending report={report} />)
  expect(screen.queryByText("Answer in chat")).toBeNull()
  expect(screen.getByText(/connected agent/)).toBeVisible()
})
