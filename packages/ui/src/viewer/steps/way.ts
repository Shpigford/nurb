import { MathUtils, Quaternion, Vector3 } from "three"
import type { Vec3 } from "../ViewerIsland"

// What the engine says of a step (`step_moves.told`), and when each piece is where. Nothing here draws.

/** A pose on the way in: moved by `off` from its place, turned round `about` by [axis, angle] before that, its springs pushed back by `give`. */
export interface Pose {
  off: Vec3
  turn?: [number, number, number, number]
  give?: number
}
export interface Spring {
  kind: string
  at: Vec3
  along: Vec3
  out: Vec3
  deep: number
  long: number
  thick: number
  wide: number
  reach: number
}
export interface Part {
  kind: string
  name: string
  objects: number[]
  way: Pose[]
  about: Vec3
  group: number
  held?: number
  pitch?: number
  threaded?: number
  glue?: Vec3[]
  aside?: number[]
  gives?: { objects: number[]; springs: Spring[] }[]
}
/** The side to look from. `over`: the thing lies turned over. */
export interface Look {
  toward: Vec3
  over: boolean
  box: [Vec3, Vec3]
  pale?: number[]
}
/** Which of `Told.wires` lie there while pieces move, and once they sit. */
export interface Laid {
  during: number[]
  after: number[]
}
export interface Moves {
  wires?: Laid
  /** Why nurb has no way in, or "looking" as long as it looks for one. The parts just appear then. */
  still?: string
  before: number[]
  parts: Part[]
  looks: Look[]
}
/** How a drawn picture is looked at: from where, at what, and how many mm its height shows. */
export interface PictureEye {
  toward: Vec3
  middle: Vec3
  tall: number
}
export interface Told {
  whole: number
  box: [Vec3, Vec3]
  shapes: { corners: [number, number]; triangles: [number, number]; size: number; wide?: boolean; /** The same in every answer about a design. */ name?: string }[]
  objects: { shape: number; at: Vec3; color?: string; soft?: boolean; limp?: boolean; /** Not made: what the thing holds, or a bit of the wall or desk it is on. */ beside?: "thing" | "place" }[]
  end: number[]
  steps: Record<string, Moves | { still: string; wires?: Laid }>
  /** Each way that a wire lies at some time. It never moves: one that lies otherwise later is another one. */
  wires?: { color: string; r: number; points: Vec3[] }[]
  /** Those of the finished thing. */
  laid?: number[]
  eyes?: Record<string, (PictureEye | null)[]>
}

export const vec = (a: readonly number[]) => new Vector3(a[0], a[1], a[2])

/** One of the app's curves (tokens.css), solved. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const on = (m: number, a: number, b: number) => 3 * (1 - m) * (1 - m) * m * a + 3 * (1 - m) * m * m * b + m * m * m
  return (t: number) => {
    if (t <= 0) return 0
    if (t >= 1) return 1
    let [low, high] = [0, 1]
    for (let i = 0; i < 22; i++) {
      const m = (low + high) / 2
      if (on(m, x1, x2) < t) low = m
      else high = m
    }
    return on((low + high) / 2, y1, y2)
  }
}
export const inOut = bezier(0.65, 0, 0.35, 1)
export const out = bezier(0.23, 1, 0.32, 1)
const even = (t: number) => t
/** How far `t` is from `a` to `b`, 0 to 1. */
export const span = (t: number, a: number, b: number) => MathUtils.clamp((t - a) / Math.max(b - a, 1e-6), 0, 1)

/** A way as somebody's hand goes it. Between two poses it moves evenly and turns evenly round one axis, because only that was held against everything there. */
export class Way {
  private rows: { off: Vector3; turn: Quaternion; give: number }[]
  private at = [0]
  private stops = [0]
  /** What it turns round while it is screwed in. */
  axis: Vector3
  about: Vector3
  long: number

  constructor(private part: Part, reach: number) {
    this.about = vec(part.about)
    this.rows = part.way.map(({ off, turn, give }) => ({ off: vec(off), turn: turn ? new Quaternion().setFromAxisAngle(vec(turn).normalize(), turn[3]) : new Quaternion(), give: give ?? 0 }))
    const { rows, at, stops } = this
    for (let i = 1; i < rows.length; i++) at.push(at[i - 1] + rows[i].off.distanceTo(rows[i - 1].off) + reach * rows[i].turn.angleTo(rows[i - 1].turn))
    this.long = at[at.length - 1]
    this.axis = rows[0].off.clone().normalize()
    // Where it changes its way, a hand stops for a moment.
    for (let i = 1; i < rows.length - 1; i++) {
      const [a, b, c] = rows.slice(i - 1, i + 2)
      if (a.turn.angleTo(c.turn) > 1e-4 || b.off.clone().sub(a.off).normalize().dot(c.off.clone().sub(b.off).normalize()) < 0.999) stops.push(at[i])
    }
    stops.push(this.long)
  }

