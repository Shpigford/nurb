import { PrintComparison, usePrintComparison } from "./PrintComparison"
import clsx from "clsx"
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react"
import { createPortal } from "react-dom"
import { Button, Icon, paramWords, relativeTime, rev, sizeSaid, type Param, useBeside, useIsDark } from "@nurb/ui"
import {
  absolute,
  fetchRevision,
  fetchRevisions,
  restoreRevision,
  type Part,
  type RevisionEntry,
  type RevisionView,
} from "./api"

const STATUS_WORD: Record<RevisionEntry["status"], string> = {
  ok: "Built",
  error: "Did not build",
  unbuilt: "Never built",
}

const STATUS_DOT: Record<RevisionEntry["status"], string> = {
  ok: "bg-pass",
  error: "bg-fail",
  unbuilt: "bg-line",
}

/** What a revision changed: the engine's words for it, or the note an older engine sends. */
function changeOf(entry: { note: string | null; change?: string | null }): string | null {
  return entry.change ?? (entry.note?.trim() || null)
}

/**
 * Looking back at one earlier revision of a part, and bringing it back.
 *
 * One operation number covers opening, restoring, going back and a change of part:
 * each takes a new one, so an answer that arrives for an older one is dropped instead
 * of landing on whatever is on screen now. A new revision of the part ends the look
 * back, except the one a restore in flight is writing, which ends it when it answers.
 */
export function useRevisionHistory(
  part: Pick<Part, "id" | "name" | "revision_id"> | null,
  on: {
    /** The stage is about to show an older shape: stop anything acting on the current one. */
    enter: () => void
    /** The restore landed as a new revision. */
    restored: (from: number, to: number, parameter?: string, size?: string, program?: string) => void
    /** A revision did not open. */
    failed: (message: string) => void
  }
) {
  const [comparing, setComparing] = useState(false)
  const [viewing, setViewing] = useState<(RevisionView & { targets: RevisionEntry[] }) | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [restoring, setRestoring] = useState(false)
  const op = useRef(0)
  const inFlight = useRef(false)
  const banner = useRef<HTMLDivElement>(null)
  const handlers = useRef(on)
  handlers.current = on

  const back = useCallback(() => {
    op.current += 1
    inFlight.current = false
    setComparing(false)
    setViewing(null)
    setError(null)
    setRestoring(false)
  }, [])

  // Another part is another history, and a rename that writes no revision still moves
  // the URLs the old run is served at.
  useEffect(() => back(), [part?.id, part?.name, back])
  useEffect(() => {
    if (!inFlight.current) back()
  }, [part?.revision_id, back])

  const open = useCallback(
    async (entry: RevisionEntry, rows: RevisionEntry[]) => {
      // A restore in flight decides what comes next; Back is the way out of it.
      if (!part || inFlight.current) return
      // The size that went with the newest change is still there to look at, and to bring back.
      if (entry.current && !entry.variant?.deleted) return back()
      handlers.current.enter()
      const mine = ++op.current
      setError(null)
      try {
        const view = await fetchRevision(part.id, entry.id)
        if (mine === op.current) {
          setComparing(false)
          setViewing({ ...view, targets: rows.filter((r) => r.id !== entry.id && r.status === "ok" && !r.variant && !r.program) })
        }
      } catch (failure) {
        if (mine === op.current) handlers.current.failed(failure instanceof Error ? failure.message : "That revision did not open.")
      }
    },
    [part?.id, back]
  )

  const restore = useCallback(async (choice?: { parameter: string; comparison_key: string }) => {
    if (!part || !viewing || inFlight.current) return
    const mine = ++op.current
    inFlight.current = true
    setRestoring(true)
    setError(null)
    try {
      const result = await restoreRevision(part.id, viewing.id, part.revision_id, choice)
      if (mine !== op.current) return
      back()
      handlers.current.restored(viewing.revision, result.revision, choice?.parameter, result.variant, result.program)
    } catch (failure) {
      if (mine !== op.current) return
      inFlight.current = false
      setRestoring(false)
      setError(failure instanceof Error ? failure.message : "The restore did not finish.")
    }
  }, [part?.id, part?.revision_id, viewing, back])

  const compare = () => {
    setError(null)
    setComparing(true)
    handlers.current.enter()
  }

  return { viewing, error, restoring, banner, open, back, restore, comparing, compare }
}

interface Group {
  /** Newest first, as the list comes. */
  steps: RevisionEntry[]
  /** The step the row stands for: where the message ended up, the newest one that built if any did. */
  shown: RevisionEntry
}

