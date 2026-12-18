import { useCallback, useEffect, useRef, useState } from "react"
import { Button, ParamSlider } from "@nurb/ui"
import { ApiError, applySettings, getSystem, type ProjectSystem } from "./api"
import { useLive } from "./live"

export function useSystem(projectId: string) {
  const [system, setSystem] = useState<ProjectSystem>()
  const [failure, setFailure] = useState("")
  const seq = useRef(0)
  const fail = (e: unknown) => setFailure(e instanceof Error ? e.message : String(e))
  const settled = (next: ProjectSystem) => {
    seq.current++
    setSystem(next)
    setFailure("")
  }
  const load = useCallback(() => {
    const id = ++seq.current
    getSystem(projectId).then(next => {
      if (seq.current === id) setSystem(next)
    }).catch(e => { if (seq.current === id) fail(e) })
  }, [projectId])
  useEffect(load, [load])
  useLive(event => {
    if (event.kind === "project" || event.kind === "workshop" || (event.kind === "part" && event.project_id === projectId)) load()
  })
  return { system, failure, settled, fail }
}

export function SettingsDialog({ projectId, close }: { projectId: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { system, failure, settled } = useSystem(projectId)
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} aria-label="Shared settings" onClose={close}
    className="panel m-auto max-h-[92vh] w-[640px] max-w-[94vw] overflow-auto p-0 text-ink backdrop:bg-scrim/50">
    <header className="flex items-center justify-between border-b border-line-soft px-7 py-3">
      <span className="mono-label text-muted">Project</span>
      <Button variant="outline" onClick={close}>Close</Button>
    </header>
    {failure && <p role="alert" className="p-5 text-fail">{failure}</p>}
    {system ? <SharedSettings projectId={projectId} system={system} settled={settled} />
      : !failure && <p role="status" className="p-5">Loading settings…</p>}
  </dialog>
}

const partsLabel = (n: number) => n === 1 ? "1 part" : `${n} parts`

type Setting = ProjectSystem["files"][number]["settings"][number]
type Saved = NonNullable<ProjectSystem["undo"]>

// Counts and ratios have no length unit. A fit needs finer control than a large dimension.
function unit(name: string) {
  if (/(^|_)(ANGLE|DEGREES)$/.test(name)) return "°"
  return /(^|_)(MM|WIDTH|HEIGHT|LENGTH|DEPTH|WALL|THICKNESS|RADIUS|DIAMETER|PITCH|GAP|MARGIN|CLEARANCE|OFFSET|SPACING|CHAMFER|FILLET)$/.test(name) ? "mm" : ""
}

function slider({ name, kind, value }: Setting) {
  const param = { name, kind, default: value }
  if (kind !== "float" || unit(name) !== "mm" || Math.abs(value) > 1) return param
  const step = Math.abs(value) < 0.1 && value !== 0 ? 0.001 : 0.01
  const half = Math.max(step, Math.round(Math.abs(value || 0.2) / (2 * step)) * step)
  return { ...param, min: +(value - half).toFixed(6), max: +(value + half).toFixed(6), step }
}

function dimension(name: string, value: number) {
  return `${value} ${unit(name)}`.trim()
}

function title(name: string) {
  return name[0].toUpperCase() + name.slice(1).toLowerCase().replace(/_/g, " ")
}

function summary(group: Saved, undone: boolean) {
  const changes = group.changes?.map(({ file, name, before, value }) => {
    const label = group.changes.some(c => c.name === name && c.file !== file) ? `${title(file)} · ${title(name)}` : title(name)
    return undone ? `${label} back to ${dimension(name, before)}` : `${label} ${before} → ${dimension(name, value)}`
  })
  const action = changes?.join(" · ") || (undone ? "Shared changes undone" : "Shared changes saved")
  return undone ? `${action}.` : `${action}. Checked ${partsLabel(group.count)}.`
}

