import type { ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import clsx from "clsx"
import Icon from "../Icon"
import Button from "../Button"
import { rev } from "../format"
import { duration, ease } from "../motion/tokens"
import type { Finding } from "../types"

const OUT = ease.out as [number, number, number, number]

type Value = number | boolean | string

/** One slider move: where it stood in the last build that worked, and where it is now. */
export interface ValueChange {
  name: string
  from: Value
  to: Value
}

// Past this the list pushes the sliders off the rail, and Undo covers them all anyway.
const LISTED = 3

function spoken(value: Value): string {
  if (typeof value === "boolean") return value ? "on" : "off"
  return typeof value === "number" ? String(+value.toFixed(3)) : value
}

// A drawn layout is a page of text, which says nothing as a before and after.
function move({ from, to }: ValueChange): string {
  const [was, now] = [spoken(from), spoken(to)]
  return was.length + now.length > 24 ? "Changed" : `${was} → ${now}`
}

// The rail's banner when the newest revision did not build: the values on screen
// are the last ones that did, and the rail says so before the user drags anything.
// It slides down from the rail's top edge, so the numbers below are seen to stay put.
// It owns its own presence, so the caller mounts it either way and flips `open`.
// That keeps the slide back up here, where the motion already lives, instead of
// asking every host for an AnimatePresence of its own.
export function BuildFailedBanner({
  open = true,
  revision,
  shownRevision,
  error,
  changes = [],
  onUndo,
  onAsk,
}: {
  /** False sends the banner back up the way it came. */
  open?: boolean
  revision: number
  shownRevision?: number | null
  /** Why, in a sentence about the part. */
  error?: string | null
  /** The slider moves that broke it. With any, the values are at fault and not the revision. */
  changes?: ValueChange[]
  /** Puts those sliders back where they built. */
  onUndo?: () => void
  /** Drafts a request for a fix in the chat. */
  onAsk?: () => void
}) {
  const reduced = useReducedMotion()
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: reduced ? 0 : duration.settle, ease: OUT }}
          className="flex items-start gap-2 bg-fail-wash px-4 py-2.5"
        >
          <span className="mt-0.5 shrink-0 text-fail">
            <Icon name="warning" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="mono-label text-fail">
              {changes.length ? "These values don’t build" : `${rev(revision)} did not build`}
            </span>
            {error ? <span className="text-chat text-ink">{error}</span> : null}
            {shownRevision != null && shownRevision !== revision ? (
              <span className="text-chat text-ink-soft">
                Showing {rev(shownRevision).toLowerCase()}, the last one that built.
              </span>
            ) : null}
            {changes.length ? (
              <dl className="flex flex-col gap-0.5 py-1">
                {changes.slice(0, LISTED).map((change) => (
                  <div key={change.name} className="mono-id flex justify-between gap-2">
                    <dt className="min-w-0 truncate uppercase text-ink-soft [letter-spacing:0.06em]">
                      {change.name.replace(/_/g, " ")}
                    </dt>
                    <dd className="shrink-0 text-ink">{move(change)}</dd>
                  </div>
                ))}
                {changes.length > LISTED ? (
                  <div className="mono-id text-ink-soft">and {changes.length - LISTED} more</div>
                ) : null}
              </dl>
            ) : null}
            {(changes.length && onUndo) || onAsk ? (
              <div className="flex flex-wrap gap-1.5 pt-1 pb-0.5">
                {changes.length && onUndo ? (
                  <Button variant="ink" onClick={onUndo}>
                    Undo
                  </Button>
                ) : null}
                {onAsk ? (
                  <Button title="Writes the request in the chat for you to send" onClick={onAsk}>
                    Ask for a fix
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

// The rail's banner when the part built but will not print as it is: the failed checks
// only, each in the sentence written for the person, because a warning is the agent's to
// act on. Picking a line marks its spot on the part, and picking it again lets it go.
export function ProblemsBanner({
  problems,
  highlight,
  onHighlight,
  onAsk,
}: {
  problems: Finding[]
  highlight?: number | null
  onHighlight?: (index: number | null) => void
  /** Drafts a request for a fix in the chat. */
  onAsk?: () => void
}) {
  const reduced = useReducedMotion()
  // A line stands for every problem that says the same thing, wherever on the part it was picked.
  const picked = highlight != null ? problems[highlight]?.message : undefined
  return (
    <AnimatePresence>
      {problems.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: reduced ? 0 : duration.settle, ease: OUT }}
          className="flex items-start gap-2 bg-fail-wash px-4 py-2.5"
        >
          <span className="mt-0.5 shrink-0 text-fail">
            <Icon name="warning" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="mono-label text-fail">Fix before printing</span>
            <ul className="-mx-1.5 flex flex-col">
              {problems.map((problem, index) =>
                // Two regions can fail in the same words. One line says it, and both keep their marker.
                problems.findIndex((p) => p.message === problem.message) !== index ? null : (
                <li key={`${problem.rule}:${problem.message}`}>
                  <button
                    type="button"
                    aria-pressed={problem.message === picked}
                    disabled={!onHighlight}
                    onClick={() => onHighlight?.(problem.message === picked ? null : index)}
                    className={clsx(
                      "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                      problem.message === picked && "bg-fail/8"
                    )}
                  >
                    {problem.message.charAt(0).toUpperCase() + problem.message.slice(1)}
                  </button>
                </li>
              ))}
            </ul>
            {onAsk ? (
              <div className="flex pt-1 pb-0.5">
                <Button title="Writes the request in the chat for you to send" onClick={onAsk}>
                  Ask for a fix
                </Button>
              </div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

// The floating pill over the stage. The viewer column is not a panel, so the notice is.
export function StageNotice({ children, low = false }: { children: ReactNode; low?: boolean }) {
  return (
    <div className={`panel chrome absolute ${low ? "top-17" : "top-4"} left-4 flex h-7 items-center gap-2 rounded-full px-3`}>
      <span className="size-1.5 shrink-0 rounded-full bg-fail" />
      <span className="mono-label text-ink">{children}</span>
    </div>
  )
}