  /** Where it is once it has gone this far. */
  pose(far: number): { off: Vector3; turn: Quaternion; give: number } {
    const { rows, at, part } = this
    let i = Math.min(1, rows.length - 1)
    while (i < rows.length - 1 && at[i] < far) i++
    const [a, b] = [rows[Math.max(i - 1, 0)], rows[i]]
    const u = i ? span(far, at[i - 1], at[i]) : 1
    const off = a.off.clone().lerp(b.off, u)
    const turn = a.turn.clone().slerp(b.turn, u)
    if (part.pitch) turn.setFromAxisAngle(this.axis, (2 * Math.PI * Math.min(off.dot(this.axis), part.threaded ?? 0)) / part.pitch)
    else if (part.kind === "screw" && part.held) turn.setFromAxisAngle(this.axis, Math.min(off.length() / part.held, 1) * 6 * Math.PI)
    return { off, turn, give: MathUtils.lerp(a.give, b.give, u) }
  }

  /** When it is where: each stretch eased by itself, and the last bit by what holds it. One that somebody has `known` for a while is turned in quicker. */
  plan(whole: number, known = false): { legs: Leg[]; seconds: number } {
    const legs: Leg[] = []
    let t = 0
    const go = (from: number, to: number, seconds: number, ease: Leg["ease"] = inOut) => void legs.push({ t0: t, t1: (t += seconds), from, to, ease })
    const pace = (long: number) => MathUtils.clamp(0.55 + (0.9 * long) / whole, 0.55, 1.35)
    const { kind, held, threaded } = this.part
    const { rows, at, stops } = this
    for (let n = 1; n < stops.length; n++) {
      const [from, to] = [stops[n - 1], stops[n]]
      if (n > 1) t += 0.14
      const near = Math.max(from, to - Math.max(held ?? 0, 0.03 * whole))
      if (n < stops.length - 1) go(from, to, pace(to - from))
      else if (kind === "screw") {
        go(from, near, 0.4)
        t += 0.04
        go(near, to, known ? 0.9 : 1.3, even)
      } else if (kind === "thread") {
        const on = Math.max(from, to - (threaded ?? 0))
        go(from, on, 0.7)
        t += 0.08
        go(on, to, 1.6)
      } else if (kind === "heat") {
        go(from, near, 0.5)
        t += 0.2
        go(near, to, 1.3, even)
      } else if (kind === "snap" && rows.some((row) => row.give)) {
        const bent = rows.flatMap((row, i) => (row.give ? [i] : []))
        const [on, off] = [Math.max(from, at[Math.max(bent[0] - 1, 0)]), at[Math.min(bent[bent.length - 1] + 1, at.length - 1)]]
        go(from, on, pace(on - from))
        t += 0.1
        go(on, off, 0.75, even)
        go(off, to, 0.16, out)
      } else if (kind === "press") {
        go(from, near, pace(near - from))
        t += 0.14
        go(near, to, 0.45)
      } else go(from, to, pace(to - from))
    }
    return { legs, seconds: t || (kind === "there" ? 0.9 : 0.5) }
  }
}
interface Leg {
  t0: number
  t1: number
  from: number
  to: number
  ease: (u: number) => number
}

/** How far it has gone, this many seconds after it started. */
export function farAt(legs: Leg[], seconds: number, long: number): number {
  let far = seconds < 0 ? 0 : long
  for (const leg of legs) if (seconds >= leg.t0) far = MathUtils.lerp(leg.from, leg.to, leg.ease(span(seconds, leg.t0, leg.t1)))
  return seconds < 0 ? 0 : far
}

export interface Bend extends Omit<Spring, "at" | "along" | "out"> {
  at: Vector3
  along: Vector3
  out: Vector3
  side: Vector3
}
export const bendOf = (spring: Spring): Bend => {
  const [along, outward] = [vec(spring.along), vec(spring.out)]
  return { ...spring, at: vec(spring.at), along, out: outward, side: new Vector3().crossVectors(along, outward) }
}

