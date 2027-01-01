import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import PublishButton, { type PublishActions } from "./PublishButton"
import PublishScreen from "./PublishScreen"
import type { PageVideo } from "./pageVideo"
import type { PublishFile } from "./api"
import type { Publication } from "./publishing"

let video: PageVideo = { state: "none" }
vi.mock("./pageVideo", () => ({ usePageVideo: ({ on, run }: { on: boolean; run: string | null }) => (on && run ? video : { state: "none" }) }))
let plan: object = { pictures: {} }
let packed: Record<string, unknown> = {}
const asked: string[] = []
let kept: Record<string, unknown> = {}
let asks: { where: string; what: string }[] = []
let scan: { names: (string | null)[]; paths: string[]; needed: boolean } | null = null
let lost: { what: string; why: string; in_make: boolean }[] = []
beforeEach(() => {
  asked.length = 0
  video = { state: "none" }
  plan = { pictures: {} }
  kept = {}
  asks = []
  lost = []
  scan = null
  Element.prototype.scrollIntoView = () => {}
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const path = url.replace(/^.*\/publishing/, "")
    asked.push(`${init?.method ?? "GET"} ${path}`)
    const say = (body: unknown) => new Response(JSON.stringify(body), { status: 200 })
    if (path === "/words" && init?.method === "PUT") {
      kept = JSON.parse(String(init.body))
      return say({ found: /555/.test(String(kept.about)) ? [{ what: "phone", text: "555-0134", where: "about" }] : [] })
    }
    if (path === "/words") return say({ title: "Hall bench", words: {}, found: [] })
    if (path === "" && scan) {
      const goes = JSON.parse(String(init?.body)).scan === "in"
      asked.push(goes ? "with the scan" : "without it")
      return say({ run_id: "r1", kind: goes || scan.needed ? "whole" : "fixed", size_mm: null, pieces: [], files: [], lost, design: [], notes: [], exposed: [], fixed: goes || scan.needed ? null : "They can print it, but not change it", buy: [], sources: [], asks, scan: { ...scan, in: goes } })
    }
    if (path === "") return say({ run_id: "r1", kind: "whole", size_mm: [700, 280, 420], pieces: [], files: [], lost, design: [], notes: [], exposed: [], fixed: null, buy: [], sources: [], asks })
    if (path === "/r1/plan") return say(plan)
    if (path === "/r1/pack") packed = JSON.parse(String(init?.body))
    if (path === "/r1/pack") return say({ mark: `mark of ${kept.title}` })
    return new Response("{}", { status: 404 })
  })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const open = (onAsk: (mark: string) => Promise<void>) =>
  render(<PublishScreen partId="p" picture={null} unit="in" by={null} publication={null} doing={null} onAsk={onAsk} onLeave={() => {}} />)
const publish = () => screen.getByRole("button", { name: /^(Publish…|Getting it ready)/ }) as HTMLButtonElement

test("nothing goes while something is open, and then it is what was typed last", async () => {
  const onAsk = vi.fn(async () => {})
  open(onAsk)
  await waitFor(() => expect(publish().disabled).toBe(false))
  fireEvent.click(publish())
  expect(onAsk).not.toHaveBeenCalled()
  screen.getByText("Two things are open: whether you built it, and what others may do with it.")
  fireEvent.click(screen.getByRole("button", { name: "Yes, I built it" }))
  fireEvent.click(screen.getByRole("radio", { name: /^Anything but selling it/ }))
  fireEvent.change(screen.getByLabelText("In your words"), { target: { value: "Questions? 555-0134" } })
  await screen.findByText(/There’s a phone number in here/)
  fireEvent.click(publish())
  expect(onAsk).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole("button", { name: "Take it out" }))
  await waitFor(() => screen.getByText(/nurb asks once more/))
  // Typed a moment before the press: it is kept before the list is made.
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Shoe bench" } })
  fireEvent.click(publish())
  await waitFor(() => expect(onAsk).toHaveBeenCalledWith("mark of Shoe bench"))
  expect(kept).toMatchObject({ title: "Shoe bench", about: "Questions?", built: true, license: "CC-BY-NC-4.0" })
  expect(asked.at(-1)).toBe("POST /r1/pack")
})

test("why it wasn't sent is said at the button, and everything typed is still there", async () => {
  open(async () => { throw { code: "too_many", says: "That's a lot for one day. Try again tomorrow." } })
  await waitFor(() => expect(publish().disabled).toBe(false))
  fireEvent.click(screen.getByRole("button", { name: "Not yet" }))
  fireEvent.click(screen.getByRole("radio", { name: /^Anything, also selling it/ }))
  fireEvent.click(publish())
  await screen.findByText("That's a lot for one day. Try again tomorrow.")
  expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Hall bench")
})

