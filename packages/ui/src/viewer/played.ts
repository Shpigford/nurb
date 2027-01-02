import { BoxGeometry, BufferGeometry, CylinderGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from "three"
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js"
import type { MotionTrack } from "./assemblyMotion"

type Spot = [number, number, number]
/** One solid of a thing: what it is, its sizes, its corners, where it sits in the thing and how it is turned. */
type Solid = [kind: "ball" | "cylinder" | "box" | "hull", sizes: number[], corners: Spot[], at: Spot, turned: [number, number, number, number]]

/** A run of the job a design has to do, as the engine recorded it: the things that went in, and where each was in every picture. */
export type PlayedRun = {
  job: string
  /** What has to happen, in the words the person would use. */
  goal: string
  which: string
  /** How many of the runs went like this one. */
  count: number
  things: { called: string; parts: Solid[] }[]
  /** Seven numbers for each thing and then each piece, picture after picture: where its middle is and how it is turned. */
  rows: Float32Array
}

/** A recorded run as something to move through, with seconds for its positions. */
export function playedTrack(said: { job: string; goal: string; which: string; count: number; a_second: number; frames: number; things: PlayedRun["things"]; pieces: number[]; rows: string }): MotionTrack {
  const bytes = Uint8Array.from(atob(said.rows), (c) => c.charCodeAt(0))
  const rows = new Float32Array(bytes.buffer)
  const many = said.things.length + said.pieces.length
  const matrices = said.pieces.map((_, n) => Array.from({ length: said.frames }, (_, frame) => {
    const at = (frame * many + said.things.length + n) * 7
    const m = new Matrix4().compose(new Vector3(rows[at], rows[at + 1], rows[at + 2]), new Quaternion(rows[at + 3], rows[at + 4], rows[at + 5], rows[at + 6]), new Vector3(1, 1, 1)).transpose()
    return m.elements.slice(0, 12)
  }))
  return {
    name: said.job, at: 0, pieces: said.pieces, matrices,
    positions: Array.from({ length: said.frames }, (_, frame) => frame / said.a_second),
    states: Array.from({ length: said.frames }, () => "clear" as const),
    run: { job: said.job, goal: said.goal, which: said.which, count: said.count, things: said.things, rows },
  }
}

const many = (track: MotionTrack) => track.run!.things.length + track.pieces.length

/** Where a thing is in one picture, or nothing before it is let go and after a hand took it. */
function spot(track: MotionTrack, frame: number, thing: number): number | undefined {
  const at = (frame * many(track) + thing) * 7
  return Number.isNaN(track.run!.rows[at]) ? undefined : at
}

/** The way of each thing through the whole run, in the design's own mm. */
export function ways(track: MotionTrack, most = 12): Vector3[][] {
  const { rows, things } = track.run!
  return things.slice(0, most).map((_, thing) => track.positions.flatMap((_, frame) => {
    const at = spot(track, frame, thing)
    return at === undefined ? [] : [new Vector3(rows[at], rows[at + 1], rows[at + 2])]
  }))
}

function shape([kind, sizes, corners]: Solid): BufferGeometry {
  if (kind === "ball") return new SphereGeometry(sizes[0], 32, 20)
  if (kind === "cylinder") return new CylinderGeometry(sizes[0], sizes[0], sizes[1] * 2, 40).rotateX(Math.PI / 2)
  if (kind === "box") return new BoxGeometry(sizes[0] * 2, sizes[1] * 2, sizes[2] * 2)
  return new ConvexGeometry(corners.map((c) => new Vector3(...c)))
}

/** The things of a run, drawn beside the design. They are no part of it, so nothing measures, prints or picks them. */
export function thingsOf(track: MotionTrack, color: number): Group {
  const all = new Group()
  const made = new MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.1 })
  for (const thing of track.run!.things) {
    const one = new Group()
    for (const solid of thing.parts) {
      const mesh = new Mesh(shape(solid), made)
      mesh.position.set(...solid[3])
      mesh.quaternion.set(...solid[4])
      mesh.castShadow = mesh.receiveShadow = true
      mesh.raycast = () => {}
      one.add(mesh)
    }
    all.add(one)
  }
  return all
}

export function placeThings(all: Group, track: MotionTrack, frame: number): void {
  const { rows } = track.run!
  all.children.forEach((one, thing) => {
    const at = spot(track, frame, thing)
    one.visible = at !== undefined
    if (at === undefined) return
    one.position.set(rows[at], rows[at + 1], rows[at + 2])
    one.quaternion.set(rows[at + 3], rows[at + 4], rows[at + 5], rows[at + 6])
  })
}
