import { BoxGeometry, BufferGeometry, CylinderGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from "three"
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js"
import type { MotionTrack } from "./assemblyMotion"
import { bendTo, bentFrames, bentMesh, bentShape, drawAlike, type BentShape } from "./bent"
import { raiseWater, standingWater, waterMesh, type StandingWater } from "./water"

type Spot = [number, number, number]
/** One solid of a thing: what it is, its sizes, its corners, where it sits in the thing and how it is turned. */
type Solid = [kind: "ball" | "cylinder" | "box" | "hull", sizes: number[], corners: Spot[], at: Spot, turned: [number, number, number, number]]

/** A run of the job a design has to do, as the engine recorded it: the things that went in, and where each was in every picture. */
export type PlayedRun = {
  job: string
  /** What has to happen, in the words the person would use. */
  goal: string
  /** "worked" and "failed", or "first" and "chosen" where a design is only better than another. */
  which: string
  /** How many of the runs went like this one, where that says anything. */
  count?: number
  /** Of many things, how many did it: "19 of 20 screws". */
  average?: string
  things: { called: string; parts: Solid[] }[]
  /** Seven numbers for each thing and then each piece, picture after picture: where its middle is and how it is turned. */
  rows: Float32Array
  /** False where the way of a thing says nothing, like a finger's. */
  trail?: boolean
  /** Where it jams once it is over. */
  marks?: Spot[]
  /** Its seconds aren't real ones, like those of light on its way. */
  timeless?: boolean
  /** Water that stays somewhere. It rises to there. */
  water?: StandingWater
  /** The design, bent by what hangs on it. */
  bent?: BentShape
}

type Said = {
  job: string; goal: string; which: string; count?: number | null; average?: string; a_second: number; frames: number; things: PlayedRun["things"]; pieces: number[]; rows: string
  trail?: boolean; marks?: Spot[]; timeless?: boolean; water?: Parameters<typeof standingWater>[0]; bent?: Parameters<typeof bentShape>[0]
}

/** A recorded run as something to move through, with seconds for its positions. Water and a bend have no time of their own: they
 * are shown where they end, and Play shows them coming. */
export function playedTrack(said: Said): MotionTrack {
  const bytes = Uint8Array.from(atob(said.rows), (c) => c.charCodeAt(0))
  const rows = new Float32Array(bytes.buffer)
  const many = said.things.length + said.pieces.length
  const bent = said.bent && bentShape(said.bent)
  const frames = bent ? bentFrames(bent.loads.length) : said.frames
  const matrices = said.pieces.map((_, n) => Array.from({ length: frames }, (_, frame) => {
    const at = (frame * many + said.things.length + n) * 7
    const m = new Matrix4().compose(new Vector3(rows[at], rows[at + 1], rows[at + 2]), new Quaternion(rows[at + 3], rows[at + 4], rows[at + 5], rows[at + 6]), new Vector3(1, 1, 1)).transpose()
    return m.elements.slice(0, 12)
  }))
  const positions = Array.from({ length: frames }, (_, frame) => frame / said.a_second)
  return {
    name: said.job, at: bent || said.water || said.timeless ? positions[frames - 1] : 0, pieces: said.pieces, matrices, positions,
    states: positions.map(() => "clear" as const),
    run: {
      job: said.job, goal: said.goal, which: said.which, count: said.count ?? undefined, average: said.average, things: said.things, rows, trail: said.trail, marks: said.marks, timeless: said.timeless,
      ...(said.water ? { water: standingWater(said.water) } : null), ...(bent ? { bent } : null),
    },
  }
}

/** All runs of a design. Those of one job that bend are drawn with one scale. */
export function playedTracks(said: Said[]): MotionTrack[] {
  const tracks = said.map(playedTrack)
  for (const job of new Set(tracks.map((one) => one.run!.job))) drawAlike(tracks.flatMap((one) => (one.run!.job === job && one.run!.bent) || []))
  return tracks
}

/** Whether its seconds are real ones. */
export const timed = (track: MotionTrack) => !!track.run && !track.run.timeless && !track.run.water && !track.run.bent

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
  if (track.run!.water) all.userData.water = waterMesh(track.run!.water)
  if (all.userData.water) all.add(all.userData.water)
  if (track.run!.bent) all.add((all.userData.bent = bentMesh(track.run!.bent)))
  return all
}

export function placeThings(all: Group, track: MotionTrack, frame: number): void {
  const { rows } = track.run!
  if (all.userData.water) raiseWater(all.userData.water, track.run!.water!, frame / Math.max(track.positions.length - 1, 1))
  if (all.userData.bent) bendTo(all.userData.bent, track.run!.bent!, frame)
  all.children.slice(0, track.run!.things.length).forEach((one, thing) => {
    const at = spot(track, frame, thing)
    one.visible = at !== undefined
    if (at === undefined) return
    one.position.set(rows[at], rows[at + 1], rows[at + 2])
    one.quaternion.set(rows[at + 3], rows[at + 4], rows[at + 5], rows[at + 6])
  })
}
