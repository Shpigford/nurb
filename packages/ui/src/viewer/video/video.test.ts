import { expect, it } from "vitest"
import { framed } from "./frame"
import { head, pictureOf, setsOf } from "./mp4"
import { LONGEST, OPENS, CLOSES, pace, wordOf } from "./pace"

const sum = (all: number[]) => all.reduce((a, b) => a + b, 0)

it("never takes longer than somebody watches, and hurries most through the long steps", () => {
  expect(pace([1.15, 2.3])).toEqual([1, 2])
  const natural = [1.8, 4.3, 11, 6.3, 8.3, 7.8, 8.6, 6.4, 2.7, 8]
  const lasts = pace(natural)
  expect(sum(lasts)).toBeLessThanOrEqual(LONGEST - OPENS - CLOSES)
  expect(natural[2] / lasts[2]).toBeGreaterThan(natural[0] / lasts[0])
  expect(sum(pace(Array.from({ length: 80 }, () => 4)))).toBeLessThanOrEqual(LONGEST - OPENS - CLOSES)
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
  const start = head(720, 720, sps, pps, [100, 50], [1])
  expect(start).toEqual(head(720, 720, sps, pps, [100, 50], [1]))
  // The one chunk begins right after it.
  expect(new DataView(start.buffer).getUint32(start.length - 12)).toBe(start.length)
  expect(new DataView(start.buffer).getUint32(start.length - 8)).toBe(158)
})
