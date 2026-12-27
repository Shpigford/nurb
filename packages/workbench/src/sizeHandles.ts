import type { Param, Params } from "@nurb/ui"

export type Axis = "x" | "y" | "z"

export interface SizeHandle {
  /** The parameter the handle edits. */
  param: Param
  /** The axis of the part's own box that parameter is the size of. */
  axis: Axis
}

const AXES: Axis[] = ["x", "y", "z"]

/** Names that say "an outer size". A float named like this whose value is the box's extent drives it. */
const SIZE_NAME = /width|depth|height|length|thick|diameter|tall|wide|deep|long/

/** Names that say a size, but of a detail rather than the whole part. */
const DETAIL_NAME = /chamfer|fillet|radius|hole|clearance|gap|tolerance/

/** Which axis a name prefers when it could match more than one, as on a square part. */
const PREFERS: [RegExp, Axis][] = [
  [/width|wide/, "x"],
  [/depth|deep/, "y"],
  [/height|tall|thick/, "z"],
]

/** What each way across a part is called, and what else when another number on the line has that name. */
const CALLED: Record<Axis, [string, string][]> = {
  x: [["width", "wide"], ["length", "long"]],
  y: [["depth", "deep"], ["length", "long"]],
  z: [["height", "high"], ["thickness", "thick"]],
}

/** The name and the word for a side no size of the design is, so no two numbers on the line are called the same. A sign's
 * height goes up the letters, and what stands off the bed is how thick it is. */
export function sideCalled(axis: Axis, taken: string[]): { name: string; word: string } {
  const [name, word] = CALLED[axis].find(([called]) => !taken.some((t) => t.toLowerCase().split("_").includes(called))) ?? CALLED[axis][0]
  return { name, word }
}

/** The bounding box is rounded to 0.01 mm by the engine; this is that rounding and a hair more. */
const SAME_MM = 0.02

/**
 * The parameters that get a handle on the part, and the axis each one sizes.
 *
 * No declaration: a float parameter gets a handle when its name reads as a size
 * and the value the part was built at equals the built box's extent along an axis.
 * The name keeps a coincidence (a 10 mm hole on a 10 mm tall plate) off the part,
 * and the value is what pins the axis, so "height" on a part lying flat still lands
 * on whichever axis it really drives. A part whose outer width is `width + 2 * wall`
 * gets no handle, which is the safe failure: nothing drawn rather than a wrong one.
 *
 * One handle per axis and one axis per parameter. A tie goes to the name that says
 * the axis (width is X), then to the order the part declared its parameters.
 */
export function sizeHandles(
  params: Param[],
  built: Params,
  box: [number, number, number] | null | undefined,
  locked: Set<string> = new Set()
): SizeHandle[] {
  if (!box) return []
  const candidates = params.filter((p) => {
    const name = p.name.toLowerCase()
    const value = built[p.name] ?? p.default
    return p.kind === "float" && typeof value === "number" && value > 0 && !locked.has(p.name) && SIZE_NAME.test(name) && !DETAIL_NAME.test(name)
  })
  const fits = (p: Param, axis: Axis) => Math.abs((built[p.name] ?? p.default) as number * (p.mm ?? 1) - box[AXES.indexOf(axis)]) <= SAME_MM
  const named = (p: Param, axis: Axis) => PREFERS.some(([re, a]) => a === axis && re.test(p.name.toLowerCase()))
  const taken = new Set<string>()
  const out: SizeHandle[] = []
  // Named matches first, so a square box hands width to X and depth to Y, not both to X.
  for (const pass of [true, false]) {
    for (const axis of AXES) {
      if (out.some((h) => h.axis === axis)) continue
      const p = candidates.find((c) => !taken.has(c.name) && fits(c, axis) && (!pass || named(c, axis)))
      if (!p) continue
      taken.add(p.name)
      out.push({ param: p, axis })
    }
  }
  return out.sort((a, b) => AXES.indexOf(a.axis) - AXES.indexOf(b.axis))
}
