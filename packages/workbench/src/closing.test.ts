import { expect, it } from "vitest"
import { screwsLine, withClosing } from "./closing"

const row = (name: string, count: number) => ({ name, count })
const part = (kind: "screw" | "wall_screw" | "nut" | "magnet", name: string, count: number) => ({ kind, name, count })

it("counts every screw on the list, and says nothing where the list can't say how many", () => {
  expect(screwsLine([row("#8 × 2 in flat head wood screw", 20), row("1/2 in stick-on rubber bumper", 4), row("Wood glue", 0)], [])).toBe("Any screws left over? There shouldn’t be. This took all 20.")
  expect(screwsLine([row("#8 × 2 in wood screw", 8)], [part("screw", "M3 × 8 mm socket head", 4), part("wall_screw", "#8 wall screw", 2), part("nut", "M3 nut", 4)])).toMatch(/took all 14\.$/)
  expect(screwsLine([], [part("screw", "M3 × 8 mm screw", 2)])).toMatch(/took both\.$/)
  expect(screwsLine([], [part("screw", "M3 × 8 mm screw", 1)])).toMatch(/took one\.$/)
  for (const unsure of [row("Wood screws", 0), row("Wood screws, pack of 50", 1), row("Hinge with screws", 2), row("Screw eye", 2), row("M6 bolt", 4), row("1/4 in hex nut", 4), row("Box nails", 8)])
    expect(screwsLine([unsure], []), unsure.name).toBeNull()
  expect(screwsLine([row("#8 × 2 in wood screw", 8), row("Hinge with screws", 2)], [])).toBeNull()
  // A driver is a tool, and says nothing about how many.
  expect(screwsLine([row("#8 × 2 in wood screw", 8), row("Screwdriver", 1)], [])).toMatch(/all 8/)
})

it("has another line for a thing that holds without any", () => {
  expect(screwsLine([row("Wood glue", 0)], [])).toBe("No screws left over. It didn’t take any.")
  expect(screwsLine([], [])).toBe("No screws left over. It didn’t take any.")
  expect(screwsLine([], [part("magnet", "6 × 2 mm magnet", 4)])).toBeNull()
})

const step = (heading: string, text: string, more = {}) => ({ heading, text, pictures: [{ url: `/${heading}.png`, label: "" }], hardware: [], uses: [], ...more })
const plan = (last: object) => ({ title: "Box", needs: { pieces: [], things: [] }, steps: [step("Parts", "Print these first."), step("1", "Start with the Body."), last as ReturnType<typeof step>] })

it("closes the steps in place of Done, and after it when that page says what to try first", () => {
  const plain = withClosing(plan(step("Done", "That is the whole Box.")), [])
  expect(plain.map((s) => s.heading)).toEqual(["Parts", "1", "Closing"])
  expect(plain[2].pictures).toEqual([{ url: "/Done.png", label: "" }])
  const careful = withClosing(plan(step("Done", "That is the whole Box. Before anyone uses it, hold on to something steady.", { careful: true })), [])
  expect(careful.map((s) => s.heading)).toEqual(["Parts", "1", "Done", "Closing"])
  expect(careful[2]).toMatchObject({ text: expect.stringContaining("hold on"), careful: true })
  expect(careful[3]).toMatchObject({ text: "That is the whole Box." })
  // An engine that ends some other way keeps its own last page.
  expect(withClosing(plan(step("2", "Add the Lid.")), [])).toHaveLength(3)
})
