import type { LibraryPart, Part } from "./api"
import { relativeTime } from "@nurb/ui"
import { dayOf, standing, type Publication, type SiteProject } from "./publishing"
import { cardStatus } from "./cards"
import { mainThings } from "./whole"

/** One of the person's own projects on nurb.app. */
export type OwnProject = Publication & {
  project: SiteProject
  /** Its design in this library, when it's here. */
  part: string | null
  /** What the public version is called, and null while there is none. */
  title: string | null
  /** The name of its picture, for `otherPicture`. */
  picture: string | null
  photo: boolean
  /** The day the public version came out. */
  on: string | null
  /** How many designs it has, when it is a whole project. */
  designs?: number | null
  /** Those on its page, for its card: whose picture, and its name there. */
  pictures?: { of: string; name: string }[]
  /** The picture itself, of something that nobody else can see yet. */
  own?: string | null
  /** The project in this library that all of it is. */
  here?: string | null
}
/** What somebody else made from one of them. */
export type Build = {
  id: string
  by: { name: string; shown: string }
  how: "worked" | "changed" | "didnt"
  note: string
  photo: string | null
  on: string
  project: { id: string; title: string; address: string | null }
}
/** How a design stands on nurb.app, for its card in the library. `seen` is true while others can see it. */
export type Mark = { says: string; seen: boolean }

/** Nothing for a design that others neither see nor will soon. While a new version waits, they still see the older one. */
export function markOf(at: Publication | undefined): Mark | undefined {
  if (!at?.project) return undefined
  const stands = standing(at)
  if (at.project.shown) return { says: stands === "public" ? "Public" : "Public, older version", seen: true }
  if (stands === "checking") return { says: "Being checked", seen: false }
  if (stands === "held") return { says: "Waiting for a look", seen: false }
  return undefined
}

/** The same for a project in the library: `whole` is its own mark, when all of it is one page. Otherwise "Public" when all its designs are, or how many. A piece counts with what it is part of. */
export function projectMark(parts: Pick<LibraryPart, "id" | "assembly">[], marks: Record<string, Mark>, whole?: Mark): Mark | undefined {
  if (whole?.seen) return whole
  const designs = parts.filter(({ id, assembly }) => !assembly || marks[id])
  const found = designs.flatMap(({ id }) => marks[id] ?? [])
  const seen = found.filter((one) => one.seen)
  if (!seen.length) return found[0]
  return seen.length < designs.length ? { says: `${seen.length} public`, seen: true } : (seen.find((one) => one.says !== "Public") ?? seen[0])
}

/** What stands under a project on Profile. */
export function lineOf(one: OwnProject): string {
  const mark = markOf(one)
  if (!mark) return "Nobody can see it right now"
  return mark.says === "Public" && one.on ? `Public since ${dayOf(one.on)}` : mark.says
}

export function buildSaid({ by, how, note, project }: Build): { title: string; note: string } {
  return {
    title: `${by.shown || by.name} ${how === "didnt" ? "tried" : "built"} your ${project.title}`,
    note: [how === "didnt" ? "It didn’t work." : "", note].filter(Boolean).join(" "),
  }
}

/** What the person built themselves, from their own projects or somebody else's, also while others can't see it. */
export type Made = Omit<Build, "by" | "project"> & {
  state: "new" | "public" | "removed"
  waiting: { state: "draft" | "checking" | "held" | "refused" } | null
  /** Without a title once the project is gone, and without a name once whoever designed it is. */
  project: { id: string; title: string | null; address: string | null; by: { name: string | null; shown: string } | null }
}

const ALONE = { draft: "Its photo is missing", checking: "Being checked", held: "Waiting for a look", refused: "It wasn’t published" }
const CHANGE = { draft: "", checking: "Your change is being checked", held: "Your change is waiting for a look", refused: "Your change wasn’t published" }

export function madeSaid({ how, note, state, waiting, project }: Made, own: string | null): { title: string; lines: string[]; note: string; seen: boolean; own: boolean } {
  const seen = state === "public" && project.address !== null
  const did = how === "didnt" ? "tried" : "built"
  const stands = state === "removed" ? "nurb took it down" : waiting ? (seen ? CHANGE : ALONE)[waiting.state] : seen ? "" : "Nobody can see it right now"
  const words = [how === "didnt" ? "It didn’t work." : "", note].filter(Boolean).join(" ")
  if (project.title === null) return { title: `You ${did} something that isn’t public anymore`, lines: [], note: words, seen: false, own: false }
  const mine = own !== null && project.by?.name === own
  const designer = project.by?.shown || project.by?.name
  return {
    title: mine ? `You ${did} your ${project.title}` : project.title,
    lines: [mine ? "" : `You ${did} it${designer ? `, ${designer} designed it` : ""}`, stands].filter(Boolean),
    note: words,
    seen,
    own: mine,
  }
}

