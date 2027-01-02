import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { Invented } from "./api"
import type { Writer } from "./PartTexts"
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
let empty: string[] = []
let whole = "desk"
beforeEach(() => {
  parts = [part("Cup"), part("Tray"), part("Hook", { why: "One foot misses its hole.", ask: "Please fix the hook.", on: false })]
  words = { built: true, license: "CC-BY-4.0", read: true }
  asked = []
  lost = {}
  found = {}
  sizes = {}
  missing = {}
  invented = null
  empty = []
  whole = "desk"
  Element.prototype.scrollIntoView = () => {}
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const path = url.replace(/^.*\/publishing/, "")
    const body = init?.body ? JSON.parse(String(init.body)) : {}
    asked.push({ path, body })
    const say = (said: unknown, status = 200) => new Response(JSON.stringify(said), { status })
    if (path === "/words") return say({ found: [] })
    if (path === "/texts/seen") return say({})
    if (path === "/texts/asked") return say({ portions: (body.parts as string[]).map((id) => ({ parts: { [id.toLowerCase()]: id }, input: id })) })
    if (path.startsWith("/texts/")) return say({ found: /@/.test(body.about) ? [{ what: "email", text: "a@example.com", where: "about" }] : [] })
    if (path === "/pack") return say({ stamp: "stamp" })
    if (path === "/ready") return lost[body.part] ? say({ error: lost[body.part] }, 422) : say({ id: body.part, files: [], fixed: null, exposed: found[body.part] ? [{ what: "email", text: found[body.part], where: "code" }] : [], notes: 0, sizes: sizes[body.part] ?? [], missing: missing[body.part] ?? [] })
    return say({ title: "Cobble", words, found: [], whole, facts: [], parts, first: whole === "set" ? [] : [{ ...part("Tile"), test: false, said: { name: "Tile", say: null } }], buy: null, invented, empty })
  })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const open = (publication: SystemPublication | null, onAsk = vi.fn(async () => {}), writer?: Writer) => {
  render(<PublishSystem projectId="p" state="1" by="Maya" publication={publication} thumb={() => null} writer={writer} onAsk={onAsk} onAgent={() => {}} onLeave={() => {}} />)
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
  // Half set from the moment it is there, and not a little later.
  const first: boolean[] = []
  const watch = new MutationObserver(() => { const box = document.querySelector<HTMLInputElement>('[aria-label="All parts"]'); if (box) { first.push(box.indeterminate); watch.disconnect() } })
  watch.observe(document.body, { childList: true, subtree: true })
  const onAsk = open(null)
  const all = (await screen.findByRole("checkbox", { name: "All parts" })) as HTMLInputElement
  expect(first).toEqual([true])
  await press(/^Publish Cobble…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith({ parts: ["Cup"], whole: true, stamp: "stamp" }))
  expect(asked.filter(({ path }) => path === "/ready").map(({ body }) => body.part)).toEqual(["Tile", "Cup"])
  fireEvent.click(all)
  expect(screen.getByText("2 of 3 parts")).toBeTruthy()
})

test("a project with many designs is called that, and has nothing that only a system has", async () => {
  whole = "set"
  parts = [part("Brick", { say: "18 × 9 × 6 mm" }), part("Pallet")]
  words = { ...words, title: "Yard", out: ["Pallet"] }
  const onAsk = open(here({ parts: { Brick: { ...up, id: "b" } }, apart: ["Brick"] }))
  await screen.findByRole("list", { name: "Designs" })
  expect(screen.getByText("1 of 2 designs")).toBeTruthy()
  expect(screen.getByText("Public already. Its address stays.")).toBeTruthy()
  expect(screen.queryByText("Start here")).toBeNull()
  expect(screen.queryByText(/like somebody to make|A system by/)).toBeNull()
  expect(document.body.textContent).not.toMatch(/\bparts?\b/)
  await press(/^Publish Yard…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith({ parts: ["Brick"], whole: true, stamp: "stamp" }))
  cleanup()
  const button = (at: SystemPublication) => render(<SystemButton one="design" publication={at} title="Yard" here={false} busy={null} trouble={null} thumb={() => null} whole={null} actions={{} as SystemActions} />)
  button(here({ project: up, new: ["Pallet"] }))
  expect(screen.getByRole("button", { name: "Publish 1 new design…" })).toBeTruthy()
})

