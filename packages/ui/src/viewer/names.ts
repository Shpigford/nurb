import { Box3, Color, Mesh, MeshBasicMaterial, NearestFilter, Raycaster, Scene, Vector2, Vector3, WebGLRenderTarget, type Group, type PerspectiveCamera, type WebGLRenderer } from "three"
import { BESIDE, columns, crosses, type Order, type Room, type Row, type Side } from "./columns"
import { meshesOf, piecesOf } from "./scene"

/** The type of every label on the 3D view. */
const SIZE = 12
export const LINE = 16
const GAP = 8
export const FONT = `500 ${SIZE}px "Instrument Sans", system-ui, sans-serif`
/** The widest line of a name before it takes two. */
const WIDE = 168
/** CSS pixels for each pixel of the map that says which piece is where. */
const COARSE = 3
/** How long a column takes to make room, in ms. */
const EASE = 180
/** How often the map is drawn while the view turns, in ms. */
const AGAIN = 120

/** All pieces of one name. */
interface Kind {
  lines: string[]
  wide: number
  pieces: number[]
  /** Where its line ends: on one piece and in that mesh's own mm, so it goes along with the piece. */
  spot: { mesh: Mesh; at: Vector3; piece: number } | null
  /** How many pixels of the map are its, 0 while it can't be seen. */
  seen: number
  side?: Side
  /** When it got the place it has. */
  came: number
  /** Its line has just got another spot. */
  jumped: boolean
  /** When the line got the spot it has. */
  lined: number
}
/** One name where it stands: its line begins at `x` and ends at `at`. */
export interface Placed {
  lines: string[]
  wide: number
  side: Side
  x: number
  y: number
  at: [number, number]
  alpha: number
  /** The line alone, which fades over to another spot, because on the way there it would sweep across others. */
  line: number
}

/** What a bought thing is called beside the design. Maker, model and number are for the shopping list. */
export const shortName = (name: string) => name.replace(/\s*\([^)]*\)/g, "").split(/,\s/)[0].trim()

let pen: CanvasRenderingContext2D | null | undefined
function wideOf(text: string): number {
  if (pen === undefined) pen = document.createElement("canvas").getContext("2d")
  if (!pen) return text.length * 6
  pen.font = FONT
  return pen.measureText(text).width
}

/** On two lines at most, and then about equally long ones. */
function broken(text: string): string[] {
  if (wideOf(text) <= WIDE) return [text]
  const words = text.split(" ")
  const ways = words.slice(1).map((_, n) => [words.slice(0, n + 1).join(" "), words.slice(n + 1).join(" ")])
  const longest = (way: string[]) => Math.max(...way.map(wideOf))
  return ways.reduce((a, b) => (longest(b) < longest(a) ? b : a), [text])
}

/** The names of the pieces that are drawn, each name once, with how many there are. */
export function namesOf(part: Group, called: (part: string) => string): Map<string, number[]> {
  const names = new Map<string, number[]>()
  for (const { part: of, index } of piecesOf(part)) {
    const own = meshesOf(part, index)
    if (!own.length) continue
    const rows = own.flatMap((mesh) => (mesh.userData.placed ?? []) as { called?: string; name?: string }[])
    const bought = rows.find((row) => row.called)?.called
    const name = of ? called(of) : bought ? shortName(bought) : rows.find((row) => row.name)?.name
    if (name) names.set(name, [...(names.get(name) ?? []), index])
  }
  return names
}

const eased = (since: number, now: number) => (1 - Math.min(1, Math.max(0, now - since) / EASE)) ** 3

