import {
  Box3,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  GreaterDepth,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  Quaternion,
  Shape as Outline,
  ShapeGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  BufferAttribute,
  BufferGeometry,
} from "three"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"
import { LineSegments2 } from "three/addons/lines/LineSegments2.js"
import { isDark } from "../../theme"
import { turn } from "../turn"
import { LIGHT, ORANGE, SLATE } from "../tints"
import type { Grade } from "./grade"
import { shapeOf, type Shape } from "./shape"
import { bendOf, DRIVEN, farAt, given, inOut, out, QUIET, span, STAYS, timelineOf, vec, Way, type Bend, type Item, type Look, type Part, type Phase, type Timeline, type Laid, type Told } from "./way"

/** What stands still and is orange in the finished thing. Orange only ever says "this moves now". */
const CALM = 0xa3adb9
/** Wood glue, milky, so nobody takes a drop for the tip of a screw. */
const GLUE = 0xf6f1e4
const LINE = 1.15
const FADE = 0.26
/** How long the thing is drawn in one go before the page gets a turn, in ms. */
const SLICE = 6
/** From this share of the design on, a chosen color is what it looks like. */
const OWN = 0.25
const UP = new Vector3(0, 0, 1)
/** How long pieces that nurb has no way for take to be there. */
const APPEARS = 0.5
/** Half of what is seen round screws at least, as a share of the whole thing. */
const AROUND = 0.18

/** One step of the thing: what stands there, what comes, and when. */
export interface Step {
  id: string
  before: number[]
  parts: { part: Part; way: Way }[]
  looks: Look[]
  /** Nothing stood there before it. */
  first: boolean
  wires: Laid
}
/** What the page showed before a step: all that was there, what was new, the wires, and whether it had its real colors. */
export interface Before {
  all: Set<number>
  fresh: Set<number>
  wires: number[]
  own?: boolean
}
type Lit = MeshStandardMaterial | MeshLambertMaterial
const NONE: Laid = { during: [], after: [] }
/** How long one wire takes to go over into another, in seconds. */
const OVER = 0.3
interface Piece {
  at: Vector3
  box: Box3
  color: Color
  calm: Color
  soft: boolean
  beside?: "thing" | "place"
  drawn: {
    mesh: Mesh<Shape["mesh"], Lit>
    line: LineSegments2 | LineSegments<BufferGeometry, LineBasicMaterial> | null
    /** Its place, faintly, while it is on its way. */
    ghost: Mesh<Shape["mesh"], MeshBasicMaterial>
    /** What is hidden of it, faintly. */
    through: Mesh<Shape["mesh"], MeshBasicMaterial>
    mark: Mesh<ShapeGeometry, MeshBasicMaterial> | null
    /** For what bends: its corners as they are at rest. */
    rest: { mesh: Float32Array; lines: Float32Array; shape: Shape; bent: number } | null
  } | null
}
/** Where something is seen: standing or turned over, and how low it reaches. */
export interface Stood {
  over: boolean
  low: number
}

const quietEdge = (color: Color, dark: boolean) => color.clone().multiplyScalar(dark ? 0.45 : 0.62)

/** A bit of wall or desk, and how much of it is seen: `in_use.py` has the same. */
const PLACE = 0x64748b
const PLACE_SHARE = 0.2

/** A piece that stands still: gray, slate or light gray like the finished thing, and what has a color of its own only calmer. */
function calmOf(color: string | undefined): Color {
  if (!color) return new Color(CALM)
  const own = new Color(color)
  if (own.getHex() === SLATE || own.getHex() === LIGHT) return own
  const { h, s, l } = own.getHSL({ h: 0, s: 0, l: 0 })
  return (h < 0.11 || h > 0.97) && s > 0.45 && l > 0.15 ? new Color(CALM) : own.lerp(new Color(CALM), 0.55)
}

