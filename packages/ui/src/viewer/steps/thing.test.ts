import { expect, it } from "vitest"
import { neat } from "./shape"
import { Thing } from "./thing"
import type { Told } from "./way"

const line = (y: number) => ({ color: "#e0382b", r: 0.5, points: [[0, y, 0], [5, y, 0], [10, y, 0]] as [number, number, number][] })
const look = { toward: [0.6, -0.6, 0.5] as [number, number, number], over: false, box: [[0, 0, 0], [10, 10, 30]] as [[number, number, number], [number, number, number]] }
const told: Told = {
  whole: 30, box: look.box, end: [0, 1],
  shapes: [{ corners: [0, 3], triangles: [20, 1], size: 10 }],
  objects: [{ shape: 0, at: [0, 0, 0] }, { shape: 0, at: [0, 0, 5] }],
  wires: [line(0), line(2), line(4)], laid: [2],
  steps: {
    a: { before: [], looks: [look], parts: [{ kind: "set", name: "", objects: [0], way: [{ off: [0, 0, 9] }, { off: [0, 0, 0] }], about: [0, 0, 0], group: 0 }], wires: { during: [], after: [0, 1] } },
    b: { before: [0], looks: [look], parts: [{ kind: "set", name: "", objects: [1], way: [{ off: [0, 0, 9] }, { off: [0, 0, 0] }], about: [0, 0, 0], group: 0 }], wires: { during: [0], after: [0, 2] } },
  },
}
const numbers = new ArrayBuffer(28)
new Uint16Array(numbers).set([0, 0, 0, 65535, 0, 0, 0, 65535, 0, 0, 0, 1, 2])

// A wire that is there too long is hit by a piece, and one that comes too soon hangs on a piece that isn't there yet.
it("has exactly those wires there that nothing hits, for as long as anything moves", async () => {
  const thing = new Thing(told, numbers, ["a", "b"])
  const [a, b] = thing.steps
  await thing.prepare(thing.needs(b))
  await thing.prepare(thing.needs(a))
  const there = () => (thing as unknown as { wires: { mesh: { visible: boolean; material: { opacity: number } } }[] }).wires.map(({ mesh }) => (mesh.visible ? Number(mesh.material.opacity.toFixed(2)) : 0))
  const before = { all: new Set(thing.after(a)), fresh: new Set([0]), wires: a.wires.after }
  for (const film of [false, true]) {
    const { phases, seconds } = thing.timeline(b, film)
    const [{ start, end }] = phases[0].items
    thing.pose(b, 0, film, 0, before)
    expect(there()).toEqual([1, 1, 0])
    for (const t of [start, (start + end) / 2, end]) {
      thing.pose(b, t, film, 0, before)
      expect(there()).toEqual([1, 0, 0])
    }
    thing.pose(b, seconds + 0.2, film, 0, before)
    expect(there()).toEqual([1, 0, 1])
    // Somebody who comes from elsewhere starts with the ones that lie there meanwhile.
    thing.pose(b, 0, film, 0, null)
    expect(there()).toEqual([1, 0, 0])
  }
  thing.finish(5)
  expect(there()).toEqual([0, 0, 1])
  thing.dispose()
})

it("makes no shape again for a better answer about the same design", async () => {
  const named: Told = { ...told, shapes: [{ ...told.shapes[0], name: "one" }] }
  const first = new Thing(named, numbers, ["a", "b"])
  await first.prepare(first.needs())
  const better = new Thing(named, numbers, ["a", "b"], first)
  await better.prepare(better.needs())
  const shape = (thing: Thing) => (thing as unknown as { pieces: { drawn: { mesh: { geometry: { addEventListener: (what: string, done: () => void) => void } } } }[] }).pieces[0].drawn.mesh.geometry
  expect(shape(better)).toBe(shape(first))
  let gone = 0
  shape(better).addEventListener("dispose", () => gone++)
  first.dispose()
  first.dispose()
  expect(gone).toBe(0)
  better.dispose()
  expect(gone).toBe(1)
})