test("two parts are made ready at a time, and after a new build both are asked for again", async () => {
  const slow: (() => void)[] = []
  const answer = globalThis.fetch
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const got = await answer(url, init)
    if (url.endsWith("/ready")) await new Promise<void>((done) => slow.push(done))
    return got
  })
  const made = () => asked.filter(({ path }) => path === "/ready").map(({ body }) => body.part)
  const at = (state: string) => <PublishSystem projectId="p" state={state} by="Maya" publication={null} thumb={() => null} onAsk={async () => {}} onAgent={() => {}} onLeave={() => {}} />
  const { rerender } = render(at("1"))
  await waitFor(() => expect(made()).toEqual(["Tile", "Cup"]))
  rerender(at("2"))
  await waitFor(() => expect(made()).toEqual(["Tile", "Cup", "Tile", "Cup"]))
  await waitFor(() => expect(slow.length).toBe(4))
  slow.slice(0, 2).forEach((done) => done())
  await new Promise((done) => setTimeout(done, 30))
  expect(made().length, "the old answers count for nothing").toBe(4)
  slow.slice(2).forEach((done) => done())
  await waitFor(() => expect(made()).toEqual(["Tile", "Cup", "Tile", "Cup", "Tray"]))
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

const box = (name: RegExp) => within(screen.getByRole("list", { name: "Texts" })).getByRole("textbox", { name }) as HTMLTextAreaElement
const texts = () => asked.filter(({ path }) => /^\/texts\/(?!seen|asked)/.test(path)).map(({ path, body }) => [path.slice(7), body.about, body.drafted])

test("the first publish opens the texts once, and the next press asks", async () => {
  words = { ...words, read: undefined }
  const onAsk = open(null)
  await press(/^Publish Cobble…/)
  expect(await screen.findByText("What people read about each part")).toBeTruthy()
  expect(onAsk).not.toHaveBeenCalled()
  // Without an AI the boxes are there all the same.
  expect(screen.queryByRole("button", { name: /Write/ })).toBeNull()
  fireEvent.change(box(/^Cup/), { target: { value: "Holds a cup." } })
  await press(/^Publish Cobble…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalled())
  expect(texts()).toEqual([["Cup", "Holds a cup.", false]])
  expect(asked.findIndex(({ path }) => path === "/texts/Cup")).toBeLessThan(asked.findIndex(({ path }) => path === "/pack"))
})

test("one press fills the empty boxes, keeps what came when one fails, and never touches what somebody typed", async () => {
  parts = [part("Cup"), part("Tray"), part("Bowl", { about: "My own words." }), part("Hook")]
  let typed = false
  const writer: Writer = { write: vi.fn(async (input) => {
    if (input === "Tray") throw new Error("No answer came from Claude.")
    if (input === "Hook" && !typed) { typed = true; fireEvent.change(box(/^Hook/), { target: { value: "For coats." } }) }
    return { [input.toLowerCase()]: `Holds a ${input}.` }
  }) }
  open(null, undefined, writer)
  fireEvent.click(await screen.findByRole("radio", { name: "Texts" }))
  await press(/^Write the empty ones/)
  await screen.findByText(/couldn’t write the one for Tray\. No answer came from Claude\./)
  expect([box(/^Cup/).value, box(/^Tray/).value, box(/^Bowl/).value, box(/^Hook/).value]).toEqual(["Holds a Cup.", "", "My own words.", "For coats."])
  expect(writer.write).not.toHaveBeenCalledWith("Bowl")
  // Again asks for the missing one only.
  vi.mocked(writer.write).mockClear()
  vi.mocked(writer.write).mockResolvedValue({ tray: "Holds keys." })
  await press(/^Try again/)
  await waitFor(() => expect(box(/^Tray/).value).toBe("Holds keys."))
  expect(writer.write).toHaveBeenCalledTimes(1)
})

test("without a connected AI the button says so and opens where one is connected", async () => {
  const connect = vi.fn()
  open(null, undefined, { write: vi.fn(), connect })
  fireEvent.click(await screen.findByRole("radio", { name: "Texts" }))
  fireEvent.click(await screen.findByRole("button", { name: "Connect an AI to write them" }))
  expect(connect).toHaveBeenCalled()
  expect(box(/^Cup/).disabled).toBe(false)
})

test("a draft nobody has read holds the next update up once, and a private thing in a text too", async () => {
  parts = [part("Cup", { about: "Write to a@example.com", exposed: [{ what: "email", text: "a@example.com", where: "about" }], unseen: true })]
  const onAsk = open(here({ project: up, parts: { Cup: up }, texts: { Cup: "Holds a cup." } }))
  await press(/^Publish 1 changed part…|^Publish/)
  expect(await screen.findByText(/There’s an email address in here/)).toBeTruthy()
  await waitFor(() => expect(asked.some(({ path }) => path === "/texts/seen")).toBe(true))
  fireEvent.click(screen.getByRole("button", { name: "Leave it in" }))
  await press(/^Publish/)
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith({ parts: ["Cup"], whole: false, stamp: "stamp" }))
})

