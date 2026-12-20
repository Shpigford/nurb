import { useCallback, useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import clsx from "clsx"
import Icon from "../Icon"
import { IconButton } from "../Button"
import { duration, ease } from "./tokens"

// Ported from interior.dev (MIT) and restyled onto the nurb tokens. One pod, not
// a stack: the latest work replaces the last, because a system genuinely doing
// four things deserves a page rather than a pile of chips.

const OUT = ease.out as [number, number, number, number]
const INSTANT = { duration: 0 } as const
const SPIN = { duration: duration.coast, ease: "linear", repeat: Infinity } as const

export type ActivityTone = "working" | "done" | "fail"

export type Activity = {
  id: string
  title: string
  detail?: string
  tone?: ActivityTone
}

export function useLiveActivity({ linger = 2000 }: { linger?: number } = {}) {
  const [activity, setActivity] = useState<Activity | null>(null)
  const seq = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])

  const start = useCallback(
    (input: Omit<Activity, "id" | "tone">) => {
      clear()
      seq.current += 1
      const id = `activity-${seq.current}`
      setActivity({ ...input, id, tone: "working" })
      return id
    },
    [clear]
  )

  const update = useCallback((patch: Partial<Omit<Activity, "id">>) => {
    setActivity((prev) => (prev ? { ...prev, ...patch } : prev))
  }, [])

  const dismiss = useCallback(() => {
    clear()
    setActivity(null)
  }, [clear])

  const succeed = useCallback(
    (patch?: Partial<Omit<Activity, "id" | "tone">>) => {
      setActivity((prev) => (prev ? { ...prev, ...patch, tone: "done" } : prev))
      clear()
      timer.current = setTimeout(() => {
        timer.current = null
        setActivity(null)
      }, linger)
    },
    [clear, linger]
  )

  // Failure stays: the pod never auto-dismisses bad news.
  const fail = useCallback(
    (patch?: Partial<Omit<Activity, "id" | "tone">>) => {
      clear()
      setActivity((prev) => (prev ? { ...prev, ...patch, tone: "fail" } : prev))
    },
    [clear]
  )

  useEffect(() => clear, [clear])

  return { activity, start, update, succeed, fail, dismiss }
}

export default function LiveActivity({
  activity,
  onDismiss,
  label = "Activity",
  className,
}: {
  activity: Activity | null
  /** Wired to the close affordance, once the work has resolved. */
  onDismiss?: () => void
  label?: string
  className?: string
}) {
  const reduced = useReducedMotion() === true
  const shown = useLeaving(activity, reduced ? 0 : duration.settle * 1000)
  const leaving = !activity && shown !== null
  const [spoken, setSpoken] = useState("")
  const said = useRef<Set<string>>(new Set())
  const tone = shown?.tone ?? "working"

  // One announcement per phase per activity: readers hear started, finished,
  // failed, never a stream.
  useEffect(() => {
    if (!activity) return
    const key = `${activity.id}:${tone}`
    if (said.current.has(key)) return
    said.current.add(key)
    setSpoken(
      tone === "working"
        ? `${activity.title} started.`
        : tone === "done"
          ? `${activity.title} finished.`
          : `${activity.title} failed.${activity.detail ? ` ${activity.detail}` : ""}`
    )
  }, [activity, tone])

  return (
    <div role="region" aria-label={label} className={clsx("pointer-events-none flex justify-center", className)}>
      {shown ? (
        <motion.div
          key={shown.id}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 }}
          animate={leaving ? (reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }) : { opacity: 1, y: 0, scale: 1 }}
          transition={reduced ? INSTANT : { duration: duration.settle, ease: OUT }}
          style={{ transformOrigin: "50% 0%" }}
          className={clsx(
            leaving ? "pointer-events-none" : "pointer-events-auto",
            "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
            tone === "fail" ? "max-w-[440px]" : "max-w-[320px]"
          )}
        >
          <ToneGlyph tone={tone} reduced={reduced} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] leading-5 font-medium text-ink">{shown.title}</span>
            {/* Running work names its subject in a word; a failure says what went wrong in a
                sentence, so it wraps in full and can be selected to copy. */}
            {shown.detail ? (
              <span
                className={clsx(
                  "block",
                  tone === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                )}
              >
                {shown.detail}
              </span>
            ) : null}
          </span>
          {onDismiss && tone !== "working" ? (
            <IconButton icon="xmark" label="Dismiss activity" onClick={onDismiss} />
          ) : null}
        </motion.div>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {spoken}
      </span>
    </div>
  )
}

// The last activity, kept on screen for the length of its exit after it ends. A
// timer removes it, not the exit animation finishing: a WKWebView that was hidden
// can leave that animation unfinished for good, and the pod then stayed with a
// close that did nothing.
function useLeaving(activity: Activity | null, ms: number) {
  const [shown, setShown] = useState(activity)
  if (activity && activity !== shown) setShown(activity)
  useEffect(() => {
    if (activity) return
    const timer = setTimeout(() => setShown(null), ms)
    return () => clearTimeout(timer)
  }, [activity, ms])
  return activity ?? shown
}

function ToneGlyph({ tone, reduced }: { tone: ActivityTone; reduced: boolean }) {
  if (tone === "done") {
    return (
      <span className="flex shrink-0 text-pass" data-tone="done">
        <Icon name="check" />
      </span>
    )
  }
  if (tone === "fail") {
    return (
      <span className="flex shrink-0 text-fail" data-tone="fail">
        <Icon name="warning" />
      </span>
    )
  }
  return (
    <motion.span
      className="flex shrink-0 text-accent"
      data-tone="working"
      style={{ transformOrigin: "50% 50%" }}
      animate={reduced ? undefined : { rotate: 360 }}
      transition={reduced ? INSTANT : SPIN}
    >
      <Icon name="loader" />
    </motion.span>
  )
}
