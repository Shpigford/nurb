import { BoxGeometry, Group, Mesh, Plane, Vector3 } from "three"
import { expect, it } from "vitest"
import cases from "../../../../engine/tests/tints.json"
import { bodyColor, buildPartGroup, palette } from "./scene"

type Said = { surface: number; color: string | null; bought?: boolean }

// The engine's pictures, steps and phones answer the same list, in engine/tests/test_tints.py.
it.each(cases as unknown as { what: string; nodes: Record<string, Said> }[])("$what", ({ nodes }) => {
  const source = new Group()
  for (const [name, { surface, bought }] of Object.entries(nodes)) {
    const side = Math.sqrt(surface / 6)
    const mesh = new Mesh(new BoxGeometry(side, side, side))
    mesh.name = name
    mesh.userData.placed = [{ faces: 12, ...(bought ? { how: "bought" } : {}) }]
    source.add(mesh)
  }
  const group = buildPartGroup(source, new Plane(new Vector3(0, 0, -1), 1e6), palette)
  expect(group.children.map((mesh) => bodyColor(mesh as Mesh)?.toString(16) ?? null)).toEqual(Object.values(nodes).map(({ color }) => color))
})
