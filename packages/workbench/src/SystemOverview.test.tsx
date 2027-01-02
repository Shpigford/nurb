import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import SystemOverview, { fitSaid, restSaid, stepSaid } from "./SystemOverview"
import type { Part, SystemOf } from "./api"
import { part } from "./fixtures"
import { toShow } from "./whole"

const parts = ["bracket", "calipers_holder", "pen_cup", "wide_shelf", "fit_test"].map((name) => ({ ...part(name, `/glb/${name}.glb`), id: `id-${name}` })) as Part[]
const system: SystemOf = {
  whole: "wall", first: ["fit_test", "bracket"], base: { name: "Slotted panel", how: "bought" }, picture: "k1",
  fits: [{ name: "slot", says: "Hooks into one slot.", stays: "weight", steps: [25.4, null] }, { name: "slide", says: "Slides down onto the bracket.", stays: "weight", steps: null }],
  parts: { "id-bracket": { printed: true }, "id-calipers_holder": { printed: true, needs: { bracket: 2 } }, "id-pen_cup": { printed: false, needs: { bracket: 1 } }, "id-wide_shelf": { printed: false, needs: { bracket: 4 } } },
}
let rest: Record<string, number>
const sent: { path: string; body: unknown }[] = []

beforeEach(() => {
  sent.length = 0
  rest = { "id-pen_cup": 1, "id-wide_shelf": 1, "id-bracket": 5 }
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const path = url.replace(/^.*?\/api/, "")
    if (init?.method === "POST") sent.push({ path, body: JSON.parse(String(init.body)) })
    if (path.includes("/whole/where")) return Response.json({ key: "k1", across: 4, parts: ["id-bracket", "id-calipers_holder", "id-pen_cup"], left: [], where: [0, 4, 3, 2, 2, 2] })
    if (path.endsWith("/whole/rest") || path.endsWith("/whole/plate")) return Response.json({ parts: rest })
    return Response.json({})
  })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const open = (more: Partial<Parameters<typeof SystemOverview>[0]> = {}) => {
  const does = { onOpen: vi.fn(), onPlate: vi.fn() }
  render(<SystemOverview project="Hooks" projectId="p" system={system} parts={parts} printer plateKey="k" saved={null} {...does} {...more} />)
  return does
}
const cards = () => screen.getAllByRole("button", { name: /^Open / }).map((one) => one.getAttribute("aria-label")!.slice(5))

test("what is printed, what isn't, and one by its name", () => {
  open()
  expect(screen.getAllByRole("radio").map((one) => one.textContent)).toEqual(["All 4", "Printed 2", "Not printed 2"])
  expect(cards()).toHaveLength(5) // the test print too, which is no part of the count
  fireEvent.click(screen.getByRole("radio", { name: "Not printed 2" }))
  expect(cards().sort()).toEqual(["Pen cup", "Wide shelf"])
  fireEvent.change(screen.getByLabelText("Find a part"), { target: { value: "shelf" } })
  expect(cards()).toEqual(["Wide shelf"])
  fireEvent.change(screen.getByLabelText("Find a part"), { target: { value: "drill" } })
  screen.getByText("No part here is called “drill”.")
})

test("the rest goes on the plate with what it hangs on", async () => {
  const { onPlate } = open()
  await screen.findByText("The pen cup, the wide shelf and the 5 brackets they need.")
  fireEvent.click(screen.getByRole("button", { name: "Print plate" }))
  await waitFor(() => expect(onPlate).toHaveBeenCalled())
  expect(sent).toEqual([{ path: "/projects/p/whole/plate", body: {} }])
})

test("prints that no longer fit stay in sight after their list was put away", () => {
  const onShow = vi.fn()
  open({ again: { count: 3, onShow } })
  screen.getByText("3 prints no longer fit")
  fireEvent.click(screen.getByRole("button", { name: "Show them" }))
  expect(onShow).toHaveBeenCalled()
})

test("a click on the picture opens the part that is there", async () => {
  const { onOpen } = open()
  const picture = screen.getByRole("img", { name: /^All of it together/ }).parentElement!
  picture.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 200 }) as DOMRect
  await screen.findByText("1 more part below") // the map is there, and one part isn't on it
  fireEvent.click(picture, { clientX: 350, clientY: 150 })
  expect(onOpen).toHaveBeenLastCalledWith("calipers_holder")
  fireEvent.click(picture, { clientX: 50, clientY: 150 })
  expect(onOpen).toHaveBeenLastCalledWith("pen_cup")
  fireEvent.click(picture, { clientX: 50, clientY: 20 })
  expect(onOpen).toHaveBeenCalledTimes(2)
})

test("the picture has the pixels of the screen, and a sharper one takes its place once it is loaded", async () => {
  const loads: { src: string; onload?: () => void }[] = []
  vi.stubGlobal("Image", class { src = ""; onload?: () => void; constructor() { loads.push(this) } })
  const asked = new Set<() => void>()
  vi.stubGlobal("matchMedia", () => ({ addEventListener: (_: string, heard: () => void) => asked.add(heard), removeEventListener: (_: string, heard: () => void) => asked.delete(heard) }))
  vi.stubGlobal("devicePixelRatio", 1)
  open()
  const shown = () => screen.getByRole("img", { name: /^All of it together/ }).getAttribute("srcset")
  expect(shown()).toMatch(/density=2 2x$/)
  vi.stubGlobal("devicePixelRatio", 3)
  act(() => [...asked].forEach((heard) => heard()))
  expect(shown()).toMatch(/density=2 2x$/)
  expect(loads.at(-1)!.src).toMatch(/density=3$/)
  act(() => loads.at(-1)!.onload!())
  expect(shown()).toMatch(/density=3 3x$/)
  await screen.findByText("1 more part below")
})

