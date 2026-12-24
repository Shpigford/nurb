import { useState } from "react"
import { useIsDark } from "@nurb/ui"
import { knownOf, type StarterPick } from "./starterPicks"
import { useOwned } from "./useOwned"
import { pictureOf, useStarters } from "./useStarters"

/** The finished parts New part offers, the same ones as the empty library, each a card that opens as the person's own part.
 * `onPick` does the opening and settles when the part is up, or throws to say why not. */
export default function Starters({ onPick }: { onPick: (pick: StarterPick) => Promise<void> }) {
  const dark = useIsDark()
  const [owned] = useOwned()
  const picks = useStarters(knownOf(owned ?? null))
  const [opening, setOpening] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (owned === undefined || !picks?.length) return null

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
    <section aria-label="Start from a finished part" className="flex w-full max-w-[636px] flex-col items-center gap-3">
      <p className="text-label text-on-stage-muted">Or start from a finished part</p>
      <ul className={picks.length < 3 ? "flex w-full justify-center gap-3 *:w-[calc((100%-24px)/3)]" : "grid w-full grid-cols-2 gap-3 sm:grid-cols-3"}>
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
