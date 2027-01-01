import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ComponentProps } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Part, PrintBed, PrintPiece } from "./api"
import PrintView, { howToPrint, supportNote } from "./PrintView"

const viewer = vi.hoisted(() => ({ props: {} as import("@nurb/ui").ViewerIslandProps }))
vi.mock("@nurb/ui", async (original) => ({
  ...(await original<object>()),
  ViewerIsland: (props: import("@nurb/ui").ViewerIslandProps) => {
    viewer.props = props
    return <div data-testid="viewer" data-glb={props.glbUrl} />
  },
}))

const piece = (over: Partial<PrintPiece> = {}): PrintPiece => ({
  id: "p-lid", name: "lid", label: "Lid", up: [0, 0, 1], fixed: null, size: [40, 30, 3], supports: null, too_big: false, grams: 6.4, ...over,
})
const laid = (over: Partial<PrintBed> = {}): PrintBed => ({
  bed: [256, 256], arranger: "BambuStudio", pieces: [piece()], beside: [], colors: 1, price: null,
  plates: [{ pieces: [0], colors: [null], glb_url: "/whole.glb" }], ...over,
})

let bed: PrintBed
let sides: unknown[]
let exported: unknown[]
let asked: { by_color: boolean }[]
let chosen: unknown[]
let offer: () => Promise<Response>
beforeEach(() => {
  chosen = []
  offer = async () => new Response(JSON.stringify({ offer: null }))
  bed = laid()
  sides = []
  exported = []
  asked = []
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) : null
    const reply = (value: unknown) => new Response(JSON.stringify(value))
    if (url.endsWith("/print/finer")) return offer()
    if (url.endsWith("/finer/choice")) {
      chosen.push(body)
      return reply({})
    }
    if (url.endsWith("/print/slice")) return reply({ kind: "slice", seconds: 2700, grams: 26, slicer: "BambuStudio" })
    if (url.endsWith("/print/export")) {
      exported.push(body)
      return new Response("3mf", { headers: { "Content-Disposition": `attachment; filename="box_plate_${body.plate + 1}.3mf"` } })
    }
    if (url.endsWith("/print")) {
      asked.push(body)
      return reply(!body.by_color ? bed : { ...bed, plates: [{ pieces: [0], colors: ["#e8704a"], glb_url: "/a.glb" }, { pieces: [1], colors: ["#1a1a1a"], glb_url: "/b.glb" }] })
    }
    if (url.endsWith("/side")) {
      sides.push([url, body])
      return reply({ side: null })
    }
    return new Response("{}", { status: 404 })
  })
})
afterEach(() => vi.unstubAllGlobals())

const save = vi.fn(async () => {})
const openIn = vi.fn(async () => {})
const onExport = vi.fn(async () => {})
const part = { id: "p-lid", name: "lid", title: null, params: [], overrides: {}, revision: 1, build: { id: "r1", status: "ok", glb_url: "/lid.glb" } } as unknown as Part
const show = (over: Partial<ComponentProps<typeof PrintView>> = {}) =>
  render(
    <PrintView part={part} named={(name) => name[0].toUpperCase() + name.slice(1)} values={{}} building={false} printer={{ key: "p1s", name: "Bambu Lab P1S" }}
      slice={null} sliceStatus={null} hardware={[]} savedHardware={null} save={save}
      slicer={null} onExport={onExport} onDesign={() => {}} {...over} />
  )
const bambu = { slicer: { name: "Bambu Studio", app: "BambuStudio" }, onOpenInSlicer: openIn }

