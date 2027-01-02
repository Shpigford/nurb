import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import type { FitAsked, Part } from "./api"
import WhichFits from "./WhichFits"

const sent = vi.fn()
vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
  sent(url, init?.body ? JSON.parse(String(init.body)) : undefined)
  return new Response(JSON.stringify({ id: "r1", fit: "edge", outcome: "fits", parts: 26 }), { status: 200 })
})
afterEach(() => {
  cleanup()
  sent.mockClear()
})

const asked = (more: Partial<FitAsked> = {}): FitAsked => ({ fit: "edge", says: "Drops in.", of: "gap", first: 1, count: 5, chosen: null, export_id: "x1", ...more })
const testPrint = (...fits: FitAsked[]) => ({ id: "t", name: "fit_test", which_fits: { fits }, build: null }) as unknown as Part

test("a number goes to nurb with the file it was printed from, and can be taken back", async () => {
  render(<WhichFits part={testPrint(asked())} projectId="p" system="Cobble" onDone={() => {}} />)
  fireEvent.click(screen.getByRole("button", { name: /^4/ }))
  await screen.findByText("26 parts have the new fit")
  expect(sent).toHaveBeenCalledWith(expect.stringContaining("/api/parts/t/fit-room"), { fit: "edge", said: 4, export_id: "x1" })
  fireEvent.click(screen.getByRole("button", { name: "Undo" }))
  await waitFor(() => expect(sent).toHaveBeenCalledWith(expect.anything(), { undo: "r1" }))
})

test("a second fit goes on with the numbers of the print", () => {
  render(<WhichFits part={testPrint(asked(), asked({ fit: "foot", says: "Stands in the holes.", first: 6 }))} projectId="p" system="Cobble" onDone={() => {}} />)
  expect(screen.getByRole("group", { name: "Stands in the holes." }).querySelectorAll("[aria-pressed]")).toHaveLength(5)
  fireEvent.click(screen.getByRole("button", { name: /^10/ }))
  expect(sent).toHaveBeenCalledWith(expect.anything(), { fit: "foot", said: 10, export_id: "x1" })
})

test("a snap is asked by how it holds", () => {
  render(<WhichFits part={testPrint(asked({ of: "catch" }))} projectId="p" system="Rail" onDone={() => {}} />)
  expect(screen.getByRole("heading", { name: "Which one holds?" })).toBeTruthy()
  fireEvent.click(screen.getByRole("button", { name: "None of them holds" }))
  expect(sent).toHaveBeenCalledWith(expect.anything(), { fit: "edge", said: "loose", export_id: "x1" })
})
