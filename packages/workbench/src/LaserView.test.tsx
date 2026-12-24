import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, Part } from "./api"
import LaserView, { useLaser } from "./LaserView"

vi.mock("./live", () => ({ useLive: () => {} }))

const making: Making = {
  printed: 0,
  rows: [
    { how: "laser", name: "Bottom", letter: "A", count: 1, material: "1/8 in birch plywood" },
    { how: "laser", name: "Side", letter: "B", count: 2, material: "1/8 in birch plywood" },
  ],
}
const part = { id: "p", name: "box", title: null, params: [], overrides: {}, build: { id: "r", status: "ok", stats: { making } } } as unknown as Part
const stock = { material: "1/8 in birch plywood", thick: 3, said: "3", sheet: "300 × 300 mm", sheet_guess: false, measured: "3" as string | null, differs: false, kerf: "0.2", kerf_guess: true }
const sizes = { unit: "mm", laser: { name: "xTool P2", area: "600 × 305 mm", guess: false, program: "xTool Studio" as string | null, models: null as string[] | null }, stocks: [stock] }
const plan = {
  ...sizes,
  joined: true,
  pieces: [{ letter: "A", name: "Bottom", count: 1, size: "120.4 × 80", about: "120 × 80", material: stock.material, engraved: true }, { letter: "B", name: "Side", count: 2, size: "80 × 60", about: "80 × 60", material: stock.material, engraved: false }],
  sheets: [{ number: 1, thick: 3, material: stock.material, size: [300, 279], selected: "163.2 × 266.2 mm", notes: ["Side has a strip only 0.8 mm wide."], colors: [{ kind: "engrave", color: "#000000" }, { kind: "inside", color: "#FF0000" }, { kind: "outside", color: "#FF00FF" }], pieces: [{ letter: "A", path: "M0 0L10 0L10 10Z", engraved: "M1 1L2 1L2 2Z", box: [0, 0, 120, 80], label: [60, 40, 30] }] }],
}
let answers: Record<string, unknown>
let sent: { url: string; body: Record<string, unknown> }[]
const saved = vi.fn(async (_name: string, _blob: Blob) => {})

beforeEach(() => {
  sent = []
  saved.mockClear()
  answers = { "/laser": { plan }, "/laser/file": "<svg/>", "/sheets/size": { saved: true } }
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push({ url, body: JSON.parse(init.body) })
    const answer = answers[Object.keys(answers).sort((a, b) => b.length - a.length).find((tail) => url.endsWith(tail))!]
    return new Response(typeof answer === "string" ? answer : JSON.stringify(answer), { headers: { "Content-Disposition": 'attachment; filename="Box.svg"' } })
  })
})
afterEach(() => vi.unstubAllGlobals())

const onApply = vi.fn(async () => {})
const onAsk = vi.fn()
function Laser({ build = {} }: { build?: object }) {
  const mine = { ...part, build: { ...part.build, ...build } } as Part
  const laser = useLaser(mine, {}, true)
  return <LaserView part={mine} making={making} values={{}} building={false} laser={laser} shown={0} tabs={null} hardware={[]} savedHardware={null} save={saved} onApply={onApply} onAsk={onAsk} onDesign={() => {}} />
}
const card = () => screen.getByRole("complementary", { name: "Make" })

it("says what each color is, how big it should come out, and to stay with it", async () => {
  render(<Laser />)
  expect(await screen.findByText("Download laser file")).toBeEnabled()
  expect(card()).toHaveTextContent("Cut 3 piecesmmABottom120 × 80BSide ×280 × 60")
  expect(screen.getByRole("region", { name: "In xTool Studio" })).toHaveTextContent("Engravethe black shapesCut firstthe red linesCut lastthe magenta linesSet kerfto 0Check the size163.2 × 266.2 mm with all of it selected")
  expect(card()).toHaveTextContent("Side has a strip only 0.8 mm wide.")
  expect(card()).toHaveTextContent("Stay with the laser while it runs, with its venting on.")
  fireEvent.click(screen.getByText("Download laser file"))
  await vi.waitFor(() => expect(saved).toHaveBeenCalledWith("Box.svg", expect.anything()))
  expect(sent.at(-1)!.body).toMatchObject({ sheet: 1 })
})