test("what is left, in a sentence", () => {
  const say = (of: Record<string, number>, more: Partial<SystemOf> = {}) => restSaid(Object.fromEntries(Object.entries(of).map(([name, n]) => [`id-${name}`, n])), parts, { ...system, ...more })
  expect(say({ pen_cup: 1, bracket: 1 })).toBe("The pen cup and the bracket it needs.")
  expect(say({ bracket: 7 })).toBe("7 brackets.")
  const desk = { parts: { "id-pen_cup": { printed: false } }, base: { name: "Boxes", how: "printed" as const, part: "bracket" } }
  expect(say({ pen_cup: 1, wide_shelf: 1, bracket: 4 }, desk)).toBe("The pen cup, the wide shelf and the 4 brackets they stand on.")
  expect(stepSaid([20, 20])).toBe("Every 20 mm")
  expect(stepSaid([25.4, null], "in")).toBe("Every 1 in")
  expect([stepSaid([80, 40]), stepSaid([0, null]), stepSaid(null)]).toEqual([null, null, null])
})

test("a system opens on all of it, and stays there", () => {
  const project = { name: "Hooks", folder: true, parts, messages: [] }
  expect(toShow({ ...project, parts: [{ ...parts[1], name: "hooks" }] }, null, undefined, true)).toBe("hooks")
  expect(toShow({ ...project, system, parts: [{ ...parts[1], name: "hooks" }] }, null, undefined, true)).toBe(null)
})

test("what only one part needs is no part of what everything needs", () => {
  const bought = (name: string, items: [string, number][]) => ({ ...parts.find((one) => one.name === name)!, build: { ...part(name, "/g.glb").build!, stats: { hardware: items.map(([item, count]) => ({ name: item, count })) } } }) as unknown as Part
  open({ parts: [bought("bracket", [["M4 screw", 2]]), bought("pen_cup", [["6 × 2 mm magnet", 100]]), bought("wide_shelf", [["M4 screw", 4]])] })
  expect(screen.getByRole("region", { name: "Buy" }).textContent).toMatch(/M4 screw×2/)
  expect(screen.getByRole("region", { name: "Buy" }).textContent).not.toMatch(/magnet/)
  expect(screen.getByRole("region", { name: "Buy only for some parts" }).textContent).toMatch(/magnetFor Pen cup×100.*M4 screwFor Wide shelf×4/)
})

const h2c = { printer: "H2C", material: "pla", nozzle: "0.4" }
const mini = { printer: "A1 mini", material: "petg", nozzle: "0.6" }

test("the fit on their own printer, said for each state", () => {
  const says = (more: object) => fitSaid({ test: "fit_test", state: "new", here: h2c, others: [], ...more })
  expect(says({}).says).toBe("Not tested on your H2C with PLA yet. Print the test once, and every part follows.")
  expect(says({ state: "fits" })).toEqual({ says: "Tested on your H2C with PLA.", does: "Test another printer or material" })
  expect(says({ here: mini, others: [h2c] }).says).toBe("Tested on your H2C with PLA. Not tested on your A1 mini with PETG (0.6 mm nozzle) yet.")
  expect(says({ state: "answer" }).does).toBe("Say which one fits")
  expect(says({ state: "again" }).does).toBe("Print the next test")
  expect(says({ here: { ...h2c, printer: null } }).says).toMatch(/^Not tested with PLA yet/)
})

test("the step leads to the test print, to its question, or to the chat while there is none", () => {
  const [onTest, onAsk] = [vi.fn(), vi.fn()]
  const with_ = (your_fit: object) => { cleanup(); open({ system: { ...system, your_fit } as SystemOf, onTest, onAsk }) }
  with_({ test: "fit_test", state: "new", here: h2c, others: [] })
  fireEvent.click(screen.getByRole("button", { name: "Print the test" }))
  fireEvent.click(screen.getByRole("button", { name: "Printed it already? Say which one fits" }))
  with_({ test: "fit_test", state: "answer", here: h2c, others: [] })
  fireEvent.click(screen.getByRole("button", { name: "Say which one fits" }))
  expect(onTest.mock.calls).toEqual([["fit_test", false], ["fit_test", true], ["fit_test", true]])
  with_({ test: null, state: "new", here: h2c, others: [] })
  fireEvent.click(screen.getByRole("button", { name: "Ask for a test print" }))
  expect(onAsk).toHaveBeenCalledOnce()
  cleanup()
  open()
  expect(screen.queryByText("Your fit")).toBeNull()
})

test("the pieces of a part that is put together stand nowhere beside it, and one without a shape is named", async () => {
  const pieces = ["deck", "gusset"].map((name) => ({ ...part(name, `/glb/${name}.glb`), id: `id-${name}` })) as Part[]
  const bare = { ...part("towel_arm", "/glb/a.glb"), id: "id-towel_arm", build: null } as unknown as Part
  open({ parts: [...parts, ...pieces, bare], system: { ...system, parts: { ...system.parts, "id-towel_arm": { printed: false } }, pieces: pieces.map((one) => one.id) } })
  expect(cards()).not.toContain("Deck")
  expect(cards()).toHaveLength(6)
  await screen.findByText("The towel arm has no shape yet, so it isn’t on the plate.")
})

test("nobody in a system is taken to a part of several pieces", () => {
  const shelf = { ...part("wide_shelf", "/glb/wide_shelf.glb"), id: "id-wide_shelf", uses: ["pen_cup"] } as Part
  const project = { name: "Hooks", folder: true, system, parts: [shelf, ...parts.slice(0, 3)], messages: [] }
  for (const arriving of [true, false]) expect([toShow(project, "bracket", undefined, arriving), toShow(project, null, undefined, arriving)]).toEqual(["bracket", null])
})
