import { useCallback, useEffect, useRef, useState, type Ref } from "react"
import clsx from "clsx"
import { Button, EmptyProject, Icon, PanelStrip, ParamSlider, StageColumn, ViewerIsland, words, type ExportStatus, type Param, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { ApiError, askCopies, copiesGlbUrl, exportCopies, fetchCopies, sliceCopies, stopCopies, type Copies, type Part, type SliceResult } from "./api"
import { printTime, spokenName } from "./cards"

type Ask = { copies: number | null; gap: number | null }
/** A settled fill, kept to say how the next one compares. */
type Settled = { fits: number; values: Params }

const FILL: Ask = { copies: null, gap: null }
// What was last wanted of each part, so changing a size and coming back to the plate lays
// it out again and says what the change was worth.
const kept = new Map<string, { wanted: Ask; settled: Settled | null }>()

const GAP: Param = { name: "gap_between_copies", kind: "float", default: 1, min: 0, max: 10, step: 0.5 }
const PRICE_WAIT = 800

const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const aborted = (failure: unknown) => failure instanceof DOMException && failure.name === "AbortError"

/** How many are wanted: the number asked for, or what went on when it was "fill". */
const countOf = (laid: Copies | null) => (laid ? laid.asked ?? Math.max(1, laid.fits) : 1)

const total = (laid: Copies | null) => laid?.plates.reduce((n, plate) => n + plate.count * plate.times, 0) ?? 0

function platesNote(plates: Copies["plates"]): string {
  const [first, last] = plates
  const count = plates.reduce((n, plate) => n + plate.times, 0)
  if (!last) return `${count} plates, ${first.count} on each`
  return first.times === 1 ? `2 plates, ${first.count} and ${last.count}` : `${count} plates, ${first.count} on each, ${last.count} on the last`
}

function comparedNote(now: Settled, was: Settled): string | null {
  const more = now.fits - was.fits
  if (!more) return null
  const changed = Object.keys(now.values).filter((name) => now.values[name] !== was.values[name])
  const than = `${Math.abs(more)} ${more > 0 ? "more" : "fewer"} than`
  return changed.length === 1 && typeof was.values[changed[0]] === "number"
    ? `${than} at ${words(changed[0]).toLowerCase()} ${was.values[changed[0]]}`
    : `${than} before`
}

/** The line under "Copies": what the count means right now. */
export function copiesNote(laid: Copies | null, asking: boolean, against: Settled | null, values: Params): string | null {
  if (asking) return laid && laid.asked !== 1 ? "Laying them out again" : "Looking for room"
  if (!laid) return null
  if (laid.status === "searching") return laid.fits ? `Looking for room for ${laid.trying}` : "Looking for room"
  if (laid.full && laid.fits === 0) return "Does not fit on this plate"
  const count = countOf(laid)
  if (laid.full && laid.fits === 1 && count === 1) return "Only 1 fits on this plate"
  if (count === 1) return null
  if (laid.plates.reduce((n, plate) => n + plate.times, 0) > 1) return platesNote(laid.plates)
  if (laid.stopped) return "Stopped early"
  if (count < laid.fits) return "Room for more"
  const compared = laid.asked === null && against ? comparedNote({ fits: laid.fits, values }, against) : null
  if (compared) return compared
  if (laid.most) return `${laid.fits} is the most on one plate`
  return laid.full ? "No room found for more" : null
}

/**
 * A part's copies on its plate. The engine holds the layout and the search; this asks,
 * follows along, and asks again whenever the part or its printer changes underneath.
 */
function useCopies({
  partId,
  runId,
  built,
  values,
  params,
  printerKey,
}: {
  partId: string
  runId: string | null
  /** The run on screen is a good one. A failed build leaves the last plate standing. */
  built: boolean
  /** What that run was built at, not where a slider is on its way to. */
  values: Params
  params: Param[]
  /** Null until the part has a printer, because the bed decides the count. */
  printerKey: string | null
}) {
  const [laid, setLaid] = useState<Copies | null>(null)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shown, show] = useState(0)
  const [against, setAgainst] = useState<Settled | null>(null)
  const [price, setPrice] = useState<{ key: string; said?: SliceResult; error?: string } | null>(null)
  const wanted = useRef<Ask>(kept.get(partId)?.wanted ?? FILL)
  const settled = useRef<Settled | null>(kept.get(partId)?.settled ?? null)
  const request = useRef<AbortController | null>(null)
  const full = { ...Object.fromEntries(params.map((p) => [p.name, p.default])), ...values } as Params
  const basis = `${runId}|${printerKey}`
  const seen = useRef(basis)

  const follow = useCallback(async (id: string, from: Copies, at: Params, signal: AbortSignal) => {
    let now: Copies | null = from
    setLaid(now)
    while (now?.status === "searching") {
      now = await fetchCopies(id, now.version, signal)
      if (signal.aborted) return
      // Null is a layout the part has outgrown. Its next run asks for a new one.
      if (now) setLaid(now)
    }
    if (now && !now.error && !now.stopped && now.asked === null) settled.current = { fits: now.fits, values: at }
    kept.set(id, { wanted: wanted.current, settled: settled.current })
    if (now?.error) setError(now.error)
  }, [])

  // Kept as it is chosen, because leaving the plate drops a search still running.
  const want = (next: Ask) => {
    wanted.current = next
    kept.set(partId, { wanted: next, settled: settled.current })
  }

  const ask = async (next: Ask, compare = false, again?: boolean) => {
    request.current?.abort()
    const controller = (request.current = new AbortController())
    want(next)
    setAsking(true)
    setError(null)
    setAgainst(compare ? settled.current : null)
    try {
      const now = await askCopies(partId, { ...next, values, again }, controller.signal)
      if (controller.signal.aborted) return
      setAsking(false)
      await follow(partId, now, full, controller.signal)
    } catch (failure) {
      if (controller.signal.aborted || aborted(failure)) return
      setAsking(false)
      setError(message(failure, "The copies could not be laid out."))
    }
  }

  // The engine remembers a plate across a reload. With nothing remembered, opening the
  // plate is asking for it to be filled.
  useEffect(() => {
    const controller = (request.current = new AbortController())
    fetchCopies(partId, undefined, controller.signal)
      .then((now) => {
        if (controller.signal.aborted) return
        if (now) {
          want({ copies: now.asked, gap: now.gap })
          return follow(partId, now, full, controller.signal)
        }
        if (printerKey) return ask(wanted.current, true)
      })
      .catch((failure) => {
        if (aborted(failure)) return
        setError(
          failure instanceof ApiError && failure.status === 404
            ? "The computer running this project has an older nurb. Update it to lay out copies."
            : message(failure, "The copies did not load.")
        )
      })
    return () => request.current?.abort()
  }, [partId])

  useEffect(() => {
    if (seen.current === basis || !built) return
    seen.current = basis
    if (printerKey) void ask(wanted.current, true)
  }, [basis, built])

  const busy = asking || laid?.status === "searching"
  const drawn = laid ? `${laid.id}-${laid.fits}-${total(laid)}` : ""
  const key = total(laid) > 0 && !busy ? drawn : null

  useEffect(() => {
    if (!key || !laid) return
    if (laid.price) {
      setPrice({ key, said: laid.price })
      return
    }
    let live = true
    setPrice({ key })
    // Someone stepping the count is not asking what each step costs.
    const timer = setTimeout(() => {
      sliceCopies(partId).then(
        (said) => live && setPrice({ key, said }),
        (failure) => live && setPrice({ key, error: message(failure, "The slicer did not answer.") })
      )
    }, PRICE_WAIT)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [key, partId])

  const priced = price && price.key === key ? price : null
  const said = priced?.said
  const status: ExportStatus | null = !priced
    ? null
    : priced.error
    ? { state: "failed", error: priced.error }
    : !said
    ? { state: "queued" }
    : said.kind === "slice"
    ? { state: "succeeded", grams: said.grams, seconds: said.seconds }
    : said.kind === "choose" || said.kind === "slicer"
    ? null
    : { state: "failed", error: said.error ?? "the slicer did not answer" }

  return {
    laid,
    asking,
    busy,
    error,
    note: copiesNote(laid, asking, against, full),
    count: countOf(laid),
    total: total(laid),
    /** The plate on the stage. */
    shown: Math.min(shown, Math.max(0, (laid?.plates.length ?? 0) - 1)),
    show,
    glbUrl: (plate: number) => copiesGlbUrl(partId, plate, drawn),
    status,
    ask: (copies: number | null) => {
      show(0)
      void ask({ copies, gap: wanted.current.gap })
    },
    /** Another go at a plate that came out full, which can find a place the last one missed. */
    again: () => void ask({ copies: laid && countOf(laid) > laid.fits ? laid.asked : null, gap: wanted.current.gap }, true, true),
    setGap: (gap: number) => void ask({ copies: laid?.asked ?? null, gap }),
    stop: async () => {
      request.current?.abort()
      request.current = new AbortController()
      setAsking(false)
      try {
        const now = await stopCopies(partId)
        if (!now) return setLaid(null)
        want({ copies: now.asked, gap: now.gap })
        setLaid(now)
      } catch (failure) {
        setError(message(failure, "The search did not stop."))
      }
    },
  }
}

type Laid = ReturnType<typeof useCopies>

/** How many to print, and how close together. */
function CopiesPanel({ copies, name, printer, onChoosePrinter }: {
  copies: Laid
  name: string
  printer: boolean
  onChoosePrinter: () => void
}) {
  const { laid, busy, count, error } = copies
  const [text, setText] = useState<string | null>(null)
  const [gap, setGap] = useState<number | null>(null)
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(settle.current), [])
  useEffect(() => setGap(null), [laid?.gap, laid?.id])

  const commit = () => {
    const typed = Math.round(Number(text))
    if (text !== null && text.trim() !== "" && Number.isFinite(typed)) {
      const next = Math.min(9999, Math.max(1, typed))
      if (next !== count) copies.ask(next)
    }
    setText(null)
  }
  const filled = !!laid?.full && count >= laid.fits
  const step = "flex size-7 items-center justify-center text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:opacity-40"

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 px-4">
        <div className="flex min-w-0 flex-1 flex-col">
          <label htmlFor="copies" className="text-[13px] leading-[18px] font-medium text-ink">Copies of {name}</label>
          <span role="status" className="text-xs leading-4 text-muted">{error ? null : copies.note}</span>
        </div>
        <div className="flex shrink-0 items-center rounded-[3px] border border-line">
          <button type="button" aria-label="One fewer copy" disabled={count <= 1} onClick={() => copies.ask(count - 1)} className={step}>
            <Icon name="minus" />
          </button>
          <input
            id="copies"
            inputMode="numeric"
            disabled={!printer}
            value={text ?? String(count)}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setText(e.target.value.replace(/\D/g, ""))}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur()
              if (e.key === "Escape") setText(null)
            }}
            className="mono-value w-9 bg-transparent text-center text-ink focus:bg-raised focus:outline-none"
          />
          <button type="button" aria-label="One more copy" disabled={!printer || count >= 9999} onClick={() => copies.ask(count + 1)} className={step}>
            <Icon name="plus" />
          </button>
        </div>
      </div>
      {error ? <p role="alert" className="px-4 text-xs leading-4 text-fail">{error}</p> : null}
      {!printer ? (
        <div className="px-4">
          <Button size="md" className="w-full" trailingIcon="chevron-down" onClick={onChoosePrinter}>Choose a printer first</Button>
        </div>
      ) : busy || (filled && (laid.most || !laid.fits)) ? null : (
        <div className="px-4">
          <Button size="md" className="w-full" icon="grid" onClick={() => (filled ? copies.again() : copies.ask(null))}>
            {filled ? "Look for room again" : "Fill the plate"}
          </Button>
        </div>
      )}
      {laid && copies.total > 1 ? (
        <ParamSlider
          id="copies-gap"
          param={GAP}
          value={gap ?? laid.gap}
          dirty={false}
          unit="mm"
          restLabel=""
          onValue={(next) => {
            setGap(next)
            clearTimeout(settle.current)
            settle.current = setTimeout(() => copies.setGap(next), 400)
          }}
        />
      ) : null}
    </div>
  )
}

