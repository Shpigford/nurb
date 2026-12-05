import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, cleanup } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import ParamsPanel from "./ParamsPanel"
import { currentVariant } from "./paramsState"
import type { Param, Params, Variant } from "../types"

// jsdom has no top layer; the delete confirmation needs showModal to open.
HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
  this.open = true
}

const params: Param[] = [
  { name: "width", kind: "float", default: 40.0 },
  { name: "wall", kind: "float", default: 2.0 },
]
const variants: Variant[] = [
  { name: "0.6 nozzle", values: { width: 40.0, wall: 1.2 }, dropped: [] },
  { name: "Large", values: { width: 80.0, wall: 2.0 }, dropped: [] },
]

function Host({ onSave = vi.fn(async () => {}), start = {} }: { onSave?: (name: string) => Promise<void>; start?: Params }) {
  const [values, setValues] = useState<Params>(start)
  return (
    <>
      <ParamsPanel params={params} values={values} onChange={setValues} onApply={vi.fn()} variants={variants} onSaveVariant={onSave} />
      <output data-testid="values">{JSON.stringify(values)}</output>
    </>
  )
}

describe("VariantPicker", () => {
  afterEach(cleanup)

  it("names the variant the sliders stand on, and says when they stand on none", () => {
    expect(currentVariant(params, { wall: 1.2 }, variants)?.name).toBe("0.6 nozzle")
    expect(currentVariant(params, { width: 80 }, variants)?.name).toBe("Large")
    expect(currentVariant(params, { width: 50 }, variants)).toBeNull()
    render(<Host start={{ width: 50 }} />)
    expect(screen.getByRole("button", { name: "Pick a variant" }).textContent).toContain("Not saved")
  })

  it("moves every slider to a picked variant, and back to the defaults", async () => {
    const user = userEvent.setup()
    render(<Host />)
    await user.click(screen.getByRole("button", { name: "Pick a variant" }))
    await user.click(screen.getByRole("menuitemradio", { name: /Large/ }))
    expect(JSON.parse(screen.getByTestId("values").textContent!)).toEqual({ width: 80, wall: 2 })
    expect(screen.getByRole("button", { name: "Pick a variant" }).textContent).toContain("Large")
    await user.click(screen.getByRole("button", { name: "Pick a variant" }))
    await user.click(screen.getByRole("menuitemradio", { name: /Defaults/ }))
    expect(screen.getByTestId("values").textContent).toBe("{}")
  })

  it("saves the values under a typed name, and says when a name replaces one", async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => {})
    render(<Host onSave={onSave} />)
    await user.click(screen.getByRole("button", { name: "Save as new" }))
    const field = screen.getByLabelText("Save these values as")
    await user.type(field, "Large")
    expect(screen.getByRole("button", { name: "Replace" })).toBeTruthy()
    await user.clear(field)
    await user.type(field, "PETG{Enter}")
    expect(onSave).toHaveBeenCalledWith("PETG")
    expect(screen.getByRole("button", { name: "Save as new" })).toBeTruthy()
  })

  it("keeps the field open with the reason when the save is refused", async () => {
    const user = userEvent.setup()
    render(<Host onSave={async () => Promise.reject(new Error("a variant's name is at most 40 characters"))} />)
    await user.click(screen.getByRole("button", { name: "Save as new" }))
    await user.type(screen.getByLabelText("Save these values as"), "x{Enter}")
    expect(await screen.findByText("a variant's name is at most 40 characters")).toBeTruthy()
  })

  it("asks before deleting a variant, because nothing brings it back", async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    function Picked() {
      const [values, setValues] = useState<Params>({ width: 80, wall: 2 })
      return (
        <ParamsPanel params={params} values={values} onChange={setValues} onApply={vi.fn()} variants={variants} onSaveVariant={vi.fn(async () => {})} onDeleteVariant={onDelete} />
      )
    }
    render(<Picked />)
    await user.click(screen.getByRole("button", { name: "Pick a variant" }))
    await user.click(screen.getByText("Delete Large"))
    expect(onDelete).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Delete" }))
    expect(onDelete).toHaveBeenCalledWith("Large")
  })
})
