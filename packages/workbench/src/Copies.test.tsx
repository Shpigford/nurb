import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Params } from "@nurb/ui"
import type { Copies, Part } from "./api"
import { copiesNote } from "./Copies"
import PrintView from "./PrintView"

vi.mock("@nurb/ui", async (original) => ({
  ...(await original<object>()),
  ViewerIsland: ({ glbUrl }: { glbUrl: string }) => <div data-testid="viewer" data-glb={glbUrl} />,
}))

const laid = (over: Partial<Copies> = {}): Copies => ({
  id: "a", version: 5, status: "done", asked: null, fits: 22, full: true, stopped: false, trying: null, error: null,
  most: false, gap: 1, bed: [256, 256], kept_clear: [], plates: [{ count: 22, times: 1 }], price: null, ...over,
})

const bed = {
  bed: [256, 256], arranger: "BambuStudio", beside: [], colors: 1, price: null, plates: [{ pieces: [0], colors: [null], glb_url: "/one.glb" }],
  pieces: [{ id: "hook", name: "hook", up: [0, 0, 1], fixed: null, size: [10, 10, 10], supports: null, too_big: false, grams: 5 }],
}
let current: Copies | null
let answer: (ask: { copies: number | null; gap: number | null; values: Params }) => Copies
let next: (() => Promise<Copies>) | null
let asks: { copies: number | null; gap: number | null; values: Params }[]
let sliced: number
let price: object
let exported: unknown[]
let partId = 0

beforeEach(() => {
  current = null
  next = null
  asks = []
  sliced = 0
  exported = []
  partId++
  price = { kind: "slice", seconds: 7200, grams: 100 }
  answer = ({ copies }) => laid({ asked: copies, plates: [{ count: copies ?? 22, times: 1 }] })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const reply = (body: unknown) => new Response(JSON.stringify(body))
    if (url.endsWith("/print")) return reply(bed)
    if (url.endsWith("/copies/slice")) {
      sliced++
      return reply(price)
    }
    if (url.endsWith("/copies/export")) {
      const ask = JSON.parse(String(init!.body))
      exported.push(ask)
      return new Response("3mf", { headers: { "Content-Disposition": `attachment; filename="hook_${ask.plate + 1}.3mf"` } })
    }
    if (url.endsWith("/copies/stop")) return reply(laid({ asked: 18, fits: 18, full: false, stopped: true, plates: [{ count: 18, times: 1 }] }))
    if (init?.method === "POST") {
      const ask = JSON.parse(String(init.body))
      asks.push(ask)
      return reply(answer(ask))
    }
    if (url.includes("after=")) return next ? reply(await next()) : new Promise(() => {})
    return reply(current)
  })
})
afterEach(() => vi.unstubAllGlobals())

const save = vi.fn(async () => {})
const openIn = vi.fn(async () => {})

function Bench({ run = "r1", status = "ok", values = {}, printer = "p1s", fill = true }: { run?: string; status?: string; values?: Params; printer?: string | null; fill?: boolean }) {
  const part = {
    id: `hook-${partId}`, name: "hook", title: "Shower hook", params: [{ name: "band", kind: "float", default: 9 }], overrides: values,
    build: { id: run, status, glb_url: "/hook.glb" },
  } as unknown as Part
  return (
    <PrintView part={part} named={(name) => name} values={values} building={false} printer={printer ? { key: printer, name: "P1S" } : null} fill={fill}
      slice={null} sliceStatus={null} hardware={[]} savedHardware={null} save={save}
      slicer={{ name: "Bambu Studio", app: "BambuStudio" }} onOpenInSlicer={openIn} onExport={async () => {}} onDesign={() => {}} />
  )
}

const field = () => screen.getByLabelText("Copies of Shower hook") as HTMLInputElement
const count = () => field().value
const shownTime = (label: string) => screen.getByText(label).nextSibling?.textContent

