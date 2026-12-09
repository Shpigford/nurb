import { useEffect, useState } from "react"
import { useIsDark } from "@nurb/ui"
import { absolute, fetchStarters, type Starter } from "./api"

/** The finished parts New part offers, each a card that opens as the person's own part.
 * `onPick` does the opening and settles when the part is up, or throws to say why not. */
export default function Starters({ onPick }: { onPick: (name: string) => Promise<void> }) {
  const dark = useIsDark()
  const [starters, setStarters] = useState<Starter[]>([])
  const [opening, setOpening] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchStarters().then(
      (got) => setStarters(got.starters),
      () => setStarters([]),
    )
  }, [])

  if (starters.length === 0) return null

  const pick = async (name: string) => {
    setOpening(name)
    setError(null)
    try {
      await onPick(name)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setOpening(null)
    }
  }

  return (
    <section aria-label="Start from a finished part" className="flex w-full max-w-[636px] flex-col items-center gap-3">
      <p className="mono-label text-on-stage-muted">Or start from a finished part</p>
      <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
        {starters.map((starter) => {
          const picture = absolute(starter.picture_url)
          return (
            <li key={starter.name}>
              <button
                type="button"
                disabled={opening !== null}
                onClick={() => void pick(starter.name)}
                className="group flex w-full flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-surface text-left transition-colors hover:border-accent disabled:cursor-default disabled:hover:border-panel-edge"
              >
                <img
                  src={dark ? `${picture}?theme=dark` : picture}
                  alt=""
                  className={`aspect-[4/3] w-full object-contain transition-opacity ${opening && opening !== starter.name ? "opacity-50" : ""}`}
                />
                <span className="px-3 pt-1 pb-2.5 text-[13px] leading-[18px] font-semibold text-ink">
                  {opening === starter.name ? "Opening…" : starter.title}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {error ? <p className="mono-caption max-w-sm text-center text-fail">{error}</p> : null}
    </section>
  )
}
