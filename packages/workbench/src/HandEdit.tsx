import { useEffect, useRef, useState } from "react"
import { Button, Icon, countName, heardMm, inches, sizeIn, typedNumber, unitOf, useSizeSaid, useUnit, words, type HandSpot, type Params } from "@nurb/ui"
import { callOffParams, changeByHand, planByHand, restoreRevision, type HandPlan, type HandResult } from "./api"
import { nameInside } from "./cards"
import { facingWords } from "./spot"

/** Where the person clicked and what can be done there. `piece` names the part, in an assembly, and `called` is what the person calls it. */
export interface HandClick {
  spot: HandSpot
  piece?: string
  called?: string
}

type Planned = Extract<HandPlan, { id: string }>
type Saved = Extract<HandResult, { revision_id: string }>

/** A change by hand, from the action beside the click to Undo. */
export type HandEdit =
  /** `was` is the size of one made before, which is then all there is to change. */
  | { step: "asked" | "saving"; click: HandClick; size: number; plan: Planned | null; stay: Record<string, string>; tooBig?: string; was?: number; typed?: boolean }
  | { step: "refused"; click: HandClick; why: string; size?: number }
  | { step: "saved" | "undoing"; click: HandClick; size: number; saved: Saved; failed?: string; was?: number }


const START = { round: 1, hole: 4 } as const
const said = (error: unknown) => (error instanceof Error ? error.message : "nurb could not do that.")

/** What the chat is asked when a change can't be made by hand, with the spot already described. */
export function handRequest({ spot, piece, called }: HandClick, size?: number, unit?: "in"): string {
  const [x, y, z] = spot.at.map((v) => Math.round(v * 10) / 10)
  const of = piece ? ` of the ${called ?? nameInside(piece)}` : ""
  const mm = size ? `, ${sizeIn(size, unit, 3)} ${spot.kind === "round" ? "radius" : "across"}` : ""
  // In an assembly the click is where the piece stands, not in its own coordinates.
  const where = `${piece ? "in the assembly " : ""}${x}, ${y}, ${z} mm, on ${facingWords(spot.normal)}`
  return spot.kind === "round" ? `Round the edge${of} at ${where}${mm}.` : `Add a hole${of} at ${where}${mm}.`
}

