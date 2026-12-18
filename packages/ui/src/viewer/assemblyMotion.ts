import { Matrix4, Vector2, Vector3, type Camera, type Group } from "three"

export type MotionTrack = {
  name: string
  at: number
  pieces: number[]
  positions: number[]
  states: ("clear" | "joint" | "near" | "touch" | "contact" | "overlap")[]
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

// Apply absolute deltas from the built pose. A piece may have several meshes
// (lettering, colours) and a part may occur more than once in the assembly.
export function pose(group: Group, playback?: Playback) {
  const matrix = new Matrix4()
  for (const mesh of group.children) {
    const piece = mesh.userData.piece
    if (!piece) continue
    const index = playback?.track.pieces.indexOf(piece.index) ?? -1
    matrix.identity()
    if (playback && index >= 0) {
      const { track, frame } = playback
      if ("axis" in track) {
        const pivot = new Vector3(...track.origin)
        matrix.makeRotationAxis(new Vector3(...track.axis), (track.positions[frame] - track.at) * Math.PI / 180)
        matrix.setPosition(pivot.clone().sub(pivot.clone().applyMatrix4(matrix)))
      } else {
        matrix.fromArray([...track.matrices[index][frame], 0, 0, 0, 1]).transpose()
      }
    }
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
