import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { Invented } from "./api"
import PublishSystem from "./PublishSystem"
import SystemButton, { type SystemActions } from "./SystemButton"
import { partSaid } from "./SystemPart"
import { onlyItsPage, systemStanding, type Going, type SystemPart, type SystemPublication, type SystemWords } from "./systemPublishing"
import type { SiteProject } from "./publishing"

const part = (id: string, more: Partial<SystemPart> = {}): SystemPart => ({ id, title: id, say: "2 × 2 holes", why: null, ask: null, on: true, built: true, ...more })
const here = (more: Partial<SystemPublication> = {}): SystemPublication => ({ project: null, parts: {}, apart: [], new: [], rest: [], changed: [], whole: false, fits: [], theirs: null, going: null, down: false, ...more })
const up = { id: "s", state: "public", shown: true, latest: 1, waiting: null, refused: null, address: "https://nurb.app/@maya/cobble", list: { title: "Cobble", about: "", license: "CC-BY-4.0" }, versions: [] } as unknown as SiteProject

let parts: SystemPart[] = []
let words: SystemWords = {}
let asked: { path: string; body: Record<string, unknown> }[] = []
let lost: Record<string, string> = {}
let found: Record<string, string> = {}
let sizes: Record<string, string[]> = {}
let missing: Record<string, { what: string; why: string }[]> = {}
let invented: Invented | null = null
beforeEach(() => {
  parts = [part("Cup"), part("Tray"), part("Hook", { why: "One foot misses its hole.", ask: "Please fix the hook.", on: false })]
  words = { built: true, license: "CC-BY-4.0" }
  asked = []
  lost = {}
  found = {}
  sizes = {}
  missing = {}
  invented = null
  Element.prototype.scrollIntoView = () => {}
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const path = url.replace(/^.*\/publishing/, "")
    const body = init?.body ? JSON.parse(String(init.body)) : {}
    asked.push({ path, body })
    const say = (said: unknown, status = 200) => new Response(JSON.stringify(said), { status })
    if (path === "/words") return say({ found: [] })
    if (path === "/pack") return say({ stamp: "stamp" })
    if (path === "/ready") return lost[body.part] ? say({ error: lost[body.part] }, 422) : say({ id: body.part, files: [], fixed: null, exposed: found[body.part] ? [{ what: "email", text: found[body.part], where: "code" }] : [], notes: 0, sizes: sizes[body.part] ?? [], missing: missing[body.part] ?? [] })
    return say({ title: "Cobble", words, found: [], whole: "desk", facts: [], parts, first: [{ ...part("Tile"), test: false, said: { name: "Tile", say: null } }], buy: null, invented })
  })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const open = (publication: SystemPublication | null, onAsk = vi.fn(async () => {})) => {
  render(<PublishSystem projectId="p" state="1" by="Maya" publication={publication} thumb={() => null} onAsk={onAsk} onAgent={() => {}} onLeave={() => {}} />)
  return onAsk
}
const press = async (name: RegExp) => {
  const button = await waitFor(() => { const it = screen.getByRole("button", { name }) as HTMLButtonElement; expect(it.disabled).toBe(false); return it })
  fireEvent.click(button)
}

test("one yes is asked for all of it but what can't go, which stands in the list with its reason", async () => {
  const onAsk = open(null)
  const list = within(await screen.findByRole("list", { name: "Parts" }))
  expect((list.getByRole("checkbox", { name: "Hook" }) as HTMLInputElement).disabled).toBe(true)
  expect(list.getByText("One foot misses its hole.")).toBeTruthy()
  expect(screen.getByText("2 of 3 parts")).toBeTruthy()
  await press(/^Publish Cobble…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith({ parts: ["Cup", "Tray"], whole: true, stamp: "stamp" }))
})

test("one tick is for all parts, and what is out is neither made ready nor asked about", async () => {
  words = { ...words, out: ["Tray"] }
  const onAsk = open(null)
  const all = (await screen.findByRole("checkbox", { name: "All parts" })) as HTMLInputElement
  expect(all.indeterminate).toBe(true)
  await press(/^Publish Cobble…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith({ parts: ["Cup"], whole: true, stamp: "stamp" }))
  expect(asked.filter(({ path }) => path === "/ready").map(({ body }) => body.part)).toEqual(["Tile", "Cup"])
  fireEvent.click(all)
  expect(screen.getByText("2 of 3 parts")).toBeTruthy()
})

test("a part that can't be made ready stays here, and the others go", async () => {
  lost = { Cup: "This part doesn’t build any more." }
  const onAsk = open(null)
  await screen.findByText("This part doesn’t build any more.")
  await press(/^Publish Cobble…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith({ parts: ["Tray"], whole: true, stamp: "stamp" }))
})

test("with a new fit nobody can leave a part behind that is public", async () => {
  words = { ...words, out: ["Cup"] }
  const onAsk = open(here({ project: up, parts: { Cup: up, Tray: up }, changed: ["Cup", "Tray"], whole: true, fits: ["foot"] }))
  const cup = (await screen.findByRole("checkbox", { name: "Cup" })) as HTMLInputElement
  expect(cup.checked && cup.disabled).toBe(true)
  await press(/^Update the page…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith({ parts: ["Cup", "Tray"], whole: true, stamp: "stamp" }))
})

