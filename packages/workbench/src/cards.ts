import { partInside, partWords, type PartCardPart } from "@nurb/ui"
import { absolute, type CardPart, type Part } from "./api"

/** What a part is called wherever a person reads it: usb_hub_mount is USB hub mount. */
export const spokenName = (part: { name: string; title?: string | null }) => part.title ?? partWords(part.name)

/** The same inside a sentence, for one of `parts` by its file's name. Without a title it starts small: "the usb hub mount". */
export const nameInside = (name: string, parts: { name: string; title?: string | null }[] = []) => parts.find((part) => part.name === name)?.title ?? partInside(name)

/** Print time as people say it: "2 h 10 min", "35 min". */
export function printTime(seconds: number): string {
  const minutes = Math.max(1, Math.round(seconds / 60))
  const hours = Math.floor(minutes / 60)
  return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`
}

/** What one copy of a part costs to print at its defaults, when the slicer has priced it.
 * Not the latest build's price: that one is wherever the sliders were left. */
export function priced(part: Part): { seconds: number; grams: number | null } | null {
  const slice = part.default_slice
  return slice?.kind === "slice" && slice.seconds != null ? { seconds: slice.seconds, grams: slice.grams ?? null } : null
}

/** A part's picture on a card: its thumbnail, or its size to draw one from. */
export function cardPicture(part: CardPart): { thumbnailUrl: string | null; bbox: number[] | null } {
  const build = part.build
  const bbox = build?.stats?.bbox ?? null
  return {
    thumbnailUrl: build?.thumbnail_url ? absolute(build.thumbnail_url) : null,
    bbox: Array.isArray(bbox) ? bbox : null,
  }
}

export function cardStatus(part: CardPart): PartCardPart["status"] {
  const build = part.build
  return part.source === null
    ? "draft"
    : !build
      ? "unbuilt"
      : !build.finished_at
        ? "building"
        : build.status !== "ok"
          ? "failed"
          : build.passed === false || build.findings?.some((f) => f.severity === "fail")
            ? "fix"
            : "built"
}

/** A part as a card draws it, in the library and on a folder's overview. */
export function partCard(
  part: CardPart,
  { folder = null, designing = false, pieces = 0, mark, printed }: { folder?: string | null; designing?: boolean; pieces?: number; mark?: PartCardPart["mark"]; printed?: boolean } = {}
): PartCardPart {
  const build = part.build
  const status = cardStatus(part)
  return {
    ...cardPicture(part),
    unit: part.unit,
    id: part.id,
    name: spokenName(part),
    status,
    revision: part.revision,
    builtAt: build?.finished_at ?? null,
    buildingSince: status === "building" ? (build?.started_at ?? null) : null,
    folder,
    designing,
    mark,
    printed,
    pieces: pieces || undefined,
    mixed: !!build?.stats?.making,
  }
}