it("lists only the colors the file has", async () => {
  answers["/laser"] = { plan: { ...plan, laser: { ...plan.laser, name: "Glowforge", program: null }, sheets: [{ ...plan.sheets[0], colors: [{ kind: "outside", color: "#FF00FF" }] }] } }
  render(<Laser />)
  expect(await screen.findByRole("region", { name: "In your laser’s program" })).toHaveTextContent(/^In your laser’s programCutthe magenta linesSet kerfto 0/)
})

it("offers the fit test while the cut is a guess, and keeps the number that fits", async () => {
  render(<Laser />)
  expect(await screen.findByText(/Cut the fit test, with its blue numbers scored/)).toBeInTheDocument()
  fireEvent.click(screen.getByText("Download fit test"))
  await vi.waitFor(() => expect(sent.find((one) => one.url.endsWith("/laser/file"))?.body).toMatchObject({ test: "1/8 in birch plywood" }))
  await vi.waitFor(() => expect(saved).toHaveBeenCalled())
  const box = within(card()).getByLabelText("Your laser cuts away")
  fireEvent.change(box, { target: { value: "0.15" } })
  fireEvent.blur(box)
  await vi.waitFor(() => expect(sent.find((one) => one.url.endsWith("/sheets/size"))?.body).toMatchObject({ kind: "kerf", size: "0.15 mm", material: "1/8 in birch plywood" }))
})

it("gives no file, no size and no fit test for a material that must not go in a laser", async () => {
  answers["/laser"] = { refused: ["nurb won’t make a laser file for PVC or vinyl."], ...sizes, stocks: [] }
  render(<Laser />)
  expect(await screen.findByText("nurb won’t make a laser file for PVC or vinyl.")).toBeInTheDocument()
  expect(screen.queryByText("Download laser file")).toBeNull()
  expect(screen.queryByText("Download fit test")).toBeNull()
  expect(within(card()).getByRole("region", { name: "Pieces" })).not.toHaveTextContent(/\d × \d/)
  fireEvent.click(screen.getByText("Sort it out in the chat"))
  expect(onAsk).toHaveBeenCalledWith(expect.stringContaining("What can I do instead?"))
})

const change = async (label: string, value: string) => {
  fireEvent.click(await within(card()).findByRole("button", { name: new RegExp(`^${label}: `) }))
  const box = within(card()).getByLabelText(label)
  fireEvent.change(box, { target: { value } })
  fireEvent.keyDown(box, { key: "Enter" })
}
const sizesSent = () => sent.filter((one) => one.url.endsWith("/sheets/size")).map((one) => one.body)

it("shows what it knows as text, and a click changes it in place", async () => {
  answers["/laser"] = { plan: { ...plan, stocks: [{ ...stock, kerf_guess: false }] } }
  render(<Laser />)
  await screen.findByText("Download laser file")
  expect(within(card()).queryByRole("textbox")).toBeNull()
  expect(within(card()).queryByRole("group")).toBeNull()
  await change("Sheet", "24 x 12 in")
  await vi.waitFor(() => expect(sizesSent()).toMatchObject([{ kind: "sheet", size: "24 x 12 in", material: stock.material }]))
  const thickness = within(card()).getByRole("button", { name: /^Thickness: 3 mm/ })
  await vi.waitFor(() => expect(thickness).toHaveAttribute("aria-disabled", "false"))
  fireEvent.click(thickness)
  fireEvent.change(within(card()).getByLabelText("Thickness"), { target: { value: "9" } })
  fireEvent.keyDown(within(card()).getByLabelText("Thickness"), { key: "Escape" })
  expect(within(card()).getByRole("button", { name: /^Thickness: 3 mm/ })).toHaveFocus()
  expect(sizesSent()).toHaveLength(1)
  fireEvent.click(within(card()).getByRole("button", { name: /^Your laser cuts away/ }))
  expect(within(card()).getByText("Download fit test")).toBeInTheDocument()
})

