import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import JoinedPart, { joinedPart } from "./JoinedPart"
import type { SiteProject } from "./publishing"
import type { SystemPublication } from "./systemPublishing"

afterEach(cleanup)

const theirs = { title: "Cobble", name: "Maya Okafor", system: "k3F9xQ2mPa", license: "CC-BY-4.0", behind: [], gone: false, one_press: true }
const at = (more: Partial<SystemPublication> = {}): SystemPublication => ({ project: null, parts: {}, apart: [], new: ["stand"], rest: [], changed: [], whole: false, fits: [], theirs, going: null, down: false, ...more })
const there = (more: Partial<SiteProject> = {}): SiteProject => ({ id: "p", address: "https://nurb.app/@ben/stand", state: "public", shown: true, latest: 1, on: "2026-12-31", ...more })
const row = (state: "next" | "checking" | "held" | "refused") => ({ rows: [{ part: "stand", title: "Stand", state, why: state === "refused" ? "It shows a person." : null }], left: state === "next" ? 1 : 0, checking: 0 })

it("says where a part stands, and what keeps it from the page comes first", () => {
  expect(joinedPart(null, "stand")).toBeNull()
  expect(joinedPart(at(), "stand")).toEqual({ is: "offer" })
  expect(joinedPart(at(), "another")).toBeNull()
  expect(joinedPart(at({ theirs: { ...theirs, gone: true } }), "stand")).toBeNull()
  expect(joinedPart(at({ wrong: { stand: { why: "One foot is 1.5 mm off its hole.", ask: "Fix it." } }, parts: { stand: there() } }), "stand")).toEqual({ is: "wrong", why: "One foot is 1.5 mm off its hole.", ask: "Fix it." })
  expect(joinedPart(at({ going: row("next") }), "stand")).toEqual({ is: "sending" })
  expect(joinedPart(at({ going: row("checking") }), "stand")).toEqual({ is: "checking" })
  expect(joinedPart(at({ new: [], parts: { stand: there({ latest: 0, state: "new", shown: false, waiting: { version: 1, state: "held" } }) } }), "stand")).toEqual({ is: "held" })
  expect(joinedPart(at({ new: [], going: row("refused"), parts: { stand: there({ latest: 0, state: "new", shown: false, refused: { version: 1, state: "refused" } }) } }), "stand")).toEqual({ is: "refused", why: "It shows a person." })
  expect(joinedPart(at({ new: [], parts: { stand: there() } }), "stand")).toEqual({ is: "there", on: "2026-12-31", address: "https://nurb.app/@ben/stand" })
  const same_as = { id: "k", address: "https://nurb.app/@maya/stand", title: "Stand", by: { name: "maya", shown: "Maya Okafor" } }
  expect(joinedPart(at({ new: [], parts: { stand: there({ same_as }) } }), "stand")).toEqual({ is: "same", address: same_as.address })
  expect(joinedPart(at({ new: [], parts: { stand: there({ same_as, latest: 0, state: "new", shown: false, refused: { version: 1, state: "refused" } }) } }), "stand")).toEqual({ is: "refused", why: expect.any(String) })
  expect(joinedPart(at({ new: [], changed: ["stand"], parts: { stand: there({ same_as }) } }), "stand")).toEqual({ is: "changed" })
  expect(joinedPart(at({ new: [], theirs: { ...theirs, behind: ["foot"] }, parts: { stand: there() } }), "stand")).toEqual({ is: "behind", there: true })
})

const shows = (joined: Parameters<typeof JoinedPart>[0]["joined"], more: Partial<Parameters<typeof JoinedPart>[0]> = {}) => {
  const on = { onAdd: vi.fn(), onLook: vi.fn(), onVisit: vi.fn(), onCopy: vi.fn(() => Promise.resolve()), onFix: vi.fn(), onRenew: vi.fn() }
  render(<JoinedPart joined={joined} title="Cobble" license="CC-BY-4.0" by="Ben Carter" page="https://nurb.app/@maya/cobble" busy={null} trouble={null} {...on} {...more} />)
  return on
}

it("has the name, the terms, the button and the page all at once", () => {
  const on = shows({ is: "offer" })
  expect(screen.getByText("Put it on Cobble’s page")).toBeTruthy()
  expect(screen.getByText("Others can print it and change it, on the same terms as Cobble. Your name stands under it: Ben Carter.")).toBeTruthy()
  fireEvent.click(screen.getByText("Look at it first"))
  expect(on.onLook).toHaveBeenCalledOnce()
  expect(on.onAdd).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText("Add it to Cobble’s page"))
  expect(on.onAdd).toHaveBeenCalledOnce()
  cleanup()
  shows({ is: "offer" }, { license: "CC-BY-NC-4.0", by: null, title: "Pegs" })
  expect(screen.getByText("Others can print it and change it, but not sell it, on the same terms as Pegs. Your name stands under it.")).toBeTruthy()
})

it("has no button to add a part that doesn’t fit, and hands the problem to the chat", () => {
  const on = shows({ is: "wrong", why: "One foot is off.", ask: "“Stand” doesn’t go on. Please fix it." })
  expect(screen.queryByText(/^Add it/)).toBeNull()
  fireEvent.click(screen.getByText("Fix it"))
  expect(on.onFix).toHaveBeenCalledWith("“Stand” doesn’t go on. Please fix it.")
})

it("leads to the part that is there already when this one is the very same", () => {
  const on = shows({ is: "same", address: "https://nurb.app/@maya/stand" })
  expect(screen.getByText("This part is already on Cobble’s page")).toBeTruthy()
  fireEvent.click(screen.getByText("Open the part"))
  expect(on.onVisit).toHaveBeenCalledWith("https://nurb.app/@maya/stand")
})
