import clsx from "clsx"
import { useEffect, useRef, useState, type ReactNode, type SelectHTMLAttributes } from "react"
import { Button, Icon, useIsDark, useModal } from "@nurb/ui"
import { assembles, boardPicture, exportCnc, exportCutList, exportCutter, exportInstructions, exportLaser, exportLeather, exportOptions, exportOrder, exportProjectFile, fetchOwned, makingOf, saveOwnBoard, unprinted, type ExportOptions, type Owned, type Part } from "./api"
import { spokenName } from "./cards"
import { summary } from "./ExportSetup"
import { PAPER, Warning, curly, focus, usePaper, type Paper } from "./MakeParts"
import { builtNow, designsOf, useMade, type Plan, type Way } from "./made"
import { printsSaid } from "./MakeProject"
import { FileSettings, Suggest, usePrintSetup, type Editing, type ExportProps } from "./ProjectExport"
import { browserDestination, designsIn, filesFor, fileStem, noSlicer, runWork, safeName, signature, type Work } from "./projectFiles"
import ToolPicture from "./ToolPicture"

type Kind = Way | "print" | "board" | "steps" | "solid"
type Step = "files" | "parts" | "print"

const title = "text-[14px] leading-5 font-medium text-ink"
const soft = "text-[13px] leading-[18px] text-ink-soft"
const quiet = clsx("chrome shrink-0 rounded-[3px] text-[13px] leading-[18px] font-medium text-ink-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-50", focus)
const count = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0)

function Check({ className, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <span className={clsx("relative flex size-4 shrink-0", className)}>
      <input type="checkbox" {...rest}
        className={clsx("peer size-4 appearance-none rounded-[3px] border border-panel-edge bg-ground checked:border-ink checked:bg-ink enabled:hover:border-ink-soft disabled:opacity-50", focus)} />
      <Icon name="check" className="pointer-events-none absolute top-1/2 left-1/2 size-2.5! -translate-1/2 text-ground opacity-0 peer-checked:opacity-100" />
    </span>
  )
}

function Pick({ children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative flex w-28 shrink-0">
      <select {...rest} className={clsx("h-8 w-full appearance-none truncate rounded-[4px] border border-line bg-ground pr-7 pl-2.5 text-[13px] leading-[18px] text-ink hover:border-panel-edge disabled:opacity-50", focus)}>{children}</select>
      <Icon name="chevron-down" className="pointer-events-none absolute top-1/2 right-[11px] size-2.5! -translate-y-1/2 text-ink-soft" />
    </span>
  )
}

export default function MakeExport(props: ExportProps) {
  const dialog = useModal()
  const [options, setOptions] = useState<ExportOptions>()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState<Step>("files")
  // The button that opened a step gets the focus back after it.
  const from = useRef<Step>("files")
  const go = (next: Step) => {
    if (step !== "files") from.current = step
    setStep(next)
  }
  useEffect(() => {
    exportOptions(props.id).then(setOptions).catch((e) => setError(e instanceof Error ? e.message : String(e)))
  }, [props.id])
  useEffect(() => {
    if (step === "files") dialog.current?.querySelector<HTMLElement>(`[data-opens="${from.current}"]`)?.focus()
    else dialog.current?.querySelector<HTMLElement>("[data-back]")?.focus()
  }, [step])
  const called = step === "parts" ? "Choose parts" : step === "print" ? "Print settings" : `Export ${props.folder}`

  return (
    <dialog ref={dialog} data-tauri-drag-region={props.dragRegion} aria-label="Export project" onCancel={(e) => {
      e.preventDefault()
      if (busy) return
      if (step !== "files") go("files")
      else props.close()
    }} className="modal panel m-auto max-h-[calc(100vh-48px)] w-[640px] max-w-[94vw] flex-col overflow-hidden p-0 text-ink backdrop:bg-scrim/50 open:flex">
      <header data-tauri-drag-region={props.dragRegion ? "deep" : undefined} className="mx-5 flex h-[53px] shrink-0 items-center gap-3 border-b border-line-soft">
        {step !== "files" ? (
          <button type="button" data-back disabled={busy} onClick={() => go("files")} className={clsx(quiet, "flex items-center gap-1.5")}>
            <Icon name="chevron-down" className="rotate-90" />Back
          </button>
        ) : null}
        <h2 className="min-w-0 flex-1 truncate text-[17px] leading-6 font-semibold" title={called}>{called}</h2>
        <Button disabled={busy} onClick={props.close}>Close</Button>
      </header>
      {options ? <Files {...props} options={options} refresh={setOptions} busy={busy} setBusy={setBusy} step={step} go={go} />
        : <p className={clsx("p-5", error ? "text-fail" : soft)} role={error ? "alert" : "status"}>{error || "Loading…"}</p>}
    </dialog>
  )
}

