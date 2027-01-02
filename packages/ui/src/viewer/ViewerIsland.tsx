import { useEffect, useLayoutEffect, useMemo, useRef, useState, type JSX, type ReactNode, type RefObject } from "react"
import clsx from "clsx"
import {
  Box2,
  Box3,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  Raycaster,
  Scene,
  Sphere,
  Vector2,
  Vector3,
} from "three"
import type { BufferGeometry, Material, Object3D, WebGLRenderer } from "three"
import { dragVector, handlePath, pose, type MotionTrack, type Playback } from "./assemblyMotion"
import { placeThings, thingsOf, ways } from "./played"
import MotionHandle, { type HandleEls } from "./MotionHandle"
import { handSpot, type HandSpot } from "./handEdit"
import { alike, asSpot, featureAt, holeAlong, measure, type Feature, type Found, type Measurement } from "./measure"
import { sideAt } from "./sides"
import { bindTouch } from "./touch"
import { PartControls } from "./PartControls"
import { capMoves } from "./spaceMouse"
import { ViewCube, orientCube, type CameraView } from "./ViewCube"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { holeRims } from "./holeRims"
import { AWAY, BESIDE } from "./columns"
import { NamesOnPage, PieceNames } from "./names"
import { takePicture, type TakePicture } from "./picture"
import { sketchBox, sketchGroup, sketchLabels, tintSketch, type Sketch } from "./sketch"
import { changeGroup, changedBox, type SizeChange } from "./sizeChange"
import type { Finding, SharpEdge, HoleControl } from "../types"
import { duration, ease } from "../motion/tokens"
import { partWords } from "../partNames"
import {
  HIGHLIGHT_OPACITY,
  buildPartGroup,
  cameraSeesBox,
  disposeGroup,
  explodePieces,
  frameBed,
  frameCamera,
  frameScene,
  ISO,
  SEATED,
  visibleFrom,
  aroundMade,
  lookingFrom,
  standUp,
  turnOf,
  type Stands,
  isScene,
  sharpEdgeMark,
  glowMesh,
  glowOutline,
  isHardware,
  floor,
  keptClear,
  purgeTower,
  type PurgeTower,
  notPrinted,
  lightPiece,
  measureMark,
  pickMark,
  trailMark,
  palette,
  hidePieces,
  meshesOf,
  pieceUnder,
  piecesOf,
  stageColors,
  pinMesh,
  plate,
  plateGroup,
  printed,
  printedBox,
  purgeBead,
  saneCamera,
  seeThrough,
  type Piece,
} from "./scene"
import { flowing, type Flow } from "./flow"
import { lightScreen, type Screen } from "./screen"
import { PieceOutline } from "./outline"
import { caseOf, closeCase, insideGroup, openCase, placeRulers, type InsideLook, type Ruler } from "./inside"
import { Studio } from "./light"
import { leaveRenderer, takeRenderer } from "./renderer"
import { SectionCut, type Section } from "./section"
import CutHandle from "./CutHandle"
import { cameraOf, viewOf, type NamedView } from "./views"
import { isDark } from "../theme"

export type Vec3 = [number, number, number]
export type { Section } from "./section"
export type { NamedView } from "./views"

/** A feature somebody clicked, and how many like it there are, itself included. */
export interface Selected extends Feature {
  id: string
  count: number
}

export interface CameraState {
  position: Vec3
  target: Vec3
}

/** Page content pinned to a spot on the part: it rides along as the camera orbits. */
export interface ViewerAnchor {
  key: string
  /** In the part's own mm, the same space `onPick` reports. */
  point: Vec3
  keepVisible?: boolean
  /** The point is where things stand now, pieces pulled apart or swung included, so it stays up for those. */
  asShown?: boolean
  node: ReactNode
}

/**
 * Page content pinned to an edge of the part's box: the edge along `axis` nearest the
 * camera, or for the up axis the one furthest right, so it follows an orbit without the
 * camera ever moving for it. Its element carries `data-dx`, `data-dy` and `data-px-mm`:
 * the screen direction that makes this size grow and how many pixels one mm of it is,
 * so content can be dragged along the edge it measures.
 */
export interface ViewerSize {
  key: string
  axis: "x" | "y" | "z"
  /** Drawn as a measuring line beside the edge, with the node in its middle, and not only the node. */
  line?: boolean
  node: ReactNode
}

export interface ViewerIslandProps {
  /** The part's GLB. Changing it swaps the geometry and keeps the camera. null clears the part. */
  glbUrl: string | null
  /** The two saved meshes and their differences share one placement and camera. */
  comparison?: { glb: string; layer: "before" | "after" | "changes"; failed: () => void }
  /** A size edit shows its new dimensions on the first frame without drawing both models. */
  instantSwap?: boolean
  /** A gridfinity part: the plate keeps the 42mm grid and its label for as long as it is shown. */
  gridfinity?: boolean
  /** A reference mesh drawn as a translucent ghost, offset by `targetOffset`. */
  targetUrl?: string | null
  /** Shows the design the way it is used, standing or hanging, where its GLB says how. */
  inUse?: boolean
  targetOffset?: Vec3
  holes?: HoleControl[]
  activeSize?: string
  findings?: Finding[]
  /** Index into `findings` of the one to emphasize. */
  highlight?: number | null
  /** Edges polish() left sharp, drawn as lines with a dot at each midpoint. */
  sharpEdges?: SharpEdge[] | null
  /** While true, a click takes the face, edge or hole under it, and a second one measures between the two. */
  measuring?: boolean
  /** The measurement on show, as `onMeasure` gave it. null takes it away. */
  measurement?: Measurement | null
  /** Called with each click's measurement, and with null when what it was between has moved. */
  onMeasure?: (measurement: Measurement | null) => void
  /** The id of the picked feature, lit along with every one like it. */
  selected?: string | null
  /** A click on the part, or on the object shown beside it, reports what is there, and one on empty ground
   * reports null. `add` is a click with Shift held, which keeps what was picked before. */
  onSelect?: (feature: Selected | null, add: boolean) => void
  /** While set, a click says what can be done by hand at that spot, or null where nothing can. An edge that
   * can be rounded then counts as the thing clicked, before the face it is on. */
  onHand?: (spot: HandSpot | null, piece: Piece | null) => void
  /** Called when the user clicks a finding's glow (index) or empty space (null). */
  onHighlight?: (index: number | null) => void
  /** A rough shape drawn until there is a model, or over one to mark what is about to change. A model that lands as it goes takes its place. */
  sketch?: Sketch | null
  /** A size on its way to a new number, drawn see-through where it will be until the model at that size is on the stage. */
  change?: SizeChange | null
  /** While set, a click on the part reports that spot instead, in the part's own mm. */
  /** `on` says whether the spot is on the part or on the object shown beside it. */
  onPick?: ((pick: { point: Vec3; normal: Vec3; on: "part" | "object" }) => void) | null
  /** While set, the flat side under the pointer is lit when its piece could stand on it, and a click reports
   * which way it faces and the piece's number. A click on anything else of the part reports null. */
  onSide?: ((side: { normal: Vec3; piece: number } | null) => void) | null
  /** An assembly's piece is lit and named under the pointer. A click on it, with either button, reports it and what was clicked on it, and a click anywhere else reports null. With
   * Shift held the click goes to `onSelect` instead. */
  onPiece?: ((piece: Piece | null, at?: Selected | null) => void) | null
  /** The pieces of the model on screen, each time a model lands: none for a part. */
  onPieces?: (pieces: Piece[]) => void
  /** What runs through a tube right now. */
  flow?: Flow | null
  /** A screen on the model that shows what the real one does. */
  screen?: Screen | null
  /** Pieces that are not drawn, by their number in the set. */
  hiddenPieces?: readonly number[]
  /** The piece that was clicked: outlined, with this content standing beside it. */
  piece?: { index: number; node: ReactNode } | null
  /** The part of the canvas nothing covers, for a viewer that runs on under the panels around it.
   * The model is centred and framed in it, and moves over when a panel opens or closes. */
  free?: RefObject<HTMLElement | null>
  /** Panels that may stand over the right edge of `free`. What stands beside the part keeps off them. */
  covers?: RefObject<HTMLElement | null>[]
  /** 0 to 1, how far an assembly's pieces are pulled apart. Labels and check markers hide while it is above 0. */
  explode?: number
  /** Says what the design a piece is made from is called. With it, each piece has its name beside it while they are pulled apart. */
  names?: ((part: string) => string) | null
  /** Gets what draws the stage as a picture of its own, larger than the screen and with the same names. */
  picture?: RefObject<TakePicture | null>
  playback?: Playback
  /** Draw the path what moves takes, before it has moved. */
  trail?: boolean
  /** Printer bed [width, depth] in mm; otherwise sized to the part. */
  bed?: [number, number] | null
  /** Not something a printer makes, so it stands on a floor that runs past it instead of on a bed. */
  openFloor?: boolean
  /** The geometry is already where it prints on the bed, and these areas of it, [x0, y0, x1, y1]
   * from its middle, are the printer's own. Undefined centres the part, as for one copy. */
  keptClear?: [number, number, number, number][]
  /** Where a slicer's purge tower will stand, which also says the geometry is already in its place. */
  tower?: PurgeTower | null
  floorGrid?: boolean
  viewCube?: boolean
  /** Print-up axis of the part's coordinates. Default [0,0,1]. */
  up?: Vec3
  section?: Section | null
  /** The cut's own handle on the model was dragged. Without this there is no handle. */
  onSection?: (section: Section) => void
  /** Draw the part so what is inside it shows. */
  seeThrough?: boolean
  /** While set, the case is see-through, only what is in it is drawn, and the camera is on it. `url` says where a picture is.
   * "soon" keeps the camera there while a new model is measured. */
  inside?: (InsideLook & { url: (path: string) => string }) | "soon" | null
  /** Distances drawn as lines with words beside them, over the part. */
  rulers?: Ruler<ReactNode>[]
  /** Views saved with the part, which the camera menu lists. */
  views?: NamedView[]
  /** Keeps the view on screen under a name. The menu offers it when this is given. */
  onSaveView?: (view: NamedView) => Promise<void>
  onRemoveView?: (name: string) => Promise<void>
  /** A view to go to and stay at while it is set, by somebody other than the person. Once it is gone the camera
   * goes back to where they had it, unless they moved it themselves, which `onTurned` says. */
  follow?: (Omit<NamedView, "name"> & { id: string }) | null
  onTurned?: () => void
  /** Names whoever set the cut and the pose, so taking those over never shifts the person's own cut. */
  posedBy?: string
  /** Drawn over the canvas, each with its top-left corner on its point. */
  anchors?: ViewerAnchor[]
  /** Drawn on the edges of the part's box, one per axis. */
  sizes?: ViewerSize[]
  /** False hides the handles on the pieces that move. What moves them from elsewhere still does. Default true. */
  motionHandles?: boolean
  /** False hides the scenery: what a part is shown with and an assembly's obstacles. Default true. Never shown while
   * the pieces are pulled apart, because it stands where they were. */
  scenery?: boolean
  /** False hides the hardware the part placed. Default true. */
  hardware?: boolean
  /** A view to restore, taken when it can still see the part; compared by value, so a parent may re-send it freely. */
  camera?: CameraState | null
  /** The user's orbits, debounced 250 ms after the last one. The component's own framing never reports. */
  onCamera?: (state: CameraState) => void
  /** Bump to nudge the view a notch around the part. Any new value nudges once; the first value never does. */
  settleKey?: number
  /** True once, on a project's first build, to lay the purge line across the front of the bed. */
  purge?: boolean
  className?: string
}

/** "off", without changing the clipping array's length and recompiling shaders (v1:960). */
const PARKED = 1e6

/** The plate's normal minor spacing, in mm. */
const MM = 10
/** Gridfinity's unit, shown for GRIDFINITY_MS when the app asks for it. */
const GRIDFINITY_PITCH = 42
const GRIDFINITY_MS = 4000
/** A notch of azimuth, enough to read as a new angle without losing the pose you had. */
const NUDGE = Math.PI / 12
/** How much of the stage an open case fills. */
const CASE_FILL = [0.8, 0.83] as const
const PURGE_DRAW = 1.8
const PURGE_HOLD = 2
const PURGE_OPACITY = 0.9
/** How much stage an anchor wants to its right before it opens leftward instead. */
const ANCHOR_ROOM = 320

/** matchMedia is missing in jsdom and in a locked-down webview, and no answer means no preference. */
const reducedMotion = (): boolean => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  } catch {
    return false
  }
}

/** How far the pieces are apart when their names begin to come, and how much further until they are all there. */
const NAMED = [0.25, 0.2] as const
/** How far apart they are when the names have all the room they need. The camera makes it on the way there, so the view never jumps. */
const ROOMY = 0.6
/** What the bar under the part takes of the free stage. */
const BAR = 76

/** Solves a CSS cubic-bezier for y at x, so an rAF loop can move on the same curve the CSS tokens do. */
function eased(x: number, curve: readonly [number, number, number, number]): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const [x1, y1, x2, y2] = curve
  const at = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3
  let t = x
  for (let i = 0; i < 8; i++) {
    const dx = at(t, x1, x2) - x
    if (Math.abs(dx) < 1e-4) break
    const slope = 3 * (1 - t) ** 2 * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t ** 2 * (1 - x2)
    if (Math.abs(slope) < 1e-6) break
    t -= dx / slope
  }
  return at(t, y1, y2)
}

type Fading = Material & { opacity: number; transparent: boolean; depthWrite: boolean }

interface Saved {
  material: Fading
  opacity: number
  transparent: boolean
  depthWrite: boolean
}

const collectMaterials = (root: Object3D): Saved[] => {
  const saved: Saved[] = []
  root.traverse((o) => {
    const held = (o as Mesh).material
    if (!held) return
    for (const material of (Array.isArray(held) ? held : [held]) as Fading[]) {
      saved.push({ material, opacity: material.opacity, transparent: material.transparent, depthWrite: material.depthWrite })
    }
  })
  return saved
}

const restoreMaterials = (saved: Saved[]) => {
  for (const s of saved) {
    s.material.opacity = s.opacity
    s.material.transparent = s.transparent
    s.material.depthWrite = s.depthWrite
  }
}

export interface CrossfadeOptions {
  seconds: number
  render: () => void
  /** Called once the fade lands, so the caller can remove and dispose the outgoing group. */
  onDone: () => void
  /** Injected by the tests; the component uses the real clock and rAF. */
  now?: () => number
  schedule?: (step: () => void) => number
  unschedule?: (id: number) => void
}

/**
 * Dissolves one group into another in place. Both keep their own transparency settings:
 * `transparent` is switched on only for the fade, because leaving it on would sort the part
 * against the whole scene for the rest of the session, and the outgoing group stops writing
 * depth so it cannot punch holes in the arriving one. Returns a cancel that restores the
 * survivor without calling onDone.
 */
export function crossfadeGroups(from: Object3D | null, to: Object3D | null, opts: CrossfadeOptions): () => void {
  const now = opts.now ?? (() => performance.now())
  const schedule = opts.schedule ?? ((step: () => void) => requestAnimationFrame(() => step()))
  const unschedule = opts.unschedule ?? ((id: number) => cancelAnimationFrame(id))
  const incoming = to ? collectMaterials(to) : []
  const outgoing = from ? collectMaterials(from) : []
  for (const s of incoming) {
    s.material.transparent = true
    s.material.opacity = 0
  }
  for (const s of outgoing) {
    s.material.transparent = true
    s.material.depthWrite = false
  }
  const start = now()
  const ms = Math.max(1, opts.seconds * 1000)
  let id = 0
  let live = true
  const step = () => {
    id = 0
    if (!live) return
    const p = Math.min(1, (now() - start) / ms)
    for (const s of incoming) s.material.opacity = s.opacity * p
    for (const s of outgoing) s.material.opacity = s.opacity * (1 - p)
    opts.render()
    if (p < 1) {
      id = schedule(step)
      return
    }
    live = false
    restoreMaterials(incoming)
    opts.onDone()
  }
  id = schedule(step)
  return () => {
    if (!live) return
    live = false
    if (id) unschedule(id)
    restoreMaterials(incoming)
  }
}

