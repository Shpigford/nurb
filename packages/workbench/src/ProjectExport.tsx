import { useEffect, useRef, useState } from "react"
import { Button } from "@nurb/ui"
import { addPrinter, estimateProjectFile, exportOptions, fetchPrinters, nothingPrints, type ExportOptions, type ExportProposal, type ExportSettings, type Part, type ProjectFile, type Workshop } from "./api"
import { spokenName } from "./cards"
import ExportPrompt, { outdated } from "./ExportPrompt"
import ExportSetup, { control, forPrinter, readLocal, summary } from "./ExportSetup"
import { browserDestination, filesFor, fileStem, runExport, signature, type ChooseDestination } from "./projectFiles"

export interface ExportActions {
  dragRegion?: boolean
  suggest?: (input: unknown) => Promise<unknown>
  choose?: ChooseDestination
  save: (name: string, blob: Blob) => Promise<unknown>
  manage?: () => void
  plate: () => void
}

type SavedSetup = Omit<ExportProposal, "summary"> & { defaults: ExportSettings; combined: boolean }

type Props = ExportActions & {
  id: string
  folder: string
  parts: Part[]
  includePieces: boolean
  close: () => void
}

export default function ProjectExport(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [options, setOptions] = useState<ExportOptions>()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    dialog.current?.showModal()
    exportOptions(props.id).then(setOptions).catch(e => setError(e.message))
  }, [props.id])

  // The modal backdrop takes hits over the window bar and targets the dialog itself.
  return <dialog ref={dialog} data-tauri-drag-region={props.dragRegion} aria-label="Export project" onCancel={e => {
    e.preventDefault()
    if (!busy) props.close()
  }} className="panel m-auto max-h-[92vh] flex-col open:flex w-[790px] max-w-[94vw] overflow-auto p-0 text-ink backdrop:bg-scrim/50">
    <header data-tauri-drag-region={props.dragRegion ? "deep" : undefined} className="flex items-center gap-3 border-b border-line-soft px-5 py-4">
      <h2 className="min-w-0 flex-1 truncate font-display text-lg font-bold">Export {props.folder}</h2>
      {nothingPrints(props.parts) ? null : <Button variant="ghost" disabled={busy} onClick={props.plate}>Print plate</Button>}
      <Button variant="outline" disabled={busy} onClick={props.close}>Close</Button>
    </header>
    {options ? <Editor {...props} options={options} refresh={setOptions} busy={busy} setBusy={setBusy} />
      : <p className="p-5" role="status">{error || (nothingPrints(props.parts) ? "Loading…" : "Loading printers…")}</p>}
  </dialog>
}