/** A point with the springs pushed back. The engine's own sum (`way_in.given`), so change both. */
export function given(point: Vector3, bends: Bend[], share: number): Vector3 {
  const off = new Vector3()
  for (const bend of bends) {
    off.copy(point).sub(bend.at)
    const [much, x] = [bend.deep * share, off.dot(bend.along)]
    if (bend.kind === "ring") {
      off.addScaledVector(bend.along, -x)
      const far = off.length()
      if (Math.abs(far - bend.long / 2) < 5) point.addScaledVector(off, (much * MathUtils.clamp(1 - x / bend.reach, 0, 1.3)) / Math.max(far, 1e-9))
      continue
    }
    const [y, z] = [off.dot(bend.out), off.dot(bend.side)]
    if (!(y > -bend.thick - 0.06 && y < bend.deep + 0.2 && Math.abs(z) < bend.wide / 2 + 0.3)) continue
    let bent: number
    if (bend.kind === "bow") bent = (1 - Math.min(Math.abs(x) / (bend.long / 2), 1) ** 2) ** 2
    else if (x >= bend.long * 1.5) continue
    else {
      const u = MathUtils.clamp(x / bend.long, 0, 1)
      bent = (u * u * (3 - u)) / 2 + 1.5 * Math.max(x / bend.long - 1, 0)
    }
    point.addScaledVector(bend.out, -bent * much)
  }
  return point
}

export interface Item {
  part: Part
  way: Way
  legs: Leg[]
  /** When it comes into the picture, sets off and sits. */
  shown: number
  start: number
  end: number
}
export interface Phase {
  look: Look
  from: number
  until: number
  /** How long the eye travels at its start. */
  travel: number
  items: Item[]
  /** When the glue goes on. */
  glue: [number, number] | null
}
export interface Timeline {
  phases: Phase[]
  seconds: number
}

/** The eye travels longer the farther it goes round and in or out, and longest when the thing is turned over. */
function travelOf(a: Look | null, b: Look): number {
  if (!a) return 0.62
  if (a.over !== b.over) return 1.2
  const middle = ({ box }: Look) => vec(box[0]).add(vec(box[1])).multiplyScalar(0.5)
  const size = ({ box }: Look) => Math.max(vec(box[0]).distanceTo(vec(box[1])) / 2, 1e-6)
  const round = Math.acos(MathUtils.clamp(vec(a.toward).normalize().dot(vec(b.toward).normalize()), -1, 1))
  return MathUtils.clamp(0.35 + round * 0.7 + Math.abs(Math.log(size(a) / size(b))) * 0.3 + (middle(a).distanceTo(middle(b)) / size(b)) * 0.25, 0.35, 1.5)
}

/** Whether two pieces can never meet on their ways: the boxes round all of each way don't touch. */
const apart = (a: Look["box"], b: Look["box"]) => [0, 1, 2].some((k) => a[1][k] < b[0][k] || b[1][k] < a[0][k])

type Visit = { look: Look; items: { part: Part; way: Way; box: Look["box"]; /** Goes in once the others of this visit sit. */ later?: boolean }[] }

/** More alike ones than this go in while the eye stands still, wherever each is seen best. */
const MANY = 4

/** What is turned or pressed into a piece that sits already. */
export const DRIVEN = ["screw", "heat"]

/** The groups of a step as the eye goes to them. The engine gives each piece a look of its own, and for sixty alike ones it would never
 * stand still. In a `short` film of something big the eye sees the screws of a step on one side, and those on its other sides go in meanwhile.
 * It isn't turned over for screws alone there: they go in under the piece they hold. Once somebody has `known` such screws from earlier
 * steps, the eye stays with the piece for them too, as long as they come from a side that is seen. */
