import { useCallback, useEffect, useRef, useState } from "react"
import { AddPrinterDialog, Button, ProgressBar, PrinterMenu, ValueFlash, cue, type CustomPrinterInput, type ExportStatus } from "@nurb/ui"
import {
  addPrinter,
  createCustomPrinter,
  fetchPrinters,
  setPartMaterial,
  setPrintChoice,
  setPrinter,
  slicePart,
  slicerName,
  type PrintChoice,
  type Printer,
  type SliceResult,
  type Workshop,
} from "./api"
import { useLive } from "./live"

// "42g" is how the engine writes a weight; a row reads it with the unit off the number.
const spacedGrams = (weight?: string | null) => weight?.replace(/g$/, " g") ?? null

const keyOf = (p: Printer | null) =>
  p ? [p.id ?? p.name, p.material, p.nozzle, p.process, p.filament].join("\u0000") : ""

// The layer height belongs to the server's preset chain, so it is read back out of the
// chain rather than guessed: "prusa_mk4 / 0.20mm Standard @MK4 / PLA Basic" reads 0.2 mm.
function layerOf(settings?: string): string | null {
  const found = settings?.match(/(\d*\.\d+)\s*mm/i)
  return found ? `${Number(found[1])} mm` : null
}

// Below this there is no filament worth saving, and a small plain part keeps a plain row.
const WORTH_SAVING_GRAMS = 5
const LESS_FILAMENT = "Use less filament for this part. Keep its fit, outside size and holes the same."

function LessFilament({ onAsk }: { onAsk?: (text: string) => void }) {
  const [copy, setCopy] = useState<"ready" | "copied" | "manual">("ready")
  return (
    <>
      <Button
        className="mt-0.5 self-start"
        icon={onAsk ? "chat" : "copy"}
        title={onAsk ? "Draft a message without sending it" : "Paste it into the chat with your connected agent"}
        onClick={async () => {
          if (onAsk) return onAsk(LESS_FILAMENT)
          try {
            await navigator.clipboard.writeText(LESS_FILAMENT)
            setCopy("copied")
          } catch {
            setCopy("manual")
          }
        }}
      >
        {onAsk ? "Use less filament" : copy === "copied" ? "Request copied" : "Copy less filament request"}
      </Button>
      {copy === "manual" ? (
        <textarea
          aria-label="Less filament request"
          readOnly
          value={LESS_FILAMENT}
          onFocus={(e) => e.target.select()}
          className="w-full text-[12px] leading-[17px] text-ink"
        />
      ) : null}
    </>
  )
}