describe("Copies", () => {
  it("fills as it opens, follows the search, and prices the plate once it settles", async () => {
    let finish = (_: Copies) => {}
    answer = () => laid({ version: 1, status: "searching", fits: 18, full: false, trying: 19, plates: [{ count: 18, times: 1 }] })
    next = () => new Promise((resolve) => (finish = resolve))
    render(<Bench />)
    expect(await screen.findByText("Looking for room for 19")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Stop at 18" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Download 3MF" })).toBeDisabled()
    expect(asks).toEqual([{ copies: null, gap: null, values: {} }])
    await act(async () => finish(laid()))
    expect(await screen.findByText("No room found for more")).toBeTruthy()
    expect(count()).toBe("22")
    expect(screen.queryByRole("button", { name: "Fill the plate" })).toBeNull()
    await waitFor(() => expect(shownTime("Print time")).toBe("2 h 0 min"), { timeout: 3000 })
    expect(shownTime("Each copy")).toBe("5 min")
    expect(shownTime("Filament")).toBe("100 g")
    expect(sliced).toBe(1)
  })

  it("keeps what is on when the search is stopped, and offers to fill again", async () => {
    answer = () => laid({ status: "searching", fits: 18, full: false, trying: 19, plates: [{ count: 18, times: 1 }] })
    render(<Bench />)
    await userEvent.click(await screen.findByRole("button", { name: "Stop at 18" }))
    expect(await screen.findByText("Stopped early")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Fill the plate" })).toBeTruthy()
  })

  it("refills when the part rebuilds, and says what the change was worth", async () => {
    const { rerender } = render(<Bench />)
    await screen.findByText("No room found for more")
    answer = () => laid({ id: "b", fits: 24, plates: [{ count: 24, times: 1 }] })
    rerender(<Bench run="r2" values={{ band: 8 }} />)
    expect(await screen.findByText("2 more than at band 9")).toBeTruthy()
    expect(asks.at(-1)).toEqual({ copies: null, gap: null, values: { band: 8 } })
  })

  it("looks again at a full plate, and says when that found more", async () => {
    render(<Bench />)
    await userEvent.click(await screen.findByRole("button", { name: "Look for room again" }))
    await waitFor(() => expect(asks.at(-1)).toEqual({ copies: null, gap: null, values: {}, again: true }))
    expect(await screen.findByText("No room found for more")).toBeTruthy()
    answer = () => laid({ id: "a", fits: 23, plates: [{ count: 23, times: 1 }] })
    await userEvent.click(screen.getByRole("button", { name: "Look for room again" }))
    expect(await screen.findByText("1 more than before")).toBeTruthy()
  })

  it("says why a plate has no print time", async () => {
    price = { kind: "build", error: "the slicer refused this model" }
    render(<Bench />)
    expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toHaveTextContent("No print time for this plate: the slicer refused this model")
  })

  it("does not offer another look when nothing could fit more", async () => {
    answer = () => laid({ fits: 4, most: true, plates: [{ count: 4, times: 1 }] })
    render(<Bench />)
    expect(await screen.findByText("4 is the most on one plate")).toBeTruthy()
    expect(screen.queryByRole("button", { name: /fill the plate|look for room/i })).toBeNull()
  })

  it("fills again on coming back to a part that changed, and keeps the comparison", async () => {
    const { unmount } = render(<Bench />)
    await screen.findByText("No room found for more")
    unmount()
    answer = () => laid({ id: "b", fits: 24, plates: [{ count: 24, times: 1 }] })
    render(<Bench run="r2" values={{ band: 8 }} />)
    expect(await screen.findByText("2 more than at band 9")).toBeTruthy()
  })

  it("takes a typed count past one plate, and exports a file for each", async () => {
    answer = ({ copies }) => laid({ asked: copies, plates: copies === 40 ? [{ count: 22, times: 1 }, { count: 18, times: 1 }] : [{ count: 1, times: 1 }] })
    render(<Bench />)
    await waitFor(() => expect(asks).toHaveLength(1))
    await userEvent.clear(field())
    await userEvent.type(field(), "40{Enter}")
    expect(await screen.findByText("2 plates, 22 and 18")).toBeTruthy()
    await userEvent.click(screen.getByRole("tab", { name: "Plate 2" }))
    expect(screen.getByTestId("viewer").dataset.glb).toContain("/copies/1.glb")
    await userEvent.click(screen.getByRole("button", { name: "Download 2 files" }))
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2))
    expect(exported).toEqual([{ format: "3mf", plate: 0 }, { format: "3mf", plate: 1 }])
    await userEvent.click(screen.getByRole("button", { name: "Open this plate in Bambu Studio" }))
    await waitFor(() => expect(openIn).toHaveBeenCalledWith("hook_2.3mf", expect.anything(), "BambuStudio"))
    expect(screen.getByRole("region", { name: "How to print" })).toHaveTextContent("Press Slice plate.")
    await userEvent.clear(field())
    await userEvent.type(field(), "1{Enter}")
    await waitFor(() => expect(screen.queryByRole("tab")).toBeNull())
    // One is the part's own file again.
    expect(screen.getByTestId("viewer").dataset.glb).toContain("/one.glb")
  })

  it("keeps the gap and count chosen when left in the middle of a search", async () => {
    answer = ({ copies, gap }) => laid({ status: "searching", asked: copies, gap: gap ?? 1 })
    const { unmount } = render(<Bench />)
    await waitFor(() => expect(asks).toHaveLength(1))
    await userEvent.clear(field())
    await userEvent.type(field(), "30{Enter}")
    await waitFor(() => expect(asks).toHaveLength(2))
    unmount()
    render(<Bench run="r2" values={{ band: 7 }} fill={false} />)
    await waitFor(() => expect(asks).toHaveLength(3))
    expect(asks[2].copies).toBe(30)
  })

  it("does not export the last shape when a change did not build", async () => {
    current = laid()
    render(<Bench status="error" />)
    expect(await screen.findByText(/did not build, so there is no file/)).toBeInTheDocument()
    await waitFor(() => expect(count()).toBe("22"))
    expect(screen.queryByRole("button", { name: /Download|Open in/ })).toBeNull()
    expect(screen.getByRole("button", { name: "Fix it in Design" })).toBeEnabled()
  })

  it("asks for nothing until somebody wants more than one", async () => {
    render(<Bench fill={false} />)
    await waitFor(() => expect(screen.getByTestId("viewer").dataset.glb).toContain("/one.glb"))
    expect(asks).toEqual([])
    await userEvent.click(screen.getByRole("button", { name: "One more copy" }))
    await waitFor(() => expect(asks).toEqual([{ copies: 2, gap: null, values: {} }]))
    expect(count()).toBe("2")
  })

  it("says an older engine cannot do this", async () => {
    vi.stubGlobal("fetch", async () => new Response("Not Found", { status: 404 }))
    render(<Bench />)
    expect(await screen.findByText(/has an older nurb/)).toBeTruthy()
  })

  it("picks up a plate the engine still holds", async () => {
    current = laid()
    render(<Bench />)
    expect(await screen.findByText("No room found for more")).toBeTruthy()
    expect(count()).toBe("22")
    expect(asks).toEqual([])
  })

  it("is done laying out when a second copy is taken back and asked for again", async () => {
    const two = laid({ asked: 2, fits: 2, full: false, plates: [{ count: 2, times: 1 }] })
    answer = () => (current = two)
    render(<Bench fill={false} />)
    const more = await screen.findByRole("button", { name: "One more copy" })
    await userEvent.click(more)
    await waitFor(() => expect(asks).toHaveLength(1))
    await userEvent.click(screen.getByRole("button", { name: "One fewer copy" }))
    await userEvent.click(more)
    await waitFor(() => expect(screen.getByRole("button", { name: /Download 3MF/ })).toBeEnabled())
    expect(screen.queryByText("Laying them out again")).toBeNull()
    expect(asks).toHaveLength(1)
  })

  it("lays out no copies without a printer, because its bed decides the count", async () => {
    render(<Bench printer={null} fill={false} />)
    expect(screen.getByRole("button", { name: "One more copy" })).toBeDisabled()
  })

  it("says why copies could not be laid out", async () => {
    answer = () => laid({ fits: 0, full: false, error: "The layout search failed", plates: [] })
    render(<Bench />)
    expect(await screen.findByText("The layout search failed")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Fill the plate" })).toBeTruthy()
  })

  it.each([
    [laid({ fits: 1, plates: [{ count: 1, times: 1 }] }), "Only 1 fits on this plate"],
    [laid({ fits: 0, plates: [] }), "Does not fit on this plate"],
    [laid({ asked: 66, plates: [{ count: 22, times: 3 }] }), "3 plates, 22 on each"],
    [laid({ asked: 50, plates: [{ count: 22, times: 2 }, { count: 6, times: 1 }] }), "3 plates, 22 on each, 6 on the last"],
    [laid({ fits: 400, most: true, plates: [{ count: 400, times: 1 }] }), "400 is the most on one plate"],
  ])("words the count (%#)", (state, note) => expect(copiesNote(state, false, null, {})).toBe(note))

  it("has nothing to stop while a change is being laid out again", async () => {
    let posts = 0
    answer = () => laid({ status: "searching", fits: 18, full: false, trying: 19 })
    const through = fetch
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
      url.endsWith("/copies") && init?.method === "POST" && ++posts > 1 ? new Promise(() => {}) : through(url, init))
    const { rerender } = render(<Bench />)
    await screen.findByRole("button", { name: "Stop at 18" })
    rerender(<Bench run="r2" />)
    await waitFor(() => expect(posts).toBe(2))
    expect(screen.queryByRole("button", { name: "Stop at 18" })).toBeNull()
    expect(screen.getByText("Laying them out again")).toBeInTheDocument()
  })
})
