import { Box3, BufferGeometry, MathUtils, Mesh, Matrix4, PerspectiveCamera, Quaternion, Scene, Vector3, type WebGLRenderer } from "three"
import { Studio } from "../light"
import { leaveRenderer, takeRenderer } from "../renderer"
import { gradeFor, GRADES, WELL, type Grade } from "./grade"
import { CLOSES, LONG, OPENS, pace } from "../video/pace"
import type { Before, Step, Stood, Thing } from "./thing"
import { inOut, span, vec, type Look, type PictureEye } from "./way"

/** A place on the page, in CSS pixels from the left top of the canvas. */
export interface Room {
  left: number
  top: number
  width: number
  height: number
}
/** A drawn picture that the page shows: how it is looked at, and where it stands. */
export interface Shown {
  eye: PictureEye
  room: Room
}
export interface StageState {
  mode: "off" | "step" | "end" | "film"
  playing: boolean
  paused: boolean
  /** How often this step has been played to its end. */
  seen: number
  /** Somebody turned the thing or went in close. */
  turned: boolean
  /** Which step of the film is on: -1 while it shows the whole thing first, and as many as there are at its end. */
  beat: number
}

/** The eye: which way it stands, at which point on the table it looks and how many mm a pixel is there. The drawn pictures are flat, and `lens` is how far it has gone from that. */
interface Eye {
  /** 1 while it lies turned over, and its lowest point then. */
  over: number
  low: number
  dir: Vector3
  at: Vector3
  lens: number
  scale: number
  room: Room
}

const LENS = Math.tan(MathUtils.degToRad(12))
const FLAT = Math.tan(MathUtils.degToRad(0.75))
/** The picture and the moves cross for this long before anything moves, in seconds. */
const CROSSES = 0.3
const LEAVES = 0.45
const COLORS = 2.2
const SLOW = 0.5
const HOME: Look["toward"] = [0.589, -0.631, 0.505]
const { lerp, clamp } = MathUtils

const corners = new WeakMap<BufferGeometry, Vector3[]>()
/** The corners of a shape that reach farthest, each some way round. All others lie between them, so whoever asks where it ends needs only these. */
function outermost(shape: BufferGeometry): Vector3[] {
  const known = corners.get(shape)
  if (known) return known
  const at = shape.attributes.position
  const ways = Array.from({ length: 60 }, (_, n) => {
    const z = 1 - (2 * n + 1) / 60
    const round = n * Math.PI * (3 - Math.sqrt(5))
    return [Math.sqrt(1 - z * z) * Math.cos(round), Math.sqrt(1 - z * z) * Math.sin(round), z]
  })
  const far = ways.map(() => [-Infinity, 0])
  // Of a very detailed one a part is enough: its corners lie closer together than anybody sees.
  for (let i = 0, by = Math.max(1, Math.floor(at.count / 6000)); i < at.count; i += by) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]
    ways.forEach(([a, b, c], n) => {
      const reach = a * x + b * y + c * z
      if (reach > far[n][0]) far[n] = [reach, i]
    })
  }
  const found = [...new Set(far.map(([, i]) => i))].map((i) => new Vector3().fromBufferAttribute(at, i))
  corners.set(shape, found)
  return found
}

/** On its way from one close look to another the eye goes out a bit, as far as `most` at the farthest, so that somebody sees where it goes. */
function between(a: Eye, b: Eye, w: number, most = 0): Eye {
  const turn = new Quaternion().slerpQuaternions(new Quaternion(), new Quaternion().setFromUnitVectors(a.dir, b.dir), w)
  const room = (k: keyof Room) => lerp(a.room[k], b.room[k], w)
  const near = Math.max(a.scale, b.scale)
  const along = a.at.distanceTo(b.at) / (near * b.room.width)
  const back = clamp(a.dir.angleTo(b.dir) * 0.35 + along * 0.5, 0, Math.max(0, Math.log(most / near))) * Math.sin(w * Math.PI) ** 2
  return {
    dir: a.dir.clone().applyQuaternion(turn).normalize(),
    at: a.at.clone().lerp(b.at, w),
    over: lerp(a.over, b.over, w),
    low: lerp(a.low, b.low, w),
    lens: lerp(a.lens, b.lens, w),
    scale: Math.exp(lerp(Math.log(a.scale), Math.log(b.scale), w) + (most ? back : 0)),
    room: { left: room("left"), top: room("top"), width: room("width"), height: room("height") },
  }
}

