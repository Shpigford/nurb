import { expect, it } from "vitest"
import type { Owned, OwnedTool } from "./api"
import { drawingOf, inOrder, materialOf, tapes } from "./toolKinds"
import { answered, chose, draftOf, isMore, NOT_LISTED, NOTHING, rebase, rowsOf } from "./toolsDraft"

const reach = (a: string, b: string) => ({ in: a, mm: b })
const owned = (tools: OwnedTool[], more: Partial<Owned> = {}): Owned => ({
  tools,
  materials: [],
  common: [
    { name: "Drill" },
    { name: "Table saw" },
    { name: "Laser cutter", takes: "Cutting area", models: [{ name: "xTool P2", label: "xTool P2", reach: reach("23-5/8 × 12 in", "600 × 305 mm"), sure: true }] },
    { name: "Cricut", takes: "Mat size", models: [{ name: "Cricut Maker 4", label: "Cricut Maker 4", reach: reach("12 × 12 in", "305 × 305 mm"), sure: false }] },
    { name: "CNC machine", takes: "Cutting area", models: [] },
    { name: "Shaper Origin", bit: true, usual_bit: reach("1/4 in", "6.35 mm") },
  ],
  printer: { name: "3D printer", models: [] },
  printers: [],
  units: "in",
  unit: "in",
  asked: false,
  dismissed: false,
  ...more,
})

it("saves a list nobody changed exactly as it was", () => {
  const had = owned([
    { name: "Drill" },
    { name: "Garage laser", is: "Laser cutter", takes: "300 × 200 mm", reach: reach("11-3/4 × 7-7/8 in", "300 × 200 mm"), sure: true },
    { name: "Glowforge", is: "Laser cutter", model: "Glowforge" },
    { name: "Silhouette Cameo", is: "Cricut" },
    { name: "Hammer and chisel" },
    { name: "Saw, 10 in" },
  ])
  const draft = draftOf(had, [])
  expect(draft.ticked).toEqual(["Drill", "Laser cutter"])
  expect(draft.choices["Laser cutter"]).toEqual({ model: NOT_LISTED, size: ["11-3/4", "7-7/8"] })
  const { rows, other } = rowsOf(draft, had)
  expect(new Set(rows)).toEqual(new Set(had.tools.map((tool) => tool.name)))
  expect(other).toBe("")
})

it("sends a model by its name, and a size only when somebody typed one", () => {
  const had = owned([{ name: "CNC machine", is: "CNC machine" }])
  const draft = {
    ticked: ["3D printer", "Laser cutter", "Cricut", "CNC machine"],
    choices: {
      "Laser cutter": { model: "xTool P2", size: ["", ""] as [string, string] },
      Cricut: { model: "Cricut Maker 4", size: ["12", "24"] as [string, string], typing: true },
      "CNC machine": { model: NOT_LISTED, size: ["30", "20"] as [string, string] },
    },
    other: "Sander,  heat gun",
  }
  expect(rowsOf(draft, had)).toEqual({
    rows: ["3D printer", { name: "xTool P2" }, { name: "Cricut Maker 4", takes: "12 x 24 in" }, { name: "CNC machine", was: "CNC machine", takes: "30 x 20 in" }],
    other: "Sander, heat gun",
  })
})

it("never saves a guess somebody looked at and left alone", () => {
  const draft = { ticked: ["Cricut"], choices: { Cricut: { model: "Cricut Maker 4", size: ["12", "12"] as [string, string], typing: true } }, other: "" }
  expect(rowsOf(draft, owned([])).rows).toEqual([{ name: "Cricut Maker 4" }])
})

it("gives each tool its drawing, and lists machines first", () => {
  expect(["Table saw", "xTool P2", "Cricut Maker 4", "Shapeoko 4 XL", "DeWalt bandsaw", "Trim router", "Sander", "DeWalt table saw", "Skilsaw", "Hole saw", "Shaper Origin Gen 2"].map(drawingOf)).toEqual(["table-saw", "laser-cutter", "cricut", "cnc-machine", "band-saw", "router", "other", "table-saw", "circular-saw", "other", "shaper-origin"])
  expect(["3/16 in mild steel", "5052 aluminum", "3/4 in plywood", "Oak board"].map(materialOf)).toEqual(["metal", "metal", "plywood", "board"])
  const tools = [{ name: "Sander" }, { name: "Table saw" }, { name: "Drill" }, { name: "Shapeoko 4 XL", is: "CNC machine" }, { name: "xTool P2", is: "Laser cutter" }]
  expect(inOrder(tools, owned([]).common).map((tool) => tool.name)).toEqual(["xTool P2", "Shapeoko 4 XL", "Table saw", "Drill", "Sander"])
})

