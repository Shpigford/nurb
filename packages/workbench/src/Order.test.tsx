import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, OrderPiece, Part } from "./api"
import OrderView, { useOrder } from "./Order"

vi.mock("./live", () => ({ useLive: () => {} }))
vi.mock("@nurb/ui", async (original) => ({ ...(await original<object>()), ViewerIsland: ({ glbUrl }: { glbUrl: string }) => <div data-testid="viewer" data-glb={glbUrl} /> }))

const plate = { how: "ordered" as const, name: "Vise plate", count: 1, material: "3/16 in mild steel", size: [203.2, 203.2], thick: 4.76 }
const part = (making: Making, status: string) => ({ id: "p", name: "vise_plate", title: null, params: [], overrides: {}, build: { id: "r", status, glb_url: "/v.glb", stats: { making } } }) as unknown as Part
const unknown = "How close holes sit to edges and each other."
const fine: OrderPiece = {
  name: "Vise plate", count: 1, material: "Mild steel", size: "8 × 8 in", about: "8 × 8", thick: "3/16 in", notes: [], fits: ["SendCutSend", "OSH Cut"], wrong: [], other: [], unknown: ["x"], read: "23 Dec 2026", read_on: "2026-12-23",
  answers: [{ is: "fits", service: "SendCutSend", text: "" }, { is: "fits", service: "OSH Cut", text: "" }, { is: "unknown", service: "OSH Cut", text: unknown }],
}
const guard: OrderPiece = { ...fine, name: "Chip guard", material: "Polycarbonate", thick: "0.22 in", size: "12 × 8 in", about: "12 × 8", answers: [{ is: "fits", service: "SendCutSend", text: "" }, { is: "unlisted", service: "OSH Cut", text: "OSH Cut doesn't list polycarbonate." }] }
let answer: { unit: string; pieces: OrderPiece[]; glb_url: string } | null
let sent: { url: string; body: Record<string, unknown> }[]
let left: string | null
const save = vi.fn(async (_name: string, _blob: Blob) => {})
const onAsk = vi.fn()
const onOpenLink = vi.fn()

beforeEach(() => {
  sent = []
  left = null
  answer = { unit: "in", pieces: [fine], glb_url: "/api/parts/p/order/r.glb" }
  vi.clearAllMocks()
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    const body = JSON.parse(init.body)
    sent.push({ url, body })
    if (url.endsWith("/order/file")) return new Response("file", { headers: { "Content-Disposition": `attachment; filename="${body.name ?? "All"}.${body.paper ? "pdf" : "dxf"}"`, ...(left ? { "X-Nurb-Left-Out": encodeURIComponent(left) } : {}) } })
    return answer ? new Response(JSON.stringify(answer)) : new Response(JSON.stringify({ error: "The engine is busy." }), { status: 500 })
  })
})
afterEach(() => vi.unstubAllGlobals())

function Order({ rows = [plate], building = false, status = "ok", alone = true }: { rows?: Making["rows"]; building?: boolean; status?: string; alone?: boolean }) {
  const making = { printed: 0, rows }
  const of = part(making, status)
  const order = useOrder(of, { thick: 4 }, true)
  return <OrderView part={of} making={making} values={{ thick: 4 }} building={building} order={order} alone={alone} tabs={null} hardware={[]} savedHardware={null} save={save} onAsk={onAsk} onOpenLink={onOpenLink} onDesign={() => {}} />
}
const card = () => screen.getByRole("complementary", { name: "Make" })
/** What somebody reads who only reads the bold words. */
const bold = () => within(screen.getByRole("region", { name: "Checks" })).getAllByRole("heading").map((one) => one.textContent)

it("says what was checked, against whom and when, and what was not, and hands over the file", async () => {
  render(<Order />)
  fireEvent.click(await screen.findByText("Download DXF"))
  expect(card()).toHaveTextContent("A cutting serviceYou order and pay on their site")
  expect(card()).toHaveTextContent("Order 1 pieceinMild steel, 3/16 inVise plate8 × 8")
  expect(card()).toHaveTextContent("Shape, size and thickness, against the limits nurb read on Dec 23, 2026. Their sites check again.")
  expect(bold()).toEqual(["Checked for you", "Inside SendCutSend’s limits", "Inside OSH Cut’s limits", "Not checked"])
  expect(card()).toHaveTextContent(`${unknown} OSH Cut doesn’t publish a limit.`)
  expect(card()).toHaveTextContent("Go toSendCutSend, OSH Cut or another serviceUploadthe DXF, in inchesPickMild steel, 3/16 inCheck the size8 × 8 in")
  expect(screen.getByTestId("viewer").dataset.glb).toContain("/order/r.glb")
  await waitFor(() => expect(save).toHaveBeenCalledWith("Vise plate.dxf", expect.anything()))
  expect(sent.at(-1)!.body).toEqual({ name: "Vise plate", values: { thick: 4 } })
})

