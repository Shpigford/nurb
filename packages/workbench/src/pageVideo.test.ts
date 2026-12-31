import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { usePageVideo } from "./pageVideo"

const made: { title: string; dark: boolean; ends: boolean }[] = []
const kept: string[] = []
/** How far a picture brings it, and what that takes, in ms. */
let pace = 1
vi.mock("@nurb/ui", () => ({
  canMakeVideo: async () => true,
  makeVideo: async (_: unknown, __: unknown, ___: unknown, { title, dark, made: ends, progress }: { title: string; dark: boolean; made: boolean; progress: (done: number) => void }) => {
    for (const done of [0.01, 0.5, 1]) {
      vi.spyOn(performance, "now").mockReturnValue((performance.now() || 1) + pace)
      progress(done)
    }
    made.push({ title, dark, ends })
    return new Blob([title])
  },
}))
vi.mock("./SaveVideo", () => ({ whyNoVideo: () => "" }))
vi.mock("./savedVideo", () => ({ filmFor: async () => ["told", "numbers", []] }))
vi.mock("./api", () => ({
  fetchSteps: async () => ({ moves: "/m", shapes: "/s", steps: [] }),
  publishVideoAt: (_: string, __: string, dark: boolean, title: string) => `/film${dark ? "-dark" : ""} ${title}`,
  fetchPublishVideo: async () => new Blob(["old"]),
  keepPublishVideo: async (_: string, __: string, dark: boolean, title: string) => void kept.push(`${title}${dark ? " dark" : ""}`),
}))
beforeEach(() => {
  made.length = kept.length = 0
  pace = 1
  Object.assign(URL, { createObjectURL: () => "blob:x", revokeObjectURL: () => {} })
})
afterEach(() => { cleanup(); vi.restoreAllMocks() })
const start = (title: string, had: string | null = null) => renderHook((now: { title: string }) => usePageVideo({ partId: "p", run: "r", on: true, kept: had, ...now }), { initialProps: { title } })

test("one that is still there isn't made again, and another name makes a new pair", async () => {
  const { result, rerender } = start("Bench", "Bench")
  await waitFor(() => expect(result.current.state).toBe("ready"))
  expect(made).toEqual([])
  rerender({ title: "Shoe bench" })
  await waitFor(() => expect(kept).toEqual(["Shoe bench", "Shoe bench dark"]), { timeout: 3000 })
  await waitFor(() => expect(result.current.state).toBe("ready"))
  // "Made with nurb" is for the ones that people send around.
  expect(made).toEqual([{ title: "Shoe bench", dark: false, ends: false }, { title: "Shoe bench", dark: true, ends: false }])
})

test("it stops when it would take minutes, and goes on when somebody wants that", async () => {
  pace = 4000
  const { result } = start("Bench")
  await waitFor(() => expect(result.current.state).toBe("slow"), { timeout: 3000 })
  expect(kept).toEqual([])
  act(() => result.current.state === "slow" && result.current.anyway())
  await waitFor(() => expect(kept).toHaveLength(2), { timeout: 3000 })
})

test("on Linux it plays from the engine's address, and a new name is a new address", async () => {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15")
  const { result } = start("Bench", "Bench")
  await waitFor(() => expect(result.current).toEqual({ state: "ready", light: "/film Bench", dark: "/film-dark Bench" }))
})
