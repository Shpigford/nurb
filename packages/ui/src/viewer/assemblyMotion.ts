import { Matrix4, Vector2, Vector3, type Camera, type Group, type Mesh, type Object3D } from "three"
import type { PlayedRun } from "./played"
import { notPrinted } from "./scene"

export type MotionTrack = {
  name: string
  at: number
  /** What moves, by its number in the build. The stand-ins that move come after the last piece. */
  pieces: number[]
  positions: number[]
  states: ("clear" | "joint" | "near" | "touch" | "contact" | "catch" | "overlap")[]
  /** The bodies of a print-in-place part that move, in place of an assembly's `pieces`. */
  bodies?: number[]
  /** How many bodies no hinge holds, which the check left out. */
  loose?: number
  /** The travel it was drawn for, which a jam can cut short. */
  through?: [number, number]
  /** Where pieces meet: a `catch` is pushed past, a `jam` stops it. */
  marks?: { kind: "catch" | "jam"; at: number; where: [number, number, number]; depth?: number; snap?: boolean; span?: [number, number] }[]
  /** The whole part's size at each position, and the room it takes to move through all of them, in mm. */
  sizes?: [number, number, number][]
  room?: [number, number, number]
  /** Set when this is a run of the job a design has to do. Its positions are seconds. */
  run?: PlayedRun
} & (
  | { axis: [number, number, number]; origin: [number, number, number] }
  | { matrices: number[][][] }
)

export interface Playback {
  tracks: MotionTrack[]
  track: MotionTrack
  frame: number
  dragged?: boolean
  seek: (track: MotionTrack, frame: number, dragged?: boolean) => void
}

/** Which of the track's moving pieces this mesh is, or -1 when it stands still. */
export function movingIndex(track: MotionTrack, mesh: { name?: string; userData: { piece?: { index: number }; body?: number } }): number {
  const { piece, body } = mesh.userData
  return track.bodies ? track.bodies.indexOf(body ?? -1) : piece ? track.pieces.indexOf(piece.index) : track.run && !notPrinted(mesh.name ?? "") ? track.pieces.indexOf(0) : -1
}

/** Where a track puts its nth moving piece at one position, from where it was built. */
export function placement(track: MotionTrack, frame: number, index: number, matrix = new Matrix4()): Matrix4 {
  if ("axis" in track) {
    const pivot = new Vector3(...track.origin)
    matrix.makeRotationAxis(new Vector3(...track.axis), (track.positions[frame] - track.at) * Math.PI / 180)
    return matrix.setPosition(pivot.clone().sub(pivot.clone().applyMatrix4(matrix)))
  }
  return matrix.fromArray([...track.matrices[index][frame], 0, 0, 0, 1]).transpose()
}

// Apply absolute deltas from the built pose. A piece may have several meshes
// (lettering, colours) and a part may occur more than once in the assembly.
export function pose(group: Group, playback?: Playback) {
  const matrix = new Matrix4()
  for (const mesh of group.children) {
    // A design that is one part has no pieces, and goes over as a whole in a run of its job.
    if (!mesh.userData.piece && mesh.userData.body === undefined && notPrinted(mesh.name)) continue
    const index = playback ? movingIndex(playback.track, mesh) : -1
    if (playback && index >= 0) placement(playback.track, playback.frame, index, matrix)
    else matrix.identity()
    matrix.decompose(mesh.position, mesh.quaternion, mesh.scale)
  }
  group.updateMatrixWorld(true)
}

// A rack and its pinion share one input, but the pointer follows the
// selected member. A translation keeps the rotation block at identity.
function translates(moves: number[][]) {
  return moves.every((m) => m[0] === 1 && m[5] === 1 && m[10] === 1)
}

export function motionUnit(track: MotionTrack) {
  if (track.run) return "s"
  if ("axis" in track || /(^|_)(deg|degrees|turn|angle)$/i.test(track.name)) return "°"
  if (/(^|_)(mm|travel|slide)$/i.test(track.name)) return "mm"
  return track.matrices.every(translates) ? "mm" : "°"
}

export function dragVector(track: MotionTrack, piece: number, point: Vector3, group: Group, camera: Camera, width: number, height: number) {
  const moves = "matrices" in track && track.matrices[track.pieces.indexOf(piece)]
  if (moves && translates(moves)) {
    const first = moves[0], last = moves[moves.length - 1]
    const displacement = new Vector3(last[3] - first[3], last[7] - first[7], last[11] - first[11])
    const end = group.localToWorld(group.worldToLocal(point.clone()).add(displacement)).project(camera)
    const start = point.clone().project(camera)
    const path = new Vector2((end.x - start.x) * width / 2, (start.y - end.y) * height / 2)
    if (path.length() > 2) return path.setLength(Math.max(48, path.length()))
  }
  // Turns and slides viewed end-on have no single screen direction.
  return new Vector2(Math.min(260, width * 0.45), 0)
}