it("prints it on the paper the person picked, and opens a service only on a click", async () => {
  render(<Order />)
  fireEvent.click(await screen.findByText("Use A4"))
  fireEvent.click(screen.getByText("Print on paper"))
  await waitFor(() => expect(sent.at(-1)!.body).toMatchObject({ paper: "a4", name: "Vise plate" }))
  expect(sent.every((one) => one.url.includes("/order"))).toBe(true)
  fireEvent.click(await screen.findByText("Use US Letter"))
  fireEvent.click(within(card()).getByRole("link", { name: "SendCutSend" }))
  expect(onOpenLink).toHaveBeenCalledWith("https://sendcutsend.com")
})

it("puts what is outside a limit first, still gives the file, and doesn't send anybody to that service", async () => {
  const why = "The smallest hole is 0.062 in wide, and SendCutSend asks for at least 0.094 in at this thickness."
  answer!.pieces = [{ ...fine, fits: ["OSH Cut"], wrong: [why], answers: [{ is: "wrong", service: "SendCutSend", text: why }, ...fine.answers!.slice(1)] }]
  render(<Order />)
  expect(await screen.findByText(why)).toBeInTheDocument()
  expect(bold()).toEqual(["Checked for you", "Outside SendCutSend’s limits", "Inside OSH Cut’s limits", "Not checked"])
  expect(screen.queryByRole("link", { name: "SendCutSend" })).toBeNull()
  expect(screen.getByRole("link", { name: "OSH Cut" })).toBeInTheDocument()
  expect(screen.getByText("Download DXF")).toBeEnabled()
  fireEvent.click(screen.getByText("Fix this in the chat"))
  expect(onAsk).toHaveBeenCalledWith(`Change Vise plate so a cutting service can make it. ${why}`)
})

it("says that nothing is checked when nobody has limits, and names no service", async () => {
  answer!.pieces = [{ ...fine, material: "Granite", fits: [], answers: [{ is: "no_limits", service: null, text: "granite" }] }]
  render(<Order />)
  expect(await screen.findByText("nurb has no limits for granite")).toBeInTheDocument()
  expect(bold()).toEqual(["Nothing is checked", "nurb has no limits for granite"])
  expect(card()).toHaveTextContent("Ask the service you choose if it can cut this before you order.")
  expect(card()).not.toHaveTextContent(/limits nurb read|Go to|Inside/)
})

it("doesn't say the shape was checked when nobody lists the material, and names only the piece it is about", async () => {
  const unlisted = (service: string) => ({ is: "unlisted" as const, service, text: `${service} doesn't list it 1-1/2 in thick.` })
  answer!.pieces = [{ ...fine, fits: [], wrong: ["x"], answers: [unlisted("SendCutSend"), unlisted("OSH Cut")] }]
  const { unmount } = render(<Order />)
  expect(await screen.findByText(/Only the material and thickness, against the limits nurb read on Dec 23, 2026/)).toBeInTheDocument()
  expect(card()).not.toHaveTextContent("Shape")
  unmount()
  answer!.pieces = [{ ...fine, name: "Good", answers: [fine.answers![1], unlisted("SendCutSend")] }, { ...fine, name: "Bad", answers: [{ is: "wrong", service: "OSH Cut", text: "Too small." }, unlisted("SendCutSend")], wrong: ["x"] }]
  render(<Order rows={[{ ...plate, name: "Good" }, { ...plate, name: "Bad" }]} />)
  await screen.findByText("Too small.")
  expect(bold().slice(1)).toEqual(["Outside OSH Cut’s limits: Bad", "Not on SendCutSend’s list: Bad", "Inside OSH Cut’s limits: Good", "Not on SendCutSend’s list: Good"])
  expect(card()).toHaveTextContent("Check the sizeGood 8 × 8 in Bad 8 × 8 in")
})

