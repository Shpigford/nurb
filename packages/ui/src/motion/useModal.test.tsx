import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { cleanup, render } from "@testing-library/react"
import ConfirmDialog from "../ConfirmDialog"

let done: () => void
let still = false
const animate = vi.fn(() => ({ finished: new Promise<void>((r) => { done = r }) }))
const opened = <ConfirmDialog title="Delete bracket?" onConfirm={() => {}} onCancel={() => {}}>No undo.</ConfirmDialog>

beforeEach(() => {
  animate.mockClear()
  still = false
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
  Object.assign(Element.prototype, { animate })
  // jsdom lays nothing out and knows no :modal.
  Element.prototype.getBoundingClientRect = () => new DOMRect(10, 20, 320, 150)
  const all = Document.prototype.querySelectorAll
  vi.spyOn(document, "querySelectorAll").mockImplementation((s: string) => all.call(document, s.replace(":modal", ":not([style])[open]")))
  vi.stubGlobal("matchMedia", () => ({ matches: still, addEventListener() {}, removeEventListener() {} }))
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); Reflect.deleteProperty(Element.prototype, "animate"); Reflect.deleteProperty(Element.prototype, "getBoundingClientRect") })

it("keeps the look of a closed modal for the fade, out of everybody's reach, and then takes it away", async () => {
  const { rerender } = render(opened)
  rerender(<></>)
  await Promise.resolve()
  const left = document.querySelector("dialog")!
  expect(left.parentElement!.inert).toBe(true)
  expect([left.style.left, left.style.top, left.style.width]).toEqual(["10px", "20px", "320px"])
  done()
  await new Promise((r) => setTimeout(r))
  expect(document.querySelector("dialog")).toBeNull()
})

it("fades inside the modal that is still open under it", async () => {
  const both = (top: boolean) => <><dialog open data-testid="under" />{top ? opened : null}</>
  const { rerender, getByTestId } = render(both(true))
  rerender(both(false))
  await Promise.resolve()
  expect(getByTestId("under").querySelector("dialog")).toBeTruthy()
  done()
})

it("goes at once for somebody who asked for less motion", async () => {
  still = true
  const { rerender } = render(opened)
  rerender(<></>)
  await Promise.resolve()
  expect(document.querySelector("dialog")).toBeNull()
  expect(animate).not.toHaveBeenCalled()
})