test("a design that asks others first says what to do, and only the agent hears the names in the code", async () => {
  asks = [{ where: "hook", what: "It uses os, which can do more than draw." }]
  const onAgent = vi.fn()
  render(<PublishScreen partId="p" picture={null} unit="in" by={null} publication={null} doing={null} onAsk={async () => {}} onAgent={onAgent} onLeave={() => {}} />)
  const link = await screen.findByRole("button", { name: "Ask your AI to change that" })
  expect(link.parentElement!.textContent).toBe("Others are asked before this opens, because its code can do more than draw a design. Ask your AI to change that, and it opens with one click.")
  fireEvent.click(link)
  expect(onAgent.mock.calls[0][0]).toContain("- hook: It uses os, which can do more than draw.")
})

const actions = () => ({ open: vi.fn(), openWithout: vi.fn(async () => {}), addScan: vi.fn(async () => {}), callOff: vi.fn(async () => {}), takeDown: vi.fn(async () => {}), copy: vi.fn(async () => {}), visit: vi.fn(), write: vi.fn(), sendLink: vi.fn(), shared: false, saveFiles: vi.fn(async () => {}), seen: vi.fn() }) satisfies PublishActions
const project = { id: "a", address: "https://nurb.app/@maya/hall-bench", state: "public" as const, shown: true, latest: 1, versions: [{ version: 1, on: "2026-12-12" }] }
const button = (publication: Publication | null, failure: { code: string; says: string } | null = null, assembles = false) => {
  const does = actions()
  render(<PublishButton publication={publication} failure={failure} here={false} says="Hall bench" assembles={assembles} actions={does} />)
  return does
}

test("the button opens the screen while nothing is public, and a card once something is", () => {
  const does = button(null)
  fireEvent.click(screen.getByRole("button", { name: "Publish…" }))
  expect(does.open).toHaveBeenCalled()
  fireEvent.click(screen.getByRole("button", { name: "More" }))
  fireEvent.click(screen.getByRole("button", { name: /^Send a link/ }))
  expect(does.sendLink).toHaveBeenCalled()
  cleanup()
  const up = button({ project })
  fireEvent.click(screen.getByRole("button", { name: "Public" }))
  screen.getByText("Public since December 12")
  fireEvent.click(screen.getByRole("button", { name: "Take it down…" }))
  expect([up.takeDown.mock.calls.length, up.open.mock.calls.length]).toEqual([1, 0])
})

test("a link that is out can be reached wherever the design stands", () => {
  const link = (publication: Publication | null, shared: boolean) => {
    cleanup()
    render(<PublishButton publication={publication} failure={null} here={false} says="Hall bench" assembles={false} actions={{ ...actions(), shared }} />)
    fireEvent.click(screen.queryByRole("button", { name: "More" }) ?? screen.getByRole("button"))
    return screen.queryByRole("button", { name: /^(Your shared link|Send a link)/ })?.textContent ?? null
  }
  const removed = { project: { ...project, state: "removed" as const, shown: false } }
  expect(link(null, true)).toBe("Your shared linkCopy it, update it or turn it off.")
  expect(link({ project }, false)).toBe("Send a link")
  expect(link({ project: { ...project, latest: 2, waiting: { version: 2, state: "checking" as const, mark: "m" } } } as Publication, true)).toBe("Your shared link")
  // Nobody is asked to hand around what nurb took away.
  expect([link(removed, false), link(removed, true)]).toEqual([null, "Your shared link"])
})

test("a page that nurb took down says why, and goes again without the photo", async () => {
  const does = button({ project: { ...project, state: "removed", shown: false, reason: { code: "child", where: "photos/1.jpg", say: "x" } } })
  fireEvent.click(screen.getByRole("button", { name: "Publish…" }))
  screen.getByText("The photo shows a child’s face. Leave that photo out and you can publish it again.")
  fireEvent.click(screen.getByRole("button", { name: "Publish without it" }))
  await waitFor(() => expect(does.openWithout).toHaveBeenCalledWith(0))
})

test("without internet it says that nothing was sent", () => {
  const does = button(null, { code: "offline", says: "x" })
  fireEvent.click(screen.getByRole("button", { name: "Publish…" }))
  screen.getByText("Not sent. You’re offline.")
  fireEvent.click(screen.getByRole("button", { name: "Try again" }))
  expect(does.seen).toHaveBeenCalled()
  expect(does.open).toHaveBeenCalled()
})