interface Holder {
  renderer: WebGLRenderer | null
  scene: Scene
  camera: PerspectiveCamera
  controls: PartControls | null
  plane: Plane
  studio: Studio
  cut: SectionCut
  /** The shadow no longer matches what stands on the bed. */
  shade: boolean
  root: Group
  /** How the design on screen stands in use, or null for one that stays as it is drawn. */
  stands: Stands | null
  rims: Group
  marks: Group
  /** What was measured and picked, which stays up while pieces are apart or a cut is open. */
  ruler: Group
  picks: Group
  hover: Group
  /** Which feature the pointer is over, so it is drawn once. */
  over: string
  measured: Found[]
  chosen: { id: string; found: Found[] } | null
  /** The path of what moves, and where pieces meet. */
  trail: Group
  paths: Map<MotionTrack, ReturnType<typeof handlePath>>
  /** The motion and position the pieces were last put in. */
  posed: string
  part: Group | null
  /** The previous part, still drawn while it dissolves into the new one. */
  fading: { group: Group; cancel: () => void } | null
  ghost: Mesh | null
  sketch: Group | null
  /** The size being changed, drawn where it is going, and the box that gives the size tags. */
  change: Group | null
  changeBox: Box3 | null
  plate: Group | null
  floorGrid: boolean
  openFloor: boolean
  keptClear?: [number, number, number, number][]
  tower?: PurgeTower | null
  plateSize: [number, number] | null
  /** The plate's minor spacing in mm, normally MM and GRIDFINITY_PITCH while the app asks. */
  pitch: number
  purge: Mesh | null
  glows: Mesh[]
  /** How far the pieces are pulled apart right now, so plating can put them back first. */
  previewing: boolean
  explode: number
  /** The names of its pieces, when it has some and they are wanted. */
  names: PieceNames | null
  /** What the View menu says about hardware; it also hides while the pieces are pulled apart. */
  hardware: boolean
  /** The part whose pieces are lit under the pointer. */
  lit: string | null
  /** How many pieces the model on screen has; none means there is nothing to light. */
  pieces: number
  /** The box nothing covers, in the canvas's own pixels. */
  free: { left: number; top: number; width: number; height: number }
  freeRaf: number
  outline: PieceOutline | null
  /** What the camera moved to keep pulled-apart pieces in view, so it can be given back. */
  eased: { shift: Vector3; added: number }
  box: Box3
  size: number
  framed: boolean
  generation: number
  /** The generation whose GLB is on screen; findings wait for it to catch up. */
  loaded: number
  loadedUrl?: string
  targetGeneration: number
  /** Set while the component itself moves the camera, so onCamera reports only the user's orbits. */
  quiet: boolean
  /** Whether the person has moved the camera, so a new free box keeps their view. */
  touched: boolean
  covers: Cover[]
  /** The part stands beside a tall card, not behind it. */
  beside?: boolean
  /** Look out for this card changing size. */
  watch?: (card: HTMLElement) => void
  /** Whether any piece is hidden, which takes the marks that sat on it away too. */
  hiding: boolean
  lastW: number
  lastH: number
  raf: number
  nudgeRaf: number
  purgeRaf: number
  camTimer: ReturnType<typeof setTimeout> | null
  /** Draws the stage again. `turned` says only the camera moved, so the shadow still holds. */
  render: (turned?: boolean) => void
  /** What the person was looking at before somebody else took the camera. */
  before: { position: Vector3; target: Vector3; eased: Holder["eased"]; touched: boolean } | null
  /** Gives the person's own cut its side back. */
  recut: (() => void) | null
  /** Where the camera stood as what it follows changed. */
  leaving: { position: Vector3; target: Vector3 } | null
  /** A hand is on the view right now. */
  hand: boolean
  /** Tells the page where the camera came to rest. */
  report: () => void
  /** Moves each anchor's element to where its point lands on screen. */
  place: () => void
  /** The printed meshes' box in the part's own mm, where the size tags stand. */
  localBox: Box3 | null
  /** The open case: what hangs in it, and where the camera stood before. */
  inside: { group: Group; raf: number } | null
  outside: { position: Vector3; target: Vector3 } | null
}

const sameCamera = (a: CameraState | null | undefined, b: CameraState | null | undefined) => {
  if (!a || !b) return a === b
  return a.position.every((v, i) => v === b.position[i]) && a.target.every((v, i) => v === b.target[i])
}

const firstGeometry = (scene: Object3D): BufferGeometry | null => {
  let geometry: BufferGeometry | null = null
  scene.traverse((o) => {
    if ((o as Mesh).isMesh && !geometry) geometry = (o as Mesh).geometry
  })
  return geometry
}

/** A restored camera is taken only when it can still plausibly see the part (v1:1749-1771). */
function applyCamera(h: Holder, state: CameraState, box: Box3): boolean {
  if (!h.controls) return false
  const position = new Vector3().fromArray(state.position)
  const target = new Vector3().fromArray(state.target)
  if (!saneCamera(position, target, box)) return false
  h.controls.stopMotion()
  h.camera.position.copy(position)
  h.controls.target.copy(target)
  const size = box.getSize(new Vector3())
  const span = Math.max(size.x, size.y, size.z) || 10
  h.camera.near = span / 100
  h.camera.far = span * 100
  h.camera.updateProjectionMatrix()
  h.controls.update()
  return cameraSeesBox(h.camera, box)
}

/** A rebuild is a geometry swap, never a camera reset (v1:839). Nothing is written to the camera on the keep path, so the view does not drift by a float. */
function keepCamera(h: Holder, box: Box3): boolean {
  if (!h.controls) return false
  if (!saneCamera(h.camera.position, h.controls.target, box)) return false
  return cameraSeesBox(h.camera, box)
}

/**
 * The grid lives under the part whether or not the project has picked a printer. With a bed
 * it is that bed; without one it is a square big enough to read as ground under what is
 * loaded, in 50mm steps. Nothing loaded and no bed draws nothing, because the workbench only
 * mounts the viewer once there is geometry to show.
 */
function syncPlate(h: Holder, bed: [number, number] | null | undefined): void {
  if (h.plate) {
    h.scene.remove(h.plate)
    disposeGroup(h.plate)
    h.plate = null
  }
  // Under what hangs on a wall there is no table.
  if (h.stands?.patch?.on === "wall") return void (h.plateSize = null)
  const open = h.floorGrid && h.openFloor && (h.part || h.sketch) ? floorReach(h) : null
  const size = h.floorGrid && open === null ? bed ?? fittedBed(h) : null
  h.plateSize = size
  if (open !== null) {
    h.plate = floor(open, h.pitch)
    // What it stands on may be bought: a cart is on its casters, under the lowest piece that is made.
    h.plate.position.z = h.part ? lowest(h.part) : 0
    h.scene.add(h.plate)
  }
  if (!size) return
  h.plate = plate(size, h.pitch)
  if (h.keptClear) h.plate.add(keptClear(h.keptClear))
  if (h.tower) h.plate.add(purgeTower(h.tower))
  h.scene.add(h.plate)
}

/** The bottom of the thing itself, without what it is only shown with. */
function lowest(part: Group): number {
  const box = new Box3()
  for (const child of part.children) if (child.name !== "context" && child.name !== "target") box.expandByObject(child)
  return box.isEmpty() ? 0 : box.min.z
}

/** How far what stands on the floor reaches from its middle, at its farthest corner. */
function floorReach(h: Holder): number {
  const { min, max } = h.part ? new Box3().setFromObject(h.part) : sketchBox(h.sketch!)
  return Math.hypot(Math.max(-min.x, max.x), Math.max(-min.y, max.y))
}

function fittedBed(h: Holder): [number, number] | null {
  if (!h.part && !h.sketch) return null
  // World space, because the root is rotated when the part's own up is not Z.
  const size = (h.part ? new Box3().setFromObject(h.part) : sketchBox(h.sketch!)).getSize(new Vector3())
  const side = Math.max(100, Math.ceil((Math.max(size.x, size.y) * 1.8) / 50) * 50)
  return [side, side]
}

/** The pieces pulled apart by `amount`, with the check markers hidden while they are, because those sit where the pieces were. */
function pullApart(h: Holder, amount: number, up?: Vec3): void {
  h.explode = h.part && h.pieces ? amount : 0
  if (h.part) explodePieces(h.part, h.explode, up)
  h.names?.measure()
  h.previewing = false
  h.marks.visible = h.explode === 0 && !h.hiding
  showHardware(h)
  keepInView(h)
}

function preview(h: Holder, playback: Playback | undefined, props: ViewerIslandProps) {
  if (!h.part || h.explode || (!playback && !h.previewing)) return
  const was = h.cut.on && props.section ? printedBox(h.part, h.previewing) : null
  pose(h.part, playback)
  // What is wrong with a design isn't marked while its job is played.
  h.previewing = !!playback && (!!playback.track.run || playback.track.positions[playback.frame] !== playback.track.at)
  h.marks.visible = !h.previewing && !h.hiding
  for (const mark of h.picks.children) mark.matrixWorldNeedsUpdate = true
  showHardware(h)
  const now = playback && h.previewing ? `${playback.tracks.indexOf(playback.track)}:${playback.frame}` : ""
  if (now !== h.posed) {
    h.posed = now
    if (h.measured.length) props.onMeasure?.(null)
    // The cut stays where it stands while the pieces move through it, so its share of a size that changed does too.
    if (was && props.section && props.section.mm === undefined) {
      const { axis } = props.section
      const box = printedBox(h.part, h.previewing)
      const at = was.min[axis] + (was.max[axis] - was.min[axis]) * props.section.t
      const section = { ...props.section, t: Math.max(0, Math.min(1, (at - box.min[axis]) / (box.max[axis] - box.min[axis] || 1))) }
      applySection(h, section)
      props.onSection?.(section)
    }
  }
  h.render()
}

/** The path what moves takes, and where pieces meet at this position. */
function drawTrail(h: Holder, playback: Playback | undefined, open: boolean | undefined) {
  if (!playback && !h.trail.children.length) return
  const played = h.trail.userData.played as { track: MotionTrack; things: Group } | undefined
  if (played && played.track === playback?.track && (open || h.previewing) && !h.explode) {
    placeThings(played.things, played.track, playback.frame)
    for (const pin of h.trail.userData.pins as Object3D[]) pin.visible = playback.frame === played.track.positions.length - 1
    return h.render(true)
  }
  h.trail.userData.played = undefined
  disposeGroup(h.trail)
  h.trail.clear()
  if (h.part) h.part.visible = true
  if (!h.part || !playback || h.explode || !(open || h.previewing)) return h.render(true)
  const { track, frame } = playback
  const scale = Math.max(0.6, h.size / 90)
  h.trail.position.copy(h.part.position)
  if (track.run) {
    if (track.run.trail !== false) for (const way of ways(track)) if (way.length > 1) h.trail.add(trailMark(way, [], scale))
    const things = thingsOf(track, palette.context)
    // It is drawn bent, and may be the shape it had before.
    if (track.run.bent) h.part.visible = false
    placeThings(things, track, frame)
    h.trail.add(things)
    const pins = (track.run.marks ?? []).map((where) => pinMesh(where, "fail", scale * 1.2, palette))
    for (const pin of pins) pin.visible = frame === track.positions.length - 1
    if (pins.length) h.trail.add(...pins)
    h.trail.userData.pins = pins
    h.trail.userData.played = { track, things }
    return h.render(true)
  }
  const { path } = motionOf(h, track)
  if (path.length) h.trail.add(trailMark(path, track.states, scale))
  const state = track.states[frame]
  if (state === "overlap" || state === "catch") {
    const kind = state === "catch" ? "catch" : "jam"
    const at = track.positions[frame]
    const mark = (track.marks ?? []).filter((m) => m.kind === kind).sort((a, b) => Math.abs(a.at - at) - Math.abs(b.at - at))[0]
    if (mark) h.trail.add(pinMesh(mark.where, state === "catch" ? "warn" : "fail", scale * 1.2, palette))
  }
  h.render(true)
}

function motionOf(h: Holder, track: MotionTrack): ReturnType<typeof handlePath> {
  if (!h.part) return { path: [], meshes: [] }
  if (!h.paths.has(track)) h.paths.set(track, handlePath(track, h.part))
  return h.paths.get(track)!
}

/** The same path in the canvas's own pixels. */
function pathOnScreen(h: Holder, track: MotionTrack): { x: number; y: number }[] {
  if (!h.part) return []
  h.camera.updateMatrixWorld()
  return motionOf(h, track).path.map((p) => {
    const at = h.part!.localToWorld(p.clone()).project(h.camera)
    return { x: ((at.x + 1) / 2) * h.lastW, y: ((1 - at.y) / 2) * h.lastH }
  })
}

const standsAt = (h: Holder) => ({ position: h.camera.position.clone(), target: h.controls!.target.clone() })

/** Keep what the person was looking at, before anything on the stage changes for what is shown. */
function beforeFollow(h: Holder, following: boolean): void {
  if (!h.controls || !h.part) return
  h.leaving = standsAt(h)
  if (!following || h.before || h.hand) return
  // A view that is still settling is theirs, and is told before the camera leaves it.
  if (h.camTimer) {
    clearTimeout(h.camTimer)
    h.report()
  }
  h.before = { ...standsAt(h), eased: { shift: h.eased.shift.clone(), added: h.eased.added }, touched: h.touched }
}

/** Move the camera to what is shown, or back to where the person had it. */
function followTo(h: Holder, view: ViewerIslandProps["follow"], taken?: () => void): void {
  if (!h.controls || !h.part) return
  if (view && !h.before) return taken?.() // their hand was on it already
  const { before } = h
  if (!before) return
  const from = h.leaving ?? standsAt(h)
  h.controls.stopMotion()
  h.quiet = true
  const to = view ? cameraOf(view, h.part, h.camera) : before
  h.camera.position.copy(to.position)
  h.controls.target.copy(to.target)
  h.controls.update()
  h.quiet = false
  if (view) h.eased = { shift: new Vector3(), added: 0 }
  else {
    h.eased = before.eased
    h.touched = before.touched
  }
  // Theirs until the camera is there: something else shown on the way back returns to the same view.
  glide(h, from, view ? undefined : () => { h.before = null })
  h.render(true)
}

const pinned = (h: Holder, { mesh, shape, feature }: Found, faint = false) => {
  const holder = new Group()
  holder.matrixAutoUpdate = false
  holder.matrix = mesh.matrix
  holder.matrixWorldNeedsUpdate = true
  return holder.add(pickMark(shape, feature.kind, Math.max(0.6, h.size / 90), h.plane, faint))
}

/** Light what was measured, and draw the gap between the two. */
function drawRuler(h: Holder, measurement: Measurement | null | undefined) {
  if (!measurement) h.measured = []
  if (!h.ruler.children.length && !h.measured.length) return
  disposeGroup(h.ruler)
  h.ruler.clear()
  if (h.part) {
    h.ruler.position.copy(h.part.position)
    for (const found of h.measured) h.ruler.add(pinned(h, found))
    const gap = measurement?.gap
    if (gap) h.ruler.add(measureMark([gap.from, gap.to], Math.max(0.6, h.size / 90) * 0.7, h.plane, palette))
  }
  h.render(true)
}

