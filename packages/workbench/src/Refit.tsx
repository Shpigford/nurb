import { useState, type ReactNode } from "react"
import { Button, useIsDark } from "@nurb/ui"
import { cardPicture, spokenName } from "./cards"
import type { Part, Refit as Said } from "./api"

const FEW = 6

/** After the fit of a system changed: which prints to make again, which can stay, and what nurb doesn't know. */
export default function Refit({ refit, parts, onPrint, onSay, onOpen }: {
  refit: Said
  parts: Part[]
  /** Puts these on the print plate and goes there. */
  onPrint?: (ids: string[]) => Promise<unknown>
  onSay: (said: { printed?: string[]; closed?: boolean }) => Promise<unknown>
  onOpen: (name: string) => void
}) {
  const [busy, setBusy] = useState<string | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const byId = new Map(parts.map((part) => [part.id, part]))
  const of = (verdict: string) => refit.parts.filter((one) => one.verdict === verdict && byId.has(one.id)).map((one) => ({ part: byId.get(one.id)!, says: one.says }))
  const [again, still, unknown, fresh] = ["again", "still", "unknown", "not_yet"].map(of)
  const act = (what: string, run: () => Promise<unknown>) => {
    setBusy(what)
    setFailure(null)
    run()
      .catch((e) => setFailure(e instanceof Error ? e.message : "That did not go through. Try again."))
      .finally(() => setBusy(null))
  }
  const printed = (part: Part) => act(part.id, () => onSay({ printed: [part.id] }))
  const these = (n: number) => (n === 1 ? "this one" : `these ${n}`)
  const names = (some: { part: Part }[]) => some.map(({ part }) => spokenName(part)).join(", ")
  const known = again.length + still.length > 0

  return (
    <div className="@container flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto pt-[9px] pr-2 pb-6 pl-2">
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-[20px] leading-7 font-semibold text-ink">
            {refit.waiting ? "Checking your prints" : again.length ? `Print ${these(again.length)} again` : known ? "Your prints still fit" : "Have you printed any of these?"}
          </h2>
          <p className="text-[13px] leading-[18px] text-on-stage-muted">
            {refit.waiting
              ? "The parts are being rebuilt with the new fit."
              : again.length
                ? refit.printed_base ? `What you have still goes together. ${again.length === 1 ? "This one doesn’t" : "These don’t"} go with anything you print from now on.` : again.length === 1 ? "Your print of it no longer goes on." : "Your prints of them no longer go on."
                : known ? "Nothing you have printed has to be made again." : "The fit changed, and nurb knows of no print. Say which ones you have, and it tells you whether they still go on."}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button onClick={() => act("close", () => onSay({ closed: true }))} disabled={busy !== null}>Show all parts</Button>
          {again.length && onPrint ? (
            <Button variant="accent" disabled={busy !== null} onClick={() => act("print", () => onPrint(again.map(({ part }) => part.id)))}>
              {again.length === 1 ? "Print it" : `Print these ${again.length}`}
            </Button>
          ) : null}
        </div>
      </header>
      {failure ? <p role="alert" className="text-caption text-fail">{failure}</p> : null}
      {again.length ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
          {again.map(({ part, says }) => <Card key={part.id} part={part} says={says} large onOpen={() => onOpen(part.name)} />)}
        </ul>
      ) : null}
      {still.length ? (
        <Group title={still.length === 1 ? "This one still fits" : `These ${still.length} still fit`} says={`Made with the old fit. Keep using ${still.length === 1 ? "it" : "them"}.`} quiet={!again.length}>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-3">
            {still.slice(0, FEW).map(({ part }) => <Card key={part.id} part={part} onOpen={() => onOpen(part.name)} />)}
          </ul>
          {still.length > FEW ? <p className="text-[13px] leading-[18px] text-on-stage-muted">And {names(still.slice(FEW))}.</p> : null}
        </Group>
      ) : null}
      {unknown.length ? (
        <Group title={unknown.length === 1 ? "nurb doesn’t know about this one" : `nurb doesn’t know about these ${unknown.length}`} says="Try your print on its place, or say that you made it before the change.">
          <ul className="flex flex-col divide-y divide-line-soft border-y border-line-soft">
            {unknown.map(({ part, says }) => (
              <li key={part.id} className="flex items-center gap-4 py-2 text-[13px] leading-[18px]">
                <span className="min-w-0 flex-1"><span className="font-medium text-ink">{spokenName(part)}</span> <span className="text-on-stage-muted">{says}</span></span>
                <Button disabled={busy !== null} onClick={() => printed(part)} aria-label={`I printed ${spokenName(part)} before the change`}>I printed it before</Button>
              </li>
            ))}
          </ul>
        </Group>
      ) : null}
      {fresh.length ? (
        <div className="flex flex-col items-start gap-3">
          {known || unknown.length ? (
            <p className="text-[13px] leading-[18px] text-on-stage-muted">
              nurb knows of no print of {fresh.length === 1 ? spokenName(fresh[0].part) : `${fresh.length} parts`}. {fresh.length === 1 ? "It has" : "They have"} the new fit already.{" "}
              <button type="button" aria-expanded={picking} onClick={() => setPicking(!picking)} className="rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">{picking ? "That’s all I printed" : `I have printed ${fresh.length === 1 ? "it" : "some of them"}`}</button>
            </p>
          ) : null}
          {picking || !(known || unknown.length) ? (
            <ul className="grid w-full grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-3">
              {fresh.map(({ part }) => <Card key={part.id} part={part} disabled={busy !== null} action="I printed it" onOpen={() => { setPicking(true); printed(part) }} />)}
            </ul>
          ) : null}
        </div>
      ) : null}
      {refit.public.length ? (
        <p className="border-t border-line-soft pt-4 text-[13px] leading-[18px] text-on-stage-muted">
          {refit.public.length === 1 ? `${spokenName(byId.get(refit.public[0]) ?? parts[0])} is` : `${refit.public.length} of these parts are`} on nurb.app with the old fit{refit.version ? `. This is version ${refit.version}` : ""}. What is there stays as it is.
        </p>
      ) : null}
    </div>
  )
}

