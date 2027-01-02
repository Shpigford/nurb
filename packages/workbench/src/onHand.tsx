import clsx from "clsx"
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@nurb/ui"
import { fetchOnHand, fetchOnHandOpen, sayNoThanks, type OnHand, type OnHandRow, type OnHandSaid } from "./api"
import { useLive } from "./live"
import { AllThere, curly, heading, link, soft } from "./MakeParts"
import { CountAndCost, hasCosts, onceEach, Sum } from "./costs"
import { asText, type ToBuy } from "./shopping"

/** One list: of a project, or of a design in it. */
export interface ListOf { project: string; list: string }

/** What only the app can do with the other list: sign in there, which a page in a browser can't. */
export interface OnHandDoor {
  /** Done once the person said yes in their browser, or no. */
  connect: () => Promise<unknown>
  /** Holds the parts of a list for its design. */
  keep: (about: ListOf) => Promise<unknown>
  /** Puts up the question, in nurb's own modal, which used parts go off the counts. */
  takeOff: (about: ListOf) => Promise<unknown>
  undo: (about: ListOf) => Promise<unknown>
}

/** The list of what somebody owns, for whatever shows what a design takes. Null while nurb's own counts and nothing is offered. */
export const OnHandContext = createContext<{ projectId: string; list: OnHand; door?: OnHandDoor } | null>(null)

export const isConnected = (list?: OnHand | null) => !!list && list.state !== "off"

/** Lists shorter than this are bought without looking. */
const WORTH_IT = 3

/** Each row with its answer. Null until the first one is there, or when no other list is connected. `of` names the list: the same
 * one is asked about twice a minute at most. */
function useAnswers(rows: ToBuy[], of: string) {
  const here = useContext(OnHandContext)
  const on = isConnected(here?.list)
  const asked = JSON.stringify(rows.map(({ name, count, item }) => ({ ...(item && { kind: item.kind, size: item.size, length: item.length, head: item.head, style: item.style }), name, count })))
  const [said, setSaid] = useState<OnHandSaid | null>(null)
  const latest = useRef(0)
  const ask = (tick?: { name: string; on: boolean }, back = false) => {
    if (!here || !on || asked === "[]") return
    const mine = ++latest.current
    const again = (seconds: number) => setTimeout(() => mine === latest.current && ask(), seconds * 1000)
    fetchOnHand(here.projectId, of, JSON.parse(asked), tick, back).then(
      (next) => {
        if (mine !== latest.current) return
        // A design that changes again and again is asked about twice a minute at most.
        if ("again" in next) again(next.again)
        else {
          setSaid(next)
          if (next.quiet) again(60)
        }
      },
      () => mine === latest.current && again(30),
    )
  }
  useEffect(() => {
    ask()
    return () => { latest.current++ }
  }, [here?.projectId, here?.list.state, on, of, asked])
  // Something was held or taken off, also from another window.
  useLive((event) => { if (event.kind === "workshop") ask() })
  // They may have changed a count over there.
  useEffect(() => {
    const back = () => ask(undefined, true)
    window.addEventListener("focus", back)
    return () => window.removeEventListener("focus", back)
  })
  return { on, name: here?.list.name ?? "", said: on ? said : null, tick: (name: string, on: boolean) => ask({ name, on }) }
}

/** Where each thing is, by its name, for a list of what to have ready. */
export function usePlaces(rows: ToBuy[], of: string): Record<string, string> {
  const { said } = useAnswers(rows, of)
  return Object.fromEntries((said?.rows ?? []).filter((row) => row.group === "have" && row.says).map((row) => [row.name, curly(row.says!)]))
}

function Things({ title, rows, notes, action, costs, looking, onTick }: { title: string; rows: OnHandRow[]; /** What these cost, where somebody buys them. */ costs?: ToBuy[]; looking?: boolean; notes: Record<string, string | undefined>; action?: ReactNode; onTick: (name: string, on: boolean) => void }) {
  if (!rows.length) return null
  return (
    <section aria-label={title} className="border-t border-line-soft px-4 py-[13px] first:border-t-0">
      <div className="flex justify-between pb-1">
        <h3 className={heading}>{title}</h3>
        {action}
      </div>
      <ul>
        {rows.map((row) => (
          <li key={row.name} className="flex min-h-[26px] items-start justify-between gap-3 py-1 text-[13px] leading-[18px]">
            <span className="flex min-w-0 flex-col">
              <span className={clsx("wrap-anywhere", row.group === "have" ? "text-ink-soft" : "text-ink")}>{row.name}</span>
              {notes[row.name] ? <span className="text-[12px] leading-4 text-muted">{notes[row.name]}</span> : null}
              {row.says ? <span className="wrap-anywhere text-ink-soft">{curly(row.says)}</span> : null}
              {row.group === "check" || row.ticked ? (
                <button type="button" className={clsx(link, "chrome self-start")} aria-label={row.ticked ? `Undo: I have ${row.name}` : `I have ${row.name}`} onClick={() => onTick(row.name, !row.ticked)}>{row.ticked ? "Undo" : "I have it"}</button>
              ) : null}
            </span>
            {costs ? <CountAndCost row={costs.find((one) => one.name === row.name)!} costs={hasCosts(costs, looking)} /> : row.count ? <span className="shrink-0 font-medium text-ink">×{row.count}</span> : null}
          </li>
        ))}
      </ul>
      {costs ? <Sum rows={costs} looking={looking} /> : null}
    </section>
  )
}

