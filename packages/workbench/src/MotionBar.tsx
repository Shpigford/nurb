import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react"
import { Icon, SegmentedControl, heardMm, inches, motionUnit, pulledColors, timed, typedNumber, useSizeSaid, useUnit, type MotionTrack, type PlayedRun, type Playback } from "@nurb/ui"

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
    if (track.run) return playOnce(timer, latest, track, last)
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

/** A recorded run, as fast as it went, from where it is or from the start when it is over. It stays where it ends. */
function playOnce(timer: RefObject<ReturnType<typeof setInterval> | undefined>, latest: RefObject<Playback | undefined>, track: MotionTrack, last: number) {
  const from = latest.current!.frame >= last ? 0 : latest.current!.frame
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return latest.current!.seek(track, last)
  const began = performance.now() - track.positions[from] * 1000
  let shown = latest.current!.frame
  timer.current = setInterval(() => {
    const now = latest.current
    if (!now || now.track !== track || now.frame !== shown) return clearInterval(timer.current)
    const passed = (performance.now() - began) / 1000
    shown = Math.min(last, Math.round((passed / track.positions[last]) * last))
    now.seek(track, shown)
    if (shown >= last) clearInterval(timer.current)
  }, 16)
}

const label = (t: MotionTrack) => t.name.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())
const button = "text-label shrink-0 rounded-[4px] px-2 py-1 focus-visible:outline-2 focus-visible:outline-accent pointer-coarse:min-h-11"

/** The controls of whatever Move shows. */
export function MotionControls({ playback, onPlay }: { playback: Playback; onPlay?: () => void }) {
  return playback.track.run ? <RunControls playback={playback} onPlay={onPlay} /> : <MovingControls playback={playback} />
}

/** A run of the job the design has to do: which of them, where it is in time, and what had to happen. */
function RunControls({ playback, onPlay }: { playback: Playback; onPlay?: () => void }) {
  const { tracks, track, frame, seek } = playback
  const { run, positions } = track
  const mine = tracks.filter((one) => one.run?.job === run!.job)
  // One of each job, and the pieces that a hand can move.
  const shown = tracks.filter((one) => !one.run || tracks.find((other) => other.run?.job === one.run!.job) === one)
  const last = positions.length - 1
  const seconds = positions[frame].toFixed(1)
  const real = timed(track)
  return (
    <>
      {shown.length > 1 ? (
        <select aria-label="What to show" className="text-label max-w-28 truncate bg-ground font-semibold text-ink pointer-coarse:min-h-11" value={tracks.indexOf(mine[0])}
          onChange={(e) => seekShown(playback, tracks[Number(e.target.value)])}>
          {shown.map((one) => <option key={tracks.indexOf(one)} value={tracks.indexOf(one)}>{label(one)}</option>)}
        </select>
      ) : null}
      <button type="button" aria-label="Play it again" title="Play it again" onClick={onPlay} className={button + " text-ink hover:bg-raised"}><Icon name="play" /></button>
      <input type="range" min={0} max={last} value={frame} aria-label="Time in this run" aria-valuetext={real ? `${seconds} seconds` : `${Math.round((100 * frame) / (last || 1))} %`} onChange={(e) => seek(track, e.target.valueAsNumber)}
        className="param-slider w-64 min-w-8 shrink pointer-coarse:min-h-11" style={{ "--pct": frame / (last || 1) } as CSSProperties} />
      {real ? <span className="mono-value w-10 shrink-0 text-right text-ink @max-[700px]:hidden">{seconds} s</span> : null}
    </>
  )
}

/** Starts where a run is best looked at: its beginning, or for what has no time of its own its end. */
const seekShown = ({ seek }: Playback, track: MotionTrack) => seek(track, track.positions.indexOf(track.at))

const ORDER = ["worked", "failed", "first", "chosen"]
const howMany = ({ which, count }: PlayedRun) => (count ? `${count} ${which}` : which.replace(/^./, (c) => c.toUpperCase()))

/** What has to happen in the run on screen, and whether it did. Somebody who knows what they asked for sees a wrong goal here. */
export function RunGoal({ playback }: { playback?: Playback }) {
  const run = playback?.track.run
  if (!run) return null
  const mine = playback.tracks.filter((one) => one.run?.job === run.job).sort((a, b) => ORDER.indexOf(a.run!.which) - ORDER.indexOf(b.run!.which))
  const mark = run.which === "worked" ? "check" : run.which === "failed" ? "xmark" : null
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <p role="status" className="text-label flex min-w-40 flex-1 items-start gap-[7px] font-normal text-ink">
        {mark ? <Icon name={mark} className={`mt-0.5 ${mark === "check" ? "text-pass" : "text-fail"}`} /> : null}
        {run.goal}
      </p>
      {mine.length > 1 ? (
        <span className="shrink-0">
          <SegmentedControl fit label="Which run" value={run.which} onValueChange={(which) => seekShown(playback, mine.find((one) => one.run!.which === which)!)}
            options={mine.map((one) => ({ value: one.run!.which, label: howMany(one.run!) }))} />
        </span>
      ) : run.count && run.count > 1 ? <span className="text-label shrink-0 font-normal text-muted">All {howMany(run)}</span> : null}
      {run.average ? <p className="text-label basis-full font-normal text-muted">{run.average} get there on average</p> : null}
      {run.bent ? (
        <p className="text-label flex basis-full items-center gap-2 font-normal text-muted">
          <span aria-hidden="true" className="h-1.5 w-10 shrink-0 rounded-[2px]" style={{ background: pulledColors }} />
          Red is pulled hardest.{run.bent.larger > 1 ? ` Bend drawn ${run.bent.larger} times larger.` : ""}
        </p>
      ) : null}
    </div>
  )
}

/** The motion's controls in the bar: what moves, how far, and whether it moves freely there. */
function MovingControls({ playback }: { playback: Playback }) {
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
