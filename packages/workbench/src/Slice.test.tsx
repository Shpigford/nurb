import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import Slice from "./Slice"
import type { SliceResult } from "./api"

vi.mock("./api", async (load) => ({
  ...(await load<typeof import("./api")>()),
  fetchPrinters: async () => ({ printers: [], catalogue: [], slicers: [] }),
}))
vi.mock("./live", () => ({ useLive: () => {} }))

const priced = { kind: "slice", grams: 42, weight: "42g", seconds: 4320, spoken: "1h 12m" } as SliceResult
const view = (more: Partial<Parameters<typeof Slice>[0]> = {}) => (
  <Slice partId="p" projectId="f" printer="prusa_mk4" choice={null} runId="r" seed={priced} onStatus={() => {}} open onOpen={() => {}} {...more} />
)

afterEach(() => vi.unstubAllGlobals())

it("drafts a request that names what must not change", () => {
  const onAsk = vi.fn()
  render(view({ onAsk }))
  fireEvent.click(screen.getByRole("button", { name: "Use less filament" }))
  expect(onAsk).toHaveBeenCalledWith("Use less filament for this part. Keep its fit, outside size and holes the same.")
})

it("offers nothing on an archived part, a light part or one without a weight", () => {
  const archived = render(view({ onAsk: vi.fn(), archived: true }))
  expect(screen.queryByRole("button", { name: "Use less filament" })).toBeNull()
  archived.unmount()
  const light = render(view({ onAsk: vi.fn(), seed: { ...priced, grams: 0.6, weight: "0.6g" } }))
  expect(screen.queryByRole("button", { name: "Use less filament" })).toBeNull()
  light.unmount()
  render(view({ onAsk: vi.fn(), seed: { ...priced, kind: "slicer", grams: undefined } as SliceResult }))
  expect(screen.queryByRole("button", { name: "Use less filament" })).toBeNull()
})

it("copies the request where there is no chat, and shows it when copying is refused", async () => {
  const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("no"))
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } })
  render(view())
  fireEvent.click(screen.getByRole("button", { name: "Copy less filament request" }))
  fireEvent.click(await screen.findByRole("button", { name: "Request copied" }))
  expect(await screen.findByLabelText("Less filament request")).toHaveValue(
    "Use less filament for this part. Keep its fit, outside size and holes the same.",
  )
})
