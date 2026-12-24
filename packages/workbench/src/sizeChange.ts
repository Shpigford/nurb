import type { BuildStats, Param, Params, SizeChange } from "@nurb/ui"
import type { SizeHandle } from "./sizeHandles"

const AXES = ["x", "y", "z"] as const
/** The engine rounds the box to 0.01 mm; the same hair `sizeHandles` allows. */
const SAME_MM = 0.02
const same = (a: number, b: number) => Math.abs(a - b) <= SAME_MM
/** Names of the part's own size. A `rib_width` as long as the part is a coincidence until a build says otherwise. */
const WHOLE = /^(overall_|outer_|total_)?(width|depth|height|length|thickness|diameter)$/

export const changedParams = (params: Param[], values: Params, built: Params): Param[] =>
  params.filter((p) => (values[p.name] ?? p.default) !== (built[p.name] ?? p.default))

/**
 * Where the sizes on the sliders will put the part the stage shows, which was built at
 * `built`. Null when nothing changed, or when any changed value moves something nobody has
 * checked: half a preview would be a guess about the other half.
 *
 * Three things are known. The engine matched a flat side or a hole to its parameter on the
 * finished solid (`face_controls`, `hole_controls`). A size that is the part's whole extent
 * along one axis (`handles`) moves that axis of its box, unless the part is as long along
 * another. That one is read from its name until a build has shown it (`shown`), either way.
 */
export function sizeChange({ params, values, built, box, stats, handles, shown }: {
  params: Param[]
  values: Params
  built: Params
  box: [number, number, number] | null | undefined
  stats: BuildStats | null
  handles: SizeHandle[]
  shown?: Map<string, boolean>
}): SizeChange | null {
  const changed = changedParams(params, values, built)
  if (!changed.length) return null
  const change: Required<SizeChange> = { outline: {}, sides: [], holes: [] }
  for (const p of changed) {
    const [was, now] = [built[p.name] ?? p.default, values[p.name] ?? p.default]
    if (typeof was !== "number" || typeof now !== "number" || was <= 0) return null
    const [from, to] = [was * (p.mm ?? 1), now * (p.mm ?? 1)]
    const holes = stats?.hole_controls?.filter((h) => h.param === p.name) ?? []
    const faces = stats?.face_controls?.filter((f) => f.param === p.name) ?? []
    const handle = handles.find((h) => h.param.name === p.name)
    const taken = handles.filter((h) => h !== handle).map((h) => h.axis)
    const alone = AXES.filter((axis, i) => box && !taken.includes(axis) && same(box[i], from)).length === 1
    if (holes.length) {
      // The parameter can be the hole's radius.
      change.holes.push(...holes.map((hole) => ({ hole, diameter: hole.diameter + (to - from) * Math.round(hole.diameter / from) })))
    } else if (faces.length) {
      // Each end of a plain box moves by half, from its middle, and the box stands on the bed again.
      const outer = faces.every((f) => !f.position && Math.abs(f.travel) === 0.5)
      if (outer) for (const face of faces) change.outline[AXES[face.axis]] = to
      else change.sides.push(...faces.map((face) => ({ face, by: to - from })))
    } else if (handle && alone && (shown?.get(p.name) ?? WHOLE.test(p.name))) {
      change.outline[handle.axis] = to
    } else return null
  }
  return {
    ...(Object.keys(change.outline).length ? { outline: change.outline } : {}),
    ...(change.sides.length ? { sides: change.sides } : {}),
    ...(change.holes.length ? { holes: change.holes } : {}),
  }
}

/** What two builds one size apart showed: whether that size is the box along one axis and nothing else of it. */
export function shows(
  params: Param[],
  was: { box: [number, number, number]; values: Params },
  now: { box: [number, number, number]; values: Params }
): [string, boolean] | null {
  const changed = changedParams(params, now.values, was.values)
  if (changed.length !== 1) return null
  const { name, default: declared, mm = 1 } = changed[0]
  const from = ((was.values[name] ?? declared) as number) * mm
  const to = ((now.values[name] ?? declared) as number) * mm
  const moved = was.box.flatMap((size, i) => (same(size, now.box[i]) ? [] : [i]))
  return [name, moved.length === 1 && same(was.box[moved[0]], from) && same(now.box[moved[0]], to)]
}
