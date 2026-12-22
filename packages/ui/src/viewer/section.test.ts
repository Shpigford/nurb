import { Box3, BoxGeometry, Group, Mesh, PerspectiveCamera, Plane, Vector3 } from "three"
import { expect, it } from "vitest"
import { buildPartGroup, palette, printed } from "./scene"
import { SectionCut } from "./section"

const camera = () => {
  const view = new PerspectiveCamera(45, 1, 0.1, 1000)
  view.up.set(0, 0, 1)
  view.position.set(80, -90, 70)
  view.lookAt(0, 0, 10)
  view.updateMatrixWorld()
  return view
}
const box = new Box3(new Vector3(-20, -15, 0), new Vector3(20, 15, 20))
const cutting = (names: string[]) => {
  const source = new Group()
  for (const name of names) source.add(Object.assign(new Mesh(new BoxGeometry(40, 30, 20)), { name }))
  const plane = new Plane(new Vector3(0, 0, -1), 1e6)
  const part = buildPartGroup(source, plane, palette)
  const cut = new SectionCut(plane)
  cut.attach(printed(part) as Mesh[])
  return cut
}
/** Whether what is at this height is still drawn. */
const kept = (cut: SectionCut, z: number) => cut.plane.distanceToPoint(new Vector3(0, 0, z)) >= 0

it("stands as many mm from the low end as it says, and takes the half that faces the camera", () => {
  const cut = cutting(["part"])
  cut.apply({ axis: "z", t: 0.25 }, box, camera())
  expect(kept(cut, 4.9)).toBe(true)
  expect(kept(cut, 5.1)).toBe(false)
})

it("flips to the other half without moving the cut", () => {
  const cut = cutting(["part"])
  cut.apply({ axis: "z", t: 0.25 }, box, camera())
  cut.apply({ axis: "z", t: 0.25, flip: true }, box, camera())
  expect(kept(cut, 4.9)).toBe(false)
  expect(kept(cut, 5.1)).toBe(true)
})

it("hatches each color on its own, and never what the part only holds", () => {
  const caps = (cut: SectionCut) => cut.group.children.filter((o) => (o as Mesh).geometry instanceof Object && "pitch" in (((o as Mesh).material as { uniforms?: object }).uniforms ?? {})).length
  expect(caps(cutting(["body-0-0", "body-1-1", "context"]))).toBe(2)
  expect(caps(cutting(["part"]))).toBe(1)
})

it("moves the cut toward the high end when its handle is dragged the way it points", () => {
  const cut = cutting(["part"])
  const view = camera()
  cut.apply({ axis: "z", t: 0.5 }, box, view)
  const from = cut.handle(view, 800, 800)!
  const t = 0.5 + 40 * from.perPx
  cut.apply({ axis: "z", t }, box, view)
  const to = cut.handle(view, 800, 800)!
  expect((to.x - from.x) * from.dir[0] + (to.y - from.y) * from.dir[1]).toBeCloseTo(40, -1)
  expect(from.dir[1]).toBeLessThan(0) // up the screen is up the part
})

it("still drags when the cut is looked at face-on", () => {
  const cut = cutting(["part"])
  const view = camera()
  view.position.set(0, -1e-4, 120)
  view.lookAt(0, 0, 0)
  view.updateMatrixWorld()
  cut.apply({ axis: "z", t: 0.5 }, box, view)
  expect(cut.handle(view, 800, 800)).toMatchObject({ dir: [0, -1] })
})

it("cuts nothing once it is parked", () => {
  const cut = cutting(["part"])
  cut.apply({ axis: "z", t: 0.5 }, box, camera())
  cut.park(1e6)
  expect(kept(cut, 20)).toBe(true)
  expect(cut.group.visible).toBe(false)
  expect(cut.handle(camera(), 800, 800)).toBeNull()
})