test("another text alone makes a public part one that goes up again", async () => {
  parts = [part("Cup", { about: "Holds a cup." }), part("Tray")]
  const onAsk = open(here({ project: up, parts: { Cup: up, Tray: up }, texts: { Cup: "Holds a cup.", Tray: "Holds keys." } }))
  fireEvent.click(await screen.findByRole("radio", { name: "Texts" }))
  expect(box(/^Tray/).value).toBe("Holds keys.")
  fireEvent.change(box(/^Tray/), { target: { value: "Holds keys and coins." } })
  await press(/^Publish 1/)
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith({ parts: ["Tray"], whole: false, stamp: "stamp" }))
})

test("an update with nothing to send says so, and has no empty list", async () => {
  parts = [part("Cup")]
  open(here({ project: up, parts: { Cup: up }, texts: { Cup: "" } }))
  expect(await screen.findByText("Nothing is different from the page yet.")).toBeTruthy()
  expect(screen.queryByText("0 of 0 parts")).toBeNull()
})

test("parts shown empty are offered to be drawn all at once, and one that stays home isn't among them", async () => {
  parts = [part("Hammer holder, up to 700 g"), part("Small bin, up to 500 g"), part("Rail")]
  empty = ["Small bin, up to 500 g", "Hammer holder, up to 700 g"]
  words = { ...words, out: ["Hammer holder, up to 700 g"] }
  const ask = vi.fn()
  render(<PublishSystem projectId="p" state="1" by="Maya" publication={null} thumb={() => null} onAsk={vi.fn()} onAgent={ask} onLeave={() => {}} />)
  expect(await screen.findByText("The small bin is shown empty.")).toBeTruthy()
  fireEvent.click(screen.getByRole("checkbox", { name: "Hammer holder, up to 700 g" }))
  expect(screen.getByText("2 parts are shown empty.")).toBeTruthy()
  fireEvent.click(screen.getByRole("button", { name: "Draw what goes in" }))
  expect(ask).toHaveBeenCalledWith("Draw what goes in “Hammer holder, up to 700 g” and “Small bin, up to 500 g”, for the pictures only and as one change. What can stay empty, like a bin, stays empty.")
})

test("nothing goes up while texts are still being written, and a list with gaps never looks finished", async () => {
  parts = [part("Cup"), part("Tray")]
  let answer!: (said: Record<string, string>) => void
  const writer: Writer = { write: vi.fn((input) => (input === "Cup" ? new Promise<Record<string, string>>((done) => { answer = done }) : Promise.reject(new Error("Grok says: You have hit your limit.")))) }
  const onAsk = open(null, undefined, writer)
  fireEvent.click(await screen.findByRole("radio", { name: "Texts" }))
  await press(/^Write them for me/)
  await press(/^Publish Cobble…/)
  expect(onAsk).not.toHaveBeenCalled()
  expect(screen.getByText("Still open: nurb is still writing the texts.")).toBeTruthy()
  fireEvent.click(screen.getByRole("radio", { name: "Phone" }))
  answer({ cup: "Holds a cup." })
  // They looked elsewhere meanwhile, so the next press shows them what is missing and why.
  await screen.findByText("Still open: nurb couldn’t write some of the texts.")
  await press(/^Publish Cobble…/)
  expect(await screen.findByText(/couldn’t write the one for Tray\. Grok says: You have hit your limit\./)).toBeTruthy()
  expect(onAsk).not.toHaveBeenCalled()
  await press(/^Publish Cobble…/)
  await waitFor(() => expect(onAsk).toHaveBeenCalled())
})

test("how many parts have no text stands there when the list is opened again", async () => {
  parts = [part("Cup", { about: "Holds a cup." }), part("Tray")]
  open(null)
  fireEvent.click(await screen.findByRole("radio", { name: "Texts" }))
  expect(screen.getByText("1 of 2 parts has no text yet. You can leave it empty.")).toBeTruthy()
})

test("many missing texts are counted, and each empty box says it", async () => {
  parts = ["Cup", "Tray", "Bowl", "Hook", "Rail"].map((id) => part(id))
  open(null, undefined, { write: vi.fn(async (input) => { if (input !== "Cup") throw new Error("Grok says: You have hit your limit."); return { cup: "Holds a cup." } }) })
  fireEvent.click(await screen.findByRole("radio", { name: "Texts" }))
  await press(/^Write them for me/)
  await screen.findByText("nurb couldn’t write 4 of the 5 texts. Grok says: You have hit your limit.")
  expect(screen.getAllByText("nurb couldn’t write this one.")).toHaveLength(4)
})