describe("Print", () => {
  it("shows where the purge tower will stand, and nothing on a plate in one color", async () => {
    const plate = { pieces: [0], colors: ["#111111", "#eeeeee"], glb_url: "/whole.glb" }
    bed = laid({ plates: [{ ...plate, tower: [-137, 118, -100, 155, 8] }, { ...plate, glb_url: "/last.glb", colors: ["#111111"], tower: null }] })
    show()
    expect(await screen.findByText("Purge tower, for changing colors")).toBeVisible()
    expect(viewer.props.tower).toEqual([-137, 118, -100, 155, 8])
    await userEvent.click(screen.getByRole("tab", { name: "Plate 2" }))
    expect(screen.queryByText(/Purge tower/)).toBeNull()
    expect(viewer.props.tower).toBeNull()
  })

  it("says when a plate has no room for the purge tower", async () => {
    bed = laid({ plates: [{ pieces: [0], colors: ["#111111", "#eeeeee"], glb_url: "/whole.glb", tower: null, crowded: true }] })
    show()
    expect(await screen.findByText("No room for a purge tower on this plate")).toBeVisible()
  })

  it("lists the pieces and says what the engine is on while the plates are made", async () => {
    let answer: (r: Response) => void = () => {}
    const rest = fetch
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => (url.endsWith("/print") ? new Promise<Response>((r) => (answer = r)) : rest(url, init)))
    show({
      part: { ...part, uses: ["tray", "foot"] },
      expected: [{ part: "tray" }, { part: "foot" }, { part: "foot" }],
      progress: { doing: "building", name: "foot", done: 2, total: 7 },
      named: (n) => (n === "foot" ? "Rubber foot" : n),
    })
    expect(screen.getByText("Building Rubber foot")).toBeInTheDocument()
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "7")
    expect(screen.getByRole("complementary", { name: "Print" })).toHaveTextContent("tray×1Rubber foot×2")
    answer(new Response(JSON.stringify(laid())))
    expect(await screen.findByTestId("viewer")).toHaveAttribute("data-glb", "/whole.glb")
  })

  it("says why the plates did not come, and tries again", async () => {
    const rest = fetch
    let times = 0
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) =>
      url.endsWith("/print") && !times++ ? new Response(JSON.stringify({ error: "The part could not be laid out." }), { status: 409 }) : rest(url, init))
    show()
    expect(await screen.findByText("The part could not be laid out.")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(await screen.findByTestId("viewer")).toBeInTheDocument()
  })

  it("calls a weight rough until a slicer has said it, and then says which slicer", async () => {
    const { rerender } = show({ sliceStatus: { state: "queued" } })
    expect(await screen.findByText("about 6 g")).toBeInTheDocument()
    expect(screen.getByText("Rough weight, worked out from the shape")).toBeInTheDocument()
    expect(screen.getByText("Slicing…")).toBeInTheDocument()
    rerender(
      <PrintView part={part} named={(n) => n} values={{}} building={false} printer={{ key: "p1s", name: "P1S" }} slice={null}
        sliceStatus={{ state: "succeeded", grams: 7, seconds: 1800, slicer: "BambuStudio" }} hardware={[]} savedHardware={null}
        save={save} slicer={null} onExport={onExport} onDesign={() => {}} />
    )
    expect(screen.getByText("7 g")).toBeInTheDocument()
    expect(screen.getByText("30 min")).toBeInTheDocument()
    expect(screen.getByText(/^From Bambu/)).toBeInTheDocument()
    expect(screen.queryByText(/Rough/)).toBeNull()
  })

  it("names a piece that is shown and not on the plate", async () => {
    const message = "Block won't print, because the assembly changed it too much. Ask to make it a part of its own"
    show({ part: { ...part, build: { ...part.build!, findings: [{ rule: "not_printed", label: "won't print", severity: "warn", message, where: null }] } } as typeof part })
    expect(await screen.findByText(`${message}.`)).toBeInTheDocument()
  })

  it("says when letters are too small for the nozzle the file is for", async () => {
    const message = "tag: the Standard letters are too small to print cleanly. Make them at least 7.2mm"
    show({ part: { ...part, build: { ...part.build!, findings: [{ rule: "text", label: "lettering", severity: "warn", message, where: null }] } } as typeof part })
    expect(await screen.findByText(`${message}.`)).toBeInTheDocument()
  })

  it("opens the slicer first when there is one, and still downloads without", async () => {
    const { unmount } = show(bambu)
    await screen.findByText("about 6 g")
    await userEvent.click(screen.getByRole("button", { name: "Open in Bambu Studio" }))
    expect(onExport).toHaveBeenLastCalledWith(null)
    expect(await screen.findByRole("region", { name: "How to print" })).toHaveTextContent("Now in Bambu Studio")
    expect(screen.getByText("Press Slice plate.")).toBeInTheDocument()
    unmount()
    show()
    await userEvent.click(screen.getByRole("button", { name: "Download 3MF" }))
    expect(onExport).toHaveBeenLastCalledWith("3mf")
    expect(await screen.findByText("How to print it")).toBeInTheDocument()
  })

  it("lays the clicked side down, and says why a spot or a part will not go", async () => {
    show()
    await screen.findByText("No supports needed")
    expect(viewer.props.onSide).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Change side" }))
    viewer.props.onSide!(null)
    expect(await screen.findByText(/can’t stand on that spot/)).toBeInTheDocument()
    bed = laid({ pieces: [piece({ up: [0, -1, 0], supports: "on" })] })
    viewer.props.onSide!({ normal: [0, 1, 0], piece: 0 })
    await waitFor(() => expect(sides).toEqual([["/api/parts/p-lid/side", { normal: [0, 1, 0], up: [0, 0, 1] }]]))
    expect(await screen.findByText("Needs supports. The print file turns them on.")).toBeInTheDocument()
    await userEvent.click(await screen.findByRole("button", { name: "As designed" }))
    await waitFor(() => expect(sides).toHaveLength(2))
    expect(sides[1]).toEqual(["/api/parts/p-lid/side", { normal: null }])
    await userEvent.keyboard("{Escape}")
    expect(screen.queryByRole("group", { name: "Change side" })).toBeNull()
  })

  it("says why a part can only print one way", async () => {
    bed = laid({ pieces: [piece({ fixed: "It prints as one spiral wall, which only works this way up." })] })
    show()
    await userEvent.click(await screen.findByRole("button", { name: "Change side" }))
    expect(screen.getByText(/one spiral wall/)).toBeInTheDocument()
    viewer.props.onSide!({ normal: [0, 1, 0], piece: 0 })
    expect(sides).toEqual([])
  })

  it("gives each color a plate and a file of its own", async () => {
    bed = laid({ pieces: [piece({ id: "p-body", name: "body" }), piece()], colors: 2 })
    show(bambu)
    await userEvent.click(await screen.findByRole("checkbox", { name: "One color per plate" }))
    await userEvent.click(await screen.findByRole("tab", { name: "Plate 2" }))
    expect(screen.getByTestId("viewer").dataset.glb).toContain("/b.glb")
    expect(await screen.findByText("45 min")).toBeInTheDocument()
    expect(screen.getByText(/all plates together/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Open this plate in Bambu Studio" }))
    await waitFor(() => expect(openIn).toHaveBeenCalledWith("box_plate_2.3mf", expect.anything(), "BambuStudio"))
    await userEvent.click(screen.getByRole("button", { name: "Download 2 files" }))
    await waitFor(() => expect(exported.map((e) => (e as { plate: number }).plate)).toEqual([1, 0, 1]))
  })

  it("says what to click in an assembly too, and asks for no color's price before its plates are here", async () => {
    bed = laid({ pieces: [piece({ id: "p-body", name: "body" }), piece()], colors: 2 })
    show()
    await userEvent.click(await screen.findByRole("button", { name: "Change side" }))
    expect(screen.getByText("Click the flat side that goes on the bed")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus()
    await userEvent.click(screen.getByRole("checkbox", { name: "One color per plate" }))
    await screen.findByRole("tab", { name: "Plate 2" })
    expect(asked.map((a) => a.by_color)).toEqual([false, true])
  })

  it("lists what else it takes, and leaves the steps to Assemble", async () => {
    bed = laid({ beside: [{ name: "AA battery", count: 8 }, { name: "Glue", count: 0 }] })
    show({ hardware: [{ kind: "screw", size: "M3", length: 8, name: "M3 × 8 mm screw", count: 4 }] })
    expect((await screen.findByText("AA battery")).parentElement).toHaveTextContent("AA battery×8")
    expect(screen.getByText("Glue").parentElement).toHaveTextContent(/^Glue$/)
    expect(screen.getByText("M3 × 8 mm screw")).toBeInTheDocument()
    expect(screen.queryByText(/together|steps/i)).toBeNull()
  })

  it("lists two that measure the same by the names the steps have, and pieces that never join by size", async () => {
    bed = laid({ pieces: [piece({ label: "Shelf A" }), piece({ label: "Shelf B" }), piece({ label: "Shelf B" })] })
    const { unmount } = show({ part: { ...part, name: "rack" } })
    await screen.findByText("Shelf A")
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Shelf A×1", "Shelf B×2"])
    unmount()
    bed = laid({ pieces: [piece({ label: null }), piece({ label: null }), piece({ label: null, size: [20, 20, 3] })] })
    show()
    await screen.findByText("Piece 1")
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Piece 1×2", "Piece 2×1"])
  })
})

describe("the words", () => {
  const named = (name: string) => name[0].toUpperCase() + name.slice(1)
  it("prints an assembly as assembled when asked, and says what would fuse", async () => {
    const rest = fetch
    const sent: unknown[] = []
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (!url.endsWith("/in-place")) return rest(url, init)
      sent.push(JSON.parse(String(init?.body)))
      bed = laid({ in_place: true, pieces: [piece({ name: "arm", label: "Arm", supports: "off" })] })
      return new Response(JSON.stringify({ in_place: true }))
    })
    bed = laid({ in_place: false, pieces: [piece(), piece({ name: "pin", label: "Pin" })] })
    const said = "Lid and Pin touch, so they would print stuck together. They need 0.3 mm between them"
    show({ part: { ...part, build: { ...part.build!, findings: [{ rule: "in_place", severity: "warn", message: said }] } } as unknown as Part })
    const box = await screen.findByRole("checkbox", { name: "Print as assembled" })
    expect(box).not.toBeChecked()
    expect(screen.queryByText(/stuck together/)).toBeNull()
    await userEvent.click(box)
    expect(sent).toEqual([{ in_place: true }])
    expect(await screen.findByText(`${said}.`)).toBeInTheDocument()
    expect(box).toBeChecked()
    expect(screen.getByText("Print this")).toBeInTheDocument()
    // Nobody is told to put supports between moving pieces.
    expect(screen.getByRole("status", { name: "Supports" })).toHaveTextContent("An underside may droop.")
  })

  it("puts the choice back when it was refused", async () => {
    const rest = fetch
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) =>
      url.endsWith("/in-place") ? new Response(JSON.stringify({ error: "The variant wide says how it prints." }), { status: 400 }) : rest(url, init))
    bed = laid({ in_place: true })
    show()
    const box = await screen.findByRole("checkbox", { name: "Print as assembled" })
    await userEvent.click(box)
    expect(await screen.findByText("The variant wide says how it prints.")).toBeInTheDocument()
    expect(box).toBeChecked()
  })

  it("offers no choice where there is none", async () => {
    show()
    await screen.findByText("No supports needed")
    expect(screen.queryByRole("checkbox", { name: "Print as assembled" })).toBeNull()
  })

  it("says who turns supports on", () => {
    const [clean, on, off] = [piece(), piece({ name: "arm", label: "Arm", supports: "on" as const }), piece({ name: "arm", label: "Arm", supports: "off" as const })]
    expect(supportNote([clean], true, named).text).toBe("No supports needed")
    expect(supportNote([on], true, named).text).toBe("Needs supports. The print file turns them on.")
    // A file with no settings in it turns nothing on.
    expect(supportNote([on], false, named).text).toBe("Needs supports. Turn them on in your slicer.")
    expect(supportNote([clean, off], true, named).text).toBe("Arm needs supports. Turn them on in your slicer.")
  })
  it("uses each slicer's own button names", () => {
    expect(howToPrint("PrusaSlicer", true, false).steps).toContain("Press Slice now.")
    expect(howToPrint("OrcaSlicer", false, true).steps).toEqual(["Open the file in OrcaSlicer.", "Check that the filament matches what’s in your printer.", "Turn on supports.", "Press Slice plate.", "Press Print plate."])
    expect(howToPrint(null, false, false).title).toBe("How to print it")
  })
})

