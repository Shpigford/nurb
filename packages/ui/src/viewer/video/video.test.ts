import { expect, it } from "vitest"
import type { Room } from "../steps/stage"
import { framed, inside } from "./frame"
import { colored, head, pictureOf, setsOf } from "./mp4"
import { LONGEST, OPENS, CLOSES, pace, wordOf } from "./pace"

const sum = (all: number[]) => all.reduce((a, b) => a + b, 0)

it("takes as long as the steps need, and hurries what repeats before anything else", () => {
  const steps = (many: number, seconds: number, again = false) => Array.from({ length: many }, () => ({ seconds, again }))
  // A step without a hurry, however many there are of them.
  expect(pace(steps(2, 2.3))).toEqual([2, 2])
  expect(pace(steps(20, 4.6))[0]).toBeCloseTo(4)
  expect(pace(steps(20, 4.6, true))[0]).toBeCloseTo(4)
  // Its name can be read, unless it was that short in a small design already.
  expect(pace([...steps(22, 4.6), ...steps(4, 1.9, true)])[25]).toBeCloseTo(1.6)
  expect(pace(steps(1, 1.15))[0]).toBeCloseTo(1)
  // Where all would be longer than somebody watches, what shows nothing new goes brisker first, and then the rest. Only what can't fit goes faster than anybody should have to look.
  const room = LONGEST - OPENS - CLOSES
  const mixed = pace([...steps(11, 4.6), ...steps(13, 4.6, true)])
  expect(sum(mixed)).toBeCloseTo(room)
  expect(mixed[0]).toBeCloseTo(4)
  expect(mixed[11]).toBeLessThan(4)
  const many = pace(steps(25, 4.6))
  expect(sum(many)).toBeCloseTo(room)
  expect(4.6 / many[0]).toBeLessThan(1.5)
  const huge = pace(steps(80, 4))
  expect(sum(huge)).toBeCloseTo(room)
  expect(4 / huge[0]).toBeGreaterThan(1.5)
})

const step = (...parts: [kind: string, name: string][]) => ({ parts: parts.map(([kind, name]) => ({ part: { kind, name } })) }) as unknown as Parameters<typeof wordOf>[0]
it("names what comes, and nothing that says nothing", () => {
  expect(wordOf(step(["set", "Board carrier"], ["screw", "M3 screw"]))).toBe("Board carrier")
  expect(wordOf(step(["stick", "Double-sided foam mounting pad, 1-1/2 in"], ["set", "Fish lid"]))).toBe("Fish lid")
  expect(wordOf(step(["press", "Left"], ["press", "Right"]))).toBe("Left and Right")
  expect(wordOf(step(["press", "Piece M"], ["screw", "Piece A"]))).toBe("")
})

it("keeps everything in the picture and in its middle, however it moves", async () => {
  const room = { left: 0, top: 100, width: 540, height: 400 }
  // Something that grows to the right at once, and stands off the middle.
  const thing = (at: number, into: typeof room) => {
    const k = into.width / room.width
    const [x, y] = [into.left + into.width / 2, into.top + into.height / 2]
    const wide = at > 3 ? 700 : 200
    return { left: x + (40 - wide / 2) * k, top: y - 90 * k, width: wide * k, height: 160 * k }
  }
  const at = await framed(6, room, thing, async () => {})
  for (let t = 0; t <= 6; t += 0.03) {
    const { left, width, top, height } = thing(t, at(t))
    expect(left).toBeGreaterThanOrEqual(-1)
    expect(left + width).toBeLessThanOrEqual(541)
    expect(top).toBeGreaterThanOrEqual(99)
    expect(top + height).toBeLessThanOrEqual(501)
  }
  const still = thing(1, at(1))
  expect(still.left + still.width / 2).toBeCloseTo(270, 0)
  expect(still.width).toBeGreaterThan(400)
})

