import { useCallback, useEffect, useRef, useState } from "react"
import { Button, Icon, typedNumber, words, type ExportStatus, type Param, type Params } from "@nurb/ui"
import { ApiError, askCopies, copiesGlbUrl, fetchCopies, sliceCopies, stopCopies, type Copies, type SliceResult } from "./api"

type Ask = { copies: number | null; gap: number | null }
/** A settled fill, kept to say how the next one compares. */
type Settled = { fits: number; values: Params }

const FILL: Ask = { copies: null, gap: null }
// What was last wanted of each part, so changing a size and coming back to the plate lays
// it out again and says what the change was worth.
const kept = new Map<string, { wanted: Ask; settled: Settled | null }>()

const ONE: Ask = { copies: 1, gap: null }
const WIDEST_GAP = 10 // mm, the engine's own limit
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
 * follows along, and asks again whenever the part or its printer changes underneath. One
 * copy is the part's own print file, so nothing is asked until somebody wants more.
 */
export function useCopies({
  partId,
  runId,
  built,
  values,
  params,
  printerKey,
  fill = false,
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
  /** Open with as many as the plate holds. */
  fill?: boolean
}) {
  const [laid, setLaid] = useState<Copies | null>(null)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shown, show] = useState(0)
  const [against, setAgainst] = useState<Settled | null>(null)
  const [price, setPrice] = useState<{ key: string; said?: SliceResult; error?: string } | null>(null)
  const wanted = useRef<Ask>(fill ? { ...FILL, gap: kept.get(partId)?.wanted.gap ?? null } : kept.get(partId)?.wanted ?? ONE)
  const [several, setSeveral] = useState(wanted.current.copies !== 1)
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

  // The engine still holds a plate that was laid out before the page was left.
  useEffect(() => {
    if (!several) return
    const controller = (request.current = new AbortController())
    fetchCopies(partId, undefined, controller.signal)
      .then((now) => {
        if (controller.signal.aborted) return
        // One more copy turned it on. `ask` turns it on again when the engine holds no plate that fits.
        setAsking(false)
        if (now && now.asked === wanted.current.copies && (wanted.current.gap === null || now.gap === wanted.current.gap)) return follow(partId, now, full, controller.signal)
        if (printerKey) return ask(wanted.current, true)
      })
      .catch((failure) => {
        if (aborted(failure)) return
        setAsking(false)
        setError(
          failure instanceof ApiError && failure.status === 404
            ? "The computer running this project has an older nurb. Update it to lay out copies."
            : message(failure, "The copies did not load.")
        )
      })
    return () => request.current?.abort()
  }, [partId, several])

  useEffect(() => {
    if (seen.current === basis || !built) return
    seen.current = basis
    if (several && printerKey) void ask(wanted.current, true)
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
    ? { state: "succeeded", grams: said.grams, seconds: said.seconds, slicer: said.slicer }
    : said.kind === "choose" || said.kind === "slicer"
    ? null
    : { state: "failed", error: said.error ?? "the slicer did not answer" }

  return {
    /** More than one is wanted, so the plate is this one's and not the part's own. */
    several,
    laid,
    asking,
    busy,
    error,
    note: copiesNote(laid, asking, against, full),
    count: several ? wanted.current.copies ?? countOf(laid) : 1,
    total: total(laid),
    /** The plate on the stage. */
    shown: Math.min(shown, Math.max(0, (laid?.plates.length ?? 0) - 1)),
    show,
    glbUrl: (plate: number) => copiesGlbUrl(partId, plate, drawn),
    status,
    ask: (copies: number | null) => {
      show(0)
      const next = { copies, gap: wanted.current.gap }
      if (copies === 1) {
        request.current?.abort()
        want(next)
        setAsking(false)
        setError(null)
        setLaid(null)
        setSeveral(false)
      } else if (several) void ask(next)
      else {
        want(next)
        setAsking(true)
        setSeveral(true)
      }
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

const step = "flex size-7 items-center justify-center text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:opacity-40"

/** How many to print: one fewer, a number to type, one more. */
export function CopiesStepper({ copies, name, disabled }: { copies: Laid; name: string; disabled: boolean }) {
  const { count } = copies
  const [text, setText] = useState<string | null>(null)
  const commit = () => {
    const typed = Math.round(Number(text))
    if (text !== null && text.trim() !== "" && Number.isFinite(typed)) {
      const next = Math.min(9999, Math.max(1, typed))
      if (next !== count) copies.ask(next)
    }
    setText(null)
  }
  return (
    <div className="flex shrink-0 items-center rounded-[4px] border border-line">
      <button type="button" aria-label="One fewer copy" disabled={count <= 1} onClick={() => copies.ask(count - 1)} className={step}>
        <Icon name="minus" />
      </button>
      <input
        aria-label={`Copies of ${name}`}
        inputMode="numeric"
        disabled={disabled}
        value={text ?? String(count)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setText(e.target.value.replace(/\D/g, ""))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur()
          if (e.key === "Escape") {
            e.stopPropagation()
            setText(null)
          }
        }}
        className="mono-value w-9 bg-transparent text-center text-ink focus:bg-raised focus:outline-none"
      />
      <button type="button" aria-label="One more copy" disabled={disabled || count >= 9999} onClick={() => copies.ask(count + 1)} className={step}>
        <Icon name="plus" />
      </button>
    </div>
  )
}

/** What only several copies need: filling the plate, and how close they stand. */
export function CopiesOptions({ copies }: { copies: Laid }) {
  const { laid, busy, count } = copies
  const [gap, setGap] = useState<string | null>(null)
  const filled = !!laid?.full && count >= laid.fits
  const commit = () => {
    const next = typedNumber(gap ?? "")
    if (Number.isFinite(next) && laid && next !== laid.gap) copies.setGap(Math.max(0, Math.min(WIDEST_GAP, next)))
    setGap(null)
  }
  return (
    <>
      {busy || (filled && (laid.most || !laid.fits)) ? null : (
        <Button size="md" className="w-full" icon="grid" onClick={() => (filled ? copies.again() : copies.ask(null))}>
          {filled ? "Look for room again" : "Fill the plate"}
        </Button>
      )}
      {laid && copies.total > 1 ? (
        <label className="flex items-center justify-between gap-2">
          <span className="text-label font-normal text-ink-soft">Gap between copies</span>
          <span className="mono-value flex h-7 items-center gap-1 rounded-[4px] border border-line px-2 text-ink focus-within:border-ink">
            <input
              inputMode="decimal"
              value={gap ?? String(laid.gap)}
              onChange={(e) => setGap(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur()
                if (e.key === "Escape") {
                  e.stopPropagation()
                  setGap(null)
                }
              }}
              className="w-8 bg-transparent text-right outline-none"
            />
            <span className="text-muted">mm</span>
          </span>
        </label>
      ) : null}
    </>
  )
}

/** The search as it runs, with the way to take what it has. */
export function FillingBar({ copies }: { copies: Laid }) {
  const { laid } = copies
  if (copies.asking || laid?.status !== "searching") return null
  return (
    <div role="group" aria-label="Filling the plate" className="panel pointer-events-auto flex min-h-10 w-max max-w-full items-center gap-3 rounded-[8px] py-1.5 pr-1.5 pl-3 text-[13px] leading-[18px] text-ink">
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

/** What a plate of copies is laid out on. The key changes with anything the layout depends on. */
export type CopiesPrinter = { key: string; name: string }
