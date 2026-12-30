import type { Part, Project } from "./api"

type Design = Pick<Part, "id" | "name" | "archived" | "assembly" | "uses" | "created_at"> & {
  build?: { glb_url?: string | null; thumbnail_url?: string | null } | null
}

/** A part somebody went to: what they had said last by then, and which whole things they knew. */
export type Choice = { part: string; said: string | null; knew: string[] }

/** The assemblies that have a shape and are in no other one, the newest first. */
const wholes = <T extends Design>(parts: T[]) =>
  parts
    .filter((part) => !part.archived && !part.assembly && part.uses?.length && (part.build?.glb_url || part.build?.thumbnail_url))
    .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))

/** The whole thing a project makes, once it has a shape. */
export const wholeOf = <T extends Design>(parts: T[]): T | undefined => wholes(parts)[0]

/** With the whole thing in front, for the picture a project has. */
export const wholeFirst = <T extends Design>(parts: T[]) => {
  const whole = wholeOf(parts)
  return whole ? [whole, ...parts.filter((part) => part !== whole)] : parts
}

type Shown = { folder: boolean; parts: Design[]; messages: Pick<Project["messages"][number], "id" | "role">[] }

const lastSaid = (project: Shown) => [...project.messages].reverse().find((message) => message.role === "user")?.id ?? null

export const chosen = (project: Shown, part: string): Choice => ({
  part,
  said: lastSaid(project),
  knew: wholes(project.parts).map((whole) => whole.id),
})

/**
 * The part to show: the whole thing, unless somebody chose another part since their last message or while the whole
 * thing was there already. `open` is what is shown now, and null is the overview, which only `arriving` leaves.
 */
export function toShow(project: Shown, open: string | null, choice: Choice | undefined, arriving: boolean): string | null {
  const { parts } = project
  const now = parts.find((part) => part.name === open)
  if (!project.folder || (!now && !arriving)) return open
  const whole = wholeOf(parts)
  if (!whole) return open
  const own = parts.find((part) => part.id === choice?.part)
  const stands = own && choice && (choice.said === lastSaid(project) || choice.knew.includes(whole.id))
  if (stands && (arriving ? !own.archived : own === now)) return own.name
  return whole.name
}
