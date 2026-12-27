import { expect, it } from "vitest"
import { Box3, BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Plane, Vector3 } from "three"
import type { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { buildPartGroup, frameScene, isScene, palette, seeThrough } from "./scene"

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
