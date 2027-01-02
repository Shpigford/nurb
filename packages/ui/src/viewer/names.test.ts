import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three"
import { expect, it } from "vitest"
import { partWords } from "../partNames"
import { namesOf, shortName } from "./names"

function piece(index: number, part: string, placed?: object): Mesh {
  const mesh = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
  mesh.name = "part"
  mesh.userData = { piece: { part, index }, placed: placed && [placed] }
  return mesh
}

it("says what a bought thing is, without what only a shop needs", () => {
  expect(shortName("Robot board, Cytron MOTION 2350 Pro (Adafruit 6080)")).toBe("Robot board")
  expect(shortName("Rechargeable AA battery (NiMH)")).toBe("Rechargeable AA battery")
  // A size belongs to the thing.
  expect(shortName("M3 × 8 mm Phillips pan-head self-tapping screw")).toBe("M3 × 8 mm Phillips pan-head self-tapping screw")
})

it("names each kind of piece once, and only those that are drawn", () => {
  const screw = { called: "M3 × 8 mm screw", how: "bought" }
  const group = new Group().add(piece(0, "usb_hub_mount"), piece(1, "", screw), piece(2, "", screw), piece(3, "", screw), piece(4, "lid"), piece(5, ""))
  expect([...namesOf(group, partWords)]).toEqual([["USB hub mount", [0]], ["M3 × 8 mm screw", [1, 2, 3]], ["Lid", [4]]])
  group.children[2].visible = group.children[4].visible = false
  expect([...namesOf(group, partWords)]).toEqual([["USB hub mount", [0]], ["M3 × 8 mm screw", [1, 3]]])
})