/** What a design takes, by what somebody has of it: to buy, to check first, and there. For a connected list only. */
export function TheirParts({ rows, looking, of: list, onCopy }: { rows: ToBuy[]; looking?: boolean; /** Which list this is. */ of: string; onCopy?: (text: string) => Promise<unknown> | void }) {
  const { name, said, tick } = useAnswers(rows, list)
  const [copied, setCopied] = useState<string | null>(null)
  useEffect(() => {
    if (!copied) return
    const wait = setTimeout(() => setCopied(null), 2000)
    return () => clearTimeout(wait)
  }, [copied])
  const answers = new Map(said?.rows.map((row) => [row.name, row]))
  // What they said in the chat counts, whatever the list knows of it.
  const all = rows.filter((row) => row.have || answers.has(row.name)).map((row): OnHandRow => {
    const known = answers.get(row.name)
    return row.have && known?.group !== "have" ? { name: row.name, group: "have", count: row.count } : { ...known!, count: known!.group === "buy" ? known!.count : row.count }
  })
  // Nobody has said yet whether these are there.
  const open = rows.filter((row) => !row.have && !answers.has(row.name)).map((row): OnHandRow => ({ name: row.name, group: "buy", count: row.count }))
  const of = (group: OnHandRow["group"]) => all.filter((row) => row.group === group)
  const notes = Object.fromEntries(rows.map((row) => [row.name, row.note]))
  const priced = onceEach(of("buy").map((row): ToBuy => ({ name: row.name, count: row.count, have: false, price: rows.find((one) => one.name === row.name)?.price })))
  const copy = async () => {
    const text = asText([...of("buy"), ...of("check")].map((row) => ({ name: row.group === "check" ? `${row.name} (check first)` : row.name, count: row.count, have: false })))
    try {
      await (onCopy ? onCopy(text) : navigator.clipboard.writeText(text))
      setCopied("Copied")
    } catch {
      setCopied("Could not copy")
    }
  }
  const action = <button type="button" className={clsx(link, "chrome")} onClick={() => void copy()}><span role="status">{copied ?? "Copy list"}</span></button>
  const quiet = open.length ? `Looking in ${name}…` : said?.quiet
  const here = useContext(OnHandContext)
  return (
    <div className="border-b border-line-soft last:border-b-0">
      {quiet ? <p role="status" className={clsx(soft, "px-4 py-[13px]")}>{curly(quiet)}</p> : null}
      {!quiet && all.length > 0 && all.every((row) => row.group === "have") ? <div className="px-4 pt-[13px]"><AllThere /></div> : null}
      <Things title="What it takes" rows={open} notes={notes} onTick={tick} />
      <Things title="Buy" rows={of("buy")} costs={priced} looking={looking} notes={notes} action={action} onTick={tick} />
      <Things title="Check first" rows={of("check")} notes={notes} action={of("buy").length ? undefined : action} onTick={tick} />
      <Things title="You have these" rows={of("have")} notes={notes} onTick={tick} />
      {said && here?.door ? <Held said={said} name={name} door={here.door} about={{ project: here.projectId, list }} /> : null}
    </div>
  )
}

const why = (failure: unknown) => (failure as { says?: string })?.says ?? (failure instanceof Error ? failure.message : String(failure))
/** One press at a time, with what went wrong. A permission that is off leads to where it is turned on. */
function usePress(door: OnHandDoor) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<{ says: string; code?: string } | null>(null)
  const run = (act: () => Promise<unknown>) => {
    setBusy(true)
    setFailed(null)
    act().catch((failure) => setFailed({ says: why(failure), code: (failure as { code?: string })?.code })).finally(() => setBusy(false))
  }
  const says = failed ? (
    <p role="alert" className={soft}>{failed.says} {failed.code === "not_allowed" ? <button type="button" className={link} onClick={() => run(door.connect)}>Turn it on</button> : null}</p>
  ) : null
  return { busy, run, says }
}

