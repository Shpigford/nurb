import clsx from "clsx"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Button, Icon, useBeside } from "@nurb/ui"
import { publicSince, reasonSaid, type Failure } from "./publishing"
import { buttonSaid, STATES, systemStanding, withParts, type Going, type One, type SystemPublication } from "./systemPublishing"

export interface SystemActions {
  /** Opens the screen for all of it. */
  open: () => void
  /** Straight to nurb's question about the new parts. */
  addNew: () => Promise<void>
  stop: () => Promise<void>
  takeDown: () => Promise<void>
  copy: (address: string) => Promise<void>
  visit: (address: string) => void
  write: (about: string) => void
}

const site = (address: string) => address.replace(/^https?:\/\//, "")
const quiet = "chrome rounded-[2px] text-[13px] leading-5 text-muted underline underline-offset-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"

/** The one button for everything public about a system: where it stands, and what comes next. */
export default function SystemButton({ one = "part", publication, title, here, busy: preparing, trouble, thumb, whole, page = null, actions }: {
  one?: One
  publication: SystemPublication | null
  title: string
  /** Its publish screen is open. */
  here: boolean
  /** The new parts are being made ready: "1 of 2", or a video is made. */
  busy: string | null
  /** Why the last press came to nothing, or why sending stopped for now. */
  trouble: string | null
  thumb: (id: string) => string | null
  /** The picture of all of it. */
  whole: string | null
  /** Of somebody else's system, where it stands. */
  page?: string | null
  actions: SystemActions
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const trigger = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const at = systemStanding(publication)
  const word = preparing ? (/^\d/.test(preparing) ? `Getting them ready, ${preparing}` : preparing) : buttonSaid(publication, one)
  const split = at === "new" || at === "changed"
  const plain = at === "none"
  const dark = !preparing && ["none", "new", "changed", "refused", "stopped", "down"].includes(at)
  useBeside(panel, trigger, open, { align: "right" }, error ?? trouble ?? at)
  useEffect(() => { setOpen(false); setError(null); setCopied(false) }, [here])
  // A new part that can't be asked about says so where it was pressed.
  useEffect(() => { if (trouble && at !== "going") setOpen(true) }, [trouble])
  useLayoutEffect(() => { if (open) panel.current?.focus() }, [open])
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => { if (!trigger.current?.contains(event.target as Node) && !panel.current?.contains(event.target as Node)) setOpen(false) }
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      setOpen(false)
      trigger.current?.querySelector("button")?.focus()
    }
    document.addEventListener("pointerdown", away)
    document.addEventListener("keydown", key)
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key) }
  }, [open])
  if (here) return <span aria-current="page" className="flex h-9 items-center rounded-[4px] border border-ink px-3.5 text-[13px] leading-[18px] font-semibold whitespace-nowrap text-ink">{publication?.project?.latest ? "Update the page…" : "Publish…"}</span>

  const run = (work: () => Promise<void>, after?: () => void) => {
    setBusy(true)
    setError(null)
    work().then(after, (e) => setError((e as Partial<Failure>).says ?? (e instanceof Error ? e.message : String(e)))).finally(() => setBusy(false))
  }
  const press = () => (at === "new" ? run(actions.addNew) : at === "changed" || plain ? actions.open() : setOpen(!open))
  const { project = null, theirs = null, parts = {}, going = null } = publication ?? {}
  const count = Object.values(parts).filter((one) => one.shown).length
  const later = Object.values(parts).filter((one) => !one.shown && one.waiting).length
  const since = project && publicSince(project)
  const reason = project?.waiting?.reason ?? project?.refused?.reason ?? project?.reason
  const leave = (work: () => void) => () => { setOpen(false); work() }
  const button = "chrome flex h-full items-center text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
  return (
    <>
      <div ref={trigger} className={clsx("flex h-9 shrink-0 overflow-hidden rounded-[4px]", dark ? "bg-ink text-ground" : "border border-panel-edge bg-ground")}>
        <button type="button" aria-haspopup={split || plain ? undefined : "dialog"} aria-expanded={split || plain ? undefined : open} disabled={!!preparing || busy} onClick={press} className={clsx(button, "gap-2 px-3.5 tabular-nums", dark ? "hover:bg-ink-soft" : "text-ink hover:bg-raised")}>
          {preparing || at === "going" ? <Icon name="loader" className="motion-safe:animate-spin" /> : at === "public" ? <Icon name="eye" /> : null}
          {word}
          {split || plain || preparing ? null : <Icon name="chevron-down" className={dark ? undefined : "text-muted"} />}
        </button>
        {split && !preparing ? <button type="button" aria-label="More" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)} className={clsx(button, "border-l border-ground/25 px-2.5 hover:bg-ink-soft")}><Icon name="chevron-down" /></button> : null}
      </div>
      {open ? createPortal(
        <div ref={panel} role="dialog" aria-label={word} tabIndex={-1} className="fixed z-30 flex max-h-[80vh] w-[340px] flex-col gap-3.5 rounded-[6px] border border-panel-edge bg-ground p-4.5 shadow-[var(--shadow-panel)] outline-none">
          {going && (at === "going" || at === "stopped") ? <Sending going={going} thumb={thumb} whole={whole} busy={busy} onAgain={at === "stopped" ? leave(actions.open) : undefined} onTakeDown={at === "stopped" && project?.shown ? () => run(actions.takeDown, () => setOpen(false)) : undefined} address={project?.address ?? null} onStop={() => run(actions.stop)} onVisit={actions.visit} /> : (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-[15px] leading-[22px] font-semibold text-ink">{at === "down" ? "You took it down" : at === "removed" ? "nurb took it down" : at === "hidden" ? "Nobody can see it right now" : at === "held" ? "Waiting for a look" : at === "checking" ? "Being checked" : at === "refused" ? "It wasn’t published" : theirs ? `On ${theirs.title}${theirs.title.endsWith("s") ? "’" : "’s"} page` : since ? `Public since ${since}` : count ? "Public" : "Not public yet"}</h2>
                <p className="text-[14px] leading-5 text-pretty text-ink-soft">{at === "down" ? "The page is gone. People may still have copies. On this computer nothing has changed." : ["removed", "hidden", "held", "refused"].includes(at) ? reasonSaid(reason, at !== "held") || "A person looks at it. You get an email." : at === "checking" ? "A program looks at it first. That usually takes less than a minute." : theirs ? (count ? `${count === 1 ? "One part" : `${count} parts`} of yours, with your name.` : `Your parts can stand on ${theirs.name ? `${theirs.name}’s` : "its"} page, with your name.`) : `${withParts(project?.list?.title ?? title, count, one)}. Everybody can see ${count ? "them" : "it"}.`}{later ? ` ${later === 1 ? "One more waits" : `${later} more wait`} for a look.` : ""}</p>
              </div>
              {project?.address && project.shown ? <p className="truncate rounded-[3px] border border-line bg-raised px-2.5 py-1.5 text-[14px] leading-5 text-ink select-all">{site(project.address)}</p> : null}
              {project?.address && project.shown ? (
                <div className="flex gap-2">
                  <Button variant="accent" aria-live="polite" onClick={() => run(() => actions.copy(project.address!), () => setCopied(true))}>{copied ? "Copied" : "Copy the address"}</Button>
                  <Button onClick={leave(() => actions.visit(project.address!))}>Open the page</Button>
                </div>
              ) : theirs && page ? <div><Button onClick={leave(() => actions.visit(page))}>Open the page</Button></div> : at === "down" || at === "refused" ? <div><Button variant={at === "refused" ? "accent" : "outline"} onClick={leave(actions.open)}>{at === "refused" ? "Change it" : "Publish it again"}</Button></div> : null}
              <p className="flex flex-wrap gap-x-3 gap-y-1">
                {project?.shown || theirs ? <button type="button" className={quiet} onClick={leave(actions.open)}>{theirs ? "Choose the parts…" : "Update the page…"}</button> : null}
                {project && at !== "down" && at !== "removed" ? <button type="button" className={quiet} disabled={busy} onClick={() => run(actions.takeDown, () => setOpen(false))}>{project.latest ? "Take it down…" : "Don’t publish it…"}</button> : null}
                {at === "removed" || at === "hidden" ? <button type="button" className={quiet} onClick={leave(() => actions.write(title))}>Write to a person</button> : null}
              </p>
            </>
          )}
          {error ?? trouble ? <p role="alert" className="text-[13px] leading-5 text-pretty text-fail">{error ?? trouble}</p> : null}
        </div>,
        document.body
      ) : null}
    </>
  )
}

