import { expect, it } from "vitest"
import { Box3, BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Plane, Vector3 } from "three"
import type { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { aroundMade, buildPartGroup, frameScene, isScene, ISO, lookingFrom, palette, SEATED, seeThrough, standUp, turnOf } from "./scene"

const node = (name: string, look?: object, at = 0) => {
  const mesh = new Mesh(new BoxGeometry(10, 10, 10), new MeshBasicMaterial())
  mesh.name = name
  mesh.position.x = at
  if (look) mesh.userData.look = look
  return mesh
}
const built = (...nodes: Mesh[]) => buildPartGroup(new Group().add(...nodes), new Plane(new Vector3(0, 0, 1), 1e6), palette)
const material = (group: Group, i: number) => (group.children[i] as Mesh).material as MeshStandardMaterial

it("draws what is only shown in the gray it always had, until the design says what it is made of", () => {
  const plain = built(node("part"), node("context"))
  expect(isScene(plain)).toBe(false)
  expect(material(plain, 1).color.getHex()).toBe(palette.context)
  expect(material(plain, 1).opacity).toBe(0.9)
  const scene = built(node("part"), node("context@@1", { color: "#5fa35a" }), node("context@@2", { color: "#9cc3dc", clear: true }))
  expect(isScene(scene)).toBe(true)
  expect(scene.children[1].name).toBe("context")
  expect(material(scene, 1).color.getHex()).toBe(0x5fa35a)
  expect(material(scene, 1).transparent).toBe(false)
  expect(material(scene, 2).opacity).toBeLessThan(0.6)
})

it("leaves a clear thing clear when the rest turns solid again", () => {
  const group = built(node("color-cfd8e0-0@@0", { clear: true }), node("part@box@1"))
  const was = material(group, 0).opacity
  seeThrough(group, true)
  seeThrough(group, false)
  expect(material(group, 0).opacity).toBe(was)
  expect(material(group, 1).opacity).toBe(1)
})

it("opens a scene with all of it in view and the stage filled", () => {
  const group = built(node("part"), node("context@@1", { color: "#5fa35a" }, 60))
  group.updateMatrixWorld(true)
  const camera = new PerspectiveCamera(35, 1.4)
  const controls = { target: new Vector3(), update: () => camera.lookAt(controls.target) } as unknown as OrbitControls
  frameScene(camera, controls, group.children, new Box3().setFromObject(group))
  camera.updateMatrixWorld()
  const seen = new Box3().setFromPoints(
    (group.children as Mesh[]).flatMap((mesh) => {
      const at = mesh.geometry.getAttribute("position")
      return Array.from({ length: at.count }, (_, i) => mesh.localToWorld(new Vector3().fromBufferAttribute(at, i)).project(camera))
    })
  )
  const across = (seen.max.x - seen.min.x) / 2
  expect(across).toBeGreaterThan(0.8)
  expect(across).toBeLessThan(0.86)
  expect(seen.max.y - seen.min.y).toBeLessThan(1.6)
})

it("stands a hook up the way the engine says, on its bit of wall, and what covers it is see-through", () => {
  const box = (name: string, depth: number) => {
    const mesh = new Mesh(new BoxGeometry(60, 80, depth), new MeshBasicMaterial())
    mesh.name = name
    return mesh
  }
  const scene = new Group()
  const far = box("context", 10)
  far.geometry.translate(0, -2000, 40)
  scene.add(box("part", 6), box("context", 10), far)
  const part = buildPartGroup(scene, new Plane(new Vector3(0, 0, 1), 1e6), palette)
  // Up is +Y in the design, and the side it prints on goes to the back.
  const stands = { turn: [1, 0, 0, 0, 0, -1, 0, 1, 0], clear: true, patch: { on: "wall" as const, points: [[0, 0, -3], [50, 0, -3], [0, 60, -3]], faces: [[0, 1, 2]], color: "#64748b", share: 0.2 } }
  standUp(part, stands)
  const beside = part.children.filter((mesh) => mesh.name === "context") as Mesh<BoxGeometry, MeshStandardMaterial>[]
  expect(beside.map(({ material }) => material.opacity)).toEqual([0.4, 0.4, 0.2])
  const up = new Vector3(0, 1, 0).applyQuaternion(turnOf(stands))
  expect([up.x, up.y, up.z].map(Math.round)).toEqual([0, 0, 1])
  // Something two meters long doesn't push the hook out of the picture.
  part.updateMatrixWorld(true)
  const seen = aroundMade(part, new Box3().setFromObject(part)).getSize(new Vector3())
  expect(seen.y).toBeLessThan(160)
})

it("opens on the side its pictures are taken from", () => {
  expect(lookingFrom(ISO, null)).toBe(ISO)
  const stands = { turn: [], clear: false, from: [-0.7, -0.75, 0.6] }
  expect(lookingFrom(ISO, stands).toArray()).toEqual(stands.from)
  expect(lookingFrom(SEATED, stands).x).toBe(-SEATED.x)
})