/** What can be done with the parts of a list: have them held for this design, and take them off once it's built. */
function Held({ said, name, door, about }: { said: OnHandSaid; name: string; door: OnHandDoor; about: ListOf }) {
  const { busy, run, says } = usePress(door)
  if (said.quiet || !(said.keep || said.kept || said.built)) return null
  return (
    <section aria-label={`Your parts in ${name}`} className="flex flex-col gap-2 border-t border-line-soft px-4 py-[13px]">
      {said.built ? (
        <p className={clsx(soft, "flex justify-between gap-3")}>
          {said.built === "undo" ? `Taken off your ${name} list` : `Marked as built in ${name}`}
          {said.built === "undo" ? <button type="button" className={clsx(link, "chrome")} disabled={busy} onClick={() => run(() => door.undo(about))}>Undo</button> : null}
        </p>
      ) : (
        <>
          {said.kept === "same" ? <p className={soft}>Kept for this project in {name}.</p> : <Button disabled={busy} onClick={() => run(() => door.keep(about))}>{said.kept ? "Keep the new list" : "Keep these for this project"}</Button>}
          {said.kept ? <button type="button" className={clsx(link, "chrome self-start")} disabled={busy} onClick={() => run(() => door.takeOff(about))}>Built it? Take the used parts off</button> : null}
        </>
      )}
      {says}
    </section>
  )
}

/** After the last step: the parts that are in it now aren't in their drawers any more. */
export function TakeOff({ rows, of: list }: { rows: ToBuy[]; of: string }) {
  const here = useContext(OnHandContext)
  const { name, said } = useAnswers(rows, list)
  const door = here?.door
  return door && said ? <TakeOffCard said={said} name={name} door={door} about={{ project: here.projectId, list }} /> : null
}

function TakeOffCard({ said, name, door, about }: { said: OnHandSaid; name: string; door: OnHandDoor; about: ListOf }) {
  const { busy, run, says } = usePress(door)
  if (said.quiet || said.built === "done" || !(said.keep || said.kept || said.built)) return null
  const built = said.built === "undo"
  return (
    <section aria-label="Your parts" className="flex shrink-0 flex-col gap-3 rounded-[6px] bg-stage p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[16px] leading-[22px] font-semibold text-ink">{built ? "Taken off" : "Take the used parts off"}</h2>
          <p className="text-[14px] leading-5 text-pretty text-ink-soft">{built ? `Your counts in ${name} are right again.` : `So your counts in ${name} stay right. You see each part before anything changes.`}</p>
        </div>
        <Button variant={built ? undefined : "ink"} size="md" disabled={busy} onClick={() => run(() => (built ? door.undo(about) : door.takeOff(about)))}>{built ? "Undo" : "Take them off"}</Button>
      </div>
      {says}
    </section>
  )
}

/** Signing in happens in the browser and can take a while, so a second press starts it again. */
export function useConnecting(connect: () => Promise<unknown>) {
  const [waits, setWaits] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const last = useRef(0)
  const start = () => {
    const mine = ++last.current
    setWaits(true)
    setFailed(null)
    connect().catch((failure) => { if (mine === last.current) setFailed(why(failure)) }).finally(() => { if (mine === last.current) setWaits(false) })
  }
  return {
    start,
    label: (usual: string) => (waits ? "Open it again" : usual),
    says: waits ? <p role="status" className={soft}>Go on in your browser. nurb waits for you there.</p> : failed ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{failed}</p> : null,
  }
}

/** The words under every offer. */
export const about = (name: string) => `${name} is another app by the maker of nurb. Take photos of your drawers, and it knows what you have and where. Free while it’s being tested.`

/** Offers the other app once, where it would help right now. "No thanks" ends it in every place but Settings. */
export function Offer({ title, children, onConnect }: { title: string; children: ReactNode; onConnect: () => Promise<unknown> }) {
  const { start, label, says } = useConnecting(onConnect)
  // Asked only here, where the offer is about to be seen.
  const [open, setOpen] = useState(false)
  useEffect(() => {
    let live = true
    fetchOnHandOpen().then((said) => live && setOpen(said.open), () => {})
    return () => { live = false }
  }, [])
  if (!open) return null
  return (
    <section aria-label={title} className="flex flex-col gap-2.5 rounded-[6px] bg-stage p-3.5">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-[14px] leading-5 font-semibold text-ink">{title}</h3>
        <p className={clsx(soft, "text-pretty")}>{children}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="ink" onClick={start}>{label("Connect")}</Button>
        <Button onClick={() => void sayNoThanks().catch(() => {})}>No thanks</Button>
      </div>
      {says}
    </section>
  )
}

/** The offer under a shopping list that is long enough. Only the app can connect, so a page in a browser has none. */
export function ListOffer({ rows, className }: { rows: ToBuy[]; className?: string }) {
  const here = useContext(OnHandContext)
  if (!here?.door || here.list.offer !== "list" || rows.filter((row) => !row.have).length < WORTH_IT) return null
  return <div className={clsx("px-3 pb-3 empty:hidden", className)}><Offer title="Know what you already have?" onConnect={here.door.connect}>{about(here.list.name)}</Offer></div>
}
