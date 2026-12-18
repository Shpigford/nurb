import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Params } from "@nurb/ui"
import type { Copies } from "./api"
import { CopiesPanel, FillingBar, PlateTabs, copiesNote, useCopies } from "./Copies"

const laid = (over: Partial<Copies> = {}): Copies => ({
  id: "a", version: 5, status: "done", asked: null, fits: 22, full: true, stopped: false, trying: null, error: null,
  most: false, gap: 1, bed: [256, 256], kept_clear: [], plates: [{ count: 22, times: 1 }], price: null, ...over,
})

let current: Copies | null
let answer: (ask: { copies: number | null; gap: number | null; values: Params }) => Copies
let next: (() => Promise<Copies>) | null
let asks: { copies: number | null; gap: number | null; values: Params }[]
let sliced: number
let price: object

beforeEach(() => {
  current = null
  next = null
  asks = []
  sliced = 0
  price = { kind: "slice", seconds: 7200, grams: 100 }
  answer = ({ copies }) => laid({ asked: copies, plates: [{ count: copies ?? 22, times: 1 }] })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const reply = (body: unknown) => new Response(JSON.stringify(body))
    if (url.endsWith("/copies/slice")) {
      sliced++
      return reply(price)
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

function Bench({ run = "r1", values = {}, printer = "p1s", choose = () => {} }: { run?: string; values?: Params; printer?: string | null; choose?: () => void }) {
  const copies = useCopies({
    partId: "hook", runId: run, built: true, values, params: [{ name: "band", kind: "float", default: 9 }], printerKey: printer,
  })
  return (
    <>
      <CopiesPanel copies={copies} printer={!!printer} onChoosePrinter={choose} />
      {copies.plated ? <PlateTabs copies={copies} /> : null}
      <FillingBar copies={copies} raised={false} />
      <output>{copies.status?.state ?? "unpriced"}</output>
    </>
  )
}

const count = () => (screen.getByLabelText("Copies") as HTMLInputElement).value
const fill = () => screen.getByRole("button", { name: "Fill the plate" })

describe("Copies", () => {
  it("fills, follows the search, and prices the plate once it settles", async () => {
    let finish = (_: Copies) => {}
    answer = () => laid({ version: 1, status: "searching", fits: 18, full: false, trying: 19, plates: [{ count: 18, times: 1 }] })
    next = () => new Promise((resolve) => (finish = resolve))
    render(<Bench />)
    await userEvent.click(fill())
    expect(await screen.findByText("Looking for room for 19")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Stop at 18" })).toBeTruthy()
    expect(screen.getByRole("tab", { name: "Plate" })).toHaveAttribute("aria-selected", "true")
    expect(asks).toEqual([{ copies: null, gap: null, values: {} }])
    await act(async () => finish(laid()))
    expect(await screen.findByText("No room found for more")).toBeTruthy()
    expect(count()).toBe("22")
    expect(screen.queryByRole("button", { name: "Fill the plate" })).toBeNull()
    await waitFor(() => expect(screen.getByText("succeeded")).toBeTruthy(), { timeout: 3000 })
    expect(sliced).toBe(1)
  })

  it("keeps what is on when the search is stopped, and offers to fill again", async () => {
    answer = () => laid({ status: "searching", fits: 18, full: false, trying: 19, plates: [{ count: 18, times: 1 }] })
    render(<Bench />)
    await userEvent.click(fill())
    await userEvent.click(await screen.findByRole("button", { name: "Stop at 18" }))
    expect(await screen.findByText("Stopped early")).toBeTruthy()
    expect(fill()).toBeTruthy()
  })

  it("refills when the part rebuilds, and says what the change was worth", async () => {
    const { rerender } = render(<Bench />)
    await userEvent.click(fill())
    await screen.findByText("No room found for more")
    answer = () => laid({ id: "b", fits: 24, plates: [{ count: 24, times: 1 }] })
    rerender(<Bench run="r2" values={{ band: 8 }} />)
    expect(await screen.findByText("2 more than at band 9")).toBeTruthy()
    expect(asks.at(-1)).toEqual({ copies: null, gap: null, values: { band: 8 } })
  })

  it("looks again at a full plate, and says when that found more", async () => {
    render(<Bench />)
    await userEvent.click(fill())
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
    await userEvent.click(fill())
    expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toHaveTextContent("No print time for this plate: the slicer refused this model")
  })

  it("does not offer another look when nothing could fit more", async () => {
    answer = () => laid({ fits: 4, most: true, plates: [{ count: 4, times: 1 }] })
    render(<Bench />)
    await userEvent.click(fill())
    expect(await screen.findByText("4 is the most on one plate")).toBeTruthy()
    expect(screen.queryByRole("button", { name: /fill the plate|look for room/i })).toBeNull()
  })

  it("leaves a single copy alone when the part rebuilds", async () => {
    const { rerender } = render(<Bench />)
    await waitFor(() => expect(fill()).toBeTruthy())
    rerender(<Bench run="r2" />)
    await act(async () => {})
    expect(asks).toEqual([])
    expect(screen.queryByRole("tab")).toBeNull()
  })

  it("takes a typed count past one plate and steps back down to the part", async () => {
    answer = ({ copies }) => laid({ asked: copies, plates: copies === 40 ? [{ count: 22, times: 1 }, { count: 18, times: 1 }] : [{ count: 1, times: 1 }] })
    render(<Bench />)
    const field = screen.getByLabelText("Copies")
    await userEvent.clear(field)
    await userEvent.type(field, "40{Enter}")
    expect(await screen.findByText("2 plates, 22 and 18")).toBeTruthy()
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["Part", "Plate 1", "Plate 2"])
    await userEvent.clear(field)
    await userEvent.type(field, "1{Enter}")
    await waitFor(() => expect(screen.queryByRole("tab")).toBeNull())
  })

  it("picks up a plate the engine still holds", async () => {
    current = laid({ asked: 12, plates: [{ count: 12, times: 1 }] })
    render(<Bench />)
    expect(await screen.findByText("Room for more")).toBeTruthy()
    expect(count()).toBe("12")
    expect(asks).toEqual([])
  })

  it("asks for a printer when there is no bed to fill", async () => {
    const choose = vi.fn()
    render(<Bench printer={null} choose={choose} />)
    expect(screen.getByRole("button", { name: "One more copy" })).toBeDisabled()
    await userEvent.click(screen.getByRole("button", { name: "Choose a printer first" }))
    expect(choose).toHaveBeenCalled()
  })

  it("says why copies could not be laid out", async () => {
    answer = () => laid({ fits: 0, full: false, error: "The layout search failed", plates: [] })
    render(<Bench />)
    await userEvent.click(fill())
    expect(await screen.findByText("The layout search failed")).toBeTruthy()
    expect(fill()).toBeTruthy()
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
      init?.method === "POST" && ++posts > 1 ? new Promise(() => {}) : through(url, init))
    const { rerender } = render(<Bench />)
    await userEvent.click(await screen.findByRole("button", { name: "Fill the plate" }))
    await screen.findByRole("button", { name: "Stop at 18" })
    rerender(<Bench run="r2" />)
    await waitFor(() => expect(posts).toBe(2))
    expect(screen.queryByRole("button", { name: "Stop at 18" })).toBeNull()
    expect(screen.getByText("Laying them out again")).toBeInTheDocument()
  })
})