/** When each step of the film begins, and how fast it goes. A video goes by the same. */
export function filmOf(thing: Thing) {
  const natural = () => thing.film.map((step) => thing.timeline(step, true).seconds)
  if (natural().reduce((all, one) => all + one, 0) > LONG) thing.shorten()
  const lines = natural()
  const lasts = pace(thing.film.map((step, n) => ({ seconds: lines[n], again: thing.again(step) })))
  let at = OPENS
  const marks = lasts.map((seconds) => {
    const from = at
    at += seconds
    return from
  })
  return { rates: lines.map((seconds, n) => seconds / lasts[n]), marks, end: at, seconds: at + CLOSES }
}
export type Film = ReturnType<typeof filmOf>

/** A stage that this computer keeps up with, or null when it can't, or has no WebGL. All pieces of the thing have to be made. It is decided
 * once for each design, in well under a second for most, and before anything moves. */
export async function stageFor(design: string, make: (grade: Grade) => StepStage, still: () => boolean): Promise<StepStage | null> {
  let stage: StepStage | null = null
  const on = (grade: Grade) => {
    if (stage?.grade === grade) return stage
    stage?.dispose()
    return (stage = make(grade))
  }
  try {
    const grade = await gradeFor(design, async (grade) => (still() ? on(grade).takes() : null))
    if (grade && still()) return on(grade)
  } catch {
    // no WebGL
  }
  ;(stage as StepStage | null)?.dispose()
  return null
}