// Orange says "this moves now" in the app. In a video that somebody posts it's a wrong color.
it("wears the design's own colors all the time in a video, and only when somebody chose them", async () => {
  const colors = async (color: string | undefined, own: boolean) => {
    const thing = new Thing({ ...told, objects: told.objects.map((one) => ({ ...one, color })) }, numbers, ["a", "b"])
    if (own) thing.wearOwn()
    const [a, b] = thing.steps
    await thing.prepare([...thing.needs(a), ...thing.needs(b)])
    const { phases } = thing.timeline(b, true)
    const [{ start, end }] = phases[0].items
    thing.pose(b, (start + end) / 2, true, 0, { all: new Set(thing.after(a)), fresh: new Set([0]), wires: [] })
    return (thing as unknown as { pieces: { drawn: { mesh: { material: { color: { getHexString: () => string } } } } }[] }).pieces.map(({ drawn }) => drawn.mesh.material.color.getHexString())
  }
  expect(await colors("#7ac52c", true)).toEqual(["7ac52c", "7ac52c"])
  expect((await colors("#7ac52c", false))[1]).toBe("ff5230")
  // nurb's automatic slate.
  expect(await colors("#6f7b8b", true)).toEqual(await colors("#6f7b8b", false))
})

it("leaves out the loose bits of a line, and keeps a long one and a small hole", () => {
  const long = [0, 0, 0, 50, 0, 0]
  const bit = [10, 10, 0, 11, 10, 0]
  const ring = (x: number, wide: number) => [x, 30, 0, x + wide, 30, 0, x + wide, 30, 0, x + wide, 30 + wide, 0, x + wide, 30 + wide, 0, x, 30, 0]
  const kept = [...neat(Float32Array.from([...long, ...bit, ...ring(30, 2), ...ring(60, 0.5)]), 100)]
  expect(kept.slice(0, 6)).toEqual(long)
  expect(kept).toHaveLength(6 * 4)
  expect(Math.max(...kept.filter((_, i) => i > 5 && i % 3 === 0))).toBe(32)
})

// Piece by piece the case went first, and somebody looked into the finished thing for a moment.
it("lets the finished thing go as a whole before the first piece comes", async () => {
  const thing = new Thing(told, numbers, ["a", "b"])
  await thing.prepare(thing.needs())
  const [a] = thing.steps
  const all = { all: new Set(thing.end), fresh: new Set<number>(), wires: [], own: true }
  const there = () => (thing as unknown as { pieces: { drawn: { mesh: { visible: boolean; material: { opacity: number } } } }[] }).pieces.map(({ drawn: { mesh } }) => (mesh.visible ? mesh.material.opacity : 0))
  const [{ shown, end }] = thing.timeline(a, true).phases[0].items
  for (const share of [0, 0.3, 0.6]) {
    thing.pose(a, shown * share, true, 0, all)
    expect(there()).toEqual([1, 1])
  }
  expect(thing.faint).toBeLessThan(0.6)
  thing.pose(a, end, true, 0, all)
  expect(there()).toEqual([1, 0])
  expect(thing.faint).toBe(1)
  thing.dispose()
})

// Orange is for what somebody made. Their own hammer goes on gray, and the hook under it has its colors by then.
it("puts what the thing is for on in gray, with the made thing in its own color", async () => {
  const thing = new Thing({ ...told, objects: [told.objects[0], { ...told.objects[1], color: "#a8b2c0", beside: "thing" }] }, numbers, ["a", "b"])
  const [, b] = thing.steps
  await thing.prepare(thing.needs(b))
  const colors = () => (thing as unknown as { pieces: { drawn: { mesh: { material: { color: { getHexString: () => string } } } } }[] }).pieces.map(({ drawn }) => drawn.mesh.material.color.getHexString())
  const [{ start, end }] = thing.timeline(b, true).phases[0].items
  thing.pose(b, (start + end) / 2, true, 0, null)
  const [made, hammer] = colors()
  expect(hammer).toBe("a8b2c0")
  thing.finish(0)
  expect(colors()).toEqual([made, hammer])
  thing.finish(5)
  expect(colors()).toEqual([made, hammer])
  thing.dispose()
})
