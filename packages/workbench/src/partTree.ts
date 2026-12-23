import type { Part } from "./api"
import { spokenName } from "./cards"

export type Branch = { part: Part; depth: number; parent: Part | null }

/**
 * Every part of a project as an outline: each top-level part, then the parts it
 * places indented under it, all the way down. A part two assemblies place sits
 * under the first, so each part appears once.
 */
export function partTree(parts: Part[]): Branch[] {
  const byName = new Map(parts.map((p) => [p.name, p]))
  const seen = new Set<string>()
  const out: Branch[] = []
  // A part goes under the top-level assembly the engine gave it to, so the outline
  // agrees with the strip and the assembly's count when two assemblies place it.
  const visit = (part: Part | undefined, depth: number, parent: Part | null, root: string) => {
    if (!part || seen.has(part.name) || (parent && part.assembly !== root)) return
    seen.add(part.name)
    out.push({ part, depth, parent })
    for (const name of part.uses ?? []) visit(byName.get(name), depth + 1, part, root)
  }
  for (const part of parts) if (!part.assembly) visit(part, 0, null, part.name)
  // A part whose assembly the outline never reached (a use() loop) still shows.
  for (const part of parts) visit(part, 0, null, part.name)
  return out
}

/**
 * Where a part sits: the assemblies it is inside from the outermost in, and the parts
 * beside it. An assembly is the last step of its own path, with its pieces beside it.
 * With no part, or one that nothing places, the path is empty and the project's top
 * level is beside it.
 */
export function placeOf(part: Part | null, tree: Branch[]): { path: Part[]; beside: Part[] } {
  const parents = new Map(tree.map((b) => [b.part.name, b.parent]))
  const byName = new Map(tree.map((b) => [b.part.name, b.part]))
  const path: Part[] = []
  for (let at = part?.uses?.length ? part : part && parents.get(part.name); at; at = parents.get(at.name)) path.unshift(at)
  const inside = path.at(-1)
  if (!inside) return { path, beside: tree.filter((b) => !b.parent).map((b) => b.part) }
  return {
    path,
    beside: [...new Set(inside.uses)].flatMap((name) => byName.get(name) ?? []).filter((p) => !path.includes(p)),
  }
}

/** Whether the open part is all there is to see in its project, so nothing needs a way to move about. */
export const aloneIn = (parts: { name: string; archived?: boolean }[], open: string) =>
  parts.every((p) => p.archived || p.name === open)

/** What a part that is alone in its project adds to the project's name, or null when they are called the same. */
export const besideProject = (part: { name: string; title?: string | null }, project: string) =>
  spokenName(part).toLowerCase() === project.toLowerCase() ? null : spokenName(part)
