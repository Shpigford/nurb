// Pure logic for the parameter panel: slider ranges inferred from defaults and
// the dirty-value diff. Free of React and the DOM so a plain runner can drive it.

import type { Detent } from "../motion/useSliderDetents"
import type { Variant, Param, Params } from "../types"

// No part annotates a range, so one is guessed the way the OSS viewer does:
// half the default to double it, never a 0-based range (item_depth=0 is an
// error, not a design), soft (typing outside widens it). `int` must be told,
// never inferred: Python's 1.0 arrives in JS as 1.
export function sliderRange(defaultValue: number, int: boolean) {
  let lo: number
  let hi: number
  if (defaultValue === 0) {
    lo = 0
    hi = int ? 8 : 1
  } else if (defaultValue < 0) {
    lo = defaultValue * 2
    hi = defaultValue / 2
  } else {
    lo = defaultValue / 2
    hi = defaultValue * 2
  }
  if (int) {
    lo = Math.floor(lo)
    hi = Math.ceil(hi)
    if (defaultValue >= 1) lo = Math.max(1, lo)
    if (hi - lo < 4) hi = lo + 4 // never a slider with two stops on it
    return { lo, hi, step: 1 }
  }
  // The default must sit on the step grid, or the thumb snaps to a neighbour
  // while the fill and the number show the real value (9.5 on a step of 1).
  const step = Math.min(10 ** (Math.floor(Math.log10(hi - lo)) - 1), 10 ** -decimals(defaultValue))
  return { lo: tidy(Math.floor(lo / step) * step, step), hi: tidy(Math.ceil(hi / step) * step, step), step }
}

// A param may annotate its own range; otherwise it is guessed from the default.
// One helper, so the slider and its stops never resolve the range differently.
export function rangeFor(param: Param, int: boolean) {
  const guess = sliderRange(param.default as number, int)
  return {
    lo: param.min ?? guess.lo,
    hi: param.max ?? guess.hi,
    step: param.step ?? guess.step,
  }
}

// Decimal places a number is written with, capped so 1/3 never asks for a
// step of 1e-16. 9.5 -> 1, 12 -> 0.
export function decimals(value: number): number {
  const text = String(value)
  const dot = text.indexOf(".")
  return dot === -1 || text.includes("e") ? 0 : Math.min(text.length - dot - 1, 4)
}

// A slider lands on 0.30000000000000004, which is not a dimension anyone chose.
export function tidy(value: number, step: number): number {
  const places = Math.max(0, -Math.floor(Math.log10(step)))
  return +value.toFixed(places)
}

const ADJUSTABLE = new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"])

export function adjustable(param: Param): boolean {
  // A number with no default to stand on (a float("nan") the engine sent as null) has
  // no slider range, so it is shown, not adjusted.
  if ((param.kind === "int" || param.kind === "float") && typeof param.default !== "number") return false
  return ADJUSTABLE.has(param.kind)
}

// Longest text the engine takes for one parameter (serve.TEXT_MAX).
export const TEXT_MAX = 200

// The values that differ from the part's declared defaults: exactly what Apply
// writes back. Sending only the diff means an untouched panel sends {}.
export function dirtyValues(params: Param[], values: Params): Params {
  const out: Params = {}
  for (const param of params) {
    if (!adjustable(param)) continue
    const held = values[param.name]
    if (held === undefined || held === param.default) continue
    out[param.name] = held
  }
  return out
}

/** The saved variant the sliders are standing on, if any: every adjustable parameter
 * reads what that variant saved, or its default where the variant is silent. Two can
 * hold the same values, so `prefer` (the one last picked or saved) wins a tie. */
export function currentVariant(params: Param[], values: Params, variants: Variant[], prefer?: string | null): Variant | null {
  const rows = params.filter(adjustable)
  const matching = variants.filter((v) => rows.every((p) => (values[p.name] ?? p.default) === (v.values[p.name] ?? p.default)))
  return matching.find((v) => v.name === prefer) ?? matching[0] ?? null
}

// A project measurement, narrowed to what a detent needs. Structural on purpose:
// the workbench's ProjectMeasurement carries more fields and assigns without a cast.
export interface Measurement {
  value_mm: number
}

// Names that describe a printed wall. A wall is printed in whole extrusion lines,
// so 1.2 mm on a 0.4 mm nozzle is three lines and 1.3 mm is three lines plus a gap.
const WALLISH = /wall|thickness|lip|rim|shell/

