import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Part } from "./api"
import { SendToOrigin } from "./SendToOrigin"

const part = { id: "p", name: "stool" } as Part
const files = [1, 2].map((number) => ({ number, sheet: 1, letter: "AB"[number - 1], count: 1, cuts: [] }))
let sticks: object[]
let sent: [string, unknown][]
const save = vi.fn(async (name: string, _blob: Blob) => `/Users/me/Downloads/${name}`)
const onOpenLink = vi.fn()

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  sticks = []
  sent = []
  save.mockClear()
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string }) => {
    if (url.endsWith("/api/sticks")) return new Response(JSON.stringify({ sticks }))
    sent.push([url, JSON.parse(init!.body!)])
    return url.endsWith("/cnc/stick") ? new Response(JSON.stringify({ stick: "MINE", files: 2 })) : new Response("<svg/>", { headers: { "Content-Disposition": `attachment; filename="${sent.length}.svg"` } })
  })
  render(<SendToOrigin off={false} part={part} values={{}} files={files} save={save} onOpenLink={onOpenLink} />)
})
afterEach(() => vi.unstubAllGlobals())
const open = () => fireEvent.click(screen.getByText("Send to Shaper Origin"))

it("saves every file on the stick that is plugged in, and says what to tap on the tool", async () => {
  sticks = [{ path: "/Volumes/MINE", name: "MINE", fat: true, read_only: false }]
  open()
  fireEvent.click(await screen.findByText("Save all 2 files"))
  expect(await screen.findByRole("status")).toHaveTextContent("Saved on MINE. Eject it and plug it into Origin. There, tap Design, Import, USB.")
  expect(sent).toEqual([["/api/parts/p/cnc/stick", { values: {}, stick: "/Volumes/MINE" }]])
})

it("says why a stick won't do", async () => {
  sticks = [{ path: "/Volumes/BIG", name: "BIG", fat: false, read_only: false }]
  open()
  expect(await screen.findByText(/BIG is formatted as exFAT, and Origin reads only FAT32/)).toBeInTheDocument()
  expect(screen.queryByText("Save all 2 files")).toBeNull()
})

it("saves the files and opens the person's own page at Shaper", async () => {
  sticks = []
  open()
  fireEvent.click(screen.getByText("Save and open"))
  expect(await screen.findByRole("status")).toHaveTextContent("Saved in /Users/me/Downloads. On Shaper’s page, sign in and upload them to My Files.")
  expect(save).toHaveBeenCalledTimes(2)
  expect(onOpenLink).toHaveBeenCalledWith("https://hub.shapertools.com/cloud")
})
