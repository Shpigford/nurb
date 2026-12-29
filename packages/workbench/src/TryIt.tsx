import { useEffect, useState, type ReactNode } from "react"
import { Button } from "@nurb/ui"
import type { BoardState, Circuit } from "./api"
import { curly, liveWords, plain, signalWire, type Desk } from "./board"

/** What the board said since the step was opened, one line for each state, the last ones only. */
export interface Heard {
  state: string
  line: string
}
const KEPT = 3
const TALKS = ["running", "newer_here", "changed_there"]

export function hear(heard: Heard[], board: BoardState | undefined, circuit: Circuit): Heard[] {
  if (!board || !TALKS.includes(board.state) || !board.values?.state) return heard
  const now = { state: plain(board.values.state), line: liveWords({ ...board, state: "running" }, circuit).big[0] }
  const last = heard.at(-1)
  if (last?.state !== now.state) return [...heard, now].slice(-KEPT)
  // The same state with another number in it.
  return last.line === now.line ? heard : [...heard.slice(0, -1), now]
}

/** What goes to the chat when it doesn't do what it should. */
export function whatHappened(tries: string[], board: BoardState | undefined): string {
  const state = board && TALKS.includes(board.state) ? board.values?.state : undefined
  const tried = tries.length ? `I tried it: “${tries[0]}” It should be: “${tries[1]}” That didn’t happen.` : "I built it, and it doesn’t do what it should."
  return `${tried} ${state ? `The ${board!.board ?? "board"} says “${plain(state)}”.` : "The board isn’t on this computer right now."} Help me find out why.`
}

/**
 * The last step: somebody does what the project was made for and sees it work. The words are the project's own, and a
 * stranger's are in quotes, as on the live card. The board can be anywhere: this holds nobody up.
 */
export default function TryIt({ desk, circuit, tries, picture, onFault, onAsk }: {
  desk: Desk | null
  circuit: Circuit
  tries: string[]
  picture: ReactNode
  /** Looks for the fault in these wires. */
  onFault?: (wires: number[]) => void
  onAsk?: (text: string) => void
}) {
  const board = desk?.board
  const [heard, setHeard] = useState<Heard[]>([])
  useEffect(() => setHeard((was) => hear(was, board, circuit)), [board, circuit])
  const talks = !!board && TALKS.includes(board.state)
  // It has to come while somebody tries it: what it said before may be from yesterday.
  const works = tries[2] !== undefined && heard.slice(1).some(({ state }) => state === tries[2])
  const name = board?.board ?? "board"
  const loose = talks && /wire|plug/.test(heard.at(-1)?.state ?? "") ? signalWire(circuit)?.n : undefined
  const [big, small] = !tries.length ? ["Do what it’s made for, and see whether it does it."] : tries.map((said) => (circuit.programs[0]?.own ? curly(said) : `“${curly(said)}”`))
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="relative min-h-[160px] flex-1">{picture}</div>
      <div className="flex shrink-0 flex-col items-center gap-1 text-center">
        <p className="max-w-[560px] text-[20px] leading-7 font-semibold text-balance text-ink">{big}</p>
        {small ? <p className="max-w-[520px] text-[14px] leading-5 text-pretty text-ink-soft">{small}</p> : null}
      </div>
      <div role="status" className="flex min-h-[76px] shrink-0 flex-col items-center gap-1 text-center">
        {talks && heard.length ? (
          <>
            <ol aria-label={`What the ${name} says`} className="flex flex-col items-center gap-0.5">
              {heard.map(({ state, line }, n) => <li key={`${n}${state}`} className={n === heard.length - 1 ? "text-[14px] leading-5 font-semibold text-ink" : "text-[13px] leading-[18px] text-muted"}>{line}</li>)}
            </ol>
            {board?.clock ? <p className="text-[13px] leading-[18px] text-ink-soft">{(board.clock_off ?? 0) <= 2 ? `Its clock says ${board.clock}. That’s right.` : `Its clock says ${board.clock}, and that’s wrong. Put the code on again, and it’s right.`}</p> : null}
            {works ? <p className="text-[13px] leading-[18px] text-ink-soft">Do you see that too? Then it works.</p> : null}
          </>
        ) : (
          <p className="max-w-[520px] text-[13px] leading-[18px] text-pretty text-muted">
            {talks || board?.state === "starting" ? `The ${name} is waking up. That can take ten seconds.` : !board || board.state === "no_board" || board.state === "which" ? `It works without a computer. With the ${name} plugged into this one, you also see here what it feels.` : `This project’s code isn’t running on the ${name} right now.`}
          </p>
        )}
      </div>
      <div className="flex h-9 shrink-0 justify-center">
        {loose !== undefined && onFault ? <Button size="md" onClick={() => onFault([loose])}>Show me the wire</Button>
          : works || !onAsk ? null
          : tries.length ? <Button size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk(whatHappened(tries, board))}>It doesn’t work</Button>
          : <Button size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk("I built it. How do I try whether it works? Write it into the design too.")}>Ask how to try it</Button>}
      </div>
    </div>
  )
}
