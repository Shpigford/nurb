import { useState, type Ref } from "react"
import { Button, Menu, useIsDark } from "@nurb/ui"
import type { BoardState, BoardStory, Circuit } from "./api"
import { clock, happened, liveWords, measured, plural, triedWords, waters, when, type Desk } from "./board"
import { whatFailed } from "./CodeStep"
import { goesOnline, wifiWords } from "./wifi"
import MessagesRow from "./MessagesRow"
import WifiRow from "./WifiRow"

const WIDE = 286
const HIGH = 64
/** Less than this is no curve yet. */
const ENOUGH = 10 * 60

const finite = (text: string | undefined) => (text === undefined || !Number.isFinite(Number(text)) ? null : Number(text))

/** Whether the board is up with a program of this project, so its card has something to say. */
export const isAlive = (board: BoardState | undefined) => !!board && (["starting", "running", "stopped", "newer_here", "changed_there"].includes(board.state) || (board.state === "working" && !!board.story))

/** What the sensor read since nurb hears the board, with a drop for each drink. Wet is up, where the program says which way that is. */
function Curve({ story, name, values }: { story: BoardStory; name: string; values: Record<string, string> }) {
  const color = useIsDark() ? "#58b4f0" : "#2a7fc0"
  const from = story.since!
  const to = Math.max(story.points.at(-1)![0], from + 1)
  const [air, wet, line] = [finite(values.air), finite(values.wet), finite(values.thirsty)]
  const known = air !== null && wet !== null && air !== wet
  const all = story.points.flatMap(([, v]) => (v === null ? [] : [v]))
  const [low, high] = known ? [air, wet] : [Math.min(...all), Math.max(...all)]
  const x = (at: number) => Math.min(Math.max((at - from) / (to - from), 0), 1) * WIDE
  // Room for the drops below, and for the line's own width above.
  const y = (v: number) => HIGH - 4 - (high === low ? 0.5 : Math.min(Math.max((v - low) / (high - low), 0), 1)) * (HIGH - 8)
  const runs: [number, number][][] = [[]]
  for (const [at, v] of story.points) v === null ? runs.push([]) : runs.at(-1)!.push([x(at), y(v)])
  const drawn = runs.filter((run) => run.length > 1)
  const path = (run: [number, number][]) => `M${run.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L")}`
  // None while the sensor says nothing.
  const last = runs.at(-1)!.at(-1)
  return (
    <svg viewBox={`0 0 ${WIDE} ${HIGH + 6}`} className="w-full" role="img" aria-label={`${name} since ${clock(from)}`}>
      {drawn.map((run, n) => <path key={n} d={`${path(run)}L${run.at(-1)![0]} ${HIGH}L${run[0][0]} ${HIGH}Z`} fill={color} opacity=".1" />)}
      {known && line !== null ? <path d={`M0 ${y(line)}H${WIDE}`} stroke="var(--color-panel-edge)" strokeDasharray="3 3" /> : null}
      {drawn.map((run, n) => <path key={n} d={path(run)} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />)}
      {story.drinks.filter((at) => at >= from).map((at) => (
        <path key={at} data-testid="drink" transform={`translate(${Math.min(Math.max(x(at), 4), WIDE - 4).toFixed(1)} ${HIGH - 1}) scale(.8)`} d="M0 -12C3.6 -7.4 5 -5.2 5 -3A5 5 0 0 1 -5 -3C-5 -5.2 -3.6 -7.4 0 -12Z" fill={color} />
      ))}
      {last ? <circle cx={Math.min(last[0], WIDE - 3.5)} cy={last[1]} r="3.5" fill={color} /> : null}
    </svg>
  )
}

