import type { Part, Project } from "./api"

type Design = Pick<Part, "id" | "name" | "title" | "archived" | "uses" | "published" | "created_at"> & {
  build?: { glb_url?: string | null; thumbnail_url?: string | null; stats?: { bbox?: unknown } | null } | null
}

const shaped = (part: Design) => Boolean(part.build?.glb_url || part.build?.thumbnail_url)

/** As many things as a project's picture has room for. */
const MOST = 4

/** What an assembly is put together from, all the way down. */
function piecesOf(part: Design, byName: Map<string, Design>): Set<string> {
  const pieces = new Set<string>()
  const visit = (name: string) => {
    if (name === part.name || pieces.has(name)) return
    pieces.add(name)
    byName.get(name)?.uses?.forEach(visit)
  }
  part.uses?.forEach(visit)
  return pieces
}

const wordsOf = (name: string) => new Set(name.toLowerCase().match(/[\p{L}\p{N}]+/gu))

/** How much a design is called what its project is, up to 1. A Lamp clip is not the Lamp: what it says besides counts against it. */
function namesake(part: Design, project: string): number {
  const wanted = wordsOf(project)
  return Math.max(...[part.name.replace(/_/g, " "), part.title ?? ""].map((name) => {
    const words = wordsOf(name)
    const same = [...words].filter((word) => wanted.has(word)).length
    const besides = words.size - same
    return besides < same ? same / (wanted.size + besides) : 0
  }))
}

function roomOf({ build }: Design): number {
  const box = build?.stats?.bbox
  return Array.isArray(box) ? box.reduce((all: number, side) => all * Number(side), 1) : 0
}

/** The designs no other one is made from. A piece counts as one only once what it goes into can be shown. */
function topLevel<T extends Design>(parts: T[]) {
  const active = parts.filter((part) => !part.archived && !part.name.endsWith("_fit_test"))
  const byName = new Map(active.map((part) => [part.name, part]))
  const ready = active.filter(shaped)
  const known = ready.length ? ready : active
  const pieces = new Map(known.map((part) => [part, piecesOf(part, byName)]))
  const inside = new Set([...pieces.values()].flatMap((names) => [...names]))
  return { tops: known.filter((part) => !inside.has(part.name)), pieces }
}

/**
 * What a project makes, the main thing first: its picture shows these and nothing else, and `toShow` goes to the first.
 * An assembly goes before loose parts, and the ones with the most pieces before a small one. Between those the public
 * one goes first, then the one with the project's name. Another one stands beside it only when it is something else,
 * and not an earlier version made of the same pieces. Without an assembly it is the public ones, or the one
 * with the project's name. When nothing says which part is the main one, they share the picture in the order they came.
 * The phones get the same from `main_things.py` in the engine, and `engine/tests/main_things.json` holds them together, so change both.
 */
export function mainThings<T extends Design>(parts: T[], project: string): T[] {
  const { tops, pieces } = topLevel(parts)
  const many = (part: T) => pieces.get(part)!.size
  const most = Math.max(0, ...tops.map(many))
  const large = tops.filter((part) => many(part) * 2 >= most)
  const seen = large.filter((part) => part.published)
  const name = new Map(large.map((part) => [part, namesake(part, project)]))
  const sorted = (seen.length ? seen : large).sort((a, b) =>
    name.get(b)! - name.get(a)! || many(b) - many(a) || roomOf(b) - roomOf(a) || (b.created_at ?? "").localeCompare(a.created_at ?? ""))
  if (!most && !seen.length) return name.get(sorted[0]) ? sorted.slice(0, 1) : tops.slice(0, MOST)
  const shown: T[] = []
  const used = new Set<string>()
  for (const part of sorted) {
    const own = [...pieces.get(part)!]
    if (shown.length === MOST || own.filter((piece) => used.has(piece)).length * 2 > own.length) continue
    shown.push(part)
    own.forEach((piece) => used.add(piece))
  }
  return shown
}

/** The assemblies that have a shape and are in no other one. */
const wholes = (parts: Design[]) => topLevel(parts).tops.filter((part) => part.uses?.length && shaped(part))

/** A part somebody went to: what they had said last by then, and which whole things they knew. */
export type Choice = { part: string; said: string | null; knew: string[] }

type Shown = { name: string; folder: boolean; /** Its overview has the picture of all of it, so nobody is taken to one part, also not to one of several pieces. */ system?: unknown; parts: Design[]; messages: Pick<Project["messages"][number], "id" | "role">[] }

const lastSaid = (project: Shown) => [...project.messages].reverse().find((message) => message.role === "user")?.id ?? null

export const chosen = (project: Shown, part: string): Choice => ({
  part,
  said: lastSaid(project),
  knew: wholes(project.parts).map((whole) => whole.id),
})

/**
 * The part to show: the main thing, which the project's picture shows too, unless somebody chose another part since their
 * last message or while the whole thing was there already. Only an assembly takes somebody away from a part, or from the
 * one they were at last, and loose parts without a main one leave them on the overview. `open` is what is shown now, and
 * null is the overview, which only `arriving` leaves.
 */
export function toShow(project: Shown, open: string | null, choice: Choice | undefined, arriving: boolean): string | null {
  const { parts } = project
  const now = parts.find((part) => part.name === open)
  if (!project.folder || (!now && !arriving) || project.system) return open
  const things = mainThings(parts, project.name)
  const main = things[0]
  const whole = Boolean(main?.uses?.length)
  if (!main || !shaped(main) || (!whole && (!arriving || (things.length > 1 && !main.published)))) return open
  const own = parts.find((part) => part.id === choice?.part)
  const stands = own && choice && (!whole || choice.said === lastSaid(project) || choice.knew.includes(main.id))
  if (stands && (arriving ? !own.archived : own === now)) return own.name
  return main.name
}