test("why it can't be pressed is said at the button, and in the page's empty part", async () => {
  const screenAt = (doing: { what: string; count: string | null } | null) => <PublishScreen partId="p" picture={null} unit="in" by={null} publication={null} doing={doing} onAsk={async () => {}} onLeave={() => {}} />
  const { rerender } = render(screenAt(null))
  expect([publish().textContent, publish().disabled]).toEqual(["Getting it ready", true])
  rerender(screenAt({ what: "Drawing the pieces", count: "4 of 6" }))
  expect(publish().textContent).toBe("Getting it ready, 4 of 6")
  screen.getByText("Drawing the pieces, 4 of 6")
  await waitFor(() => expect(publish().textContent).toBe("Publish…"))
  expect(publish().disabled).toBe(false)
  expect(screen.queryByText(/isn’t done yet/)).toBeNull()
})

test("a design that can't go says why under the button, with what to do", async () => {
  const before = fetch
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => (/\/publishing$/.test(String(url)) ? new Response(JSON.stringify({ error: "This design is 320 MB, and nurb.app takes up to 300 MB.", ask: "Make it smaller" }), { status: 409 }) : before(url, init)))
  const onAgent = vi.fn()
  render(<PublishScreen partId="p" picture={null} unit="in" by={null} publication={null} doing={null} onAsk={async () => {}} onAgent={onAgent} onLeave={() => {}} />)
  const why = await screen.findByText(/This design is 320 MB/)
  expect(why.closest("footer")!.contains(publish())).toBe(true)
  expect([publish().textContent, publish().disabled]).toEqual(["Publish…", true])
  fireEvent.click(screen.getByRole("button", { name: "Ask nurb to make it smaller" }))
  expect(onAgent).toHaveBeenCalledWith("Make it smaller")
})

test("a project whose steps can't go along says so at the button, and other missing files in the list", async () => {
  lost = [{ what: "Building steps", why: "It’s 48 MB, and nurb.app takes files of up to 40 MB.", in_make: false }, { what: "Laser files", why: "No laser yet.", in_make: false }]
  open(async () => {})
  const said = await screen.findByText("The PDF with the building steps doesn’t go along. It’s 48 MB, and nurb.app takes files of up to 40 MB.")
  expect(said.closest("footer")).toBe(publish().closest("footer"))
  expect(screen.getByText("There’s no file for").parentElement!.textContent).toBe("There’s no file forLaser files: No laser yet. ")
})

test("a video that isn't done never holds up publishing, and can be left out", async () => {
  plan = { pictures: {}, steps: [{ title: "Legs", picture: "legs" }] }
  video = { state: "making", done: 0.4 }
  const onAsk = vi.fn(async () => {})
  open(onAsk)
  await screen.findByText("Making it, 40%")
  fireEvent.click(screen.getByRole("button", { name: "Not yet" }))
  fireEvent.click(screen.getByRole("radio", { name: /^Anything, also selling it/ }))
  screen.getByText("The video isn’t done yet. If you publish it now, it goes without one.")
  fireEvent.click(publish())
  await waitFor(() => expect(onAsk).toHaveBeenCalled())
  expect(packed.without).toBe("late")
  fireEvent.click(screen.getByRole("button", { name: "Leave it out" }))
  screen.getByText("Left out. The page shows the picture.")
  await waitFor(() => expect(kept.video).toBe(false))
  fireEvent.click(screen.getByRole("button", { name: "Add the video" }))
  await screen.findByText("Making it, 40%")
})

test("a computer that is slow at it is asked first", async () => {
  plan = { pictures: {}, steps: [{ title: "Legs", picture: "legs" }] }
  const anyway = vi.fn()
  video = { state: "slow", minutes: 9, anyway }
  open(async () => {})
  await screen.findByText(/^Making it takes about 9 minutes on this computer/)
  fireEvent.click(screen.getByRole("button", { name: "Make it anyway" }))
  expect(anyway).toHaveBeenCalled()
})

test("a project of several pieces that an old nurb published without steps can get them and a video, and one piece can't", () => {
  // As the site tells it of one from 1.51: two pieces, a plan, and no file with steps.
  const old = { ...project, list: { title: "Drive stand", license: "CC-BY-4.0" as const, pieces: [{ name: "Base", count: 1 }, { name: "Disk", count: 1 }], files: ["design", "view", "picture", "3mf", "stl", "stl", "plan"].map((kind, n) => ({ path: `${n}`, kind, bytes: 1 })) as PublishFile[] } }
  const does = button({ project: old }, null, true)
  fireEvent.click(screen.getByRole("button", { name: "Public" }))
  fireEvent.click(screen.getByRole("button", { name: "Add steps and a video" }))
  expect(does.open).toHaveBeenCalled()
  cleanup()
  button({ project: old })
  fireEvent.click(screen.getByRole("button", { name: "Public" }))
  expect(screen.queryByRole("button", { name: /^Add/ })).toBeNull()
})