/** Those of one kind on one body as a single drawing. A pegboard has hundreds of holes alike, and drawing each by itself took half of every frame. */
function together(found: Found[]): Found[] {
  const sets = new Map<string, Found[]>()
  for (const one of found) {
    const { kind } = one.feature
    // A spot and a corner are a dot each.
    const key = `${one.mesh.uuid}:${kind}${kind === "spot" || kind === "corner" ? sets.size : ""}`
    const set = sets.get(key)
    if (set) set.push(one)
    else sets.set(key, [one])
  }
  return [...sets.values()].map((alike) => {
    const shape = new Float32Array(alike.reduce((sum, one) => sum + one.shape.length, 0))
    let at = 0
    for (const one of alike) {
      shape.set(one.shape, at)
      at += one.shape.length
    }
    return { ...alike[0], shape }
  })
}

/** Light the picked feature and the ones like it. */
function drawPicks(h: Holder, id: string | null | undefined) {
  if (h.chosen && h.chosen.id !== id) h.chosen = null
  if (!h.picks.children.length && !h.chosen) return
  disposeGroup(h.picks)
  h.picks.clear()
  if (h.part && h.chosen) {
    h.picks.position.copy(h.part.position)
    for (const found of together(h.chosen.found)) h.picks.add(pinned(h, found))
  }
  h.render(true)
}

/** Show what a click here would take. */
function drawHover(h: Holder, found: Found | null) {
  const over = found ? `${found.feature.kind}:${found.mesh.uuid}:${found.shape.length}:${found.shape.slice(0, 9).join()}` : ""
  if (over === h.over) return
  h.over = over
  disposeGroup(h.hover)
  h.hover.clear()
  if (h.part && found) {
    h.hover.position.copy(h.part.position)
    h.hover.add(pinned(h, found, true))
  }
  h.render(true)
}

/** Everything drawn for a shape that is going away. */
function forgetPicks(h: Holder) {
  h.paths.clear()
  h.measured = []
  h.chosen = null
  drawRuler(h, null)
  drawPicks(h, null)
  drawHover(h, null)
  drawTrail(h, undefined, false)
}

/** Room around pulled-apart pieces, so the highest is not cut by the edge of the stage. */
const EASE_MARGIN = 1.1

/** The camera as the person left it: what easing added for pulled-apart pieces, taken back. */
function unease(h: Holder): void {
  if (!h.controls || (!h.eased.added && !h.eased.shift.lengthSq())) return
  const target = h.controls.target
  const reach = h.camera.position.clone().sub(target)
  const length = reach.length()
  target.sub(h.eased.shift)
  h.camera.position.copy(target).addScaledVector(reach.normalize(), Math.max(length - h.eased.added, h.size / 100))
  h.eased = { shift: new Vector3(), added: 0 }
}

/**
 * Keep pulled-apart pieces in view: the camera follows their middle and backs off by as
 * much as they spread past the assembled view, along the person's own line of sight. Both
 * grow from nothing as the slider leaves 0, so the view never jumps, and both are given
 * back at 0, orbits and zooms made in between included.
 */
function keepInView(h: Holder): void {
  if (!h.controls || !h.part) return h.render()
  h.quiet = true
  unease(h)
  if (h.explode) {
    const apart = printedBox(h.part)
    const shift = apart.getCenter(new Vector3()).sub(h.box.getCenter(new Vector3()))
    const tall = ((h.camera.fov * Math.PI) / 180) / 2
    const half = Math.min(tall, Math.atan(Math.tan(tall) * h.camera.aspect))
    const needs = (box: Box3) => (box.getBoundingSphere(new Sphere()).radius / Math.sin(half)) * EASE_MARGIN
    const reach = h.camera.position.clone().sub(h.controls.target)
    const length = reach.length()
    let added = Math.max(0, needs(apart) - Math.max(length, needs(h.box)))
    if (h.names) {
      const much = Math.min(1, h.explode / ROOMY)
      shift.lerp(apart.getCenter(new Vector3()).sub(h.controls.target), much)
      added += (roomFor(h, h.names, h.part, apart, reach) - length - added) * much
    }
    h.controls.target.add(shift)
    h.camera.position.copy(h.controls.target).addScaledVector(reach.normalize(), length + added)
    h.eased = { shift, added }
  }
  h.controls.update()
  h.quiet = false
  h.render()
}

/** How far away the camera has to be for the pieces and a column of names on either side, seen along `reach`. */
function roomFor(h: Holder, names: PieceNames, part: Group, apart: Box3, reach: Vector3): number {
  const { elements } = h.camera.projectionMatrix
  const wide = Math.max(60, h.free.width / 2 - names.wide - AWAY - BESIDE - 12)
  const high = Math.max(60, h.free.height / 2 - BAR - 12)
  let far = Math.hypot(names.reach, (names.reach * elements[0] * h.lastW) / 2 / wide)
  const back = reach.clone().normalize()
  const up = new Vector3().setFromMatrixColumn(h.camera.matrixWorld, 1)
  const middle = apart.getCenter(new Vector3())
  const p = new Vector3()
  for (const mesh of printed(part) as Mesh[]) {
    const at = mesh.geometry.getAttribute("position")
    for (let i = 0; i < at.count; i += Math.ceil(at.count / SAMPLES)) {
      mesh.localToWorld(p.fromBufferAttribute(at, i)).sub(middle)
      far = Math.max(far, p.dot(back) + (Math.abs(p.dot(up)) * elements[5] * h.lastH) / 2 / high)
    }
  }
  return far
}

/** The names again, for other pieces or after somebody turned them on or off. */
function nameIt(h: Holder, called: ((part: string) => string) | null | undefined): void {
  h.names?.dispose()
  h.names = h.part && called && h.pieces > 1 ? new PieceNames(h.part, called, false, reducedMotion()) : null
}

/** Whether the geometry already lies where it prints on the bed. */
const placed = (h: Holder) => !!(h.keptClear || h.tower)

/** The view a part opens on: all of it, or the whole bed on a print plate. */
function frameWhole(h: Holder): void {
  if (!h.controls) return
  if (placed(h) && h.plateSize) frameBed(h.camera, h.controls, h.plateSize)
  else frameHome(h)
}

/** All of it, from the side it is best seen from. */
function frameHome(h: Holder): void {
  if (!h.controls) return
  if (h.part && isScene(h.part)) frameScene(h.camera, h.controls, h.part.children, h.box, visibleFrom(h.part, lookingFrom(SEATED, h.stands)))
  else frameCamera(h.camera, h.controls, h.box, h.part ? visibleFrom(h.part, lookingFrom(ISO, h.stands)) : undefined)
}

/** Plate the part and decide the camera: keep it when it still sees the part, else restore the caller's, else frame. */
function settle(h: Holder, wanted: CameraState | null | undefined): void {
  if (!h.part) return
  // Plated and framed as assembled, so pulling the pieces apart never moves the bed, and
  // the camera is judged as the person left it. The caller pulls them apart again after.
  unease(h)
  if (h.explode) explodePieces(h.part, 0)
  h.box = plateGroup(h.part, placed(h))
  if (h.stands) h.box = aroundMade(h.part, h.box)
  h.size = h.box.getSize(new Vector3()).length()
  h.quiet = true
  const taken = h.framed ? keepCamera(h, h.box) : wanted ? applyCamera(h, wanted, h.box) : false
  if (!taken) frameWhole(h)
  h.quiet = false
  h.framed = true
}

/** An empty bed, framed for the size of thing most people print. */
function frameEmpty(h: Holder): void {
  if (!h.controls || h.part || h.sketch) return
  h.quiet = true
  frameCamera(h.camera, h.controls, new Box3(new Vector3(-50, -50, 0), new Vector3(50, 50, 50)))
  h.quiet = false
  h.framed = false
}

/** Stand the sketch where the part will be plated, or on the part it marks. */
function standSketch(h: Holder, wanted: CameraState | null | undefined): void {
  if (!h.sketch) return
  if (h.part) {
    h.sketch.position.copy(h.part.position)
    showHardware(h)
    return
  }
  h.sketch.position.set(0, 0, 0)
  const box = sketchBox(h.sketch)
  const middle = box.getCenter(new Vector3())
  h.sketch.position.set(-middle.x, -middle.y, -box.min.z)
  h.box = sketchBox(h.sketch)
  h.size = h.box.getSize(new Vector3()).length()
  if (!h.controls) return
  const from = { position: h.camera.position.clone(), target: h.controls.target.clone() }
  const first = !h.framed
  h.quiet = true
  const taken = h.framed ? keepCamera(h, h.box) : wanted ? applyCamera(h, wanted, h.box) : false
  if (!taken) frameCamera(h.camera, h.controls, h.box)
  h.quiet = false
  h.framed = true
  if (first && !taken) glide(h, from)
}

/** Hang this sketch in place of the one that was, which the caller takes away. */
function drawSketch(h: Holder, sketch: Sketch | null | undefined, wanted: CameraState | null | undefined): void {
  h.sketch = sketch ? sketchGroup(sketch, !!h.part) : null
  if (h.sketch) h.root.add(h.sketch)
  standSketch(h, wanted)
}

/** Draw what is changing over the part in place of what was, or take it away. */
function drawChange(h: Holder, change: SizeChange | null | undefined): void {
  if (h.change) {
    h.root.remove(h.change)
    disposeGroup(h.change)
  }
  h.change = change && h.part ? changeGroup(change, h.part, h.localBox) : null
  h.changeBox = h.change && h.localBox ? changedBox(h.localBox, change?.outline) : null
  if (!h.change || !h.part) return
  h.change.position.copy(h.part.position)
  h.root.add(h.change)
  showHardware(h)
}

/** Open the case of the part on the stage. The camera goes there the first time, and stays for the next model. */
function lookInside(h: Holder, look: InsideLook & { url: (path: string) => string }): void {
  const { part, controls } = h
  if (!part || !controls) return
  finishFade(h)
  leaveInside(h)
  const first = !h.outside
  h.outside ??= standsAt(h)
  const group = insideGroup(look, look.url, () => h.render())
  group.position.copy(part.position)
  h.root.add(group)
  const held = (h.inside = { group, raf: 0 })
  h.marks.visible = false
  const start = performance.now()
  const step = () => {
    held.raf = 0
    const p = !first || reducedMotion() ? 1 : Math.min(1, (performance.now() - start) / (duration.settle * 1000))
    openCase(part, look, eased(p, ease.out))
    h.render()
    if (p < 1) held.raf = requestAnimationFrame(step)
  }
  step()
  if (!first) return
  const from = standsAt(h)
  const box = new Box3(new Vector3(...look.box[0]), new Vector3(...look.box[1])).applyMatrix4(part.matrixWorld)
  controls.stopMotion()
  h.quiet = true
  frameScene(h.camera, controls, caseOf(part, look), box, new Vector3(...look.from), CASE_FILL)
  h.quiet = false
  glide(h, from)
}

/** Take what hangs in the case away and make the part as it was. The camera stays where it is. */
function leaveInside(h: Holder): void {
  if (!h.inside) return
  if (h.inside.raf) cancelAnimationFrame(h.inside.raf)
  h.root.remove(h.inside.group)
  h.inside.group.traverse((o) => ((o as Mesh).material as MeshStandardMaterial | undefined)?.map?.dispose())
  disposeGroup(h.inside.group)
  h.inside = null
  if (h.part) closeCase(h.part)
}

/** Point the lens so the middle of the view is the middle of the free box, at the scale the box is drawn at. */
function aim(h: Holder): void {
  const { left, top, width, height } = h.free
  if (!width || !height) return
  h.camera.setViewOffset(width, height, -left, -top, h.lastW, h.lastH)
  // OrbitControls pans by the canvas's height, and the scale is the box's.
  if (h.controls) h.controls.panSpeed = h.lastH / height
}

/** Aim at a new free box, over a moment if the canvas stood still. A view nobody has touched is framed again on the way. */
function aimAt(h: Holder, to: Holder["free"], touched: boolean, instant: boolean): void {
  if (h.freeRaf) cancelAnimationFrame(h.freeRaf)
  h.freeRaf = 0
  const from = { ...h.free }
  const set = (p: number) => {
    const mix = (key: keyof Holder["free"]) => from[key] + (to[key] - from[key]) * p
    h.free = { left: mix("left"), top: mix("top"), width: mix("width"), height: mix("height") }
    aim(h)
    if (!touched && h.part && h.framed && h.controls && !h.explode) {
      h.quiet = true
      frameWhole(h)
      h.quiet = false
    }
    h.render()
  }
  if (instant || reducedMotion()) return set(1)
  const start = performance.now()
  const step = () => {
    h.freeRaf = 0
    const p = Math.min(1, (performance.now() - start) / (duration.settle * 1000))
    set(eased(p, ease.out))
    if (p < 1) h.freeRaf = requestAnimationFrame(step)
  }
  h.freeRaf = requestAnimationFrame(step)
}

/** A camera's place around what it looks at: heading, height angle and distance. */
const around = (position: Vector3, target: Vector3) => {
  const { x, y, z } = position.clone().sub(target)
  return { turn: Math.atan2(y, x), tilt: Math.atan2(z, Math.hypot(x, y)), away: Math.hypot(x, y, z) }
}

/** From where the camera stood to where it was just put, around the part and never through it. */
function glide(h: Holder, from: { position: Vector3; target: Vector3 }, landed?: () => void): void {
  const controls = h.controls
  if (!controls || reducedMotion()) return landed?.()
  if (h.nudgeRaf) cancelAnimationFrame(h.nudgeRaf)
  const to = { position: h.camera.position.clone(), target: controls.target.clone() }
  const a = around(from.position, from.target)
  const b = around(to.position, to.target)
  // The short way round.
  const swing = MathUtils.euclideanModulo(b.turn - a.turn + Math.PI, 2 * Math.PI) - Math.PI
  const start = performance.now()
  h.quiet = true
  const step = () => {
    h.nudgeRaf = 0
    const p = Math.min(1, (performance.now() - start) / (duration.arrive * 1000))
    const at = eased(p, ease.out)
    controls.target.lerpVectors(from.target, to.target, at)
    if (p >= 1) h.camera.position.copy(to.position)
    else {
      const turn = a.turn + swing * at
      const tilt = MathUtils.lerp(a.tilt, b.tilt, at)
      const way = new Vector3(Math.cos(turn) * Math.cos(tilt), Math.sin(turn) * Math.cos(tilt), Math.sin(tilt))
      h.camera.position.copy(controls.target).addScaledVector(way, MathUtils.lerp(a.away, b.away, at))
    }
    controls.update()
    if (p >= 1) h.quiet = false
    h.render(true)
    if (p < 1) h.nudgeRaf = requestAnimationFrame(step)
    else landed?.()
  }
  step()
}

/** What was on the stage gives way to what is, over one short fade or at once. */
function dissolve(h: Holder, from: Group | null, to: Group | null, instant: boolean): void {
  if (instant || reducedMotion()) {
    if (!from) return
    h.root.remove(from)
    disposeGroup(from)
    return
  }
  const gone = from ?? new Group()
  h.fading = {
    group: gone,
    cancel: crossfadeGroups(from, to, {
      seconds: duration.settle,
      render: h.render,
      onDone: () => {
        h.fading = null
        h.root.remove(gone)
        disposeGroup(gone)
        h.render()
      },
    }),
  }
}

