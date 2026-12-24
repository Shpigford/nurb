import { expect, it } from "vitest"
import type { Owned, OwnedTool } from "./api"
import { drawingOf, inOrder } from "./toolKinds"
import { draftOf, NOT_LISTED, rowsOf } from "./toolsDraft"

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
  ],
  printer: { name: "3D printer", models: [] },
  printers: [],
  units: "in",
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
  expect(["Table saw", "xTool P2", "Cricut Maker 4", "Shapeoko 4 XL", "DeWalt bandsaw", "Trim router", "Sander"].map(drawingOf)).toEqual(["table-saw", "laser-cutter", "cricut", "cnc-machine", "band-saw", "router", "other"])
  const tools = [{ name: "Sander" }, { name: "Table saw" }, { name: "Drill" }, { name: "Shapeoko 4 XL", is: "CNC machine" }, { name: "xTool P2", is: "Laser cutter" }]
  expect(inOrder(tools, owned([]).common).map((tool) => tool.name)).toEqual(["xTool P2", "Shapeoko 4 XL", "Table saw", "Drill", "Sander"])
})
