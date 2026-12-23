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
  id: "p-lid", name: "lid", up: [0, 0, 1], fixed: null, size: [40, 30, 3], supports: null, too_big: false, grams: 6.4, ...over,
})
const laid = (over: Partial<PrintBed> = {}): PrintBed => ({
  bed: [256, 256], arranger: "BambuStudio", pieces: [piece()], beside: [], colors: 1, price: null,
  plates: [{ pieces: [0], colors: [null], glb_url: "/whole.glb" }], ...over,
})
const STEPS = [
  { heading: "Parts", text: "Print these first.", pictures: [{ url: "/s/0/0.png", label: "1 x Lid" }], hardware: [] },
  { heading: "1", text: "Start with the Body.", pictures: [{ url: "/s/1/0.png", label: "" }], hardware: [] },
  { heading: "2", text: "Fasten it with 4 screws.", pictures: [{ url: "/s/2/0.png", label: "" }], hardware: [{ url: "/s/2/1.png", count: 4, name: "M3 x 8 mm screw" }] },
]

let bed: PrintBed
let sides: unknown[]
let exported: unknown[]
let asked: { by_color: boolean }[]
beforeEach(() => {
  bed = laid()
  sides = []
  exported = []
  asked = []
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) : null
    const reply = (value: unknown) => new Response(JSON.stringify(value))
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
    if (url.endsWith("/steps")) return reply({ title: "Box", steps: STEPS })
    return new Response("{}", { status: 404 })
  })
})
afterEach(() => vi.unstubAllGlobals())

const save = vi.fn(async () => {})
const openIn = vi.fn(async () => {})
const onExport = vi.fn(async () => {})
const onInstructions = vi.fn(async () => {})
const part = { id: "p-lid", name: "lid", title: null, params: [], overrides: {}, revision: 1, build: { id: "r1", status: "ok", glb_url: "/lid.glb" } } as unknown as Part
const show = (over: Partial<ComponentProps<typeof PrintView>> = {}) =>
  render(
    <PrintView part={part} named={(name) => name[0].toUpperCase() + name.slice(1)} values={{}} building={false} printer={{ key: "p1s", name: "Bambu Lab P1S" }}
      slice={null} sliceStatus={null} hardware={[]} savedHardware={null} assembled={false} save={save}
      slicer={null} onExport={onExport} onInstructions={onInstructions} onDesign={() => {}} {...over} />
  )
const bambu = { slicer: { name: "Bambu Studio", app: "BambuStudio" }, onOpenInSlicer: openIn }

describe("Print", () => {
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
        sliceStatus={{ state: "succeeded", grams: 7, seconds: 1800, slicer: "BambuStudio" }} hardware={[]} savedHardware={null} assembled={false}
        save={save} slicer={null} onExport={onExport} onInstructions={onInstructions} onDesign={() => {}} />
    )
    expect(screen.getByText("7 g")).toBeInTheDocument()
    expect(screen.getByText("30 min")).toBeInTheDocument()
    expect(screen.getByText(/^From Bambu/)).toBeInTheDocument()
    expect(screen.queryByText(/Rough/)).toBeNull()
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

  it("lists what else it takes, and walks through the steps", async () => {
    bed = laid({ beside: [{ name: "AA battery", count: 8 }, { name: "Glue", count: 0 }] })
    show({ assembled: true, hardware: [{ kind: "screw", size: "M3", length: 8, name: "M3 × 8 mm screw", count: 4 }] })
    expect((await screen.findByText("AA battery")).parentElement).toHaveTextContent("AA battery×8")
    expect(screen.getByText("Glue").parentElement).toHaveTextContent(/^Glue$/)
    expect(screen.getByText("M3 × 8 mm screw")).toBeInTheDocument()
    await userEvent.click(await screen.findByRole("button", { name: /Put it together\s*2 steps/ }))
    expect(screen.getByText("Print these first.")).toBeInTheDocument()
    expect(screen.getByText("Parts")).toBeInTheDocument()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    expect(screen.getByText("2. Fasten it with 4 screws.")).toBeInTheDocument()
    expect(screen.getByText("Step 2 of 2")).toBeInTheDocument()
    // A click on the page takes the focus off the buttons, and the arrows still work.
    ;(document.activeElement as HTMLElement).blur()
    await userEvent.keyboard("{ArrowLeft}")
    expect(screen.getByText("Step 1 of 2")).toBeInTheDocument()
    // In a box they move the caret.
    screen.getByRole("textbox", { name: /Copies|Sets/ }).focus()
    await userEvent.keyboard("{ArrowRight}")
    expect(screen.getByText("Step 1 of 2")).toBeInTheDocument()
    ;(document.activeElement as HTMLElement).blur()
    await userEvent.keyboard("{ArrowRight}")
    expect(screen.getByRole("list", { name: "For this step" })).toHaveTextContent("4 × M3 x 8 mm screw")
    await userEvent.click(screen.getByRole("button", { name: "Download PDF" }))
    expect(onInstructions).toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "Done" }))
    expect(screen.getByTestId("viewer")).toBeInTheDocument()
  })
})

describe("the words", () => {
  const named = (name: string) => name[0].toUpperCase() + name.slice(1)
  it("says who turns supports on", () => {
    const [clean, on, off] = [piece(), piece({ name: "arm", supports: "on" as const }), piece({ name: "arm", supports: "off" as const })]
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
