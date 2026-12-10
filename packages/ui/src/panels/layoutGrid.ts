/**
 * A compartment layout as the engine reads it: rows of letters from the back of the tray
 * to the front, joined by "/", where cells sharing a letter are one rectangular
 * compartment. "AAB/CDB" is two rows of three cells. These are the edits the panel makes
 * to that text; the engine's parse_layout is the judge of what is valid.
 */

export type Grid = string[][]

export interface Compartment {
  name: string
  col: number
  row: number
  cols: number
  rows: number
}

/** A rectangle of cells, inclusive at both ends. */
export interface Span {
  c0: number
  r0: number
  c1: number
  r1: number
}

export const NAMES = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
/** The engine's limit each way. */
export const MOST = 12

export function parse(layout: string): Grid | null {
  const rows = layout
    .replace(/\n/g, "/")
    .split("/")
    .map((r) => r.replace(/ /g, ""))
    .filter(Boolean)
  if (rows.length === 0 || rows.some((r) => r.length !== rows[0].length)) return null
  const grid = rows.map((r) => [...r])
  if (grid.flat().some((c) => !NAMES.includes(c))) return null
  return compartments(grid).every((c) => cellsOf(c).every(([col, row]) => grid[row][col] === c.name)) ? grid : null
}

export const serialize = (grid: Grid) => grid.map((r) => r.join("")).join("/")

export function compartments(grid: Grid): Compartment[] {
  const found = new Map<string, Span>()
  grid.forEach((line, r) =>
    line.forEach((name, c) => {
      const s = found.get(name)
      found.set(name, s ? { c0: Math.min(s.c0, c), r0: Math.min(s.r0, r), c1: Math.max(s.c1, c), r1: Math.max(s.r1, r) } : { c0: c, r0: r, c1: c, r1: r })
    })
  )
  return [...found].map(([name, s]) => ({ name, col: s.c0, row: s.r0, cols: s.c1 - s.c0 + 1, rows: s.r1 - s.r0 + 1 }))
}

function cellsOf(c: Compartment): [number, number][] {
  const out: [number, number][] = []
  for (let row = c.row; row < c.row + c.rows; row++) for (let col = c.col; col < c.col + c.cols; col++) out.push([col, row])
  return out
}

/** The smallest rectangle holding `span` and every compartment it touches, so a join stays a rectangle. */
export function closure(grid: Grid, span: Span): Span {
  let s = { c0: Math.min(span.c0, span.c1), r0: Math.min(span.r0, span.r1), c1: Math.max(span.c0, span.c1), r1: Math.max(span.r0, span.r1) }
  const all = compartments(grid)
  for (;;) {
    const touched = all.filter((c) => c.col <= s.c1 && c.col + c.cols - 1 >= s.c0 && c.row <= s.r1 && c.row + c.rows - 1 >= s.r0)
    const next = {
      c0: Math.min(s.c0, ...touched.map((c) => c.col)),
      r0: Math.min(s.r0, ...touched.map((c) => c.row)),
      c1: Math.max(s.c1, ...touched.map((c) => c.col + c.cols - 1)),
      r1: Math.max(s.r1, ...touched.map((c) => c.row + c.rows - 1)),
    }
    if (next.c0 === s.c0 && next.r0 === s.r0 && next.c1 === s.c1 && next.r1 === s.r1) return s
    s = next
  }
}

/** The compartments wholly inside `span`. */
export function inside(grid: Grid, span: Span): Compartment[] {
  return compartments(grid).filter((c) => c.col >= span.c0 && c.col + c.cols - 1 <= span.c1 && c.row >= span.r0 && c.row + c.rows - 1 <= span.r1)
}

/** Every cell of `span` made one compartment, named after the one at its back left. */
export function join(grid: Grid, span: Span): Grid {
  const s = closure(grid, span)
  const name = grid[s.r0][s.c0]
  return grid.map((line, r) => line.map((cell, c) => (r >= s.r0 && r <= s.r1 && c >= s.c0 && c <= s.c1 ? name : cell)))
}

function fresh(grid: Grid, count: number): string[] | null {
  const used = new Set(grid.flat())
  const free = [...NAMES].filter((n) => !used.has(n))
  return free.length >= count ? free.slice(0, count) : null
}

/** One compartment back into its cells, each its own compartment. Null when there are no names left. */
export function split(grid: Grid, name: string): Grid | null {
  const target = compartments(grid).find((c) => c.name === name)
  if (!target) return grid
  const names = fresh(grid, target.cols * target.rows - 1)
  if (!names) return null
  let i = 0
  return grid.map((line, r) =>
    line.map((cell, c) => (cell === name && !(r === target.row && c === target.col) ? names[i++] : cell))
  )
}

/** The grid with `cols` columns: new ones on the right as single cells, removed ones from the right. */
export function withCols(grid: Grid, cols: number): Grid | null {
  const now = grid[0].length
  if (cols < 1 || cols > MOST) return null
  if (cols <= now) return grid.map((line) => line.slice(0, cols))
  const names = fresh(grid, (cols - now) * grid.length)
  if (!names) return null
  let i = 0
  return grid.map((line) => [...line, ...Array.from({ length: cols - now }, () => names[i++])])
}

/** The grid with `rows` rows: new ones at the front as single cells, removed ones from the front. */
export function withRows(grid: Grid, rows: number): Grid | null {
  const now = grid.length
  if (rows < 1 || rows > MOST) return null
  if (rows <= now) return grid.slice(0, rows)
  const names = fresh(grid, (rows - now) * grid[0].length)
  if (!names) return null
  let i = 0
  return [...grid, ...Array.from({ length: rows - now }, () => grid[0].map(() => names[i++]))]
}
