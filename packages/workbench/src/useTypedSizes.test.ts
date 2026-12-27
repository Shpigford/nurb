import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import type { Part } from "./api"
import { part } from "./fixtures"
import { useTypedSizes } from "./useTypedSizes"

afterEach(() => vi.unstubAllGlobals())

it("saves a size of one part while another part's save is still on its way", async () => {
  const ends = new Map<string, () => void>()
  vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
    const { name, was, value } = JSON.parse(String(init.body))
    const answer = () => Response.json({ revision_id: `${url}-${value}`, change: { name, from: was, to: value, variant: null } })
    return new Promise((resolve) => ends.set(url, () => resolve(answer())))
  })
  const width = { name: "width", kind: "float" as const, default: 10 }
  const [rack, tray] = ["rack", "tray"].map((name): Part => ({ ...part(name, ""), params: [width] }))
  const tried = { current: new Set<string>() }
  const { result, rerender } = renderHook(({ of }) => useTypedSizes(of, tried, () => {}, () => {}), { initialProps: { of: rack } })
  act(() => void result.current.save(rack, width, 10, 11, null, {}))
  await waitFor(() => expect(ends.size).toBe(1))
  expect(result.current.sending).toBe(true)
  rerender({ of: tray })
  expect(result.current.sending).toBe(false)
  act(() => void result.current.save(tray, width, 10, 12, null, {}))
  await waitFor(() => expect(ends.size).toBe(2))
  // The first one comes back in between, and the page of this part takes no notice.
  await act(async () => [...ends.values()][0]())
  expect(result.current.sending).toBe(true)
  await act(async () => [...ends.values()][1]())
  expect(result.current.sending).toBe(false)
  expect(result.current.row).toMatchObject({ kind: "saved", from: 10 })
})