function Sending({ going, thumb, whole, busy, onAgain, onTakeDown, address, onStop, onVisit }: { going: Going; thumb: (id: string) => string | null; whole: string | null; busy: boolean; /** Once it has ended and something didn't go. */ onAgain?: () => void; onTakeDown?: () => void; address: string | null; onStop: () => void; onVisit: (address: string) => void }) {
  const up = going.rows.filter((row) => row.state === "public").length
  const lost = going.rows.filter((row) => row.state === "failed" || row.state === "refused").length
  const sending = going.rows.findIndex((row) => row.state === "next")
  return (
    <>
      <div className="flex flex-col gap-2">
        <h2 className="text-[15px] leading-[22px] font-semibold text-ink tabular-nums">{up} of {going.rows.length} are public</h2>
        <div role="progressbar" aria-valuenow={up} aria-valuemax={going.rows.length} className="h-1 overflow-hidden rounded-full bg-raised"><div className="h-full rounded-full bg-ink transition-[width]" style={{ width: `${(100 * up) / going.rows.length}%` }} /></div>
        <p className="text-[13px] leading-[19px] text-pretty text-ink-soft">{going.left ? "You can close nurb. It goes on when you open it again." : going.checking ? "All of it is at nurb.app. You can close nurb." : lost ? `${lost === 1 ? "One" : lost} didn’t go up. Everything else did.` : "Everybody can see them."}</p>
      </div>
      <ul tabIndex={0} aria-label="How far each one is" className="-mr-3 min-h-0 overflow-y-auto pr-3 focus-visible:outline-2 focus-visible:outline-accent">
        {going.rows.map((row, n) => {
          const picture = row.part ? thumb(row.part) : whole
          const now = n === sending
          return (
            <li key={row.part ?? "system"} className="py-1 text-[13px] leading-[18px]">
              <span className="flex h-7 items-center gap-2.5">
                <span className="grid h-7 w-10 shrink-0 place-items-center">{picture ? <img src={picture} alt="" loading="lazy" className="max-h-7 max-w-10" /> : null}</span>
                <span className="min-w-0 flex-1 truncate font-medium text-ink">{row.title}</span>
                <span className={clsx("shrink-0", row.state === "public" ? "text-pass" : row.state === "failed" || row.state === "refused" ? "text-fail" : row.state === "next" && !now ? "text-muted" : "text-ink")}>{now ? "Sending" : STATES[row.state]}</span>
              </span>
              {row.why && row.state !== "public" ? <p className="ml-[50px] text-pretty text-ink-soft">{row.why}</p> : null}
            </li>
          )
        })}
      </ul>
      {onAgain ? <div><Button variant="accent" onClick={onAgain}>Try again</Button></div> : null}
      <p className="flex justify-between gap-3">
        {address ? <button type="button" className={quiet} onClick={() => onVisit(address)}>Open the page</button> : <span />}
        {going.left ? <button type="button" className={quiet} disabled={busy} onClick={onStop}>Don’t publish the rest</button> : onTakeDown ? <button type="button" className={quiet} disabled={busy} onClick={onTakeDown}>Take it down…</button> : null}
      </p>
    </>
  )
}