// What the plate costs, from the slicer the user already has. It is the one fact about
// a part that the geometry cannot answer, so it is asked for rather than measured on
// every rebuild: a slice is seconds of a real slicer.
export default function Slice({
  partId,
  projectId,
  printer,
  choice,
  ownMaterial = null,
  folder = false,
  runId,
  seed,
  oneCopy,
  onStatus,
  onChoose,
  onManagePrinters,
  onAsk,
  archived = false,
}: {
  partId: string
  projectId: string
  /** The machine this part prices against: the project's, or the bench's default. */
  printer: string | null
  /** The material and nozzle the project prints with, and what it could pick. */
  choice: Printer | null
  /** The part's own material, when it differs from the project's. */
  ownMaterial?: string | null
  /** A project of several parts, where one part can print in its own material. */
  folder?: boolean
  runId: string | null
  seed: SliceResult | null
  /** Several are on the plate, so this row's numbers need saying what they are for. */
  oneCopy?: boolean
  onStatus: (status: ExportStatus | null) => void
  /** Called as the person changes the machine, material, nozzle or a preset here. */
  onChoose?: () => void
  /** Only the app has a Settings screen, so the menu's footer is only there. */
  onManagePrinters?: () => void
  /** Drafts a message in the part's chat. Without a chat, the request is copied instead. */
  onAsk?: (text: string) => void
  /** An archived part is read only, so it offers no change. */
  archived?: boolean
}) {
  const [result, setResult] = useState<SliceResult | null>(seed)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stale, setStale] = useState(false)
  const [picking, setPicking] = useState(false)
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [workshop, setWorkshop] = useState<Workshop | null>(null)
  const [benchError, setBenchError] = useState<string | null>(null)
  const [made, setMade] = useState(choice)
  const [own, setOwn] = useState(ownMaterial)
  useEffect(() => setOwn(ownMaterial), [ownMaterial])
  // What the number on the row was priced for. A change made anywhere else, such as
  // an agent's set_printer, prices again, so the number never names a spool or a
  // nozzle that is no longer chosen.
  const pricedFor = useRef(keyOf(choice))
  const shownFor = useRef(runId)
  const askedFor = useRef<string | null>(seed ? runId : null)
  // The run on screen when a change of material started. Set, the row waits for any
  // newer run before it prices, whatever order the answer and the change event land in.
  const waitingFrom = useRef<string | null | undefined>(undefined)
  // One trigger is on screen at a time: the menu is placed from it, and a press on
  // it must not count as a press outside the menu.
  const triggerRef = useRef<HTMLButtonElement>(null)

  // The bench, for the labels and for the catalogue the dialog offers. A bench that
  // did not load is the state that hides every way in, so it is kept and shown.
  const loadBench = useCallback(async () => {
    try {
      setWorkshop(await fetchPrinters())
      setBenchError(null)
    } catch (failure) {
      setBenchError(failure instanceof Error ? failure.message : "Your printers did not load.")
    }
  }, [])

  useEffect(() => {
    void loadBench()
  }, [loadBench])

  // Adding, removing or re-defaulting a printer happens in Settings, so this row
  // hears about it rather than waiting for the next build.
  useLive((event) => {
    if (event.kind === "workshop") void loadBench()
  })

  useEffect(() => {
    if (waitingFrom.current !== undefined && runId !== waitingFrom.current) {
      waitingFrom.current = undefined
      setRunning(false)
    }
    if (runId === shownFor.current) return
    shownFor.current = runId
    setError(null)
    setPicking(false)
    if (seed) {
      setResult(seed)
      setStale(false)
      return
    }
    if (!result) return
    setResult(null)
    setStale(true)
  }, [runId])

  // The download menu's estimate line is this tile's answer, seen from the other side.
  // An unchosen printer and a missing slicer are not failures, so they say nothing there.
  useEffect(() => {
    if (running) {
      onStatus({ state: "queued" })
    } else if (error) {
      onStatus({ state: "failed", error })
    } else if (result?.kind === "slice") {
      onStatus({ state: "succeeded", grams: result.grams, seconds: result.seconds })
    } else if (result && result.kind !== "choose" && result.kind !== "slicer") {
      onStatus({ state: "failed", error: result.error ?? "the slicer did not answer" })
    } else {
      onStatus(null)
    }
  }, [running, error, result, onStatus])

  const ask = useCallback(async () => {
    setRunning(true)
    setError(null)
    setStale(false)
    setPicking(false)
    cue("loading")
    // A slice outlasts a build. An answer about a shape that has since been replaced
    // says nothing about the one on screen, whether it is a number or a failure. The
    // ask effect prices the new build once this one is out of the way. The server's
    // run_id cannot settle this: after a failed build it names the last good run,
    // which is correctly not the run on screen.
    const pricing = shownFor.current
    const settings = pricedFor.current
    const movedOn = () => {
      if (settings !== pricedFor.current) return true
      if (shownFor.current === pricing) return false
      setStale(true)
      return true
    }
    try {
      const said = await slicePart(partId)
      if (movedOn()) return
      setResult(said)
      // A slice that came back without numbers is a refusal, not an answer.
      cue(said.kind === "slice" ? "ready" : "error")
    } catch (failure) {
      if (movedOn()) return
      setError(failure instanceof Error ? failure.message : "The slicer did not answer.")
      cue("error")
    } finally {
      if (settings === pricedFor.current) setRunning(false)
    }
  }, [partId])

  useEffect(() => {
    setMade(choice)
    const key = keyOf(choice)
    if (key === pricedFor.current) return
    pricedFor.current = key
    if (runId) void ask()
  }, [choice?.id, choice?.name, choice?.nozzle_override, choice?.material, choice?.nozzle, choice?.process, choice?.filament, choice?.processes?.length, choice?.filaments?.length])

  // A bench with a printer on it has already answered the only question the slice
  // needs, so the row carries the number rather than a button that fetches it.
  useEffect(() => {
    if (!printer || !runId || result || running || error) return
    if (askedFor.current === runId) return
    askedFor.current = runId
    void ask()
  }, [printer, runId, result, running, error])

  // A new machine, spool or nozzle prices again, unless the project's change event
  // got here first and already did.
  const priceFor = async (now: Printer) => {
    setMade(now)
    if (keyOf(now) === pricedFor.current) return
    pricedFor.current = keyOf(now)
    await ask()
  }

  const pick = async (profile: string) => {
    setPicking(false)
    onChoose?.()
    try {
      const machine = bench.find((p) => p.id === profile)
      await priceFor((await setPrinter(projectId, machine?.profile ?? profile, machine?.id)).printer)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That printer did not stick.")
    }
  }

  const choose = async (change: PrintChoice) => {
    onChoose?.()
    try {
      await priceFor((await setPrintChoice(projectId, change)).printer)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That did not stick.")
    }
  }

  // The part builds again in its new material, and the new run prices itself. Until
  // then the old number names a plastic that is no longer chosen, so it goes.
  const chooseOwn = async (material: string | null) => {
    const was = own
    const had = result
    const startedOn = shownFor.current
    setOwn(material)
    setResult(null)
    setError(null)
    setRunning(true)
    try {
      const said = await setPartMaterial(partId, material)
      setOwn(said.material)
      // A new run prices itself once it is on screen, and the bar stays up until then.
      if (said.build?.id && said.build.id !== startedOn) {
        if (shownFor.current === startedOn) waitingFrom.current = startedOn
        else setRunning(false)
        return
      }
    } catch (failure) {
      setOwn(was)
      setError(failure instanceof Error ? failure.message : "That did not stick.")
    }
    // No new run means nothing was rebuilt, so the number on screen still stands.
    setResult(had)
    setRunning(false)
  }

  // The dialog owns the add itself and keeps its own refusal. Everything after the
  // add belongs to the row, because by then the dialog is gone.
  const add = async (profile: string) => {
    setBusy(true)
    setAddError(null)
    let added: Workshop & { id?: string }
    try {
      added = await addPrinter(profile)
    } catch (failure) {
      setAddError(failure instanceof Error ? failure.message : "That printer did not save.")
      setBusy(false)
      return
    }
    setWorkshop(added)
    setBenchError(null)
    setBusy(false)
    setAdding(false)
    try {
      await setPrinter(projectId, profile, added.id)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That printer did not stick.")
      return
    }
    await ask()
  }

  const addCustom = async (input: CustomPrinterInput) => {
    if (!input.label) return
    setBusy(true)
    setAddError(null)
    let added: Workshop & { profile: string; id?: string }
    try {
      added = await createCustomPrinter({
        label: input.label,
        bed: input.bed,
        slicer: input.slicer,
        slicer_app: input.slicer_app,
      })
    } catch (failure) {
      setAddError(failure instanceof Error ? failure.message : "That printer did not save.")
      setBusy(false)
      return
    }
    setWorkshop(added)
    setBenchError(null)
    setBusy(false)
    setAdding(false)
    try {
      await setPrinter(projectId, added.profile, added.id)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That printer did not stick.")
      return
    }
    await ask()
  }

  const bench = workshop?.machines ?? workshop?.printers ?? []
  const options = bench.map((p) => ({ name: p.id ?? p.name, label: p.id ? p.name : p.label }))
  const primary = bench.find((p) => p.default)
  const fallbackDefault = primary?.id ?? primary?.name ?? null

  const kind = running ? null : result?.kind
  const sliced = kind === "slice" && result ? result : null
  const chosen = made?.id ?? printer ?? sliced?.profile ?? null
  const label = options.find((p) => p.name === chosen)?.label ?? made?.label ??
    workshop?.catalogue.find((p) => p.name === chosen)?.label ?? printer ?? chosen
  const layer = sliced?.layer ? `${Number(sliced.layer)} mm` : layerOf(sliced?.settings ?? undefined)
  // Nothing on the bench is the one state that has an answer the person can act on.
  // A part that already names a printer is not in it, whatever the bench list says.
  const empty = workshop !== null && bench.length === 0 && !printer

  // Whatever else the row is saying, the machine it is saying it about stays named
  // and stays changeable, and so do the spool and the nozzle the number assumes. An
  // error with no way back out of it is a dead end.
  const selectClass =
    "mono-value -mr-1 rounded-control bg-transparent px-1 text-right uppercase text-ink hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent"
  const printerLine = chosen ? (
    <>
      <div className="flex items-center justify-between gap-2" title={sliced?.settings}>
        <span className="mono-value truncate text-ink">{label}</span>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setPicking((v) => !v)}
          aria-expanded={picking}
          className="btn-label shrink-0 text-accent-ink transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
        >
          change
        </button>
      </div>
      {made ? (
        <>
          <div className="flex flex-col gap-0.5">
            <label className="flex items-center justify-between gap-2">
              <span className="mono-label text-muted">Material</span>
              {/* In a project of several parts the choice names its scope: the whole
               * project, or this part alone, which the bracket in ASA needs. */}
              <select
                aria-label="Material"
                value={own ? `part:${own}` : `project:${made.material}`}
                onChange={(e) => {
                  const [scope, material] = e.target.value.split(":")
                  void (scope === "part" ? chooseOwn(material) : choose({ material }))
                }}
                className={own ? `${selectClass} bg-accent-wash! text-accent-ink!` : selectClass}
              >
                {folder || own ? (
                  <>
                    <optgroup label="Whole project">
                      {made.materials.map((m) => (
                        <option key={m} value={`project:${m}`}>
                          {m.toUpperCase()}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Only this part">
                      {made.materials
                        .filter((m) => m !== made.material || m === own)
                        .map((m) => (
                          <option key={m} value={`part:${m}`}>
                            {m.toUpperCase()}
                          </option>
                        ))}
                    </optgroup>
                  </>
                ) : (
                  made.materials.map((m) => (
                    <option key={m} value={`project:${m}`}>
                      {m.toUpperCase()}
                    </option>
                  ))
                )}
              </select>
            </label>
            {own ? (
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12px] leading-[17px] text-ink-soft">
                  Only this part. Project: {made.material.toUpperCase()}.
                </span>
                <button
                  type="button"
                  onClick={() => void chooseOwn(null)}
                  className="btn-label shrink-0 text-accent-ink transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                >
                  use {made.material.toUpperCase()}
                </button>
              </div>
            ) : null}
          </div>
          <label className="flex items-center justify-between gap-2">
            <span className="mono-label text-muted">Nozzle</span>
            <select
              aria-label="Nozzle"
              value={made.nozzle_override === false ? "" : made.nozzle}
              onChange={(e) => void choose({ nozzle: e.target.value || null })}
              className={selectClass}
            >
              {made.nozzle_override !== undefined && (
                <option value="">{made.nozzle_override ? "Use printer nozzle" : `${made.nozzle} mm (printer)`}</option>
              )}
              {made.nozzles.map((n) => (
                <option key={n} value={n}>
                  {n} mm
                </option>
              ))}
            </select>
          </label>
          {/* Only someone who saved presets in their slicer has anything to pick here. */}
          {made.processes?.length || made.process ? (
            <label className="flex items-center justify-between gap-2">
              <span className="mono-label shrink-0 text-muted">Print preset</span>
              <select
                aria-label="Print preset"
                value={made.process ?? ""}
                onChange={(e) => void choose({ process: e.target.value })}
                className={`${selectClass} min-w-0 truncate`}
              >
                <option value="">Standard</option>
                {[...new Set([...(made.process ? [made.process] : []), ...(made.processes ?? [])])].map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {made.filaments?.length || made.filament ? (
            <label className="flex items-center justify-between gap-2">
              <span className="mono-label shrink-0 text-muted">Filament preset</span>
              <select
                aria-label="Filament preset"
                value={made.filament ?? ""}
                onChange={(e) => void choose({ filament: e.target.value })}
                className={`${selectClass} min-w-0 truncate`}
              >
                <option value="">Standard</option>
                {[...new Set([...(made.filament ? [made.filament] : []), ...(made.filaments ?? [])])].map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </>
      ) : null}
    </>
  ) : null

  const dialog = adding && workshop ? (
    <AddPrinterDialog
      catalogue={workshop.catalogue}
      slicers={workshop.slicers
        .filter((s) => !s.missing)
        .map((s) => ({ name: s.name, label: slicerName(s.name, s.label) }))}
      busy={busy}
      error={addError}
      onAdd={(name) => void add(name)}
      onCreateCustom={(input) => void addCustom(input)}
      onClose={() => {
        setAdding(false)
        setAddError(null)
      }}
    />
  ) : null

  return (
    <div className="relative flex flex-col gap-1.5">
      {/* Always mounted: a live region only announces text that changes inside it. */}
      <div role="status" className="flex flex-col gap-1.5">
        {running ? (
          // The slicer never says how far along it is, so the bar crawls rather than lying.
          <ProgressBar value={null} label="Slicing" pendingLabel="working" />
        ) : error ? (
          <>
            {printerLine}
            <span className="text-[12px] leading-[17px] text-fail">{error}</span>
          </>
        ) : sliced ? (
          <>
            {printerLine}
            {/* Both figures move on their own after every rebuild, so both say which way. */}
            <span className="mono-value flex items-center gap-1 uppercase text-ink-soft">
              {sliced.grams ? (
                <ValueFlash value={sliced.grams} label="Weight" format={(g) => spacedGrams(sliced.weight) ?? `${g} g`} />
              ) : null}
              {sliced.grams && sliced.seconds ? <span aria-hidden>·</span> : null}
              {sliced.seconds ? (
                <ValueFlash value={sliced.seconds} label="Print time" format={() => sliced.spoken ?? ""} />
              ) : sliced.spoken ? (
                <span>{sliced.spoken}</span>
              ) : null}
              {oneCopy ? <span>· one copy</span> : layer ? <span>· {layer} layers</span> : null}
            </span>
          </>
        ) : benchError ? (
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 text-[12px] leading-[17px] text-fail">{benchError}</span>
            <button
              type="button"
              onClick={() => void loadBench()}
              className="btn-label shrink-0 text-accent-ink transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            >
              try again
            </button>
          </div>
        ) : empty ? (
          <>
            <span className="text-[12px] leading-[17px] text-ink-soft">
              No printer yet. Add the one on your bench and the weight and print time show up here after
              every build.
            </span>
            <div className="flex items-center gap-2">
              <Button className="h-7" onClick={() => setAdding(true)}>
                Add a printer
              </Button>
              <span className="shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-faint uppercase">
                For every part
              </span>
            </div>
          </>
        ) : kind === "choose" ? (
          <>
            <span className="text-[12px] leading-[17px] text-ink-soft">Which printer is this part for?</span>
            {/* The server says nothing is decided yet, so this is the ask, not a swap. */}
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setPicking((v) => !v)}
              aria-expanded={picking}
              className="btn-label self-start text-accent-ink transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            >
              choose a printer
            </button>
          </>
        ) : kind === "slicer" ? (
          <>
            {printerLine}
            <span className="mono-value uppercase text-muted">no slicer found</span>
            <span className="text-[12px] leading-[17px] text-ink-soft">
              the 3mf download still works, for whatever you do slice with
            </span>
          </>
        ) : result ? (
          <>
            {printerLine}
            <span className="text-[12px] leading-[17px] text-fail">{result.error}</span>
          </>
        ) : stale ? (
          <>
            {printerLine}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] leading-[17px] text-ink-soft">The shape changed.</span>
              <button
                type="button"
                onClick={() => void ask()}
                className="btn-label shrink-0 text-accent-ink transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
              >
                price again
              </button>
            </div>
          </>
        ) : !runId ? (
          <span className="text-[12px] leading-[17px] text-ink-soft">Build the part first.</span>
        ) : null}
      </div>
      {sliced?.grams && sliced.grams >= WORTH_SAVING_GRAMS && !error && !archived ? <LessFilament onAsk={onAsk} /> : null}

      {picking ? (
        <PrinterMenu
          folder={folder}
          printers={options}
          current={chosen}
          defaultName={fallbackDefault}
          triggerRef={triggerRef}
          onPick={(name) => void pick(name)}
          onAdd={() => {
            setPicking(false)
            setAdding(true)
          }}
          onManage={
            onManagePrinters
              ? () => {
                  setPicking(false)
                  onManagePrinters()
                }
              : undefined
          }
          onClose={() => setPicking(false)}
        />
      ) : null}
      {dialog}
    </div>
  )
}