// The stops a float slider hands the pointer: the declared default, anything the
// project measured, and, on a wall, every whole number of extrusion lines.
// An int slider gets none. Its every stop is already a detent.
export function detentsFor(
  param: Param,
  measurements: Measurement[] | undefined,
  nozzle = 0.4,
  restLabel = "default",
): Detent[] {
  if (param.kind !== "float" || typeof param.default !== "number") return []
  const { lo, hi, step } = rangeFor(param, false)
  const inside = (value: number) => Number.isFinite(value) && value >= lo && value <= hi

  // Pushed in priority order, so the first label on a value is the one that wins.
  const found: Detent[] = [{ value: param.default, label: restLabel }]
  for (const m of measurements ?? []) {
    if (inside(m.value_mm)) found.push({ value: m.value_mm, label: "measured" })
  }
  if (WALLISH.test(param.name.toLowerCase()) && nozzle > 0) {
    // From two lines up. One line is a skin: it prints, it just does not hold,
    // so offering it as a stop would be offering a wall that snaps.
    for (let n = 2; n * nozzle <= hi; n += 1) {
      const value = tidy(n * nozzle, 0.001)
      if (inside(value)) found.push({ value, label: `${n} lines` })
    }
  }

  // Two stops a step apart are one stop. The key is tidied to the slider's grid,
  // the kept detent keeps its own value, so a measured 25.16 stays 25.16.
  const byValue = new Map<number, Detent>()
  for (const detent of found) {
    const key = tidy(detent.value, step)
    if (!byValue.has(key)) byValue.set(key, detent)
  }
  return [...byValue.values()].sort((a, b) => a.value - b.value)
}

export interface Fold {
  name: string
  params: Param[]
}

// The untagged parameters of a grouped part fold away under this.
export const MORE = "More"

// How a part's own tags lay out the panel. A part that tags nothing leads with every
// row and folds nothing, so it looks as it always did. Otherwise the main ones lead,
// each group folds in the order the signature first names it, and the rest go under
// "More". A main parameter leads even when it also names a group.
export function paramLayout(rows: Param[]): { lead: Param[]; folds: Fold[] } {
  if (!rows.some((p) => p.group || p.main)) return { lead: rows, folds: [] }
  const folds = new Map<string, Param[]>()
  const rest: Param[] = []
  for (const p of rows) {
    if (p.main) continue
    if (!p.group) rest.push(p)
    else folds.set(p.group, [...(folds.get(p.group) ?? []), p])
  }
  if (rest.length) folds.set(MORE, [...(folds.get(MORE) ?? []), ...rest])
  return { lead: rows.filter((p) => p.main), folds: [...folds].map(([name, params]) => ({ name, params })) }
}

// A whole number named like one of these is a dimension somebody wrote without its decimal.
const DIMENSION = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle)$/

/** A whole number that counts something. */
export const isCount = (p: Pick<Param, "name" | "kind">) => p.kind === "int" && !DIMENSION.test(p.name)

/**
 * What a person picks on a part, apart from how big its details are: counts, options, on and
 * off, words and colors, and whatever the part marks as main. Every other number is a size.
 * Anything the part put in a group of its own stays in that group.
 */
export function splitParams(rows: Param[]): { choices: Param[]; rest: Param[] } {
  const choice = (p: Param) =>
    p.main || (!p.group && (p.kind === "int" ? isCount(p) : p.kind !== "float"))
  const shown = rows.filter(adjustable)
  return { choices: shown.filter(choice), rest: shown.filter((p) => !choice(p)) }
}

/** "10 sizes", or "12 settings" where some of them are not sizes. */
export function restLabel(rest: Pick<Param, "name" | "kind">[]): string {
  const sizes = rest.every((p) => p.kind === "float" || (p.kind === "int" && !isCount(p)))
  return `${rest.length} ${sizes ? "size" : "setting"}${rest.length === 1 ? "" : "s"}`
}

/** "Brackets" for bracket_count: beside a stepper, the word count says nothing. A word that
 * takes more than an s keeps its count. */
export function countName(name: string): string {
  const one = name.replace(/_count$/, "")
  return one === name || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(one) ? name : `${one}s`
}

/** The choices as rows: grid_x and grid_y, one after the other, share one. */
export function choiceRows(choices: Param[]): (Param | [Param, Param])[] {
  const rows: (Param | [Param, Param])[] = []
  for (const p of choices) {
    const last = rows[rows.length - 1]
    if (last && !Array.isArray(last) && last.kind === "int" && p.kind === "int" && last.name.endsWith("_x") && p.name === `${last.name.slice(0, -1)}y`)
      rows[rows.length - 1] = [last, p]
    else rows.push(p)
  }
  return rows
}

const ANGLE = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/
const PLAIN = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/
const LENGTH = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/

/** Every number in a part is in mm unless its name says otherwise. */
export function unitOf(param: Param): string {
  if (LENGTH.test(param.name)) return "mm"
  return ANGLE.test(param.name) ? "°" : PLAIN.test(param.name) ? "" : "mm"
}