/** The names of the pieces while they are pulled apart, in a column on either side. */
export class PieceNames {
  private kinds: Kind[]
  private meshes: Mesh[]
  private order: Order<Kind> = { [-1]: [], 1: [] }
  /** How far each name still is from its place, for a column that makes room. */
  private slide = { [-1]: { since: -Infinity, off: new Map<Kind, number>() }, 1: { since: -Infinity, off: new Map<Kind, number>() } }
  /** Where each name was in the last frame. */
  private shown = new Map<Kind, number>()
  private middle = new Vector3()
  /** How far the pieces reach from the upright line through their middle. */
  reach = 0
  private map = new WebGLRenderTarget(1, 1, { minFilter: NearestFilter, magFilter: NearestFilter })
  private copies = new Scene()
  /** From where to where the pieces reach in each row of the map. */
  private rows: [number, number][] = []
  private busy = false
  private drawn = -Infinity

  constructor(part: Group, called: (part: string) => string, private still = false, private calm = still) {
    this.kinds = [...namesOf(part, called)].map(([name, pieces]) => {
      const lines = broken(pieces.length > 1 ? `${name} × ${pieces.length}` : name)
      return { lines, wide: Math.max(...lines.map(wideOf)), pieces, spot: null, seen: 0, came: -Infinity, jumped: false, lined: -Infinity }
    })
    this.meshes = piecesOf(part).flatMap(({ index }) => meshesOf(part, index))
    for (const mesh of this.meshes) {
      const n = mesh.userData.piece.index + 1
      const copy = new Mesh(mesh.geometry, new MeshBasicMaterial({ color: new Color().setRGB((n & 255) / 255, (n >> 8) / 255, 0), toneMapped: false }))
      copy.matrixAutoUpdate = false
      copy.userData.of = mesh
      this.copies.add(copy)
    }
    this.measure()
  }

  /** The widest name, for the room the camera leaves. */
  get wide() {
    return Math.max(0, ...this.kinds.map((kind) => kind.wide))
  }
  /** How high the fuller column gets at most. */
  get tall() {
    return this.kinds.reduce((sum, kind) => sum + tallOf(kind), 0) * 0.6
  }

  /** The round room the pieces take as the view goes around them, so the columns stand still meanwhile. Again whenever the pieces moved. */
  measure(): void {
    const box = new Box3()
    for (const mesh of this.meshes) box.expandByObject(mesh)
    box.getCenter(this.middle)
    this.reach = 0
    const p = new Vector3()
    for (const mesh of this.meshes) {
      const at = mesh.geometry.getAttribute("position")
      for (let i = 0; i < at.count; i += Math.ceil(at.count / 60)) {
        mesh.localToWorld(p.fromBufferAttribute(at, i))
        this.reach = Math.max(this.reach, Math.hypot(p.x - this.middle.x, p.y - this.middle.y))
      }
    }
  }

  /** Whether it is time to look again which piece is where. */
  due(now: number) {
    return !this.busy && now - this.drawn > AGAIN
  }

  /** Draws which piece is where, and has each line end on a spot that can be seen. Says whether one moved. At once, it waits for the graphics chip. */
  look(renderer: WebGLRenderer, camera: PerspectiveCamera, width: number, height: number, now: number): Promise<boolean> | boolean {
    this.drawn = now
    const [w, h] = [Math.ceil(width / COARSE), Math.ceil(height / COARSE)]
    this.map.setSize(w, h)
    for (const copy of this.copies.children) copy.matrix.copy(copy.userData.of.matrixWorld)
    const was = { color: renderer.getClearColor(new Color()), alpha: renderer.getClearAlpha(), shadow: renderer.shadowMap.needsUpdate }
    renderer.setRenderTarget(this.map)
    renderer.setClearColor(0, 0)
    renderer.clear()
    renderer.render(this.copies, camera)
    renderer.setRenderTarget(null)
    renderer.setClearColor(was.color, was.alpha)
    renderer.shadowMap.needsUpdate = was.shadow
    const eye = camera.clone()
    const data = new Uint8Array(w * h * 4)
    if (this.still) {
      renderer.readRenderTargetPixels(this.map, 0, 0, w, h, data)
      return this.choose(data, w, h, eye)
    }
    this.busy = true
    return renderer.readRenderTargetPixelsAsync(this.map, 0, 0, w, h, data).then(() => this.choose(data, w, h, eye), () => false).finally(() => (this.busy = false))
  }

