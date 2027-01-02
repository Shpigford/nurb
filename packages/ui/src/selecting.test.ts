import { beforeAll, beforeEach, expect, it } from "vitest"
import { onSelection, startSelecting } from "./selecting"

const at = (id: string) => document.getElementById(id)!
const begins = (on: Element) => on.dispatchEvent(new Event("selectstart", { bubbles: true, cancelable: true }))
const select = (id: string) => getSelection()!.selectAllChildren(at(id))
const press = (on: Element) => on.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }))

beforeAll(startSelecting)
beforeEach(() => {
  document.body.innerHTML = `<div id="ground"><p id="name">Reed switch</p> <p id="other">Buzzer</p><div id="tab" style="-webkit-user-select: none; user-select: none">Tab</div><input id="field" /></div>`
})

it("begins a selection on words and in a field, and nowhere else", () => {
  expect(begins(at("name"))).toBe(true)
  expect(begins(at("field"))).toBe(true)
  expect(begins(at("ground"))).toBe(false)
  expect(begins(at("tab"))).toBe(false)
  expect(begins(document.body)).toBe(false)
})

it("lets go of a selection on the ground and on a control, and keeps it on Select All", () => {
  for (const act of [() => begins(at("ground")), () => press(at("tab"))]) {
    select("name")
    act()
    expect(getSelection()!.toString()).toBe("")
  }
  select("name")
  begins(document.body)
  expect(getSelection()!.toString()).toBe("Reed switch")
})

it("knows the words that are selected from any others", () => {
  select("name")
  expect(onSelection(at("name"))).toBe(true)
  expect(onSelection(at("other"))).toBe(false)
  expect(onSelection(at("ground"))).toBe(false)
})
