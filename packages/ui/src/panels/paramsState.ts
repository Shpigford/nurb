// Pure logic for the parameter panel: slider ranges inferred from defaults and
// the dirty-value diff. Free of React and the DOM so a plain runner can drive it.

import { inches, words } from "../format"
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

/** A typed size: "2.5", "2,5" or "2.5 mm". NaN for anything else. */
export function typedNumber(text: string) {
  const number = text.replace(/mm\s*$/i, "").trim()
  return number ? Number(number.replace(",", ".")) : NaN
}

const INCH = 25.4

/** The mm in a size as somebody writes it: "28-9/16", "1 1/2 in", "0.72" or "18 mm". A number alone is in `unit`. */
function heardMm(text: string, unit: "in" | "mm"): number {
  const [, minus, number, said] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(text) ?? []
  const [, whole, over, under] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(number ?? "") ?? []
  const size = under ? Number(whole ?? 0) + Number(over) / Number(under) : /^[\d.,]+$/.test(number ?? "") ? typedNumber(number!) : NaN
  return (minus ? -1 : 1) * size * ((said ? said.toLowerCase() === "mm" : unit === "mm") ? 1 : INCH)
}

/** A size whose number isn't in the unit its design is said in: how to say it, and how to take what is typed. */
export interface Said {
  unit: "in" | "mm"
  text: (value: number) => string
  read: (text: string) => number
  /** Is this what the size already reads, with its unit or without? A box can say less than it holds. */
  same: (text: string, value: number) => boolean
  /** A sixteenth, or a sixty-fourth of something under an inch, in the size's own numbers. */
  step: number
  snap: (value: number) => number
}

/** Null for a size that is said as it is written, which is every size of a printed design. */
export function saidIn(param: Pick<Param, "kind" | "default" | "unit" | "mm">): Said | null {
  const { unit, mm, kind } = param
  // A whole number of inches can't hold a size in mm.
  if (!unit || !mm || typeof param.default !== "number" || (kind === "int" && (unit === "mm" || mm === 1))) return null
  const small = Math.abs(param.default * mm) < INCH
  const step = kind === "int" ? 1 : (unit === "mm" ? 1 : INCH / (small ? 64 : 16)) / mm
  // Six places are finer than any tool, and keep 28.5625 × 25.4 free of a float's tail.
  const clean = (value: number) => +value.toFixed(6)
  const text = (value: number) => (unit === "in" ? inches(value * mm, true) : String(+(value * mm).toFixed(2)))
  return {
    unit,
    step,
    text,
    same: (typed, value) => typed.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === text(value) && heardMm(typed, unit) === heardMm(text(value), unit),
    read: (typed) => {
      const own = clean(heardMm(typed, unit) / mm)
      return kind === "int" && !Number.isInteger(own) ? NaN : own
    },
    snap: (value) => clean(Math.round(value / step) * step),
  }
}

/** What was typed for a size, in the size's own numbers: "4 in" and "4-1/2 in" too where that is mm. NaN for anything else, also
 * for a fraction that doesn't say what of. */
export function readSize(param: Param, text: string): number {
  const said = saidIn(param)
  if (said) return said.read(text)
  const plain = typedNumber(text)
  if (Number.isFinite(plain) || isCount(param) || unitOf(param) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(text)) return plain
  return +heardMm(text, "mm").toFixed(6)
}

/** "28-9/16 in", or null for a size that is said as it is written. */
export function sizeSaid(param: Pick<Param, "kind" | "default" | "unit" | "mm"> | undefined, value: unknown): string | null {
  const said = param && saidIn(param)
  return said && typeof value === "number" ? `${said.text(value)} ${said.unit}` : null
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
 * hold the same values, so `prefer` (the one last picked or saved) wins a tie. One that
 * holds the part's own values is only stood on by name, or nobody could get to the part. */
export function currentVariant(params: Param[], values: Params, variants: Variant[], prefer?: string | null): Variant | null {
  const rows = params.filter(adjustable)
  const matching = variants.filter((v) => rows.every((p) => (values[p.name] ?? p.default) === (v.values[p.name] ?? p.default)))
  const own = rows.every((p) => (values[p.name] ?? p.default) === p.default)
  return matching.find((v) => v.name === prefer) ?? (own ? null : matching[0]) ?? null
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
const DIMENSION = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/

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

/** Settings the part numbers, such as tag_01 to tag_05, as one row with a small box for each. */
export interface Numbered {
  /** What they share: "Tag". */
  label: string
  /** Each with its number, written as the part writes it: "01". */
  items: { number: string; param: Param }[]
}

const NUMBERED_KINDS = new Set(["str", "bool", "int", "float"])

/**
 * Puts a numbered run in one row, where its first setting stood. Only when it is plain: the
 * same name but for one number at the end, the same kind of setting, and numbers that count
 * up from 0 or 1 with none missing. So `m3` and `m4` stay apart, and so does a lone `tag_01`.
 */
export function numberedRows<T extends Param | [Param, Param]>(rows: T[]): (T | Numbered)[] {
  const runs = new Map<string, Numbered>()
  const runOf = new Map<T, Numbered>()
  for (const row of rows) {
    if (Array.isArray(row) || !NUMBERED_KINDS.has(row.kind)) continue
    const [, stem, number] = /^(\D*[^\d_])_?(\d+)$/.exec(bareName(row)) ?? []
    if (!stem) continue
    const key = [stem, row.kind, isCount(row), unitOf(row)].join()
    const run = runs.get(key) ?? { label: words(stem), items: [] }
    runs.set(key, run)
    run.items.push({ number, param: row })
    runOf.set(row, run)
  }
  for (const run of runs.values()) run.items.sort((a, b) => Number(a.number) - Number(b.number))
  const plain = ({ items }: Numbered) => {
    const first = Number(items[0].number)
    return items.length > 1 && first <= 1 && items.every((item, i) => Number(item.number) === first + i)
  }
  const placed = new Set<Numbered>()
  return rows.flatMap((row): (T | Numbered)[] => {
    const run = runOf.get(row)
    if (!run || !plain(run)) return [row]
    if (placed.has(run)) return []
    placed.add(run)
    return [run]
  })
}

const ANGLE = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/
const PLAIN = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/
const LENGTH = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/

/** Every number in a part is in mm unless its name says otherwise. */
export function unitOf(param: Param): string {
  const said = saidIn(param)
  if (said) return said.unit
  // A shared setting is "system.WALL_ANGLE".
  const name = param.name.slice(param.name.indexOf(".") + 1).toLowerCase()
  if (LENGTH.test(name) || name.endsWith("_mm")) return "mm"
  return ANGLE.test(name) ? "°" : PLAIN.test(name) ? "" : "mm"
}

const bareName = (param: Pick<Param, "name" | "kind">) =>
  param.kind === "int" || param.kind === "float" ? param.name.replace(/_(mm|deg|degrees)$/, "") : param.name

/** A setting's name as a person reads it. The unit is left to the box beside it: shelf_01_mm is "Shelf 01". */
export const paramWords = (param: Pick<Param, "name" | "kind">) => words(bareName(param))
