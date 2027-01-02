import { expect, test } from "vitest"
import { PRINTER } from "@nurb/ui"
import { libraryIdeas } from "./libraryIdeas"
import { haveOf, knownOf, pickOne, pickStarters, reachOf, tickedReach, type Reach } from "./starterPicks"
import { pictureOf } from "./useStarters"

const SAW = ["Table saw", "Circular saw"]
const row = (name: string, needs?: string[][], nice?: string[]) => ({ name, title: name, picture_url: "", needs, nice })
const prints = ["tag", "sign", "bin", "tray"].map((name) => row(name, [[PRINTER]]))
const all = [...prints, row("stool", [SAW, ["Drill"]], [PRINTER]), row("box", [["Laser cutter"]]), row("planter", [SAW, ["Drill"]]), row("catch", [["CNC machine"]]), row("gift", [["Cricut"]])]
const shown = (have: Record<string, string> | null) => pickStarters(all, have, true).map(({ starter, line }) => `${starter.name}: ${line}`)

test("somebody who only prints sees today's starters in today's order, with nothing under them", () => {
  expect(shown({ [PRINTER]: "X1C" })).toEqual(["tag: ", "sign: ", "bin: ", "tray: "])
  // An engine that doesn't say what a starter takes only has prints.
  expect(pickStarters([row("tag"), row("sign")], { [PRINTER]: "X1C" }).map((one) => one.starter.name)).toEqual(["tag", "sign"])
})

test("nobody sees a starter they have no tool for, and each names their own tools", () => {
  expect(shown({ "Laser cutter": "xTool P2" })).toEqual(["box: xTool P2"])
  expect(shown({ "Circular saw": "Circular saw", Drill: "Drill" })).toEqual(["stool: Circular saw, drill", "planter: Circular saw, drill"])
  expect(shown({ "Table saw": "Table saw" })).toEqual([])
  expect(shown({})).toEqual([])
})

test("what combines their tools comes first, then a turn for each way of making", () => {
  expect(shown({ [PRINTER]: "X1C", "Table saw": "Table saw", Drill: "Drill", "Laser cutter": "xTool P2" })).toEqual([
    "stool: Table saw, drill, X1C", "tag: X1C", "box: xTool P2", "planter: Table saw, drill", "sign: X1C", "bin: X1C", "tray: X1C",
  ])
})

test("with nothing known there is something for everybody", () => {
  expect(shown(null)).toEqual(["stool: Saw, drill and 3D printer", "tag: 3D printer", "box: Laser cutter", "planter: Saw and drill", "gift: Cricut", "catch: CNC machine", "sign: 3D printer"])
  // Only prints: all ten, as today.
  expect(pickStarters([...prints, ...prints], null)).toHaveLength(8)
})

test("a starter is opened without the nice-to-have tool they lack", () => {
  const stool = (have: Record<string, string> | null) => pickStarters(all, have).find((one) => one.starter.name === "stool")!.without
  expect(stool({ "Table saw": "Table saw", Drill: "Drill" })).toEqual([PRINTER])
  expect(stool({ "Table saw": "Table saw", Drill: "Drill", [PRINTER]: "X1C" })).toEqual([])
  expect(stool(null)).toEqual([])
})

test("one asked for by name opens for anybody, without the nice-to-have tool they lack", () => {
  const stool = (have: Record<string, string> | null) => { const { line, without } = pickOne(all[4], have); return [line, without] }
  expect(stool({ "Table saw": "Table saw", Drill: "Drill" })).toEqual(["Table saw, drill", [PRINTER]])
  expect(stool(null)).toEqual(["Saw, drill and 3D printer", []])
  // Neither of these has a card for it under New part.
  expect(stool({ [PRINTER]: "X1C" })).toEqual(["Saw, drill and 3D printer", []])
  expect(stool({ "Laser cutter": "xTool P2" })).toEqual(["Saw and drill", [PRINTER]])
  const tray = { ...row("catch", [["CNC machine"]]), area: { "CNC machine": [317, 215] as [number, number] } }
  expect(pickOne(tray, { "CNC machine": "Mine" }, { "CNC machine": [100, 100] }).without).toEqual([])
})

