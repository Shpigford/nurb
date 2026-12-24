import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button, formatBbox, PanelStrip, rev, ViewerIsland, type CameraState } from "@nurb/ui"
import { compareRevisions, type RevisionComparison } from "./api"
import type { useRevisionHistory } from "./History"

type History = ReturnType<typeof useRevisionHistory>
type Layer = "before" | "changes" | "after"

// Enter the panel without putting Escape inside the native picker.
function focusPanel(panel: HTMLElement | null) {
  panel?.focus()
}

export function RevisionCompare({ partId, view, current, unit, history, camera, strip }: {
  partId: string
  view: NonNullable<History["viewing"]>
  current: number
  /** What the sizes are said in: mm unless it says inches. */
  unit?: "in"
  history: History
  camera: CameraState | null
  /** The project's strip, at the top of the stage. */
  strip?: ReactNode
}) {
  const free = useRef<HTMLDivElement>(null)
  const [other, setOther] = useState(view.targets[0])
  const [data, setData] = useState<RevisionComparison>()
  const [error, setError] = useState("")
  const [layer, setLayer] = useState<Layer>("changes")

  useEffect(() => {
    let live = true
    compareRevisions(partId, view.id, other.id).then((result) => {
      if (!live) return
      setLayer(result.added ? "changes" : "before")
      setData(result)
    }, (failure: Error) => live && setError(failure.message))
    return () => { live = false }
  }, [partId, view.id, other])

  const from = rev(view.revision).toLowerCase()
  const to = rev(other.revision).toLowerCase()
  const live = rev(current).toLowerCase()
  return (
    <div className="flex min-w-0 flex-1 gap-4 max-md:flex-col">
      <div ref={free} className="relative flex min-h-0 min-w-0 flex-1">
        {data && !error ? (
          // The whole window, under the header and the panel, the same as the part's page.
          <div className="fixed inset-0 z-0">
            <ViewerIsland free={free} glbUrl={null} camera={camera} viewCube
              comparison={{ glb: data.glb, layer, failed: () => setError("Couldn’t draw these shapes. Choose another revision.") }} />
          </div>
        ) : null}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col *:pointer-events-auto">{strip}</div>
      </div>
      <aside ref={focusPanel} tabIndex={-1} aria-label="Compare revisions"
        className="panel z-10 flex w-[320px] flex-col overflow-hidden outline-none max-md:h-[55%] max-md:w-full">
        <PanelStrip label="Compare" inset={14} />
        <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4 text-[14px] text-ink">
          <label className="flex items-center justify-between gap-2">
            Compare {from} with
            <select className="rounded border border-line bg-ground p-1.5" value={other.id} disabled={history.restoring}
              onChange={(e) => {
                setData(undefined)
                setError("")
                setOther(view.targets[e.target.selectedIndex])
              }}>
              {view.targets.map((r) => <option key={r.id} value={r.id}>{rev(r.revision)}{r.current ? " · current" : ""}</option>)}
            </select>
          </label>
          {error ? <p role="alert">{error}</p> : !data ? <p role="status">Comparing saved shapes…</p> : (
            <>
              <div className="flex rounded-[5px] bg-raised p-1" role="group" aria-label="Show geometry">
                {(["before", "changes", "after"] as const).map((mode) =>
                  mode === "changes" && !data.added ? null : (
                    <button type="button" key={mode} aria-pressed={mode === layer} onClick={() => setLayer(mode)}
                      className="min-h-8 flex-1 rounded font-medium hover:text-accent-ink aria-pressed:bg-ground aria-pressed:text-accent-ink">
                      {mode === "before" ? from : mode === "changes" ? "Changes" : to}
                    </button>
                  ))}
              </div>
              <Differences data={data} unit={unit} history={history} from={from} to={to} current={other.current} />
            </>
          )}
          {history.error ? <p role="alert" className="text-fail">{history.error}</p> : null}
        </div>
        <div ref={history.banner} className="flex flex-col gap-2 border-t border-line p-3">
          <p className="text-[13px] leading-5 text-ink-soft">
            Restoring creates a new revision.<br />The current {live} stays in History.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="md" className="grow" disabled={history.restoring} onClick={history.back}>
              Back to {live}
            </Button>
            <Button variant="accent" size="md" className="grow" disabled={history.restoring} onClick={() => void history.restore()}>
              {history.restoring ? "Restoring…" : `Restore all of ${from}`}
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}

const mm = (n: number) => Number(n.toFixed(2))
const size = (v: number[], unit?: "in") => (unit ? formatBbox(v, unit) : v.map(mm).join(" × "))

function Differences({ data, unit, history, from, to, current }: {
  data: RevisionComparison
  unit?: "in"
  history: History
  from: string
  to: string
  current: boolean
}) {
  const { before, after, comparison_key } = data
  const changed = Object.keys(before.values)
    .filter((k) => k in after.values && before.values[k] !== after.values[k])
    .sort((a, b) => Number(b in data.restorable) - Number(a in data.restorable))
  const single = before.holes.length === 1 && after.holes.length === 1
  const center = single ? before.holes[0].center : []
  const moved = center.flatMap((v, i) => v !== after.holes[0].center[i] ? [i] : [])
  const [axis] = moved
  // Collapse a direct offset only when it accounts for the entire move.
  const offset = moved.length === 1 && changed.find((k) =>
    /(^|_)offset($|_)/.test(k) && before.values[k] === center[axis] && after.values[k] === after.holes[0].center[axis]
  )
  const diameter = single && changed.find((k) =>
    /(^|_)diameter($|_)/.test(k) && before.values[k] === before.holes[0].diameter && after.values[k] === after.holes[0].diameter
  )
  return (
    <div className="flex flex-col gap-3" aria-live="polite">
      {changed.map((name) => {
        const value = data.restorable[name]
        const label = name === offset ? `Hole center ${"XYZ"[axis]}` : name.replace(/_/g, " ")
        return (
          <div key={name} className="flex flex-wrap items-center gap-2 [overflow-wrap:anywhere]">
            <span className="mr-auto">{label}</span>
            <span className="mono-value">{String(before.values[name])} → {String(after.values[name])}{value != null || name === offset || name === diameter ? " mm" : ""}</span>
            {value != null && comparison_key ? (
              <Button variant="outline" size="sm" disabled={history.restoring} aria-label={`Restore ${value} mm for ${label} on the current revision`}
                onClick={() => void history.restore({ parameter: name, comparison_key })}>Restore {value} mm</Button>
            ) : null}
          </div>
        )
      })}
      {single && before.holes[0].diameter !== after.holes[0].diameter && !comparison_key && !diameter ? (
        <p>Hole diameter<br /><span className="mono-value">{mm(before.holes[0].diameter)} → {mm(after.holes[0].diameter)} mm</span></p>
      ) : null}
      {moved.length > 0 && !offset ? (
        <p>Hole center (X, Y, Z) in mm<br /><span className="mono-value">{center.map(mm).join(", ")} → {after.holes[0].center.map(mm).join(", ")}</span></p>
      ) : null}
      {changed.length ? (
        <p className="text-[13px] leading-5 text-ink-soft">
          {current ? "Only independent hole diameters can be restored separately." : "Compare with the current revision to restore an independent hole diameter."}
        </p>
      ) : null}
      {data.removed && data.added ? (
        <>
          <p className="border-t border-line pt-3">Approximate material change</p>
          {([[from, "#e87833", data.removed], [to, "#168da3", data.added]] as const).map(([label, color, change]) => (
            <div key={label} className="flex items-center gap-2">
              <span className="size-3 rounded-sm" style={{ backgroundColor: color }} />
              Only in {label}
              <span className="mono-value ml-auto">{change.mm3 > 0 && change.mm3 < 0.5 ? "<1" : Math.round(change.mm3).toLocaleString()} mm³</span>
            </div>
          ))}
        </>
      ) : <p>These shapes can be viewed separately. Material changes couldn’t be measured.</p>}
      {before.size_mm && after.size_mm && size(before.size_mm, unit) !== size(after.size_mm, unit) ? (
        <p>Size in {unit ? "inches" : "mm"}<br /><span className="mono-value">{size(before.size_mm, unit)} → {size(after.size_mm, unit)}</span></p>
      ) : null}
    </div>
  )
}