/** One kind of file, with what would be saved and what can't be. */
interface Row {
  kind: Kind
  name: string
  about: string
  folder: string
  picture: ReactNode
  control: ReactNode
  works: Work[]
  /** Why some of it has no file, each with its design's name. */
  why: string[]
  /** Something it still waits for, or that has to be put right first. */
  held?: string
}

const first = (why: string[]) => {
  const said = curly(why[0] ?? "").replace(/^[a-z]/, (c) => c.toUpperCase()).replace(/\.?$/, ".")
  return why.length > 1 ? `${said} And ${why.length - 1} more.` : said
}

function whyNot({ part, state, why }: Plan, file: string): string[] {
  const name = spokenName(part)
  if (state === "unsaved") return [`${name} has sizes you haven’t saved. Save or undo them to get its ${file}.`]
  if (state === "fix" || state === "refused") return [`No ${file} for ${name}. ${first(why)}`]
  if (state === "error") return [`The ${file} for ${name} did not load. ${first(why)}`]
  return state === "ready" && why.length ? why.map((one) => `${name}: ${curly(one)}`) : []
}

function Files({ step, go, ...props }: Editing & { step: Step; go: (step: Step) => void }) {
  const dark = useIsDark()
  const { id, folder, parts, options, choose, save, onMade, busy, setBusy } = props
  const x = usePrintSetup(props, true)
  const plans = useMade(parts)
  const [owned, setOwned] = useState<Owned>()
  useEffect(() => { fetchOwned().then(setOwned).catch(() => {}) }, [])
  const [paper, setPaper] = usePaper(plans.find((plan) => plan.way === "sheet" && plan.unit)?.unit ?? owned?.unit ?? undefined)
  const [off, setOff] = useState<Kind[]>(["solid"])

  const defaults = x.selected.filter((row) => !row.variant)
  const picked = new Set(defaults.map((row) => row.part.id))
  const designs = designsOf(parts).filter((part) => picked.has(part.id))

  /** Leaves out what was saved before and hasn't changed since, when that is asked for. */
  const fresh = (works: Work[]) => (x.changed ? works.filter(({ history }) => Object.entries(history).some(([key, stamp]) => x.history[key] !== stamp)) : works)
  // What is owned sets the blade, the sheets and the machine, so another tool is another file.
  const mark = (part: Part, key: unknown, more?: unknown) => ({ [JSON.stringify([part.id, key])]: `${signature(part, parts)}${JSON.stringify([owned?.tools, owned?.materials, more])}` })

  const made = (way: Way): Row[] => {
    const all = plans.filter((plan) => plan.way === way && picked.has(plan.part.id))
    if (!all.length) return []
    // As the panel says it: a Cricut, until they say that they have another machine.
    const machine = all.find((plan) => plan.machine)?.machine
    const cricut = !machine || /cricut/i.test(machine)
    const held = all.some((plan) => plan.origin)
    const words = {
      sheet: { name: all.length > 1 ? "Cut lists" : "Cut list", file: "cut list", folder: "Cut", tool: all.find((plan) => plan.saw)?.saw ?? "table-saw" },
      cnc: held ? { name: "Shaper Origin files", file: "Shaper Origin file", folder: "Cut", tool: "shaper-origin" } : { name: "CNC files", file: "CNC file", folder: "Cut", tool: "cnc-machine" },
      laser: { name: "Laser files", file: "laser file", folder: "Cut", tool: "laser-cutter" },
      cutter: { name: cricut ? "Cricut files" : "Cutting files", file: "cutting file", folder: "Cut", tool: "cricut" },
      leather: { name: all.length > 1 ? "Leather patterns" : "Leather pattern", file: "leather pattern", folder: "Cut", tool: "other" },
      ordered: { name: "Files for the cutting service", file: "file to order from", folder: "Cut", tool: "cutting-service" },
    }[way]
    const ready = all.filter((plan) => plan.state === "ready" && !plan.asks)
    // Make asks for the machine before it gives a file, and it is the same machine for every design.
    const asks = all.some((plan) => plan.state === "ready" && plan.asks)
    const theirs = { cnc: "CNC machine", laser: "laser", cutter: "cutting machine", sheet: "", leather: "", ordered: "" }[way]
    const names = ready.flatMap((plan) => plan.files.flatMap((file) => ("name" in file ? [file.name.toLowerCase()] : [])))
    const works = ready.flatMap((plan): Work[] => {
      const { part, files } = plan
      const design = spokenName(part)
      const file = (name: string, key: unknown, make: Work["make"], more: Partial<Work> = {}): Work => ({
        name, folder: words.folder, design, history: mark(part, [way, key], way === "sheet" || way === "leather" ? paper : plan.origin ? "origin" : undefined), ...more,
        make: async (signal) => {
          const { blob, filename } = await make(signal)
          return { blob, filename: safeName(filename) }
        },
      })
      if (way === "sheet") return [file(`${design} cut list`, 0, () => exportCutList(part.id, {}, paper))]
      if (way === "leather") return [file(`${design} paper pattern`, 0, () => exportLeather(part.id, {}, "paper", { paper }))]
      return files.map((one) => {
        if ("name" in one) return file(one.name, one.name, () => exportOrder(part.id, {}, { name: one.name }), { shared: names.filter((name) => name === one.name.toLowerCase()).length > 1 })
        const save = { cnc: exportCnc, cutter: exportCutter, laser: (id: string, values: object, sheet: number) => exportLaser(id, values as Record<string, never>, { sheet }) }[way as "cnc" | "cutter" | "laser"]
        return file(`${design}, ${way === "cutter" ? "mat" : held ? "piece" : "sheet"} ${one.sheet}`, one.sheet, () => save(part.id, {}, one.sheet))
      })
    })
    const waiting = all.filter((plan) => plan.state === "waiting")
    const pieces = count(sum(ready.map((plan) => plan.pieces)), "piece")
    const sheets = way === "ordered" || way === "leather" || held ? null : count(sum(ready.map((plan) => plan.files.length)), way === "cutter" ? "mat" : "sheet")
    const drawings = ready.some((plan) => plan.drawings) ? ", with drawings to drill from" : ""
    const whose = ready.length > 1 ? `, for ${ready.length} designs` : ""
    return [{
      kind: way, name: words.name, folder: words.folder, works: fresh(works), why: [...(asks ? [`nurb doesn’t know your ${theirs} yet, so there’s no file. Pick it in Make.`] : []), ...all.flatMap((plan) => whyNot(plan, words.file))],
      picture: <ToolPicture tool={words.tool} size={40} />,
      about: ready.length ? `${pieces}${sheets ? ` on ${sheets}` : ready.length > 1 || ready[0].materials.length !== 1 ? "" : `, ${ready[0].materials[0]}`}${whose || drawings}` : waiting.length ? "" : `No ${words.file} yet`,
      held: waiting.length ? `Working out ${waiting.length > 1 ? `${waiting.length} designs` : spokenName(waiting[0].part)}…` : undefined,
      control: way === "sheet" || way === "leather" ? (
        <Pick aria-label={way === "sheet" ? "Paper for the cut list" : "Paper for the leather pattern"} value={paper} disabled={busy} onChange={(e) => setPaper(e.target.value as Paper)}>
          {Object.entries(PAPER).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </Pick>
      ) : way === "ordered" ? "DXF" : "SVG",
    }]
  }

  const printed = x.targets
  const machine = x.printing ? options.printers[x.settings.printer] : undefined
  const setups = new Set(x.prints.map((row) => row.settings?.printer)).size
  const prints: Row[] = printed.length ? [{
    kind: "print", name: "Print files", folder: "Print", picture: <ToolPicture tool="3d-printer" size={40} />,
    about: `${printsSaid(printed, parts) ?? "The parts"}${setups > 1 ? `, for ${setups} printers` : machine ? `, for ${machine.name} in ${x.settings.material.toUpperCase()}` : ""}`,
    works: x.jobs.map((job): Work => ({ name: job.name, folder: job.printer ? `Print/${job.printer}` : "Print", history: job.history, make: async (signal) => ({ blob: await exportProjectFile(id, job.file, signal).catch(noSlicer("in Print settings")), filename: job.name }) })),
    why: [],
    held: x.pending ? "Working out your print settings…"
      : x.is3mf && x.text.trim() ? "Your request in Print settings isn’t applied yet. Apply it or clear it."
      : x.stale && x.printing ? "The parts changed after you changed the print settings. Open Print settings to check them."
      : x.invalid ? "Open Print settings and check the printer and nozzle."
      : x.combined && !x.printing ? "Open Print settings and choose a printer, or save one file for each part." : undefined,
    control: (
      <Pick aria-label="Kind of print file" value={x.format} disabled={busy} onChange={(e) => x.setFormat(e.target.value as "3mf" | "stl")}>
        <option value="3mf">3MF</option>
        <option value="stl">STL</option>
      </Pick>
    ),
  }] : []

  const own = designs.filter((part) => makingOf(part)?.rows.some((row) => row.board))
  const boards: Row[] = own.length ? [{
    kind: "board", name: own.length > 1 ? "Circuit boards" : "Circuit board", folder: "Circuit board", about: "To upload to a company that makes it", picture: <img src={boardPicture(own[0], dark)} alt="" className="w-9" />, control: "ZIP",
    works: fresh(own.filter((part) => builtNow(part) && part.build!.status === "ok" && !Object.keys(part.overrides).length).map((part): Work => ({
      name: `${spokenName(part)} circuit board`, folder: "Circuit board", design: spokenName(part), history: mark(part, "board"),
      make: async () => saveOwnBoard(part.id, {}),
    }))),
    why: own.filter((part) => Object.keys(part.overrides).length).map((part) => `${spokenName(part)} has sizes you haven’t saved. Save or undo them to get its board.`),
    held: own.some((part) => !builtNow(part)) ? "Waiting for it to build…" : undefined,
  }] : []

  const together = designs.filter(assembles)
  const guides = together.filter((part) => builtNow(part) && part.build!.status === "ok" && !Object.keys(part.overrides).length)
  const buying = guides.some((part) => part.build!.stats.hardware?.length || makingOf(part)?.rows.some((row) => row.how === "bought"))
  const unbuilt = together.filter((part) => !builtNow(part))
  const steps: Row[] = together.length ? [{
    kind: "steps", name: "Assembly steps", folder: "Steps", picture: <Icon name="layers" className="size-[18px]!" />, control: "PDF",
    about: guides.length > 1 ? `For ${guides.length} designs${buying ? ", with what to buy" : ""}` : guides.length ? `Step by step${buying ? ", with what to buy" : ""}` : "No steps yet",
    works: fresh(guides.map((part): Work => ({
      name: `${spokenName(part)} assembly steps`, folder: "Steps", design: spokenName(part), history: mark(part, "steps"),
      make: async () => {
        const { blob, filename } = await exportInstructions(part.id, {})
        return { blob, filename: safeName(filename) }
      },
    }))),
    why: together.filter((part) => !guides.includes(part) && !unbuilt.includes(part)).map((part) => (part.build!.status === "ok"
      ? `${spokenName(part)} has sizes you haven’t saved. Save or undo them to get its steps.`
      : `No steps for ${spokenName(part)}. ${first([part.build!.error ?? "The last change did not build."])}`)),
    held: unbuilt.length ? `Waiting for ${unbuilt.length > 1 ? `${unbuilt.length} designs` : spokenName(unbuilt[0])} to build…` : undefined,
  }] : []

  const solid: Row[] = x.selected.length ? [{
    kind: "solid", name: "3D files", folder: "3D files", about: "To open in Fusion, SolidWorks or FreeCAD", picture: <Icon name="box" className="size-[18px]!" />, control: "STEP", why: [],
    works: filesFor(x.selected.map(({ part, variant }) => ({ part, variant, stamp: signature(part, parts) })), "step", false, folder, {})
      .filter(({ history }) => !x.changed || Object.entries(history).some(([key, stamp]) => x.history[key] !== stamp))
      .map((job): Work => ({ name: job.name, folder: "3D files", history: job.history, make: async (signal) => ({ blob: await exportProjectFile(id, job.file, signal), filename: job.name }) })),
  }] : []

  const rows = [...made("sheet"), ...made("cnc"), ...made("laser"), ...made("cutter"), ...made("leather"), ...prints, ...made("ordered"), ...boards, ...steps, ...solid]
  const on = rows.filter((row) => !off.includes(row.kind) && (row.works.length || row.held))
  const works = on.flatMap((row) => row.works)
  const ready = works.length > 0 && !on.some((row) => row.held)
  const all = !x.changed && x.selected.length === x.rows.length

  const start = async () => {
    const abort = new AbortController()
    x.controller.current = abort
    setBusy(true)
    x.setStatus("")
    try {
      const destination = choose ? await choose(fileStem(folder)) : browserDestination(folder, save)
      if (!destination) return
      const done = new Set<string>()
      let prints = false
      const printing = on.find((row) => row.kind === "print")?.works ?? []
      x.setStatus(await runWork(works, destination, abort.signal, x.setStatus, (saved) => {
        Object.keys(saved).forEach((key) => done.add(key))
        // One file for all of them keeps nothing of its own.
        if (!Object.keys(saved).length) prints = true
        x.remember(saved)
      }, !!choose, "Not saved:"))
      const toMake = on.filter(({ kind }) => !["board", "steps", "solid"].includes(kind)).flatMap((row) => row.works.flatMap(({ history }) => Object.keys(history))).filter((key) => done.has(key))
      const ids = [...designsIn(toMake), ...(prints && x.combined ? x.jobs.flatMap((job) => job.file.parts.map((part) => part.id)) : [])]
      if (ids.length) onMade?.([...new Set(ids)])
      if (printing.length && !x.combined && printing.every(({ history }) => Object.keys(history).every((key) => done.has(key)))) x.keepSetup()
    } catch (failure) {
      x.setStatus(abort.signal.aborted ? "Stopped." : failure instanceof Error ? failure.message : String(failure))
    } finally {
      setBusy(false)
      x.controller.current = null
    }
  }

  if (step === "parts") return <Parts {...props} x={x} done={() => go("files")} />
  if (step === "print") return <Printing {...props} x={x} done={() => go("files")} />
  return (
    <form className="flex min-h-0 flex-col" onSubmit={(e) => { e.preventDefault(); if (ready && !busy) void start() }}>
      <div className="min-h-0 overflow-y-auto px-5 pb-2">
        <div className="flex h-11 items-center gap-3 border-b border-line-soft">
          <h3 className="text-[13px] leading-[18px] font-medium">Parts</h3>
          <span className={clsx(soft, "min-w-0 flex-1 truncate")}>{all ? `All ${x.written.length}` : `${x.selected.length} of ${x.rows.length}${x.changed ? ", only what’s new or changed" : ""}`}</span>
          <button type="button" data-opens="parts" disabled={busy} className={quiet} onClick={() => go("parts")}>Choose parts</button>
        </div>
        {rows.map((row) => {
          const { kind, name, about, picture, control, held, why } = row
          const some = row.works.length > 0 || !!held
          const ticked = some && !off.includes(kind)
          return (
            <section key={kind} aria-label={name} className="border-b border-line-soft last:border-b-0">
              <div className="flex min-h-[59px] items-center">
                <label className={clsx("flex min-w-0 flex-1 items-center gap-3 self-stretch", some && !busy && "cursor-pointer")}>
                  <Check aria-label={name} checked={ticked} disabled={!some || busy} onChange={() => setOff(ticked ? [...off, kind] : off.filter((one) => one !== kind))} />
                  <span className="flex size-10 shrink-0 items-center justify-center text-ink-soft">{picture}</span>
                  <span className="flex min-w-0 flex-1 flex-col py-2">
                    <span className={clsx(title, "truncate")}>{name}</span>
                    <span className={clsx(soft, "truncate")} title={about || held}>{!some && !why.length && x.changed ? "Nothing new since the last export" : about || held}</span>
                  </span>
                </label>
                {kind === "print" ? <button type="button" data-opens="print" disabled={busy} className={clsx(quiet, "ml-3")} onClick={() => go("print")}>Print settings</button> : null}
                <span className="ml-5 flex shrink-0">
                  {typeof control === "string" ? <span className={clsx(soft, "w-28 pl-2.5")}>{control}</span> : control}
                </span>
              </div>
              {why.length || (held && about) ? (
                <div className="flex flex-col gap-1.5 pr-1 pb-3 pl-20 wrap-anywhere">
                  {held && about ? (kind === "print" && !x.pending ? <Warning>{held}</Warning> : <p className={soft} role="status">{held}</p>) : null}
                  {why.map((one) => <Warning key={one}>{one}</Warning>)}
                </div>
              ) : null}
            </section>
          )
        })}
        {!rows.length ? <p className={clsx(soft, "py-5")}>No parts are picked. Choose parts to export some.</p> : null}
      </div>
      <Foot status={x.status} idle={choose ? "You choose the folder next" : works.length > 1 ? "One ZIP download, sorted into folders" : "One file to download"}>
        {busy ? <Button className="h-8!" onClick={() => x.controller.current?.abort()}>Stop</Button> : (
          <Button type="submit" variant="accent" className="h-8! rounded-[4px]! px-4!" disabled={!ready}>Save {count(works.length, "file")}</Button>
        )}
      </Foot>
    </form>
  )
}

const Foot = ({ status, idle, children }: { status: string; idle: string; children: ReactNode }) => (
  <footer className="flex min-h-[60px] shrink-0 items-center gap-3 border-t border-line px-5 py-3">
    <p role="status" className={clsx(soft, "max-h-28 min-w-0 flex-1 overflow-y-auto whitespace-pre-line wrap-anywhere")}>{status || idle}</p>
    {children}
  </footer>
)

type StepProps = Editing & { x: ReturnType<typeof usePrintSetup>; done: () => void }

const Option = ({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: string }) => (
  <label className="flex min-h-[26px] cursor-pointer items-center gap-3 text-[13px] leading-[18px] text-ink"><Check checked={checked} onChange={(e) => onChange(e.target.checked)} />{children}</label>
)

/** Which parts to export, for every kind of file. */
function Parts({ parts, options, x, done }: StepProps) {
  const drafts = parts.length - x.written.length
  return (
    <>
      <div className="min-h-0 overflow-y-auto px-5 pb-2">
        <div className="flex flex-col border-b border-line-soft py-2.5">
          {x.written.some((part) => part.assembly) ? <Option checked={x.pieces} onChange={x.setPieces}>Print and 3D files for each piece of an assembly too</Option> : null}
          {x.written.some((part) => part.variants?.length) ? <Option checked={x.variants} onChange={x.setVariants}>Print and 3D files for saved sizes too</Option> : null}
          <Option checked={x.changed} onChange={x.setChanged}>Only files that are new or changed since the last export</Option>
        </div>
        <div className="flex h-11 items-center justify-between border-b border-line-soft">
          <h3 className="text-[13px] leading-[18px] font-medium">{x.selected.length} of {x.rows.length} picked</h3>
          <button type="button" className={quiet} onClick={() => x.setExcluded(x.selected.length ? x.rows.map((row) => row.pick) : [])}>{x.selected.length ? "Clear all" : "Pick all"}</button>
        </div>
        {x.rows.map((row) => {
          const name = `${spokenName(row.part)}${row.variant ? ` · ${row.variant}` : ""}`
          return (
            <label key={row.key} className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-line-soft py-2 last:border-b-0">
              <Check aria-label={name} checked={x.selected.includes(row)} onChange={(e) => x.toggle(row.pick, e.target.checked)} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[13px] leading-[18px] text-ink" title={name}>{name}</span>
                <Notes row={row} options={options} />
              </span>
            </label>
          )
        })}
      </div>
      <Foot status="" idle={drafts ? `${count(drafts, "part")} not written yet, so not in this list` : "Each part at its saved sizes"}>
        <Button variant="accent" className="h-8! rounded-[4px]! px-4!" onClick={done}>Done</Button>
      </Foot>
    </>
  )
}

/** What to look at before this part goes to that printer. */
function Notes({ row: { part, variant, settings }, options }: { row: StepProps["x"]["rows"][number]; options: ExportOptions }) {
  if (unprinted(part) || !settings) return null
  const machine = options.printers[settings.printer]
  // The size of something put together says nothing about its prints.
  const box = !variant && !part.uses?.length && !makingOf(part) && !Object.keys(part.overrides).length && !part.build?.stale && part.build?.stats.bbox
  const notes = [
    part.material && part.material !== settings.material ? `Design uses ${part.material.toUpperCase()}` : "",
    machine && box && box.some((n, i) => n > machine.bed[i] + 0.001) ? `Check that it fits on ${machine.name}` : "",
  ].filter(Boolean)
  return <>{notes.map((note) => <span key={note} className="text-[13px] leading-[18px] text-warn">{note}</span>)}</>
}

/** Everything about the print files, for all of them or for one part. */
function Printing({ x, done, ...props }: StepProps) {
  const { options, busy } = props
  const each = x.printing && !x.combined && !x.edit && x.targets.length > 1
  return (
    <>
      <Suggest {...props} x={x} />
      <div className="min-h-0 overflow-y-auto px-5 pb-4">
        <fieldset disabled={x.locked} className="flex min-w-0 flex-col gap-3 pt-4 text-xs accent-accent">
          <FileSettings {...props} x={x} mixed />
        </fieldset>
        {each ? (
          <section aria-label="Settings for one part" className="mt-4 border-t border-line-soft">
            {x.prints.filter((row) => !row.variant).map((row) => {
              const { part } = row
              const own = x.overrides[part.name]
              return (
                <div key={part.id} className="flex min-h-11 items-center gap-3 border-b border-line-soft py-2 last:border-b-0">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[13px] leading-[18px] text-ink" title={spokenName(part)}>{spokenName(part)}</span>
                    {own ? <span className="text-[13px] leading-[18px] text-accent-ink">{summary(own, options)}</span> : null}
                    <Notes row={row} options={options} />
                  </span>
                  <button type="button" disabled={x.locked} className={quiet} aria-label={`Settings for ${spokenName(part)}`} onClick={() => x.setEditing(part.id)}>Settings</button>
                </div>
              )
            })}
          </section>
        ) : null}
      </div>
      <Foot status={x.status || x.estimate} idle={x.text.trim() ? "Apply your request, or clear it" : "For the print files only"}>
        {busy ? <Button className="h-8!" onClick={() => x.controller.current?.abort()}>Stop</Button> : (
          <>
            {x.printing ? <Button className="h-8!" disabled={!x.canExport} onClick={() => void x.start(true)}>Estimate</Button> : null}
            <Button variant="accent" className="h-8! rounded-[4px]! px-4!" onClick={() => { x.setEditing(""); done() }}>Done</Button>
          </>
        )}
      </Foot>
    </>
  )
}
