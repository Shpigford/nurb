import clsx from "clsx"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { Button, Icon, useBeside, type IconName } from "@nurb/ui"
import { leftOut, pageLacks, publicSince, reasonSaid, standing, type Failure, type Publication } from "./publishing"

export interface PublishActions {
  /** Opens the publish screen. */
  open: () => void
  /** The same without one photo or the video, after the version that waits was called off. */
  openWithout: (what: number | "video") => Promise<void>
  /** Opens the screen with their scan in it, which they left out before. */
  addScan: () => Promise<void>
  callOff: () => Promise<void>
  takeDown: () => Promise<void>
  copy: (address: string) => Promise<void>
  visit: (address: string) => void
  /** A letter to a person at nurb. */
  write: (about: string) => void
  sendLink?: () => void
  /** There is such a link already. */
  shared: boolean
  saveFiles?: () => Promise<void>
  /** The card about a press that came to nothing was read. */
  seen: () => void
}

const site = (address: string) => address.replace(/^https?:\/\//, "")
const quiet = "chrome rounded-[2px] text-[13px] leading-5 text-muted underline underline-offset-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"

/** The one button for everything public about a design. What it says is where the design stands, and what it opens says what
 *  comes next. Dark while there is something to do, an outline while there isn't. */
export default function PublishButton({ publication, failure, here, says, assembles, films = true, actions }: {
  publication: Publication | null
  failure: Failure | null
  /** The publish screen is open, so the button is the place the person is in. */
  here: boolean
  /** What the design is called. */
  says: string
  /** It is put together out of pieces, as Assemble shows. */
  assembles: boolean
  /** There is a film of that, so its page can have a video. */
  films?: boolean
  actions: PublishActions
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const trigger = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const at = standing(publication)
  const project = publication?.project ?? null
  const word = at === "checking" ? "Being checked…" : at === "held" ? "Waiting for a look" : at === "public" ? "Public" : at === "changed" ? "Update the page…" : "Publish…"
  const told = failure && ["offline", "paused"].includes(failure.code) ? failure.code : null
  /** Something to say before the screen opens again. */
  const first = told || ["down", "removed", "refused", "hidden"].includes(at)
  const dark = ["none", "changed", "down", "removed", "refused", "hidden"].includes(at)
  const plain = at === "none" && !told

  useBeside(panel, trigger, open, { align: "right" }, error ?? at)
  useEffect(() => { setOpen(false); setError(null); setCopied(false) }, [here, at])
  useLayoutEffect(() => { if (open) panel.current?.focus() }, [open])
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => {
      const target = event.target as Node
      if (!trigger.current?.contains(target) && !panel.current?.contains(target)) setOpen(false)
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      setOpen(false)
      trigger.current?.querySelector("button")?.focus()
    }
    document.addEventListener("pointerdown", away)
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", away)
      document.removeEventListener("keydown", key)
    }
  }, [open])

  const run = (work: () => Promise<void>, after?: () => void) => {
    setBusy(true)
    setError(null)
    work().then(after, (e) => setError((e as Partial<Failure>).says ?? (e instanceof Error ? e.message : String(e)))).finally(() => setBusy(false))
  }
  const leave = (work: () => void) => () => { setOpen(false); work() }
  const again = leave(() => { actions.seen(); actions.open() })

  if (here) return <span aria-current="page" className="flex h-9 items-center rounded-[4px] border border-ink px-3.5 text-[13px] leading-[18px] font-semibold whitespace-nowrap text-ink">{at === "public" || at === "changed" ? "Update the page…" : "Publish…"}</span>

  const press = () => (at === "changed" || plain ? actions.open() : setOpen(!open))
  const address = project?.address
  const reason = project?.waiting?.reason ?? project?.refused?.reason ?? project?.reason
  const part = leftOut(reason)
  const since = project && publicSince(project)
  const lacks = at === "public" && project && assembles ? pageLacks(project, films) : null
  const callOff = <Button disabled={busy} onClick={() => run(actions.callOff)}>Don’t publish it</Button>
  const write = <Button onClick={leave(() => actions.write(says))}>Write to a person</Button>
  const without = (label: string, variant: "accent" | "outline") => <Button variant={variant} disabled={busy} onClick={() => run(() => actions.openWithout(part!), () => setOpen(false))}>{label}</Button>
  // Nobody is asked to hand around what nurb took away, but a link that is out can always be turned off.
  const link = actions.sendLink && (actions.shared || !["removed", "hidden"].includes(at)) ? <button type="button" className={quiet} onClick={leave(actions.sendLink)}>{actions.shared ? "Your shared link" : "Send a link"}</button> : null
  const up = address ? (
    <>
      <p className="truncate rounded-[3px] border border-line bg-raised px-2.5 py-1.5 text-[14px] leading-5 text-ink select-all">{site(address)}</p>
      <div className="flex gap-2">
        {at === "changed" ? <Button variant="accent" onClick={leave(actions.open)}>See what’s new</Button> : <Button variant="accent" aria-live="polite" onClick={() => run(() => actions.copy(address), () => setCopied(true))}>{copied ? "Copied" : "Copy the address"}</Button>}
        <Button onClick={leave(() => actions.visit(address))}>Open the page</Button>
      </div>
      <p className="flex flex-wrap gap-x-3 gap-y-1">
        {link}
        {lacks ? <button type="button" className={quiet} onClick={leave(actions.open)}>{lacks}</button> : null}
        {publication?.left_scan && at === "public" ? <button type="button" className={quiet} disabled={busy} onClick={() => run(actions.addScan, () => setOpen(false))}>Add the scan…</button> : null}
        {actions.saveFiles ? <button type="button" className={quiet} disabled={busy} onClick={() => run(actions.saveFiles!, () => setOpen(false))}>Save the files</button> : null}
        <button type="button" className={quiet} disabled={busy} onClick={() => run(actions.takeDown, () => setOpen(false))}>Take it down…</button>
      </p>
    </>
  ) : null

  const card = told === "offline" ? <Card title="Not sent. You’re offline." say="Nothing is public yet. Everything you typed is still here."><div><Button variant="accent" onClick={again}>Try again</Button></div></Card>
    : told === "paused" ? <Card title="Publishing is paused" say="More came in than we can look at right now. Try again tomorrow. What you typed stays here."><div><Button onClick={leave(actions.seen)}>Close</Button></div></Card>
    : at === "checking" ? <Card title="Being checked" say={`A program looks at the page before anybody else does. That usually takes less than a minute. You can close nurb.${project?.shown ? " Until then, everybody sees the old one." : " Nobody else sees it yet."}`}><div>{callOff}</div></Card>
    : at === "held" ? <Card title="Waiting for a look" say={`${reasonSaid(reason, false) || "The program wasn’t sure."} So a person looks at it. You get an email when it’s up, or if something has to change. ${project?.shown ? "Until then, everybody sees the old one." : "Nobody else sees it yet."}`}><div className="flex gap-2">{part === null ? null : without(`Try without the ${part === "video" ? "video" : "photo"}`, "outline")}{callOff}</div></Card>
    : at === "public" ? <Card title={since ? `Public since ${since}` : "Public"} say="Everybody can see it.">{up}</Card>
    : at === "changed" ? <Card title="Changed since you published" say={since ? `Everybody still sees the one from ${since}.` : "Everybody still sees the old one."}>{up}</Card>
    : at === "down" ? <Card title="You took it down" say="The page is gone. People may still have copies. On this computer nothing has changed."><div><Button onClick={again}>Publish it again</Button></div></Card>
    : at === "removed" ? <Card title="nurb took it down" say={`${reasonSaid(reason, true)}${part === null ? "" : ` Leave that ${part === "video" ? "video" : "photo"} out and you can publish it again.`}`}><div className="flex gap-2">{part === null ? <Button onClick={again}>Publish it again</Button> : without("Publish without it", "accent")}{write}</div></Card>
    : at === "refused" ? <Card title="It wasn’t published" say={`${reasonSaid(reason, true)}${project?.shown ? " Everybody still sees the old one." : " Nobody else has seen it."}`}><div className="flex gap-2">{part === null ? <Button variant="accent" onClick={again}>Change it</Button> : without("Publish without it", "accent")}{write}</div></Card>
    : at === "hidden" ? <Card title="Nobody can see it right now" say={reasonSaid(reason, true) || "nurb is looking at it. It may come back."}><div className="flex gap-2">{write}<button type="button" className={quiet} disabled={busy} onClick={() => run(actions.takeDown, () => setOpen(false))}>Take it down…</button></div></Card>
    : (
      <div className="flex flex-col p-1.5">
        {actions.sendLink ? <Item icon="link" title={actions.shared ? "Your shared link" : "Send a link"} say={actions.shared ? "Copy it, update it or turn it off." : "Anybody with the link can open it. No name, no account."} onClick={leave(actions.sendLink)} /> : null}
        {actions.saveFiles ? <Item icon="download" title={busy ? "Making the files…" : "Save the files"} say="Cut list, print files, steps" disabled={busy} onClick={() => run(actions.saveFiles!, () => setOpen(false))} /> : null}
      </div>
    )

  const split = plain || at === "changed"
  const button = "chrome flex h-full items-center text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
  return (
    <>
      <div ref={trigger} className={clsx("flex h-9 shrink-0 overflow-hidden rounded-[4px]", dark ? "bg-ink text-ground" : "border border-panel-edge bg-ground")}>
        <button type="button" aria-haspopup={split ? undefined : "dialog"} aria-expanded={split ? undefined : open} onClick={press} className={clsx(button, "gap-2 px-3.5", dark ? "hover:bg-ink-soft" : at === "public" ? "text-ink hover:bg-raised" : "font-medium! text-ink-soft hover:bg-raised")}>
          {at === "public" ? <Icon name="eye" /> : null}
          {word}
          {split || (dark && !first) ? null : <Icon name="chevron-down" className={dark ? undefined : "text-muted"} />}
        </button>
        {split ? <button type="button" aria-label="More" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)} className={clsx(button, "border-l border-ground/25 px-2.5 hover:bg-ink-soft")}><Icon name="chevron-down" /></button> : null}
      </div>
      {open ? createPortal(
        <div ref={panel} role="dialog" aria-label={word} tabIndex={-1} className="fixed z-30 w-[340px] overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)] outline-none">
          {card}
          {link && (told || !(plain || at === "public" || at === "changed")) ? <p className="px-4.5 pb-4">{link}</p> : null}
          {error ? <p role="alert" className="px-4.5 pb-4 text-[13px] leading-5 text-fail">{error}</p> : null}
        </div>,
        document.body
      ) : null}
    </>
  )
}

function Card({ title, say, children }: { title: string; say: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3.5 p-4.5">
      <div className="flex flex-col gap-1">
        <h2 className="text-[15px] leading-[22px] font-semibold text-ink">{title}</h2>
        <p className="text-[14px] leading-5 text-pretty text-ink-soft">{say}</p>
      </div>
      {children}
    </div>
  )
}

function Item({ icon, title, say, disabled, onClick }: { icon: IconName; title: string; say: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="chrome flex items-start gap-3 rounded-[4px] px-3 py-2.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
      <Icon name={icon} className="mt-1 text-ink" />
      <span><span className="block text-[14px] leading-5 font-medium text-ink">{title}</span><span className="block text-[13px] leading-[18px] text-muted">{say}</span></span>
    </button>
  )
}
