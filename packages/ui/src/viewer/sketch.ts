import {
  Box3,
  BoxGeometry,
  CylinderGeometry,
  EdgesGeometry,
  Euler,
  Group,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three"
import type { BufferGeometry, Object3D } from "three"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"
import { LineSegments2 } from "three/addons/lines/LineSegments2.js"
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js"
import { isDark } from "../theme"

type Triple = [number, number, number]

/** One simple solid of a sketch, the way the engine checked it (nurb/sketch.py). */
export interface SketchShape {
  kind: "box" | "plate" | "cylinder" | "ball" | "tube"
  label: string
  /** Its own box. A round shape is along z here, and `axis` lays it down. */
  size: Triple
  /** Its center, in the part's own mm. */
  at: Triple
  axis: "x" | "y" | "z"
  /** Degrees about x, y and z, like build123d's Rot. */
  rotate: Triple
  /** Across a tube's hole. */
  inner: number | null
  repeat: { count: number; step: Triple }[]
}

export type SketchMotion =
  | { kind: "hinge"; moves: string[]; at: Triple; axis: "x" | "y" | "z"; angle: number }
  | { kind: "slide"; moves: string[]; travel: Triple }

/** A rough shape of a part nobody has built yet, or an outline of what is about to change on one. */
export interface Sketch {
  id: string
  shapes: SketchShape[]
  motion: SketchMotion | null
}

// Blue is what is planned and the accent is what is made. The engine draws a phone's
// picture in the same colors.
const FILL = 0x4da3ff
const line = () => (isDark() ? 0x6db3ff : 0x2b74c9)
// Over a part, in either theme: the dark blue would sink into the red.
const OVER = 0x8cc8ff
// WebGL draws its own lines one device pixel wide, which is a hair on a good screen.
const WIDTH = 1.5
const RAD = Math.PI / 180
const UNIT = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] } as const

function geometryOf({ kind, size: [x, y, z], inner }: SketchShape): BufferGeometry {
  if (kind === "ball") return new SphereGeometry(x / 2, 24, 16)
  if (kind === "cylinder") return new CylinderGeometry(x / 2, x / 2, z, 40).rotateX(Math.PI / 2)
  if (kind === "tube") {
    const [hole, rim, end] = [(inner ?? 0) / 2, x / 2, z / 2]
    const section = [[hole, -end], [rim, -end], [rim, end], [hole, end], [hole, -end]].map(([r, h]) => new Vector2(r, h))
    return new LatheGeometry(section, 40).rotateX(Math.PI / 2)
  }
  return new BoxGeometry(x, y, z)
}

/** Every place a repeated shape stands, from the first. */
export function repeats(shape: SketchShape): Vector3[] {
  let places = [new Vector3()]
  for (const { count, step } of shape.repeat) {
    places = places.flatMap((from) => Array.from({ length: count }, (_, n) => from.clone().addScaledVector(new Vector3(...step), n)))
  }
  return places
}

/** The sketch as see-through solids with outlines, seen through each other and through the part when it is `over` one. */
export function sketchGroup(sketch: Sketch, over = false, filled = over ? 0.25 : 0.12): Group {
  const group = new Group()
  const rest = new Group()
  const see = { transparent: true, depthTest: false, depthWrite: false, toneMapped: false }
  const fill = new MeshBasicMaterial({ color: FILL, opacity: filled, ...see })
  const outline = new LineMaterial({ color: over ? OVER : line(), linewidth: WIDTH, ...see })
  const later = new LineMaterial({ color: over ? OVER : line(), linewidth: WIDTH, ...see, opacity: 0.4 })
  const { motion } = sketch
  // What moves, once more where it ends up, in lines alone.
  const moved = new Group()
  if (motion?.kind === "hinge") {
    const turn = new Quaternion().setFromAxisAngle(new Vector3(...UNIT[motion.axis]), motion.angle * RAD)
    const pin = new Vector3(...motion.at)
    moved.quaternion.copy(turn)
    moved.position.copy(pin).sub(pin.clone().applyQuaternion(turn))
  } else if (motion) moved.position.set(...motion.travel)

  for (const shape of sketch.shapes) {
    const lay = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[shape.axis]
    const place = new Matrix4()
      .makeRotationFromEuler(new Euler(shape.rotate[0] * RAD, shape.rotate[1] * RAD, shape.rotate[2] * RAD, "XYZ"))
      .multiply(new Matrix4().makeRotationFromEuler(new Euler(lay[0] * RAD, lay[1] * RAD, lay[2] * RAD)))
      .setPosition(...shape.at)
    const geometry = geometryOf(shape).applyMatrix4(place)
    const edges = new LineSegmentsGeometry().fromEdgesGeometry(new EdgesGeometry(geometry, 25))
    for (const at of repeats(shape)) {
      const solid = new Mesh(geometry, fill)
      const lines = new LineSegments2(edges, outline)
      solid.position.copy(at)
      lines.position.copy(at)
      solid.renderOrder = 3
      lines.renderOrder = 4
      rest.add(solid, lines)
      if (motion?.moves.includes(shape.label)) {
        const end = new LineSegments2(edges, later)
        end.position.copy(at)
        end.renderOrder = 4
        moved.add(end)
      }
    }
  }
  group.add(rest, moved)
  return group
}

/** The room the shapes take where they rest, which is what stands on the bed. */
export function sketchBox(group: Group): Box3 {
  group.updateWorldMatrix(true, true)
  return new Box3().setFromObject(group.children[0])
}

/** The outlines in the theme's own blue. */
export function tintSketch(group: Object3D): void {
  group.traverse((o) => {
    if (o instanceof LineSegments2 && o.material.color.getHex() !== OVER) o.material.color.setHex(line())
  })
}

/** Each name once, at the middle of everything that carries it. A row or a grid says how
 * many it has, and goes first, because names that would overlap give way to the ones before. */
export function sketchLabels(sketch: Sketch | null | undefined): { text: string; point: Vector3 }[] {
  const named = new Map<string, SketchShape[]>()
  for (const shape of sketch?.shapes ?? []) if (shape.label) named.set(shape.label, [...(named.get(shape.label) ?? []), shape])
  return [...named]
    .map(([label, shapes]) => {
      const at = shapes.flatMap((shape) => repeats(shape).map((place) => place.add(new Vector3(...shape.at))))
      // Five walls that make one lid are not five lids.
      const count = shapes.length === 1 ? at.length : 1
      return { text: count > 1 ? `${label} × ${count}` : label, count, point: at.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(at.length) }
    })
    .sort((a, b) => b.count - a.count)
}
