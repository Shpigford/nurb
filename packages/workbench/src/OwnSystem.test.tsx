import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import type { FitAsked, JointChoice, Part } from "./api"
import FirstSet from "./FirstSet"
import PickJoint, { untilThere } from "./PickJoint"
import WhichFits from "./WhichFits"

const sent = vi.fn()
vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
  sent(url, init?.body ? JSON.parse(String(init.body)) : undefined)
  return new Response(JSON.stringify({ picked: "Loose key", id: "r1", fit: "edge", outcome: "fits", parts: 26 }), { status: 200 })
})
afterEach(() => {
  cleanup()
  sent.mockClear()
})

const choice: JointChoice = {
  id: "m1", question: "How should the tiles hold together?", left_s: 80,
  ways: [{ name: "Puzzle edge", says: "Drops in.", picture: "/api/joints/m1/0.png?at=1" }, { name: "Loose key", says: "A small key." }],
}

test("says how long the pictures take, in words somebody would use", () => {
  expect(untilThere(150, 3)).toBe("All three pictures are here in about 3 minutes.")
  expect(untilThere(85, 3)).toBe("All three pictures are here in about a minute.")
  expect(untilThere(-20, 1)).toBe("The last picture is here in a moment.")
})

test("only a way whose pieces go together can be picked, and the chat hears its name", async () => {
  const say = vi.fn()
  render(<PickJoint projectId="p" choice={choice} working onSay={say} />)
  expect(screen.getByText("Loose key")).toBeTruthy()
  const buttons = screen.getAllByRole("button", { name: "Use this one" })
  expect(buttons).toHaveLength(1)
  fireEvent.click(buttons[0])
  await waitFor(() => expect(say).toHaveBeenCalledWith("Puzzle edge"))
  expect(sent).toHaveBeenCalledWith(expect.stringContaining("/api/projects/p/joint"), { name: "Puzzle edge" })
})

test("what nobody draws any more is left out", () => {
  render(<PickJoint projectId="p" choice={choice} working={false} />)
  expect(screen.queryByText("Loose key")).toBeNull()
  expect(screen.queryByText(/pictures? (is|are) here/)).toBeNull()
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

test("the first set starts with its test print", () => {
  const part = (name: string, bbox: number[]) => ({ id: name, name, build: { glb_url: "/x.glb", stats: { bbox } } }) as unknown as Part
  const print = vi.fn()
  render(<FirstSet set={{ test: "fit_test", picture: "/p.png?mark=1", parts: [{ name: "fit_test", many: 1, tries: [{ of: "gap", values: [0.1, 0.2, 0.3, 0.4, 0.5] }] }, { name: "tile", many: 3 }] }}
    parts={[part("tile", [80, 80, 8]), part("fit_test", [200, 60, 8])]} onOpen={() => {}} onPrint={print} />)
  expect(screen.getByText("5 places, each a little looser")).toBeTruthy()
  expect(screen.getByText("Tile, three times")).toBeTruthy()
  expect(screen.getByText("80 × 80 × 8 mm")).toBeTruthy()
  fireEvent.click(screen.getByRole("button", { name: "Print the test first" }))
  expect(print.mock.calls[0][0].name).toBe("fit_test")
})
