import { currentVariant, type Params } from "@nurb/ui"
import type { Part } from "./api"

/** The picture of a part at its own sizes, or at one it has saved: the build on the page where that is the one, and else
 * the one the engine keeps for it. `standing` is the saved size somebody is on. */
export function pictureOf(part: Part, size: string | null, standing?: string | null): string | null {
  const built = part.build?.thumbnail_url ?? null
  if (!part.variants?.length) return built
  const on = currentVariant(part.params, part.overrides, part.variants, standing)?.name ?? null
  const own = Object.entries(part.overrides).every(([name, value]) => part.params.some((p) => p.name === name && p.default === value))
  if (on === size && (size !== null || own)) return built
  return (size === null ? part.own_thumbnail_url : part.variants.find((v) => v.name === size)?.thumbnail_url) ?? null
}

/** Why a saved size can't be called this, or null. The engine holds to the same. */
export const takenName = (part: Part, but?: string) => (name: string): string | null => {
  const other = part.variants?.find((v) => v.name !== but && v.name.toLowerCase() === name.toLowerCase())
  return other ? `There is already a ${other.name}.` : null
}

/** Whether these are the same values, whichever way they are listed. */
export const sameValues = (a: Params, b: Params) => {
  const names = Object.keys(a)
  return names.length === Object.keys(b).length && names.every((name) => a[name] === b[name])
}
