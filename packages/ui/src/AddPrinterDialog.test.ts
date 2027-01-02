import { expect, it } from "vitest"
import { findPrinters } from "./AddPrinterDialog"

const printers = [
  { name: "p1s", label: "Bambu Lab P1S", brand: "Bambu Lab", bed: [256, 256, 256] },
  { name: "mk4s", label: "Prusa MK4S", brand: "Prusa", bed: [250, 210, 220] },
  { name: "ender3", label: "Creality Ender-3 V3", brand: "Creality", bed: [220, 220, 250] },
  { name: "ender5", label: "Creality Ender-5 Max", brand: "Creality", bed: [400, 400, 300] },
]
const found = (query: string) => findPrinters(printers, query).map((one) => one.name)

it("finds a printer by its brand and model as people write them", () => {
  expect(found("Bambu P1S")).toEqual(["p1s"])
  expect(found("ender 3")).toEqual(["ender3"])
  expect(found("Ender3")).toEqual(["ender3"])
  expect(found("")).toHaveLength(4)
  expect(found("Bambu MK4S")).toEqual([])
})

it("finds a printer by its bed with an x, a times sign or one side", () => {
  for (const query of ["256x256", "256 x 256", "256 × 256", "256"]) expect(found(query)).toEqual(["p1s"])
})