const actions = (): SystemActions => ({ open: vi.fn(), addNew: vi.fn(async () => {}), stop: vi.fn(async () => {}), takeDown: vi.fn(async () => {}), copy: vi.fn(async () => {}), visit: vi.fn(), write: vi.fn() })
const button = (publication: SystemPublication | null, does = actions(), trouble: string | null = null) => {
  render(<SystemButton publication={publication} title="Cobble" here={false} busy={null} trouble={trouble} thumb={() => null} whole={null} actions={does} />)
  return does
}

test("new parts are one press, and something changed opens the screen", () => {
  const first = button(here({ project: up, new: ["Cup", "Tray"] }))
  fireEvent.click(screen.getByRole("button", { name: "Publish 2 new parts…" }))
  expect(first.addNew).toHaveBeenCalled()
  cleanup()
  const then = button(here({ project: up, new: ["Cup"], changed: ["Tray"] }))
  fireEvent.click(screen.getByRole("button", { name: "Update the page…" }))
  expect(then.open).toHaveBeenCalled()
  expect(then.addNew).not.toHaveBeenCalled()
})

test("what didn't go can be tried again, and never locks the button", () => {
  const going: Going = { rows: [{ part: null, title: "Cobble", state: "public", why: null }, { part: "Cup", title: "Cup", state: "failed", why: "This is too big." }], left: 0, checking: 0 }
  const does = button(here({ project: up, going, rest: ["Cup"] }))
  fireEvent.click(screen.getByRole("button", { name: "Not everything went" }))
  expect(screen.getByRole("button", { name: "Take it down…" })).toBeTruthy()
  fireEvent.click(screen.getByRole("button", { name: "Try again" }))
  expect(does.open).toHaveBeenCalled()
})

test("something private in what everybody needs first is said too, and holds it up", async () => {
  found = { Tile: "me@example.com" }
  const onAsk = open(null)
  await screen.findByText("me@example.com")
  await press(/^Publish Cobble…/)
  expect(onAsk).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole("button", { name: "Leave it in" }))
  await press(/^Publish Cobble…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalled())
})

test("while it goes up it says how far, why it waits, and can be ended", () => {
  const going: Going = { rows: [{ part: null, title: "Cobble", state: "public", why: null }, { part: "Cup", title: "Cup", state: "next", why: null }, { part: "Tray", title: "Tray", state: "next", why: null }], left: 2, checking: 0 }
  const does = button(here({ project: up, going }), actions(), "No connection right now.")
  fireEvent.click(screen.getByRole("button", { name: /Publishing, 1 of 3/ }))
  expect(screen.getByText("1 of 3 are public")).toBeTruthy()
  expect(screen.getByRole("alert").textContent).toBe("No connection right now.")
  fireEvent.click(screen.getByRole("button", { name: "Don’t publish the rest" }))
  expect(does.stop).toHaveBeenCalled()
})

test("what still waits is not called public", () => {
  button(here({ project: up, parts: { Cup: up, Tray: { ...up, shown: false, latest: 0, waiting: { version: 1, state: "held" } as never } } }))
  fireEvent.click(screen.getByRole("button", { name: "Public" }))
  expect(screen.getByText("Cobble and 1 part. Everybody can see them. One more waits for a look.")).toBeTruthy()
})

test("a part goes to the page by itself while there is one, also one that was taken down", () => {
  const at = here({ project: up, new: ["Cup"], rest: ["Tray"], changed: ["Comb"] })
  expect(["Cup", "Tray", "Comb", "Dish"].map((one) => partSaid(at, one))).toEqual(["add", "add", "update", null])
  expect(partSaid(null, "Cup")).toBe(null)
  expect(partSaid(here({ project: up, new: ["Cup"], apart: ["Cup"] }), "Cup")).toBe(null)
})

test("once the site takes nothing new, only a page that is up is still there", () => {
  expect(onlyItsPage(here())).toBe(null)
  expect(systemStanding(onlyItsPage(here({ project: up, new: ["Cup"], changed: ["Tray"], whole: true })))).toBe("public")
})

test("whoever had the idea stands first, and once", async () => {
  invented = { by: "Ada Hoyt", link: "https://www.example.com/hexnest", label: "The video", license: "Hexnest has the MIT license, © 2023 Ada Hoyt" }
  words = { ...words, about: "Invented by Ada Hoyt.\n\nA drawer where everything has its place.\n\nVideo: example.com/hexnest" }
  open(null)
  const page = within(await screen.findByRole("region", { name: "Preview" }))
  expect((await page.findByText("Invented by Ada Hoyt.")).parentElement!.textContent).toBe("Invented by Ada Hoyt. The videoMaya started this page.")
  expect(page.getByText("The first set")).toBeTruthy()
  expect(within(screen.getByRole("region", { name: "Invented by" })).getByText("The video: example.com/hexnest")).toBeTruthy()
  fireEvent.click(screen.getByRole("button", { name: "Take it out here" }))
  expect((screen.getByLabelText("In your words") as HTMLTextAreaElement).value).toBe("A drawer where everything has its place.")
  expect(screen.queryByRole("button", { name: "Take it out here" })).toBe(null)
})

test("the sizes to choose from are on the page, and one that stays here says why", async () => {
  sizes = { Tile: ["4 × 4", "5 × 5"] }
  missing = { Tile: [{ what: "9 × 9", why: "It doesn’t fit on one bed of 256 × 256 mm." }] }
  open(null)
  const page = within(await screen.findByRole("region", { name: "Preview" }))
  expect(await page.findByText("5 × 5")).toBeTruthy()
  fireEvent.click(await screen.findByRole("button", { name: "Look at the files" }))
  expect(screen.getByText("Without 9 × 9. It doesn’t fit on one bed of 256 × 256 mm.")).toBeTruthy()
})