/** A fade belongs to the generation that started it, so a newer build ends it now rather than stacking stale geometry. */
function finishFade(h: Holder): void {
  const held = h.fading
  if (!held) return
  h.fading = null
  held.cancel()
  h.root.remove(held.group)
  disposeGroup(held.group)
}

/**
 * A notch of azimuth around the part, on the coast curve. The camera stays where it lands:
 * a nudge is a look at the part from a new angle, and snapping back would undo the look.
 */
function nudgeAzimuth(h: Holder): void {
  const controls = h.controls
  if (!controls || reducedMotion()) return
  if (h.nudgeRaf) cancelAnimationFrame(h.nudgeRaf)
  const target = controls.target.clone()
  const base = h.camera.position.clone().sub(target)
  const axis = new Vector3(0, 0, 1)
  const start = performance.now()
  const ms = duration.coast * 1000
  h.quiet = true
  const step = () => {
    h.nudgeRaf = 0
    const p = Math.min(1, (performance.now() - start) / ms)
    if (p >= 1) h.quiet = false // the resting pose is the user's now, so it reports
    h.camera.position.copy(base).applyAxisAngle(axis, NUDGE * eased(p, ease.out)).add(target)
    controls.update()
    h.render()
    if (p < 1) h.nudgeRaf = requestAnimationFrame(step)
  }
  h.nudgeRaf = requestAnimationFrame(step)
}

function dropPurge(h: Holder): void {
  if (h.purgeRaf) cancelAnimationFrame(h.purgeRaf)
  h.purgeRaf = 0
  if (!h.purge) return
  h.scene.remove(h.purge)
  disposeGroup(h.purge)
  h.purge = null
}

/** The printer's first move, once: a bead of accent wiped left to right along the front of the bed. */
function runPurge(h: Holder): boolean {
  if (!h.plate || !h.plateSize || reducedMotion()) return false
  const [w, d] = h.plateSize
  const bead = purgeBead(d)
  h.purge = bead
  h.scene.add(bead)
  const material = bead.material as Fading
  const start = performance.now()
  const step = () => {
    h.purgeRaf = 0
    const t = (performance.now() - start) / 1000
    const length = Math.max(1e-3, w * eased(t / PURGE_DRAW, ease.out))
    bead.scale.x = length
    bead.position.x = -w / 2 + length / 2 // extruded from the left edge, never from the middle
    const out = t - PURGE_DRAW - PURGE_HOLD
    material.opacity = out <= 0 ? PURGE_OPACITY : PURGE_OPACITY * (1 - Math.min(1, out / duration.settle))
    h.render()
    if (out < duration.settle) {
      h.purgeRaf = requestAnimationFrame(step)
      return
    }
    dropPurge(h)
    h.render()
  }
  h.purgeRaf = requestAnimationFrame(step)
  return true
}

/**
 * The greeting is spent only once it has actually drawn. Before the GLB lands and
 * with no printer bed set there is no plate under it, so the run is tried again
 * when the part arrives.
 */
function tryPurge(h: Holder, wanted: boolean | undefined, done: { current: boolean }): void {
  if (!wanted || done.current) return
  done.current = runPurge(h)
}

/** A place in the part's own mm as a share of the box that is cut. */
function shareAt(part: Group, box: Box3, axis: Section["axis"], mm: number): number {
  const at = part.localToWorld(new Vector3().setComponent("xyz".indexOf(axis), mm))[axis]
  return (at - box.min[axis]) / (box.max[axis] - box.min[axis] || 1)
}

function applySection(h: Holder, section: Section | null | undefined) {
  if (section && h.part) {
    if (!h.cut.attached) {
      h.part.updateMatrixWorld(true)
      h.cut.attach(printed(h.part) as Mesh[])
    }
    const box = printedBox(h.part, h.previewing)
    h.cut.apply(section.mm === undefined ? section : { ...section, t: shareAt(h.part, box, section.axis, section.mm) }, box, h.camera)
  } else h.cut.park(PARKED)
  h.render()
}

function showRims(h: Holder, { holes, activeSize, glbUrl }: ViewerIslandProps) {
  if (!activeSize && !h.rims.children.length) return
  disposeGroup(h.rims)
  h.rims.clear()
  if (h.part && h.loadedUrl === glbUrl && activeSize && !h.explode) {
    h.rims.position.copy(h.part.position)
    for (const hole of holes ?? []) {
      if (hole.param === activeSize) h.rims.add(...holeRims(hole, h.plane, h.size))
    }
  }
  h.render()
}

function rebuildMarks(
  h: Holder,
  findings: Finding[],
  highlight: number | null | undefined,
  sharp: SharpEdge[] | null | undefined
) {
  for (const child of h.marks.children) disposeGroup(child)
  h.marks.clear()
  h.glows = []
  if (!h.part) {
    h.render()
    return
  }
  const shift = h.part.position
  const scale = Math.max(0.6, h.size / 90)
  findings.forEach((finding, index) => {
    if (finding.face && finding.face.length) {
      const glow = glowMesh(finding.face, finding.severity, h.plane, palette)
      glow.position.copy(shift) // the same shift that plates the part
      glow.userData.finding = index
      if (index === highlight) {
        ;(glow.material as Material).opacity = HIGHLIGHT_OPACITY
        glow.add(glowOutline(finding.face, h.plane, palette))
      }
      h.marks.add(glow)
      h.glows.push(glow)
    }
    if (!finding.where) return
    const pin = pinMesh(
      [finding.where[0] + shift.x, finding.where[1] + shift.y, finding.where[2] + shift.z],
      finding.severity,
      scale,
      palette
    )
    h.marks.add(pin)
  })
  for (const edge of sharp ?? []) {
    const mark = sharpEdgeMark(edge.line, edge.at, scale, h.plane, palette)
    mark.position.copy(shift)
    h.marks.add(mark)
  }
  h.render()
}

function showComparison(group: Group | null, layer: NonNullable<ViewerIslandProps["comparison"]>["layer"]) {
  for (const child of group?.children ?? []) {
    const side = child.name.split("-").at(-1)
    child.visible = layer === "changes" ? side !== "before" && side !== "after" : side === layer
  }
}

// Scenery is never printed, so hiding it is only a matter of drawing.
function showScenery(group: Group | null, shown: boolean) {
  for (const child of group?.children ?? []) if (child.name === "context") child.visible = shown
}

// A screw stays where its hole was, so it hides while the pieces are pulled apart. So
// does a mark of what is about to change.
function showHardware(h: Holder) {
  for (const mark of [h.sketch, h.change]) if (mark) mark.visible = h.explode === 0 && !h.previewing
  const shown = h.hardware && h.explode === 0 && !h.previewing && !h.hiding
  for (const child of h.part?.children ?? []) if (isHardware(child.name)) child.visible = shown
}

/** Hide these pieces. Marks and screws don't say which piece they are on, so they wait until all are back. */
function hide(h: Holder, part: Group, pieces: readonly number[]) {
  hidePieces(part, pieces)
  h.hiding = pieces.length > 0
  h.marks.visible = !h.hiding && h.explode === 0 && !h.previewing
  showHardware(h)
}

/** The printed meshes' box in their own coordinates, which are the part's mm. */
function localBox(part: Group): Box3 | null {
  const box = new Box3()
  for (const child of part.children) {
    if (!(child as Mesh).isMesh || notPrinted(child.name) || child.name === "target") continue
    const geometry = (child as Mesh).geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    if (geometry.boundingBox) box.union(geometry.boundingBox)
  }
  return box.isEmpty() ? null : box
}

/** Room between a size tag and the edge it measures, in px. */
const SIZE_GAP = 10

/** A panel over the stage: its left, top and bottom, in the canvas's px. */
type Cover = [number, number, number]

/** Move a box off the panels at the right edge, by the shortest way. */
function offPanels(covers: Cover[], x: number, y: number, w: number, h: number): [number, number] {
  for (const [left, top, bottom] of covers) {
    const over = x + w + 8 - left
    const under = y + h + 8 - top
    const above = bottom + 8 - y
    if (over <= 0 || under <= 0 || above <= 0) continue
    const least = Math.min(over, under, above)
    if (least === over) x -= over
    else y += least === under ? -under : above
  }
  return [x, y]
}

/**
 * Where a size tag stands on screen, and which way a drag grows it. Of the four edges of
 * the box along `axis`, a flat size takes the bottom edge nearest the camera and the up
 * axis takes the one furthest right on screen, so the tags sit around the silhouette
 * rather than across the part. The drag direction points right (or up, on an edge seen
 * end-on to vertical), which is the way a number grows everywhere else.
 */
export function sizeSpot(
  mesh: Object3D,
  box: Box3,
  axis: "x" | "y" | "z",
  camera: PerspectiveCamera,
  w: number,
  ht: number
): { edge: [number, number]; out: [number, number]; dir: [number, number]; pxPerMm: number; line: [number, number][] } | null {
  const i = { x: 0, y: 1, z: 2 }[axis]
  const others = [0, 1, 2].filter((j) => j !== i)
  const lo = box.min.toArray()
  const hi = box.max.toArray()
  const screen = (p: number[]) => {
    const v = mesh.localToWorld(new Vector3(p[0], p[1], p[2])).project(camera)
    return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * ht, z: v.z, world: mesh.localToWorld(new Vector3(p[0], p[1], p[2])) }
  }
  const center = screen([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2])
  let best: { a: ReturnType<typeof screen>; b: ReturnType<typeof screen>; mid: ReturnType<typeof screen>; score: number; ends: [number[], number[]] } | null = null
  for (const u of [lo, hi]) {
    for (const v of [lo, hi]) {
      const end = (t: number[]) => {
        const p = [0, 0, 0]
        p[i] = t[i]
        p[others[0]] = u[others[0]]
        p[others[1]] = v[others[1]]
        return p
      }
      const a = screen(end(lo))
      const b = screen(end(hi))
      const mid = screen(end(lo.map((l, k) => (l + hi[k]) / 2)))
      if (mid.z > 1) continue
      // The up axis wants the rightmost edge; a flat one the bottom edge nearest the camera.
      // For a flat axis `v` is the z of the edge, so only the bottom edges compete.
      const score = axis === "z" ? mid.x : v === lo ? -mid.world.distanceTo(camera.position) : -Infinity
      if (!best || score > best.score) best = { a, b, mid, score, ends: [end(lo), end(hi)] }
    }
  }
  if (!best) return null
  const extent = hi[i] - lo[i]
  let dx = best.b.x - best.a.x
  let dy = best.b.y - best.a.y
  const length = Math.hypot(dx, dy)
  if (!extent || length < 1) return null
  dx /= length
  dy /= length
  if (dx < -0.2 || (Math.abs(dx) <= 0.2 && dy > 0)) {
    dx = -dx
    dy = -dy
  }
  // Where a measuring line runs: beside the edge on the bed, or for the up axis off to the side that shows more of it.
  // The way there is the part's own, so the line and the edge keep one perspective.
  const middle = best.ends[0].map((p, k) => (p + best!.ends[1][k]) / 2)
  const sideways = (k: number) => {
    const p = [...middle]
    p[k] += Math.sign(middle[k] - (lo[k] + hi[k]) / 2) * extent * 0.1
    const at = screen(p)
    return { k, away: Math.hypot(at.x - best!.mid.x, at.y - best!.mid.y), right: at.x - best!.mid.x }
  }
  const ways = (axis === "z" ? [0, 1] : [axis === "x" ? 1 : 0]).map(sideways)
  const way = ways.sort((a, b) => b.right - a.right)[0]
  const off = (Math.sign(middle[way.k] - (lo[way.k] + hi[way.k]) / 2) * extent * 0.1 * LINE_GAP) / Math.max(way.away, 0.5)
  const beside = best.ends.map((p) => p.map((v, k) => (k === way.k ? v + off : v)))
  const line = [best.ends[0], beside[0], beside[1], best.ends[1]].map(screen).map((p) => [p.x, p.y] as [number, number])
  // The way off the edge, away from the middle of the part, so the tag never sits on it.
  let ox = best.mid.x - center.x
  let oy = best.mid.y - center.y
  const away = Math.hypot(ox, oy) || 1
  ox /= away
  oy /= away
  return {
    edge: [best.mid.x, best.mid.y],
    out: [ox, oy],
    dir: [dx, dy],
    pxPerMm: length / extent,
    line,
  }
}

/** From the edge to the line that measures it, in px. */
const LINE_GAP = 40

/** Room between a clicked piece and what stands beside it, in px. */
const PIECE_GAP = 14
const SAMPLES = 800

/** Stand the clicked piece's content to its right, or to its left where the free box ends first. */
function placePiece(h: Holder, index: number | undefined, el: HTMLElement | null): void {
  if (!el || index === undefined || !h.part) return
  h.camera.updateMatrixWorld()
  let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity]
  const point = new Vector3()
  for (const mesh of meshesOf(h.part, index)) {
    // Its own points, because a box around a round piece reaches well past it on screen.
    // A few hundred find the edge to within a pixel or two.
    const points = mesh.geometry.getAttribute("position")
    for (let i = 0; i < points.count; i += Math.ceil(points.count / SAMPLES)) {
      mesh.localToWorld(point.fromBufferAttribute(points, i)).project(h.camera)
      left = Math.min(left, ((point.x + 1) / 2) * h.lastW)
      right = Math.max(right, ((point.x + 1) / 2) * h.lastW)
      top = Math.min(top, ((1 - point.y) / 2) * h.lastH)
      bottom = Math.max(bottom, ((1 - point.y) / 2) * h.lastH)
    }
  }
  if (left > right) return void (el.style.visibility = "hidden")
  const { free } = h
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
  const last = free.left + free.width - el.offsetWidth
  const x = right + PIECE_GAP <= last ? right + PIECE_GAP : left - PIECE_GAP - el.offsetWidth >= free.left ? left - PIECE_GAP - el.offsetWidth : last
  const y = clamp((top + bottom - el.offsetHeight) / 2, free.top, free.top + free.height - el.offsetHeight)
  el.style.visibility = "visible"
  const at = offPanels(h.covers, clamp(x, free.left, last), y, el.offsetWidth, el.offsetHeight)
  el.style.transform = `translate(${Math.round(at[0])}px, ${Math.round(at[1])}px)`
}

/** Everything on the bed that has a shadow: the part as it is posed, and what it is shown with. */
function standing(h: Holder): Box3 {
  const box = new Box3()
  for (const child of h.part?.children ?? []) if (child.visible && child.name !== "target") box.expandByObject(child)
  return box
}

/** Put the cut's handle on the edge of the cut, turned the way it drags, inside the free box and off the panels. */
function placeHandle(h: Holder, el: HTMLElement | null): void {
  if (!el) return
  const spot = h.cut.handle(h.camera, h.lastW, h.lastH)
  el.style.visibility = spot ? "visible" : "hidden"
  if (!spot) return
  const { left, top, width, height } = h.free
  const [w, ht] = [el.offsetWidth, el.offsetHeight]
  const at = offPanels(h.covers, Math.max(left, Math.min(spot.x - w / 2, left + width - w)), Math.max(top, Math.min(spot.y - ht / 2, top + height - ht)), w, ht)
  el.style.transform = `translate(${at[0]}px, ${at[1]}px) rotate(${Math.atan2(spot.dir[1], spot.dir[0])}rad)`
}

/** Room between a motion's handle and the piece it moves, in px. */
const HANDLE_GAP = 4