const HOUR = 3_600_000
const since = (on: string | undefined, now: number) => (on ? now - Date.parse(on) : Infinity)
/** A print from weeks ago is no news any more. */
export const printedLately = (on: string | undefined, now = Date.now()) => since(on, now) < 7 * 24 * HOUR
export const justPrinted = (on: string | undefined, now = Date.now()) => since(on, now) < HOUR

/** A file was saved long enough ago that the thing may be there by now. */
export const savedBefore = (on: string | undefined, now = Date.now()) => on !== undefined && since(on, now) >= 24 * HOUR
/** A file somebody makes the thing from: to print, to cut or to order, and the paper to cut by. Not the 3D file, and not a fit test. */
export const makesIt = (filename: string) => /\.(3mf|stl|svg|dxf|pdf|zip)$/i.test(filename) && !/^fit test\b/i.test(filename)

/** The rest of "It gets a page with your name": what else would be on it. */
export function goesOnPage(part: Pick<Part, "build">, after: "steps" | "print"): string {
  if (after === "print") return " and the print file"
  const making = part.build?.stats?.making
  return making?.rows.some((row) => row.how === "sheet") ? ", the cut list and the steps" : !making || making.printed ? ", the print files and the steps" : " and the steps"
}

/** What stands under a design that could be published: that it was made for real, or when nurb built it. */
export function madeLine({ finished, build }: Pick<LibraryPart, "finished" | "build">): string {
  const { steps, printed } = finished ?? {}
  if (steps && !(printed && printed > steps.on)) return steps.count > 1 ? `All ${steps.count} steps done` : "Put together"
  return printed ? `Printed ${relativeTime(printed)}` : `Built ${relativeTime(build?.finished_at)}`
}

const madeOn = ({ finished }: LibraryPart) => [finished?.steps?.on ?? "", finished?.printed ?? ""].sort()[1]

/** A design's name in the middle of a sentence: "your hall bench", and "your LED lamp" as it is. */
export const midSentence = (title: string) => title.replace(/^[A-Z](?![A-Z])/, (first) => first.toLowerCase())

/** That it was made for real, as a sentence, or nothing. */
export function realSaid({ finished }: Pick<LibraryPart, "finished">): string {
  const { steps, printed } = finished ?? {}
  const on = steps && !(printed && printed > steps.on) ? steps.on : printed
  if (!on) return ""
  const days = Math.floor((Date.now() - Date.parse(on)) / (24 * HOUR))
  const when = days < 1 ? "today" : days < 2 ? "yesterday" : days < 14 ? `${days} days ago` : `${Math.floor(days / 7)} weeks ago`
  return on === printed ? `You printed it ${when}. ` : `You finished its last step ${when}. `
}

/** What its page would have, for ", with the cut list, the steps and the files". */
export function pageHas({ build }: Pick<LibraryPart, "build">): string {
  const { making, assembles } = build?.stats ?? {}
  const has = [making?.rows.some((row) => row.how === "sheet") ? "the cut list" : "", assembles ? "the steps" : "", "the files"].filter(Boolean)
  return `, with ${has.length > 1 ? `${has.slice(0, -1).join(", ")} and ${has.at(-1)}` : has[0]}`
}

/** Up to four designs of their own to start with, what they made for real first, then the last built. Each project has one: what they made of it, or else its main
 *  thing. One that came from somebody else isn't theirs to show, and one that needs a fix isn't ready to be. */
export function couldPublish(parts: LibraryPart[]): LibraryPart[] {
  const newest = parts
    .filter((part) => !part.archived && !part.assembly && !part.opened && cardStatus(part) === "built")
    .sort((a, b) => madeOn(b).localeCompare(madeOn(a)) || (b.build!.finished_at ?? "").localeCompare(a.build!.finished_at ?? ""))
  const picked = newest
    .filter((part, n) => newest.findIndex((one) => one.project_id === part.project_id) === n)
    .slice(0, 4)
  return picked.map((part) => {
    if (madeOn(part)) return part
    // The one built last goes first, so it stays where nothing says which part is the main one.
    const main = mainThings([part, ...parts.filter((one) => one !== part && one.project_id === part.project_id)], part.project_name)[0]
    return newest.includes(main) ? main : part
  })
}
