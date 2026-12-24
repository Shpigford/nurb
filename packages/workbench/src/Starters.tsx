import { useLayoutEffect, useRef, useState } from "react"
import { useIsDark } from "@nurb/ui"
import { knownOf, reachOf, type StarterPick } from "./starterPicks"
import { useOwned } from "./useOwned"
import { pictureOf, useStarters } from "./useStarters"

const CARD = 204
const GAP = 12

/** How many cards go in a row: as few rows as fit in the width, up to seven cards each, and those as full as they get. */
export function columnsFor(count: number, width: number): number {
  const most = Math.max(2, Math.min(7, Math.floor((width + GAP) / (CARD + GAP))))
  return Math.ceil(count / Math.ceil(count / most))
}

/** The finished parts New part offers, every one their tools can make, each a card that opens as the person's own part.
 * `onPick` does the opening and settles when the part is up, or throws to say why not. */
export default function Starters({ onPick }: { onPick: (pick: StarterPick) => Promise<void> }) {
  const dark = useIsDark()
  const [owned] = useOwned()
  const picks = useStarters(knownOf(owned ?? null), owned ? reachOf(owned) : {})
  const [opening, setOpening] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const box = useRef<HTMLElement>(null)
  const [width, setWidth] = useState(3 * CARD + 2 * GAP)
  const ready = owned !== undefined && !!picks?.length
  useLayoutEffect(() => {
    if (!box.current) return
    const measure = () => { if (box.current?.offsetWidth) setWidth(box.current.offsetWidth) }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [ready])

  if (!ready) return null

  const open = async (pick: StarterPick) => {
    setOpening(pick.starter.name)
    setError(null)
    try {
      await onPick(pick)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setOpening(null)
    }
  }

  return (
    <section ref={box} aria-label="Start from a finished part" className="flex w-full flex-col items-center gap-3">
      <p className="text-label text-on-stage-muted">Or start from a finished part</p>
      <ul className="grid w-full justify-center" style={{ gap: GAP, gridTemplateColumns: `repeat(${columnsFor(picks.length, width)}, minmax(0, ${CARD}px))` }}>
        {picks.map((pick) => {
          const { starter, line } = pick
          return (
            <li key={starter.name}>
              <button
                type="button"
                disabled={opening !== null}
                onClick={() => void open(pick)}
                className="group flex w-full flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-surface text-left transition-colors hover:border-accent disabled:cursor-default disabled:hover:border-panel-edge"
              >
                <img
                  src={pictureOf(pick, dark)}
                  alt=""
                  className={`aspect-[4/3] w-full object-contain transition-opacity ${opening && opening !== starter.name ? "opacity-50" : ""}`}
                />
                <span className="flex w-full flex-col px-3 pt-1 pb-2.5">
                  <span className="text-[13px] leading-[18px] font-semibold text-ink">{opening === starter.name ? "Opening…" : starter.title}</span>
                  {line ? <span title={line} className="truncate text-[12px] leading-[17px] text-ink-soft">{line}</span> : null}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {error ? <p className="text-caption max-w-sm text-center text-fail">{error}</p> : null}
    </section>
  )
}