it("asks for one thing at a time, the thickness before the width of the cut", async () => {
  answers["/laser"] = { plan: { ...plan, stocks: [{ ...stock, measured: "3.2", differs: true }] } }
  const { unmount } = render(<Laser />)
  expect(await screen.findByRole("group", { name: "Yours is 3.2 mm thick" })).toHaveTextContent("These joints are drawn for 3 mm, so they won’t go together.")
  expect(within(card()).getAllByRole("group")).toHaveLength(1)
  expect(card()).toHaveTextContent("Your laser cuts away, a guess")
  fireEvent.click(screen.getByText("Use 3.2 mm"))
  await vi.waitFor(() => expect(sizesSent()).toMatchObject([{ kind: "thickness", size: "3.2 mm" }]))
  unmount()
  answers["/laser"] = { plan: { ...plan, stocks: [{ ...stock, measured: null }] } }
  render(<Laser />)
  expect(await screen.findByRole("group", { name: "How thick is it really?" })).toBeInTheDocument()
})

it("asks which laser it is before it gives a file", async () => {
  answers["/laser"] = { plan: { ...plan, laser: { name: null, area: "495 × 279 mm", guess: true, program: null, models: ["Glowforge", "xTool P2"] } } }
  render(<Laser />)
  expect(await screen.findByText("Download laser file")).toBeDisabled()
  expect(card()).toHaveTextContent("Laser cutterModel not known")
  expect(card()).not.toHaveTextContent("Set kerf")
  fireEvent.change(screen.getByLabelText("Width"), { target: { value: "400" } })
  fireEvent.change(screen.getByLabelText("Depth"), { target: { value: "300" } })
  fireEvent.keyDown(screen.getByLabelText("Depth"), { key: "Enter" })
  await vi.waitFor(() => expect(sizesSent()).toMatchObject([{ kind: "area", size: "400 x 300 mm" }]))
  await vi.waitFor(() => expect(screen.getByLabelText("Laser cutter model: not chosen")).toBeEnabled())
  fireEvent.click(screen.getByLabelText("Laser cutter model: not chosen"))
  fireEvent.keyDown(screen.getByRole("listbox"), { key: "p" })
  fireEvent.keyDown(screen.getByRole("listbox"), { key: "Enter" })
  await vi.waitFor(() => expect(sizesSent().at(-1)).toMatchObject({ kind: "model", size: "xTool P2", way: "laser", shown_in: "mm" }))
})

it("keeps only the machine and the pieces when the last change failed", async () => {
  render(<Laser build={{ status: "error" }} />)
  expect(await screen.findByRole("alert")).toHaveTextContent("The last change didn’t build. This list is for the design before it.")
  expect(await screen.findByText("Fix it in Design")).toBeEnabled()
  expect(card()).not.toHaveTextContent("Thickness")
  expect(screen.queryByText("Download laser file")).toBeNull()
})

it("says on one sheet that another needs a look", async () => {
  const acrylic = { ...stock, material: "3 mm acrylic", measured: "3.4", differs: true }
  answers["/laser"] = { plan: { ...plan, stocks: [{ ...stock, kerf_guess: false }, acrylic], sheets: [plan.sheets[0], { ...plan.sheets[0], number: 2, material: "3 mm acrylic" }] } }
  render(<Laser />)
  expect(await screen.findByText("Look at sheet 2 before you cut. Your 3 mm acrylic isn’t as thick as the design.")).toBeInTheDocument()
  expect(screen.queryByText("Yours is 3.4 mm thick")).toBeNull()
})

it("asks for the thickness of a refused design too, and shows why a size was not taken", async () => {
  answers["/laser"] = { refused: ["Side has a slot no wider than the laser’s own cut."], ...sizes, stocks: [{ ...stock, measured: null }] }
  const { unmount } = render(<Laser />)
  expect(await screen.findByRole("group", { name: "How thick is it really?" })).toBeInTheDocument()
  unmount()
  answers["/laser"] = { refused: ["No."], ...sizes, stocks: [] }
  render(<Laser />)
  await screen.findByText("No.")
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: "Add the unit." }), { status: 400 }))
  await change("Cutting area", "400")
  expect(await within(card()).findByRole("alert")).toBeInTheDocument()
})