it("keeps what was saved somewhere else while the setup was open", () => {
  const was = draftOf(owned([{ name: "Table saw" }, { name: "Band saw" }]), [])
  const mine = { ...was, ticked: ["Laser cutter"], choices: { "Laser cutter": { model: "xTool P2", size: ["", ""] as [string, string] } }, other: "Band saw, sander" }
  // A chat added a drill and a lathe meanwhile. The table saw they unticked here stays off.
  const now = owned([{ name: "Table saw" }, { name: "Band saw" }, { name: "Drill" }, { name: "Lathe" }])
  const next = rebase(mine, was, draftOf(now, []))
  expect(next.ticked).toEqual(["Laser cutter", "Drill"])
  expect(rowsOf(next, now)).toEqual({ rows: ["Drill", { name: "xTool P2" }, "Band saw", "Lathe"], other: "sander" })
  // Removed in Settings, and not touched here: it stays removed.
  expect(rebase(was, was, NOTHING)).toMatchObject({ ticked: [], other: "" })
})

it("keeps the name somebody typed for a machine when they add its size", () => {
  const had = owned([{ name: "Epilog Zing", is: "Laser cutter" }])
  const draft = draftOf(had, [])
  draft.choices["Laser cutter"] = { model: NOT_LISTED, size: ["24", "12"] }
  expect(rowsOf(draft, had).rows).toEqual([{ name: "Epilog Zing", was: "Epilog Zing", takes: "24 x 12 in" }])
})

it("goes back to nurb's size when a typed one is set back to it", () => {
  const had = owned([{ name: "Cricut Maker 4", is: "Cricut", model: "Cricut Maker 4", takes: "12 x 42 in", reach: reach("12 × 42 in", "305 × 1067 mm"), sure: true }])
  const draft = draftOf(had, [])
  draft.choices.Cricut = { model: "Cricut Maker 4", size: ["12", "12"], typing: true }
  expect(rowsOf(draft, had).rows).toEqual([{ name: "Cricut Maker 4", was: "Cricut Maker 4", takes: "" }])
})

it("keeps a CNC machine and a Shaper Origin apart, each under its own tile", () => {
  const had = owned([{ name: "Shapeoko 4 XL", is: "CNC machine", model: "Shapeoko 4 XL" }, { name: "Shaper Origin", is: "Shaper Origin", bit: "8 mm" }])
  const draft = draftOf(had, [])
  expect([draft.ticked, isMore(draft)]).toEqual([["CNC machine", "Shaper Origin"], false])
  expect(rowsOf(draft, had)).toEqual({ rows: ["Shapeoko 4 XL", "Shaper Origin"], other: "" })
  expect(rowsOf({ ...draft, ticked: ["Shaper Origin"] }, had).rows).toEqual(["Shaper Origin"])
  expect(rowsOf({ ...draft, ticked: ["CNC machine"] }, had).rows).toEqual(["Shapeoko 4 XL"])
})

it("saves the bit of a Shaper Origin only when somebody typed another one", () => {
  const typed = (bit: string) => rowsOf({ ...NOTHING, ticked: ["Shaper Origin"], choices: { "Shaper Origin": { model: "", size: ["", ""], typing: true, bit } } }, owned([])).rows
  expect([typed("1/4 in"), typed("1/8"), typed("8 mm")]).toEqual([["Shaper Origin"], [{ name: "Shaper Origin", bit: "1/8 in" }], [{ name: "Shaper Origin", bit: "8 mm" }]])
})

it("ticks the Shaper Origin when somebody picks it among the CNC machines", () => {
  const draft = { ...NOTHING, ticked: ["Drill", "CNC machine"] }
  const next = { ...draft, ...chose(draft, owned([]).common, "CNC machine", { model: "Shaper Origin", size: ["", ""] }) }
  expect(next.ticked).toEqual(["Drill", "Shaper Origin"])
  expect(rowsOf(next, owned([])).rows).toEqual(["Drill", "Shaper Origin"])
})

it("ticks Other for what was typed before, and leaves it out once that is unticked", () => {
  const had = owned([{ name: "Band saw" }])
  const draft = draftOf(had, [])
  expect(isMore(draft)).toBe(true)
  expect(rowsOf({ ...draft, more: false }, had).rows).toEqual([])
  expect([answered({ ...NOTHING, more: true }), answered({ ...draft, more: false })]).toEqual([false, false])
})

it("writes a letter on each toolbox, in any script, and a second one where two start alike", () => {
  expect(tapes(["Sander", "Heat gun", "Table saw", "clamps"])).toEqual({ Sander: "S", "Heat gun": "H", clamps: "C" })
  expect(tapes(["Heat gun", "Heat press", "Hammer", "Sander", "Scroll cutter", "Sandpaper block"])).toEqual({ "Heat gun": "HG", "Heat press": "HP", Hammer: "Ha", Sander: "Sa", "Scroll cutter": "SC", "Sandpaper block": "SB" })
  expect(tapes(["Лобзик", "ドリルスタンド", "éponge", "ملزمة", "ẞ", "3-in-1 press", "(big) vise"])).toEqual({ Лобзик: "Л", ドリルスタンド: "ド", éponge: "É", ملزمة: "م", ẞ: "ẞ", "3-in-1 press": "3", "(big) vise": "B" })
  // Nothing to write is no tape, and the same name twice is one box.
  expect(tapes(["🔨", "--", "Sander", "Sander"])).toEqual({ Sander: "S" })
})
