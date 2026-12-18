import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, cleanup } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import ParamsPanel from "./ParamsPanel"
import VariantPicker from "./VariantPicker"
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

// The picker sits in the rail's title and the panel below it; the workbench joins them the same way.
function Host({ onSave = vi.fn(async () => {}), onDelete = vi.fn(), start = {} }: { onSave?: (name: string) => Promise<void>; onDelete?: (name: string) => void; start?: Params }) {
  const [values, setValues] = useState<Params>(start)
  return (
    <>
      <VariantPicker
        variants={variants}
        current={currentVariant(params, values, variants)}
        dirty={Object.keys(values).length > 0}
        onPick={(v) => setValues(v ? { ...v.values } : {})}
        onDelete={onDelete}
      />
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

  it("stays out of the panel until a variant exists, and saving waits for a change", () => {
    const { container } = render(<VariantPicker variants={[]} current={null} dirty={false} onPick={vi.fn()} onDelete={vi.fn()} />)
    expect(container.innerHTML).toBe("")
    cleanup()
    render(<ParamsPanel params={params} values={{}} onChange={vi.fn()} onApply={vi.fn()} variants={[]} onSaveVariant={vi.fn(async () => {})} />)
    expect(screen.queryByRole("button", { name: "Pick a variant" })).toBeNull()
    expect(screen.queryByRole("button", { name: "Save as a variant" })).toBeNull()
    cleanup()
    render(<ParamsPanel params={params} values={{ width: 50 }} onChange={vi.fn()} onApply={vi.fn()} variants={[]} onSaveVariant={vi.fn(async () => {})} />)
    expect(screen.getByRole("button", { name: "Save as a variant" })).toBeTruthy()
  })

  it("saves the values under a typed name, and says when a name replaces one", async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => {})
    render(<Host onSave={onSave} start={{ width: 50 }} />)
    await user.click(screen.getByRole("button", { name: "Save as a variant" }))
    const field = screen.getByLabelText("Save these values as")
    await user.type(field, "Large")
    expect(screen.getByRole("button", { name: "Replace" })).toBeTruthy()
    await user.clear(field)
    await user.type(field, "PETG{Enter}")
    expect(onSave).toHaveBeenCalledWith("PETG")
    expect(screen.getByRole("button", { name: "Save as a variant" })).toBeTruthy()
  })

  it("keeps the field open with the reason when the save is refused", async () => {
    const user = userEvent.setup()
    render(<Host start={{ width: 50 }} onSave={async () => Promise.reject(new Error("a variant's name is at most 40 characters"))} />)
    await user.click(screen.getByRole("button", { name: "Save as a variant" }))
    await user.type(screen.getByLabelText("Save these values as"), "x")
    await user.tab()
    const save = screen.getByRole("button", { name: "Save" })
    expect(document.activeElement).toBe(save)
    await user.keyboard("{Enter}")
    const error = await screen.findByText("a variant's name is at most 40 characters")
    expect(error.getAttribute("role")).toBe("status")
    expect(document.activeElement).toBe(save)
  })

  it("asks before deleting a variant, because nothing brings it back", async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<Host onDelete={onDelete} start={{ width: 80, wall: 2 }} />)
    await user.click(screen.getByRole("button", { name: "Pick a variant" }))
    await user.click(screen.getByText("Delete Large"))
    expect(onDelete).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Delete" }))
    expect(onDelete).toHaveBeenCalledWith("Large")
  })
})
