import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { BoardState, BoardTests, Circuit, Part, WireTest } from "./api"
import { causes, type Desk } from "./board"
import Fault from "./Fault"
import { NO_WIFI } from "./wifi"

const wire = (n: number, a: string, b: string, more = {}) => ({ n, kind: "wire" as const, pairs: [[a, b]] as [string, string][], ...more })
const plant: Circuit = {
  devices: ["clue", "driver", "soil", "pump"].map((called) => ({ called, name: called === "pump" ? "Submersible pump, 3 V" : called, pins: [] })),
  joins: [
    { n: 1, kind: "plug", pairs: [["clue.0", "driver.0"], ["clue.2", "driver.2"]] },
    wire(2, "soil.GND", "clue.GND"), wire(3, "soil.VCC", "clue.3V"), wire(4, "soil.AOUT", "clue.1", { signal: "soil" }),
    wire(5, "pump.red", "driver.MOTOR+"), wire(6, "pump.black", "driver.MOTOR-"),
    { n: 7, kind: "plug", pairs: [["charger.USB", "clue.USB"]] },
  ],
  programs: [{ device: "clue", code: "thirsty", signals: {} }],
}
const tests: BoardTests = { "4": { device: "clue", pin: "board.P1", test: "feel", says: "" }, "6": { device: "clue", pin: "board.P2", test: "nudge", says: "" } }

it("looks at the likeliest place first, and at another one after that", () => {
  expect(causes(plant, tests, [4])).toEqual({ looks: [[4], [2, 3]], test: 4, motor: false })
  expect(causes(plant, tests, [3]).looks, "the one a test found").toEqual([[3], [2, 4]])
  expect(causes(plant, tests, [4, 3, 2]).looks).toEqual([[4], [2, 3]])
  expect(causes(plant, tests, [5])).toEqual({ looks: [[5, 6], [1]], test: 6, motor: true })
  expect(causes(plant, {}, [7])).toEqual({ looks: [[7]], test: null, motor: false })
})

let results: WireTest[]
let asked: string[]
beforeEach(() => {
  asked = []
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const what = url.split("/").at(-1)!
    asked.push(what === "wiring" ? `look ${JSON.parse(String(init!.body)).wires}` : what)
    return new Response(JSON.stringify(what === "test" ? results.shift() : { title: "Tug it.", more: "Unplug first.", says: "", url: "/p.png", wires: [] }))
  })
})
afterEach(() => vi.unstubAllGlobals())

const onAsk = vi.fn()
const part = { id: "p", build: { id: "r" } } as unknown as Part
const page = (state: BoardState["state"], wires: number[]) => (
  <Fault part={part} projectId="p1" circuit={plant} wires={wires} onClose={() => {}} onAsk={onAsk}
    desk={{ board: { state, says: "", board: "CLUE" }, tests, asks: null, picture: null, putting: false, copy: null, put: () => {}, goBack: () => {}, stayed: null, press: () => {}, leave: () => {}, that: () => {}, wifi: NO_WIFI, refresh: () => {} } satisfies Desk} />
)
const says = (text: string) => waitFor(() => expect(screen.getAllByRole("status").map((el) => el.textContent)).toContain(text))

it("feels a sensor by itself once the cable is back, and never sends anybody to the same place twice", async () => {
  results = [{ test: "feel", why: "zero", says: "I read 0 V." }, { test: "feel", why: null, says: "I read 0.2 V.", volts: { low: 0.2, middle: 0.2, high: 0.2 } }, { test: "feel", why: null, says: "I read 1.4 V.", volts: { low: 1.4, middle: 1.4, high: 1.4 } }]
  const { rerender, unmount } = render(page("running", [4]))
  await says("Looking for the fault")
  await waitFor(() => expect(asked).toEqual(["look 4"]))
  rerender(page("no_board", [4]))
  await says("Plug the cable in again. nurb feels by itself.")
  rerender(page("running", [4]))
  await says("Still nothing. So look here next.")
  // The words are there a moment before its picture is asked for.
  await waitFor(() => expect(asked).toEqual(["look 4", "test", "look 2,3"]))
  rerender(page("no_board", [4]))
  rerender(page("running", [4]))
  await says("Still nothing.")
  expect(screen.getByRole("button", { name: "Ask in the chat" })).toBeInTheDocument()
  // Somebody who repairs it now is noticed too.
  rerender(page("no_board", [4]))
  rerender(page("running", [4]))
  await says("nurb feels it again.")
  unmount()
  await waitFor(() => expect(asked.at(-1)).toBe("rest"))
})

it("runs a pump only when somebody presses, asks what they heard, and ends in the chat", async () => {
  results = [1, 2].map(() => ({ test: "nudge" as const, why: null, says: "Did you hear it?" }))
  const { rerender } = render(page("no_board", [6]))
  expect(screen.queryByRole("button", { name: "Try the pump" }), "nothing to press without a board").toBeNull()
  rerender(page("running", [6]))
  await act(async () => {})
  expect(asked).toEqual(["look 5,6"])
  for (const place of ["look 1", null]) {
    await userEvent.click(screen.getByRole("button", { name: "Try the pump" }))
    await userEvent.click(await screen.findByRole("button", { name: "No, nothing" }))
    if (place) await waitFor(() => expect(asked).toContain(place))
  }
  await userEvent.click(screen.getByRole("button", { name: "Ask in the chat" }))
  expect(onAsk.mock.calls[0][0]).toContain("The submersible pump still doesn’t work.")
})