/**
 * Where a hand would take hold of what moves, at every position, in the part's own mm: a point just
 * past the far edge of the moving piece. Following it is what a drag does, whether it turns or slides.
 * With it, the meshes of that piece, which the handle keeps clear of. A stand-in can be hidden, so the
 * handle is on one only when nothing else moves.
 */
export function handlePath(track: MotionTrack, group: Group): { path: Vector3[]; meshes: Mesh[] } {
  const own = handleOn(track, group.children.filter((mesh) => !notPrinted(mesh.name)))
  return own.path.length ? own : handleOn(track, group.children)
}

function handleOn(track: MotionTrack, drawn: Object3D[]): { path: Vector3[]; meshes: Mesh[] } {
  const last = track.positions.length - 1
  const built = Math.max(0, track.positions.indexOf(track.at))
  let best: { path: Vector3[]; far: number; meshes: Mesh[] } | null = null
  const count = "matrices" in track ? track.matrices.length : 1
  for (let index = 0; index < count; index++) {
    const meshes = drawn.filter((mesh) => ("axis" in track ? movingIndex(track, mesh) >= 0 : movingIndex(track, mesh) === index)) as Mesh[]
    const points = meshes.flatMap((mesh) => {
      const at = mesh.geometry.getAttribute("position")
      // A few thousand find the far edge as well as all of a dense one would.
      const step = Math.ceil(at.count / 4000)
      return Array.from({ length: Math.ceil(at.count / step) }, (_, i) => new Vector3().fromBufferAttribute(at, i * step))
    })
    if (!points.length) continue
    const middle = points.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(points.length)
    const start = new Vector3()
    if ("axis" in track) {
      const axis = new Vector3(...track.axis).normalize()
      const pivot = new Vector3(...track.origin)
      const across = (p: Vector3) => p.clone().sub(pivot).addScaledVector(axis, -p.clone().sub(pivot).dot(axis))
      const reach = Math.max(...points.map((p) => across(p).length()))
      let out = across(middle)
      // A knob turns about its own middle, so any far point of it will do.
      if (out.length() < reach * 0.05) out = across(points.reduce((a, b) => (across(b).length() > across(a).length() ? b : a)))
      const along = points.map((p) => p.clone().sub(pivot).dot(axis))
      start.copy(pivot).addScaledVector(axis, (Math.min(...along) + Math.max(...along)) / 2).addScaledVector(out.normalize(), reach * 1.12)
    } else {
      const moves = track.matrices[index]
      const to = moves[built === last ? 0 : last]
      const way = new Vector3(to[3] - moves[built][3], to[7] - moves[built][7], to[11] - moves[built][11])
      if (translates(moves) && way.length()) {
        way.normalize()
        start.copy(middle).addScaledVector(way, Math.max(...points.map((p) => p.clone().sub(middle).dot(way))) * 1.1)
      } else start.copy(points.reduce((a, b) => (b.distanceTo(middle) > a.distanceTo(middle) ? b : a))).sub(middle).multiplyScalar(1.05).add(middle)
    }
    const path = track.positions.map((_, frame) => start.clone().applyMatrix4(placement(track, frame, index)))
    const far = path.reduce((n, p, i) => (i ? n + p.distanceTo(path[i - 1]) : 0), 0)
    if (!best || far > best.far) best = { path, far, meshes }
  }
  return best && best.far > 1e-3 ? best : { path: [], meshes: [] }
}

/** The position on the path nearest the pointer, looking outward from where it is, so a drag never jumps to the
 * far side of a circle that happens to cross behind it on screen. */
export function nearestFrame(path: { x: number; y: number }[], frame: number, x: number, y: number): number {
  const far = (i: number) => Math.hypot(path[i].x - x, path[i].y - y)
  let best = frame
  for (const way of [1, -1]) {
    let gone = 0
    let low = far(frame)
    for (let i = frame + way; i >= 0 && i < path.length; i += way) {
      gone += Math.hypot(path[i].x - path[i - way].x, path[i].y - path[i - way].y)
      const now = far(i)
      if (now < far(best)) best = i
      low = Math.min(low, now)
      // Past the nearest point and on its way back round.
      if (now > low + 40 && gone > 60) break
    }
  }
  return best
}

export const slides = (track: MotionTrack) => "matrices" in track && track.matrices.every(translates)