export function SharedSettings({ projectId, system, settled }: {
  projectId: string
  system: ProjectSystem
  settled: (next: ProjectSystem) => void
}) {
  const [draft, setDraft] = useState<Record<string, number>>({})
  const [base, setBase] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Error>()
  const [undone, setUndone] = useState<{ version?: string; group: Saved }>()
  const files = system.files.filter(f => f.settings.length && f.used_by.length).sort((a, b) => b.used_by.length - a.used_by.length)
  const changes = Object.entries(draft).map(([key, value]) => {
    const [file, name] = key.split(".")
    return { file, name, value }
  })
  const count = new Set(files.filter(f => changes.some(c => c.file === f.name)).flatMap(f => f.used_by)).size
  const dirty = changes.length > 0
  const stale = dirty && base !== system.version
  const reset = () => { setDraft({}); setError(undefined) }
  const apply = async (undo?: string) => {
    if (busy || stale || !system.version) return
    setBusy(true)
    setError(undefined)
    try {
      const next = await applySettings(projectId, system.version, undo ? { undo } : { changes })
      settled(next)
      reset()
      setUndone(undo && system.undo ? { version: next.version, group: system.undo } : undefined)
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)))
    } finally {
      setBusy(false)
    }
  }
  const last = system.undo
  const total = new Set(files.flatMap(f => f.used_by)).size
  const common = files.every(f => f.used_by.length === total) ? total : 0
  const blocker = error instanceof ApiError ? error.blocker : undefined
  const attempted = changes.map(c => `${title(c.name)} ${dimension(c.name, c.value)}`).join(" · ") || "Undo"
  const status = busy ? "Checking parts and saved variants…"
    : !system.version ? "Update the computer running nurb to change these settings."
    : !dirty && last ? summary(last, false)
    : !dirty && undone && undone.version === system.version ? summary(undone.group, true)
    : !files.length ? "Ask the agent to describe the shared sizes you want to adjust."
    : `${common > 1 ? `All ${common} parts and their saved variants` : "Every affected part and saved variant"} must pass before saving.`
  return <section className="flex flex-col gap-3.5 px-7 py-5.5">
    <div className="flex flex-col gap-1">
      <h2 className="font-display text-[17px] leading-[22px] tracking-tight text-ink">Shared settings</h2>
      <div className="flex items-baseline gap-3">
        <p className="min-w-0 flex-1 text-[13.5px] leading-[18px] text-muted" role="status">{status}</p>
        {!dirty && last && <Button variant="ghost" className="-mr-3" disabled={busy} onClick={() => void apply(last.id)}>Undo</Button>}
      </div>
    </div>
    {files.map(file => <fieldset disabled={busy || stale || !system.version} key={file.name} className="min-w-0">
      {files.length > 1 && <legend className="mono-caption mb-2 uppercase text-faint">{file.name}{!common && ` · ${partsLabel(file.used_by.length)}`}</legend>}
      <div className="-mx-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,255px),1fr))] gap-x-2 gap-y-3">
        {file.settings.map(setting => {
          const key = `${file.name}.${setting.name}`
          const invalid = !!blocker && key in draft
          return <div key={key} className={`flex min-w-0 flex-col gap-1 ${invalid ? "rounded-content bg-fail-wash" : ""}`}>
            <ParamSlider id={`setting-${key}`} param={slider(setting)} unit={unit(setting.name)} invalid={invalid}
              value={draft[key] ?? setting.value} dirty={key in draft} restLabel=""
              onValue={value => {
                if (!dirty) setBase(system.version)
                setError(undefined)
                setDraft(current => {
                  const next = { ...current }
                  if (value === setting.value) delete next[key]
                  else next[key] = value
                  return next
                })
              }} />
            <p className="px-4 text-xs leading-4 text-muted">
              {[setting.note, key in draft && `Saved ${dimension(setting.name, setting.value)}`].filter(Boolean).join(" · ")}
            </p>
          </div>
        })}
      </div>
    </fieldset>)}
    {(dirty || error) && <div className="chrome sticky bottom-3 z-10 -mx-2 flex flex-wrap items-center gap-x-1 gap-y-2 rounded-content bg-surface p-2 shadow-[var(--shadow-panel)]">
      {(error || stale) && <div role="alert" className="w-full px-1 text-sm text-fail">
        {stale ? "The project changed. Reset to see the latest settings." : blocker ? <>
          <p className="font-medium">{attempted} failed for {blocker.part}. Nothing saved.</p>
          <p className="mt-1 text-ink-soft">{blocker.reason}</p>
        </> : error?.message}
      </div>}
      {dirty && <>
        <span className="mono-label mr-auto whitespace-nowrap pl-1 text-muted">{changes.length} {changes.length === 1 ? "change" : "changes"}</span>
        <Button variant="ghost" disabled={busy} onClick={reset}>Reset</Button>
        <Button variant="ink" disabled={busy || stale} onClick={() => void apply()}>
          {busy ? "Checking…" : `Apply to ${partsLabel(count)}`}
        </Button>
      </>}
    </div>}
  </section>
}