/** One change at a time, on the part `partId` as it stands at `values`. */
export function useHandEdit({ partId, values, revisions, onResize, onSaved }: {
  partId?: string
  values: Params
  /** Each part's current revision, so Undo goes when something else has changed the part since. */
  revisions: Map<string, string | null>
  /** Saves another size for one made before, and gives the new revision. */
  onResize: (param: string, size: number) => Promise<string>
  /** A part was changed or put back: this one, or a piece of this assembly. */
  onSaved: (partId: string) => void
}) {
  const [edit, setEdit] = useState<HandEdit | null>(null)
  // An answer for a click the person has left says nothing, and the engine can stop looking.
  const turn = useRef(0)
  const looking = useRef<{ partId: string; attempt: string } | null>(null)
  const on = useRef(partId)
  on.current = partId
  const close = () => {
    turn.current++
    if (looking.current) void callOffParams(looking.current.partId, looking.current.attempt).catch(() => {})
    looking.current = null
    setEdit(null)
  }
  useEffect(close, [partId])
  // Seen as current once, a saved change is over when another revision takes its place.
  const landed = useRef<string | null>(null)
  const now = edit && "saved" in edit ? edit.saved : null
  useEffect(() => {
    if (!now) return void (landed.current = null)
    const current = revisions.get(now.part_id)
    if (current === now.revision_id) landed.current = now.revision_id
    else if (landed.current === now.revision_id) close()
  }, [now, revisions])

  const start = async (click: HandClick) => {
    if (!partId) return
    if (looking.current) close()
    const mine = ++turn.current
    const attempt = `hand-${Date.now()}-${mine}`
    looking.current = { partId, attempt }
    setEdit({ step: "asked", click, size: START[click.spot.kind], plan: null, stay: {} })
    const { kind, at, normal } = click.spot
    const plan = await planByHand(partId, { kind, at, normal, values, piece: click.piece, attempt }).catch((e: unknown) => ({ refused: said(e) }))
    if (mine !== turn.current) return
    looking.current = null
    setEdit((was) => {
      if (was?.step !== "asked") return was
      if ("refused" in plan) return { step: "refused", click, why: plan.refused }
      return { ...was, plan, size: was.typed ? was.size : plan.size }
    })
  }
  /** The number box again, for one made before. */
  const resize = (click: HandClick, param: string, size: number) => {
    turn.current++
    if (partId) setEdit({ step: "asked", click, size, was: size, stay: {}, plan: { id: param, part_id: partId, part: "", size, asks: [] } })
  }
  const save = async () => {
    if (edit?.step !== "asked" || !edit.plan || !partId) return
    const mine = ++turn.current
    const { click, plan, size, stay, was } = edit
    setEdit({ ...edit, step: "saving" })
    const before = revisions.get(partId)
    const asked: Promise<HandResult> = was === undefined
      ? changeByHand(partId, { plan: plan.id, size, stay })
      : onResize(plan.id, size).then((revision_id) => ({ part_id: partId, revision_id, before: before ?? "", param: plan.id, problems: [], later: [] }))
    const saved = await asked.catch((e: unknown): HandResult => ({ refused: said(e), size: was !== undefined }))
    // Another part is on the page now. Its own history has the change.
    if (on.current !== partId) return
    // Saved is saved: a card that was closed meanwhile still comes back with its Undo.
    if ("refused" in saved) {
      if (mine === turn.current) setEdit("size" in saved && saved.size ? { ...edit, tooBig: saved.refused } : { step: "refused", click, why: saved.refused, size })
      return
    }
    setEdit({ step: "saved", click, size, saved, was })
    onSaved(saved.part_id)
  }
  const undo = async () => {
    if (edit?.step !== "saved") return
    const mine = ++turn.current
    const { failed: _, ...rest } = edit
    setEdit({ ...rest, step: "undoing" })
    try {
      await restoreRevision(edit.saved.part_id, edit.saved.before, edit.saved.revision_id)
      onSaved(edit.saved.part_id)
      if (mine === turn.current) setEdit(null)
    } catch (e) {
      if (mine === turn.current) setEdit({ ...rest, step: "saved", failed: said(e) })
    }
  }
  return {
    edit,
    start,
    resize,
    save,
    undo,
    close,
    setSize: (size: number) => setEdit((was) => (was?.step === "asked" ? { ...was, size, typed: true, tooBig: undefined } : was)),
    follow: (param: string, id: string) => setEdit((was) => (was?.step === "asked" ? { ...was, stay: { ...was.stay, [param]: id } } : was)),
  }
}

const row =
  "text-label flex h-8 items-center gap-2.5 rounded-[5px] px-3 text-left whitespace-nowrap text-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"

