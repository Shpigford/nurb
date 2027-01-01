import { expect, test } from "vitest"
import type { LibraryPart } from "./api"
import type { Publication, SiteProject } from "./publishing"
import { buildSaid, couldPublish, goesOnPage, lineOf, madeLine, madeSaid, markOf, midSentence, pageHas, printedLately, projectMark, realSaid, type Build, type Made, type OwnProject } from "./mine"

const assertSame = (is: unknown, wanted: unknown) => expect(is).toEqual(wanted)
const at = (project: Partial<SiteProject>, changed = false): Publication => ({ project: { id: "a", address: null, state: "public", shown: true, latest: 1, waiting: null, ...project }, changed })

test("a card says Public only while others can see the design", () => {
  assertSame(markOf(at({})), { says: "Public", seen: true })
  assertSame(markOf(at({}, true)), { says: "Public, older version", seen: true })
  // The new version is still being looked at, so what others see is the old one.
  assertSame(markOf(at({ waiting: { version: 2, state: "checking" } })), { says: "Public, older version", seen: true })
  assertSame(markOf(at({ state: "new", shown: false, latest: 0, waiting: { version: 1, state: "checking" } })), { says: "Being checked", seen: false })
  assertSame(markOf(at({ state: "new", shown: false, latest: 0, waiting: { version: 1, state: "held" } })), { says: "Waiting for a look", seen: false })
  assertSame(markOf(at({ state: "new", shown: false, latest: 0, waiting: { version: 1, state: "draft" } })), undefined)
  assertSame(markOf(at({ state: "hidden", shown: false })), undefined)
  assertSame(markOf(undefined), undefined)
})

test("a project's card says how much of it others can see", () => {
  const up = { says: "Public", seen: true }, older = { says: "Public, older version", seen: true }, waits = { says: "Being checked", seen: false }
  const lamp = { id: "lamp" }, foot = { id: "foot", assembly: "lamp" }, hook = { id: "hook" }
  assertSame(projectMark([lamp, foot], { lamp: up }), up)
  assertSame(projectMark([lamp, foot, hook], { lamp: up }), { says: "1 public", seen: true })
  assertSame(projectMark([lamp, hook], { lamp: up, hook: older }), older)
  assertSame(projectMark([lamp, hook], { hook: waits }), waits)
  assertSame(projectMark([lamp, hook], {}), undefined)
})

test("Profile says since when", () => {
  const one = (more: object) => ({ ...at({}), part: null, title: "Tea chest", picture: null, photo: false, on: "2026-11-18", ...more }) as OwnProject
  assertSame(lineOf(one({})), "Public since November 18")
  assertSame(lineOf(one({ changed: true })), "Public, older version")
  assertSame(lineOf(one(at({ state: "hidden", shown: false }))), "Nobody can see it right now")
})

test("what others made is said as a sentence", () => {
  const said = (title: string, more: Partial<Build> = {}) => buildSaid({ id: "b", by: { name: "ruth", shown: "Ruth Adair" }, how: "worked", note: "The boots fit.", photo: null, on: "2026-12-20", project: { id: "a", title, address: null }, ...more })
  assertSame(said("Hall bench"), { title: "Ruth Adair built your Hall bench", note: "The boots fit." })
  assertSame(said("Raspberry Pi case").title, "Ruth Adair built your Raspberry Pi case")
  assertSame(said("Bag hooks", { how: "didnt", by: { name: "tom", shown: "" }, note: "" }), { title: "tom tried your Bag hooks", note: "It didn’t work." })
})

