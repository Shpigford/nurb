import { expect, it } from "vitest"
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
