import { expect, it } from "vitest"
import cases from "../../../../engine/tests/tints.json"
import { BODIES, bodyTints, chosenColor, palette } from "./scene"

// The engine's pictures and steps answer the same list, in engine/tests/test_tints.py.
it.each(cases as unknown as { what: string; nodes: Record<string, string | null> }[])("$what", ({ nodes }) => {
  const names = Object.keys(nodes)
  const told = names.map((name) => {
    const [paint, part, at] = name.split("@")
    return { paint, piece: at === undefined ? undefined : { part, index: Number(at) } }
  })
  const tints = bodyTints(told)
  names.forEach((name, i) => {
    const wanted = nodes[name]
    if (wanted === null) return expect(tints[i]).toBeNull()
    const color = chosenColor(told[i].paint) ?? (/^piece-\d+-1$/.test(told[i].paint) ? palette.pieceAlt : tints[i] === null ? palette.part : BODIES[tints[i]!])
    expect(color.toString(16)).toBe(wanted)
  })
})
