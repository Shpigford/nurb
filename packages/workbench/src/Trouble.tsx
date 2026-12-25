import { useEffect, useId, useState } from "react"
import clsx from "clsx"
import { Button, Icon, type Finding } from "@nurb/ui"

/** What is wrong with the part: why it did not build, or what keeps it from being made. */
export type Wrong =
  | {
      kind: "build"
      title: string
      why?: string | null
      /** Names a revision that is on the stage in its place. */
      showing?: string
      /** "Arm thickness", "2 → 3.2 mm" */
      changes: { name: string; said: string }[]
      onUndo?: () => void
      /** The nearest size that was built and works. */
      use?: { say: string; onUse: () => void }
    }
  | { kind: "problems"; problems: Finding[]; highlight: number | null; onHighlight: (index: number | null) => void }

/** Past this many the list pushes everything else out of the card, and Undo covers them all anyway. */
const LISTED = 3
const whole = (text: string) => text.replace(/(\d) (mm|in)\b/g, "$1\u00a0$2")

/**
 * The top of the print card while something is wrong. A size that doesn't build opens it by itself, because somebody
 * has just asked for that size. Problems wait to be opened.
 */
export default function Trouble({ wrong, onAsk }: { wrong: Wrong | null; onAsk?: () => void }) {
  const of = !wrong ? "" : wrong.kind === "build" ? `build:${wrong.title}:${wrong.why}` : "problems"
  const [open, setOpen] = useState(wrong?.kind === "build")
  useEffect(() => setOpen(of.startsWith("build")), [of])
  const body = useId()
  if (!wrong) return null
  const problems = wrong.kind === "problems" ? wrong.problems : []
  // A line stands for every problem that says the same thing, wherever on the part it was picked.
  const lines = problems.filter((p, i) => problems.findIndex((o) => o.message === p.message) === i)
  const picked = wrong.kind === "problems" && wrong.highlight != null ? problems[wrong.highlight]?.message : undefined
  const title = wrong.kind === "build" ? wrong.title : `${lines.length} ${lines.length === 1 ? "problem" : "problems"} to fix`
  return (
    <section aria-label="What is wrong" className="chrome border-b border-line bg-fail-wash">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={body}
        onClick={() => setOpen(!open)}
        className="flex h-9 w-full items-center gap-2 px-3.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        <Icon name="warning" className="shrink-0 text-fail" />
        <span role="status" className="min-w-0 flex-1 truncate text-[13px] leading-[18px] font-semibold text-fail">{title}</span>
        <Icon name={open ? "chevron-up" : "chevron-down"} className="shrink-0 text-ink-soft" />
      </button>
      <div id={body} hidden={!open} className={open ? "flex flex-col gap-2 px-3.5 pb-3 text-[13px] leading-[18px] text-ink" : undefined}>
        {wrong.kind === "build" ? (
          <>
            {wrong.why ? <p className="break-words">{whole(wrong.why)}</p> : null}
            {wrong.showing ? <p className="text-ink-soft">{wrong.showing}</p> : null}
            {wrong.changes.length ? (
              <dl className="flex flex-col gap-0.5">
                {wrong.changes.slice(0, LISTED).map((change) => (
                  <div key={change.name} className="flex items-baseline justify-between gap-2">
                    <dt className="min-w-0 truncate text-ink-soft">{change.name}</dt>
                    <dd className="mono-value shrink-0">{change.said.replace(/ (mm|in)$/, "")}{/ (mm|in)$/.test(change.said) ? <span className="font-normal text-muted"> {change.said.slice(-2)}</span> : null}</dd>
                  </div>
                ))}
                {wrong.changes.length > LISTED ? <div className="text-ink-soft">and {wrong.changes.length - LISTED} more</div> : null}
              </dl>
            ) : null}
          </>
        ) : (
          <ul className="-mx-1.5 flex flex-col">
            {lines.map((problem) => (
              <li key={problem.message}>
                <button
                  type="button"
                  aria-pressed={problem.message === picked}
                  onClick={() => wrong.onHighlight(problem.message === picked ? null : problems.indexOf(problem))}
                  className={clsx("w-full rounded-control px-1.5 py-[3px] text-left hover:bg-fail/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent", problem.message === picked && "bg-fail/8")}
                >
                  {whole(problem.message.charAt(0).toUpperCase() + problem.message.slice(1))}
                </button>
              </li>
            ))}
          </ul>
        )}
        {(wrong.kind === "build" && (wrong.onUndo || wrong.use)) || onAsk ? (
          <div className="flex flex-wrap gap-1.5">
            {wrong.kind === "build" && wrong.use ? <Button variant="ink" onClick={wrong.use.onUse}>{wrong.use.say}</Button> : null}
            {wrong.kind === "build" && wrong.onUndo ? <Button variant={wrong.use ? "outline" : "ink"} onClick={wrong.onUndo}>Undo</Button> : null}
            {onAsk ? <Button title="Writes the request in the chat for you to send" onClick={onAsk}>Ask for a fix</Button> : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
