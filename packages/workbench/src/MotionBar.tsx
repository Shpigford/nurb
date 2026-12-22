import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { Icon, motionUnit, type MotionTrack, type Playback } from "@nurb/ui"
import { Slider } from "./StageTools"

// A position belongs only to this displayed run. Leaving the assembled
// view drops it, even if the next build fails and keeps the previous GLB.
export function usePlayback(run: string | null, tracks?: MotionTrack[]): Playback | undefined {
  const [position, set] = useState<{ run: string; index: number; frame: number; dragged: boolean }>()
  if (position && (!tracks || position.run !== run)) set(undefined)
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
const button = "rounded px-2 py-1 font-medium focus-visible:outline-2 focus-visible:outline-accent pointer-coarse:min-h-11"

interface Props {
  playback?: Playback
  apart?: number
  setApart?: (value: number) => void
}

export function MotionBar({ playback, apart, setApart }: Props) {
  return (
    <div role="group" aria-label="Preview motion" className="panel absolute right-2 bottom-18 left-[max(7rem,50%-12.5rem)] z-10 max-w-[25rem] rounded-[6px] px-3 py-2 text-[13px] text-ink">
      {playback ? <Position playback={playback} /> : (
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span>Reassemble to preview motion.</span>
          <button type="button" className={button + " bg-raised hover:bg-line"} onClick={() => setApart?.(0)}>Reassemble</button>
        </div>
      )}
      {setApart && (
        <label className="mt-2 flex items-center gap-3 border-t border-line pt-2 text-ink-soft">
          <span className="btn-label">Pull apart</span>
          <Slider label="Pull apart" value={apart ?? 0} onChange={setApart} />
        </label>
      )}
    </div>
  )
}

function Position({ playback }: { playback: Playback }) {
  const { tracks, track, frame, seek } = playback
  const { positions, states, at } = track
  const [draft, edit] = useState<string>()
  const slider = useRef<HTMLInputElement>(null)
  const last = positions.length - 1
  const built = positions.indexOf(at)
  const state = states[frame]
  const unit = motionUnit(track)
  const suffix = unit === "mm" ? " mm" : "°"
  const value = Number(positions[frame].toPrecision(10))
  const clear = state === "clear" || state === "joint"
  const jam = state === "overlap"
  const status = {
    overlap: `Jams at ${value}${suffix}`,
    contact: "Joint or stop contact",
    touch: "Parts touch here",
    near: "May rub here",
    joint: "Moves freely here",
    clear: "Clear here",
  }[state]
  function commit() {
    const target = Number(draft)
    if (draft?.trim() && Number.isFinite(target)) {
      const nearest = positions.reduce((best, v, i) => Math.abs(v - target) < Math.abs(positions[best] - target) ? i : best, 0)
      seek(track, nearest)
    }
    edit(undefined)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-2 text-ink-soft">
        <span className="btn-label">Preview motion</span>
        {!playback.dragged && <span className="text-xs">{unit === "°" ? "Drag sideways to turn" : "Drag along the slide"}</span>}
      </div>
      <div className="my-1 flex items-center gap-2">
        {tracks.length > 1 ? (
          <select aria-label="Moving piece" className="max-w-24 truncate bg-ground pointer-coarse:min-h-11" value={tracks.indexOf(track)}
            onChange={(e) => {
              const next = tracks[Number(e.target.value)]
              seek(next, next.positions.indexOf(next.at))
            }}>
            {tracks.map((t, i) => <option key={i} value={i}>{label(t)}</option>)}
          </select>
        ) : <span className="max-w-24 truncate font-medium" title={label(track)}>{label(track)}</span>}
        <div className="relative flex min-w-10 flex-1 items-center">
          <input ref={slider} type="range" min={0} max={last} value={frame} aria-label={label(track) + " preview"}
            aria-valuetext={value + suffix} onChange={(e) => seek(track, e.target.valueAsNumber)}
            className="param-slider w-full pointer-coarse:min-h-11" style={{ "--pct": frame / (last || 1) } as CSSProperties} />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-[6px] top-[calc(50%+5px)]">
            <span className="absolute h-1.5 w-0.5 -translate-x-1/2 rounded bg-ink-soft" style={{ left: built / (last || 1) * 100 + "%" }} />
          </span>
        </div>
        <label className="flex items-center gap-1 rounded bg-raised pr-1.5 tabular-nums focus-within:outline-2 focus-within:outline-accent">
          <input type="text" inputMode="decimal" aria-label={label(track) + " position in " + (unit === "°" ? "degrees" : "millimetres")} title="Snaps to the nearest checked position"
            className="w-16 bg-transparent py-1 text-right outline-none pointer-coarse:min-h-11 pointer-coarse:text-base"
            value={draft ?? value} onChange={(e) => edit(e.target.value)} onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur()
              if (e.key === "Escape") edit(undefined)
            }} />{unit}
        </label>
        <button type="button" className={button + " shrink-0 hover:bg-raised disabled:text-muted"} disabled={frame === built}
          onClick={() => { seek(track, built); slider.current?.focus() }}>Back to {at}{suffix}</button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <div role="status" className="flex items-center gap-1 font-medium">
          <span className={jam ? "text-fail" : clear ? "text-pass" : "text-warn"}>
            <Icon name={jam ? "xmark" : clear ? "check" : "warning"} />
          </span>
          {status}
        </div>
        {states.map((s, i) => s === "overlap" && i !== frame && (
          <button key={i} type="button" className={button + " border border-line bg-raised hover:bg-line"}
            onClick={() => { seek(track, i); slider.current?.focus() }}>
            First overlap · {Number(positions[i].toPrecision(10))}{suffix}
          </button>
        ))}
      </div>
      {clear && <p className="text-xs text-ink-soft">Checked at {positions.length} positions. A jam can fall between them.</p>}
    </>
  )
}
