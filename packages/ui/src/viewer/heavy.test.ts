import { describe, expect, it } from "vitest"
import { BoxGeometry, CylinderGeometry, EdgesGeometry, Mesh, Raycaster, SphereGeometry, TorusKnotGeometry, Vector3, type BufferGeometry } from "three"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"
import { edgesOf } from "./edges"
import { raycastInChunks } from "./raycast"

const shapes: Record<string, () => BufferGeometry> = {
  box: () => new BoxGeometry(10, 20, 3),
  "box without an index": () => new BoxGeometry(10, 20, 3).toNonIndexed(),
  "open cylinder": () => new CylinderGeometry(5, 7, 12, 40, 3, true),
  // Three boxes that share faces and edges, so an edge has more than two triangles round it.
  touching: () => mergeGeometries([new BoxGeometry(4, 4, 4), new BoxGeometry(4, 4, 4).translate(4, 0, 0), new BoxGeometry(4, 4, 4).translate(4, 4, 0)]),
  knot: () => new TorusKnotGeometry(20, 6, 400, 24),
}

describe("edgesOf", () => {
  it.each(Object.keys(shapes))("draws the lines three does: %s", (name) => {
    const geometry = shapes[name]()
    for (const angle of [1, 25, 60]) {
      expect(edgesOf(geometry, angle)).toEqual(new EdgesGeometry(geometry, angle).getAttribute("position")?.array ?? new Float32Array())
    }
  })
})

describe("raycastInChunks", () => {
  it("finds the same triangles as asking every one of them", () => {
    const geometry = mergeGeometries([new TorusKnotGeometry(20, 6, 400, 24), new SphereGeometry(9, 80, 60).translate(30, 0, 0), new BoxGeometry(80, 80, 1, 60, 60).translate(0, 0, -30)])
    const plain = new Mesh(geometry)
    const quick = new Mesh(geometry)
    quick.raycast = raycastInChunks
    for (const mesh of [plain, quick]) {
      mesh.position.set(3, -4, 5)
      mesh.rotation.set(0.3, 0.2, 0.1)
      mesh.updateMatrixWorld()
    }
    let hits = 0
    for (let i = 0; i < 300; i++) {
      const from = new Vector3(Math.sin(i) * 90, Math.cos(i * 1.7) * 90, Math.sin(i * 0.37) * 90)
      const ray = new Raycaster(from, new Vector3(Math.sin(i * 3) * 25, Math.cos(i * 5) * 25, 0).sub(from).normalize())
      const said = (mesh: Mesh) => ray.intersectObject(mesh).map(({ faceIndex, distance }) => [faceIndex, distance])
      const all = said(plain)
      hits += all.length
      expect(said(quick)).toEqual(all)
    }
    expect(hits).toBeGreaterThan(300)
    expect(geometry.drawRange).toEqual({ start: 0, count: Infinity })
  })
})
