import { useCallback, useEffect, useRef, useState, type Ref } from "react"
import clsx from "clsx"
import { Button, Icon, ParamSlider, words, type ExportStatus, type Param, type Params } from "@nurb/ui"
import { ApiError, askCopies, copiesGlbUrl, fetchCopies, sliceCopies, stopCopies, type Copies, type SliceResult } from "./api"

type Ask = { copies: number | null; gap: number | null }
/** A settled fill, kept to say how the next one compares. */
type Settled = { fits: number; values: Params }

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
export function useCopies({
  partId,
  runId,
  built,
  values,
  params,
  printerKey,
}: {
  partId: string | null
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
  const [shown, show] = useState<number | null>(null)
  const [supported, setSupported] = useState(false)
  const [against, setAgainst] = useState<Settled | null>(null)
  const [price, setPrice] = useState<{ key: string; said?: SliceResult; error?: string } | null>(null)
  const wanted = useRef<Ask | null>(null)
  const settled = useRef<Settled | null>(null)
  const request = useRef<AbortController | null>(null)
  const seen = useRef<string | null>(null)
  const full = { ...Object.fromEntries(params.map((p) => [p.name, p.default])), ...values } as Params
  const basis = `${runId}|${printerKey}`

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
    if (now?.error) setError(now.error)
  }, [])

  const ask = async (next: Ask, compare = false, again?: boolean) => {
    if (!partId) return
    request.current?.abort()
    const controller = (request.current = new AbortController())
    wanted.current = next.copies === 1 ? null : next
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

  // The engine remembers a plate across a reload and a trip to another part.
  useEffect(() => {
    const controller = (request.current = new AbortController())
    seen.current = basis
    wanted.current = settled.current = null
    setLaid(null)
    setAsking(false)
    setError(null)
    show(null)
    setAgainst(null)
    setSupported(false)
    if (partId) {
      fetchCopies(partId, undefined, controller.signal)
        .then((now) => {
          if (controller.signal.aborted) return
          setSupported(true)
          if (!now || now.asked === 1) return
          wanted.current = { copies: now.asked, gap: now.gap }
          show(0)
          return follow(partId, now, full, controller.signal)
        })
        .catch((failure) => {
          // An older engine on another computer has no copies, so the block stays away.
          if (!aborted(failure) && !(failure instanceof ApiError && failure.status === 404)) setSupported(true)
        })
    }
    return () => request.current?.abort()
  }, [partId])

  useEffect(() => {
    if (seen.current === basis || !built) return
    seen.current = basis
    if (wanted.current && printerKey) void ask(wanted.current, true)
    else if (!wanted.current) setLaid(null)
  }, [basis, built])

  const busy = asking || laid?.status === "searching"
  const plated = total(laid) > 1
  const drawn = laid ? `${laid.id}-${laid.fits}-${total(laid)}` : ""
  const key = plated && !busy ? drawn : null

  useEffect(() => {
    if (!key || !partId || !laid) return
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
    supported,
    laid,
    asking,
    busy,
    error,
    note: copiesNote(laid, asking, against, full),
    /** More than one copy is on the plate, so the plate is what downloads. */
    plated,
    count: countOf(laid),
    total: total(laid),
    /** The plate on the stage, or null for the part itself. */
    shown: plated && shown !== null ? Math.min(shown, laid!.plates.length - 1) : null,
    show,
    glbUrl: (plate: number) => copiesGlbUrl(partId!, plate, drawn),
    status,
    ask: (copies: number | null) => {
      show(copies === 1 ? null : 0)
      void ask({ copies, gap: wanted.current?.gap ?? null })
    },
    /** Another go at a plate that came out full, which can find a place the last one missed. */
    again: () => void ask({ copies: laid && countOf(laid) > laid.fits ? laid.asked : null, gap: wanted.current?.gap ?? null }, true, true),
    setGap: (gap: number) => void ask({ copies: laid?.asked ?? null, gap }),
    stop: async () => {
      if (!partId) return
      request.current?.abort()
      request.current = new AbortController()
      setAsking(false)
      try {
        const now = await stopCopies(partId)
        if (!now) return setLaid(null)
        wanted.current = { copies: now.asked, gap: now.gap }
        setLaid(now)
      } catch (failure) {
        setError(message(failure, "The search did not stop."))
      }
    },
  }
}

type CopiesPlate = ReturnType<typeof useCopies>

/** How many to print, in the rail under the sliders. */
export function CopiesPanel({ copies, printer, onChoosePrinter }: {
  copies: CopiesPlate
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
  const note = error ?? copies.note
  const step = "flex size-7 items-center justify-center text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:opacity-40"

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 px-4">
        <div className="flex min-w-0 flex-1 flex-col">
          <label htmlFor="copies" className="text-[13px] leading-[18px] font-medium text-ink">Copies</label>
          <span role="status" className={clsx("text-xs leading-4", error ? "text-fail" : "text-muted")}>{note}</span>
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
      {copies.status?.state === "failed" ? (
        <p role="alert" className="px-4 text-xs leading-4 text-fail">No print time for this plate: {copies.status.error}</p>
      ) : null}
      {laid && copies.plated ? (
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

/** Part or plate, at the top of the stage once there is a plate to look at. */
export function PlateTabs({ ref, copies, lower }: { ref?: Ref<HTMLDivElement>; copies: CopiesPlate; lower?: boolean }) {
  const plates = copies.laid?.plates ?? []
  let next = 1
  const labels = plates.map(({ times }) => {
    const first = next
    next += times
    if (plates.length === 1) return times === 1 ? "Plate" : `Plates 1-${times}`
    return times === 1 ? `Plate ${first}` : `Plates ${first}-${next - 1}`
  })
  return (
    <div ref={ref} role="tablist" aria-label="Show on the stage" className={clsx("panel absolute left-1/2 z-10 flex max-w-full -translate-x-1/2 gap-1 rounded-[6px] p-1", lower ? "top-20" : "top-4")}>
      {["Part", ...labels].map((label, i) => {
        const on = (copies.shown ?? -1) === i - 1
        return (
          <button key={label} type="button" role="tab" aria-selected={on} onClick={() => copies.show(i ? i - 1 : null)}
            className={clsx("mono-label shrink-0 rounded-[3px] px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-accent", on ? "bg-ink text-ground" : "text-ink-soft hover:bg-raised")}>
            {label}
          </button>
        )
      })}
    </div>
  )
}

/** The search as it runs, with the way to take what it has. `raised` clears the stage tools. */
export function FillingBar({ copies, raised }: { copies: CopiesPlate; raised: boolean }) {
  const { laid } = copies
  if (copies.asking || laid?.status !== "searching") return null
  return (
    <div role="group" aria-label="Filling the plate" className={clsx("panel absolute left-1/2 z-20 flex w-max max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-3 rounded-[6px] py-1.5 pr-1.5 pl-3 text-[13px] leading-[18px] text-ink", raised ? "bottom-18" : "bottom-4")}>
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
export function PlateCaption({ copies, printer }: { copies: CopiesPlate; printer: string }) {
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