it("keeps only the picture of what an encoder sends, and nothing in the head says when or where", () => {
  const unit = (kind: number, ...rest: number[]) => [0, 0, 0, rest.length + 1, kind, ...rest]
  const { data, key } = pictureOf(Uint8Array.from([...unit(9, 1), ...unit(6, 120, 50, 54, 52), ...unit(5, 1, 2), ...unit(5, 3)]))
  expect([...data]).toEqual([...unit(5, 1, 2), ...unit(5, 3)])
  expect(key).toBe(true)
  const [sps, pps] = setsOf(Uint8Array.from([1, 100, 0, 31, 255, 225, 0, 5, 0x27, 100, 0, 31, 9, 1, 0, 2, 0x28, 238, 253, 248, 248, 0]))
  expect([[...sps], [...pps]]).toEqual([[0x27, 100, 0, 31, 9], [0x28, 238]])
  const start = head(720, 720, sps, pps, [100, 50], [1], { curve: 13, matrix: 1 })
  expect(start).toEqual(head(720, 720, sps, pps, [100, 50], [1], { curve: 13, matrix: 1 }))
  // The one chunk begins right after it.
  expect(new DataView(start.buffer).getUint32(start.length - 12)).toBe(start.length)
  expect(new DataView(start.buffer).getUint32(start.length - 8)).toBe(158)
})

// What the encoders of a Mac, of Windows and of Linux (OpenH264 and x264) wrote. The engine's tests read the same results.
it("says the colors in the parameters too, whatever the encoder said of them", () => {
  const hex = (one: Uint8Array) => [...one].map((n) => n.toString(16).padStart(2, "0")).join("")
  const bytes = (one: string) => Uint8Array.from(one.match(/../g)!, (n) => parseInt(n, 16))
  const cases: [string, string, number][] = [
    ["2764001fac56240b416e40", "2764001fac56240b416e9a80868081", 1],
    ["67640c1fac18d01682dd3506060607844235", "67640c1fac18d01682dd35010d0607844235", 6],
    ["67640c28ac191a80b416e807844235", "67640c28ac191a80b416e9a80868083c2211a8", 1],
    ["6764001facb405a0b7602d40404050000003001000000303c8f1832a", "6764001facb405a0b7602d40434050000003001000000303c8f1832a", 1],
  ]
  for (const [was, now, matrix] of cases) {
    const said = colored(bytes(was), 13)
    expect([hex(said.sps), said.matrix]).toEqual([now, matrix])
    // Said once, it stays.
    expect(hex(colored(said.sps, 13).sps)).toBe(now)
  }
  expect(colored(bytes(cases[0][0]), 1, 6).matrix).toBe(6)
})

it("goes back for one picture where something sticks out, and only there", () => {
  const room = { left: 0, top: 72, width: 540, height: 408 }
  expect(inside(room, room, { left: 100, top: 100, width: 300, height: 300 })).toBe(room)
  // It reaches over the top, twice as far as it may.
  const now = { left: 200, top: 276 - 408, width: 100, height: 408 }
  const into = inside(room, room, now)
  expect(into.height).toBeCloseTo(204)
  expect(into.top + into.height / 2).toBeCloseTo(276)
  expect(inside(room, room, { left: Infinity, top: Infinity, width: -Infinity, height: -Infinity })).toBe(room)
})

it("keeps a long piece whole after a tiny one that the eye can't go all the way to", async () => {
  const room = { left: 0, top: 72, width: 540, height: 408 }
  // First something as wide as a screw, then a bar beside it. Nothing gets more than four times as large, however near the eye is asked to go.
  const thing = (t: number, into: Room): Room => {
    const asked = into.width / room.width
    const k = 4 * Math.tanh(asked / 4)
    const [x, y] = [into.left + into.width / 2, into.top + into.height / 2]
    const [left, wide] = t < 3 ? [-10, 20] : [-10, 170]
    return { left: x + left * k, top: y - 10 * k, width: wide * k, height: 20 * k }
  }
  const at = await framed(6, room, thing, async () => {})
  for (let t = 0; t < 6; t += 1 / 30) {
    const now = thing(t, inside(room, at(t), thing(t, at(t))))
    expect(now.left).toBeGreaterThanOrEqual(0)
    expect(now.left + now.width).toBeLessThanOrEqual(540)
    expect(at(t).width).toBeLessThan(540 * 8)
  }
})