/** Where a handle `size` wide stands on screen without hiding the piece: out from its middle through `at`, past its outline. */
function besidePiece(h: Holder, meshes: Mesh[], at: { x: number; y: number }, size: number): { x: number; y: number } {
  const outline: Vector2[] = []
  const point = new Vector3()
  const step = Math.ceil(meshes.reduce((n, mesh) => n + mesh.geometry.getAttribute("position").count, 0) / SAMPLES)
  for (const mesh of meshes) {
    const points = mesh.geometry.getAttribute("position")
    for (let i = 0; i < points.count; i += step) {
      mesh.localToWorld(point.fromBufferAttribute(points, i)).project(h.camera)
      outline.push(new Vector2(((point.x + 1) / 2) * h.lastW, ((1 - point.y) / 2) * h.lastH))
    }
  }
  if (!outline.length) return at
  const middle = new Box2().setFromPoints(outline).getCenter(new Vector2())
  const out = new Vector2(at.x, at.y).sub(middle)
  const far = out.length()
  // Seen end-on, a slide has no way out on screen, so the handle goes over the piece.
  if (far < 1) out.set(0, -1)
  else out.divideScalar(far)
  const edge = Math.max(...outline.map((p) => p.sub(middle).dot(out)))
  return middle.addScaledVector(out, Math.max(far, edge + size / 2 + HANDLE_GAP))
}

/** Put each motion's handle just off the edge of what it moves, inside the free box and off the panels, with its number beside it. */
function placeMotion(h: Holder, playback: Playback | undefined, els: (HandleEls | null)[], cut: HTMLElement | null, marked: [number, number] | null): void {
  const taken: [number, number][] = []
  // The cut's own handle can stand on the same edge, and it was there first.
  const put = cut?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(cut.style.transform) : null
  if (put) taken.push([Number(put[1]), Number(put[2])])
  for (const [i, el] of els.entries()) {
    if (!el?.handle) continue
    const track = playback?.tracks[i]
    const path = track && !h.explode && !h.hiding && h.loaded === h.generation ? pathOnScreen(h, track) : []
    const frame = !track ? -1 : track === playback!.track ? playback!.frame : track.positions.indexOf(track.at)
    const at = path[frame]
    for (const part of [el.handle, el.tag]) if (part) part.style.visibility = at ? "visible" : "hidden"
    if (!at) continue
    const { left, top, width, height } = h.free
    const inside = (x: number, y: number, w: number, ht: number) =>
      offPanels(h.covers, Math.max(left, Math.min(x, left + width - w)), Math.max(top, Math.min(y, top + height - ht)), w, ht)
    const size = el.handle.offsetWidth
    const mark = (el.handle.firstElementChild as HTMLElement | null)?.offsetWidth ?? size
    const spot = besidePiece(h, motionOf(h, track!).meshes, at, mark)
    let [x, y] = inside(spot.x - size / 2, spot.y - size / 2, size, size)
    // What somebody points at stays in sight, and its words open to the right of it.
    if (marked && Math.hypot(x + size / 2 - marked[0], y + size / 2 - marked[1]) < size / 2 + 12) x = marked[0] - size - 14
    // Two on one spot: the second steps aside.
    for (let tries = 0; tries < 6 && taken.some(([a, b]) => Math.hypot(a - x, b - y) < size); tries++) x += 12
    taken.push([x, y])
    const before = path[Math.max(0, frame - 1)]
    const after = path[Math.min(path.length - 1, frame + 1)]
    const turn = Math.atan2(after.y - before.y, after.x - before.x)
    // Upside down reads the same way round, so the arrows never hang under the curve.
    el.handle.style.transform = `translate(${x}px, ${y}px) rotate(${Math.abs(turn) > Math.PI / 2 ? turn + Math.PI : turn}rad)`
    if (el.tag) {
      // At the top of the stage there is no room over the handle, so the number goes under it.
      const over = y - el.tag.offsetHeight - 8
      const spot = inside(x + size / 2 - el.tag.offsetWidth / 2, over < top ? y + size + 8 : over, el.tag.offsetWidth, el.tag.offsetHeight)
      el.tag.style.transform = `translate(${Math.round(spot[0])}px, ${Math.round(spot[1])}px)`
    }
  }
}

const sceneryShown = ({ scenery = true, explode }: ViewerIslandProps) => scenery && !explode