function visits(step: { looks: Look[]; parts: { part: Part; way: Way }[] }, short: boolean, known: boolean): Visit[] {
  const groups = step.looks.flatMap((look, n): Visit[] => {
    const items = step.parts.filter(({ part }) => part.group === n).map((one) => ({ ...one, box: look.box }))
    return items.length ? [{ look, items }] : []
  })
  const toward = ({ look }: Visit) => vec(look.toward).normalize()
  const same = (a: Visit, b: Visit) => a.items[0].part.kind === b.items[0].part.kind && a.items[0].part.name === b.items[0].part.name && a.look.over === b.look.over
  const joined = (some: Visit[]): Visit => {
    // The side that most of them are seen from.
    const from = some.map((one) => some.filter((other) => toward(one).dot(toward(other)) > 0.9).length)
    const { look } = some[from.indexOf(Math.max(...from))]
    const edge = (end: 0 | 1, pick: typeof Math.min) => [0, 1, 2].map((k) => pick(...some.map((one) => one.look.box[end][k]))) as Vec3
    return { look: { ...look, box: [edge(0, Math.min), edge(1, Math.max)], pale: [...new Set(some.flatMap((one) => one.look.pale ?? []))] }, items: some.flatMap(({ items }) => items) }
  }
  const out: Visit[] = []
  for (let n = 0; n < groups.length; ) {
    let end = n + 1
    while (end < groups.length && same(groups[n], groups[end])) end++
    if (end - n <= MANY) for (end = n + 1; end < groups.length && same(groups[n], groups[end]) && toward(groups[n]).dot(toward(groups[end])) > 0.9; ) end++
    out.push(end - n > 1 ? joined(groups.slice(n, end)) : groups[n])
    n = end
  }
  if (!short) return out
  const driven = out.filter(({ items }) => items.every(({ part }) => DRIVEN.includes(part.kind)))
  const before = out[out.indexOf(driven[0]) - 1]
  const stays = known && !!before && out.slice(out.indexOf(before) + 1).every((one) => driven.includes(one) && one.look.over === before.look.over && toward(one).dot(toward(before)) > 0)
  if (!driven.length || (!stays && driven.length < 2 && (!before || before.look.over === driven[0].look.over))) return out
  const seen = !stays && driven.filter((one) => !before || one.look.over === before.look.over).sort((a, b) => b.items.length - a.items.length)[0]
  if (!seen) return out.flatMap((one) => (one === before ? [{ look: one.look, items: [...one.items, ...driven.flatMap(({ items }) => items.map((item) => ({ ...item, later: true })))] }] : driven.includes(one) ? [] : [one]))
  return out.flatMap((one) => (one === seen ? [{ look: one.look, items: [...one.items, ...driven.filter((other) => other !== seen).flatMap(({ items }) => items)] }] : driven.includes(one) ? [] : [one]))
}

/** How long a piece stays orange once it sits, and takes to go quiet. */
export const STAYS = 0.7
export const QUIET = 0.3

/** Screws that go the same way side by side never meet, wherever each of them is. */
const abreast = (a: { part: Part; way: Way }, b: { part: Part; way: Way }) => DRIVEN.includes(a.part.kind) && DRIVEN.includes(b.part.kind) && a.way.axis.dot(b.way.axis) > 0.999

/** When everything of one step happens. In the film the waits are cut and screws go in nearly together. */
export function timelineOf(step: { looks: Look[]; parts: { part: Part; way: Way }[]; first: boolean }, whole: number, before: Look | null, film: boolean, short = false, known = false): Timeline {
  let t = 0
  const phases: Phase[] = []
  visits(step, short, known).forEach(({ look, items: group }, n) => {
    const from = t
    const travel = travelOf(before, look)
    before = look
    const glue: Phase["glue"] = group.some(({ part }) => part.glue?.length) ? [from + travel * 0.8, from + travel * 0.8 + 0.6] : null
    const at = glue ? glue[1] + (film ? 0.2 : 1.2) : from + travel + (film ? 0.2 : 0.5)
    // One screw after the other, slowly enough to count them.
    const several = new Set(group.filter(({ later }) => !later).map(({ part }) => part.group)).size > 1
    const alike = several || (group.length > 1 && ["screw", "heat", "press"].includes(group[0].part.kind) && !(step.first && n === 0))
    const gap = !alike ? 0 : film ? 0.04 : Math.min(0.45, 2.7 / group.length)
    const set: { box: Look["box"]; part: Part; way: Way; end: number }[] = []
    let sits = 0
    const items = group.map(({ part, way, box, later }, k) => {
      const { legs, seconds } = way.plan(whole, short && known)
      // Only a group was tried together. One that could meet an earlier one waits until that sits.
      const start = Math.max(at + k * (later ? 0.04 : gap), later ? sits + 0.1 : 0, ...set.filter((one) => one.part.group !== part.group && !apart(one.box, box) && !(short && abreast(one, { part, way }))).map(({ end }) => end))
      set.push({ box, part, way, end: start + seconds })
      if (!later) sits = Math.max(sits, start + seconds)
      // Where nothing stands yet it comes sooner, or the page would be empty for a moment.
      return { part, way, legs, shown: Math.max(from + travel * (step.first && n === 0 ? 0.4 : 0.7) + k * Math.min(gap, 0.06), several || later ? start - 0.4 : 0), start, end: start + seconds }
    })
    t = Math.max(...items.map(({ end }) => end)) + (film ? 0.1 : 0.3)
    phases.push({ look, from, until: t, travel, items, glue })
  })
  return { phases, seconds: t + (film ? 0.1 : STAYS + QUIET) }
}