it("has no file and no size when the piece can't be ordered", async () => {
  answer!.pieces = [{ name: "Vise plate", count: 1, material: "Mild steel", short: "Its edges aren’t square", refused: "nurb makes order files for flat pieces only, and this one has a slanted edge." }]
  render(<Order />)
  expect(await screen.findByRole("region", { name: "No file yet" })).toHaveTextContent("Its edges aren’t squarenurb makes order files for flat pieces only")
  expect(screen.queryByText(/Download/)).toBeNull()
  expect(screen.queryByText("Print on paper")).toBeNull()
  expect(card()).not.toHaveTextContent(/Upload|Checked/)
  fireEvent.click(screen.getByText("Fix this in the chat"))
  expect(onAsk).toHaveBeenCalledWith(expect.stringContaining("Fix Vise plate so I can order it. nurb makes"))
})

it("shows no size and no file of the shape before a change that is still building", async () => {
  render(<Order building />)
  expect(await screen.findByText("Checking it…")).toBeInTheDocument()
  await waitFor(() => expect(sent).toHaveLength(1))
  expect(screen.getByText("Download DXF")).toBeDisabled()
  expect(card()).not.toHaveTextContent("8 × 8")
})

it("says that nothing was checked when the checks don't load, and tries again", async () => {
  answer = null
  render(<Order />)
  const again = await screen.findByText("Try again")
  expect(bold()).toEqual(["Not checked", "The checks did not load"])
  expect(screen.getByText("Download DXF")).toBeDisabled()
  answer = { unit: "in", pieces: [fine], glb_url: "/x.glb" }
  fireEvent.click(again)
  await waitFor(() => expect(bold()[0]).toBe("Checked for you"))
  expect(sent).toHaveLength(2)
})

it("names the pieces a line is about when it isn't all of them, and saves every file with one click", async () => {
  answer!.pieces = [fine, guard]
  left = "Chip guard would take 50 pages."
  render(<Order rows={[plate, { ...plate, name: "Chip guard" }]} />)
  fireEvent.click(await screen.findByText("Download 2 DXF files"))
  expect(bold()).toEqual(["Checked for you", "Inside SendCutSend’s limits", "Inside OSH Cut’s limits: Vise plate", "Not on OSH Cut’s list: Chip guard", "Not checked, on Vise plate"])
  expect(card()).toHaveTextContent("Uploadboth DXF files, in inchesVise plateMild steel, 3/16 in, ×1 8 × 8 inChip guardPolycarbonate, 0.22 in, ×1 12 × 8 in")
  await waitFor(() => expect(save.mock.calls.map(([name]) => name)).toEqual(["Vise plate.dxf", "Chip guard.dxf"]))
  fireEvent.click(await screen.findByText("Print on paper"))
  await waitFor(() => expect(sent.at(-1)!.body.paper).toBeTruthy())
  expect(sent.at(-1)!.body.name).toBeUndefined()
})

it("still gives the files of the other pieces when one has none", async () => {
  answer!.pieces = [fine, { name: "Bracket", count: 2, material: "Aluminum", short: "It isn’t a flat piece", refused: "It bends." }]
  render(<Order rows={[plate, { ...plate, name: "Bracket", count: 2 }]} />)
  expect(await screen.findByText("Bracket: it isn’t a flat piece")).toBeInTheDocument()
  expect(bold()).toContain("Inside SendCutSend’s limits")
  expect(screen.getByText("Download DXF")).toBeEnabled()
  expect(card()).toHaveTextContent("Order 3 pieces")
})

it("asks for the countersink under the piece, and says how many to order", async () => {
  answer!.pieces = [{ ...fine, count: 4, notes: ["4 holes have a countersink."] }]
  render(<Order />)
  expect(within(await screen.findByRole("region", { name: "Pieces" })).getByText("4 holes have a countersink.")).toBeInTheDocument()
  expect(card()).toHaveTextContent("How many4")
})

it("has the list of what to buy only when no sheet has it", async () => {
  const rows = [plate, { how: "bought" as const, name: "M6 bolt", count: 4 }]
  const { rerender } = render(<Order rows={rows} />)
  expect(await screen.findByRole("region", { name: "Buy" })).toHaveTextContent("M6 bolt×4")
  rerender(<Order rows={rows} alone={false} />)
  expect(screen.queryByRole("region", { name: "Buy" })).toBeNull()
})
