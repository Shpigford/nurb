import { useEffect, useRef } from "react"
import clsx from "clsx"
import { Button, Icon } from "@nurb/ui"
import type { Exposed } from "./api"
import { exposedSaid } from "./publishing"
import { input } from "./PublishScreen"
import { listed, many, type One, type SystemPart } from "./systemPublishing"

/** Who writes them, when nurb can. */
export interface Writer {
  /** One portion to the AI somebody uses in nurb. Its texts by the same keys. */
  write: (input: string) => Promise<Record<string, string>>
  /** Opens the place where one is connected, while none is. */
  connect?: () => void
}
export interface Writing { done: number; of: number }

/** What people read about each part, all of it on one screen. */
export default function PartTexts({ one = "part", parts, text, found, thumb, writer, writing, wrote, failed, onChange, onWrite, onLeaveIn, onSeen }: {
  one?: One
  parts: SystemPart[]
  text: (part: SystemPart) => string
  /** What in a text somebody may not want to show. */
  found: (part: SystemPart) => Exposed[]
  thumb: (id: string) => string | null
  writer?: Writer
  writing: Writing | null
  /** nurb wrote some of these. */
  wrote: boolean
  /** Parts it has no text for, and why, after it tried. */
  failed: { parts: string[]; why: string | null } | null
  onChange: (part: string, text: string) => void
  onWrite: (parts: SystemPart[]) => void
  onLeaveIn: (text: string) => void
  onSeen: () => void
}) {
  const seen = useRef(onSeen)
  seen.current = onSeen
  // A draft that comes in while the list is open is in front of them too.
  const unseen = parts.some((part) => part.unseen)
  useEffect(() => seen.current(), [unseen])
  const empty = parts.filter((part) => !text(part).trim())
  const missing = failed ? empty.filter((part) => failed.parts.includes(part.id)) : []
  return (
    <div className="panel flex min-h-0 flex-1 flex-col overflow-hidden" data-open="texts">
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-3">
        <p role="status" className="min-w-0 text-[13px] leading-[19px] text-pretty text-ink-soft">
          {writing ? `nurb is writing them. ${writing.done} of ${writing.of} are done.`
            : missing.length ? <>nurb couldn’t write {missing.length === parts.length ? "any of them" : missing.length > 3 ? `${missing.length} of the ${parts.length} texts` : `the ${missing.length === 1 ? "one" : "ones"} for ${listed(missing.map((part) => part.title.split(",")[0]))}`}. {failed!.why ?? "You can try again or write it yourself."}</>
            : empty.length && empty.length < parts.length ? `${empty.length} of ${parts.length} ${one}s ${empty.length === 1 ? "has" : "have"} no text yet. You can leave ${empty.length === 1 ? "it" : "them"} empty.`
            : wrote ? "nurb wrote these from your designs. Change what you like, or leave one empty."
            : `People read this on the ${one}’s page, in search and in the download. You can leave one empty.`}
        </p>
        {writer && empty.length ? (
          writer.connect ? <Button onClick={writer.connect} className="shrink-0">Connect an AI to write them</Button>
            : <Button variant="ink" disabled={!!writing} onClick={() => onWrite(empty)} className="shrink-0">{writing ? <Icon name="loader" className="motion-safe:animate-spin" /> : null}{writing ? "Writing them…" : missing.length ? "Try again" : empty.length === parts.length ? "Write them for me" : empty.length === 1 ? "Write the empty one" : "Write the empty ones"}</Button>
        ) : <span className="shrink-0 text-[13px] leading-[19px] text-muted tabular-nums">{many(parts.length, one)}</span>}
      </div>
      <ul tabIndex={0} aria-label="Texts" className="min-h-0 flex-1 overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
        {parts.map((part) => {
          const picture = thumb(part.id)
          const [warned] = found(part)
          return (
            <li key={part.id} className="flex gap-4 border-line-soft px-5 py-3.5 not-first:border-t">
              <span className="grid h-[88px] w-[108px] shrink-0 place-items-center rounded-[4px] bg-stage">{picture ? <img src={picture} alt="" loading="lazy" className="max-h-[78px] max-w-[96px]" /> : <Icon name="box" className="text-muted" />}</span>
              <div className="min-w-0 flex-1" data-open={warned ? "text" : undefined}>
                <label className="flex flex-col gap-1.5">
                  <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-[14px] leading-5"><span className="min-w-0 font-semibold text-ink">{part.title}</span>{part.say ? <span className="shrink-0 text-[13px] text-muted">{part.say}</span> : null}</span>
                  <textarea value={text(part)} maxLength={2000} rows={2} onChange={(event) => onChange(part.id, event.target.value)} className={clsx(input, "field-sizing-content max-h-[180px] min-h-[62px] resize-none py-2")} />
                </label>
                {missing.includes(part) ? <p className="mt-1.5 text-[13px] leading-[18px] text-ink-soft">nurb couldn’t write this one.</p> : null}
                {warned ? (
                  <div className="mt-2 flex flex-col items-start gap-2 rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-5 text-ink">
                    <p>There’s {exposedSaid(warned.what)} in here: <b className="font-semibold break-all">{warned.text}</b>. Everybody could read it.</p>
                    <Button onClick={() => onLeaveIn(warned.text)}>Leave it in</Button>
                  </div>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
