import { readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { Mesh, Raycaster, Vector3 } from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { expect, it } from "vitest"
import { spotText } from "./spot"

const golden = resolve(dirname(fileURLToPath(import.meta.url)), "../../../engine/tests/golden")
type Vec3 = [number, number, number]

// The phone points at a part with code of its own (ios/nurb/Part/Spot.swift), and its test
// reads the same file. This is the desktop's half: a click's ray, as ViewerIsland casts it.
it("names the spots that the phone's test expects", async () => {
  const file = readFileSync(resolve(golden, "part.glb"))
  const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, "")
  const meshes: Mesh[] = []
  scene.updateMatrixWorld(true)
  scene.traverse((o) => void ((o as Mesh).isMesh && o.name !== "context" && meshes.push(o as Mesh)))
  const expected = JSON.parse(readFileSync(resolve(golden, "spots.json"), "utf8")) as { from: Vec3; to: Vec3; spot: string | null }[]
  const said = expected.map(({ from, to }) => {
    const eye = new Vector3(...from)
    const hit = new Raycaster(eye, new Vector3(...to).sub(eye).normalize()).intersectObjects(meshes, false)[0]
    if (!hit?.face) return { from, to, spot: null }
    const at = hit.object.worldToLocal(hit.point.clone())
    const n = hit.face.normal
    return { from, to, spot: spotText([at.x, at.y, at.z], [n.x, n.y, n.z]) }
  })
  expect(said).toEqual(expected)
})