  /** Looks for every spot anew, now that each name has its side. */
  lean(): void {
    for (const kind of this.kinds) kind.spot = null
  }

  private choose(data: Uint8Array, w: number, h: number, eye: PerspectiveCamera): boolean {
    const id = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : data[(y * w + x) * 4] + data[(y * w + x) * 4 + 1] * 256) - 1
    this.rows = Array.from({ length: h }, () => [w, -1])
    const found = new Map<number, { n: number; x: number; y: number; from: number; to: number }>()
    let [from, to] = [w, 0]
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const piece = id(x, y)
      if (piece < 0) continue
      const row = this.rows[h - 1 - y]
      row[0] = Math.min(row[0], x)
      row[1] = Math.max(row[1], x)
      let one = found.get(piece)
      if (!one) found.set(piece, (one = { n: 0, x: 0, y: 0, from: w, to: 0 }))
      one.n++
      one.x += x
      one.y += y
      one.from = Math.min(one.from, x)
      one.to = Math.max(one.to, x)
      from = Math.min(from, x)
      to = Math.max(to, x)
    }
    const middle = (from + to) / 2
    const p = new Vector3()
    const wanted = new Map<number, { kind: Kind; tries: { cx: number; cy: number; best: number; x: number; y: number }[] }>()
    for (const kind of this.kinds) {
      const there = kind.pieces.filter((piece) => found.has(piece))
      kind.seen = there.reduce((sum, piece) => sum + found.get(piece)!.n, 0)
      if (!there.length) continue
      if (kind.spot) {
        // It stays for as long as it can be seen, so no line moves without a reason.
        kind.spot.mesh.localToWorld(p.copy(kind.spot.at)).project(eye)
        const [x, y] = [Math.floor(((p.x + 1) / 2) * w), Math.floor(((p.y + 1) / 2) * h)]
        if ([-1, 0, 1].some((i) => [-1, 0, 1].some((j) => id(x + i, y + j) === kind.spot!.piece))) continue
      }
      // Of several copies the outermost that can be seen well, and on it a spot toward the name, so the line crosses little else.
      const well = Math.max(...there.map((piece) => found.get(piece)!.n)) * 0.45
      const mean = (piece: number) => found.get(piece)!.x / found.get(piece)!.n
      const out = (piece: number) => (kind.side ? kind.side * (mean(piece) - middle) : Math.abs(mean(piece) - middle))
      const piece = there.filter((one) => found.get(one)!.n >= well).reduce((a, b) => (out(b) > out(a) ? b : a))
      const one = found.get(piece)!
      const edge = (kind.side ?? (mean(piece) < middle ? -1 : 1)) < 0 ? one.from : one.to
      // Some to choose from: the best one can turn out to be seen through a hole.
      const tries = [0.5, 0.75, 0.25, 0].map((much) => ({ cx: mean(piece) + (edge - mean(piece)) * much, cy: one.y / one.n, best: Infinity, x: 0, y: 0 }))
      wanted.set(piece, { kind, tries })
    }
    if (!wanted.size) return false
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const piece = id(x, y)
      const one = wanted.get(piece)
      if (!one) continue
      // Well inside the piece, where nobody has to guess what the line means.
      let inside = 0
      for (const r of [1, 2, 4, 7]) inside += +(id(x + r, y) === piece) + +(id(x - r, y) === piece) + +(id(x, y + r) === piece) + +(id(x, y - r) === piece)
      for (const spot of one.tries) {
        const score = Math.hypot(x - spot.cx, y - spot.cy) + (16 - inside) * 5
        if (score < spot.best) Object.assign(spot, { best: score, x, y })
      }
    }
    const ray = new Raycaster()
    for (const [piece, { kind, tries }] of wanted) {
      const own = this.meshes.filter((mesh) => mesh.userData.piece.index === piece)
      const hits = tries.flatMap(({ x, y }) => {
        ray.setFromCamera(new Vector2(((x + 0.5) / w) * 2 - 1, ((y + 0.5) / h) * 2 - 1), eye)
        return ray.intersectObjects(own, false).slice(0, 1)
      })
      const near = Math.min(...hits.map((hit) => hit.distance))
      const box = new Box3()
      for (const mesh of own) box.expandByObject(mesh)
      const hit = hits.find((one) => one.distance <= near + box.getSize(p).length() / 4)
      if (!hit) continue
      const mesh = hit.object as Mesh
      const at = mesh.worldToLocal(hit.point.clone())
      kind.jumped = !!kind.spot
      kind.spot = { mesh, at, piece }
    }
    return true
  }

  /** Where every name and its line are in this frame. `reach` is the design's own left and right edge, in a picture that nobody turns. */
  place(camera: PerspectiveCamera, w: number, h: number, room: Room, now: number, reach?: [number, number]): Placed[] {
    const p = new Vector3()
    const rows = new Map<Kind, Row>()
    for (const kind of this.kinds) {
      if (!kind.spot || !kind.seen) continue
      kind.spot.mesh.localToWorld(p.copy(kind.spot.at)).project(camera)
      const at: [number, number] = [((p.x + 1) / 2) * w, ((1 - p.y) / 2) * h]
      if (p.z > 1 || at[0] < room.left || at[0] > room.right || at[1] < room.top || at[1] > room.bottom) continue
      rows.set(kind, { at, wide: kind.wide, tall: tallOf(kind), seen: kind.seen })
    }
    const middle = ((this.middle.clone().project(camera).x + 1) / 2) * w
    const far = camera.position.distanceTo(this.middle)
    const half = ((this.reach / Math.sqrt(Math.max(far * far - this.reach ** 2, 1))) * camera.projectionMatrix.elements[0] * w) / 2
    const [from, to] = reach ?? [middle - half, middle + half]
    const was = this.order
    const { order, tops, ends, traded } = columns(rows, was, room, from, to)
    this.order = order
    const out: (Placed & { kind: Kind })[] = []
    const shown = new Map<Kind, number>()
    for (const side of [-1, 1] as const) {
      const slide = this.slide[side]
      let jumped = false
      for (const kind of order[side]) {
        if (kind.jumped) (jumped = true), (kind.lined = now)
        kind.jumped = false
      }
      // Somebody came, went or traded places here. The rest make room, all in the same time, so that none runs into another.
      if (jumped || was[side].length !== order[side].length || was[side].some((kind, i) => kind !== order[side][i])) {
        slide.since = now
        slide.off = new Map()
        for (const kind of order[side]) {
          const before = this.shown.get(kind)
          if (before === undefined || kind.side !== side || traded.has(kind)) kind.came = now
          else slide.off.set(kind, before - tops.get(kind)!)
        }
      }
      const left = this.calm ? 0 : eased(slide.since, now)
      for (const kind of order[side]) {
        kind.side = side
        const y = tops.get(kind)! + (slide.off.get(kind) ?? 0) * left
        shown.set(kind, y)
        // Zoomed in, the pieces reach under the columns. A name goes before it covers any of them.
        if (!this.still && this.covers(ends[side], side, kind, y)) {
          kind.came = now
          continue
        }
        // A new one waits until the others have made room.
        const coming = (since: number) => (this.calm ? 1 : Math.min(1, Math.max(0, ((now - since) / EASE) * 2 - 1)))
        out.push({ kind, lines: kind.lines, wide: kind.wide, side, x: ends[side], y: y + GAP / 2, at: rows.get(kind)!.at, alpha: coming(kind.came), line: coming(kind.lined) })
      }
    }
    this.shown = shown
    // While a column makes room, two lines can cross that won't in their places. One of them waits until that is over.
    if (!this.calm && [-1, 1].some((side) => now - this.slide[side as Side].since < EASE)) {
      const line = (one: Placed) => [one.x, lineAt(one), ...one.at]
      out.forEach((one, i) => {
        if (!out.slice(0, i).some((other) => other.line && crosses(line(one), line(other)))) return
        one.kind.lined = now
        one.line = 0
      })
    }
    return out
  }

  private covers(x: number, side: Side, kind: Kind, y: number): boolean {
    const [from, to] = side < 0 ? [x - BESIDE - kind.wide, x] : [x, x + BESIDE + kind.wide]
    return this.rows.slice(Math.max(0, Math.floor(y / COARSE)), Math.max(0, Math.ceil((y + tallOf(kind)) / COARSE))).some(([a, b]) => a * COARSE < to && b * COARSE > from)
  }

  /** Whether something still fades in or makes room. */
  moving(now: number): boolean {
    return [-1, 1].some((side) => now - this.slide[side as Side].since < EASE || this.order[side as Side].some((kind) => now - Math.max(kind.came, kind.lined) < EASE))
  }

  dispose(): void {
    this.map.dispose()
    for (const copy of this.copies.children) ((copy as Mesh).material as MeshBasicMaterial).dispose()
  }
}

