import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Part } from "./api"
import { part, project } from "./fixtures"
import PartView from "./PartView"
import { verdictOf } from "./verdict"

const plain = part("plant", "/plant.glb?run=b1")
const wire = { rule: "too_many_volts", label: "wiring", severity: "fail", message: "Pin 1 on the CLUE takes 3.3 V at most and gets 5 V from AOUT on the soil sensor. That can break it.", where: null, face: null }
const plug = { rule: "plug_blocked", label: "plug blocked", severity: "fail", message: "The back is 0.3 mm in the way of the USB plug.", where: [0, 0, 0], face: null }
const fix = "Plant isn't right yet. Read the findings from the latest build, fix them and rebuild."
const plant = (findings: object[]) => ({ ...plain, next_steps: [{ id: "fix", label: "Fix this", say: fix }], build: { ...plain.build!, passed: true, findings } }) as Part

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }))
})
afterEach(() => vi.unstubAllGlobals())

const show = (of: Part, more: object = {}) =>
  <PartView project={project("shop", "Shop", [of])} partName="plant" onPointAt={() => {}} onSelectPart={() => {}} onNewPart={() => {}} onSaveFile={async () => "Saved"} {...more} />

it("says a wrong wire on the design, asks for a fix, and says nothing while an agent works on it", async () => {
  const ask = vi.fn()
  const { rerender } = render(show(plant([wire, plug]), { onPointAt: ask }))
  await userEvent.click(screen.getByRole("button", { name: "2 problems to fix" }))
  expect(screen.getByText(/Pin 1 on the CLUE takes 3\.3/)).toBeVisible()
  await userEvent.click(screen.getByRole("button", { name: "Ask for a fix" }))
  expect(ask).toHaveBeenCalledWith(fix)
  rerender(show(plant([wire, plug]), { onPointAt: ask, designer: "nurb" }))
  expect(screen.queryByRole("button", { name: /to fix/ })).toBeNull()
})

it("keeps nobody from printing because of a wire", () => {
  expect(verdictOf(plant([wire]).build)).toBe("pass")
  expect(verdictOf(plant([wire, plug]).build)).toBe("fail")
})
