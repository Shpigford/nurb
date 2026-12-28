import { expect, test } from "vitest"
import type { LibraryPart } from "./api"
import type { Publication, SiteProject } from "./publishing"
import { buildSaid, couldPublish, lineOf, markOf, type Build, type OwnProject } from "./mine"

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

test("My page says since when", () => {
  const one = (more: object) => ({ ...at({}), part: null, title: "Tea chest", picture: null, photo: false, on: "2026-11-18", ...more }) as OwnProject
  assertSame(lineOf(one({})), "Public since November 18")
  assertSame(lineOf(one({ changed: true })), "Public, older version")
  assertSame(lineOf(one(at({ state: "hidden", shown: false }))), "Nobody can see it right now")
})

test("what others made is said as a sentence", () => {
  const said = (title: string, more: Partial<Build> = {}) => buildSaid({ id: "b", by: { name: "ruth", shown: "Ruth Adair" }, how: "worked", note: "The boots fit.", photo: null, on: "2026-12-20", project: { id: "a", title, address: null }, ...more })
  assertSame(said("Hall bench"), { title: "Ruth Adair built your hall bench", note: "The boots fit." })
  assertSame(said("Raspberry Pi case").title, "Ruth Adair built your Raspberry Pi case")
  assertSame(said("LEGO box").title, "Ruth Adair built your LEGO box")
  assertSame(said("Bag hooks", { how: "didnt", by: { name: "tom", shown: "" }, note: "" }), { title: "tom tried your bag hooks", note: "It didn’t work." })
})

test("only a finished design of their own is offered for the page, the last built first", () => {
  const part = (id: string, day: string, more: object = {}) => ({ id, name: id, project_id: `p-${id}`, build: { status: "ok", started_at: day, finished_at: day }, ...more }) as unknown as LibraryPart
  const parts = [part("old", "2026-10-01"), part("theirs", "2026-12-20", { opened: true }), part("piece", "2026-12-20", { assembly: "x" }), part("away", "2026-12-20", { archived: true }), part("draft", "2026-12-20", { source: null }), part("broken", "2026-12-20", { build: { status: "ok", passed: false, started_at: "2026-12-20", finished_at: "2026-12-20" } }), part("new", "2026-12-01"), part("beside", "2026-11-30", { project_id: "p-new" }), part("b", "2026-11-01"), part("c", "2026-10-20")]
  assertSame(couldPublish(parts).map(({ id }) => id), ["new", "b", "c"])
})
