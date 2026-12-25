import { expect, it } from "vitest"
import { colorName } from "./colorName"
import { FILAMENTS } from "./panels/ParamsPanel"

it("says the name most people would, whatever the exact color", () => {
  const said = { "#1f2a44": "Navy", "#f5f5f5": "White", "#0a0a0a": "Black", "#ff0000": "Red", "#00ff00": "Green", "#0000ff": "Blue", "#ffff00": "Yellow", "#808080": "Gray", "#ffa500": "Orange", "#800080": "Purple", "#ffc0cb": "Light pink", "#a52a2a": "Red", "#8b4513": "Brown", "#008080": "Teal", "#ff5230": "Orange", "#e8704a": "Orange", "#fff": "White" }
  expect(Object.fromEntries(Object.keys(said).map((hex) => [hex, colorName(hex)]))).toEqual(said)
})

it("calls each filament swatch by its own name", () => {
  for (const { name, hex } of FILAMENTS) expect(colorName(hex)).toBe(name)
})

it("leaves what is no color as it is", () => {
  expect(colorName("teal")).toBe("teal")
})
