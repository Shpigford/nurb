import { useEffect, useState, type Ref } from "react"
import { Button } from "@nurb/ui"
import type { Circuit } from "./api"
import ApproveBuild from "./ApproveBuild"
import { codeScreen, faceOf, type Desk } from "./board"
import DeskPicture from "./DeskPicture"

/** A copy that is over at once needs no bar. */
const SHOW_BAR = 2000
/** How long somebody looks for the cable before nurb says what to try. */
const PATIENT = 15_000

function Bar({ value }: { value: number }) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), SHOW_BAR)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div role="progressbar" aria-label="How much the board has" aria-valuenow={Math.round(value * 100)} className={late ? "mt-5 h-1 w-[360px] max-w-full overflow-hidden rounded-[2px] bg-line" : "mt-5 h-1"}>
      {late ? <div className="h-full bg-accent transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${value * 100}%` }} /> : null}
    </div>
  )
}

/** What somebody else's code can do on the board, before it goes there. */
function Question({ desk, name, tried }: { desk: Desk; name: string; /** A yes also lets nurb run it here. */ tried: boolean }) {
  const [reading, setReading] = useState(false)
  const { asks } = desk
  if (!asks) return null
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-3 text-left">
      <div>
        <h3 className="text-label text-ink">What it can do on the {name}</h3>
        <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-4 text-[13px] leading-[18px] text-ink-soft">
          {asks.can.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <p className="mt-2 text-[13px] leading-[18px] text-muted">nurb read the code to tell you this. It can miss what somebody hides on purpose.</p>
        {tried ? <p className="mt-2 text-[13px] leading-[18px] text-ink-soft">After your yes, nurb also tries this code on this computer, on a pretend board.{asks.walled ? " There it can’t open your files or go online." : ""}</p> : null}
      </div>
      <Button className="self-start" aria-expanded={reading} onClick={() => setReading(!reading)}>{reading ? "Hide the code" : "Read the code"}</Button>
      {reading ? (
        <div tabIndex={0} aria-label="The code" className="max-h-64 overflow-auto rounded-content border border-line bg-raised p-3 focus-visible:outline-2 focus-visible:outline-accent">
          {asks.code.map(({ name, text }) => (
            <section key={name} className="not-first:mt-4">
              <h4 className="text-label mb-1 text-ink">{name}</h4>
              <pre className="font-mono text-[12px] leading-4 text-ink-soft">{text}</pre>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  )
}

/** The step that puts the code on the board, under its title. */
export default function CodeStep({ desk, circuit, projectId, onShowFolder }: { desk: Desk | null; circuit: Circuit; projectId: string; onShowFolder?: (path: string) => void }) {
  // nurb looks for the board from the first wire on. Nobody was asked to plug it in before this step.
  const [late, setLate] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), PATIENT)
    return () => clearTimeout(timer)
  }, [])
  const seen = desk?.board ?? null
  const board = seen && !late ? { ...seen, waited: false } : seen
  const name = board?.board ?? "board"
  const { big, small, cable, progress, question, goOn, again } = codeScreen(board, desk?.putting, circuit, desk?.wifi)
  const week = circuit.programs[0]?.week
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center">
      {/* It says what the code did, and holds nobody up. */}
      {/* One that waits for a yes is said by the question, and once the yes is there it is no longer true. */}
      {week && !question && week.state !== "waiting" ? <p className="-mt-2.5 self-start text-[13px] leading-[18px] text-pretty text-muted">{week.state === "running" ? "nurb is still trying the code on a pretend board." : week.short}</p> : null}
      {question ? null : <DeskPicture picture={desk?.picture ?? null} name={name} cable={cable} face={board?.state === "running" ? faceOf(circuit, board.values?.state) : null} className="min-h-[120px] w-full max-w-[620px] flex-1" />}
      <div className={question ? "my-auto flex w-full flex-col items-center gap-6 py-4" : "flex min-h-[152px] w-full shrink-0 flex-col items-center pt-4 [@media(max-height:760px)]:min-h-[104px]"}>
        <div role="status" className={question && question !== "project" ? "flex w-full max-w-[520px] flex-col gap-1" : "flex flex-col items-center gap-1 text-center"}>
          <p className="text-[20px] leading-7 font-semibold text-balance text-ink">{big}</p>
          <p className="max-w-[520px] text-[13px] leading-[18px] text-pretty whitespace-pre-line text-ink-soft">{small}</p>
        </div>
        {progress !== undefined ? <Bar value={progress} /> : null}
        {goOn ? <Button className="mt-3" onClick={desk!.wifi.goOn}>Go on without my phone</Button> : null}
        {again && desk?.wifi.door ? <Button className="mt-3" disabled={desk.wifi.at !== null} onClick={() => desk.wifi.show("wifi")}>Connect it again</Button> : null}
        {desk?.copy && board?.state === "running" ? (
          <div className="mt-2 flex flex-col items-center gap-2">
            <p className="text-center text-[13px] leading-[18px] text-muted">nurb kept what was on it before.</p>
            {onShowFolder ? <Button onClick={() => onShowFolder(desk.copy!)}>Show the code from before</Button> : null}
          </div>
        ) : null}
        {question === "project" ? <ApproveBuild bare projectId={projectId} what="this project" onApproved={desk?.refresh} /> : question && desk ? <Question desk={desk} name={name} tried={week?.state === "waiting" && week.why === "yes"} /> : null}
      </div>
    </div>
  )
}

/** The button at the right of that step's foot. */
export function CodeButton({ ref, desk, circuit, onNext, onFix }: { ref?: Ref<HTMLButtonElement>; desk: Desk | null; circuit?: Circuit; onNext: () => void; onFix?: (why: string) => void }) {
  const { offer } = codeScreen(desk?.board ?? null, desk?.putting, circuit, desk?.wifi)
  const unread = !!desk?.board.ask && desk.board.ask !== "project" && desk.asks?.hash !== desk.board.hash
  if (offer.do === "put") return <Button ref={ref} variant="accent" size="md" disabled={unread} onClick={desk?.put}>{offer.label}</Button>
  if (offer.do === "phone") return <Button ref={ref} variant="accent" size="md" onClick={desk!.wifi.door!.connectPhone}>{offer.label}</Button>
  if (offer.do === "fix" && onFix) return <Button ref={ref} size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onFix(whatFailed(desk!.board))}>Ask for a fix</Button>
  if (offer.do === "wait" && offer.label) return <Button ref={ref} variant="accent" size="md" disabled>{offer.label}</Button>
  return <Button ref={ref} variant="ink" size="md" className="min-w-20" disabled={offer.do !== "next"} onClick={onNext}>Next</Button>
}

/** What the chat is asked to fix. */
export const whatFailed = (board: Desk["board"]) => `Fix the code on the board: ${board.blocked ?? board.last?.says ?? board.says}`
