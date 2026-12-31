import { describe, expect, test } from "vitest"
import type { Publishable, PublishFile } from "./api"
import { filesSaid, pageLacks, changes, dayOf, fileRows, openSaid, photoIn, reasonSaid, onlyDown, standing, stillOpen, takeOut, type SiteProject } from "./publishing"

const project: SiteProject = { id: "a", address: "https://nurb.app/@maya/bench", state: "public", shown: true, latest: 1 }
const ready = { exposed: [], sources: [], asks: [], files: [], pieces: [], size_mm: [1372, 380, 460] } as unknown as Publishable

describe("where a design stands", () => {
  test("is what the site says, and public only when others see it", () => {
    expect(standing(null)).toBe("none")
    expect(standing({ project: null, down: true })).toBe("down")
    expect(standing({ project })).toBe("public")
    expect(standing({ project, changed: true })).toBe("changed")
    // A stopped person's project is public and not shown.
    expect(standing({ project: { ...project, shown: false } })).toBe("hidden")
    expect(standing({ project: { ...project, state: "new", shown: false, latest: 0 } })).toBe("none")
    expect(standing({ project: { ...project, waiting: { version: 2, state: "held" } }, changed: true })).toBe("held")
    // Files that wait for a yes are nothing anybody has to know of.
    expect(standing({ project: { ...project, waiting: { version: 2, state: "draft" } } })).toBe("public")
    expect(standing({ project: { ...project, state: "removed", shown: false } })).toBe("removed")
  })

  test("a reason only may be so until a person has looked", () => {
    const reason = { code: "child", where: "photos/2.jpg", say: "Site words." }
    expect(reasonSaid(reason, false)).toBe("The photo may show a child’s face.")
    expect(reasonSaid(reason, true)).toBe("The photo shows a child’s face.")
    expect(reasonSaid({ code: "copied", say: "Site words." }, true)).toBe("Site words.")
    expect([photoIn(reason), photoIn({ code: "child", say: "" })]).toEqual([1, null])
  })

  test("the day is the site's, wherever the computer is", () => expect(dayOf("2026-12-12")).toBe("December 12"))
})

describe("what is still open", () => {
  const phone = { what: "phone", text: "555-0134", where: "about" } as const
  test("is said in the order of the screen", () => {
    const open = stillOpen({ title: "Bench", built: true }, [phone], ready, false)
    expect(openSaid(open)).toBe("Two things are open: the phone number, and what others may do with it.")
    expect(openSaid(stillOpen({ title: " ", license: "CC-BY-4.0", left: ["555-0134"] }, [phone], ready, false))).toBe("Two things are open: its name, and whether you built it.")
    expect(stillOpen({ title: "Bench", license: "CC-BY-4.0" }, [], ready, true)).toEqual([])
    // What was made from something nobody may sell can't be sold either.
    const from = [{ id: "a", version: 1, title: null, name: null, license: "CC-BY-NC-4.0" as const }]
    expect(stillOpen({ title: "Bench", license: "CC-BY-4.0" }, [], { ...ready, sources: from }, true)[0].id).toBe("license")
    expect(stillOpen({ title: "Bench", license: "CC-BY-4.0" }, [], { ...ready, exposed: [phone] }, true)[0].id).toBe("design")
  })
  test("and taken out without leaving a hole", () => expect(takeOut("Questions? 555-0134 or not.", "555-0134")).toBe("Questions? or not."))
})

test("the files are one row for each kind, and an update says what is another one", () => {
  const file = (path: string, kind: string, note = "") => ({ path, kind, note, bytes: 1 }) as Publishable["files"][number]
  const rows = fileRows([file("design.json", "design"), file("files/a.pdf", "cut-list", "For a 4 × 8 ft sheet. Measure first."), file("files/a.stl", "stl"), file("files/p.3mf", "3mf")])
  expect(rows.map((row) => [row.title, row.note, row.files.length])).toEqual([["Cut list", "For a 4 × 8 ft sheet", 1], ["Print files", "For any 3D printer", 2]])
  const before = { title: "Bench", license: "CC-BY-4.0" as const, size_mm: [1219, 380, 460], pieces: [{ name: "Slat", count: 15 }, { name: "Shelf", count: 2 }], files: [] }
  expect(changes(before, { ...ready, pieces: [{ name: "Slat", count: 17 }, { name: "Brace", count: 2 }] }, (mm) => String(mm[0]))).toEqual([
    { what: "Size", was: "1219", now: "1372" }, { what: "Slat", was: "15", now: "17" }, { what: "Brace", was: "None", now: "2" }, { what: "Shelf", was: "2", now: "None" },
  ])
  const rack = [file("files/1.3mf", "3mf"), file("files/2.3mf", "3mf"), ...Array.from({ length: 58 }, (_, n) => file(`files/${n}.stl`, "stl"))]
  expect(fileRows(rack).map((row) => [row.title, row.files.length])).toEqual([["Print files", 2], ["Every piece by itself, 58 files", 58]])
})

test("an app the site takes nothing new from can only look and take down", () => {
  const up = { id: "a", address: "nurb.app/@maya/bench", state: "public" as const, shown: true, latest: 1 }
  const reason = { code: "child", where: "photos/1.jpg", say: "x" }
  expect(standing(onlyDown({ project: up, changed: true }))).toBe("public")
  expect(standing(onlyDown({ project: { ...up, refused: { version: 2, state: "refused", reason } } }))).toBe("public")
  const held = onlyDown({ project: { ...up, waiting: { version: 2, state: "held", reason } } })
  expect([standing(held), photoIn(held!.project!.waiting!.reason)]).toEqual(["held", null])
  for (const none of [null, { project: null }, { project: null, down: true }, { project: { ...up, state: "down" as const, shown: false } }, { project: { ...up, state: "new" as const, shown: false, latest: 0 } }]) expect(onlyDown(none)).toBeNull()
})

test("a page can get what an older nurb didn't make, with or without the steps of back then", () => {
  const page = (...kinds: string[]) => ({ list: { files: kinds.map((kind) => ({ kind })) } }) as unknown as SiteProject
  expect([page("design", "stl", "stl", "plan"), page("design", "steps"), page("design", "steps", "film")].map((project) => pageLacks(project))).toEqual(["Add steps and a video", "Add a video", null])
  expect([page("design", "stl", "stl", "plan"), page("design", "steps")].map((project) => pageLacks(project, false))).toEqual(["Add steps", null])
})

test("the line under the download counts the print files, and nothing that only the page itself needs", () => {
  const files = (...kinds: string[]) => kinds.map((kind) => ({ kind })) as PublishFile[]
  expect(filesSaid(files("design", "view", "picture", "3mf", "steps", "shopping", "stl", "plan", "step"))).toBe("Four files in one ZIP. Free, and no account.")
  expect(filesSaid(files("design", "3mf"))).toBe("One file. Free, and no account.")
  expect(filesSaid([])).toBe("Free, and no account.")
})