test("its picture leaves out what that tool would make", () => {
  const url = (have: Record<string, string>, dark = false) => pictureOf(pickStarters([{ ...all[4], picture_url: "/starters/stool.png" }], have)[0], dark)
  const wood = { "Table saw": "Table saw", Drill: "Drill" }
  expect(url(wood)).toBe("/starters/stool.png?without=3D+printer")
  expect(url(wood, true)).toBe("/starters/stool.png?theme=dark&without=3D+printer")
  expect(url({ ...wood, [PRINTER]: "X1C" })).toBe("/starters/stool.png")
})

test("nobody is taken for somebody who prints before they said so", () => {
  const owned = { common: [], tools: [], printers: [], has_printer: null } as never as Parameters<typeof knownOf>[0] & object
  expect(knownOf(owned)).toBeNull()
  expect(knownOf({ ...owned, tools: [{ name: "Band saw" }] })).toEqual({ [PRINTER]: PRINTER })
  expect(knownOf({ ...owned, has_printer: false, tools: [{ name: "Band saw" }] })).toEqual({})
  expect(knownOf({ ...owned, has_printer: true })).toEqual({ [PRINTER]: PRINTER })
  expect(knownOf(null)).toEqual({ [PRINTER]: PRINTER })
})

test("the tools somebody has go by their own names", () => {
  const common = [{ name: "Cricut", models: [] }, { name: "Drill" }]
  expect(haveOf({ common, tools: [{ name: "Cricut Maker 4", is: "Cricut" }, { name: "Drill" }, { name: "Band saw" }], printers: [], has_printer: true })).toEqual({ [PRINTER]: PRINTER, Cricut: "Maker 4", Drill: "Drill" })
})

test("a Shaper Origin makes what a CNC machine makes, however small the one beside it is", () => {
  const common = [{ name: "CNC machine", models: [] }, { name: "Shaper Origin" }]
  const small = { name: "Genmitsu 3018", is: "CNC machine", reach: { in: "11-3/4 × 7 in", mm: "300 × 180 mm" } }
  expect(haveOf({ common, tools: [{ name: "Shaper Origin" }], printers: [], has_printer: false })).toEqual({ "CNC machine": "Shaper Origin" })
  expect(reachOf({ common, tools: [small, { name: "Shaper Origin" }] })).toEqual({})
})

const say = (have: Record<string, string> | null, more = {}) => libraryIdeas({ have, saved: true, printers: 0, connected: false, ...more })

test("the chat speaks of a printer only to somebody who has one", () => {
  for (const have of <(Record<string, string> | null)[]>[null, {}, { Cricut: "Maker 4" }, { "Table saw": "Table saw" }]) {
    const { sentence, tries, placeholder } = say(have, { saved: have !== null })
    expect([sentence, ...tries, placeholder].join(" ")).not.toMatch(/print|spool/i)
  }
  expect(say({ [PRINTER]: "X1C" }, { printers: 1 }).tries.join()).not.toMatch(/printing/)
  const connected = say({ [PRINTER]: "X1C" }, { printers: 1, connected: true })
  expect(connected.tries).toEqual(["What’s printing right now?", "A clip that holds the spool end", "A tray for my hex keys"])
  expect(connected.placeholder).toBe("Ask about your printer, or describe a part")
})

test("only somebody with a router is offered a stand for it", () => {
  const saw = { "Table saw": "Table saw" }
  expect(say(saw).tries).toEqual(["A workbench that fits a 6 ft wall", "A shelf from one sheet of plywood", "A bench for the hallway"])
  expect(say({ ...saw, Router: "Router" }).tries[2]).toBe("A stand for my router")
})

