import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, cleanup, fireEvent, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import ParamsPanel, { NumberRow, PartSize, meshNames } from "./ParamsPanel"
import type { Param, Params, FontChoice } from "../types"

const params: Param[] = [
  { name: "width", kind: "float", default: 40.0, description: "outside width" },
  { name: "bracket_count", kind: "int", default: 4 },
  { name: "draft", kind: "bool", default: false },
  { name: "finish", kind: "str", default: "matte" },
  { name: "style", kind: "choice", default: "raised", options: ["raised", "engraved", "flush"] },
  { name: "font", kind: "choice", default: "Atkinson Bold", options: ["Atkinson Bold", "Stencil", "Open Sans Bold"] },
  // A default the engine cannot offer a control for, like a tuple.
  { name: "profile", kind: "other" as Param["kind"], default: "(1, 2)" },
]

// jsdom has no PointerEvent, so a fired one carries no clientX. A MouseEvent of
// the same type does, and React reads the coordinates straight off it.
function pointer(type: string, clientX: number) {
  return new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button: 0 })
}

// The host owns the values, so the panel only reads them back through props.
function Host({ onApply }: { onApply: (values: Params) => void }) {
  const [values, setValues] = useState<Params>({})
  return <ParamsPanel params={params} values={values} onChange={setValues} onApply={onApply} />
}

