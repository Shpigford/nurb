import { expect, it } from "vitest"
import { columns, spread, type Order, type Row, type Side } from "./columns"

const ROOM = { left: 0, top: 0, right: 1000, bottom: 700 }
const row = (x: number, y: number, seen = 100): Row => ({ at: [x, y], wide: 120, tall: 24, seen })
const none = (): Order<number> => ({ [-1]: [], 1: [] })

/** The same numbers each time, spread over the thing. */
function some(count: number, turn = 0): Map<number, Row> {
  const rows = new Map<number, Row>()
  for (let n = 0; n < count; n++) {
    const [angle, far] = [n * 2.4 + turn, 40 + ((n * 67) % 160)]
    rows.set(n, row(500 + far * Math.cos(angle), 350 + 0.4 * far * Math.sin(angle) + ((n * 131) % 400) - 200))
  }
  return rows
}

function wrong({ order, tops, ends }: ReturnType<typeof columns<number>>, rows: Map<number, Row>) {
  const lines = ([-1, 1] as Side[]).flatMap((side) => order[side].map((k) => [ends[side], tops.get(k)! + 12, ...rows.get(k)!.at]))
  const turn = (p: number[], x: number, y: number) => (p[2] - p[0]) * (y - p[1]) - (p[3] - p[1]) * (x - p[0])
  const crossed = lines.flatMap((a, i) => lines.slice(i + 1).filter((b) => turn(a, b[0], b[1]) * turn(a, b[2], b[3]) < 0 && turn(b, a[0], a[1]) * turn(b, a[2], a[3]) < 0))
  const touching = ([-1, 1] as Side[]).flatMap((side) => order[side].slice(1).filter((k, i) => tops.get(k)! < tops.get(order[side][i])! + 24 - 1e-6))
  return [crossed.length, touching.length]
}

it("puts each name where it wants to be, and makes room evenly where two want the same", () => {
  expect(spread([10, 100], [20, 20], 0, 200)).toEqual([10, 100])
  expect(spread([50, 50], [20, 20], 0, 200)).toEqual([40, 60])
  // Against an edge they stand in line, and never past it.
  expect(spread([-30, -30, 190], [20, 20, 20], 0, 200)).toEqual([0, 20, 180])
})

it("crosses no lines and lets no names touch, with forty of them and all the way round", () => {
  let order = none()
  for (let step = 0; step < 90; step++) {
    const rows = some(40, (step * Math.PI) / 45)
    const placed = columns(rows, order, ROOM, 300, 700)
    expect(wrong(placed, rows)).toEqual([0, 0])
    expect(placed.order[-1].length + placed.order[1].length).toBe(40)
    order = placed.order
  }
})

it("comes to an end where several lines go to one spot", () => {
  const rows = new Map(Array.from({ length: 12 }, (_, n) => [n, row(450 + (n % 2) * 1e-9, 300 + (n % 3) * 1e-9)]))
  const placed = columns(rows, { [-1]: [7, 3, 11, 0, 5, 1, 9, 2, 10, 4, 8, 6], 1: [] }, ROOM, 400, 600)
  expect(placed.traded.size).toBe(0)
})

it("leaves everybody in place while nothing would cross", () => {
  const rows = new Map([[1, row(450, 200)], [2, row(460, 300)], [3, row(560, 250)]])
  const before = columns(rows, none(), ROOM, 400, 600)
  expect(before.order).toEqual({ [-1]: [1, 2], 1: [3] })
  // Over the middle now, and still to the left.
  rows.set(1, row(520, 190))
  const after = columns(rows, before.order, ROOM, 400, 600)
  expect(after.order).toEqual(before.order)
  expect(after.traded.size).toBe(0)
})

it("ends over the card in the corner, and leaves out the least that can be seen where there is no room", () => {
  const rows = new Map(Array.from({ length: 6 }, (_, n) => [n, row(600 + n, 300 + n * 30, n === 4 ? 1 : 100)]))
  const order = { [-1]: [], 1: [0, 1, 2, 3, 4, 5] }
  const { tops } = columns(rows, order, { ...ROOM, card: [700, 400] }, 300, 700)
  expect(Math.max(...tops.values()) + 24).toBeLessThanOrEqual(400)
  const tight = columns(rows, order, { ...ROOM, card: [700, 125] }, 300, 700)
  expect(tight.order[1]).toEqual([0, 1, 2, 3, 5])
})