/** Which plate is on the stage, once they differ. */
function PlateTabs({ copies }: { copies: Laid }) {
  const plates = copies.laid?.plates ?? []
  if (plates.length < 2) return null
  let next = 1
  return (
    <div role="tablist" aria-label="Plates" className="panel absolute top-4 left-1/2 z-10 flex max-w-full -translate-x-1/2 gap-1 rounded-[6px] p-1">
      {plates.map(({ times }, i) => {
        const first = next
        next += times
        const on = copies.shown === i
        return (
          <button key={i} type="button" role="tab" aria-selected={on} onClick={() => copies.show(i)}
            className={clsx("mono-label shrink-0 rounded-[3px] px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-accent", on ? "bg-ink text-ground" : "text-ink-soft hover:bg-raised")}>
            {times === 1 ? `Plate ${first}` : `Plates ${first}-${next - 1}`}
          </button>
        )
      })}
    </div>
  )
}

/** The search as it runs, with the way to take what it has. */
function FillingBar({ copies }: { copies: Laid }) {
  const { laid } = copies
  if (copies.asking || laid?.status !== "searching") return null
  return (
    <div role="group" aria-label="Filling the plate" className="panel absolute bottom-4 left-1/2 z-20 flex w-max max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-3 rounded-[6px] py-1.5 pr-1.5 pl-3 text-[13px] leading-[18px] text-ink">
      <span aria-hidden className="size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />
      {laid.fits ? (
        <span><b className="font-medium">{laid.fits} {laid.fits === 1 ? "fits" : "fit"} so far.</b> Turning copies to make room for more.</span>
      ) : (
        <span>Laying out the first copies.</span>
      )}
      {laid.fits ? <Button onClick={() => void copies.stop()}>Stop at {laid.fits}</Button> : null}
    </div>
  )
}