/** So many steps with screws somebody sees from close by in a short film. */
const SHOWN = 2
/** The kinds of pieces that come in a step. "Shelf A" and "Shelf B" are one, and so are all screws. */
const sorts = (step: Step): string[] => step.parts.map(({ part }) => (DRIVEN.includes(part.kind) ? "driven" : part.name.split(/[,(]/)[0].trim().replace(/ (?:[A-Z]{1,2}|\d+)$/, "")))

/** The thing somebody puts together, out of the engine's numbers. A piece is made when a step first needs it. */
export class Thing {
  root = new Group()
  box = new Box3()
  middle: Vector3
  steps: Step[] = []
  /** All of them. A piece that nurb has no way in for appears in its place. */
  film: Step[] = []
  private pieces: Piece[]
  /** Its shapes by name. A better answer about the same design takes them over, and the last one that has them throws them away. */
  private shapes: { by: Map<string, Shape>; users: number }
  private bends = new Map<number, Bend[]>()
  private screws = new Map<number, { way: Vector3; held: number; kind: "hex" | "slot" | "cross" }>()
  private marks = new Map<string, ShapeGeometry>()
  private wires: { mesh: Mesh<TubeGeometry, Lit>; color: Color; calm: Color; high: number }[] = []
  private glue = new InstancedMesh(new SphereGeometry(1, 10, 8), new MeshStandardMaterial({ color: GLUE, roughness: 0.35 }), 1600)
  private lines = new Map<string, { slow: Timeline; brisk: Timeline }>()
  private gone = false
  /** How much of the whole picture is there, 0 to 1: the finished thing goes as one before its film begins. Piece by piece somebody would look into it. */
  faint = 1
  /** Every piece wears its own color all the time, see `wearOwn`. */
  private real = false
  private grade: Pick<Grade, "thin" | "plain"> = { thin: false, plain: false }
  /** Its film would be too fast to follow with a visit to every screw. */
  short = false

  constructor(readonly told: Told, private numbers: ArrayBuffer, order: string[], before: Thing | null = null, /** As the page is, and a project's page has a video for each. */ readonly dark = isDark) {
    this.shapes = before && !before.gone ? before.shapes : { by: new Map(), users: 0 }
    this.shapes.users++
    for (const shape of told.shapes) if (shape.corners[0] + shape.corners[1] * 6 > numbers.byteLength) throw new Error("the shapes are cut short")
    this.pieces = told.objects.map(({ shape, at, color, soft, beside }) => {
      // Its box, off the packed corners, so a piece nobody drew yet can already be looked at.
      const { corners, size } = told.shapes[shape]
      const packed = new Uint16Array(numbers, corners[0], corners[1] * 3)
      const [low, high] = [[65535, 65535, 65535], [0, 0, 0]]
      for (let i = 0; i < packed.length; i++) {
        if (packed[i] < low[i % 3]) low[i % 3] = packed[i]
        if (packed[i] > high[i % 3]) high[i % 3] = packed[i]
      }
      const place = vec(at)
      return { at: place, box: new Box3(vec(low).multiplyScalar(size / 65535).add(place), vec(high).multiplyScalar(size / 65535).add(place)), color: new Color(beside === "place" ? PLACE : (color ?? ORANGE)), calm: beside ? new Color(beside === "place" ? PLACE : color) : calmOf(color), soft: !!soft, beside, drawn: null }
    })
    for (const id of order) {
      const step = told.steps[id]
      if (!step) continue
      if (!("parts" in step)) continue
      const { before } = step
      const parts = step.parts.filter(({ objects }) => objects.length)
      for (const { gives } of parts) for (const { objects, springs } of gives ?? []) for (const i of objects) this.bends.set(i, springs.map(bendOf))
      const made: Step = {
        id,
        before,
        parts: parts.map((part) => ({ part, way: new Way(part, this.around(part.objects).getSize(new Vector3()).length() / 2) })),
        looks: step.looks.map((look, n) => this.placed(look, parts, n, before)),
        first: !before.length,
        wires: step.wires ?? NONE,
      }
      for (const { part, way } of made.parts) if (part.kind === "screw" && part.held && /screw|bolt/i.test(part.name)) this.screws.set(part.objects[0], { way: way.axis, held: part.held, kind: /hex|socket/i.test(part.name) ? "hex" : /slot/i.test(part.name) ? "slot" : "cross" })
      if (!parts.length) continue
      // As long as nurb looks for a way in, the step keeps its picture. The film doesn't wait for it.
      if (step.still !== "looking") this.steps.push(made)
      this.film.push(made)
    }
    this.box = this.around(this.end)
    this.middle = this.box.getCenter(new Vector3())
    this.glue.count = 0
    this.glue.frustumCulled = false
    this.root.add(this.glue)
    this.root.matrixAutoUpdate = false
  }

  /** It hangs on a wall, so there is no table under it. */
  get hangs(): boolean {
    return this.pieces.some(({ beside, box }) => beside === "place" && box.max.z - box.min.z > 1)
  }

  get end(): number[] {
    return this.told.end
  }

  has(id: string | undefined): boolean {
    return this.steps.some((step) => step.id === id)
  }

  /** All that is in the picture once a step is done. */
  after(step: Step): number[] {
    return [...step.before, ...step.parts.flatMap(({ part }) => part.objects)]
  }

  /** The look at screws with a corner of the piece they hold in it. Close behind a large board nobody could tell where they are. */
  private placed(look: Look, parts: Part[], group: number, before: number[]): Look {
    if (parts.some((part) => part.group === group && !DRIVEN.includes(part.kind))) return look
    const held = parts.filter((part) => !DRIVEN.includes(part.kind)).flatMap(({ objects }) => objects)
    const { min, max } = this.around(held.length ? held : before.length ? before : this.end)
    const box = new Box3(vec(look.box[0]), vec(look.box[1]))
    const middle = box.getCenter(new Vector3())
    box.expandByPoint(new Vector3(...([0, 1, 2] as const).map((k) => (Math.abs(min.getComponent(k) - middle.getComponent(k)) < Math.abs(max.getComponent(k) - middle.getComponent(k)) ? min : max).getComponent(k))))
    // And from as far that somebody sees where on the thing they are. One screw in a cart would fill the picture with a gray wall.
    box.expandByVector(box.getSize(new Vector3()).multiplyScalar(-0.5).addScalar(this.told.whole * AROUND).max(new Vector3()))
    return { ...look, box: [box.min.toArray(), box.max.toArray()] }
  }

  /** All that has to be made before a step can be shown, or the finished thing without one. A wire's number comes after those of all pieces. */
  needs(step?: Step): number[] {
    const wires = step ? [...step.wires.during, ...step.wires.after] : (this.told.laid ?? [])
    return [...(step ? this.after(step) : this.end), ...wires.map((n) => this.pieces.length + n)]
  }
  private made(i: number): boolean {
    return i < this.pieces.length ? !!this.pieces[i].drawn : !!this.wires[i - this.pieces.length]
  }

  /** The room that all of a step takes: what stands there, and the ways of what comes. */
  whereabouts(step: Step): Look["box"] {
    const box = this.around(this.after(step))
    for (const look of step.looks) box.union(new Box3(vec(look.box[0]), vec(look.box[1])))
    return [box.min.toArray(), box.max.toArray()]
  }

  private around(objects: number[]): Box3 {
    return objects.reduce((box, i) => box.union(this.pieces[i].box), new Box3())
  }

  timeline(step: Step, film: boolean): Timeline {
    const key = `${step.id}`
    if (!this.lines.has(key)) {
      const looksBefore = (all: Step[]) => {
        const n = all.indexOf(step)
        return n > 0 ? (all[n - 1].looks.at(-1) ?? null) : null
      }
      const make = (all: Step[], film: boolean) => timelineOf(step, this.told.whole, looksBefore(all), film, film && this.short, this.film.slice(0, this.film.indexOf(step)).filter((one) => sorts(one).includes("driven")).length >= SHOWN)
      this.lines.set(key, { slow: make(this.steps, false), brisk: make(this.film, true) })
    }
    return this.lines.get(key)![film ? "brisk" : "slow"]
  }

  /** Whether steps before it showed all of its kinds of pieces already. */
  again(step: Step): boolean {
    const seen = new Set(this.film.slice(0, this.film.indexOf(step)).flatMap(sorts))
    return sorts(step).every((one) => seen.has(one))
  }

  /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
   * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
  wearOwn() {
    const size = ({ box }: Piece) => {
      const { x, y, z } = box.getSize(new Vector3())
      return x * y + y * z + z * x
    }
    // Screws and a board always have a color, and say nothing about the design.
    const [all, chosen] = this.end.reduce(([all, chosen], i) => {
      const [much, { color }] = [size(this.pieces[i]), this.told.objects[i]]
      return [all + much, chosen + (color && ![SLATE, LIGHT, ORANGE].includes(new Color(color).getHex()) ? much : 0)]
    }, [0, 0])
    this.real = chosen > all * OWN
    if (this.real) for (const piece of this.pieces) piece.calm = piece.color.clone()
  }

  /** From now on the film shows only the main things. */
  shorten() {
    this.short = true
    this.lines.clear()
  }

  /** How it stands on the table in a phase: turned over or not, and its lowest point then. */
  stood(step: Step, timeline: Timeline, phase: Phase): Stood {
    const there = [...step.before, ...timeline.phases.slice(0, timeline.phases.indexOf(phase)).flatMap(({ items }) => items.flatMap(({ part }) => part.objects))]
    return { over: phase.look.over, low: this.lowest(there.length ? there : phase.items.flatMap(({ part }) => part.objects), phase.look.over) }
  }
  lowest(objects: number[], over: boolean): number {
    const box = this.around(objects)
    return over ? 2 * this.middle.z - box.max.z : box.min.z
  }

  // ---- making its pieces ----

  /** Makes what these need, a little at a time so that the page stays usable. `false` when it was thrown away meanwhile. */
  async prepare(objects: number[], still: () => boolean = () => true): Promise<boolean> {
    let since = performance.now()
    for (const i of objects) {
      if (this.made(i)) continue
      if (performance.now() - since > SLICE) {
        await turn()
        if (this.gone || !still()) return false
        since = performance.now()
      }
      if (i < this.pieces.length) this.make(i)
      else this.lead(i - this.pieces.length)
    }
    return !this.gone
  }
  ready(objects: number[]): boolean {
    return objects.every((i) => this.made(i))
  }

  private named(n: number): string {
    return this.told.shapes[n].name ?? `${n}`
  }
  private lit(roughness: number, more: object): Lit {
    return this.grade.plain ? new MeshLambertMaterial(more) : new MeshStandardMaterial({ metalness: 0, roughness, ...more })
  }
  private edged(shape: Shape) {
    if (!this.grade.thin) return new LineSegments2(shape.edges, new LineMaterial({ linewidth: LINE, toneMapped: false }))
    shape.thin ??= new BufferGeometry().setAttribute("position", new BufferAttribute(shape.lines.slice(), 3))
    return new LineSegments(shape.thin, new LineBasicMaterial({ toneMapped: false }))
  }

  /** From now on it is drawn like this, with all that is made already. */
  draw(grade: Grade) {
    if (grade.thin === this.grade.thin && grade.plain === this.grade.plain) return
    this.grade = grade
    this.pieces.forEach(({ drawn }, i) => {
      if (!drawn) return
      drawn.mesh.material.dispose()
      drawn.mesh.material = this.lit(0.85, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
      if (!drawn.line) return
      drawn.line.removeFromParent()
      drawn.line.material.dispose()
      drawn.line = this.edged(drawn.rest?.shape ?? this.shapes.by.get(this.named(this.told.objects[i].shape))!)
      if (drawn.rest) drawn.line.frustumCulled = false
      drawn.mesh.add(drawn.line)
    })
    this.wires.forEach(({ mesh }) => {
      mesh.material.dispose()
      mesh.material = this.lit(0.7, { side: DoubleSide })
    })
  }

  private make(i: number) {
    const piece = this.pieces[i]
    if (piece.drawn || this.gone) return
    const n = this.told.objects[i].shape
    const bends = this.bends.has(i)
    let shape = this.shapes.by.get(this.named(n))
    if (!shape) this.shapes.by.set(this.named(n), (shape = shapeOf(this.told.shapes[n], this.numbers, this.real)))
    // What bends has a shape of its own.
    const own = bends ? shapeOf(this.told.shapes[n], this.numbers, this.real) : shape
    const mesh = new Mesh(own.mesh, this.lit(0.85, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }))
    mesh.castShadow = mesh.receiveShadow = true
    const line = own.lines.length && !piece.soft && piece.beside !== "place" ? this.edged(own) : null
    const ghost = new Mesh(shape.mesh, new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, color: ORANGE, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
    if (piece.beside === "place") mesh.receiveShadow = false
    mesh.userData.beside = piece.beside
    if (this.real || piece.beside) ghost.material.color.copy(piece.color)
    const through = new Mesh(own.mesh, new MeshBasicMaterial({ transparent: true, depthWrite: false, depthFunc: GreaterDepth, toneMapped: false, color: this.real || piece.beside ? piece.color : ORANGE }))
    // After all that stands and before the piece itself, so it never shows through itself.
    through.renderOrder = 1
    mesh.add(through)
    if (line) mesh.add(line)
    mesh.matrixAutoUpdate = ghost.matrixAutoUpdate = false
    ghost.matrix.makeTranslation(piece.at)
    if (bends) for (const one of [mesh, line, through]) if (one) one.frustumCulled = false
    this.root.add(mesh, ghost)
    const mark = this.markOf(i)
    if (mark) mesh.add(mark)
    piece.drawn = { mesh, line, ghost, through, mark, rest: bends ? { mesh: (own.mesh.attributes.position.array as Float32Array).slice(), lines: own.lines, shape: own, bent: 0 } : null }
  }

  /** Makes a wire, a round line along its points. */
  private lead(n: number) {
    const { color, r, points } = this.told.wires![n]
    const line = new CatmullRomCurve3(points.map(vec))
    const own = new Color(color)
    const mesh = new Mesh<TubeGeometry, Lit>(new TubeGeometry(line, Math.max(points.length - 1, 2), r, 8), this.lit(0.7, { side: DoubleSide }))
    mesh.castShadow = mesh.receiveShadow = true
    mesh.visible = false
    this.root.add(mesh)
    this.wires[n] = { mesh, color: own, calm: this.real ? own : own.clone().lerp(new Color(CALM), 0.5), high: points.reduce((sum, [, , z]) => sum + z, 0) / points.length }
  }

  /** Shows wires, each as much as this says, from its quiet color at 0 to its own at 1. */
  private laid(share: (n: number) => number, real: (high: number) => number) {
    this.wires.forEach(({ mesh, color, calm, high }, n) => {
      const alpha = share(n)
      mesh.visible = alpha > 0.004
      if (!mesh.visible) return
      const { material } = mesh
      material.color.copy(calm).lerp(color, real(high))
      material.opacity = alpha
      if (material.transparent !== alpha < 0.996) {
        material.transparent = alpha < 0.996
        material.needsUpdate = true
      }
    })
  }

  /** The drive on a screw's head, because one that is drawn as a plain cylinder doesn't show that it turns. */
  private markOf(i: number) {
    const screw = this.screws.get(i)
    if (!screw) return null
    const { way, held, kind } = screw
    if (!this.marks.has(kind)) {
      const outline = new Outline()
      const [w, l] = [0.13, 0.62]
      const points = kind === "hex" ? Array.from({ length: 6 }, (_, k) => [0.55 * Math.cos((k * Math.PI) / 3), 0.55 * Math.sin((k * Math.PI) / 3)])
        : kind === "slot" ? [[-l, -w], [l, -w], [l, w], [-l, w]]
        : [[-w, -l], [w, -l], [w, -w], [l, -w], [l, w], [w, w], [w, l], [-w, l], [-w, w], [-l, w], [-l, -w], [-w, -w]]
      points.forEach(([x, y], k) => (k ? outline.lineTo(x, y) : outline.moveTo(x, y)))
      this.marks.set(kind, new ShapeGeometry(outline))
    }
    const { box, at } = this.pieces[i]
    const size = box.getSize(new Vector3()).toArray().filter((_, k) => Math.abs(way.getComponent(k)) < 0.7)
    const r = Math.min(...size) / 2
    const mark = new Mesh(this.marks.get(kind)!, new MeshBasicMaterial({ toneMapped: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
    mark.matrixAutoUpdate = false
    mark.matrix.compose(box.getCenter(new Vector3()).addScaledVector(way, held / 2 + r * 0.03).sub(at), new Quaternion().setFromUnitVectors(UP, way), new Vector3(r, r, r))
    return mark
  }

  // ---- where everything is at a moment ----

  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(step: Step, t: number, film: boolean, crossed: number, was: Before | null) {
    const { phases } = this.timeline(step, film)
    this.faint = 1
    if (was?.own && step.first) {
      const comes = Math.min(...phases[0].items.map(({ shown }) => shown))
      if (t < comes) {
        this.finish(99)
        this.faint = 1 - out(span(t, 0, Math.min(FADE, comes)))
        return
      }
      was = null
    }
    const before = new Set(step.before)
    // Once all of it is there and only what it is for goes on, the made thing has its own colors.
    const made = this.isFor(step)
    const moving = new Map<number, [Item, Phase]>()
    for (const phase of phases) for (const item of phase.items) for (const i of item.part.objects) moving.set(i, [item, phase])
    this.pieces.forEach((piece, i) => {
      if (!piece.drawn) return
      const here = moving.get(i)
      if (here) return this.move(i, here[0], t, film, here[1] === phases[0] ? crossed : 0)
      let alpha = 0
      let edge = quietEdge(piece.calm, this.dark())
      const color = piece.calm.clone()
      if (before.has(i)) {
        alpha = !was || was.all.has(i) ? 1 : out(span(t, 0, FADE))
        if (was?.fresh.has(i) && !this.real) edge = new Color(ORANGE).lerp(edge, span(t, 0, FADE))
        for (const phase of phases) {
          const now = Math.min(span(t, phase.from + phase.travel * 0.5, phase.from + phase.travel), 1 - span(t, phase.until - 0.1, phase.until + 0.25))
          if (phase.look.pale?.includes(i)) alpha = Math.min(alpha, MathUtils.lerp(1, 0.16, now))
          const aside = phase.items.find(({ part }) => part.aside?.includes(i))
          if (aside) alpha = Math.min(alpha, 1 - Math.min(span(t, phase.from, phase.from + 0.3), 1 - span(t, aside.end, aside.end + 0.3)))
        }
      } else if (was?.all.has(i)) alpha = 1 - span(t, 0, FADE)
      if (made) {
        color.lerp(piece.color, was?.own ? 1 : span(t, 0, FADE))
        edge = quietEdge(color, this.dark())
      } else if (was?.own) {
        const calm = before.has(i) ? span(t, 0, FADE) : 0
        color.lerp(piece.color, 1 - calm)
        edge = quietEdge(color, this.dark())
      }
      this.wear(i, { color, edge, alpha, veil: alpha < 0.996 })
    })
    this.glueOn(phases, t)
    // While anything moves exactly those lie there that were held against it.
    const items = phases.flatMap((phase) => phase.items)
    const [starts, sits] = [Math.min(...items.map(({ start }) => start)), Math.max(...items.map(({ end }) => end)) + (film ? 0 : STAYS)]
    const over = film ? 0.2 : OVER
    const [came, comes] = [span(t, 0, Math.min(over, starts)), span(t, sits, sits + over)]
    const { during, after } = step.wires
    this.laid((n) => {
      const now = during.includes(n) ? (!was || was.wires.includes(n) ? 1 : came) : was?.wires.includes(n) ? 1 - came : 0
      return MathUtils.lerp(now, after.includes(n) ? 1 : 0, comes)
    }, () => (was?.own ? 1 - came : 0))
  }

  /** Whether a step only puts what the finished thing is for in its place. */
  private isFor(step: Step): boolean {
    return step.parts.length > 0 && step.parts.every(({ part }) => part.objects.every((i) => this.pieces[i].beside))
  }

  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t: number, was: Before | null = null) {
    this.faint = 1
    const end = new Set(this.end)
    const tall = Math.max(this.box.max.z - this.box.min.z, 1)
    const last = this.film.at(-1)
    const real = (high: number) => last && this.isFor(last) ? 1 : inOut(span(t, 0.35 + high * 0.8, 0.95 + high * 0.8))
    const laid = this.told.laid ?? []
    this.laid((n) => (laid.includes(n) ? (!was || was.wires.includes(n) ? 1 : span(t, 0, OVER)) : was?.wires.includes(n) ? 1 - span(t, 0, OVER) : 0), (z) => real((z - this.box.min.z) / tall))
    this.pieces.forEach((piece, i) => {
      if (!piece.drawn) return
      const high = (piece.box.min.z / 2 + piece.box.max.z / 2 - this.box.min.z) / tall
      const color = piece.calm.clone().lerp(piece.color, real(high))
      this.wear(i, { color, edge: quietEdge(color, this.dark()), alpha: end.has(i) ? 1 : 0, veil: false })
    })
    this.glue.count = 0
  }

  private move(i: number, { part, way, legs, shown, start, end }: Item, t: number, film: boolean, crossed: number) {
    const piece = this.pieces[i]
    const { mesh } = piece.drawn!
    const there = part.kind === "there"
    const alpha = Math.max(out(crossed), there ? inOut(span(t, shown, shown + APPEARS)) : out(span(t, shown, shown + 0.24)))
    const { off, turn, give } = way.pose(farAt(legs, t - start, way.long))
    const calm = there ? span(t, shown + APPEARS, end + 0.2) : film ? span(t, end, end + 0.2) : span(t, end + STAYS, end + STAYS + QUIET)
    const own = this.real || !!piece.beside
    const accent = own ? piece.color : new Color(ORANGE)
    // It stays outlined until the next step, for somebody who looks up late.
    this.wear(i, { color: accent.clone().lerp(piece.calm, calm), edge: own ? quietEdge(accent, this.dark()) : quietEdge(accent, this.dark()).lerp(accent, calm), alpha, veil: false, heavy: calm > 0.5 && !own, through: 0.35 * (1 - calm) * alpha, ghost: way.long ? alpha * (1 - span(span(t, start, end), 0.55, 0.95)) * (this.dark() ? 0.26 : 0.2) : 0 })
    mesh.matrix.makeTranslation(piece.at)
    mesh.matrix.premultiply(new Matrix4().makeTranslation(way.about.clone().negate()))
    mesh.matrix.premultiply(new Matrix4().makeRotationFromQuaternion(turn))
    mesh.matrix.premultiply(new Matrix4().makeTranslation(way.about.clone().add(off)))
    for (const { objects } of part.gives ?? []) for (const one of objects) this.bend(one, give)
  }

  private wear(i: number, { color, edge, alpha, veil, heavy = false, through = 0, ghost = 0 }: { color: Color; edge: Color; alpha: number; veil: boolean; heavy?: boolean; through?: number; ghost?: number }) {
    const { at, drawn, beside } = this.pieces[i]
    const { mesh, line, mark, ghost: place, through: hidden } = drawn!
    if (beside === "place") alpha *= PLACE_SHARE
    mesh.visible = alpha > 0.004
    place.visible = ghost > 0.01
    if (!mesh.visible) return
    mesh.matrix.makeTranslation(at)
    const over = alpha < 0.996 || through > 0.01
    for (const material of [mesh.material, line?.material]) {
      if (!material) continue
      material.opacity = alpha
      if (material.transparent !== over) {
        material.transparent = over
        material.needsUpdate = true
      }
      // What went pale is drawn first and hides nothing, not even what is already in it.
      material.depthWrite = !veil
    }
    mesh.material.color.copy(color)
    mesh.renderOrder = veil ? 0.5 : over ? 2 : 0
    mesh.castShadow = alpha > 0.6
    if (line) {
      line.renderOrder = mesh.renderOrder
      line.material.color.copy(edge)
      if (!this.grade.thin) line.material.linewidth = heavy ? 2 : LINE
    }
    hidden.visible = through > 0.01
    hidden.material.opacity = through
    place.material.opacity = ghost
    if (mark) {
      mark.visible = alpha > 0.5
      mark.material.color.copy(edge).multiplyScalar(0.6)
    }
  }

  /** Draws a piece with its springs pushed back. */
  private bend(i: number, share: number) {
    const { at, drawn } = this.pieces[i]
    const [rest, bends] = [drawn?.rest, this.bends.get(i)]
    if (!rest || !bends || rest.bent === share) return
    rest.bent = share
    const point = new Vector3()
    const pushed = (from: Float32Array, into: Float32Array) => {
      for (let n = 0; n < from.length; n += 3) {
        given(point.set(from[n], from[n + 1], from[n + 2]).add(at), bends, share).sub(at)
        into[n] = point.x
        into[n + 1] = point.y
        into[n + 2] = point.z
      }
      return into
    }
    const corners = rest.shape.mesh.attributes.position as BufferAttribute
    pushed(rest.mesh, corners.array as Float32Array)
    corners.needsUpdate = true
    if (!rest.lines.length) return
    const moved = pushed(rest.lines, new Float32Array(rest.lines.length))
    if (!rest.shape.thin) return void rest.shape.edges.setPositions(moved)
    ;(rest.shape.thin.attributes.position.array as Float32Array).set(moved)
    rest.shape.thin.attributes.position.needsUpdate = true
  }

  /** Which way the side of a piece looks that this point lies on, so that a drop lies flat on it. */
  private faces(part: Part, at: Vector3): Vector3 {
    const near = part.objects.map((i) => this.pieces[i].box).reduce((best, box) => (box.distanceToPoint(at) < best.distanceToPoint(at) ? box : best))
    const far = [0, 1, 2].map((k) => Math.min(Math.abs(at.getComponent(k) - near.min.getComponent(k)), Math.abs(at.getComponent(k) - near.max.getComponent(k))))
    return new Vector3().setComponent(far.indexOf(Math.min(...far)), 1)
  }

  private glueOn(phases: Phase[], t: number) {
    let n = 0
    for (const { glue, items } of phases) {
      if (!glue) continue
      const size = this.told.whole * 0.016
      for (const { part, end } of items) (part.glue ?? []).forEach((at, i, all) => {
        const late = (i / all.length) * 0.7
        const grown = size * out(span(span(t, ...glue), late, late + 0.3))
        // The piece presses it flat, and it is gone between the two once that sits.
        const pressed = span(t, end - 0.35, end)
        const wide = grown * (1 + 0.9 * pressed)
        if (grown > 0 && pressed < 1 && n < 1600) this.glue.setMatrixAt(n++, new Matrix4().compose(vec(at), new Quaternion().setFromUnitVectors(UP, this.faces(part, vec(at))), new Vector3(wide, wide, grown * 0.1 * (1 - 0.8 * pressed))))
      })
    }
    this.glue.count = n
    if (n) this.glue.instanceMatrix.needsUpdate = true
  }

  dispose() {
    if (this.gone) return
    this.gone = true
    for (const { drawn } of this.pieces) {
      if (!drawn) continue
      for (const one of [drawn.mesh, drawn.line, drawn.ghost, drawn.through, drawn.mark]) one?.material.dispose()
      drawn.rest?.shape.mesh.dispose()
      drawn.rest?.shape.edges.dispose()
      drawn.rest?.shape.thin?.dispose()
    }
    if (!--this.shapes.users) for (const { mesh, edges, thin } of this.shapes.by.values()) {
      mesh.dispose()
      edges.dispose()
      thin?.dispose()
    }
    for (const mark of this.marks.values()) mark.dispose()
    this.wires.forEach(({ mesh }) => {
      mesh.geometry.dispose()
      mesh.material.dispose()
    })
    this.glue.geometry.dispose()
    this.glue.material.dispose()
    this.glue.dispose()
    this.root.clear()
    this.root.removeFromParent()
  }
}
