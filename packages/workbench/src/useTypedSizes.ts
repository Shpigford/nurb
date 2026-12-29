import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { colorName, inches, isLength, saidIn, unitOf, words, type Param, type Params, type SavedChange, type Variant } from "@nurb/ui"
import { spokenName } from "./cards"
import { nearestSize, saveSize, stopAttempt, type Part, type SizeSaved } from "./api"

type Value = SavedChange["to"]

/** What the row over the size line says. */
export type TypedRow =
  | { kind: "saved"; param: Param; from: Value; variant: string | null }
  /** It is not in the part. With `limit` nobody tried to build it, because the size can't be that. */
  | { kind: "held"; param: Param; from: Value; to: Value; variant: string | null; why: string; near?: number; limit?: boolean }
  | { kind: "lost"; param: Param; from: Value; to: Value; variant: string | null }
  | { kind: "note"; text: string }

interface Done {
  param: Param
  from: Value
  to: Value
  variant: string | null
}

/** Whether what a save checks is what the page shows: not with other values on the page, nor for a size other parts share. */
export const builtOnce = (param: Param | undefined, others: Params) => !param?.shared?.plain && !Object.keys(others).length

/** A size on its way into the part, or in it before the page has read that it is. */
interface Moving extends Done {
  /** What the page can still read of this size while it catches up: what it was, and each number this page saved since. */
  seen: Value[]
  /** It is still what the page shows. Not once the person has gone on to other values, while it is saved all the same. */
  shown: boolean
}

/** "28-9/16 in", "120 mm", "3" or "on", in the size's own unit. */
export function valueSaid(param: Param, value: Value): string {
  if (typeof value === "boolean") return value ? "on" : "off"
  if (param.kind === "color") return colorName(String(value))
  if (typeof value !== "number") return param.kind === "artwork" ? words(value) : value.trim() || "empty"
  const said = saidIn(param)
  if (said) return `${said.text(value)} ${said.unit}`
  const unit = param.kind === "float" ? unitOf(param) : ""
  return `${+value.toFixed(3)}${unit === "mm" ? " mm" : unit}`
}

/** Both values, by their codes where two colors have one name. */
export function bothSaid(param: Param, from: Value, to: Value): [string, string] {
  const said: [string, string] = [valueSaid(param, from), valueSaid(param, to)]
  return param.kind === "color" && said[0] === said[1] ? [String(from).toUpperCase(), String(to).toUpperCase()] : said
}

/** "Arm thickness", "2 → 3.2 mm" */
export function moveSaid(param: Param, from: Value, to: Value): { name: string; said: string } {
  const [was, now] = bothSaid(param, from, to)
  const unit = / (mm|in)$/.exec(now)?.[0]
  const said = `${unit && was.endsWith(unit) ? was.slice(0, -unit.length) : was} → ${now}`
  return { name: nameOf(param), said: param.kind === "layout" || said.length > 26 ? "Changed" : said }
}

/** "Font was Heavy", or "Letters changed" where the old value or the name makes no sentence. */
export function wasSaid(param: Param, value: Value): string {
  const [name, old] = [nameOf(param), valueSaid(param, value)]
  const many = /[^s]s$/.test(name) && !/(us|is)$/.test(name)
  return param.kind === "layout" || many || old.length > 28 ? `${name} changed` : `${name} was ${old}`
}

/** A size as the card says it: a design whose card is in inches takes and says its lengths in them, also where it counts in mm. */
export const inUnit = (param: Param, unit?: "in"): Param => (unit === "in" && !param.unit && isLength(param) && unitOf(param) === "mm" ? { ...param, kind: "float", unit, mm: param.mm ?? 1 } : param)

/** The finest step an answer is offered in, in the size's own numbers. */
const gridOf = (param: Param) => saidIn(param)?.step

/** A size of the part, or a shared setting none of its sizes stands for. */
export const sizeOf = (part: Part, name: string): Param | undefined => part.params.find((p) => p.name === name) ?? part.shared?.find((p) => p.name === name)

/** Only a shared file has it, so no build of this part can be asked for with it. */
export const onlyShared = (name: string) => name.includes(".")

const held = (part: Part, name: string, variant: string | null): Value | undefined => {
  const own = sizeOf(part, name)?.default
  return variant === null ? own : (part.variants?.find((v) => v.name === variant)?.values[name] as Value | undefined) ?? own
}

/**
 * Sizes that are saved the moment they are typed. One at a time for a part and in the order they were typed, so none
 * is lost, and each says what it was, so nothing the agent did since is either. A part that is left while its size is
 * on the way still gets it.
 */
