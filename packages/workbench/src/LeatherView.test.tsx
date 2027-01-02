import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, Part } from "./api"
import LeatherView, { useLeather } from "./LeatherView"

vi.mock("./live", () => ({ useLive: () => {} }))

const making: Making = { printed: 0, rows: [{ how: "leather", name: "Back", letter: "A", count: 1, material: "bridle leather" }, { how: "bought", name: "Waxed thread, 0.8 mm, 2 m (7 ft)", count: 0 }] }
const part = { id: "p", name: "bag", title: null, params: [], overrides: {}, build: { id: "r", status: "ok", stats: { making } } } as unknown as Part
const piece = (letter: string, name: string, material: string) => ({ letter, name, count: 1, size: "220 × 160", about: "220 × 160", material, holes: 2, after: false })
const laid = (letter: string) => ({ letter, path: "M0 0L10 0L10 10Z", folds: "", holes: [[2, 2, 0.6]], box: [0, 0, 10, 10], label: [5, 5, 4] })
const plan = {
  unit: "mm", size: [100, 60], machines: {} as Record<string, unknown>,
  pieces: [piece("A", "Back", "bridle leather, 2 mm"), piece("B", "Gusset", "bridle leather, 1.6 mm"), piece("C", "Front", "bridle leather, 2 mm")], laid: [laid("A"), laid("B"), laid("C")],
}
let answer: unknown
let sent: Record<string, unknown>[]
const saved = vi.fn(async (_name: string, _blob: Blob) => {})

beforeEach(() => {
  sent = []
  answer = { plan }
  saved.mockClear()
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push(JSON.parse(init.body))
    return new Response(url.endsWith("/file") ? "%PDF" : JSON.stringify(answer), { headers: { "Content-Disposition": 'attachment; filename="Bag.pdf"' } })
  })
})
afterEach(() => vi.unstubAllGlobals())

function Leather() {
  const leather = useLeather(part, {}, true)
  return <LeatherView part={part} making={making} values={{}} building={false} leather={leather} tabs={null} hardware={[]} savedHardware={null} save={saved} onDesign={() => {}} />
}
const card = () => screen.getByRole("complementary", { name: "Make" })

it("puts each piece under the leather it is cut from", async () => {
  render(<Leather />)
  await screen.findByText("Download paper pattern")
  expect(card()).toHaveTextContent("Bridle leather, 2 mmABack220 × 160CFront220 × 160Bridle leather, 1.6 mmBGusset220 × 160")
})

it("saves the paper pattern, and offers a machine only when it is on their list", async () => {
  render(<Leather />)
  fireEvent.click(await screen.findByText("Download paper pattern"))
  await vi.waitFor(() => expect(saved).toHaveBeenCalledWith("Bag.pdf", expect.anything()))
  expect(sent.at(-1)).toMatchObject({ way: "paper", paper: "a4" })
  expect(screen.queryByText(/^Laser/)).toBeNull()
  expect(screen.getByText("For a die maker")).toBeInTheDocument()
})

it("saves every sheet for the laser, and says beside it which side goes down", async () => {
  answer = { plan: { ...plan, machines: { laser: { name: "Glowforge", sheets: 2 } } } }
  render(<Leather />)
  expect((await screen.findByText("Laser, 2 sheets")).closest("li")).toHaveTextContent("Lay the leather with its smooth side down.")
  fireEvent.click(screen.getByRole("button", { name: "Download the laser file" }))
  await vi.waitFor(() => expect(saved).toHaveBeenCalledTimes(2))
  expect(sent.slice(-2).map((one) => one.sheet)).toEqual([1, 2])
})

it("says why there is no laser file, and keeps the pattern", async () => {
  answer = { plan: { ...plan, machines: { laser: { refused: ["nurb won’t make a laser file for chrome-tanned leather."] } } } }
  render(<Leather />)
  expect(await screen.findByText(/chrome-tanned leather/)).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "Download the laser file" })).toBeNull()
  expect(screen.getByText("Download paper pattern")).toBeEnabled()
})