const tallOf = (kind: { lines: string[] }) => kind.lines.length * LINE + GAP
/** Where a name's line begins, and the baseline of its first line of text. */
export const lineAt = ({ y, lines }: Placed) => y + (lines.length * LINE) / 2
export const BASE = 12

const NS = "http://www.w3.org/2000/svg"
const made = <K extends keyof SVGElementTagNameMap>(name: K, is: Record<string, string>) => {
  const el = document.createElementNS(NS, name)
  for (const [key, value] of Object.entries(is)) el.setAttribute(key, value)
  return el
}
const set = (el: Element, is: Record<string, number>) => {
  for (const key in is) el.setAttribute(key, is[key].toFixed(2))
}

/** The names over the canvas. Each line has the ground's color beside it, so it can be seen on a dark piece too. */
export class NamesOnPage {
  private svg = made("svg", { class: "chrome pointer-events-none absolute inset-0 z-10 size-full text-ink", "data-piece-names": "" })
  private rows = new Map<string, { all: SVGGElement; way: SVGGElement; lines: SVGLineElement[]; dot: SVGCircleElement; text: SVGTextElement }>()

  constructor(host: HTMLElement) {
    this.svg.style.font = FONT
    host.append(this.svg)
  }

  draw(names: Placed[], alpha: number): void {
    if (!names.length && !this.rows.size) return
    this.svg.style.opacity = String(alpha)
    const gone = new Set(this.rows.keys())
    for (const one of names) {
      const { lines, side, x, y, at } = one
      const key = lines.join(" ")
      gone.delete(key)
      let row = this.rows.get(key)
      if (!row) {
        const text = made("text", { fill: "currentColor" })
        lines.forEach((words, i) => text.append(Object.assign(made("tspan", { x: "0", y: String(BASE + i * LINE) }), { textContent: words })))
        row = {
          all: made("g", {}),
          way: made("g", {}),
          lines: [made("line", { class: "stroke-stage", "stroke-width": "2.75" }), made("line", { stroke: "currentColor" })],
          dot: made("circle", { class: "stroke-stage", r: "3", fill: "currentColor" }),
          text,
        }
        row.way.append(...row.lines, row.dot)
        row.all.append(row.way, text)
        this.svg.append(row.all)
        this.rows.set(key, row)
      }
      row.all.style.opacity = String(one.alpha)
      row.way.style.opacity = String(one.line)
      row.text.setAttribute("text-anchor", side < 0 ? "end" : "start")
      row.text.setAttribute("transform", `translate(${(x + side * BESIDE).toFixed(2)} ${y.toFixed(2)})`)
      for (const line of row.lines) set(line, { x1: x, y1: lineAt(one), x2: at[0], y2: at[1] })
      set(row.dot, { cx: at[0], cy: at[1] })
    }
    for (const key of gone) {
      this.rows.get(key)!.all.remove()
      this.rows.delete(key)
    }
  }

  remove(): void {
    this.svg.remove()
  }
}
