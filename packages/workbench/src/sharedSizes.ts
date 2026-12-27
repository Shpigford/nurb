import type { Param } from "@nurb/ui"
import type { Part } from "./api"
import { spokenName } from "./cards"

const many = (word: string) => (/[^aeiou]y$/.test(word) ? `${word.slice(0, -1)}ies` : /(s|x|z|ch|sh)$/.test(word) ? `${word}es` : `${word}s`)
const lastWord = (part: Part) => spokenName(part).trim().split(/\s+/).at(-1)!.toLowerCase()

/** "4 trays" where they are all called one, and "4 parts" otherwise. `all` when the project has no other of that kind. */
export function partsSaid(names: string[], parts: Part[]): { said: string; all: boolean } {
  const of = names.flatMap((name) => parts.find((p) => p.name === name) ?? [])
  const word = of.length === names.length && of[0] ? lastWord(of[0]) : ""
  const kind = /^[a-z]{2,}$/.test(word) && of.every((p) => lastWord(p) === word) ? word : null
  const others = parts.some((p) => !p.archived && !p.uses?.length && !names.includes(p.name) && (!kind || lastWord(p) === kind))
  return { said: `${names.length} ${kind ? many(kind) : "parts"}`, all: !others }
}

/** What typing a size does beyond this part, said before it is typed. Null for a size that is this part's alone. */
export function sharedSaid(param: Param, part: Part, parts: Part[]): { said: string; parts: string[] } | null {
  const { shared } = param
  if (!shared) return null
  if (!shared.plain) return { said: `Follows the shared ${shared.name.toLowerCase().replace(/_/g, " ")}, so change that one`, parts: [] }
  if (shared.parts.length < 2) return shared.parts[0] === part.name || !shared.parts.length ? null : { said: `Changes ${spokenName(parts.find((p) => p.name === shared.parts[0]) ?? { name: shared.parts[0] })}`, parts: shared.parts }
  const { said, all } = partsSaid(shared.parts, parts)
  return { said: `Changes ${all ? (shared.parts.length === 2 ? `both ${said.slice(2)}` : `all ${said}`) : said}`, parts: shared.parts }
}

/** " in 4 trays", after a size that changed in several parts. */
export const inParts = (shared: { parts: string[] } | undefined, parts: Part[]) => (shared && shared.parts.length > 1 ? ` in ${partsSaid(shared.parts, parts).said}` : "")