export function useTypedSizes(
  part: Part | null,
  tried: { current: Set<string> },
  /** `saved` says the save on its way builds it, so the page doesn't have to. */
  onShow: (name: string, value: Value, variant: string | null, saved?: boolean) => void,
  /** The page goes back to what it showed before a size that was stopped, which needs no build. */
  onBack: (name: string, value: Value, variant: string | null) => void
) {
  const [row, setRow] = useState<TypedRow | null>(null)
  const [moving, setMoving] = useState<Moving[]>([])
  const [waiting, setWaiting] = useState(false)
  const latest = useRef(part)
  latest.current = part
  const show = useRef(onShow)
  show.current = onShow
  const back = useRef(onBack)
  back.current = onBack
  const done = useRef<Done[]>([])
  const ours = useRef(new Set<string | null>())
  const queue = useRef(Promise.resolve())
  const busy = useRef({ saves: 0 })
  const [sending, setSending] = useState(false)
  // The save the engine is on, and for each size the last one asked for, which is the only one that counts.
  const flying = useRef<{ part: string; key: string; attempt: string } | null>(null)
  const newest = useRef(new Map<string, string>())
  // What the part holds by this page's own saves, until the page reads the part again.
  const mine = useRef(new Map<string, { value: Value; seen: Value[] }>())
  const turn = useRef(0)
  // An Undo asked for while something is still being saved comes right after it.
  const owed = useRef(0)
  const onOwed = useRef(() => {})
  const partId = part?.id

  useEffect(() => {
    turn.current++
    // What the last part is still saving goes on by itself, and nothing here waits for it.
    queue.current = Promise.resolve()
    busy.current = { saves: 0 }
    flying.current = null
    done.current = []
    owed.current = 0
    mine.current = new Map()
    newest.current = new Map()
    setRow(null)
    setMoving([])
    setWaiting(false)
    setSending(false)
  }, [partId])

  // A revision from somebody else: what the row says is about a part that is no longer there.
  const seen = useRef(part?.revision_id)
  useEffect(() => {
    if (seen.current === part?.revision_id) return
    seen.current = part?.revision_id
    if (!busy.current.saves) foreign()
  }, [part?.revision_id])
  /** When the revision on the page is not one of these saves, what the page reads is all that counts. */
  const foreign = () => {
    if (ours.current.has(latest.current?.revision_id ?? null)) return false
    mine.current = new Map()
    setMoving([])
    setRow(null)
    return true
  }

  // The page has read what was saved, or something newer, so it can speak for itself again.
  useEffect(() => {
    if (!part) return
    setMoving((was) => {
      const left = was.filter((m) => {
        const now = held(part, m.param.name, m.variant)
        return now !== m.to && now !== undefined && m.seen.includes(now)
      })
      return left.length === was.length ? was : left
    })
  }, [part?.params, part?.shared, part?.variants])

  const saved = (of: Part, name: string, variant: string | null) => {
    const base = held(of, name, variant)
    const own = mine.current.get(`${variant}:${name}`)
    return own && base !== undefined && own.seen.includes(base) ? own.value : base
  }

  const send = useCallback((change: Done, trying: Params, undo = false) => {
    const of = latest.current
    if (!of) return
    const { param, to, variant } = change
    const { name } = param
    const mineTurn = turn.current
    const here = () => turn.current === mineTurn
    const key = `${variant}:${name}`
    const attempt = crypto.randomUUID()
    newest.current.set(key, attempt)
    // The same size again: the value before it is wanted by nobody now, so its work ends here.
    if (flying.current?.part === of.id && flying.current.key === key) void stopAttempt(of.id, flying.current.attempt).catch(() => {})
    const mineBusy = busy.current
    if (!mineBusy.saves++) ours.current.add(of.revision_id)
    setSending(true)
    setMoving((was) => {
      const before = was.find((m) => m.param.name === name && m.variant === variant)
      const seen = [...(before ? [...before.seen, before.to] : mine.current.get(key)?.seen ?? []), change.from, held(of, name, variant) ?? change.from]
      return [...was.filter((m) => m !== before), { ...change, seen, shown: !onlyShared(name) }]
    })
    if (!undo) setRow(null)
    const slow = setTimeout(() => here() && setWaiting(true), 1000)
    const drop = () => setMoving((was) => was.filter((m) => m.param.name !== name || m.variant !== variant || m.to !== to))
    queue.current = queue.current.then(async () => {
      const was = (here() ? saved(latest.current?.id === of.id ? latest.current : of, name, variant) : change.from) ?? change.from
      const typed = Object.keys(trying).filter((other) => tried.current.has(other))
      const asked = { name, value: to, was, variant, trying, undo, attempt, ...(typed.length && { typed }) }
      const wrote = mine.current.get(key)?.seen ?? []
      const wanted = () => !here() || newest.current.get(key) === attempt
      let answer: SizeSaved | null = null
      if (here()) flying.current = { part: of.id, key, attempt }
      try {
        answer = wanted() ? await saveSize(of.id, asked) : { refused: "", why: "stopped" }
        // The part has a number this page put there itself, so nobody else's is written over.
        if (!undo && "refused" in answer && answer.why === "moved" && answer.now !== undefined && wrote.includes(answer.now)) answer = await saveSize(of.id, { ...asked, was: answer.now })
      } catch {
        // No answer at all, which the row says.
      }
      clearTimeout(slow)
      if (flying.current?.attempt === attempt) flying.current = null
      mineBusy.saves--
      if (!here()) return
      if (!mineBusy.saves) {
        setWaiting(false)
        setSending(false)
        if (owed.current) {
          owed.current--
          setTimeout(() => here() && onOwed.current(), 0)
        }
      }
      // Another number for this size is already on its way, and it has the last word.
      if (answer && !("refused" in answer)) {
        ours.current.add(answer.revision_id)
        mine.current.set(key, { value: to, seen: [...wrote, was, to] })
        if (!undo && answer.change) done.current.push({ param, from: answer.change.from, to, variant })
        // Somebody else changed the part after it. What it says now is on its way to the page.
        if (!busy.current.saves && latest.current?.revision_id !== answer.revision_id && foreign()) return
        if (undo) setRow(null)
        else if (answer.change) setRow({ kind: "saved", param, from: answer.change.from, variant })
        else drop()
        return
      }
      if (answer?.why === "stopped") {
        // Stopped by the person. One that gave way to a newer value of the same size leaves the page to that.
        if (newest.current.has(key) && !wanted()) return
        if (undo) done.current.push({ param, from: to, to: was, variant })
        drop()
        back.current(name, was, variant)
        return
      }
      if (!answer || answer.why === "slow") {
        setRow({ kind: "lost", param, from: was, to, variant })
        drop()
        // Nothing was built at it, so the numbers say what the model on the stage is.
        if (builtOnce(param, trying)) back.current(name, was, variant)
        return
      }
      if (answer.why === "moved") {
        const text = answer.now === undefined ? answer.refused : `${nameOf(param)} is ${valueSaid(param, answer.now)} now, so ${undo ? "nothing was undone" : "it was not changed"}.`
        drop()
        setRow({ kind: "note", text })
        if (answer.now !== undefined) show.current(name, answer.now, variant)
        return
      }
      drop()
      setRow({ kind: "held", param, from: was, to, variant, why: answer.refused })
      if (answer.why === "check" && typeof to === "number" && typeof was === "number") {
        const near = await nearestSize(of.id, { ...asked, grid: gridOf(param) }).catch(() => null)
        if (here() && near !== null) setRow((now) => (now?.kind === "held" && now.param.name === name && now.to === to ? { ...now, near } : now))
      }
    })
  }, [])

  /** Put a size in the part. `trying` is everything else on the page that is not saved. For another part it answers why it was refused, or null. */
  const save = useCallback((of: Part, param: Param, from: Value, to: Value, variant: string | null, trying: Params): Promise<string | null> | void => {
    if (latest.current?.id === of.id) return send({ param, from, to, variant }, trying)
    // The page has gone on to another part, and this one still gets its last change.
    return saveSize(of.id, { name: param.name, was: from, value: to, variant, trying }).then((answer) => ("refused" in answer ? answer.refused : null), () => "Try again.")
  }, [send])

  /** End what is being saved, and everything waiting behind it. The page goes back to what the part has. */
  const stop = useCallback(() => {
    newest.current.clear()
    owed.current = 0
    if (flying.current) void stopAttempt(flying.current.part, flying.current.attempt).catch(() => {})
  }, [])

  /** Send again what never got an answer. */
  const again = useCallback((trying: Params) => {
    if (row?.kind !== "lost") return
    const { [row.param.name]: _, ...rest } = trying
    const others = row.variant === null ? rest : {}
    show.current(row.param.name, row.to, row.variant, builtOnce(row.param, others))
    send(row, others)
  }, [row, send])

  /** The page shows other values now, so none of these lies over them. */
  const release = useCallback((next: Params) => {
    setMoving((was) => (was.some((m) => m.shown && next[m.param.name] !== m.to) ? was.map((m) => (next[m.param.name] === m.to ? m : { ...m, shown: false })) : was))
    setRow((was) => (was && (was.kind === "held" || was.kind === "lost") && next[was.param.name] !== was.to ? null : was))
  }, [])

  /** Take the last one back. False when there is nothing left to take back. */
  const undo = useCallback((trying: Params): boolean => {
    if (row?.kind === "held" || row?.kind === "lost") {
      setRow(null)
      show.current(row.param.name, row.from, row.variant)
      return true
    }
    if (busy.current.saves) {
      owed.current++
      return true
    }
    const of = latest.current
    for (let last = done.current.pop(); of && last; last = done.current.pop()) {
      const now = saved(of, last.param.name, last.variant)
      // It was put back some other way, in the chat or in History.
      if (now === last.from) continue
      if (now !== last.to) {
        setRow({ kind: "note", text: `${nameOf(last.param)} is ${now === undefined ? "gone" : valueSaid(last.param, now)} now, so nothing was undone.` })
        return true
      }
      const { [last.param.name]: _, ...rest } = trying
      show.current(last.param.name, last.from, last.variant, builtOnce(last.param, rest))
      send({ ...last, from: last.to, to: last.from }, rest, true)
      return true
    }
    return false
  }, [row, send])

  /** Put back a change the chat tells of, on this part or another one of the project. */
  const putBack = useCallback(async (of: Part, param: Param, change: SavedChange) => {
    if (latest.current?.id === of.id) {
      const now = saved(of, param.name, change.variant)
      if (now !== change.to) return setRow({ kind: "note", text: `${nameOf(param)} is ${now === undefined ? "gone" : valueSaid(param, now)} now, so nothing was undone.` })
      const { [param.name]: _, ...rest } = change.variant === null ? of.overrides ?? {} : {}
      show.current(param.name, change.from, change.variant, builtOnce(param, rest))
      return send({ param, from: change.to, to: change.from, variant: change.variant }, rest, true)
    }
    const { [param.name]: _, ...trying } = of.overrides ?? {}
    const answer = await saveSize(of.id, { name: change.name, was: change.to, value: change.from, variant: change.variant, trying, undo: true }).catch(() => ({ refused: "Try again." }))
    if ("refused" in answer) setRow({ kind: "note", text: `${spokenName(of)} was not changed. ${answer.refused}` })
  }, [send])

  /** A saved size has another name now, and what can be taken back in it goes by that. */
  const renamed = useCallback((from: string, to: string) => {
    for (const last of done.current) if (last.variant === from) last.variant = to
    setRow((was) => (was && "variant" in was && was.variant === from ? { ...was, variant: to } : was))
    for (const [key, value] of [...mine.current]) if (key.startsWith(`${from}:`)) mine.current.set(to + key.slice(from.length), value)
  }, [])

  const patch = useMemo(() => {
    const own = new Map(moving.filter((m) => m.variant === null).map((m) => [m.param.name, m.to]))
    return {
      /** The part's settings as they are about to be, so nothing on the page calls a size unsaved while it is being saved. */
      params: (params: Param[]) => (own.size ? params.map((p) => (own.has(p.name) ? { ...p, default: own.get(p.name)! } : p)) : params),
      variants: (variants: Variant[]) => variants.map((v) => {
        const its = moving.filter((m) => m.variant === v.name)
        return its.length ? { ...v, values: { ...v.values, ...Object.fromEntries(its.map((m) => [m.param.name, m.to])) } } : v
      }),
      values: Object.fromEntries(moving.filter((m) => m.shown).map((m) => [m.param.name, m.to])) as Params,
    }
  }, [moving])

  /** The shared size on its way, whose parts are all being checked. */
  const checking = waiting ? moving.find((m) => m.variant === null && m.param.shared?.plain)?.param ?? null : null

  return { row, setRow, onOwed, waiting, checking, saving: moving.length > 0, sending, stop, save, again, release, undo, putBack, renamed, patch }
}

export const nameOf = (param: Param) => {
  const name = (onlyShared(param.name) ? param.name.slice(param.name.indexOf(".") + 1).toLowerCase() : param.name).replace(/_(mm|deg|degrees)$/, "").replace(/_/g, " ").trim()
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/** A number of the size line as it reads there: to a tenth of a mm, or to a sixteenth of an inch. */
export const lineText = (mm: number, unit?: "in") => (unit === "in" ? inches(mm) : String(Math.round(mm * 10) / 10))
