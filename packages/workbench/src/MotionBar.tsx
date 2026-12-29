import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { Icon, heardMm, inches, motionUnit, typedNumber, useSizeSaid, useUnit, type MotionTrack, type Playback } from "@nurb/ui"

// A position belongs only to this displayed run. Leaving the assembled
// view drops it, even if the next build fails and keeps the previous GLB.
// `on` is false while nothing is being moved, which puts the pieces back where they were built.
export function usePlayback(run: string | null, tracks?: MotionTrack[], on = true): Playback | undefined {
  const [position, set] = useState<{ run: string; index: number; frame: number; dragged: boolean }>()
  if (position && (!on || !tracks || position.run !== run)) set(undefined)
  if (!run || !tracks?.length) return
  const current = position?.run === run ? position : undefined
  const track = tracks[current?.index ?? 0]
  return {
    tracks, track,
    frame: current?.frame ?? track.positions.indexOf(track.at),
    dragged: current?.dragged,
    seek: (next, frame, dragged = false) => {
      const index = tracks.indexOf(next)
      set({ run, index, frame, dragged: dragged || (current?.index === index && current.dragged) })
    },
  }
}

const SWEEP_MS = 1400

/** Plays the motion once, out to the far end and back to where it was built. Taking hold of
 * it stops the play. With reduced motion it goes to the far end and stays there. */
export function useSweep(playback?: Playback): () => void {
  const latest = useRef(playback)
  latest.current = playback
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  const track = playback?.track
  useEffect(() => () => clearInterval(timer.current), [track])
  return useCallback(() => {
    clearInterval(timer.current)
    const start = latest.current
    if (!start) return
    const { track, seek } = start
    const last = track.positions.length - 1
    const built = Math.max(0, track.positions.indexOf(track.at))
    const far = last - built >= built ? last : 0
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return seek(track, far)
    const way = Math.sign(far - built) || 1
    const there = Array.from({ length: Math.abs(far - built) + 1 }, (_, i) => built + i * way)
    const path = [...there, ...there.slice(0, -1).reverse()]
    let at = 0
    let shown = start.frame
    timer.current = setInterval(() => {
      const now = latest.current
      // Somebody moved it, or another motion was picked.
      if (!now || now.track !== track || (at > 0 && now.frame !== shown)) return clearInterval(timer.current)
      shown = path[at]
      now.seek(track, shown)
      if (++at >= path.length) clearInterval(timer.current)
    }, Math.max(16, SWEEP_MS / path.length))
  }, [])
}

const label = (t: MotionTrack) => t.name.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())
const button = "text-label shrink-0 rounded-[4px] px-2 py-1 focus-visible:outline-2 focus-visible:outline-accent pointer-coarse:min-h-11"