test("the chat names what it plans for", () => {
  expect(say({ "Table saw": "Table saw", "Circular saw": "Circular saw", Jigsaw: "Jigsaw", Drill: "Drill" }).sentence).toBe("Say what you want to make, and it opens as a new part, planned for your saws and drill.")
  expect(say({ "Laser cutter": "xTool P2" }).sentence).toMatch(/planned for your xTool P2\.$/)
  expect(say({ "CNC machine": "Shapeoko 4 XL", Drill: "Drill" }).sentence).toMatch(/planned for your Shapeoko 4 XL\.$/)
  expect(say({}).sentence).toBe("Say what you want to make, and it opens as a new part.")
  expect(say({ [PRINTER]: "X1C", "Laser cutter": "xTool P2" }, { connected: true }).tries).toEqual(["What can I make from scrap plywood?", "A drawer cabinet for screws", "What’s printing right now?"])
})

test("a starter shows only where their machine has room for it", () => {
  const tray = [{ ...row("catch", [["CNC machine"]]), area: { "CNC machine": [320, 210] as [number, number] } }]
  const offered = (reach: Reach) => pickStarters(tray, { "CNC machine": "CNC machine" }, false, reach).length
  expect(offered({ "CNC machine": [300, 180] })).toBe(0)
  expect(offered({ "CNC machine": [406, 406] })).toBe(1)
  // Either way round, and a machine nobody gave a size may be big enough.
  expect(offered({ "CNC machine": [210, 320] })).toBe(1)
  expect(offered({})).toBe(1)
  expect(pickStarters(tray, null)).toHaveLength(1)
})

test("how far a machine reaches comes from the saved tools, or from what is ticked and typed", () => {
  const common = [{ name: "CNC machine", models: [{ name: "Genmitsu 3018", label: "", reach: { in: "11-3/4 × 7 in", mm: "300 × 180 mm" } }] }]
  const reach = { in: "11-3/4 × 7 in", mm: "300 × 180 mm" }
  expect(reachOf({ common, tools: [{ name: "Genmitsu 3018", is: "CNC machine", reach }, { name: "Drill" }] })).toEqual({ "CNC machine": [300, 180] })
  const ticked = (choice: { model: string; size: [string, string]; typing?: boolean }) => tickedReach({ ticked: ["CNC machine", "Drill"], choices: { "CNC machine": choice }, other: "" }, { common, unit: "in" })
  expect(ticked({ model: "Genmitsu 3018", size: ["", ""] })).toEqual({ "CNC machine": [300, 180] })
  expect(ticked({ model: "not listed", size: ["10", "20"] })).toEqual({ "CNC machine": [254, 508] })
  expect(ticked({ model: "not listed", size: ["10", ""] })).toEqual({})
  expect(ticked({ model: "", size: ["", ""] })).toEqual({})
})

test("New part offers every starter their tools can make, and the empty library a few", () => {
  const more = [...all, ...["birdhouse", "crate"].map((name) => row(name, [SAW, ["Drill"]])), ...["cup", "coasters"].map((name) => row(name, [["Laser cutter"]]))]
  const every = { [PRINTER]: "X1C", "Table saw": "Table saw", Drill: "Drill", "Laser cutter": "xTool P2", Cricut: "Maker 4", "CNC machine": "Shapeoko 4 XL" }
  const names = pickStarters(more, every).map((one) => one.starter.name)
  expect([...names].sort()).toEqual(more.map((one) => one.name).sort())
  expect(names[0]).toBe("stool")
  expect(pickStarters(more, every, true).map((one) => one.starter.name)).toEqual(names.slice(0, 10))
  expect([pickStarters(more, null).length, pickStarters(more, null, true).length]).toEqual([more.length, 7])
  expect(pickStarters(more, { [PRINTER]: "X1C" }).map((one) => one.starter.name)).toEqual(["tag", "sign", "bin", "tray"])
})
