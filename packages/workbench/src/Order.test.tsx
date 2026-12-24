import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, OrderPiece, Part } from "./api"
import MakeView from "./Making"

vi.mock("./live", () => ({ useLive: () => {} }))
vi.mock("@nurb/ui", async (original) => ({ ...(await original<object>()), ViewerIsland: () => <div data-testid="viewer" /> }))

const making: Making = { printed: 0, rows: [{ how: "ordered", name: "Vise plate", count: 1, material: "3/16 in mild steel", size: [203.2, 203.2], thick: 4.76 }] }
const part = (status = "ok") => ({ id: "p", name: "vise_plate", title: null, params: [], overrides: {}, build: { id: "r", status, glb_url: "/v.glb", stats: { making } } }) as unknown as Part
const fine: OrderPiece = { name: "Vise plate", count: 1, material: "Mild steel", size: "8 × 8 in", thick: "3/16 in", notes: [], fits: ["SendCutSend", "OSH Cut"], wrong: [], other: [], unknown: ["OSH Cut doesn't publish how close a hole may be to an edge, so that isn't checked."], read: "23 Dec 2026" }
let answer: { unit: string; pieces: OrderPiece[] }
let sent: { url: string; body: Record<string, unknown> }[]
const save = vi.fn(async () => {})
const onAsk = vi.fn()
const onOpenLink = vi.fn()

beforeEach(() => {
  sent = []
  answer = { unit: "in", pieces: [fine] }
  vi.clearAllMocks()
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push({ url, body: JSON.parse(init.body) })
    return url.endsWith("/order/file") ? new Response("file", { headers: { "Content-Disposition": 'attachment; filename="Vise plate.dxf"' } }) : new Response(JSON.stringify(answer))
  })
})
afterEach(() => vi.unstubAllGlobals())

const show = (building = false) =>
  render(<MakeView part={part()} making={making} values={{ thick: 4 }} building={building} hardware={[]} savedHardware={null} save={save} onAsk={onAsk} onOpenLink={onOpenLink} onExport={async () => {}} onDesign={() => {}} />)
const card = () => screen.getByRole("complementary", { name: "Make" })

it("lists the piece, says who publishes limits it is inside of and when they were read, and hands over the file", async () => {
  show()
  fireEvent.click(await screen.findByText("Download DXF"))
  expect(card()).toHaveTextContent("Order thisVise plate×1Mild steel3/16 in thickSize8 × 8 in")
  expect(card()).toHaveTextContent("within what SendCutSend and OSH Cut publish, read 23 Dec 2026. Their sites check again when you upload.")
  expect(card()).toHaveTextContent("so that isn't checked.")
  expect(card()).toHaveTextContent("The file is in inches. Upload it at SendCutSend, OSH Cut or another cutting service. You order and pay there.")
  await vi.waitFor(() => expect(save).toHaveBeenCalledWith("Vise plate.dxf", expect.anything()))
  expect(sent.at(-1)).toMatchObject({ body: { name: "Vise plate", values: { thick: 4 } } })
  expect(sent.at(-1)!.body.paper).toBeUndefined()
})

it("prints it on the paper the person picked, and opens a service only on a click", async () => {
  show()
  fireEvent.click(await screen.findByText("A4"))
  fireEvent.click(screen.getByText("Print on paper"))
  await vi.waitFor(() => expect(sent.at(-1)!.body.paper).toBe("a4"))
  expect(sent.every((one) => one.url.includes("/order"))).toBe(true)
  fireEvent.click(within(card()).getByRole("link", { name: "SendCutSend" }))
  expect(onOpenLink).toHaveBeenCalledWith("https://sendcutsend.com")
})

it("says what is outside a limit and offers the chat, and never a check mark", async () => {
  const why = "The smallest hole is 0.062 in wide, and SendCutSend asks for at least 0.094 in in this thickness."
  answer.pieces = [{ ...fine, fits: [], wrong: [why] }]
  show()
  expect(await screen.findByText(why)).toBeInTheDocument()
  expect(card()).not.toHaveTextContent("within what")
  fireEvent.click(screen.getByText("Fix this in the chat"))
  expect(onAsk).toHaveBeenCalledWith(`Change Vise plate so a cutting service can make it. ${why}`)
})

it("has no file and no size when the piece can't be ordered", async () => {
  answer.pieces = [{ name: "Vise plate", count: 1, material: "Mild steel", refused: "nurb makes order files for flat pieces only, and this one isn't." }]
  show()
  expect(await screen.findByRole("alert")).toHaveTextContent("No file yet: nurb makes order files for flat pieces only")
  expect(screen.queryByText("Download DXF")).toBeNull()
  expect(screen.queryByText("Print on paper")).toBeNull()
  expect(card()).not.toHaveTextContent("Upload")
})

it("shows no size and no file of the shape before a change that is still building", async () => {
  show(true)
  expect(await screen.findByText("Checking it…")).toBeInTheDocument()
  await vi.waitFor(() => expect(sent).toHaveLength(1))
  expect(screen.queryByText("Download DXF")).toBeNull()
  expect(card()).not.toHaveTextContent("8 × 8")
})

it("says what several pieces share once, and gives each its own file", async () => {
  answer.pieces = [fine, { ...fine, name: "Arm", count: 2 }]
  render(<MakeView part={part()} making={{ printed: 0, rows: [making.rows[0], { ...making.rows[0], name: "Arm", count: 2 }] }} values={{}} building={false} hardware={[]} savedHardware={null} save={save} onAsk={onAsk} onOpenLink={onOpenLink} onExport={async () => {}} onDesign={() => {}} />)
  const files = await screen.findAllByText("Download DXF")
  expect(files).toHaveLength(2)
  expect(card().textContent!.match(/within what SendCutSend and OSH Cut publish/g)).toHaveLength(1)
  expect(card().textContent!.match(/isn't checked/g)).toHaveLength(1)
  expect(card()).toHaveTextContent("They are all within what")
  fireEvent.click(files[1])
  await vi.waitFor(() => expect(sent.at(-1)!.body.name).toBe("Arm"))
})
