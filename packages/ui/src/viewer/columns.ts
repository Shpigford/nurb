/** What stands in a column: how large it is, and the spot its line goes to. */
export interface Row {
  at: [number, number]
  wide: number
  tall: number
  /** How much of it can be seen. Where there is no room for all, the one with the least goes first. */
  seen: number
}
export type Side = -1 | 1
/** Who stands on which side, from the top down. */
export type Order<K> = Record<Side, K[]>
export interface Room {
  left: number
  top: number
  right: number
  bottom: number
  /** A panel in the lower right corner, by its top left. */
  card?: [number, number]
}

/** From a name to the line that belongs to it, and between two names. */
export const BESIDE = 6
/** From the thing to where the lines of a column begin. */
export const AWAY = 30

/** Whether two lines cross. Two that only meet, like those to the same spot, don't. */
export const crosses = (a: number[], b: number[]) => {
  const off = (p: number[], x: number, y: number) => ((p[2] - p[0]) * (y - p[1]) - (p[3] - p[1]) * (x - p[0])) / (Math.hypot(p[2] - p[0], p[3] - p[1]) || 1)
  const apart = (p: number[], q: number[]) => {
    const [one, other] = [off(p, q[0], q[1]), off(p, q[2], q[3])]
    return one * other < 0 && Math.min(Math.abs(one), Math.abs(other)) > 0.01
  }
  return apart(a, b) && apart(b, a)
}

/** The tops of things in a column: each as near as it can to where it wants to be, in their order and without touching. */
export function spread(want: number[], tall: number[], top: number, bottom: number): number[] {
  // Those that push each other are a block, which stands at the mean of what its members want.
  const blocks: { sum: number; n: number; size: number }[] = []
  want.forEach((y, i) => {
    let block = { sum: y, n: 1, size: tall[i] }
    for (let before = blocks.at(-1); before && before.sum / before.n + before.size > block.sum / block.n; before = blocks.at(-1)) {
      blocks.pop()
      block = { sum: before.sum + block.sum - block.n * before.size, n: before.n + block.n, size: before.size + block.size }
    }
    blocks.push(block)
  })
  const out: number[] = []
  for (const { sum, n } of blocks) {
    let y = sum / n
    for (let i = 0; i < n; i++) y += tall[out.push(y) - 1]
  }
  let limit = bottom
  for (let i = out.length - 1; i >= 0; i--) limit = out[i] = Math.min(out[i], limit - tall[i])
  let low = top
  for (let i = 0; i < out.length; i++) low = (out[i] = Math.max(out[i], low)) + tall[i]
  return out
}

/**
 * Two columns beside a thing that reaches from `from` to `to`. Whoever had a place keeps it, and two trade theirs only when
 * their lines would cross: with the ends exchanged, both lines together are shorter, so that comes to an end.
 */
export function columns<K>(rows: Map<K, Row>, was: Order<K>, room: Room, from: number, to: number) {
  const keep = (side: Side) => was[side].filter((k) => rows.has(k))
  const order: Order<K> = { [-1]: keep(-1), 1: keep(1) }
  const stood = new Set([...order[-1], ...order[1]])
  const middle = (from + to) / 2
  const x = (k: K) => rows.get(k)!.at[0]
  const side = new Map<K, Side>()
  for (const k of rows.keys()) if (!stood.has(k)) side.set(k, x(k) < middle ? -1 : 1)
  const fresh = [...side.keys()]
  // To the side it is nearer to. Where one side gets many more, those next to the middle go over.
  for (;;) {
    const many = (at: Side) => order[at].length + fresh.filter((k) => side.get(k) === at).length
    const heavy: Side = many(-1) > many(1) ? -1 : 1
    const over = fresh.filter((k) => side.get(k) === heavy).sort((a, b) => Math.abs(x(a) - middle) - Math.abs(x(b) - middle))[0]
    if (over === undefined || many(heavy) - many(-heavy as Side) <= Math.max(3, rows.size / 4)) break
    side.set(over, -heavy as Side)
  }
  for (const k of fresh) {
    const list = order[side.get(k)!]
    const n = list.findIndex((other) => rows.get(other)!.at[1] > rows.get(k)!.at[1])
    list.splice(n < 0 ? list.length : n, 0, k)
  }
  const widest = (at: Side) => Math.max(0, ...order[at].map((k) => rows.get(k)!.wide))
  const begin = (at: Side) => (at < 0 ? Math.max(from - AWAY, room.left + widest(-1) + BESIDE) : Math.min(to + AWAY, room.right - widest(1) - BESIDE))
  const low = (at: Side) => (at > 0 && room.card && begin(1) + BESIDE + widest(1) > room.card[0] ? room.card[1] : room.bottom)
  for (const at of [-1, 1] as const) {
    while (order[at].reduce((sum, k) => sum + rows.get(k)!.tall, 0) > low(at) - room.top) {
      const least = order[at].reduce((a, b) => (rows.get(b)!.seen < rows.get(a)!.seen ? b : a))
      order[at].splice(order[at].indexOf(least), 1)
    }
  }
  const ends = { [-1]: begin(-1), 1: begin(1) } as Record<Side, number>
  const tops = new Map<K, number>()
  const stand = (at: Side) => {
    const own = order[at].map((k) => rows.get(k)!)
    spread(own.map((r) => r.at[1] - r.tall / 2), own.map((r) => r.tall), room.top, low(at)).forEach((y, i) => tops.set(order[at][i], y))
  }
  stand(-1), stand(1)
  const line = (k: K, at: Side) => [ends[at], tops.get(k)! + rows.get(k)!.tall / 2, ...rows.get(k)!.at]
  /** The first two whose lines cross, by their places. */
  const crossing = (): [Side, number, Side, number] | null => {
    for (const a of [-1, 1] as const) for (let i = 0; i < order[a].length; i++) {
      for (const b of a < 0 ? ([-1, 1] as const) : ([1] as const)) for (let j = a === b ? i + 1 : 0; j < order[b].length; j++) {
        if (crosses(line(order[a][i], a), line(order[b][j], b))) return [a, i, b, j]
      }
    }
    return null
  }
  const traded = new Set<K>()
  for (let tries = 0; tries < 400; tries++) {
    const found = crossing()
    if (!found) break
    const [a, i, b, j] = found
    const [one, other] = [order[a][i], order[b][j]]
    order[a][i] = other
    order[b][j] = one
    traded.add(one), traded.add(other)
    stand(a), stand(b)
  }
  return { order, tops, ends, traded }
}
