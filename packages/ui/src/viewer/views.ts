import { Vector3, type Object3D, type PerspectiveCamera } from "three"

type Triple = [number, number, number]

/** A camera view kept with a part, in the part's own mm so it means the same in any window. */
export interface NamedView {
  name: string
  /** The spot in the middle of the picture. */
  at: Triple
  /** The way from that spot to the camera. */
  from: Triple
  /** How many mm the picture spans, across its shorter side. */
  across: number
}

/** The mm a picture spans, for each mm the camera stands away. */
const spread = (camera: PerspectiveCamera) => 2 * Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, camera.aspect)

/** What the camera shows of `part` right now, under a name. */
export function viewOf(name: string, part: Object3D, camera: PerspectiveCamera, target: Vector3): NamedView {
  const at = part.worldToLocal(target.clone())
  const from = part.worldToLocal(camera.position.clone()).sub(at)
  const across = from.length() * spread(camera)
  return { name, at: at.toArray(), from: from.normalize().toArray(), across }
}

/** Where the camera stands for a view, and what it looks at. */
export function cameraOf(view: Omit<NamedView, "name"> & { name?: string }, part: Object3D, camera: PerspectiveCamera): { position: Vector3; target: Vector3 } {
  const at = new Vector3(...view.at)
  const from = new Vector3(...view.from).normalize()
  // Straight up or down has no heading, and this one keeps +X pointing right.
  if (Math.hypot(from.x, from.y) < 1e-6) from.y = -1e-6
  const position = part.localToWorld(at.clone().addScaledVector(from, view.across / spread(camera)))
  return { position, target: part.localToWorld(at) }
}