function Group({ title, says, quiet, children }: { title: string; says: string; /** The heading above says it already. */ quiet?: boolean; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        {quiet ? null : <h3 className="text-[15px] leading-6 font-semibold text-ink">{title}</h3>}
        <p className="text-[13px] leading-[18px] text-on-stage-muted">{says}</p>
      </div>
      {children}
    </section>
  )
}

function Card({ part, says, large, action, disabled, onOpen }: { part: Part; says?: string; large?: boolean; /** What a click says, when it doesn't open the part. */ action?: string; disabled?: boolean; onOpen: () => void }) {
  const dark = useIsDark()
  const { thumbnailUrl } = cardPicture(part)
  const name = spokenName(part)
  return (
    <li className="flex">
      <button type="button" disabled={disabled} onClick={onOpen} aria-label={action ? `${action}: ${name}` : undefined} className="panel flex min-w-0 flex-1 flex-col overflow-hidden text-left transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60">
        <span className={`flex items-center justify-center p-3 ${large ? "h-[150px]" : "h-[84px]"}`}>
          {thumbnailUrl ? <img src={dark ? `${thumbnailUrl}&theme=dark` : thumbnailUrl} alt="" className="max-h-full max-w-full object-contain" /> : null}
        </span>
        <span className={`flex flex-col px-3 pb-2.5 ${large ? "border-t border-line-soft pt-2.5" : "items-center text-center"}`}>
          <span className={`max-w-full truncate text-ink ${large ? "text-[13px] leading-[18px] font-semibold" : "text-xs leading-4"}`}>{name}</span>
          {says ? <span className="text-[13px] leading-[18px] text-on-stage-muted">{says}</span> : null}
          {action ? <span className="text-xs leading-4 font-medium text-accent-ink">{action}</span> : null}
        </span>
      </button>
    </li>
  )
}
