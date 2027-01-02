import { expect, test } from "vitest"
import { Vector3 } from "three"
import { playedTracks, placeThings, thingsOf, timed, ways } from "./played"

const packed = (values: number[], kind: typeof Float32Array | typeof Uint32Array = Float32Array) => btoa(String.fromCharCode(...new Uint8Array(new kind(values).buffer)))
const still = [0, 0, 0, 1]
const none = NaN
const run = { job: "lands", goal: "It has to land.", which: "worked", count: 197, a_second: 2, frames: 2, things: [] as never[], pieces: [] as number[], rows: "" }

test("things and pieces are where they were in each picture, and a thing that isn't there yet isn't shown", () => {
  const ball = { called: "ball", parts: [["ball", [8], [], [0, 0, 0], [0, 0, 0, 1]]] } as never
  const [track] = playedTracks([{ ...run, things: [ball] as never[], pieces: [3], rows: packed([none, none, none, ...still, 1, 2, 3, ...still, 5, 6, 7, ...still, 1, 2, 9, ...still]) }])
  const drawn = thingsOf(track, 0)
  placeThings(drawn, track, 0)
  expect(drawn.children[0].visible).toBe(false)
  placeThings(drawn, track, 1)
  expect([drawn.children[0].visible, ...drawn.children[0].position.toArray()]).toEqual([true, 5, 6, 7])
  expect(track.pieces).toEqual([3])
  expect("matrices" in track && track.matrices[0].map((row) => row[11])).toEqual([3, 9])
  expect(track.positions).toEqual([0, 0.5])
  expect([track.at, timed(track), track.run!.count]).toEqual([0, true, 197])
  expect(ways(track)[0]).toEqual([new Vector3(5, 6, 7)])
})

const bar = (which: string, sag: number, pull: number) => ({
  ...run, which, count: null, a_second: 30,
  bent: { points: packed([0, 0, 0, 100, 0, 0, 0, 10, 0]), faces: packed([0, 1, 2], Uint32Array), loads: [{ shift: packed([0, 0, 0, 0, 0, -sag, 0, 0, 0]), pull: packed([pull, 0, 0]) }] },
})

test("the first and the chosen design bend and are colored with one scale", () => {
  const [first, chosen] = playedTracks([bar("first", 0.5, 20), bar("chosen", 0.1, 10)])
  expect([first.run!.bent!.larger, chosen.run!.bent!.larger]).toEqual([20, 20]) // 0.5 mm is drawn as a tenth of the 100 mm
  expect(timed(first)).toBe(false)
  expect(first.at).toBe(first.positions.at(-1)) // it is shown with its load on
  const red = (track: typeof first, frame: number) => {
    const drawn = thingsOf(track, 0)
    placeThings(drawn, track, frame)
    const { position, color } = drawn.userData.bent.geometry.attributes
    return [position.getZ(1), color.getX(0) - color.getZ(0)]
  }
  const last = first.positions.length - 1
  expect(red(first, last)[0]).toBeCloseTo(-10, 4)
  expect(red(chosen, last)[0]).toBeCloseTo(-2, 4)
  expect(red(first, 0)[0]).toBe(0)
  expect(red(first, 0)[1]).toBeLessThan(0) // gray before the load
  expect(red(first, last)[1]).toBeGreaterThan(0.5)
})

test("several loads come and go one after the other, and a bend that is large is drawn as it is", () => {
  const two = bar("first", 30, 5)
  two.bent.loads.push({ shift: packed([0, 0, 0, 0, 0, 7, 0, 0, 0]), pull: packed([0, 5, 0]) })
  const [track] = playedTracks([two])
  const drawn = thingsOf(track, 0)
  const at = (frame: number) => (placeThings(drawn, track, frame), drawn.userData.bent.geometry.attributes.position.getZ(1))
  expect([at(30), at(60), at(track.positions.length - 1), track.run!.bent!.larger]).toEqual([-30, 0, 7, 1])
})

test("light on its way has no seconds of its own and is shown where it ends", () => {
  const [track] = playedTracks([{ ...run, timeless: true, rows: "" }])
  expect([timed(track), track.at]).toEqual([false, 0.5])
})