test("the video on the page plays when somebody asks for it, once, and the picture comes back", async () => {
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
  plan = { pictures: {}, steps: [{ title: "Legs", picture: "legs" }] }
  video = { state: "ready", light: "blob:light", dark: "blob:dark" }
  open(async () => {})
  await screen.findByText(/^People can play it on the page/)
  const page = screen.getByLabelText("The page")
  expect(page.querySelector("video")).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "Watch it go together" }))
  expect(page.querySelector("video")!.loop).toBe(false)
  screen.getByRole("button", { name: "Stop" })
  fireEvent.ended(page.querySelector("video")!)
  screen.getByRole("button", { name: "Watch it go together" })
  await waitFor(() => expect(page.querySelector("video")).toBeNull())
  fireEvent.click(screen.getByRole("button", { name: "Watch it go together" }))
  fireEvent.error(page.querySelector("video")!)
  screen.getByRole("button", { name: "It didn’t load. Try again" })
})

const mug = { names: ["mug"], paths: ["objects/mug.stl"], needed: false }
const pressed = (name: string) => screen.getByRole("button", { name }).getAttribute("aria-pressed")
const along = () => asked.filter((one) => /the scan|without it/.test(one))
const page = (scans: string[] | null): Publication => ({ project: { ...project, list: { title: "Mug holder", license: "CC-BY-4.0", kind: "whole", files: [] } } as unknown as Publication["project"], scans })
const update = (publication: Publication) => render(<PublishScreen partId="p" picture={null} unit="in" by={null} publication={publication} doing={null} onAsk={async () => {}} onLeave={() => {}} />)

test("a scan stays here until somebody leaves it in", async () => {
  scan = mug
  open(async () => {})
  await screen.findByText("They can print it, but not change it")
  expect([pressed("Leave it out"), pressed("Leave it in")]).toEqual(["true", "false"])
  expect(screen.getAllByText("Your scan of the mug")).toHaveLength(2) // the question, and what doesn't go along
  fireEvent.click(screen.getByRole("button", { name: "Leave it in" }))
  await screen.findByText("Everybody can open it")
  await screen.findByText("So they can change a copy of their own")
  expect(screen.getAllByText("Your scan of the mug")).toHaveLength(1)
  expect(along()).toEqual(["without it", "with the scan"])
})

test("a design that needs the scan waits for an answer, and can be drawn without it", async () => {
  scan = { names: [null], paths: ["objects/scan.stl"], needed: true }
  const onAgent = vi.fn()
  render(<PublishScreen partId="p" picture={null} unit="in" by={null} publication={null} doing={null} onAsk={async () => {}} onAgent={onAgent} onLeave={() => {}} />)
  await screen.findByText("The design can’t go along without it")
  expect(screen.queryByRole("button", { name: "Leave it out" })).toBeNull()
  expect(pressed("Leave it in")).toBe("false")
  await waitFor(() => expect(publish().disabled).toBe(false))
  fireEvent.click(publish())
  screen.getByText(/whether your scan may go along/)
  fireEvent.click(screen.getByRole("button", { name: "Ask nurb to draw it" }))
  expect(onAgent.mock.calls[0][0]).toContain("in place of the scan")
})

test("an update starts on what the page has, and only for the scans it has", async () => {
  scan = mug
  update(page(["objects/mug.stl"]))
  await screen.findByText("Everybody can open it")
  fireEvent.click(screen.getByRole("button", { name: "Leave it out" }))
  await screen.findByText("Versions you published before keep it.")
  cleanup()
  update(page(["objects/another.stl"]))
  await screen.findByText("The design is built from it")
  expect(pressed("Leave it out")).toBe("true")
  cleanup()
  update(page(null)) // nobody can tell, so it is asked
  await screen.findByText("The design is built from it")
  expect([pressed("Leave it out"), pressed("Leave it in")]).toEqual(["false", "false"])
})

test("a scan that was left out can be added from the button", async () => {
  const does = button({ project, scans: [], left_scan: true })
  fireEvent.click(screen.getByRole("button", { name: "Public" }))
  fireEvent.click(screen.getByRole("button", { name: "Add the scan…" }))
  expect(does.addScan).toHaveBeenCalled()
})