describe("ParamsPanel", () => {
  // vitest runs with globals off, so Testing Library never registers its own cleanup.
  afterEach(cleanup)

  it("separates finished and printed sizes until a rebuild removes the fins", () => {
    const { container, rerender } = render(<PartSize stats={{ size_mm: [59.4, 33.8, 58.4], finished_bbox: [59.4, 30, 58.4] }} />)
    expect(container.textContent).toBe("Finished 59.4 × 30 × 58.4 mmWith fins 59.4 × 33.8 × 58.4 mm")
    rerender(<PartSize stats={{ size_mm: [59.4, 30, 58.4] }} />)
    expect(container.textContent).toBe("59.4 × 30 × 58.4 mm")
  })

  it("names the attached files a mesh part was made from, and nothing for a solid", () => {
    const { rerender } = render(
      <PartSize stats={{ size_mm: [221.7, 124, 128.7], meshes: ["meshes/truck_insert.stl", "meshes/holster.stl"] }} />
    )
    expect(screen.getByTestId("mesh-sources").textContent).toBe("Made from truck_insert.stl and holster.stl")
    rerender(<PartSize stats={{ size_mm: [10, 10, 10] }} />)
    expect(screen.queryByTestId("mesh-sources")).toBeNull()
  })

  it("says how a split part's pieces join, and offers the choice where there is somebody to ask", async () => {
    const choose = vi.fn()
    const split = { size_mm: [420, 40, 10] as [number, number, number], pieces: 2, joint: "dovetail" as const }
    const { rerender } = render(<PartSize stats={split} onChooseJoint={choose} />)
    expect(screen.getByText("Prints in 2 pieces, joined with dovetails")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Choose how the pieces join" }))
    expect(choose).toHaveBeenCalledOnce()
    rerender(<PartSize stats={split} />)
    expect(screen.queryByRole("button", { name: "Choose how the pieces join" })).toBeNull()
  })

  it("keeps control ids unique across two panels on one page", () => {
    render(
      <>
        <ParamsPanel params={params} values={{}} onChange={vi.fn()} onApply={vi.fn()} />
        <ParamsPanel params={params} values={{}} onChange={vi.fn()} onApply={vi.fn()} />
      </>
    )
    const ids = Array.from(document.querySelectorAll("[id]")).map((el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
    // Each label still reaches its own control, not the first one in the document.
    const fields = screen.getAllByLabelText("width value")
    expect(fields).toHaveLength(2)
    const labels = screen.getAllByText("Width")
    expect(labels.map((l) => (l as HTMLLabelElement).htmlFor)).toEqual(fields.map((s) => s.id))
  })

  it("gives a dirty bool the same reset dot as a number, and announces the note", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ParamsPanel params={params} values={{ draft: true }} onChange={onChange} onApply={vi.fn()} note="Saved draft." />)
    expect(screen.getByText("Saved draft.")).toHaveAttribute("role", "status")
    await user.click(screen.getByRole("button", { name: "Reset draft to default" }))
    expect(onChange).toHaveBeenCalledWith({ draft: false })
  })

  it("leads with the main parameters and folds each group, opening one on a click", async () => {
    const grouped: Param[] = [
      { name: "text", kind: "str", default: "NURB", main: true },
      { name: "width", kind: "float", default: 40, group: "Size" },
      { name: "height", kind: "float", default: 20, group: "Size" },
      { name: "hole", kind: "float", default: 4 },
    ]
    render(<ParamsPanel params={grouped} values={{ height: 25 }} onChange={vi.fn()} onApply={vi.fn()} />)
    expect(screen.getByRole("textbox", { name: "Text" })).toBeInTheDocument()
    const size = screen.getByRole("button", { name: /Size/ })
    expect(size).toHaveAttribute("aria-expanded", "false")
    // A folded group that holds a change says so.
    expect(size.textContent).toContain("has changes")
    expect(screen.queryByLabelText("width value")).toBeNull()
    expect(screen.getByRole("button", { name: /More/ })).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(size)
    expect(size).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByLabelText("width value")).toBeInTheDocument()
    expect(screen.queryByLabelText("hole value")).toBeNull()
  })

  it("opens every group when nothing is main", () => {
    const grouped: Param[] = [
      { name: "width", kind: "float", default: 40, group: "Size" },
      { name: "hole", kind: "float", default: 4 },
    ]
    render(<ParamsPanel params={grouped} values={{}} onChange={vi.fn()} onApply={vi.fn()} />)
    expect(screen.getByLabelText("width value")).toBeInTheDocument()
    expect(screen.getByLabelText("hole value")).toBeInTheDocument()
  })

  it("gives every adjustable param a control and pins the rest", () => {
    render(<ParamsPanel params={params} values={{}} onChange={vi.fn()} onApply={vi.fn()} />)
    expect(screen.getByLabelText("width value")).toHaveValue("40")
    expect(screen.getByLabelText("bracket_count value")).toHaveValue("4")
    expect(screen.getByRole("switch", { name: "Draft" })).toHaveAttribute("aria-checked", "false")
    expect(screen.getByText("Set by the plan")).toBeInTheDocument()
    expect(screen.getByText("(1, 2)")).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "Finish" })).toHaveValue("matte")
    expect(screen.getByRole("radio", { name: "raised" })).toHaveAttribute("aria-checked", "true")
    // Long option names do not fit a segmented control, so they get a menu.
    expect(screen.getByRole("combobox", { name: "Font" })).toHaveValue("Atkinson Bold")
  })

  it("sends every keystroke of a text parameter, and Escape undoes the edit", async () => {
    const onApply = vi.fn()
    render(<Host onApply={onApply} />)
    const box = screen.getByRole("textbox", { name: "Finish" })
    await userEvent.clear(box)
    await userEvent.type(box, "PLA Silk")
    expect(box).toHaveValue("PLA Silk")
    await userEvent.click(screen.getByRole("radio", { name: "flush" }))
    await userEvent.click(screen.getByRole("button", { name: /Save as default/ }))
    expect(onApply).toHaveBeenCalledWith({ finish: "PLA Silk", style: "flush" })
    await userEvent.type(box, " 2{Escape}")
    expect(box).toHaveValue("PLA Silk")
  })

  it("shows the panel for a part whose only parameter is text", () => {
    render(<ParamsPanel params={[params[3]]} values={{}} onChange={vi.fn()} onApply={vi.fn()} />)
    expect(screen.getByRole("textbox", { name: "Finish" })).toBeInTheDocument()
    expect(screen.queryByText("Yours to drag")).toBeNull()
  })

  it("calls onApply with the edited values when Save as default is clicked", async () => {
    const onApply = vi.fn()
    render(<Host onApply={onApply} />)

    const field = screen.getByLabelText("width value")
    await userEvent.clear(field)
    await userEvent.type(field, "55")
    await userEvent.tab()

    await userEvent.click(screen.getByRole("switch", { name: "Draft" }))

    expect(screen.getByText("2 unsaved changes")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Save as default" }))
    expect(onApply).toHaveBeenCalledWith({ width: 55, draft: true })
  })

  it("commits a typed value when the field loses focus, and reverts it on Escape", () => {
    const onChange = vi.fn()
    render(<ParamsPanel params={params} values={{}} onChange={onChange} onApply={vi.fn()} />)
    const field = screen.getByLabelText("width value")

    // Clicking away is as much a commit as pressing Enter; the typed number is
    // what the user meant either way.
    fireEvent.change(field, { target: { value: "9" } })
    fireEvent.blur(field)
    expect(onChange).toHaveBeenCalledWith({ width: 9 })

    onChange.mockClear()
    fireEvent.change(field, { target: { value: "12" } })
    fireEvent.keyDown(field, { key: "Escape" })
    expect(onChange).not.toHaveBeenCalled()
    expect(field).toHaveValue("40")
  })

  it("hides the change strip until a value moves off its default", async () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <ParamsPanel params={params} values={{ width: 40 }} onChange={onChange} onApply={vi.fn()} />
    )
    expect(screen.queryByRole("button", { name: "Save as default" })).toBeNull()

    rerender(<ParamsPanel params={params} values={{ width: 52 }} onChange={onChange} onApply={vi.fn()} />)
    expect(screen.getByText("1 unsaved size")).toBeInTheDocument()
  })

  it("resets every value with the Reset button", async () => {
    const onChange = vi.fn()
    render(<ParamsPanel params={params} values={{ width: 52 }} onChange={onChange} onApply={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(onChange).toHaveBeenCalledWith({})
  })

  it("keeps showing the controls when a build failed at these values", () => {
    render(
      <ParamsPanel
        params={params}
        values={{ width: 52 }}
        onChange={vi.fn()}
        onApply={vi.fn()}
        error="BRep_API: command not done"
      />
    )
    expect(screen.getByText("Build failed at these values")).toBeInTheDocument()
    expect(screen.getByLabelText("width value")).toHaveValue("52")
  })

  it("scrubs the number field by one step every four pixels", () => {
    render(<Host onApply={vi.fn()} />)
    const field = screen.getByLabelText("width value")

    fireEvent(field, pointer("pointerdown", 100))
    fireEvent(field, pointer("pointermove", 120))
    expect(field).toHaveValue("45")
    fireEvent(field, pointer("pointerup", 120))
  })

  it("keeps the step it started the scrub with across a decimal boundary", () => {
    // Default 9.5 puts the slider on a grid of 0.1; a typed 9.25 refines it to 0.01.
    // Crossing back to one decimal mid-drag must not put the coarse grid back.
    const fine: Param[] = [{ name: "wall", kind: "float", default: 9.5 }]
    function FineHost() {
      const [values, setValues] = useState<Params>({ wall: 9.25 })
      return <ParamsPanel params={fine} values={values} onChange={setValues} onApply={vi.fn()} />
    }
    render(<FineHost />)
    const field = screen.getByLabelText("wall value")
    expect(field).toHaveValue("9.25")

    fireEvent(field, pointer("pointerdown", 100))
    fireEvent(field, pointer("pointermove", 120))
    expect(field).toHaveValue("9.3")
    fireEvent(field, pointer("pointermove", 124))
    expect(field).toHaveValue("9.31")
    fireEvent(field, pointer("pointermove", 128))
    expect(field).toHaveValue("9.32")
    fireEvent(field, pointer("pointerup", 128))
  })

  it("commits nothing when the field leaves with the number it already had", () => {
    // Issue #304: a click in and out rebuilt the part, and with a printer set, sliced it.
    const onChange = vi.fn()
    render(<ParamsPanel params={params} values={{}} onChange={onChange} onApply={vi.fn()} />)
    const field = screen.getByLabelText("width value")

    fireEvent.focus(field)
    fireEvent.blur(field)
    fireEvent.change(field, { target: { value: "40.0" } })
    fireEvent.keyDown(field, { key: "Enter" })
    expect(onChange).not.toHaveBeenCalled()
    expect(field).toHaveValue("40")
  })

  it("does not scrub on a plain click or a caret nudge", () => {
    render(<Host onApply={vi.fn()} />)
    const field = screen.getByLabelText("width value")

    fireEvent(field, pointer("pointerdown", 100))
    fireEvent(field, pointer("pointermove", 102))
    fireEvent(field, pointer("pointerup", 102))
    expect(field).toHaveValue("40")

    // And typing still commits exactly as it did before the drag existed.
    fireEvent.change(field, { target: { value: "9" } })
    fireEvent.blur(field)
    expect(field).toHaveValue("9")
  })

  it("puts back the number the drag started from when Escape lands mid-scrub", () => {
    render(<Host onApply={vi.fn()} />)
    const field = screen.getByLabelText("width value")

    fireEvent(field, pointer("pointerdown", 100))
    fireEvent(field, pointer("pointermove", 140))
    expect(field).toHaveValue("50")
    fireEvent.keyDown(field, { key: "Escape" })
    expect(field).toHaveValue("40")

    // The drag is over: more travel moves nothing.
    fireEvent(field, pointer("pointermove", 200))
    expect(field).toHaveValue("40")
  })

  it("steps the field with up and down, ten at a time with shift", () => {
    render(<Host onApply={vi.fn()} />)
    const field = screen.getByLabelText("width value")

    fireEvent.keyDown(field, { key: "ArrowUp" })
    expect(field).toHaveValue("41")
    fireEvent.keyDown(field, { key: "ArrowUp", shiftKey: true })
    expect(field).toHaveValue("51")
    fireEvent.keyDown(field, { key: "ArrowDown" })
    expect(field).toHaveValue("50")
  })

  it("carries the result on the Apply button itself", async () => {
    render(<Host onApply={vi.fn()} />)
    fireEvent.change(screen.getByLabelText("width value"), { target: { value: "55" } })
    fireEvent.blur(screen.getByLabelText("width value"))

    fireEvent.click(screen.getByRole("button", { name: "Save as default" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Saved" })).toBeInTheDocument())
  })

  it("renders nothing when no param is adjustable", () => {
    const { container } = render(
      <ParamsPanel params={[params[6]]} values={{}} onChange={vi.fn()} onApply={vi.fn()} />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it("shows a color as filament swatches plus a picker, and asks for colors", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onSuggest = vi.fn()
    const colored: Param[] = [{ name: "screen_color", kind: "color", default: "#1a1a1a" }]
    render(
      <ParamsPanel params={colored} values={{}} onChange={onChange} onApply={vi.fn()} onSuggestColors={onSuggest} />
    )
    expect(screen.getByRole("radio", { name: "Black" })).toHaveAttribute("aria-checked", "true")
    await user.click(screen.getByRole("radio", { name: "Blue" }))
    expect(onChange).toHaveBeenCalledWith({ screen_color: "#2a5bb8" })
    fireEvent.change(screen.getByLabelText("Screen color, any other color"), { target: { value: "#123456" } })
    expect(onChange).toHaveBeenCalledWith({ screen_color: "#123456" })
    await user.click(screen.getByRole("button", { name: "Suggest other colors" }))
    expect(onSuggest).toHaveBeenCalledWith(true)
  })

  it("shows artwork as tiles, swaps it, and adds a file in place", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onAdd = vi.fn().mockResolvedValueOnce("mark").mockRejectedValueOnce(new Error("this picture has no drawing in it"))
    const kept = [
      { name: "ring", picture: "/ring.png" },
      { name: "mark", picture: "/mark.png" },
    ]
    const logo: Param[] = [{ name: "logo", kind: "artwork", default: "ring" }]
    render(<ParamsPanel params={logo} values={{}} onChange={onChange} onApply={vi.fn()} artwork={{ kept, onAdd }} />)
    expect(screen.getByRole("radio", { name: "Ring" })).toHaveAttribute("aria-checked", "true")
    await user.click(screen.getByRole("radio", { name: "Mark" }))
    expect(onChange).toHaveBeenCalledWith({ logo: "mark" })
    const input = screen.getByLabelText("Logo, add a logo or drawing")
    await user.upload(input, new File(["<svg/>"], "mark.svg", { type: "image/svg+xml" }))
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1))
    expect(onChange).toHaveBeenLastCalledWith({ logo: "mark" })
    await user.upload(input, new File(["x"], "photo.png", { type: "image/png" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("photo.png was not added: this picture has no drawing in it")
  })

  it("offers colors on a one-color part only where there is a chat to ask", () => {
    const { rerender } = render(<ParamsPanel params={params} values={{}} onChange={vi.fn()} onApply={vi.fn()} />)
    expect(screen.queryByText("Colors")).toBeNull()
    rerender(<ParamsPanel params={params} values={{}} onChange={vi.fn()} onApply={vi.fn()} onSuggestColors={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Suggest colors" })).toBeInTheDocument()
    // A part with no parameters at all still gets the way to color it.
    rerender(<ParamsPanel params={[]} values={{}} onChange={vi.fn()} onApply={vi.fn()} onSuggestColors={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Suggest colors" })).toBeInTheDocument()
  })
})

describe("the shared settings slider", () => {
  afterEach(cleanup)

  it("marks the default and every measurement that lands on the slider", () => {
    render(
      <NumberRow
        id="wall"
        param={{ name: "wall", kind: "float", default: 2.0 }}
        value={2}
        dirty={false}
        onValue={vi.fn()}
        measurements={[{ value_mm: 1.6 }, { value_mm: 900 }]}
      />
    )
    // Parked on the default, the row says nothing: the mark under the track shows it.
    expect(screen.queryByText("default")).toBeNull()
    expect(screen.getAllByTitle("default")).toHaveLength(1)
    expect(screen.getAllByTitle("measured")).toHaveLength(1)
    expect(screen.getAllByTitle("3 lines")).toHaveLength(1)
  })

  it("gives an int slider no stops at all", () => {
    render(<NumberRow id="n" param={params[1]} value={4} dirty={false} onValue={vi.fn()} />)
    expect(screen.queryByTitle("default")).toBeNull()
    expect(screen.getByRole("slider", { name: "Bracket count" })).toHaveAttribute("step", "1")
  })

  it("says how far the slider goes when a push lands on the end of the track", () => {
    const { rerender } = render(
      <NumberRow id="w" param={params[0]} value={80} dirty={false} onValue={vi.fn()} />
    )
    fireEvent.keyDown(screen.getByRole("slider", { name: "Width" }), { key: "ArrowRight" })
    expect(screen.getByText("80 mm · widest this will go")).toBeInTheDocument()

    rerender(<NumberRow id="w" param={params[0]} value={20} dirty={false} onValue={vi.fn()} />)
    fireEvent.keyDown(screen.getByRole("slider", { name: "Width" }), { key: "ArrowLeft" })
    expect(screen.getByText("20 mm · thinnest this will go")).toBeInTheDocument()
  })

  it("says the same thing when a drag keeps pushing past the end of the track", () => {
    render(<NumberRow id="w" param={params[0]} value={80} dirty={false} onValue={vi.fn()} />)
    const slider = screen.getByRole("slider", { name: "Width" })
    // jsdom lays nothing out, so the track has to be told where it is.
    slider.getBoundingClientRect = () =>
      ({ x: 0, y: 0, left: 0, right: 200, top: 0, bottom: 20, width: 200, height: 20, toJSON: () => ({}) }) as DOMRect

    fireEvent(slider, pointer("pointerdown", 195))
    fireEvent(slider, pointer("pointermove", 260))
    expect(screen.getByText("80 mm · widest this will go")).toBeInTheDocument()

    // Still one line: an excursion speaks once, not once per pixel.
    fireEvent(slider, pointer("pointermove", 300))
    expect(screen.getAllByText("80 mm · widest this will go")).toHaveLength(1)
  })

  it("stays quiet while the pointer is still over the track", () => {
    render(<NumberRow id="w" param={params[0]} value={80} dirty={false} onValue={vi.fn()} />)
    const slider = screen.getByRole("slider", { name: "Width" })
    slider.getBoundingClientRect = () =>
      ({ x: 0, y: 0, left: 0, right: 200, top: 0, bottom: 20, width: 200, height: 20, toJSON: () => ({}) }) as DOMRect

    fireEvent(slider, pointer("pointerdown", 100))
    fireEvent(slider, pointer("pointermove", 203))
    expect(screen.queryByText(/widest this will go/)).toBeNull()
  })

  it("says nothing while there is still track left", () => {
    render(<NumberRow id="w" param={params[0]} value={50} dirty={false} onValue={vi.fn()} />)
    fireEvent.keyDown(screen.getByRole("slider", { name: "Width" }), { key: "ArrowRight" })
    expect(screen.queryByText(/widest this will go/)).toBeNull()
  })
})

describe("choices and sizes", () => {
  afterEach(cleanup)
  const bin: Param[] = [
    { name: "grid_x", kind: "int", default: 2 },
    { name: "grid_y", kind: "int", default: 1 },
    { name: "bracket_count", kind: "int", default: 3 },
    { name: "lip", kind: "bool", default: true },
    { name: "clip_pitch", kind: "float", default: 14, main: true },
    { name: "wall", kind: "int", default: 2 },
    { name: "bin_depth", kind: "float", default: 65 },
    { name: "open_angle", kind: "float", default: 110 },
  ]
  const show = (props = {}) => {
    const onChange = vi.fn()
    const onOpen = vi.fn()
    const view = render(<ParamsPanel params={bin} values={{}} onChange={onChange} onApply={vi.fn()} open={false} onOpen={onOpen} {...props} />)
    return { onChange, onOpen, ...view }
  }

  it("shows the choices, and keeps the sizes behind one row", async () => {
    const { onOpen, rerender } = show()
    expect(screen.getByRole("group", { name: "Grid" })).toBeVisible()
    expect(screen.getByText("Brackets")).toBeVisible()
    expect(screen.getByRole("switch", { name: "Lip" })).toBeVisible()
    // Marked main by the part, so a size leads too.
    expect(screen.getByLabelText("clip_pitch value")).toBeVisible()
    // A wall written as a whole number is still a size.
    expect(screen.getByLabelText("wall value")).not.toBeVisible()
    expect(screen.queryByRole("slider")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "3 sizes" }))
    expect(onOpen).toHaveBeenCalledWith(true)
    rerender(<ParamsPanel params={bin} values={{}} onChange={vi.fn()} onApply={vi.fn()} open onOpen={onOpen} />)
    expect(screen.getByLabelText("bin_depth value").parentElement).toHaveTextContent("mm")
    expect(screen.getByLabelText("open_angle value").parentElement).toHaveTextContent("°")
  })

  it("steps each side of a grid, and never below one", async () => {
    const { onChange } = show()
    await userEvent.click(screen.getByRole("button", { name: "More grid x" }))
    expect(onChange).toHaveBeenCalledWith({ grid_x: 3 })
    expect(screen.getByRole("button", { name: "Fewer grid y" })).toBeDisabled()
    await userEvent.click(screen.getByRole("button", { name: "Fewer brackets" }))
    expect(onChange).toHaveBeenLastCalledWith({ bracket_count: 2 })
  })

  it("puts a changed grid back in one press, and says what is unsaved with the sizes closed", async () => {
    const { onChange } = show({ values: { grid_y: 2, wall: 3 } })
    expect(screen.getByText("2 unsaved changes")).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Reset grid to default" }))
    expect(onChange).toHaveBeenCalledWith({ grid_x: 2, grid_y: 1, wall: 3 })
  })

  it("keeps a grouped count a count, and stops at the limits a part declares", () => {
    const onChange = vi.fn()
    const rack: Param[] = [
      { name: "shelf_count", kind: "int", default: 4, group: "Shelves" },
      { name: "open_angle", kind: "float", default: 90, min: 0, max: 110 },
      { name: "bore", kind: "int", default: 8 },
    ]
    render(<ParamsPanel params={rack} values={{}} onChange={onChange} onApply={vi.fn()} open onOpen={vi.fn()} />)
    expect(screen.getByRole("button", { name: "3 settings" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Fewer shelf count" })).toBeInTheDocument()
    expect(screen.getByLabelText("bore value").parentElement).toHaveTextContent("mm")
    const angle = screen.getByLabelText("open_angle value")
    fireEvent.change(angle, { target: { value: "200" } })
    fireEvent.blur(angle)
    expect(onChange).toHaveBeenLastCalledWith({ open_angle: 110 })
  })

  it("can always be closed again, with nothing behind the row", async () => {
    const { onOpen } = show({ params: [], open: true, details: <></> })
    expect(screen.getByText("Nothing else to change on this part.")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "More" }))
    expect(onOpen).toHaveBeenCalledWith(false)
  })

  it("names the row by what is behind it", () => {
    const { rerender } = render(<ParamsPanel params={bin.slice(0, 2)} values={{}} onChange={vi.fn()} onApply={vi.fn()} open={false} onOpen={vi.fn()} details={<p>Sharp edges</p>} />)
    expect(screen.getByRole("button", { name: "More" })).toBeInTheDocument()
    rerender(<ParamsPanel params={[{ name: "width", kind: "float", default: 4 }, { name: "font", kind: "str", default: "a", group: "Text" }]} values={{}} onChange={vi.fn()} onApply={vi.fn()} open={false} onOpen={vi.fn()} />)
    expect(screen.getByRole("button", { name: "2 settings" })).toBeInTheDocument()
  })
})

describe("meshNames", () => {
  it("reads as a list in words", () => {
    expect(meshNames(["meshes/a.stl"])).toBe("a.stl")
    expect(meshNames(["meshes/a.stl", "meshes/b.3mf", "meshes/c.obj"])).toBe("a.stl, b.3mf and c.obj")
  })
})

describe("the font picker", () => {
  afterEach(cleanup)

  it("draws a font choice in each font with the part's own words, and keeps a plain list for anything else", async () => {
    const fonts: FontChoice[] = [
      { name: "Standard", kind: "sans", url: "/fonts/a.ttf" },
      { name: "Heavy", kind: "block", url: "/fonts/b.ttf" },
      { name: "Stencil", kind: "stencil", url: "/fonts/c.ttf" },
    ]
    const tag: Param[] = [
      { name: "text", kind: "str", default: "Biscuit" },
      { name: "font", kind: "choice", default: "Standard", options: ["Standard", "Heavy", "Stencil"], font: true },
      { name: "shape", kind: "choice", default: "round", options: ["round", "square", "oval", "hex"] },
      // Font names are ordinary words too, so a choice not named for a font keeps its own control.
      { name: "duty", kind: "choice", default: "Standard", options: ["Standard", "Heavy"] },
    ]
    const onChange = vi.fn()
    render(<ParamsPanel params={tag} values={{ font: "Heavy" }} onChange={onChange} onApply={vi.fn()} fonts={fonts} />)
    const trigger = screen.getByRole("button", { name: "Font" })
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox")
    expect(trigger).toHaveTextContent("BiscuitHeavy")
    // The other choice is not made of fonts, so it stays a plain select.
    expect(screen.getByRole("combobox")).toHaveValue("round")
    expect(screen.getByRole("radio", { name: "Heavy" })).toBeInTheDocument()
    await userEvent.click(trigger)
    const options = within(screen.getByRole("listbox")).getAllByRole("option")
    expect(options.map((o) => o.textContent)).toEqual(["BiscuitStandard", "BiscuitHeavy", "BiscuitStencil"])
    expect(options[1]).toHaveAttribute("aria-selected", "true")
    expect(options[2].querySelector("span span")).toHaveStyle({ fontFamily: '"nurb Stencil"' })
    // Three fonts need no kinds to narrow by.
    expect(screen.queryByRole("group", { name: "Kind of lettering" })).toBeNull()
    await userEvent.click(options[2])
    expect(onChange).toHaveBeenCalledWith({ font: "Stencil" })
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  it("narrows a long font list by kind, and draws a font's name when the part has no words", async () => {
    const fonts: FontChoice[] = Array.from({ length: 10 }, (_, i) => ({
      name: `Face ${i}`,
      kind: i < 4 ? "script" : "sans",
      url: `/fonts/${i}.ttf`,
    }))
    const names = fonts.map((f) => f.name)
    const only: Param[] = [{ name: "font", kind: "choice", default: names[0], options: names, font: true }]
    render(<ParamsPanel params={only} values={{}} onChange={vi.fn()} onApply={vi.fn()} fonts={fonts} />)
    await userEvent.click(screen.getByRole("button", { name: "Font" }))
    expect(screen.getAllByRole("option")).toHaveLength(10)
    await userEvent.click(screen.getByRole("button", { name: "Script" }))
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Face 0Face 0", "Face 1Face 1", "Face 2Face 2", "Face 3Face 3"])
  })

  it("offers the fonts installed on this computer after the shipped ones, finds one by name, and refuses one that cannot print", async () => {
    const shipped: FontChoice[] = Array.from({ length: 8 }, (_, i) => ({ name: `Face ${i}`, kind: "sans", url: `/fonts/${i}.ttf` }))
    const fonts: FontChoice[] = [
      ...shipped,
      { name: "Futura", kind: "installed", weight: 700 },
      { name: "Broken Sans", kind: "installed", weight: 700, error: "its letters don't make a solid that can print" },
    ]
    const names = shipped.map((f) => f.name)
    const onChange = vi.fn()
    const only: Param[] = [{ name: "font", kind: "choice", default: names[0], options: names, font: true }]
    render(<ParamsPanel params={only} values={{}} onChange={onChange} onApply={vi.fn()} fonts={fonts} />)
    await userEvent.click(screen.getByRole("button", { name: "Font" }))
    expect(screen.getAllByRole("option")).toHaveLength(10)
    expect(screen.getByText("Installed on this computer")).toBeInTheDocument()
    const futura = screen.getAllByRole("option").find((o) => o.textContent === "FuturaFutura")!
    expect(futura.querySelector("span span")).toHaveStyle({ fontFamily: '"Futura"', fontWeight: "700" })

    await userEvent.type(screen.getByRole("searchbox", { name: "Find a font" }), "sans")
    const broken = screen.getByRole("option")
    expect(broken).toHaveAttribute("aria-disabled", "true")
    expect(broken).toHaveTextContent("Broken Sans · can't be used: its letters don't make a solid that can print")
    await userEvent.click(broken)
    expect(onChange).not.toHaveBeenCalled()

    await userEvent.clear(screen.getByRole("searchbox", { name: "Find a font" }))
    await userEvent.type(screen.getByRole("searchbox", { name: "Find a font" }), "fut")
    await userEvent.click(screen.getByRole("option"))
    expect(onChange).toHaveBeenCalledWith({ font: "Futura" })
  })

  it("says when the part's font is not installed on this computer", () => {
    const fonts: FontChoice[] = [{ name: "Standard", kind: "sans", url: "/fonts/a.ttf" }]
    const only: Param[] = [{ name: "font", kind: "choice", default: "Futura", options: ["Standard"], font: true }]
    render(<ParamsPanel params={only} values={{}} onChange={vi.fn()} onApply={vi.fn()} fonts={fonts} />)
    expect(screen.getByRole("button", { name: "Font" })).toHaveTextContent("Not installed: Futura")
  })
})