/** The motion's controls in the bar: what moves, how far, and whether it moves freely there. */
export function MotionControls({ playback }: { playback: Playback }) {
  const { tracks, track, frame, seek } = playback
  const { positions, states, at } = track
  const [draft, edit] = useState<string>()
  const slider = useRef<HTMLInputElement>(null)
  const last = positions.length - 1
  const built = positions.indexOf(at)
  const state = states[frame]
  const unit = motionUnit(track)
  const inch = useUnit() && unit === "mm"
  const suffix = inch ? " in" : unit === "mm" ? " mm" : "°"
  const said = useSizeSaid()
  const value = inch ? inches(positions[frame]) : Number(positions[frame].toPrecision(10))
  const clear = state === "clear" || state === "joint"
  const resting = state === "contact"
  const jam = state === "overlap"
  const mark = (track.marks ?? []).find((m) => (jam ? m.kind === "jam" : state === "catch" && m.kind === "catch"))
  const status = {
    overlap: `Jams at ${value}${suffix}`,
    // The overlap is measured. That the plastic gives way is only known where a snap was asked for.
    catch: mark?.snap ? "Snap bends to pass" : mark?.depth ? `Pushes past ${said(mark.depth)}` : "Pushes past",
    contact: "Pieces rest here",
    touch: "Parts touch here",
    near: "May rub here",
    joint: "Moves freely",
    clear: "Clear here",
  }[state]
  function commit() {
    const target = inch && draft?.trim() ? heardMm(draft, "in") : typedNumber(draft ?? "")
    if (Number.isFinite(target)) {
      const nearest = positions.reduce((best, v, i) => Math.abs(v - target) < Math.abs(positions[best] - target) ? i : best, 0)
      seek(track, nearest)
    }
    edit(undefined)
  }

  return (
    <>
      {tracks.length > 1 ? (
        <select aria-label="Moving piece" className="text-label max-w-28 truncate bg-ground font-semibold text-ink pointer-coarse:min-h-11" value={tracks.indexOf(track)}
          onChange={(e) => {
            const next = tracks[Number(e.target.value)]
            seek(next, next.positions.indexOf(next.at))
          }}>
          {tracks.map((t, i) => <option key={i} value={i}>{label(t)}</option>)}
        </select>
      ) : <span className="text-label max-w-28 shrink-0 truncate font-semibold text-ink" title={label(track)}>{label(track)}</span>}
      <div className="relative flex w-32 min-w-14 shrink items-center">
        <input ref={slider} type="range" min={0} max={last} value={frame} aria-label={label(track) + " preview"}
          aria-valuetext={value + suffix} onChange={(e) => seek(track, e.target.valueAsNumber)}
          className="param-slider w-full pointer-coarse:min-h-11" style={{ "--pct": frame / (last || 1) } as CSSProperties} />
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-[6px] top-[calc(50%+5px)]">
          <span className="absolute h-1.5 w-0.5 -translate-x-1/2 rounded bg-ink-soft" style={{ left: built / (last || 1) * 100 + "%" }} />
          {states.map((s, i) => (s === "catch" && states[i - 1] !== "catch") || s === "overlap" ? (
            <span key={i} data-testid="meets" className={`absolute h-1.5 w-1 -translate-x-1/2 rounded ${s === "catch" ? "bg-warn" : "bg-fail"}`} style={{ left: i / (last || 1) * 100 + "%" }} />
          ) : null)}
        </span>
      </div>
      <label className="mono-value flex shrink-0 items-center gap-0.5 rounded-[4px] text-ink focus-within:bg-raised">
        <input type="text" inputMode="decimal" aria-label={label(track) + " position in " + (unit === "°" ? "degrees" : inch ? "inches" : "millimeters")} title="Type a position. It goes to the nearest one that was checked."
          className="w-12 bg-transparent py-1 text-right outline-none pointer-coarse:min-h-11 pointer-coarse:text-base"
          value={draft ?? value} onChange={(e) => edit(e.target.value)} onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur()
            if (e.key === "Escape") edit(undefined)
          }} />{inch ? "in" : unit}
      </label>
      <span
        role="status"
        title={clear ? `Checked at ${positions.length} positions. A jam can fall between them.${track.loose ? " Loose pieces inside were left out." : ""}`
          : state === "catch" ? `The pieces overlap by up to ${mark?.depth ? said(mark.depth) : "a little"} here and are clear again after. A snap latch does this on purpose. Anything else will catch. How hard it has to be pushed is not worked out.`
          : undefined}
        className="text-label flex w-40 min-w-0 items-center gap-[7px] font-normal text-ink-soft"
      >
        <Icon name={jam ? "xmark" : clear || resting ? "check" : "warning"} className={jam ? "text-fail" : clear || resting ? "text-pass" : "text-warn"} />
        <span className="truncate">{status}</span>
      </span>
      {states.map((s, i) => s === "overlap" && i !== frame && (
        <button key={i} type="button" className={button + " border border-line text-ink hover:bg-raised"}
          onClick={() => { seek(track, i); slider.current?.focus() }}>
          Jam at {Number(positions[i].toPrecision(10))}{suffix}
        </button>
      ))}
    </>
  )
}
