import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { ListOffer, OnHandContext, TheirParts } from "./onHand"
import type { OnHand } from "./api"

const list = (state: OnHand["state"], offer: OnHand["offer"] = null): OnHand => ({ name: "Drawers", site: "https://drawers.test", state, offer })
const rows = ["Pico H", "M3 × 8 mm screw", "Pump"].map((name) => ({ name, count: 1, have: false }))
const door = { connect: async () => {}, keep: async () => {}, takeOff: async () => {}, undo: async () => {} }
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe("what somebody has of a list", () => {
  it("is sorted by the answer, and a tick is sent along", async () => {
    const sent: { tick?: object; back?: boolean }[] = []
    vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(init.body as string)
      sent.push(body)
      return new Response(JSON.stringify({ rows: [
        { name: "Pico H", group: "have", count: 1, says: "In A-1" },
        body.tick ? { name: "M3 × 8 mm screw", group: "have", count: 1, says: "In A-2", ticked: true } : { name: "M3 × 8 mm screw", group: "check", count: 1, says: "You have a few in A-2" },
        { name: "Pump", group: "buy", count: 1 },
      ] }))
    }))
    render(<OnHandContext.Provider value={{ projectId: "p", list: list("on") }}><TheirParts rows={rows} of="p make" /></OnHandContext.Provider>)
    const group = (name: string) => within(screen.getByRole("region", { name }))
    await waitFor(() => group("Check first").getByText("You have a few in A-2"))
    group("Buy").getByText("Pump")
    group("You have these").getByText("In A-1")
    fireEvent.click(screen.getByRole("button", { name: "I have M3 × 8 mm screw" }))
    await waitFor(() => group("You have these").getByText("M3 × 8 mm screw"))
    expect(sent.at(-1)!.tick).toEqual({ name: "M3 × 8 mm screw", on: true })
    // Whoever comes back to the window may have changed a count over there.
    expect(sent.some((one) => one.back)).toBe(false)
    fireEvent.focus(window)
    await waitFor(() => expect(sent.at(-1)!.back).toBe(true))
  })

  it("is offered only where the app can connect, and only for a longer list", async () => {
    let open = true
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ open }))))
    const offered = async (value: Parameters<typeof OnHandContext.Provider>[0]["value"], many = 3) => {
      cleanup()
      render(<OnHandContext.Provider value={value}><ListOffer rows={rows.slice(0, many)} /></OnHandContext.Provider>)
      await act(async () => {})
      return screen.queryByText("Know what you already have?") !== null
    }
    expect(await offered({ projectId: "p", list: list("off", "list"), door })).toBe(true)
    expect(await offered({ projectId: "p", list: list("off", "list"), door }, 2)).toBe(false)
    expect(await offered({ projectId: "p", list: list("off", "list") })).toBe(false)
    expect(await offered({ projectId: "p", list: list("off", "chat"), door })).toBe(false)
    expect(await offered(null)).toBe(false)
    open = false
    expect(await offered({ projectId: "p", list: list("off", "list"), door })).toBe(false)
  })
})
