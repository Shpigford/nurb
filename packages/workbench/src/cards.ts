import type { PartCardPart } from "@nurb/ui"
import { absolute, type Part } from "./api"

/** rail_bracket is Rail bracket wherever a part is spoken of. */
export const spokenName = (part: { name: string; title?: string | null }) =>
  part.title ?? part.name.charAt(0).toUpperCase() + part.name.slice(1).replace(/_/g, " ")

/** Print time as people say it: "2 h 10 min", "35 min". */
export function printTime(seconds: number): string {
  const minutes = Math.max(1, Math.round(seconds / 60))
  const hours = Math.floor(minutes / 60)
  return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`
}

/** What one copy of a part costs to print, when the slicer has priced it. */
export function priced(part: Part): { seconds: number; grams: number | null } | null {
  const slice = part.build?.slice
  return slice?.kind === "slice" && slice.seconds != null ? { seconds: slice.seconds, grams: slice.grams ?? null } : null
}

/** A part as a card draws it, in the library and on a folder's overview. */
export function partCard(
  part: Part,
  { folder = null, designing = false, pieces = 0 }: { folder?: string | null; designing?: boolean; pieces?: number } = {}
): PartCardPart {
  const build = part.build
  const status: PartCardPart["status"] =
    part.source === null
      ? "draft"
      : !build
        ? "unbuilt"
        : !build.finished_at
          ? "building"
          : build.status === "ok"
            ? "built"
            : "failed"
  const bbox = build?.stats?.bbox ?? null
  return {
    id: part.id,
    name: spokenName(part),
    bbox: Array.isArray(bbox) ? bbox : null,
    status,
    revision: part.revision,
    builtAt: build?.finished_at ?? null,
    buildingSince: status === "building" ? (build?.started_at ?? null) : null,
    thumbnailUrl: build?.thumbnail_url ? absolute(build.thumbnail_url) : null,
    folder,
    designing,
    pieces: pieces || undefined,
  }
}