/** "the number of brackets", or the setting's own name where that already says it counts. */
const counted = (param: string) => {
  const name = words(countName(param)).toLowerCase()
  return /count|number/.test(name) ? `the ${name}` : `the number of ${name}`
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** A number and its unit stay on one line. */
const whole = (text: string) => text.replace(/(\d) mm\b/g, "$1\u00a0mm")

/** What can be done where the person clicked, beside the click. Never a size: that is in the card. */
export function HandMenu({ click, made, onStart, onChangeSize, onAsk }: {
  click?: HandClick
  /** The clicked thing was made by hand before, so its size is what there is to change. */
  made?: boolean
  onStart?: () => void
  onChangeSize?: () => void
  onAsk?: () => void
}) {
  const { kind, tight } = click?.spot ?? {}
  return (
    <div role="group" aria-label="Change by hand" className="panel chrome ml-3.5 flex w-max flex-col p-1 group-data-[flip]:mr-3.5 group-data-[flip]:ml-0">
      {made ? (
        <button type="button" onClick={onChangeSize} className={row}>Change its size</button>
      ) : tight ? (
        <>
          <p className="text-label px-3 py-[7px] font-normal text-ink-soft">Too close to the edge for a hole</p>
          {onAsk ? <button type="button" onClick={onAsk} className={row}><Icon name="chat" className="text-ink-soft" />Ask in the chat</button> : null}
        </>
      ) : (
        <button type="button" onClick={onStart} className={row}>
          <Icon name="plus" className="text-ink-soft" />
          {kind === "round" ? "Round this edge" : "Add a hole here"}
        </button>
      )}
    </div>
  )
}

/** The size of a change by hand, its answer and its Undo, in the column on the right. */
export function HandCard({ edit, copies, onSize, onFollow, onSave, onUndo, onClose, onAsk }: {
  edit: HandEdit
  /** How many of the clicked part the assembly places, all of which change with it. */
  copies: number
  onSize: (size: number) => void
  onFollow: (param: string, id: string) => void
  onSave: () => void
  onUndo: () => void
  onClose: () => void
  onAsk?: (text: string) => void
}) {
  const { kind } = edit.click.spot
  const unit = useUnit()
  const said = useSizeSaid()
  const shown = (size: number) => (unit ? inches(size, true) : String(size))
  const read = (text: string) => (unit ? +heardMm(text, unit).toFixed(6) : typedNumber(text))
  const [text, setText] = useState(edit.step === "asked" ? shown(edit.size) : "")
  const typed = useRef(false)
  const box = useRef<HTMLInputElement>(null)
  const size = edit.step === "asked" ? edit.size : undefined
  // The first size is worked out while the card is open, and never replaces one being typed.
  useEffect(() => {
    if (typed.current || size === undefined) return
    setText(shown(size))
    // Still selected, so typing replaces it.
    const frame = requestAnimationFrame(() => document.activeElement === box.current && box.current?.select())
    return () => cancelAnimationFrame(frame)
  }, [size])

  if (edit.step === "refused") {
    return (
      <div role="alert">
        <Title>{kind === "round" ? "This edge can’t be rounded" : "No hole was added"}</Title>
        <p className="px-3.5 pt-3 pb-3.5 text-[13px] leading-[19px] text-ink-soft">{whole(edit.why)}</p>
        <div className="flex gap-2 px-3 pb-3">
          {onAsk ? (
            <Button variant="ink" size="md" className="flex-1" title="Writes the request in the chat for you to send" onClick={() => onAsk(handRequest(edit.click, edit.size, unit))}>
              Ask in the chat
            </Button>
          ) : null}
          <Button size="md" onClick={onClose}>Close</Button>
        </div>
      </div>
    )
  }

  if ("saved" in edit) {
    const { later } = edit.saved
    const problems = [...new Set(edit.saved.problems)]
    const bad = problems.length > 0
    return (
      <div role="status">
        <div className="flex min-h-10 items-center gap-1 py-1.5 pr-1.5 pl-3.5">
          <span className="text-label min-w-0 flex-1 font-semibold text-ink">
            {edit.was !== undefined ? `${kind === "round" ? "Radius" : "Diameter"} ${shown(edit.was)} to ${said(edit.size)}` : kind === "round" ? `Rounded at ${said(edit.size)}` : `${said(edit.size)} hole added`}
          </span>
          <Button variant={bad ? "ink" : "outline"} disabled={edit.step === "undoing"} onClick={onUndo}>{edit.step === "undoing" ? "Undoing…" : "Undo"}</Button>
          <button type="button" aria-label="Close" title="Close" onClick={onClose} className="flex size-7 shrink-0 items-center justify-center rounded-[4px] text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent">
            <Icon name="xmark" />
          </button>
        </div>
        {edit.failed ? <p className="px-3.5 pb-3 text-[13px] leading-[19px] text-fail">{edit.failed}</p> : null}
        {bad ? (
          <div className="flex flex-col gap-1 bg-fail-wash px-3.5 pt-2.5 pb-3 text-[13px] leading-[19px]">
            <span className="text-label font-semibold text-fail">{problems.length === 1 ? "This caused a new problem" : `This caused ${problems.length} new problems`}</span>
            {problems.slice(0, 3).map((problem) => <span key={problem} className="text-ink">{capital(whole(problem))}</span>)}
            {problems.length > 3 ? <span className="text-ink-soft">and {problems.length - 3} more</span> : null}
          </div>
        ) : later.length ? (
          <p className="border-t border-line-soft px-3.5 pt-2.5 pb-3 text-[13px] leading-[19px] text-ink-soft">
            Fine at this size. At {words(later[0].param)} {unitOf({ name: later[0].param, kind: "float", default: later[0].value }) === "mm" ? said(later[0].value) : later[0].value} it would have a problem: {later[0].message}
          </p>
        ) : null}
      </div>
    )
  }

  const { plan, stay, tooBig, was } = edit
  const saving = edit.step === "saving"
  // Untouched, it is the size itself and not the inches it reads as.
  const number = text === shown(edit.size) ? edit.size : read(text)
  const good = Number.isFinite(number) && number > 0
  const ready = !!plan && good && plan.asks.every((ask) => stay[ask.param]) && !saving && !tooBig && number !== was
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (ready) onSave()
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return
        e.stopPropagation()
        onClose()
      }}
    >
      <Title>{was !== undefined ? (kind === "round" ? "Rounded edge" : "Added hole") : kind === "round" ? "Round this edge" : "Add a hole"}</Title>
      <label className="flex h-[46px] items-center gap-2 px-3.5">
        <span className="text-label flex-1 font-normal text-ink-soft">{kind === "round" ? "Radius" : "Diameter"}</span>
        <span className="flex h-6 w-[76px] items-center gap-1 rounded-[4px] border border-line px-[7px] focus-within:border-accent">
          <input
            ref={box}
            autoFocus
            inputMode="decimal"
            value={text}
            readOnly={saving}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              typed.current = true
              setText(e.target.value)
              const next = read(e.target.value)
              if (Number.isFinite(next) && next > 0) onSize(next)
            }}
            className="mono-value min-w-0 flex-1 border-0 bg-transparent p-0 text-right text-ink outline-none"
          />
          <span aria-hidden="true" className="mono-value font-normal text-muted">{unit ?? "mm"}</span>
        </span>
      </label>
      {tooBig ? (
        <p role="alert" className="px-3.5 pb-3 text-[13px] leading-[19px] text-ink">
          {whole(tooBig)}
          {onAsk ? (
            <>
              {" "}
              <button type="button" title="Writes the request in the chat for you to send" onClick={() => onAsk(handRequest(edit.click, edit.size, unit))} className="rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent">
                Ask in the chat
              </button>
            </>
          ) : null}
        </p>
      ) : null}
      {plan?.asks.map((ask) => (
        <fieldset key={ask.param} disabled={saving} className="flex flex-col px-3.5 pb-3">
          <legend className="pb-1.5 text-[13px] leading-[19px] text-ink">If {counted(ask.param)} changes, keep it on the one that is</legend>
          {ask.options.map((option) => (
            <label key={option.id} className="text-label flex h-7 cursor-pointer items-center gap-2 font-normal text-ink">
              <input type="radio" name={`follow-${ask.param}`} checked={stay[ask.param] === option.id} onChange={() => onFollow(ask.param, option.id)} className="size-3.5 shrink-0 appearance-none rounded-full border border-panel-edge bg-ground checked:border-[4px] checked:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" />
              {option.say}
            </label>
          ))}
        </fieldset>
      ))}
      {copies > 1 ? <p className="px-3.5 pb-3 text-[13px] leading-[19px] text-ink-soft">All {copies} copies of this part change.</p> : null}
      <div className="flex gap-2 px-3 pb-3">
        <Button type="submit" variant="ink" size="md" className="flex-1" disabled={!ready}>
          {saving ? "Checking…" : !plan ? "Finding the spot…" : was !== undefined ? "Save size" : kind === "round" ? "Round edge" : "Add hole"}
        </Button>
        <Button size="md" disabled={saving} onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}

function Title({ children }: { children: string }) {
  return <h2 className="text-label flex h-10 items-center border-b border-line-soft px-3.5 font-semibold text-ink">{children}</h2>
}