/** Draws a thing being put together, and only while something in it moves. */
export class StepStage {
  readonly film: Film
  state: StageState = { mode: "off", playing: false, paused: false, seen: 0, turned: false, beat: -1 }
  /** Seconds into the film. */
  at = 0
  /** How long the frames took to work out and hand over, for whoever measures. */
  spent: number[] = []
  private renderer: WebGLRenderer
  private scene = new Scene()
  private studio: Studio
  private lens = new PerspectiveCamera(24, 1, 1, 5000)
  private step: Step | null = null
  private t = 0
  private wait = 0
  /** A drawn picture was on the page before this step moved. */
  private crosses = false
  private from: Eye | null = null
  private eye: Eye | null = null
  private was: Before | null = null
  private there: Before | null = null
  private hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: false }
  private going: { to: Eye; t: number; done: () => void } | null = null
  /** The finished thing had its colors before it was shown. */
  private bare = false
  private posed = false
  private raf = 0
  private last = 0
  private watch: ResizeObserver
  private theme: MutationObserver
  private size = { w: 0, h: 0 }
  /** For a video: where the thing goes, in place of the page's own room. */
  private room: Room | null = null

  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(private host: HTMLElement, private region: () => HTMLElement | null, private thing: Thing, private heard: { state: (state: StageState) => void; film: (at: number) => void; lost: () => void }, readonly grade: Grade = GRADES[0], private sharp = Math.min(window.devicePixelRatio || 1, 2)) {
    this.film = filmOf(thing)
    thing.draw(grade)
    this.renderer = takeRenderer(grade.smooth)
    this.renderer.setClearColor(0x000000, 0)
    const canvas = this.renderer.domElement
    canvas.className = "block h-full w-full"
    canvas.addEventListener("webglcontextlost", this.onLost)
    host.appendChild(canvas)
    ;(host as HTMLElement & { __nurbSteps?: StepStage }).__nurbSteps = this
    this.studio = new Studio(this.scene, thing.dark)
    this.studio.furnish(this.renderer, !grade.plain)
    this.studio.simple(this.renderer, grade)
    this.lens.up.set(0, 0, 1)
    this.scene.add(thing.root)
    const reach = thing.told.whole
    this.studio.cast(this.renderer, new Box3(new Vector3(-reach / 2, -reach / 2, 0), new Vector3(reach / 2, reach / 2, reach * 0.8)), !thing.hangs)
    // At once, or a frame of the old size is seen stretched.
    this.watch = new ResizeObserver(() => this.state.mode !== "off" && this.draw())
    this.watch.observe(host)
    this.theme = new MutationObserver(() => {
      this.studio.tint()
      this.wake(true)
    })
    this.theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
  }

  private onLost = () => this.heard.lost()

  /** How many ms one picture of the whole thing takes here until it is really drawn, or null when the page was hidden meanwhile. Nobody sees it. */
  async takes(): Promise<number | null> {
    const gl = this.renderer.getContext() as WebGL2RenderingContext
    let best = Infinity
    // The first one also gets everything ready, which it does only once.
    for (let n = 0; n < 4; n++) {
      if (document.hidden) return null
      const from = performance.now()
      this.thing.finish(COLORS)
      this.renderer.shadowMap.needsUpdate = true
      this.eye = null
      this.draw(this.whole())
      const drawn = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!
      gl.flush()
      while (gl.getSyncParameter(drawn, gl.SYNC_STATUS) !== gl.SIGNALED && !gl.isContextLost()) await new Promise((done) => setTimeout(done, 1))
      gl.deleteSync(drawn)
      if (n) best = Math.min(best, performance.now() - from)
      if (best <= WELL) break
    }
    this.posed = false
    this.eye = null
    return document.hidden ? null : best
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    this.watch.disconnect()
    this.theme.disconnect()
    this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost)
    this.thing.root.removeFromParent()
    this.studio.dispose()
    this.renderer.domElement.style.opacity = ""
    this.renderer.setClearColor(0x000000, 1)
    leaveRenderer(this.renderer)
  }

  // ---- what it shows ----

  /** Plays a step, from the picture that the page shows or from where the eye is. */
  play(step: Step, picture: Shown | null) {
    const cold = this.state.mode === "off" && !picture
    this.begin(picture)
    this.step = step
    if (cold) this.from = this.through(step, this.thing.timeline(step, false).phases[0].travel, false, this.whole())
    this.say({ mode: "step", playing: true, paused: false, seen: 0 })
  }

  /** The finished thing. It gets its colors back when it was being put together here. */
  end(picture: Shown | null) {
    const fresh = this.state.mode === "off"
    this.begin(picture)
    if (fresh && !picture) this.from = null
    this.step = null
    this.bare = fresh
    this.say({ mode: "end", playing: true, paused: false, seen: 0 })
  }

  watchFilm(at = 0) {
    this.begin(null)
    this.from = this.was = null
    this.step = null
    this.at = at
    this.say({ mode: "film", playing: true, paused: false, beat: this.beatAt(at) })
  }

  /** Goes over to a drawn picture, and calls `done` when it stands just like it. */
  leave(picture: Shown | null, done: () => void) {
    const off = () => {
      this.say({ mode: "off", playing: false })
      this.there = null
      done()
    }
    this.turnBack()
    if (!picture || !this.eye) return off()
    this.from = this.eye
    this.going = { to: this.seenAs(picture), t: 0, done: off }
    this.wake()
  }

  /** The one button: pauses, goes on, or plays the step again, slower from the second time on. */
  press() {
    const { playing, paused, mode } = this.state
    if (mode === "film" && this.at >= this.film.seconds) return this.watchFilm()
    if (playing) return this.say({ paused: !paused })
    this.from = this.eye
    this.was = null
    this.crosses = false
    this.t = this.wait = 0
    this.say({ playing: true, paused: false })
  }

  seek(at: number) {
    this.at = clamp(at, 0, this.film.seconds)
    this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds })
  }

  hold(paused: boolean) {
    this.say({ paused })
  }

  /** One moment of the film for a video, without a clock. The eye takes in all that is there, and not only what moves. `draws` is false for whoever only measures. */
  still(at: number, room: Room, draws = true) {
    this.room = room
    this.at = clamp(at, 0, this.film.seconds)
    this.state = { ...this.state, mode: "film", playing: true, paused: true, beat: this.beatAt(this.at) }
    this.posed = false
    if (draws) this.draw()
    else this.aim()
  }
  /** How much of the canvas is seen, for whoever draws it elsewhere. */
  get faint(): number {
    return this.thing.faint
  }
  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement
  }
  /** The sides on which `reach` left something out: left, top, right, bottom. */
  cut = [false, false, false, false]
  /** How far all that is there goes in the picture, in CSS pixels, as the last moment had it. */
  reach(): Room {
    const { w, h } = this.size
    // What the thing holds may be much larger, and is cut off then: the picture keeps to the thing. `in_use.py` has the same share.
    const made = [Infinity, Infinity, -Infinity, -Infinity]
    const all = [Infinity, Infinity, -Infinity, -Infinity]
    const point = new Vector3()
    this.scene.updateMatrixWorld()
    for (const one of this.thing.root.children) {
      if (!(one instanceof Mesh) || "isInstancedMesh" in one || !one.visible || one.material.opacity < 0.05) continue
      for (const corner of outermost(one.geometry)) {
        point.copy(corner).applyMatrix4(one.matrixWorld).project(this.lens)
        for (const ends of one.userData.beside ? [all] : [all, made]) {
          ends[0] = Math.min(ends[0], point.x)
          ends[1] = Math.min(ends[1], -point.y)
          ends[2] = Math.max(ends[2], point.x)
          ends[3] = Math.max(ends[3], -point.y)
        }
      }
    }
    let [left, top, right, bottom] = all
    if (made[0] < made[2]) {
      const more = Math.max((made[2] - made[0]) * w, (made[3] - made[1]) * h) * 0.8
      ;[left, top, right, bottom] = [Math.max(left, made[0] - more / w), Math.max(top, made[1] - more / h), Math.min(right, made[2] + more / w), Math.min(bottom, made[3] + more / h)]
    }
    this.cut = [left > all[0], top > all[1], right < all[2], bottom < all[3]]
    return { left: ((left + 1) * w) / 2, top: ((top + 1) * h) / 2, width: ((right - left) * w) / 2, height: ((bottom - top) * h) / 2 }
  }

  turn(x: number, y: number) {
    this.hand.home = false
    this.hand.yaw -= x * 0.009
    this.hand.pitch += y * 0.007
    this.handed()
  }
  slide(x: number, y: number) {
    this.hand.home = false
    this.hand.x += x
    this.hand.y += y
    this.handed()
  }
  /** Goes in or out at a point of the canvas. */
  zoom(by: number, x: number, y: number) {
    const { hand, eye } = this
    if (!eye) return
    const zoom = clamp(hand.zoom * by, 0.5, 12)
    const grown = zoom / hand.zoom
    const [cx, cy] = [eye.room.left + eye.room.width / 2, eye.room.top + eye.room.height / 2]
    hand.x = x - cx - (x - cx - hand.x) * grown
    hand.y = y - cy - (y - cy - hand.y) * grown
    hand.zoom = zoom
    hand.home = false
    this.handed()
  }
  turnBack() {
    this.hand.home = true
    this.say({ turned: false })
  }
  private handed() {
    if (!this.state.turned) this.say({ turned: true })
    this.wake()
  }

  // ---- time ----

  private say(state: Partial<StageState>) {
    const now = { ...this.state, ...state }
    const other = (Object.keys(now) as (keyof StageState)[]).some((key) => now[key] !== this.state[key])
    this.state = now
    if (other) this.heard.state(now)
    this.wake(true)
  }

  private begin(picture: Shown | null) {
    this.going = null
    this.was = picture ? null : this.there
    this.t = 0
    this.wait = picture ? CROSSES : 0
    this.crosses = !!picture
    if (picture) {
      Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: false })
      this.eye = this.seenAs(picture)
    }
    this.from = this.eye
    this.turnBack()
  }

  private beatAt(at: number): number {
    return at >= this.film.end ? this.film.marks.length : this.film.marks.filter((mark) => at >= mark).length - 1
  }

  private wake(pose = false) {
    if (pose) this.posed = false
    if (this.raf || this.state.mode === "off") return
    this.last = 0
    this.raf = requestAnimationFrame(this.frame)
  }

  private frame = (now: number) => {
    this.raf = 0
    // A page that was away goes on where it was.
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.1) : 1 / 60
    this.last = now
    if (this.advance(dt)) {
      const started = performance.now()
      this.draw()
      this.spent.push(performance.now() - started)
      if (this.spent.length > 600) this.spent.shift()
    }
    const { playing, paused, mode } = this.state
    if (mode !== "off" && !this.raf && ((playing && !paused) || this.going || this.hand.home)) this.raf = requestAnimationFrame(this.frame)
  }

  private advance(dt: number): boolean {
    const { hand, going } = this
    if (hand.home) {
      const left = Math.exp(-dt * 9)
      hand.yaw *= left
      hand.pitch *= left
      hand.x *= left
      hand.y *= left
      hand.zoom **= left
      if (Math.abs(hand.yaw) + Math.abs(hand.pitch) + Math.abs(Math.log(hand.zoom)) < 0.002 && Math.abs(hand.x) + Math.abs(hand.y) < 0.5) Object.assign(hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: false })
    }
    if (going) {
      going.t += dt
      if (going.t < LEAVES) return true
      this.draw()
      this.going = null
      going.done()
      return false
    }
    const { playing, paused, mode, seen } = this.state
    if (!playing || paused) return true
    this.posed = false
    if (this.wait > 0) {
      this.wait -= dt
      return true
    }
    if (mode === "film") {
      this.at = Math.min(this.at + dt, this.film.seconds)
      this.heard.film(this.at)
      const beat = this.beatAt(this.at)
      if (beat !== this.state.beat || this.at >= this.film.seconds) this.say({ beat, playing: this.at < this.film.seconds })
      return true
    }
    this.t += dt * (mode === "step" && seen > 1 ? SLOW : 1)
    if (this.t > (mode === "step" ? this.thing.timeline(this.step!, false).seconds : COLORS)) this.say({ playing: false, seen: seen + 1 })
    return true
  }

  // ---- the eye ----

  private live(): Room {
    if (this.room) return this.room
    const [host, room] = [this.host.getBoundingClientRect(), (this.region() ?? this.host).getBoundingClientRect()]
    return { left: room.left - host.left, top: room.top - host.top, width: Math.max(room.width, 40), height: Math.max(room.height, 40) }
  }

  /** Where a point of the design is once it lies on the table, turned over or on its way there. */
  private onTable(p: Vector3, over: number, low: number): Vector3 {
    const { middle } = this.thing
    const [a, y, z] = [over * Math.PI, p.y - middle.y, p.z - middle.z]
    return new Vector3(p.x - middle.x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a) + middle.z - low)
  }

  /** What a look has to have in the picture: what moves, and for a video all else there too. */
  private taken(step: Step, look: Look): Pick<Look, "toward" | "box"> {
    return this.room ? { toward: look.toward, box: this.thing.whereabouts(step) } : look
  }

  /** How the eye stands for a look: as near as everything that moves in it allows, and never nearer than a fifth of the thing. */
  private seen({ toward, box }: Pick<Look, "toward" | "box">, { over, low }: Stood): Eye {
    const room = this.live()
    const corners = Array.from({ length: 8 }, (_, n) => this.onTable(new Vector3(box[n & 1][0], box[(n >> 1) & 1][1], box[(n >> 2) & 1][2]), over ? 1 : 0, low))
    const at = corners.reduce((sum, c) => sum.add(c), new Vector3()).multiplyScalar(1 / 8)
    const dir = vec(toward).normalize()
    const right = new Vector3(-dir.y, dir.x, 0).normalize()
    const up = new Vector3().crossVectors(dir, right)
    const tall = this.host.clientHeight || 1
    const [across, upright] = [(LENS * room.width) / tall, (LENS * room.height) / tall]
    let far = (this.thing.told.whole * 0.2) / Math.sin(Math.atan(Math.min(across, upright)))
    for (const c of corners) {
      c.sub(at)
      far = Math.max(far, c.dot(dir) + Math.max(Math.abs(c.dot(right)) / across, Math.abs(c.dot(up)) / upright) * 1.08)
    }
    return { dir, at, over: over ? 1 : 0, low, lens: 1, scale: (2 * far * LENS) / tall, room }
  }

  private whole(): Eye {
    const { box, end } = this.thing
    return this.seen({ toward: HOME, box: [box.min.toArray(), box.max.toArray()] }, { over: false, low: this.thing.lowest(end, false) })
  }

  private seenAs({ eye, room }: Shown): Eye {
    const low = this.thing.box.min.z
    return { dir: vec(eye.toward).normalize(), at: this.onTable(vec(eye.middle), 0, low), over: 0, low, lens: 0, scale: eye.tall / room.height, room }
  }

  private through(step: Step, t: number, film: boolean, from: Eye): Eye {
    let [now, was] = [from, from]
    const timeline = this.thing.timeline(step, film)
    const most = this.whole().scale
    for (const phase of timeline.phases) {
      const w = inOut(span(t, phase.from, phase.from + phase.travel))
      if (w <= 0) break
      const to = this.seen(this.taken(step, phase.look), this.thing.stood(step, timeline, phase))
      now = w < 1 ? between(was, to, w, most) : to
      was = to
    }
    return now
  }

  private lastOf(step: Step): Eye {
    const timeline = this.thing.timeline(step, true)
    const phase = timeline.phases[timeline.phases.length - 1]
    return this.seen(this.taken(step, phase.look), this.thing.stood(step, timeline, phase))
  }

  // ---- a frame ----

  /** Poses the pieces when they moved, and says how the eye stands now. */
  private set(): Eye {
    const { thing, going, state } = this
    const pose = !this.posed
    this.posed = true
    if (pose) this.renderer.shadowMap.needsUpdate = true
    if (going) return between(this.from!, going.to, inOut(span(going.t, 0, LEAVES)))
    const known = (step: Step) => ({ all: new Set(thing.after(step)), fresh: new Set(step.parts.flatMap(({ part }) => part.objects)), wires: step.wires.after })
    const whole: Before = { all: new Set(thing.end), fresh: new Set(), wires: thing.told.laid ?? [], own: true }
    if (state.mode === "film") {
      const { marks, rates, end } = this.film
      const n = this.beatAt(this.at)
      const steps = thing.film
      const yaw = (eye: Eye, by: number) => ({ ...eye, dir: eye.dir.clone().applyAxisAngle(new Vector3(0, 0, 1), by) })
      if (n < 0 || n >= steps.length) {
        const t = n < 0 ? 99 : this.at - end
        if (pose) thing.finish(t, n < 0 ? null : known(steps[n - 1]))
        this.there = whole
        if (n < 0) return yaw(this.whole(), (1 - this.at / OPENS) * -0.25)
        return yaw(between(this.lastOf(steps[n - 1]), this.whole(), inOut(span(t, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(t / CLOSES, 1) * Math.PI)))
      }
      const t = (this.at - marks[n]) * rates[n]
      if (pose) thing.pose(steps[n], t, true, 0, n ? known(steps[n - 1]) : whole)
      this.there = known(steps[n])
      return this.through(steps[n], t, true, n ? this.lastOf(steps[n - 1]) : this.whole())
    }
    if (this.step) {
      if (pose) thing.pose(this.step, this.t, false, this.crosses ? 1 - Math.max(this.wait, 0) / CROSSES : 0, this.was)
      this.there = known(this.step)
      return this.through(this.step, this.t, false, this.from ?? this.whole())
    }
    if (pose) thing.finish(this.bare ? COLORS : this.t, this.was)
    this.there = whole
    return this.from ? between(this.from, this.whole(), inOut(span(this.t, 0, 1.1))) : this.whole()
  }

  draw(from?: Eye) {
    if (!this.aim(from)) return
    this.renderer.domElement.style.opacity = `${this.faint}`
    this.renderer.render(this.scene, this.lens)
  }

  /** Puts everything in its place, the eye too. `false` where the page has no room. */
  private aim(from?: Eye): boolean {
    const { renderer, lens, hand, host, thing } = this
    const [w, h] = [host.clientWidth, host.clientHeight]
    if (!w || !h) return false
    if (this.size.w !== w || this.size.h !== h) {
      this.size = { w, h }
      renderer.setPixelRatio(Math.min(this.sharp, Math.sqrt(this.grade.pixels / (w * h))))
      renderer.setSize(w, h, false)
    }
    const eye = (this.eye = from ?? this.set())
    // Turned over in the air, not through the table.
    const lift = Math.sin(eye.over * Math.PI) * thing.told.whole * 0.22
    const { middle } = thing
    thing.root.matrix.makeTranslation(-middle.x, -middle.y, -middle.z)
    thing.root.matrix.premultiply(new Matrix4().makeRotationX(eye.over * Math.PI)).premultiply(new Matrix4().makeTranslation(0, 0, middle.z - eye.low + lift))
    thing.root.matrixWorldNeedsUpdate = true

    const own = Math.asin(clamp(eye.dir.z, -1, 1))
    const el = hand.pitch ? clamp(own + hand.pitch, -1.5, 1.5) : own
    if (hand.pitch) hand.pitch = el - own
    const az = Math.atan2(eye.dir.y, eye.dir.x) + hand.yaw
    const dir = new Vector3(Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el))
    const half = lerp(FLAT, LENS, eye.lens)
    const far = (eye.scale * h) / (2 * half)
    const reach = thing.told.whole
    lens.fov = MathUtils.radToDeg(Math.atan(half) * 2)
    lens.aspect = w / h
    lens.zoom = hand.zoom
    lens.near = Math.max(far - reach * 3, far * 0.02)
    lens.far = far + reach * 6
    lens.position.copy(eye.at).addScaledVector(dir, far)
    lens.lookAt(eye.at)
    const { room } = eye
    lens.setViewOffset(w, h, w / 2 - (room.left + room.width / 2 + hand.x), h / 2 - (room.top + room.height / 2 + hand.y), w, h)
    lens.updateProjectionMatrix()
    lens.updateMatrixWorld()
    return true
  }
}