function Editor({ id, folder, parts, includePieces, options, refresh, suggest, manage, choose, save, close, busy, setBusy }: Props & {
  options: ExportOptions; refresh: (o: ExportOptions) => void; busy: boolean; setBusy: (busy: boolean) => void
}) {
  // The engine has no print file for a design with nothing to print.
  const unprinted = nothingPrints(parts)
  const [format, setFormat] = useState<ProjectFile["format"]>(unprinted ? "step" : "3mf")
  const written = parts.filter(p => p.revision_id)
  const settingsKey = "nurb.export.settings." + id
  const [previous] = useState(() => {
    const last = readLocal<SavedSetup | null>(settingsKey, null)
    if (!last?.revisions || !last.settings || JSON.stringify(last.defaults) !== JSON.stringify(options.defaults) || outdated(last, written)) return
    const { printer, nozzle } = last.settings
    if (options.printers[printer]?.nozzles.includes(nozzle)) return last
  })
  const [combine, setCombine] = useState(previous?.combined ?? false)
  const [pieces, setPieces] = useState(includePieces)
  const [variants, setVariants] = useState(false)
  const [changed, setChanged] = useState(false)
  const [excluded, setExcluded] = useState<string[]>([])
  const [settings, setSettings] = useState(() => previous?.settings ?? forPrinter(options, options.defaults.printer))
  const [overrides, setOverrides] = useState<ExportProposal["overrides"]>(previous?.overrides ?? {})
  const [text, setText] = useState("")
  const [pending, setPending] = useState(false)
  const [applied, setApplied] = useState<{ proposal: ExportProposal; undo: () => void }>()
  const [editing, setEditing] = useState("")
  const [workshop, setWorkshop] = useState<Workshop>()
  const [status, setStatus] = useState("")
  const [estimate, setEstimate] = useState<{ key: string; text: string }>()
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  const historyKey = "nurb.export.history." + id
  const [history, setHistory] = useState(() => readLocal<Record<string, string>>(historyKey, {}))
  const is3mf = format === "3mf"
  const combined = is3mf && combine
  const printing = is3mf && !!settings.printer
  const visible = written.filter(p => pieces || !p.assembly)
  const setup = (part: Part) => {
    if (!printing) return undefined
    const override = combined ? undefined : overrides[part.name]
    if (!override) return settings
    const next = { ...settings, ...override }
    if (!next.supports) delete next.support_regions
    const machineChanged = next.printer !== settings.printer || next.nozzle !== settings.nozzle
    if (machineChanged) next.process = override.process
    if (machineChanged || next.material !== settings.material) next.filament = override.filament
    return next
  }
  const rows = visible.flatMap(part => {
    const effective = setup(part)
    const stamp = signature(part, parts, effective)
    const names = [undefined, ...(variants ? (part.variants ?? []).map(v => v.name) : [])]
    return names.map(variant => ({
      part, variant, settings: effective, stamp, key: JSON.stringify([part.id, variant, format]),
    }))
  }).filter(row => combined || !changed || history[row.key] !== row.stamp)
  const selected = rows.filter(row => !excluded.includes(row.key))
  const jobs = filesFor(selected, format, combined, folder, options.printers)
  const proposal = options.proposal
  const stale = applied && outdated(applied.proposal, written)
  const locked = busy || pending
  const targets = [...new Set(selected.map(row => row.part))]
  const apply = (plan: ExportProposal, fromChat = false) => {
    setApplied({ proposal: plan, undo: () => {
      setSettings(settings)
      setOverrides(overrides)
      setCombine(combine)
      setApplied(undefined)
      setStatus("")
    } })
    setStatus("")
    setEditing("")
    setSettings(plan.settings)
    if (fromChat) {
      setOverrides(plan.overrides)
      setCombine(false)
    } else if (!combined) {
      const next = { ...overrides }
      for (const part of targets) delete next[part.name]
      setOverrides({ ...next, ...plan.overrides })
    }
  }
  const edit = printing && !combined && visible.find(p => p.id === editing)
  const invalid = (printing && stale) || selected.some(({ settings: s }) => s && !options.printers[s.printer]?.nozzles.includes(s.nozzle))
  const canExport = !locked && !(is3mf && text.trim()) && jobs.length > 0 && !invalid && (!combined || printing)
  const toggle = (key: string, checked: boolean) =>
    setExcluded(previous => checked ? previous.filter(k => k !== key) : [...previous, key])

  const estimateKey = JSON.stringify([jobs, selected.map(row => row.part.build?.id)])
  const start = async (price = false) => {
    const abort = new AbortController()
    controller.current = abort
    setBusy(true)
    setStatus("")
    try {
      if (price) {
        let seconds = 0, grams = 0
        for (const [i, job] of jobs.entries()) {
          setStatus(`Estimating ${i + 1} / ${jobs.length} · ${job.name}`)
          const result = await estimateProjectFile(id, job.file, abort.signal)
          seconds += result.seconds
          grams += result.grams
        }
        const minutes = Math.ceil(seconds / 60)
        setEstimate({ key: estimateKey, text: `Estimated print time · ${Math.floor(minutes / 60)} h ${minutes % 60} min · ${Math.ceil(grams)} g` })
        setStatus("")
        return
      }
      const destination = choose ? await choose(fileStem(folder)) : browserDestination(folder, save)
      if (!destination) return
      const next = { ...history }
      let savedFiles = 0
      setStatus(await runExport(id, jobs, destination, abort.signal, setStatus, saved => {
        Object.assign(next, saved)
        setHistory({ ...next })
        savedFiles += combined ? 1 : Object.keys(saved).length
        try { localStorage.setItem(historyKey, JSON.stringify(next)) } catch { /* Session only. */ }
      }, !!choose))
      if (printing && savedFiles === jobs.length) {
        const revisions = Object.fromEntries(written.map(p => [p.name, p.revision_id]))
        const setup = { defaults: options.defaults, settings, overrides: combined ? {} : overrides, combined, revisions }
        try { localStorage.setItem(settingsKey, JSON.stringify(setup)) } catch { /* Session only. */ }
      }
    } catch (e) {
      setStatus(abort.signal.aborted ? "Stopped." : String(e))
    } finally {
      setBusy(false)
      controller.current = null
    }
  }

  return <>
    {is3mf && suggest && <ExportPrompt id={id} options={options} settings={settings} overrides={overrides}
      text={text} setText={setText} combined={combined} parts={targets} busy={busy} pending={pending} setPending={setPending}
      suggest={suggest} apply={apply} />}
    {is3mf && applied && !pending ? <div className="flex items-center gap-3 px-5 pt-2 text-xs">
      <span className={stale ? "text-warn" : "text-muted"} role="status">
        {stale ? "Parts changed. Undo or describe the settings again." : applied.proposal.summary}
      </span>
      <button type="button" disabled={busy} className="shrink-0 text-accent" onClick={applied.undo}>Undo</button>
    </div> : is3mf && !applied && proposal && !outdated(proposal, written) && !pending ?
      <button type="button" disabled={busy} className="mx-5 mt-2 text-left text-xs text-accent"
        onClick={() => apply(proposal, true)}>Use chat suggestion · {proposal.summary}</button> : null}
    <form className="flex min-h-0 flex-col" onSubmit={e => { e.preventDefault(); if (canExport) void start() }}>
    <div className="min-h-0 overflow-y-auto">
    <fieldset disabled={locked} className="grid min-w-0 text-xs accent-accent sm:grid-cols-[1.1fr_1fr]">
      <section className="flex min-w-0 flex-col gap-3 border-r border-line-soft p-5">
        <div className="flex items-center justify-between">
          <span className="text-label text-muted">Parts · {selected.length} of {rows.length}</span>
          <button type="button" className="text-accent" onClick={() => setExcluded(selected.length ? rows.map(r => r.key) : [])}>
            {selected.length ? "Clear selection" : "Select all"}
          </button>
        </div>
        {written.some(p => p.assembly) && <label><input type="checkbox" checked={pieces} onChange={e => setPieces(e.target.checked)} /> Include assembly pieces separately</label>}
        {written.some(p => p.variants?.length) && <label><input type="checkbox" checked={variants} onChange={e => setVariants(e.target.checked)} /> Include saved variants</label>}
        {!combined && <label><input type="checkbox" checked={changed} onChange={e => setChanged(e.target.checked)} /> Only new or changed since last export</label>}
        {written.length < parts.length && <p className="text-muted">{parts.length - written.length} drafts omitted</p>}
        <div className="max-h-[43vh] min-h-24 flex-1 overflow-auto border-y border-line-soft">
          {!rows.length && <p className="py-4 text-muted">No matching parts.</p>}
          {rows.map(({ key, part, variant, settings: s }) => {
            const machine = s && options.printers[s.printer]
            const box = !variant && !part.uses?.length && !Object.keys(part.overrides).length && !part.build?.stale && part.build?.stats.bbox
            const big = machine && box && box.some((n, i) => n > machine.bed[i] + 0.001)
            const override = printing && !combined && overrides[part.name]
            return <div key={key} className="flex items-center gap-2 border-b border-line-soft py-2 last:border-0">
              <label className="flex min-w-0 flex-1 items-center gap-2">
                <input type="checkbox" checked={!excluded.includes(key)} onChange={e => toggle(key, e.target.checked)} />
                <span className="min-w-0 break-words">
                  {spokenName(part)}{variant && " · " + variant}
                  {override && <span className="block text-accent">{summary(override, options)}</span>}
                  {part.material && s && part.material !== s.material && <span className="block text-warn">Design uses {part.material.toUpperCase()}</span>}
                  {big && <span className="block text-warn">Check fit on {machine.name}</span>}
                </span>
              </label>
              {printing && !combined && <button type="button" className="shrink-0 text-muted hover:text-accent"
                aria-label={"Settings for " + spokenName(part)} onClick={() => setEditing(part.id)}>Settings</button>}
            </div>
          })}
        </div>
        <p className="text-muted">Default dimensions for each part. Saved variants get their own files unless combined.</p>
      </section>
      <section className="flex min-w-0 flex-col gap-3 p-5">
        <div className="flex items-center justify-between">
          <span className="text-label text-muted">{edit ? spokenName(edit) : "Files"}</span>
          {edit && <button type="button" className="text-accent" onClick={() => setEditing("")}>All parts</button>}
        </div>
        {!edit && <div className="flex gap-2">
          <select className={control} aria-label="File format" value={format} onChange={e => setFormat(e.target.value as ProjectFile["format"])}>
            {!unprinted && <><option value="3mf">3MF</option><option value="stl">STL</option></>}<option value="step">STEP</option>
          </select>
          {is3mf && <select className={control} aria-label="File grouping" value={combined ? "one" : "each"} onChange={e => setCombine(e.target.value === "one")}>
            <option value="each">One per part</option><option value="one">Combined</option>
          </select>}
        </div>}
        {is3mf ? <>
          {combined && <p className="text-muted">One setup for all parts. Bambu Studio or OrcaSlicer arranges the file. Individual overrides are off.</p>}
          {edit && <button type="button" className="text-left text-accent" onClick={() => {
            const next = { ...overrides }
            delete next[edit.name]
            setOverrides(next)
            setEditing("")
          }}>Use shared settings for this part and its variants</button>}
          <div className="grid grid-cols-2 gap-2 text-muted">
            <ExportSetup options={options} individual={!!edit} key={edit ? edit.id : "all"}
              value={edit ? setup(edit)! : settings} change={next => {
                if (edit) setOverrides({ ...overrides, [edit.name]: next })
                else setSettings(next)
              }} />
          </div>
          {selected.some(row => row.settings?.brim === "none") && <p className="text-warn">
            With no brim, corners may lift and tall parts may tip. Nurb won’t add one automatically.
          </p>}
          {!edit && <div className="flex justify-between">
            <button type="button" className="text-accent" onClick={() => fetchPrinters().then(setWorkshop).catch(e => setStatus(e.message))}>+ Add printer</button>
            {manage && <button type="button" onClick={() => { close(); manage() }}>Manage printers</button>}
          </div>}
          {workshop && <select aria-label="Add printer" className={control} value="" onChange={async e => {
            try {
              await addPrinter(e.target.value)
              const next = await exportOptions(id)
              refresh(next)
              setSettings(forPrinter(next, Object.keys(next.printers).find(k => !options.printers[k]) ?? next.defaults.printer))
              setWorkshop(undefined)
            } catch (e) { setStatus(String(e)) }
          }}>
            <option value="" disabled>Choose a printer to add</option>
            {workshop.catalogue.filter(m => !options.printers[m.name]).map(m => <option key={m.name} value={m.name}>{m.label}</option>)}
          </select>}
          {invalid && !stale && <p role="alert" className="text-fail">Review the selected printers and nozzles.</p>}
        </> : <p className="text-muted">{unprinted ? "3D models for a cutting service or another CAD program." : format === "step" ? "CAD solids only. Mesh parts need STL or 3MF." : "Each STL contains geometry only."}</p>}
      </section>
    </fieldset>
    </div>
    <footer className="flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-3">
      <p className="max-h-28 min-w-0 flex-1 overflow-auto whitespace-pre-line break-words text-xs text-muted" role="status">
        {status || (estimate?.key === estimateKey && estimate.text) || (choose ? "Choose a destination next. Existing files stay intact." : jobs.length > 1 ? "One ZIP download with separate files." : "One file download.")}
      </p>
      {printing && !busy && <Button size="md" disabled={!canExport} onClick={() => void start(true)}>Estimate</Button>}
      {busy ? <Button size="md" onClick={() => controller.current?.abort()}>Stop</Button> :
        <Button type="submit" variant="accent" size="md" icon="download" disabled={!canExport}>
          Export {jobs.length} {jobs.length === 1 ? "file" : "files"}
        </Button>}
    </footer>
  </form>
  </>
}
