import type { Room } from "../steps/stage"

/** Seconds between two measurements, and how far the eye looks ahead and back so that it goes calmly. */
const EVERY = 0.1
const CALM = 0.5
/** How much of its room the thing fills. */
const FILLS = [0.9, 0.94]

/** Never nearer to the sides than this. */
const EDGE = 0.96

type Eye = [x: number, y: number, size: number]
const roomOf = (room: Room, [x, y, size]: Eye): Room => {
  const [width, height] = [room.width * Math.exp(size), room.height * Math.exp(size)]
  return { left: x - width / 2, top: y - height / 2, width, height }
}

/** How far the eye has to go back so that all that is there, `now`, stays inside, as a logarithm. */
function over(room: Room, now: Room): number {
  const [x, y] = [room.left + room.width / 2, room.top + room.height / 2]
  return Math.max(0, Math.log(Math.max((2 * Math.max(x - now.left, now.left + now.width - x)) / (room.width * EDGE), (2 * Math.max(y - now.top, now.top + now.height - y)) / room.height)) || 0)
}

/** The room of one picture, or one farther back where something would stick out. What comes and goes at once can fall between two measurements. */
export function inside(room: Room, into: Room, now: Room): Room {
  const k = Math.exp(-over(room, now))
  if (!(k > 0 && k < 1)) return into
  const [x, y] = [room.left + room.width / 2, room.top + room.height / 2]
  return { left: x + (into.left - x) * k, top: y + (into.top - y) * k, width: into.width * k, height: into.height * k }
}

/** Finds for every moment the room in which all that is there fills the picture and stands in its middle. `reach` says how far it goes when it is given a room. */
export async function framed(seconds: number, room: Room, reach: (at: number, room: Room) => Room, turn: () => Promise<void>): Promise<(at: number) => Room> {
  const middle: [number, number] = [room.left + room.width / 2, room.top + room.height / 2]
  const count = Math.ceil(seconds / EVERY) + 1
  const eyes: Eye[] = []
  for (let n = 0; n < count; n++) {
    // It begins where the moment before ended, so a second look is enough.
    let eye: Eye = eyes[n - 1] ?? [...middle, 0]
    let was: { eye: Eye; width: number; grows: number } | null = null
    for (let look = 0; look < (n ? 3 : 5); look++) {
      const now = reach(Math.min(n * EVERY, seconds), roomOf(room, eye))
      // The eye never goes all the way to a tiny piece. Asked to go nearer still, it would ask for more and more, and later going back a bit would change nothing.
      if (was && was.grows > 0.02 && Math.log(now.width / was.width) < was.grows / 2) {
        eye = was.eye
        break
      }
      const grows = Math.log(Math.min((room.width * FILLS[0]) / now.width, (room.height * FILLS[1]) / now.height))
      if (!Number.isFinite(grows)) break
      was = { eye, width: now.width, grows }
      const k = Math.exp(grows)
      eye = [middle[0] + (eye[0] - now.left - now.width / 2) * k, middle[1] + (eye[1] - now.top - now.height / 2) * k, eye[2] + grows]
    }
    eyes.push(eye)
    if (n % 8 === 7) await turn()
  }
  // Somewhere near it has to be smaller, so it is smaller already.
  const wide = Math.round(CALM / EVERY)
  const near = (n: number) => Array.from({ length: wide * 2 + 1 }, (_, i) => Math.max(0, Math.min(count - 1, n + i - wide)))
  const sizes = eyes.map((_, n) => Math.min(...near(n).map((i) => eyes[i][2])))
  const weights = near(0).map((_, i) => 1 + Math.cos(((i - wide) / (wide + 1)) * Math.PI))
  const all = weights.reduce((a, b) => a + b, 0)
  const calm = eyes.map((_, n): Eye => {
    const at = near(n)
    const mean = (of: (i: number) => number) => at.reduce((sum, i, k) => sum + of(i) * weights[k], 0) / all
    const size = mean((i) => sizes[i])
    // The way to the middle shrinks with the thing.
    const [x, y] = [0, 1].map((k) => middle[k] + mean((i) => (eyes[i][k] - middle[k]) / Math.exp(eyes[i][2])) * Math.exp(size))
    return [x, y, size]
  })
  // Where something came or went at once, the calm way can cut it off for a moment. So the eye goes back a bit there, and calmly too.
  const sticks: number[] = []
  for (let n = 0; n < count; n++) {
    const now = reach(Math.min(n * EVERY, seconds), roomOf(room, calm[n]))
    sticks.push(over(room, now))
    if (n % 8 === 7) await turn()
  }
  const most = sticks.map((_, n) => Math.max(...near(n).map((i) => sticks[i])))
  most.forEach((_, n) => {
    const back = near(n).reduce((sum, i, k) => sum + most[i] * weights[k], 0) / all
    const [x, y, size] = calm[n]
    calm[n] = [middle[0] + (x - middle[0]) * Math.exp(-back), middle[1] + (y - middle[1]) * Math.exp(-back), size - back]
  })
  return (at) => {
    const n = Math.min(Math.max(at / EVERY, 0), count - 1)
    const [a, b] = [calm[Math.floor(n)], calm[Math.ceil(n)]]
    return roomOf(room, a.map((one, k) => one + (b[k] - one) * (n % 1)) as Eye)
  }
}