/** Consecutive revisions that share a group, in list order. */
export function groupsOf(rows: RevisionEntry[]): Group[] {
  const groups: Group[] = []
  for (const row of rows) {
    const last = groups[groups.length - 1]
    if (last && last.steps[0].group === row.group) last.steps.push(row)
    else groups.push({ steps: [row], shown: row })
  }
  for (const group of groups) group.shown = group.steps.find((step) => step.status === "ok") ?? group.steps[0]
  return groups
}

function Dot({ status }: { status: RevisionEntry["status"] }) {
  return <span className={clsx("size-1.5 shrink-0 rounded-full", STATUS_DOT[status])} />
}

/** One message's worth of revisions: the message, where it ended up, and its steps behind a chevron. */
function HistoryGroup({
  group,
  viewing,
  dark,
  expanded,
  onToggle,
  onView,
}: {
  group: Group
  viewing: RevisionView | null
  dark: boolean
  expanded: boolean
  onToggle: () => void
  onView: (entry: RevisionEntry) => void
}) {
  const { steps, shown } = group
  // A program's newest version is in force beside the design's own, which is the one the stage shows.
  const isOn = (row: RevisionEntry) => (viewing ? viewing.id === row.id : row.current && !row.program)
  const on = steps.some(isOn)
  const current = steps.some((step) => step.current)
  const prompt = steps[0].prompt ?? null
  const title = steps[0].group_change ?? (steps.length === 1 ? changeOf(shown) : null) ?? prompt ?? STATUS_WORD[shown.status]
  const url = shown.thumbnail_url ? absolute(shown.thumbnail_url) : null
  return (
    <div className={clsx(on && !expanded ? "bg-accent-wash" : null)}>
      {/* The row paints the highlight, not the button, so it runs past the time to the panel's edge. */}
      <div
        className={clsx(
          "flex items-center transition-colors has-[>button:first-child:focus-visible]:bg-raised",
          on && !expanded ? null : "has-[>button:first-child:hover]:bg-raised"
        )}
      >
        <button
          type="button"
          aria-current={on ? "true" : undefined}
          onClick={() => onView(shown)}
          className="flex min-w-0 flex-1 items-center gap-2.5 py-1.5 pl-2 text-left focus-visible:outline-none"
        >
          <span className="flex h-[36px] w-12 shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-raised">
            {url ? <img src={dark ? `${url}&theme=dark` : url} alt="" loading="lazy" className="size-full object-contain p-0.5" /> : shown.program ? <span className="text-muted"><Icon name="file" /></span> : null}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex items-center gap-2">
              <span
                className="truncate text-[13px] leading-[18px] font-medium text-ink"
                title={prompt && prompt !== title ? `${title}\nYou asked: ${prompt}` : title}
              >
                {title}
              </span>
              <span className="text-caption ml-auto shrink-0 text-muted">{relativeTime(shown.created_at)}</span>
            </span>
            <span className="flex items-center gap-1.5">
              {shown.program ? null : <Dot status={shown.status} />}
              <span className="text-caption truncate text-ink-soft">
                {[
                  shown.program ? paramWords({ name: shown.program } as Param) : rev(shown.revision),
                  steps.find((step) => step.board)?.board,
                  steps.length > 1 ? `${steps.length} edits` : null,
                  steps[0].message ? `Message ${steps[0].message}` : null,
                  shown.status === "ok" ? null : STATUS_WORD[shown.status],
                ].filter(Boolean).join(" · ")}
              </span>
              {current ? <span className="text-caption text-accent-ink">Current</span> : null}
            </span>
          </span>
        </button>
        {steps.length > 1 ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={expanded ? "Hide each edit" : `Show each of the ${steps.length} edits`}
            onClick={onToggle}
            className="flex h-[48px] w-[30px] shrink-0 items-center justify-center text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          >
            <span className={clsx("transition-transform", expanded ? null : "-rotate-90")}>
              <Icon name="chevron-down" />
            </span>
          </button>
        ) : (
          <span className="w-[30px] shrink-0" />
        )}
      </div>
      {expanded ? (
        <ul className="pr-[22px] pb-1 pl-[66px]">
          {steps.map((step) => (
            <li key={step.id} className="border-l border-line pl-0.5">
              <button
                type="button"
                aria-current={isOn(step) ? "true" : undefined}
                onClick={() => onView(step)}
                className={clsx(
                  "flex h-6 w-full items-center gap-1.5 rounded-[3px] px-2 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none",
                  isOn(step) ? "bg-accent-wash" : "hover:bg-raised"
                )}
              >
                {step.program ? null : <Dot status={step.status} />}
                {step.program ? null : <span className="text-caption w-11 shrink-0 text-ink">{rev(step.revision)}</span>}
                <span className="truncate text-[12px] leading-4 text-ink-soft">{changeOf(step) ?? STATUS_WORD[step.status]}</span>
                <span className="text-caption ml-auto shrink-0 text-muted">{relativeTime(step.created_at)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

/**
 * The header cell that opens the part's history. The list is read fresh on every
 * open, because any build since the last one may have changed what each row says.
 */
export function HistoryMenu({
  partId,
  ref,
  canComparePrint,
  onAsk,
  revision,
  viewing,
  comparing,
  onView,
}: {
  partId: string
  ref?: Ref<() => void>
  canComparePrint?: boolean
  onAsk?: (text: string) => void
  /** The part's current revision number, which the trigger names. */
  revision: number
  /** The revision on stage instead of the current one, if any. */
  viewing: RevisionView | null
  comparing: boolean
  onView: (entry: RevisionEntry, rows: RevisionEntry[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [rows, setRows] = useState<RevisionEntry[] | null>(null)
  const comparison = usePrintComparison()
  useImperativeHandle(ref, () => () => {
    comparison.setExpanded(false)
    setOpen(true)
  }, [comparison.setExpanded])
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const dark = useIsDark()

  useEffect(() => {
    if (!open) return
    let live = true
    setError(null)
    fetchRevisions(partId)
      .then((answer) => live && setRows(answer.revisions))
      .catch((failure: unknown) => live && setError(failure instanceof Error ? failure.message : "The history did not load."))
    return () => {
      live = false
    }
  }, [open, partId])

  // Another part's history is another list.
  useEffect(() => {
    setOpen(false)
    setRows(null)
    setExpanded(new Set())
  }, [partId])

  useBeside(panel, trigger, open, {}, comparison.expanded)

  useLayoutEffect(() => {
    if (open && comparison.expanded) panel.current?.querySelector("summary")?.focus()
  }, [open, comparison.expanded])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (!trigger.current?.contains(target) && !panel.current?.contains(target)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      // The stage's own Escape leaves the old revision; this one only closes the list.
      event.preventDefault()
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  const label = viewing?.program ? "Viewing code" : viewing ? `${comparing ? "Comparing" : "Viewing"} ${rev(viewing.revision).toLowerCase()}` : "History"
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        title={`Earlier versions of this part. It is on ${rev(revision).toLowerCase()} now.`}
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "chrome flex h-[50px] items-center gap-2 border-l border-line px-3.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
          viewing ? "bg-accent-wash text-accent-ink" : open ? "bg-raised text-ink" : "text-muted hover:text-ink"
        )}
      >
        <span className="whitespace-nowrap text-label">{label}</span>
        <Icon name="chevron-down" />
      </button>
      {open
        ? createPortal(
            <div
              ref={panel}
              role="dialog"
              aria-label="Part history"
              className={clsx("fixed z-30 flex w-[320px] flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]", comparison.expanded ? "max-h-[760px]" : "max-h-[min(480px,70vh)]")}
            >
              <div className="flex h-8 shrink-0 items-center border-b border-line-soft px-3 text-caption font-medium text-faint">
                History
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto py-1">
                {canComparePrint ? (
                  <PrintComparison partId={partId} state={comparison}
                    onAsk={onAsk ? (text) => { setOpen(false); onAsk(text) } : undefined} />
                ) : null}
                {error ? <p className="text-caption px-3 py-2 text-fail">{error}</p> : null}
                {!rows && !error ? <p className="text-caption px-3 py-2 text-muted">Reading the history…</p> : null}
                {rows
                  ? groupsOf(rows).map((group) => (
                      <HistoryGroup
                        key={group.steps[group.steps.length - 1].id}
                        group={group}
                        viewing={viewing}
                        dark={dark}
                        expanded={expanded.has(group.shown.group)}
                        onToggle={() =>
                          setExpanded((was) => {
                            const next = new Set(was)
                            if (!next.delete(group.shown.group)) next.add(group.shown.group)
                            return next
                          })
                        }
                        onView={(entry) => {
                          setOpen(false)
                          onView(entry, rows)
                        }}
                      />
                    ))
                  : null}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  )
}

/** What bringing a revision back is called: one about a saved size brings back that size, and nothing else. */
export const restoreSaid = (view: RevisionView) =>
  view.program ? "Restore this code" : view.variant ? (view.variant.deleted ? `Bring back ${view.variant.name}` : `Restore this ${view.variant.name}`) : `Restore ${rev(view.revision).toLowerCase()}`

/** The pill over the stage while an earlier revision is on it: which one, and the two ways out. */
export function RevisionBanner({
  ref,
  view,
  current,
  restoring,
  error,
  onBack,
  onCompare,
  onRestore,
}: {
  ref?: Ref<HTMLDivElement>
  view: RevisionView & { targets: RevisionEntry[] }
  current: number
  restoring: boolean
  error: string | null
  onBack: () => void
  onCompare: () => void
  onRestore: () => void
}) {
  const when = relativeTime(view.created_at)
  const target = view.targets[0]
  const [sizes, showSizes] = useState(false)
  const code = view.program !== undefined
  const unavailable = !view.can_compare ? "This revision has no saved shape to compare." : !target ? "No other revision has a saved shape." : null
  return (
    <div
      ref={ref}
      role="status"
      aria-label="Earlier revision on stage"
      className="panel chrome flex max-w-full flex-col gap-1 rounded-[8px] py-1.5 pr-1.5 pl-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="size-1.5 shrink-0 rounded-full bg-accent" />
        <span className="flex min-w-[160px] flex-col">
          <span className="text-label whitespace-nowrap text-ink">
            {code ? "Viewing earlier code" : `Viewing ${rev(view.revision).toLowerCase()}`}
            {when ? ` · ${when}` : ""}
          </span>
          <span className="text-caption truncate text-muted">
            {changeOf(view) ?? `The part is on ${rev(current).toLowerCase()} now`}
          </span>
        </span>
        <span className="flex flex-wrap gap-1.5">
          <Button variant="outline" size="sm" aria-expanded={sizes} title={code ? "What the program said" : "What it was built at"} onClick={() => showSizes(!sizes)}>
            {code ? (sizes ? "Hide code" : "Show code") : sizes ? "Hide sizes" : "Sizes"}
          </Button>
          <Button variant="outline" size="sm" onClick={onBack}>
            {view.current || code ? "Back" : `Back to ${rev(current).toLowerCase()}`}
          </Button>
          {view.can_compare !== undefined ? (
            <Button variant="outline" size="sm" disabled={restoring || !!unavailable} onClick={onCompare}>
              {target ? `Compare with ${rev(target.revision).toLowerCase()}` : "Compare"}
            </Button>
          ) : null}
          <Button variant="accent" size="sm" disabled={restoring} onClick={onRestore}>
            {restoring ? "Restoring…" : restoreSaid(view)}
          </Button>
        </span>
      </div>
      {view.can_compare !== undefined && unavailable ? <p className="pb-1 text-[13px] text-ink-soft">{unavailable}</p> : null}
      {error ? <p className="text-caption pb-0.5 text-fail">{error}</p> : null}
      {sizes ? (
        code ? (
          <pre aria-label="Earlier code" tabIndex={0} className="-mr-1.5 -ml-3 max-h-[40vh] overflow-auto border-t border-line-soft px-3.5 py-3 font-mono text-[12px] leading-[18px] text-ink">
            {view.source}
          </pre>
        ) : (
          <RevisionSizes view={view} />
        )
      ) : null}
    </div>
  )
}

function shown(value: unknown, kind: string | null): string {
  if (typeof value === "boolean") return value ? "On" : "Off"
  if (typeof value === "number") return kind === "int" ? String(Math.round(value)) : String(Math.round(value * 1000) / 1000)
  return value == null ? "-" : String(value)
}

/** What an earlier revision was built at. */
function RevisionSizes({ view }: { view: RevisionView }) {
  const params = view.params
  return (
    <div role="group" aria-label={`What ${rev(view.revision).toLowerCase()} was built at`} className="-mr-1.5 -ml-3 max-h-[40vh] overflow-y-auto border-t border-line-soft">
      {params.length === 0 ? (
        <p className="text-caption px-3.5 py-3 text-muted">
          {view.status === "ok" ? "This revision has no sizes." : "Nothing built, so there are no values to show."}
        </p>
      ) : (
        <ul className="flex flex-col py-2">
          {params.map((param) => {
            const moved = param.value !== param.default
            const said = (value: unknown) => sizeSaid(param as Param, value) ?? shown(value, param.kind)
            return (
              <li key={param.name} className="flex h-8 items-center gap-2 px-3.5">
                <span className="truncate text-[13px] text-ink-soft">{paramWords(param as Param)}</span>
                <span className="ml-auto mono-value text-ink">{said(param.value)}</span>
                {moved ? (
                  <span className="text-caption text-muted" title={`The saved default was ${said(param.default)}`}>
                    changed
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