/** What the bed is, and what the shaded part of it means. */
function PlateCaption({ copies, printer }: { copies: Laid; printer: string }) {
  const { laid } = copies
  if (!laid || laid.status === "searching") return null
  return (
    <div className="mono-caption pointer-events-none absolute right-4 bottom-5 left-28 z-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-on-stage-muted">
      <span>{printer} · {laid.bed[0]} × {laid.bed[1]} mm</span>
      {laid.kept_clear.length ? (
        <span className="flex items-center gap-2"><span aria-hidden className="size-3 bg-panel-edge" /> Kept clear for the printer</span>
      ) : null}
    </div>
  )
}

/** What a plate of copies is laid out on. The key changes with anything the layout depends on. */
export type CopiesPrinter = { key: string; name: string }

/** One part's print plate: as many copies as it holds, or as many as the person wants. */
export default function CopiesPlate({ ref, part, printer, building, floorGrid, back, onBack, onChoosePrinter, save, slicer, onOpenInSlicer }: {
  ref?: Ref<HTMLDivElement>
  part: Part
  /** Null until the project has a printer, because the bed decides the count. */
  printer: CopiesPrinter | null
  /** A changed part is on its way, so what is on the plate is the old one. */
  building?: boolean
  floorGrid?: boolean
  /** Where the way out goes: "Back to Hook", "All parts". */
  back: string
  onBack: () => void
  onChoosePrinter: () => void
  save: (filename: string, blob: Blob) => Promise<string | void>
  slicer: { name: string; app: string } | null
  onOpenInSlicer?: (filename: string, blob: Blob, app: string) => Promise<void>
}) {
  const copies = useCopies({
    partId: part.id,
    runId: part.build?.id ?? null,
    built: part.build?.status === "ok",
    values: part.overrides ?? {},
    params: part.params,
    printerKey: printer?.key ?? null,
  })
  const { laid, shown, status } = copies
  const plates = laid?.plates ?? []
  const failed = part.build?.status === "error"
  const blocked = copies.busy || building || failed || plates.length === 0
  const priced = status?.state === "succeeded" ? status : null

  const send = async (title: string, work: () => Promise<string>) => {
    const id = `copies-${part.id}-${Date.now()}`
    activity({ id, title, tone: "working" })
    try {
      activity({ id, title, detail: await work(), tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The plate did not export."), tone: "fail" })
    }
  }
  const sentences = (...said: (string | null | false)[]) => said.filter(Boolean).map((line) => `${line}.`).join(" ")
  const download = () =>
    send(`Exporting ${copies.total} ${copies.total === 1 ? "copy" : "copies"} of ${spokenName(part)}`, async () => {
      const done: string[] = []
      for (const [i, { times }] of plates.entries()) {
        const { blob, filename, note } = await exportCopies(part.id, i)
        const where = await save(filename, blob)
        done.push(sentences(where ? `Saved to ${where}` : `Saved ${filename}`, note, times > 1 && `Print it ${times} times`))
      }
      return done.join(" ")
    })
  const open = (app: { name: string; app: string }) =>
    send(`Opening a plate of ${spokenName(part)} in ${app.name}`, async () => {
      const { blob, filename, note } = await exportCopies(part.id, shown)
      await onOpenInSlicer!(filename, blob, app.app)
      const times = plates[shown].times
      return sentences("Saved to Downloads", note, times > 1 && `Print it ${times} times`)
    })

  return (
    <>
      <StageColumn>
        <div ref={ref} className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          {laid && plates.length ? (
            <ViewerIsland
              glbUrl={copies.glbUrl(shown)}
              instantSwap
              bed={laid.bed}
              keptClear={laid.kept_clear}
              floorGrid={floorGrid}
              viewCube
              className={clsx("min-h-0 flex-1 transition-opacity duration-300", (building || copies.asking) && "opacity-45")}
            />
          ) : (
            <EmptyProject
              title={!printer ? "No printer yet" : copies.busy || !(laid || copies.error) ? "Laying out the copies" : "Nothing on the plate"}
              caption={
                !printer
                  ? "The size of its bed decides how many copies fit."
                  : copies.busy || !(laid || copies.error)
                  ? "The first ones appear here in a moment."
                  : copies.error ? "The copies could not be laid out." : "This part is bigger than the bed."
              }
            />
          )}
          <PlateTabs copies={copies} />
          <FillingBar copies={copies} />
          {printer ? <PlateCaption copies={copies} printer={printer.name} /> : null}
        </div>
      </StageColumn>

      <aside aria-label="Print plate" className="panel flex w-[288px] shrink-0 flex-col overflow-hidden">
        <PanelStrip label="Print plate" inset={16} />
        <button type="button" onClick={onBack}
          className="flex h-10 shrink-0 items-center gap-2 border-b border-line-soft px-4 text-left text-[13px] leading-[18px] font-medium text-ink-soft hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
          <Icon name="chevron-left" className="shrink-0" />
          <span className="truncate">{back}</span>
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto py-4">
          <CopiesPanel copies={copies} name={spokenName(part)} printer={!!printer} onChoosePrinter={onChoosePrinter} />
        </div>
        <div className="flex flex-col gap-3 border-t border-line bg-ground px-4 py-3">
          <dl className={clsx("flex flex-col gap-3", status?.state === "queued" && "motion-safe:animate-pulse")}>
            {[
              ["Print time", priced?.seconds ? printTime(priced.seconds) : null],
              ["Each copy", priced?.seconds && copies.total > 1 ? printTime(priced.seconds / copies.total) : null],
              ["Filament", priced?.grams ? `${Math.round(priced.grams)} g` : null],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-[13px] text-ink-soft">
                <dt>{label}</dt>
                <dd className="mono-value text-ink">{value ?? "-"}</dd>
              </div>
            ))}
          </dl>
          {failed ? (
            <p role="alert" className="text-xs leading-4 text-fail">The last change to this part did not build. Fix the part to export its copies.</p>
          ) : status?.state === "failed" ? (
            <p role="alert" className="text-xs leading-4 text-fail">No print time for this plate: {status.error}</p>
          ) : null}
          <div className="flex flex-col gap-2">
            <Button variant="accent" size="md" icon="download" disabled={blocked} onClick={() => void download()}>
              {plates.length > 1 ? `Export ${plates.length} files` : "Export 3MF"}
            </Button>
            {slicer && onOpenInSlicer ? (
              <Button variant="outline" size="md" disabled={blocked} onClick={() => void open(slicer)}>
                {plates.length > 1 ? `Open this plate in ${slicer.name}` : `Open in ${slicer.name}`}
              </Button>
            ) : null}
          </div>
        </div>
      </aside>
    </>
  )
}