export function ViewerIsland(props: ViewerIslandProps): JSX.Element {
  const { glbUrl, targetUrl, targetOffset, findings, highlight, sharpEdges, bed, up, section, camera, settleKey, purge, explode, className } = props
  const scenery = sceneryShown(props)
  const [asked, setAsked] = useState(false)
  const gridfinity = asked || !!props.gridfinity
  const cubeRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const holderRef = useRef<Holder | null>(null)
  const scrub = useRef<{ id: number; origin: Vector2; path: Vector2; start: number; index: number; active: boolean } | null>(null)
  const downRef = useRef<[number, number] | null>(null)
  const appliedCamera = useRef<CameraState | null>(null)
  const latest = useRef(props)
  latest.current = props
  const purged = useRef(false)
  const anchorEls = useRef<(HTMLDivElement | null)[]>([])
  const sizeEls = useRef<(HTMLDivElement | null)[]>([])
  const watched = useRef(new WeakSet<HTMLElement>())
  const lineEls = useRef<(SVGGElement | null)[]>([])
  const tagRef = useRef<HTMLDivElement>(null)
  const pieceEl = useRef<HTMLDivElement>(null)
  const handleEl = useRef<HTMLButtonElement>(null)
  const motionEls = useRef<(HandleEls | null)[]>([])
  /** The saved view the camera is at, until it is turned away from it. */
  /** Counts the models that landed, for what is put on one afterwards. */
  const [landed, setLanded] = useState(0)
  const [atView, setAtView] = useState<string | null>(null)
  const labelEls = useRef<(HTMLDivElement | null)[]>([])
  const rulerLines = useRef<(SVGGElement | null)[]>([])
  const rulerWords = useRef<(HTMLDivElement | null)[]>([])
  const labels = useMemo(() => sketchLabels(props.sketch), [props.sketch?.id])
  const labelsRef = useRef(labels)
  labelsRef.current = labels
  const anchors = props.anchors ?? []
  const sizes = props.sizes ?? []
  // A card can come after the viewer, and grow. Each is watched once.
  useEffect(() => {
    for (const { current } of props.covers ?? []) {
      if (!current || watched.current.has(current) || !holderRef.current?.watch) continue
      watched.current.add(current)
      holderRef.current.watch(current)
    }
  })
  const anchorKey = [...anchors.map((a) => `${a.key}@${a.point.join(",")}`), ...sizes.map((s) => `${s.key}@${s.axis}`)].join("|")

  // Position the editor before its name field takes focus, including when
  // the feature choice arrives and changes the height of the form.
  useLayoutEffect(() => {
    if (props.anchors?.length) holderRef.current?.place()
  }, [props.anchors])

  useEffect(() => {
    holderRef.current?.render()
  }, [anchorKey])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new Scene()
    scene.background = new Color(stageColors().stage)
    const view = new PerspectiveCamera(45, 1, 0.1, 10000)
    view.up.set(0, 0, 1) // before OrbitControls, which reads it; never Object3D.DEFAULT_UP
    const root = new Group()
    const marks = new Group()
    const [ruler, picks, hover, trail] = [new Group(), new Group(), new Group(), new Group()]
    root.add(marks, ruler, picks, hover, trail)
    scene.add(root)
    const plane = new Plane(new Vector3(0, 0, -1), PARKED)
    const cut = new SectionCut(plane)
    scene.add(cut.group)
    const studio = new Studio(scene)

    const h: Holder = {
      renderer: null,
      scene,
      camera: view,
      controls: null,
      plane,
      studio,
      cut,
      shade: true,
      root,
      stands: null,
      rims: new Group(),
      marks,
      ruler,
      picks,
      hover,
      over: "",
      measured: [],
      chosen: null,
      trail,
      paths: new Map(),
      posed: "",
      part: null,
      fading: null,
      ghost: null,
      sketch: null,
      change: null,
      changeBox: null,
      plate: null,
      floorGrid: props.floorGrid ?? true,
      openFloor: !!props.openFloor,
      keptClear: props.keptClear,
      tower: props.tower,
      plateSize: null,
      pitch: MM,
      purge: null,
      glows: [],
      previewing: false,
      explode: 0,
      names: null,
      hardware: true,
      lit: null,
      pieces: 0,
      eased: { shift: new Vector3(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new Box3(),
      size: 0,
      framed: false,
      generation: 0,
      loaded: 0,
      targetGeneration: 0,
      quiet: false,
      touched: false,
      covers: [],
      hiding: false,
      lastW: 0,
      lastH: 0,
      raf: 0,
      nudgeRaf: 0,
      purgeRaf: 0,
      camTimer: null,
      before: null,
      recut: null,
      leaving: null,
      hand: false,
      render: () => {},
      report: () => {},
      place: () => {},
      localBox: null,
      inside: null,
      outside: null,
    }
    holderRef.current = h
    ;(container as HTMLDivElement & { __nurbViewer?: Holder }).__nurbViewer = h

    try {
      h.renderer = takeRenderer()
    } catch {
      // No GPU is not a crash: everything but the picture still works.
      container.setAttribute("data-nogl", "")
    }

    const canvas = h.renderer?.domElement ?? null
    let unbindTouch: (() => void) | undefined
    let cap: ReturnType<typeof capMoves> | undefined
    // The room is a picture the graphics chip drew once, so a restored chip has to draw it again.
    // A real restore needs a frame too, because nothing else redraws an idle viewer. This runs
    // after three's own handler, which takeRenderer's can call off.
    const onRestored = () => {
      studio.furnish(h.renderer!)
      h.render()
    }
    if (h.renderer && canvas) {
      h.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      h.renderer.localClippingEnabled = true // per material, never renderer.clippingPlanes
      // Sized by CSS, never inline: setSize(w, h, false) must stay the only thing that
      // touches the drawing buffer.
      canvas.className = "block h-full w-full"
      const { renderer } = h
      studio.furnish(renderer)
      canvas.addEventListener("webglcontextrestored", onRestored)
      container.appendChild(canvas)
      h.controls = new PartControls(view, canvas)
      unbindTouch = bindTouch(canvas, h.controls, () => { scrub.current = downRef.current = null })
      cap = capMoves(container, h.controls, { wake: () => h.render(true), whole: showWhole })
    }

    // Render on demand. Damping needs frames, so the loop keeps going only while
    // controls.update() reports the camera is still moving.
    let last = 0
    const frame = (now: number) => {
      h.raf = 0
      if (!h.renderer || !h.controls) return
      // A frame that starts a move has none right before it.
      h.controls.settle(now - last > 0 && now - last < 50 ? now - last : 1000 / 60)
      last = now
      const pushed = cap!.push()
      const moving = h.controls.update() || pushed
      if (!moving) h.controls.stopMotion() // the loop parks here, and a rebuild's render must not resume the orbit
      if (h.shade) {
        h.shade = false
        studio.cast(h.renderer, standing(h), h.stands?.patch?.on !== "wall")
      }
      h.renderer.render(scene, view)
      const chosen = latest.current.piece
      if (chosen && h.part && h.loaded === h.generation) {
        h.outline ??= new PieceOutline()
        h.outline.draw(h.renderer, view, meshesOf(h.part, chosen.index), isDark() ? 0xedf1f6 : 0x121821)
      }
      if (cubeRef.current) orientCube(cubeRef.current, view)
      h.place()
      if (moving) h.render(true)
    }
    const onPage = new NamesOnPage(container)
    let again = 0
    const placeNames = () => {
      const { names, renderer } = h
      if (!names || !renderer || h.explode <= NAMED[0] || h.loaded !== h.generation) return onPage.draw([], 0)
      const now = performance.now()
      const look = () => {
        again = 0
        const moved = names.look(renderer, view, h.lastW, h.lastH, performance.now())
        if (moved instanceof Promise) void moved.then((yes) => yes && names === h.names && h.render(true))
      }
      if (names.due(now)) look()
      // The last look is at the view as it came to rest.
      else if (!again) again = window.setTimeout(() => names === h.names && h.explode && look(), 150)
      const { left, top, width, height } = h.free
      const room = { left: left + 12, top: top + 8, right: left + width - 12, bottom: top + height - BAR }
      const [cover] = h.covers
      onPage.draw(names.place(view, h.lastW, h.lastH, { ...room, card: cover && [cover[0] - 8, cover[1] - 8] }, now), Math.min(1, (h.explode - NAMED[0]) / NAMED[1]))
      if (names.moving(now)) h.render(true)
    }
    const { picture } = latest.current
    if (picture) picture.current = async (wish) => {
      if (!h.renderer || !h.part) throw new Error("There is nothing to take a picture of.")
      const scenery = h.part.children.filter((child) => child.name === "context")
      const taken = await takePicture({ renderer: h.renderer, scene, camera: view, part: h.part, studio, away: [h.plate, marks, ruler, picks, hover, trail, h.rims, ...scenery], called: h.names && h.explode > NAMED[0] ? latest.current.names ?? null : null }, wish)
      h.render()
      return taken
    }
    h.place = () => {
      const ground = container.getBoundingClientRect()
      h.covers = (latest.current.covers ?? []).flatMap(({ current }) => {
        const box = current?.getBoundingClientRect()
        return box?.width ? [[box.left - ground.left, box.top - ground.top, box.bottom - ground.top] satisfies Cover] : []
      })
      const mesh = h.part?.children.find((o) => (o as Mesh).isMesh && !notPrinted(o.name))
      let marked: [number, number] | null = null
      for (const [i, anchor] of (latest.current.anchors ?? []).entries()) {
        const el = anchorEls.current[i]
        if (!el) continue
        const from = anchor.asShown ? h.part : mesh
        const at = from ? from.localToWorld(new Vector3(...anchor.point)).project(view) : null
        // Behind the camera, or no part to stand on: nowhere to draw it. Pulled apart or swung,
        // the part it names is not where it was.
        if (!at || at.z > 1 || (!anchor.asShown && (h.explode || h.previewing)) || h.loaded !== h.generation) {
          el.style.visibility = "hidden"
          continue
        }
        const x = ((at.x + 1) / 2) * h.lastW
        // Near the right edge the content would run off the stage, so it opens leftward
        // from its point; the content reads data-flip to mirror itself.
        const right = h.free.left + h.free.width
        const flip = x > right - ANCHOR_ROOM
        el.toggleAttribute("data-flip", flip)
        el.style.visibility = "visible"
        const y = ((1 - at.y) / 2) * h.lastH
        if (anchor.asShown) marked = [x, y]
        if (anchor.keepVisible) {
          // A lost label can be outside the new bounds. Keep Move and Save reachable.
          const origin = x - (flip ? el.offsetWidth : 0)
          const left = Math.max(h.free.left + 10, Math.min(origin, right - el.offsetWidth - 10))
          const bottom = h.free.top + h.free.height
          const below = y + el.offsetHeight + 24 < bottom
          const dy = origin === left ? 0 : below ? 20 : -el.offsetHeight - 10
          const top = Math.max(h.free.top + 12, Math.min(y + dy, bottom - el.offsetHeight - 10))
          el.style.setProperty("--pin-x", `${origin - left}px`)
          el.style.setProperty("--pin-y", `${y - top}px`)
          el.style.transform = `translate(${left}px, ${top}px)`
        } else {
          el.style.transform = `translate(${x}px, ${y}px)${flip ? " translateX(-100%)" : ""}`
        }
      }
      for (const [i, size] of (latest.current.sizes ?? []).entries()) {
        const el = sizeEls.current[i]
        const drawn = lineEls.current[i]
        if (drawn) drawn.style.visibility = "hidden"
        if (!el) continue
        // Mid-change a tag stands on the edge it is moving, not the one it left.
        const spot = !mesh || !h.localBox || h.explode ? null
          : sizeSpot(mesh, h.changeBox ?? h.localBox, size.axis, view, h.lastW, h.lastH)
        // An edge zoomed out of sight takes its tag along; one near the side keeps its tag whole.
        if (!spot || spot.edge[0] < 0 || spot.edge[0] > h.lastW || spot.edge[1] < 0 || spot.edge[1] > h.lastH) {
          el.style.visibility = "hidden"
          continue
        }
        el.style.visibility = "visible"
        el.dataset.dx = String(spot.dir[0])
        el.dataset.dy = String(spot.dir[1])
        el.dataset.pxMm = String(spot.pxPerMm)
        // Far enough along `out` that the tag's nearest side clears the edge by SIZE_GAP.
        const [ox, oy] = spot.out
        const hw = el.offsetWidth / 2
        const hh = el.offsetHeight / 2
        if (size.line && drawn) {
          const [a, b, c, d] = spot.line
          const [back, across, forth] = drawn.querySelectorAll("line")
          for (const [el, p, q] of [[back, a, b], [across, b, c], [forth, c, d]] as const) {
            el.setAttribute("x1", String(p[0])), el.setAttribute("y1", String(p[1]))
            el.setAttribute("x2", String(q[0])), el.setAttribute("y2", String(q[1]))
          }
          drawn.querySelectorAll("circle").forEach((dot, n) => {
            dot.setAttribute("cx", String([b, c][n][0]))
            dot.setAttribute("cy", String([b, c][n][1]))
          })
          drawn.style.visibility = "visible"
          // In the middle of its line, and off the panels.
          const { left, top, width, height } = h.free
          const at = offPanels(h.covers, Math.max(left + 4, Math.min((b[0] + c[0]) / 2 - hw, left + width - 2 * hw - 4)), Math.max(top + 4, Math.min((b[1] + c[1]) / 2 - hh, top + height - 2 * hh - 4)), 2 * hw, 2 * hh)
          el.style.transform = `translate(${at[0]}px, ${at[1]}px)`
          continue
        }
        const reach = SIZE_GAP + Math.min(ox ? hw / Math.abs(ox) : Infinity, oy ? hh / Math.abs(oy) : Infinity)
        const x = spot.edge[0] + ox * reach - hw
        const y = spot.edge[1] + oy * reach - hh
        const { left, top, width, height } = h.free
        const at = offPanels(h.covers, Math.max(left + 4, Math.min(x, left + width - 2 * hw - 4)), Math.max(top + 4, Math.min(y, top + height - 2 * hh - 4)), 2 * hw, 2 * hh)
        el.style.transform = `translate(${at[0]}px, ${at[1]}px)`
      }
      placeRulers(latest.current.rulers ?? [], h.inside ? h.part : null, view, [h.lastW, h.lastH], h.free, typeof latest.current.inside === "object" ? latest.current.inside?.box ?? null : null, rulerLines.current, rulerWords.current)
      placeNames()
      placePiece(h, latest.current.piece?.index, pieceEl.current)
      placeHandle(h, handleEl.current)
      placeMotion(h, latest.current.playback, motionEls.current, handleEl.current, marked)
      // Where two names would cover each other, the first keeps its place.
      const taken: [number, number, number, number][] = []
      for (const [i, label] of labelsRef.current.entries()) {
        const el = labelEls.current[i]
        if (!el) continue
        const at = h.sketch?.visible ? h.sketch.localToWorld(label.point.clone()).project(view) : null
        const [w, ht] = [el.offsetWidth, el.offsetHeight]
        const x = at ? ((at.x + 1) / 2) * h.lastW - w / 2 : 0
        const y = at ? ((1 - at.y) / 2) * h.lastH - ht / 2 : 0
        const clear = !!at && at.z <= 1 && taken.every(([l, t, r, b]) => x > r || x + w < l || y > b || y + ht < t)
        el.style.visibility = clear ? "visible" : "hidden"
        if (!clear) continue
        el.style.transform = `translate(${x}px, ${y}px)`
        taken.push([x - 4, y - 4, x + w + 4, y + ht + 4])
      }
    }
    h.render = (turned) => {
      if (!turned) h.shade = true
      if (!h.renderer || h.raf) return
      h.raf = requestAnimationFrame(frame)
    }

    const resize = (w: number, ht: number) => {
      const width = Math.floor(w)
      const height = Math.floor(ht)
      if (!width || !height || (width === h.lastW && height === h.lastH)) return
      h.lastW = width
      h.lastH = height
      // The third argument is the whole point: `true` writes inline px onto the canvas,
      // and that write-back is what ratchets the observer (v1:926-937).
      h.renderer?.setSize(width, height, false)
      refit(true)
    }
    const refit = (instant: boolean) => {
      const box = latest.current.free?.current?.getBoundingClientRect()
      const own = container.getBoundingClientRect()
      const to = box?.width && box.height
        ? { left: box.left - own.left, top: box.top - own.top, width: box.width, height: box.height }
        : { left: 0, top: 0, width: h.lastW, height: h.lastH }
      // A card that takes a good part of the height would stand in front of the part, so the part moves over beside it.
      // It stays there until the card is clearly small again, and a row coming or going never moves it back and forth.
      const beside = (latest.current.covers ?? []).flatMap(({ current }) => {
        const card = current?.getBoundingClientRect()
        return card?.width && card.height > to.height * (h.beside ? 0.28 : 0.34) ? [card.left - own.left - 16 - to.left] : []
      })
      h.beside = beside.length > 0
      if (box) to.width = Math.max(to.width / 2, Math.min(to.width, ...beside))
      if (box) {
        container.style.setProperty("--free-left", `${to.left}px`)
        container.style.setProperty("--free-bottom", `${h.lastH - to.top - to.height}px`)
      }
      aimAt(h, to, !!latest.current.camera || h.touched || !!h.nudgeRaf || !!h.before, instant || !h.free.width)
    }
    const observer = new ResizeObserver((entries) => {
      const rect = entries[entries.length - 1].contentRect
      resize(rect.width, rect.height)
    })
    observer.observe(container)
    resize(container.clientWidth, container.clientHeight)
    // A panel opening or closing changes the free box and not the canvas.
    const free = latest.current.free?.current
    const freeWatch = free ? new ResizeObserver(() => {
      if (container.clientWidth === h.lastW && container.clientHeight === h.lastH) refit(false)
    }) : null
    if (free) freeWatch?.observe(free)
    h.watch = (card) => freeWatch?.observe(card)

    const reportCamera = h.report = () => {
      h.camTimer = null
      if (!h.controls) return
      latest.current.onCamera?.({
        position: h.camera.position.toArray() as Vec3,
        target: h.controls.target.toArray() as Vec3,
      })
    }
    // The person turned the view, so it is theirs from here on.
    const letGo = () => {
      if (!h.before) return
      h.before = null
      latest.current.onTurned?.()
    }
    const onChange = () => {
      h.render(true)
      // A look around the empty bed is not a view of the part.
      if (h.quiet || (!h.part && !h.sketch)) return
      h.touched = true
      setAtView(null)
      letGo()
      if (h.camTimer) clearTimeout(h.camTimer)
      // Pulled apart, it stands where the pieces and their names need it. Together again, it says where the person left it.
      if (!h.explode) h.camTimer = setTimeout(reportCamera, 250)
    }
    h.controls?.addEventListener("change", onChange)
    /** All of the part again, from the same side or the one it opened on. */
    function showWhole(sameSide: boolean) {
      if (!h.controls || !(h.part || h.sketch)) return
      const from = standsAt(h)
      const side = from.position.clone().sub(from.target)
      h.controls.stopMotion()
      h.quiet = true
      unease(h)
      if (sameSide && !placed(h)) frameCamera(h.camera, h.controls, h.box, side)
      else frameWhole(h)
      keepInView(h)
      h.quiet = false
      h.touched = true
      setAtView(null)
      letGo()
      glide(h, from, h.report)
    }
    // A hand on the part ends any move the page was making, where it had got to.
    const onStart = () => {
      h.hand = true
      if (!h.nudgeRaf) return
      cancelAnimationFrame(h.nudgeRaf)
      h.nudgeRaf = 0
      h.quiet = false
      letGo()
    }
    // One hand can let go while the other still holds the mouse or the cap.
    const onEnd = () => { h.hand = !!h.controls?.hasPointer() || !!cap?.holds() }
    h.controls?.addEventListener("start", onStart)
    h.controls?.addEventListener("end", onEnd)

    // A theme switch repaints the stage and redraws the bed in place; the part keeps its colour.
    const themeWatch = new MutationObserver(() => {
      scene.background = new Color(stageColors().stage)
      if (h.plate) syncPlate(h, h.plateSize)
      if (h.sketch) tintSketch(h.sketch)
      drawTrail(h, h.previewing || latest.current.trail ? latest.current.playback : undefined, latest.current.trail)
      studio.tint()
      h.render()
    })
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })

    return () => {
      themeWatch.disconnect()
      observer.disconnect()
      freeWatch?.disconnect()
      clearTimeout(again)
      onPage.remove()
      h.names?.dispose()
      h.names = null
      if (picture) picture.current = null
      if (h.freeRaf) cancelAnimationFrame(h.freeRaf)
      h.outline?.dispose()
      if (h.raf) cancelAnimationFrame(h.raf)
      if (h.nudgeRaf) cancelAnimationFrame(h.nudgeRaf)
      // Opening History can unmount the live view before the last orbit settles.
      if (h.camTimer) {
        clearTimeout(h.camTimer)
        reportCamera()
      }
      h.generation++
      h.targetGeneration++
      for (const group of [h.rims, h.ruler, h.picks, h.hover, h.trail]) disposeGroup(group)
      h.controls?.removeEventListener("change", onChange)
      h.controls?.removeEventListener("start", onStart)
      h.controls?.removeEventListener("end", onEnd)
      unbindTouch?.()
      cap?.leave()
      h.controls?.dispose()
      cut.dispose()
      studio.dispose()
      dropPurge(h)
      for (const child of marks.children) disposeGroup(child)
      finishFade(h) // a group still dissolving is still geometry to give back
      leaveInside(h)
      if (h.part) disposeGroup(h.part)
      if (h.sketch) disposeGroup(h.sketch)
      if (h.change) disposeGroup(h.change)
      if (h.ghost) {
        h.ghost.geometry.dispose()
        ;(h.ghost.material as Material).dispose()
      }
      if (h.plate) disposeGroup(h.plate)
      canvas?.removeEventListener("webglcontextrestored", onRestored)
      if (h.renderer) leaveRenderer(h.renderer)
      delete (container as HTMLDivElement & { __nurbViewer?: Holder }).__nurbViewer
      holderRef.current = null
    }
  }, [])

  useEffect(() => {
    const h = holderRef.current
    if (!h || !h.controls) return
    const generation = ++h.generation
    finishFade(h) // an in-flight fade is a picture of two builds ago
    const drop = () => {
      if (!h.part) return
      h.root.remove(h.part)
      if (h.ghost) h.part.remove(h.ghost)
      disposeGroup(h.part)
      h.part = null
      h.localBox = null
    }
    if (!glbUrl && !props.comparison) {
      forgetPicks(h)
      drop()
      drawChange(h, null)
      light(h, null)
      h.pieces = 0
      latest.current.onPieces?.([])
      syncPlate(h, latest.current.bed)
      frameEmpty(h)
      h.cut.detach()
      rebuildMarks(h, [], null, null)
      applySection(h, latest.current.section)
      return
    }
    const loader = new GLTFLoader()
    const model = props.comparison
      ? loader.parseAsync(Uint8Array.from(atob(props.comparison.glb), (c) => c.charCodeAt(0)).buffer, "")
      : loader.loadAsync(glbUrl!)
    model
      .then((gltf) => {
        // GLTFLoader has no abort, so a late arrival is dropped rather than shown.
        if (generation !== h.generation) {
          disposeGroup(gltf.scene)
          return
        }
        const part = buildPartGroup(gltf.scene, h.plane, palette)
        const was = h.stands
        h.stands = (latest.current.inUse && (gltf.asset?.extras?.stands as Stands)) || null
        if (h.stands) {
          standUp(part, h.stands)
          h.root.quaternion.copy(turnOf(h.stands))
        } else if (was) h.root.quaternion.setFromUnitVectors(new Vector3(...(latest.current.up ?? [0, 0, 1])).normalize(), new Vector3(0, 0, 1))
        h.root.updateMatrixWorld(true)
        h.loaded = generation
        h.loadedUrl = glbUrl ?? undefined
        if (!part.children.length) {
          // A GLB with no mesh would plate to NaN and blank the viewer for good.
          drop()
          disposeGroup(part)
          h.cut.detach()
          rebuildMarks(h, [], null, null)
          applySection(h, latest.current.section)
          return
        }
        forgetPicks(h)
        // The old part stays in the scene until the new one is in it too: dropping it first
        // is what made every rebuild blink.
        const previous = h.part
        if (previous && h.ghost) previous.remove(h.ghost)
        if (h.ghost) part.add(h.ghost)
        showScenery(part, sceneryShown(latest.current))
        if (latest.current.comparison) showComparison(part, latest.current.comparison.layer)
        h.hardware = latest.current.hardware ?? true
        if (latest.current.seeThrough) seeThrough(part, true)
        h.root.add(part, h.rims)
        h.part = part
        h.localBox = localBox(part)
        drawChange(h, null)
        light(h, null)
        const pieces = piecesOf(part)
        h.pieces = pieces.length
        hide(h, part, latest.current.hiddenPieces ?? [])
        nameIt(h, latest.current.names)
        settle(h, latest.current.camera)
        pullApart(h, latest.current.explode ?? 0, latest.current.up)
        h.posed = ""
        preview(h, latest.current.playback, { ...latest.current, section: null })
        drawTrail(h, latest.current.playback, latest.current.trail)
        latest.current.onPieces?.(pieces)
        setLanded((n) => n + 1)
        syncPlate(h, latest.current.bed)
        tryPurge(h, latest.current.purge, purged)
        appliedCamera.current = latest.current.camera ?? null
        drawChange(h, latest.current.change)
        h.cut.detach()
        applySection(h, latest.current.section)
        showRims(h, latest.current)
        rebuildMarks(h, latest.current.findings ?? [], latest.current.highlight, latest.current.sharpEdges)
        // The sketch this model is the answer to goes with whatever it was drawn on. One
        // that is still meant marks this model.
        const answered = h.sketch
        drawSketch(h, latest.current.sketch, null)
        const leaving = previous && answered ? new Group().add(previous, answered) : previous ?? answered
        if (leaving) {
          h.root.add(leaving)
          dissolve(h, leaving, part, !!latest.current.instantSwap)
        }
        // What hung in the old model says nothing about this one. The page asks again and opens it anew.
        const { inside: wanted } = latest.current
        if (wanted && wanted !== "soon") lookInside(h, wanted)
        else leaveInside(h)
        if (latest.current.follow) {
          beforeFollow(h, true)
          followTo(h, latest.current.follow, latest.current.onTurned)
        }
        h.render()
      })
      .catch((error: unknown) => {
        if (generation !== h.generation) return
        drawChange(h, latest.current.change)
        latest.current.comparison?.failed()
        const answered = h.sketch
        drawSketch(h, latest.current.sketch, null)
        dissolve(h, answered, h.sketch, true)
        h.render()
        console.warn(`ViewerIsland: could not load ${glbUrl}`, error)
      })
  }, [glbUrl, props.comparison?.glb])

  useEffect(() => {
    const h = holderRef.current
    if (!h || !props.comparison) return
    showComparison(h.part, props.comparison.layer)
    h.render()
  }, [props.comparison?.layer])

  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    const { sketch } = latest.current
    // A model on its way sees to the sketch as it lands, so the stage is never bare between them.
    if (glbUrl && h.loaded !== h.generation) return
    if (!sketch && !h.sketch) return
    finishFade(h)
    const previous = h.sketch
    drawSketch(h, sketch, latest.current.camera)
    if (!h.part) syncPlate(h, latest.current.bed)
    dissolve(h, previous, h.sketch, false)
    h.render()
  }, [props.sketch?.id])

  const changeKey = JSON.stringify(props.change ?? null)
  useEffect(() => {
    const h = holderRef.current
    // The model at the new size takes the preview away as it lands, so the old size never shows between them.
    if (!h || (glbUrl && h.loaded !== h.generation)) return
    if (!props.change && !h.change) return
    drawChange(h, props.change)
    h.render()
  }, [changeKey])

  const offsetKey = (targetOffset ?? [0, 0, 0]).join(",")
  useEffect(() => {
    const h = holderRef.current
    if (!h || !h.controls) return
    const generation = ++h.targetGeneration
    if (h.ghost) {
      h.ghost.parent?.remove(h.ghost)
      h.ghost.geometry.dispose()
      ;(h.ghost.material as Material).dispose()
      h.ghost = null
    }
    if (!targetUrl) {
      h.render()
      return
    }
    new GLTFLoader()
      .loadAsync(targetUrl)
      .then((gltf) => {
        if (generation !== h.targetGeneration) {
          disposeGroup(gltf.scene)
          return
        }
        const geometry = firstGeometry(gltf.scene)
        if (!geometry) return
        if (!geometry.attributes.normal) geometry.computeVertexNormals()
        // Amber against the part's orange, double-sided because a scan can be an open
        // surface, and never writing depth so the part reads through it (v1:843-848).
        const ghost = new Mesh(
          geometry,
          new MeshStandardMaterial({
            color: palette.ghost,
            metalness: 0,
            roughness: 0.9,
            transparent: true,
            opacity: 0.3,
            depthWrite: false,
            side: DoubleSide,
            clippingPlanes: [h.plane],
          })
        )
        ghost.name = "target"
        const offset = offsetKey.split(",").map(Number)
        ghost.position.set(offset[0], offset[1], offset[2])
        h.ghost = ghost
        h.part?.add(ghost)
        h.render()
      })
      .catch(() => {})
  }, [targetUrl, offsetKey])

  useLayoutEffect(() => {
    const h = holderRef.current
    if (!h) return
    showRims(h, latest.current)
  }, [glbUrl, props.holes, props.activeSize])

  useLayoutEffect(() => {
    scrub.current = downRef.current = null
    if (containerRef.current) containerRef.current.style.cursor = ""
  }, [glbUrl, !!props.playback])

  // First of all that changes with it, while the stage is still the person's.
  const following = props.follow?.id
  useLayoutEffect(() => {
    const h = holderRef.current
    if (h) beforeFollow(h, !!following)
  }, [following])

  const poser = useRef(props.posedBy)
  useLayoutEffect(() => {
    const h = holderRef.current
    if (!h) return
    const playback = h.loadedUrl === glbUrl ? props.playback : undefined
    const other = poser.current !== props.posedBy
    if (other && !poser.current) h.recut = h.cut.keep()
    if (other && !props.posedBy) {
      h.recut?.()
      h.recut = null
    }
    poser.current = props.posedBy
    // A cut moves along with a pose only when one hand made both.
    preview(h, playback, other ? { ...latest.current, section: null } : latest.current)
    drawTrail(h, playback, props.trail)
  }, [props.playback?.track, props.playback?.frame, props.trail, props.posedBy, glbUrl])

  useLayoutEffect(() => {
    const h = holderRef.current
    if (h) drawRuler(h, props.measurement)
  }, [props.measurement])

  useLayoutEffect(() => {
    const h = holderRef.current
    if (h) drawPicks(h, props.selected)
  }, [props.selected])

  useEffect(() => {
    const h = holderRef.current
    if (h && !props.measuring) drawHover(h, null)
  }, [props.measuring])

  useEffect(() => {
    const h = holderRef.current
    if (!h || h.loaded !== h.generation) return // the load's own pass draws them on the new part
    rebuildMarks(h, findings ?? [], highlight, sharpEdges)
  }, [findings, highlight, sharpEdges])

  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    showScenery(h.part, scenery)
    h.render()
  }, [scenery])

  // Handles that were off are placed by the next frame, and nothing else asks for one.
  useEffect(() => holderRef.current?.render(true), [props.motionHandles])

  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    h.hardware = props.hardware ?? true
    showHardware(h)
    h.render()
  }, [props.hardware])

  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    h.floorGrid = props.floorGrid ?? true
    h.openFloor = !!props.openFloor
    h.keptClear = props.keptClear
    h.tower = props.tower
    if (!h.floorGrid) dropPurge(h)
    syncPlate(h, bed)
    frameEmpty(h)
    h.render()
  }, [bed?.[0], bed?.[1], !bed, props.floorGrid, props.openFloor, JSON.stringify(props.keptClear), JSON.stringify(props.tower)])

  const through = !!props.seeThrough
  useEffect(() => {
    const h = holderRef.current
    if (!h?.part) return
    finishFade(h) // it holds what the materials were, and would put that back
    seeThrough(h.part, through)
    h.render()
  }, [through])

  // After the model, so a new one opens as it lands.
  const inside = typeof props.inside === "string" ? props.inside : props.inside?.id
  useEffect(() => {
    const h = holderRef.current
    if (!h || (glbUrl && h.loaded !== h.generation)) return
    const { inside: look } = latest.current
    if (look && look !== "soon") return lookInside(h, look)
    if (!h.controls || (!h.inside && !h.outside)) return
    leaveInside(h)
    if (h.part) {
      seeThrough(h.part, !!latest.current.seeThrough)
      hide(h, h.part, latest.current.hiddenPieces ?? [])
      showScenery(h.part, sceneryShown(latest.current))
    }
    if (h.outside && !look) {
      const from = standsAt(h)
      h.quiet = true
      h.camera.position.copy(h.outside.position)
      h.controls.target.copy(h.outside.target)
      h.controls.update()
      h.quiet = false
      h.outside = null
      glide(h, from)
    }
    h.render()
  }, [inside])

  const nudgedFrom = useRef(settleKey)
  useEffect(() => {
    const h = holderRef.current
    const previous = nudgedFrom.current
    nudgedFrom.current = settleKey
    // The value the component mounted with is the starting pose, not a request to move.
    if (!h || settleKey === undefined || settleKey === previous || h.before) return
    nudgeAzimuth(h)
  }, [settleKey])

  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    tryPurge(h, purge, purged) // a bed that is not there yet still gets its one run later
  }, [purge, bed?.[0], bed?.[1]])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    const onGridfinity = () => {
      setAsked(true)
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => setAsked(false), GRIDFINITY_MS)
    }
    window.addEventListener("nurb:gridfinity", onGridfinity)
    return () => {
      window.removeEventListener("nurb:gridfinity", onGridfinity)
      if (timer) clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    h.pitch = gridfinity ? GRIDFINITY_PITCH : MM
    syncPlate(h, latest.current.bed)
    h.render()
  }, [gridfinity])

  const upKey = (up ?? [0, 0, 1]).join(",")
  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    // Everything else in the scene is Z-up, so the part's own up is rotated into it.
    const from = new Vector3(...(upKey.split(",").map(Number) as Vec3)).normalize()
    h.root.quaternion.setFromUnitVectors(from, new Vector3(0, 0, 1))
    h.root.updateMatrixWorld(true)
    if (h.part) {
      settle(h, latest.current.camera)
      pullApart(h, h.explode, latest.current.up)
      syncPlate(h, latest.current.bed)
      applySection(h, latest.current.section)
      showRims(h, latest.current)
      rebuildMarks(h, latest.current.findings ?? [], latest.current.highlight, latest.current.sharpEdges)
    }
    h.render()
  }, [upKey])

  // Before the cut, which is measured on the pieces where they stand.
  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    if (h.measured.length && h.explode !== (explode ?? 0)) latest.current.onMeasure?.(null)
    pullApart(h, explode ?? 0, latest.current.up)
    // Pieces that were apart could not take a pose until now.
    if (!explode && h.touched) h.report()
    if (!explode && h.loadedUrl === glbUrl) preview(h, latest.current.playback, { ...latest.current, section: null })
    for (const mark of h.picks.children) mark.matrixWorldNeedsUpdate = true
  }, [explode])

  useEffect(() => {
    const h = holderRef.current
    if (!h) return
    applySection(h, section)
  }, [section])

  const screen = props.screen ? JSON.stringify(props.screen) : null
  useEffect(() => {
    const h = holderRef.current
    const out = screen && h?.part ? lightScreen(h.part, JSON.parse(screen) as Screen) : null
    if (!h || !out) return
    h.render(true)
    return () => {
      out()
      if (holderRef.current === h) h.render(true)
    }
  }, [screen, landed])

  const flow = props.flow ?? null
  useEffect(() => {
    const h = holderRef.current
    const paint = flow && h?.part ? flowing(h.part, flow) : null
    if (!h || !paint || !flow) return
    let raf = 0
    const start = performance.now()
    // Without motion it is blue while it runs, and that is all.
    const still = reducedMotion()
    const step = () => {
      paint(still ? 1.01 : Math.min((performance.now() - start) / (flow.seconds * 1000), 1) * 1.01)
      h.render()
      if (!still && performance.now() - start < flow.seconds * 1000) raf = requestAnimationFrame(step)
    }
    step()
    const over = setTimeout(() => {
      paint(0)
      h.render()
    }, flow.seconds * 1000 + 600)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(over)
      paint(0)
      if (holderRef.current === h) h.render()
    }
  }, [flow?.key])

  const hiddenKey = (props.hiddenPieces ?? []).join(",")
  useEffect(() => {
    const h = holderRef.current
    if (!h?.part) return
    hide(h, h.part, latest.current.hiddenPieces ?? [])
    nameIt(h, latest.current.names)
    applySection(h, latest.current.section)
  }, [hiddenKey])

  const named = !!props.names
  const wasNamed = useRef(named)
  useEffect(() => {
    const h = holderRef.current
    if (!h || wasNamed.current === named) return
    wasNamed.current = named
    nameIt(h, latest.current.names)
    keepInView(h)
  }, [named])

  // After the pieces and the cut, which move the camera themselves when pieces come apart.
  useEffect(() => {
    const h = holderRef.current
    if (h) followTo(h, latest.current.follow, latest.current.onTurned)
  }, [following])

  // Before the browser paints, so what stands beside the piece is never seen anywhere else.
  useLayoutEffect(() => {
    const h = holderRef.current
    if (!h) return
    placePiece(h, props.piece?.index, pieceEl.current)
    h.render()
  }, [props.piece])

  // A click that marks a spot is not one that opens a piece, so nothing stays lit for it.
  const picking = !!props.onPick || !!props.measuring
  useEffect(() => {
    const h = holderRef.current
    if (h && picking) light(h, null)
  }, [picking])

  useEffect(() => {
    const h = holderRef.current
    if (!h || !(h.part || h.sketch) || !camera) return
    if (sameCamera(camera, appliedCamera.current)) return
    appliedCamera.current = camera
    if (h.before) return // their own view, told as something else took the camera
    if (h.nudgeRaf) cancelAnimationFrame(h.nudgeRaf)
    h.nudgeRaf = 0
    h.quiet = true
    const taken = applyCamera(h, camera, h.box)
    h.quiet = false
    if (taken) h.render()
  }, [camera])

  function snap(view: CameraView) {
    const h = holderRef.current
    if (!h?.controls || !(h.part || h.sketch)) return
    if (h.nudgeRaf) cancelAnimationFrame(h.nudgeRaf)
    h.nudgeRaf = 0
    h.quiet = false
    h.controls.stopMotion()
    unease(h)
    if (view === "home") {
      frameHome(h)
    } else {
      const distance = h.camera.position.distanceTo(h.controls.target)
      h.box.getCenter(h.controls.target)
      h.camera.position.fromArray(view)
      // Looking straight down or up, the orbit needs a heading to keep +X pointing right.
      if (view[0] === 0 && view[1] === 0) h.camera.position.y = -1e-6
      h.camera.position.setLength(distance).add(h.controls.target)
      h.controls.update()
    }
    keepInView(h)
  }

  /** Move to a saved view, from wherever the camera stands. */
  function look(view: NamedView) {
    const h = holderRef.current
    if (!h?.controls || !h.part) return
    const from = { position: h.camera.position.clone(), target: h.controls.target.clone() }
    h.controls.stopMotion()
    unease(h)
    const { position, target } = cameraOf(view, h.part, h.camera)
    h.quiet = true
    h.camera.position.copy(position)
    h.controls.target.copy(target)
    h.controls.update()
    h.quiet = false
    h.touched = true
    if (h.before) {
      h.before = null
      latest.current.onTurned?.()
    }
    glide(h, from, () => {
      setAtView(view.name)
      h.report()
    })
    h.render(true)
  }

  /** A hand on a piece that moves takes over from what is shown, and the camera stays under it. */
  function takeHold() {
    const h = holderRef.current
    if (!h?.before) return
    if (h.nudgeRaf) cancelAnimationFrame(h.nudgeRaf)
    h.nudgeRaf = 0
    h.quiet = false
    h.before = null
    latest.current.onTurned?.()
  }

  /** The ray under the pointer, or null when the stage has no size to aim in. */
  const rayAt = (e: { clientX: number; clientY: number }, h: Holder): Raycaster | null => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect?.width || !rect.height) return null
    const ray = new Raycaster()
    ray.setFromCamera(
      new Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1),
      h.camera
    )
    return ray
  }

  /** The face, edge or hole under the pointer. An edge counts from 7 px away, twice that under a finger. */
  function under(h: Holder, ray: Raycaster, edges: boolean, touch = false, beside = edges): Found | null {
    const meshes = (h.part?.children ?? []).filter((o) => (o as Mesh).isMesh && o.visible)
    const seen = (i: { point: Vector3 }) => !h.cut.on || h.plane.distanceToPoint(i.point) >= 0
    const onPart = ray.intersectObjects(meshes.filter((o) => !notPrinted(o.name)), false).find(seen)
    // What is measured is what is seen, so a battery in front of its cradle is the battery.
    const shown = beside ? ray.intersectObjects(meshes.filter((o) => o.name === "context"), false).find(seen) : undefined
    const hit = shown && (!onPart || shown.distance < onPart.distance) ? shown : onPart
    const pixel = (far: number) => (2 * Math.tan(MathUtils.degToRad(h.camera.fov / 2)) * far) / (h.free.height || h.lastH || 1)
    // The middle of a hole is open, so a click there meets what is behind it or nothing. A wide one has a floor worth clicking.
    if (h.part && !h.cut.on) {
      const inside = holeAlong(ray.ray.clone().applyMatrix4(h.part.matrixWorld.clone().invert()), meshes.filter((o) => !notPrinted(o.name)) as Mesh[])
      const open = inside && (!hit || (hit.distance > inside.far && inside.found.feature.across! < pixel(inside.far) * 40))
      if (open) return inside.found
    }
    if (!hit?.face || hit.faceIndex == null) return null
    const perPx = pixel(h.camera.position.distanceTo(hit.point))
    return featureAt(hit.object as Mesh, hit.faceIndex, hit.object.worldToLocal(hit.point.clone()), hit.face.normal, edges ? perPx * (touch ? 14 : 7) : 0, hit === onPart ? "part" : "object")
  }

  /** What a click means to the chat, lit along with the ones like it once it is the picked one. */
  function pickUnder(h: Holder, ray: Raycaster, edge?: Found): Selected | null {
    const hit = edge ?? under(h, ray, false, false, true)
    if (!hit) return null
    // A scan or a sculpted surface has no features, and the object beside the part is not measured here: only the spot counts.
    const spot = hit.feature.on === "object" || ["spot", "curved"].includes(hit.feature.kind)
    const found = spot ? asSpot(hit) : hit
    const all = spot ? [found] : alike(found, (h.part!.children as Mesh[]).filter((o) => o.isMesh && !notPrinted(o.name)))
    const id = `${found.mesh.uuid}:${found.shape.slice(0, 9).join()}`
    h.chosen = { id, found: all }
    return { ...found.feature, id, count: all.length }
  }

  /** What can be done by hand under the pointer. */
  function handUnder(h: Holder, ray: Raycaster, touch: boolean) {
    // A click in the middle of a hole means the hole, and not the wall seen through it.
    if (under(h, ray, false)?.feature.kind === "hole") return null
    const meshes = ((h.part?.children ?? []) as Mesh[]).filter((o) => o.isMesh && o.visible && !notPrinted(o.name))
    // What the part is shown with is in the way of it, and is not the part.
    const context = ((h.part?.children ?? []) as Mesh[]).filter((o) => o.isMesh && o.visible && o.name === "context")
    const hit = ray.intersectObjects([...meshes, ...context], false).find((i) => !h.cut.on || h.plane.distanceToPoint(i.point) >= 0)
    if (!hit?.face || hit.faceIndex == null || hit.object.name === "context") return null
    const perPx = (2 * Math.tan(MathUtils.degToRad(h.camera.fov / 2)) * h.camera.position.distanceTo(hit.point)) / (h.free.height || h.lastH || 1)
    return handSpot(meshes, hit.object as Mesh, hit.faceIndex, hit.object.worldToLocal(hit.point.clone()), hit.face.normal, perPx * (touch ? 14 : 7))
  }

  /** The side of a piece under the pointer that it could stand on: null for any other spot on the part, undefined off it. */
  function sideUnder(h: Holder, ray: Raycaster): Found | null | undefined {
    const meshes = (h.part?.children ?? []).filter((o) => (o as Mesh).isMesh && o.visible && !notPrinted(o.name)) as Mesh[]
    const hit = ray.intersectObjects(meshes, false)[0]
    if (!hit?.face) return undefined
    const piece = hit.object.userData.piece?.index
    return sideAt(meshes.filter((m) => m.userData.piece?.index === piece), {
      mesh: hit.object as Mesh, point: hit.object.worldToLocal(hit.point.clone()), normal: hit.face.normal,
    })
  }

  function movingHit(h: Holder, ray: Raycaster | null) {
    const play = latest.current.playback
    if (!play || !ray || !h.part || h.loadedUrl !== glbUrl || h.loaded !== h.generation) return
    const hit = ray.intersectObjects(h.part.children.filter((c) => c.visible && (c as Mesh).isMesh), false)
      .find((i) => !h.cut.on || h.plane.distanceToPoint(i.point) >= 0)
    const piece = hit?.object.userData.piece
    if (!hit || !piece) return
    const index = play.tracks.findIndex((t) => t.pieces.includes(piece.index))
    if (index >= 0) return { index, piece, point: hit.point }
  }

  /** Light a part's pieces and name it beside the pointer, or put both away. */
  const light = (h: Holder, part: string | null, at?: { clientX: number; clientY: number }, note = "") => {
    const tag = tagRef.current
    const rect = containerRef.current?.getBoundingClientRect()
    if (tag && rect && part && at) {
      tag.textContent = partWords(part) + note
      // Near the right or bottom edge it stops short of it, so the name is never cut off.
      const x = Math.min(at.clientX - rect.left + 14, rect.width - tag.offsetWidth - 8)
      const y = Math.min(at.clientY - rect.top + 14, rect.height - tag.offsetHeight - 8)
      tag.style.transform = `translate(${x}px, ${y}px)`
      tag.style.visibility = "visible"
    } else if (tag) tag.style.visibility = "hidden"
    if (containerRef.current) containerRef.current.style.cursor = part ? "pointer" : ""
    if (part === h.lit || !h.part) return
    h.lit = part
    lightPiece(h.part, part)
    h.render(true) // a brighter piece leaves the same shadow
  }

  return (
    <div
      ref={containerRef}
      className={clsx("chrome relative block h-full w-full", (props.onPick || props.measuring || props.onSide) && "cursor-crosshair", className)}
      onPointerDown={(e) => {
        const h = holderRef.current
        const play = latest.current.playback
        scrub.current = null
        downRef.current = e.isPrimary === false || h?.controls?.enabled === false ? null : [e.clientX, e.clientY]
        if (!downRef.current || !play || !h?.part || e.target !== h.renderer?.domElement ||
            e.button !== 0 || e.shiftKey || e.ctrlKey || e.metaKey) return
        const hit = movingHit(h, rayAt(e, h))
        if (!hit) return
        h.controls?.stopMotion()
        const track = play.tracks[hit.index]
        const { width, height } = e.currentTarget.getBoundingClientRect()
        scrub.current = {
          id: e.pointerId, origin: new Vector2(e.clientX, e.clientY), index: hit.index, active: false,
          start: track === play.track ? play.frame : track.positions.indexOf(track.at),
          path: dragVector(track, hit.piece.index, hit.point, h.part, h.camera, width, height),
        }
      }}
      onLostPointerCapture={() => { scrub.current = null }}
      onPointerCancel={() => {
        scrub.current = downRef.current = null
      }}
      onPointerMove={(e) => {
        const h = holderRef.current
        const drag = scrub.current
        const { onPiece: open, onPick: pick, playback } = latest.current
        if (drag && playback && drag.id === e.pointerId) {
          const delta = new Vector2(e.clientX, e.clientY).sub(drag.origin)
          // OrbitControls captures the down on the canvas and reads moves
          // on document. Let it take crosswise drags, then lock the choice.
          if (!drag.active) {
            if (delta.length() <= 5) return e.stopPropagation()
            downRef.current = null
            if (h) light(h, null)
            if (Math.abs(delta.cross(drag.path)) > Math.abs(delta.dot(drag.path))) {
              scrub.current = null
              return
            }
            drag.active = true
            e.currentTarget.style.cursor = "grabbing"
          }
          e.stopPropagation()
          const track = playback.tracks[drag.index]
          const last = track.positions.length - 1
          const step = Math.round(delta.dot(drag.path) / drag.path.lengthSq() * last)
          takeHold()
          playback.seek(track, Math.max(0, Math.min(last, drag.start + step)), true)
          return
        }
        if (latest.current.onSide) {
          if (!h?.part || e.buttons || e.target !== h.renderer?.domElement) return
          const ray = rayAt(e, h)
          return drawHover(h, (ray && sideUnder(h, ray)) || null)
        }
        if (latest.current.measuring) {
          if (!h?.part || e.buttons || e.target !== h.renderer?.domElement) return
          const ray = rayAt(e, h)
          return drawHover(h, ray && under(h, ray, true))
        }
        // Not while orbiting, and not while a click means a spot rather than a piece.
        if (!h?.part || !h.pieces || (!open && !playback) || pick || e.buttons) return
        const ray = rayAt(e, h)
        const hit = movingHit(h, ray)
        if (hit) {
          light(h, hit.piece.part || null, e, " · Drag to move")
          e.currentTarget.style.cursor = "grab"
        } else {
          light(h, (ray && open && pieceUnder(h.part, ray, h.plane, h.cut.on)?.part) || null, e)
        }
      }}
      onPointerLeave={() => {
        const h = holderRef.current
        if (!h) return
        light(h, null)
        drawHover(h, null)
      }}
      onPointerUp={(e) => {
        if (scrub.current) e.currentTarget.style.cursor = ""
        scrub.current = null
        const down = downRef.current
        downRef.current = null
        const h = holderRef.current
        const { onHighlight: report, onPick: pick, onPiece: open, measuring, onMeasure, onSelect: select, onSide, onHand } = latest.current
        // 5 px tells a click from the end of an orbit (v1's pick gate).
        if (!down || !h || (!report && !pick && !open && !measuring && !select && !onSide) || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return
        const ray = rayAt(e, h)
        if (!ray) return
        if (onSide) {
          if (e.button !== 0 || h.loaded !== h.generation) return
          const side = sideUnder(h, ray)
          if (side === undefined) return
          drawHover(h, null)
          return onSide(side && { normal: side.feature.normal, piece: side.feature.piece })
        }
        if (measuring) {
          if (e.button !== 0 || h.loaded !== h.generation) return
          const found = under(h, ray, true, e.pointerType === "touch")
          if (!found) return
          h.measured = h.measured.length === 1 ? [h.measured[0], found] : [found]
          drawHover(h, null)
          onMeasure?.(measure(h.measured[0], h.measured[1], h.explode > 0 || h.previewing))
          return
        }
        if (pick) {
          if (e.button !== 0) return
          if (h.loaded !== h.generation) return
          // The part first, then the object shown beside it: a click that misses the part
          // can still mean the drill it holds. Their vertices are the GLB's, so the local
          // hit point is in the part's coordinates in mm.
          const meshes = (h.part?.children ?? []).filter((o) => (o as Mesh).isMesh && o.visible)
          const visible = (i: { point: Vector3 }) => !h.cut.on || h.plane.distanceToPoint(i.point) >= 0
          const onPart = ray.intersectObjects(meshes.filter((o) => !notPrinted(o.name)), false).find(visible)
          const spot = onPart ?? ray.intersectObjects(meshes.filter((o) => o.name === "context"), false).find(visible)
          if (spot?.face) {
            const at = spot.object.worldToLocal(spot.point.clone())
            const n = spot.face.normal
            pick({ point: [at.x, at.y, at.z], normal: [n.x, n.y, n.z], on: onPart ? "part" : "object" })
          }
          return
        }
        // A check's glow is over the piece it is on, so it answers first. Hidden while the
        // pieces are apart, and a hidden glow still meets a ray.
        const hit = h.marks.visible
          ? ray.intersectObjects(h.glows, false).find((i) => !h.cut.on || h.plane.distanceToPoint(i.point) >= 0)
          : undefined
        const add = e.shiftKey
        if (hit && !add) {
          report?.(hit.object.userData.finding as number)
          return
        }
        const piece = open && h.part ? pieceUnder(h.part, ray, h.plane, h.cut.on) : null
        const hand = onHand && e.button === 0 && h.loaded === h.generation ? handUnder(h, ray, e.pointerType === "touch") : null
        onHand?.((!add && hand?.spot) || null, piece)
        const edge = hand?.spot.kind === "round" ? hand.found : undefined
        if (piece && open && !add) {
          light(h, null)
          open(piece, h.loaded === h.generation ? pickUnder(h, ray, edge) : null)
          return
        }
        open?.(null)
        if (select && e.button === 0 && h.loaded === h.generation) {
          const picked = pickUnder(h, ray, edge)
          if (picked || !add) select(picked, add)
        }
        report?.(null)
      }}
    >
      {anchors.map((anchor, i) => (
        <div
          key={anchor.key}
          ref={(el) => {
            anchorEls.current[i] = el
          }}
          className="group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto"
          style={{ visibility: "hidden" }}
          // The stage reads a pointer-up as a pick; a click on a tag is not one.
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
        >
          {anchor.node}
        </div>
      ))}
      {sizes.some((size) => size.line) ? (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full text-ink" stroke="currentColor" strokeWidth={1.5}>
          {sizes.map((size, i) => (
            <g key={size.key} ref={(el) => { lineEls.current[i] = el }} style={{ visibility: "hidden" }}>
              <line opacity={0.45} strokeWidth={1.25} />
              <line />
              <line opacity={0.45} strokeWidth={1.25} />
              <circle r={2.5} fill="currentColor" stroke="none" />
              <circle r={2.5} fill="currentColor" stroke="none" />
            </g>
          ))}
        </svg>
      ) : null}
      {sizes.map((size, i) => (
        <div
          key={size.key}
          ref={(el) => {
            sizeEls.current[i] = el
          }}
          className="pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto"
          style={{ visibility: "hidden" }}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          // The tags sit on the silhouette, right where people zoom, so the wheel goes on to the camera.
          onWheel={(e) => containerRef.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", e.nativeEvent))}
        >
          {size.node}
        </div>
      ))}
      {props.rulers?.length ? (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full text-ink" stroke="currentColor" strokeWidth={1.5}>
          {props.rulers.map((ruler, i) => (
            <g key={ruler.key} ref={(el) => { rulerLines.current[i] = el }} style={{ visibility: "hidden" }}>
              <line />
              <circle r={2.5} fill="currentColor" stroke="none" />
              <circle r={2.5} fill="currentColor" stroke="none" />
            </g>
          ))}
        </svg>
      ) : null}
      {props.rulers?.map((ruler, i) => (
        <div key={ruler.key} ref={(el) => { rulerWords.current[i] = el }} className="pointer-events-none absolute top-0 left-0 z-10" style={{ visibility: "hidden" }}>
          {ruler.node}
        </div>
      ))}
      {props.piece ? (
        <div
          ref={pieceEl}
          className="pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
        >
          {props.piece.node}
        </div>
      ) : null}
      {labels.map(({ text }, i) => (
        <div
          key={text}
          ref={(el) => {
            labelEls.current[i] = el
          }}
          className="pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink"
          style={{ visibility: "hidden" }}
        >
          {text}
        </div>
      ))}
      {props.motionHandles === false ? null : props.playback?.tracks.map((track, i) => track.run ? null : (
        <MotionHandle
          key={i}
          ref={(els) => {
            motionEls.current[i] = els
          }}
          track={track}
          frame={track === props.playback!.track ? props.playback!.frame : track.positions.indexOf(track.at)}
          path={() => (holderRef.current ? pathOnScreen(holderRef.current, track) : [])}
          onSeek={(frame) => {
            takeHold()
            latest.current.playback?.seek(track, frame, true)
          }}
        />
      ))}
      {section && props.onSection ? (
        <CutHandle
          ref={handleEl}
          section={section}
          onSection={props.onSection}
          spot={() => {
            const h = holderRef.current
            return h ? h.cut.handle(h.camera, h.lastW, h.lastH) : null
          }}
        />
      ) : null}
      <div
        ref={tagRef}
        className="text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink"
        style={{ visibility: "hidden" }}
      />
      <div
        className={clsx("pointer-events-none absolute z-20 flex flex-col items-center gap-1", props.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2")}
      >
        {gridfinity && props.floorGrid !== false && (
          <div className="text-caption text-faint">
            Grid 42 mm
          </div>
        )}
        {props.viewCube && (
          <div className="hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block">
            Two-finger pan<br />Pinch to zoom
          </div>
        )}
        {props.viewCube && (
          <ViewCube
            cube={cubeRef}
            snap={snap}
            views={props.views}
            at={atView}
            onView={look}
            onSave={props.onSaveView && glbUrl ? async (name) => {
              const h = holderRef.current
              if (!h?.controls || !h.part) return
              await props.onSaveView?.(viewOf(name, h.part, h.camera, h.controls.target))
              setAtView(name)
            } : undefined}
            onRemove={props.onRemoveView && (async (name) => {
              await props.onRemoveView?.(name)
              setAtView(null)
            })}
          />
        )}
      </div>
    </div>
  )
}

export default ViewerIsland
