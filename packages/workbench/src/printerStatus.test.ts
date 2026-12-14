import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import { useLive } from "./live"
import { progressText, usePrinters } from "./printerStatus"
import { installSocket } from "./socket-stub"

afterEach(() => vi.unstubAllGlobals())

it("keeps newer machine reports over a slow snapshot without refreshing geometry, and clears a dropped feed", async () => {
  const sockets = installSocket()
  let respond!: (r: Response) => void
  const snapshot = new Promise<Response>((resolve) => { respond = resolve })
  vi.stubGlobal("fetch", () => snapshot)
  const reload = vi.fn()
  const { result } = renderHook(() => {
    useLive(reload)
    return usePrinters()
  })
  const ws = sockets.instances[0]
  const status = { state: "printing", percent: 62, minutes_left: 40 }
  act(() => ws.emit({ kind: "workshop", id: "a", status }))
  respond(Response.json({ printer_discovery: true, machines: [{ id: "a", status: null }, { id: "b", status: null }] }))
  await waitFor(() => expect(result.current.printers).toHaveLength(2))
  expect(result.current.canDiscover).toBe(true)
  expect(progressText(result.current.printers[0].status!)).toBe("Printing · 62% · 40 min left")
  act(() => ws.drop())
  expect(result.current.printers[0].status).toMatchObject({ state: "not_reachable", percent: null, minutes_left: null })
  expect(result.current.printers[1].status).toBeNull()
  expect(reload).not.toHaveBeenCalled()
})

it("hides discovery on an older paired host even after loading its printers", async () => {
  installSocket()
  const fetch = vi.fn(async () => Response.json({ printers: [{ name: "bambu_a1" }] }))
  vi.stubGlobal("fetch", fetch)
  const { result } = renderHook(usePrinters)
  await act(async () => { await fetch.mock.results[0].value })
  expect(result.current).toEqual({ printers: [], canDiscover: false })
})