test("what they built themselves says whose it is, and what others can see of it", () => {
  const made = (more: object = {}, project: object = {}) => madeSaid({ id: "b", how: "worked", note: "", photo: null, on: "2026-12-20", state: "public", waiting: null, ...more, project: { id: "a", title: "Bag hooks", address: "https://x", by: { name: "tom", shown: "Tom Brandt" }, ...project } } as Made, "maya")
  assertSame(made(), { title: "Bag hooks", lines: ["You built it, Tom Brandt designed it"], note: "", seen: true, own: false })
  assertSame(made({}, { by: { name: "maya", shown: "Maya" } }).title, "You built your Bag hooks")
  assertSame(made({ how: "didnt", note: "It broke." }), { title: "Bag hooks", lines: ["You tried it, Tom Brandt designed it"], note: "It didn’t work. It broke.", seen: true, own: false })
  assertSame(made({ state: "new", waiting: { state: "held" } }).lines[1], "Waiting for a look")
  assertSame(made({ waiting: { state: "checking" } }).lines[1], "Your change is being checked")
  // A project that is gone has no title, and somebody who left has no name.
  assertSame(made({}, { title: null, address: null, by: { name: null, shown: "" } }), { title: "You built something that isn’t public anymore", lines: [], note: "", seen: false, own: false })
  assertSame(made({}, { by: { name: null, shown: "" } }).lines, ["You built it"])
})

test("only a finished design of their own is offered for the page, the last built first", () => {
  const part = (id: string, day: string, more: object = {}) => ({ id, name: id, project_id: `p-${id}`, project_name: "new", build: { status: "ok", started_at: day, finished_at: day }, ...more }) as unknown as LibraryPart
  const parts = [part("old", "2026-10-01"), part("theirs", "2026-12-20", { opened: true }), part("piece", "2026-12-20", { assembly: "x" }), part("away", "2026-12-20", { archived: true }), part("draft", "2026-12-20", { source: null }), part("broken", "2026-12-20", { build: { status: "ok", passed: false, started_at: "2026-12-20", finished_at: "2026-12-20" } }), part("new", "2026-12-01"), part("beside", "2026-12-02", { project_id: "p-new" }), part("b", "2026-11-01"), part("c", "2026-10-20")]
  assertSame(couldPublish(parts).map(({ id }) => id), ["new", "b", "c", "old"])
})

test("what they made for real comes first, and says so", () => {
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString()
  const part = (id: string, more: object) => ({ id, name: id, project_id: id, project_name: id, build: { status: "ok", started_at: day(1), finished_at: day(1) }, ...more }) as unknown as LibraryPart
  const bench = part("bench", { finished: { steps: { count: 4, on: day(9) } } })
  const bowl = part("bowl", { finished: { printed: day(2) } })
  assertSame(couldPublish([part("a", {}), bench, bowl]).map(({ id }) => id), ["bowl", "bench", "a"])
  assertSame([bench, bowl, part("a", {})].map(madeLine), ["All 4 steps done", "Printed 2d ago", "Built 1d ago"])
  assertSame([printedLately(day(2)), printedLately(day(8)), printedLately(undefined)], [true, false, false])
})

test("an empty profile says of the design what is true of it", () => {
  const ago = (days: number) => new Date(Date.now() - days * 86_400_000 - 1000).toISOString()
  assertSame(["Hall bench", "LED lamp"].map(midSentence), ["hall bench", "LED lamp"])
  assertSame([realSaid({}), realSaid({ finished: { steps: { count: 4, on: ago(1) } } }), realSaid({ finished: { steps: { count: 4, on: ago(9) }, printed: ago(3) } })], ["", "You finished its last step yesterday. ", "You printed it 3 days ago. "])
  const has = (stats: object) => pageHas({ build: { stats } } as never)
  assertSame([has({}), has({ assembles: true }), has({ assembles: true, making: { rows: [{ how: "sheet" }] } })], [", with the files", ", with the steps and the files", ", with the cut list, the steps and the files"])
})

test("the question names only what would be on the page", () => {
  const of = (making?: object) => goesOnPage({ build: { stats: { making } } } as never, "steps")
  assertSame(of({ rows: [{ how: "sheet" }], printed: 0 }), ", the cut list and the steps")
  assertSame(of(), ", the print files and the steps")
  assertSame(of({ rows: [{ how: "ordered" }], printed: 0 }), " and the steps")
})