describe("A finer nozzle for small letters", () => {
  const three = [piece({ name: "body", label: "Body" }), piece({ name: "tag", label: "Tag" }), piece({ name: "tag", label: "Tag" })]
  const finer = { nozzle: "0.2", now: "0.4", on: false, offered: true, pieces: [1, 2] }
  const said = { offer: { longer: "about 1½ hours", pictures: ["data:image/png;base64,a", "data:image/png;base64,b"] } }
  const priced = { sliceStatus: { state: "succeeded" as const, grams: 26, seconds: 2700, slicer: "BambuStudio" } }
  const small = { part: { ...part, name: "bed", uses: ["body", "tag"], build: { ...part.build!, findings: [{ rule: "text", label: "lettering", severity: "warn", message: "tag: letters are too small", where: null }] } } as unknown as Part }

  it("waits for the price, keeps its room, and then makes one offer", async () => {
    let answer: (r: Response) => void = () => {}
    offer = vi.fn(() => new Promise<Response>((r) => (answer = r)))
    bed = laid({ pieces: three, finer })
    const { rerender } = show({ sliceStatus: { state: "queued" } })
    const room = await screen.findByRole("region", { name: "Sharper letters" })
    expect(offer).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Download 3MF" })).toBeEnabled()
    rerender(<PrintView part={part} named={(n) => n} values={{}} building={false} printer={{ key: "p1s", name: "Bambu Lab P1S" }} slice={null} {...priced} hardware={[]} savedHardware={null} save={save} slicer={null} onExport={onExport} onDesign={() => {}} />)
    await waitFor(() => expect(offer).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole("button", { name: "No thanks" })).toBeNull()
    answer(new Response(JSON.stringify(said)))
    expect(await screen.findByRole("heading", { name: /2 small parts come out sharper\s*with a 0.2 nozzle/ })).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Sharper letters" })).toBe(room)
    expect(room).toHaveTextContent("On their own plate they take about 1½ hours longer, with one nozzle change.")
    expect(screen.getAllByRole("img", { name: /nozzle draws them/ })).toHaveLength(2)
    await userEvent.click(screen.getByRole("button", { name: "No thanks" }))
    expect(chosen).toEqual([{ choice: "no", count: 2, part: "lid" }])
  })

  it("offers nothing when nobody can say how long it takes", async () => {
    bed = laid({ pieces: three, finer })
    show(priced)
    await screen.findByTestId("viewer")
    await waitFor(() => expect(screen.queryByRole("region", { name: "Sharper letters" })).toBeNull())
  })

  it("lays what it can't be used without beside it, and takes it off again", async () => {
    bed = { ...laid(), along: true } as PrintBed
    show({ needs: [{ name: "Pin", count: 2 }] })
    const list = await screen.findByRole("region", { name: "It can’t be used without" })
    expect(list).toHaveTextContent("Pin×2")
    await screen.findByTestId("viewer")
    await userEvent.click(screen.getByRole("button", { name: /^Download/ }))
    await waitFor(() => expect(exported[0]).toMatchObject({ along: true }))
    bed = laid()
    await userEvent.click(screen.getByRole("button", { name: "Print without them" }))
    await waitFor(() => expect(asked.at(-1)).not.toHaveProperty("along"))
    expect(asked[0]).toMatchObject({ along: true })
    expect(await screen.findByRole("button", { name: "Print them with it" })).toBeInTheDocument()
  })

  it("says which plate takes which nozzle, and hands over a file for each", async () => {
    bed = laid({
      pieces: three, files: 2, finer: { ...finer, on: true, offered: false },
      plates: [{ pieces: [0], colors: [null], nozzle: "0.4", glb_url: "/a.glb" }, { pieces: [], colors: [null], nozzle: "0.4", glb_url: "/b.glb" }, { pieces: [1, 2], colors: [null], nozzle: "0.2", glb_url: "/c.glb" }],
    })
    show({ ...priced, ...small, ...bambu })
    expect(await screen.findByRole("tab", { name: "Plate 3 · 0.2 nozzle" })).toBeInTheDocument()
    const nozzles = screen.getByRole("region", { name: "Nozzles" })
    expect(nozzles).toHaveTextContent("Two nozzlesPlates 1 and 20.4 nozzlePlate 3, small parts0.2 nozzleUse plain filament on plate 3.")
    // The letters print through the 0.2, so nothing is wrong with them here.
    expect(screen.queryByText(/too small/)).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Download 2 files" }))
    await waitFor(() => expect(exported).toEqual([{ values: {}, plate: 0, by_color: false }, { values: {}, plate: 1, by_color: false }]))
    await userEvent.click(screen.getByRole("tab", { name: "Plate 3 · 0.2 nozzle" }))
    await userEvent.click(screen.getByRole("button", { name: "Open the 0.2 file in Bambu Studio" }))
    await waitFor(() => expect(exported.at(-1)).toEqual({ values: {}, plate: 1, by_color: false }))
    expect(await screen.findByText("Put the 0.2 nozzle on your printer.")).toBeInTheDocument()
    expect(screen.getByText("Then change to the 0.4 nozzle and open its file from here. Bambu Studio gives it a window of its own.")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Put them back on one nozzle" }))
    expect(chosen).toEqual([{ choice: "back", count: 2, part: "bed" }])
  })
})

describe("what a finished print stands for", () => {
  it("is told only when one file holds the whole design", async () => {
    const onHanded = vi.fn()
    const one = show({ onHanded, ...bambu })
    await userEvent.click(await screen.findByRole("button", { name: "Open in Bambu Studio" }))
    await waitFor(() => expect(onHanded).toHaveBeenCalledExactlyOnceWith())
    one.unmount()
    bed = laid({ plates: [{ pieces: [0], colors: [null], glb_url: "/a.glb" }, { pieces: [0], colors: [null], glb_url: "/b.glb" }] })
    show({ onHanded, ...bambu })
    await screen.findByText(/needs 2 plates|own plates/)
    onExport.mockClear()
    await userEvent.click(screen.getByRole("button", { name: "Open in Bambu Studio" }))
    await waitFor(() => expect(onExport).toHaveBeenCalled())
    expect(onHanded).toHaveBeenCalledTimes(1)
  })
})