/** What the board of this design is up to, beside the design while its cable is in this computer. */
export default function BoardCard({ ref, desk, circuit, onWire, onLook, onAsk }: {
  ref?: Ref<HTMLElement>
  desk: Desk
  circuit: Circuit
  /** Shows wires that may be loose, by their numbers. */
  onWire: (wires: number[]) => void
  /** Opens the step that shows somebody else's code and asks. */
  onLook: () => void
  onAsk?: (text: string) => void
}) {
  const { board } = desk
  const words = liveWords(board, circuit, desk.again)
  // What goes online needs the phone's yes and the app's own window first, and says here how far that is.
  // On the way back to a version that worked, too.
  const stop = goesOnline(board) && !desk.putting && (desk.wifi.at || (words.offer === "put" && !board.ask)) ? wifiWords(board, desk.wifi) : null
  const { big, small, wire } = stop ? { ...words, big: [stop.big], small: stop.small } : words
  // A yes is given only where the code can be read.
  const offer = words.offer === "put" && board.ask ? "look" : words.offer
  // What a test in the chat came to is asked about once.
  const [settled, settle] = useState<number | null>(null)
  const tried = board.tried?.at === settled ? null : triedWords(board, circuit)
  const story = board.story
  const plant = waters(circuit)
  const values = board.values ?? {}
  const long = !!story?.since && story.points.at(-1)![0] - story.since >= ENOUGH
  const asked = desk.putting || board.state === "working"
  // What is wrong stands alone, so that the one thing to do about it is all there is to read.
  const quiet = !!stop || offer === "wire" || offer === "fix" || offer === "back"
  const back = offer === "back" || asked || stop ? undefined : board.back
  const fix = onAsk ? <Button size="md" icon="chat" className="w-full" title="Writes the request in the chat for you to send" onClick={() => onAsk(whatFailed(board))}>Ask for a fix</Button> : null
  const section = "border-t border-line px-4"
  if (tried)
    return (
      <aside ref={ref} aria-label="On the board" className="panel absolute right-0 bottom-0 z-10 flex w-[320px] flex-col gap-3.5 p-4">
        <div role="status" className="flex flex-col gap-1">
          <p className="text-[17px] leading-6 font-semibold text-pretty text-ink">{tried.big}</p>
          <p className="text-[13px] leading-[18px] text-pretty text-muted">{tried.small}</p>
        </div>
        <div className="flex gap-2">
          {tried.asks ? <Button size="md" className="flex-1" onClick={() => onWire(tried.wires)}>No, nothing</Button> : null}
          {tried.asks ? <Button variant="ink" size="md" className="flex-1" onClick={() => settle(board.tried!.at)}>Yes, it hums</Button>
            : <Button variant="accent" size="md" className="flex-1" onClick={() => onWire(tried.wires)}>{tried.wires.length > 1 ? "Show me the wires" : "Show me the wire"}</Button>}
        </div>
      </aside>
    )
  // New code drives slowly once, and somebody has to carry it to the floor for that.
  if (board.first?.again && !quiet && !offer && !asked)
    return (
      <aside ref={ref} aria-label="On the board" className="panel absolute right-0 bottom-0 z-10 flex w-[320px] flex-col gap-3.5 p-4">
        <div role="status" className="flex flex-col gap-1">
          <p className="text-[17px] leading-6 font-semibold text-pretty text-ink">Try it on the floor again.</p>
          <p className="text-[13px] leading-[18px] text-pretty text-muted">Its code has changed, so the first drive is a slow one and ends by itself after 20 seconds.</p>
        </div>
        <Button variant="ink" size="md" className="w-full" onClick={onLook}>Show me how</Button>
      </aside>
    )
  return (
    <aside ref={ref} aria-label="On the board" className="panel absolute right-0 bottom-0 z-10 flex max-h-full w-[320px] flex-col overflow-y-auto">
      <div className="flex items-start gap-2 px-4 pt-4 pb-3.5">
        <div role="status" className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-[17px] leading-6 font-semibold text-pretty text-ink">{big.map((line) => <span key={line} className="block">{line}</span>)}</p>
          {small ? <p className="text-[13px] leading-[18px] text-pretty text-muted">{small}</p> : null}
          {desk.stayed ? <p className="text-[13px] leading-[18px] text-pretty text-fail">{desk.stayed}</p> : null}
        </div>
        {back ? (
          <Menu
            label="More for the code on the board"
            className="-mr-1.5"
            triggerClassName="size-6 rounded-[4px]"
            menuClassName="max-w-[270px]"
            items={[{ label: back.newer ? "Go to the newer version" : "Go back to the version before", trailing: <span className="text-caption text-muted">{when(back.at)}</span>, disabled: !back.fits, onSelect: desk.goBack }]}
            footer={!back.fits ? "The wiring in the design has changed since, so that code doesn’t fit any more." : back.failed ? "That one stopped with an error." : undefined}
          />
        ) : null}
      </div>
      {!quiet && story?.name ? (
        <div className={`${section} flex flex-col gap-2 pt-3 pb-3.5`}>
          <div className="flex items-baseline justify-between">
            <h2 className="text-label text-ink">{measured(story.name, "", circuit).name}</h2>
            {plant ? values.drinks !== undefined && long ? <span className="text-caption text-muted">{plural(story.drinks.length, "drink")}</span> : null
              : finite(values[story.name]) !== null ? <span className="text-label text-ink">{measured(story.name, values[story.name], circuit).value}</span> : null}
          </div>
          {long ? (
            <>
              <Curve story={story} name={measured(story.name, "", circuit).name} values={values} />
              <div className="text-caption flex justify-between text-muted">
                <span>{clock(story.since!)}</span>
                {plant && finite(values.thirsty) !== null ? <span>below the line it’s thirsty</span> : null}
                <span>now</span>
              </div>
            </>
          ) : <p className="text-[13px] leading-[18px] text-muted">Just woke up.</p>}
        </div>
      ) : null}
      {offer ? (
        <div className={quiet ? "px-4 pb-4" : `${section} py-3 pb-4`}>
          {stop && stop.offer.do !== "put" ? (
            <div className="flex flex-col gap-2">
              <Button variant="accent" size="md" className="w-full" disabled={stop.offer.do === "wait"} onClick={desk.wifi.door?.connectPhone}>{stop.offer.label}</Button>
              {stop.goOn ? <Button size="md" className="w-full" onClick={desk.wifi.goOn}>Go on without my phone</Button> : null}
            </div>
          )
            : offer === "wire" ? <Button variant="accent" size="md" className="w-full" onClick={() => onWire([wire!])}>Show me the wire</Button>
            : offer === "look" ? <Button variant="accent" size="md" className="w-full" onClick={onLook}>Look at the new code</Button>
            : offer === "fix" ? fix
            : offer === "back" ? (
              <div className="flex flex-col gap-2">
                <Button variant="accent" size="md" className="w-full" disabled={asked} onClick={desk.goBack}>{asked ? "Going back…" : "Go back to the one that worked"}</Button>
                {fix}
              </div>
            )
            : <Button variant="accent" size="md" className="w-full" disabled={asked} onClick={desk.put}>{asked ? "Putting it on…" : board.state === "stopped" ? "Start it again" : "Put it on the board"}</Button>}
        </div>
      ) : story?.happened.length ? (
        <ul className={`${section} flex flex-col gap-1.5 pt-2.5 pb-3`} aria-label="What happened">
          {[...story.happened].reverse().map((it) => (
            <li key={`${it.at}${it.is}`} className="flex gap-3.5 text-[13px] leading-[18px] text-ink">
              <span className="mono-value w-[38px] leading-[18px] font-normal text-muted">{clock(it.at)}</span>
              {happened(it, plant)}
            </li>
          ))}
        </ul>
      ) : null}
      <MessagesRow circuit={circuit} className="border-t border-line px-4 pt-3 pb-3.5" />
      <WifiRow desk={desk} circuit={circuit} />
    </aside>
  )
}
