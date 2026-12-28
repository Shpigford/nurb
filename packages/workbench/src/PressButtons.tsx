import { useEffect, useRef, useState, type ReactNode, type Ref } from "react"
import { Button, useIsDark } from "@nurb/ui"
import type { BoardState } from "./api"
import { curly, type Desk } from "./board"
import { Laptop } from "./DeskPicture"

/** What is printed beside the two buttons, or null while nobody knows. */
type Names = [boot: string, rst: string]
const USUAL: Names = ["BOOT", "RST"]
const BOOT = { x: 8.5, y: 45.5 }
const RST = { x: 19.5, y: 45.5 }

/** Whether nurb waits for somebody's hands on the board, or puts its first software on it. */
export const pressing = (board: BoardState) => !!board.buttons || (board.state === "press" && !board.ask && !board.blocked)

/** What this page knows about the two buttons, and nurb at work from the moment the step is on the screen. */
export function usePresses(desk: Desk | null, at: number) {
  const names = desk?.board.names
  // The left one was found out, or somebody read them. `after` is how often the board had started again until then.
  const [known, setKnown] = useState<{ left: "boot" | "rst"; after: number } | null>(null)
  const again = desk?.board.buttons?.again ?? 0
  const now = useRef(desk)
  now.current = desk
  // nurb waits for their hands only while they are at the step.
  useEffect(() => () => {
    if (now.current?.board.buttons) now.current.leave()
  }, [at])
  return { names, left: known?.left ?? "boot", known: !!names || !!known, after: known?.after ?? 0, know: (left: "boot" | "rst") => setKnown({ left, after: again }) }
}
type Presses = ReturnType<typeof usePresses>

export function pressWords(board: BoardState, presses: Pick<Presses, "known" | "after" | "left">, [boot, rst]: Names): { title: string; more: string; big: string; small: string } {
  const { step, again = 0, hint } = board.buttons ?? {}
  const hold = `Hold ${boot === "0" ? "0 (zero)" : boot}, press ${rst}, let go.`
  const once = "You do this once. After that, new code only needs the cable."
  if (step === "on") return { title: hold, more: once, big: "That’s it. You can let go now.", small: "nurb puts the first software on it. Leave the cable in, this can take a few minutes." }
  if (step === "start") return { title: `Press ${rst} once more.`, more: "The software is on your board. This starts it.", big: `Only ${rst} this time.`, small: "It’s the last press. From now on, new code only needs the cable." }
  if (board.last && !board.buttons) return { title: hold, more: once, big: "It didn’t work yet.", small: curly(board.last.says) }
  if (!presses.known) {
    const more = "Lay the board flat, with the cable towards you, and leave the cable in."
    return again
      ? { title: "Find the two small buttons.", more, big: "Your board just started again.", small: "Was that the left button? Then the left one is RST, and the right one is BOOT." }
      : { title: "Find the two small buttons.", more, big: "Can’t read them? Press the left one once.", small: "If your board starts again, the left one is RST, and nurb says so here. If nothing happens, the left one is BOOT." }
  }
  const said = { title: hold, more: once }
  if (hint === "chat") return { ...said, big: "Still nothing? Ask in the chat.", small: "Send a photo of the board from straight above. If you have another cable, try that one too: some only carry power." }
  if (hint === "one") return { ...said, big: "Try it with just one button.", small: `Pull the cable out. Hold ${boot} down, push the cable in, then let go of ${boot}.` }
  if (again > presses.after) return { ...said, big: `Almost. ${boot} has to be down first.`, small: `Your board started again as usual. Hold ${boot}, keep it down, and only then press ${rst}.` }
  if (hint === "normal") return { ...said, big: "Nothing yet. That’s normal.", small: "Push until you feel a small click. A fingernail works better than a fingertip. Then try all three again." }
  return { ...said, big: "When it works, this screen changes by itself.", small: `It often takes two or three tries. A fingernail helps: the buttons are tiny.${presses.left === "boot" ? " Yours may sit the other way round. What’s printed beside them counts." : ""}` }
}

/** The board from above in millimeters, with its plug towards the person. */
function Board({ dark, names }: { dark: boolean; names?: Names }) {
  return (
    <g>
      <rect width="28" height="52" rx="1.5" fill="#1d2126" stroke={dark ? "#56616f" : "none"} strokeWidth=".5" />
      <g fill="none" stroke="#c9a14a" strokeWidth=".6">
        {[2.6, 25.4].flatMap((x) => [2.6, 49.4].map((y) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.5" />))}
        {[1.9, 26.1].flatMap((x) => Array.from({ length: 15 }, (_, n) => <circle key={`${x} ${n}`} cx={x} cy={7.6 + n * 2.543} r=".8" />))}
      </g>
      <rect x="6" y="3" width="16" height="18" rx=".6" fill="#d5dade" stroke="#b7bfc7" strokeWidth=".4" />
      {[BOOT, RST].map(({ x, y }, n) => (
        <g key={x}>
          <rect x={x - 1.7} y={y - 1.7} width="3.4" height="3.4" rx=".4" fill="#b7bfc7" />
          <circle cx={x} cy={y} r="1" fill="#1d2126" />
          {names ? <text x={x} y="42.4" fontSize="2.5" fontWeight="600" textAnchor="middle" fill="#fff">{names[n]}</text> : null}
        </g>
      ))}
      <rect x="10.2" y="47" width="7.6" height="6.2" rx=".6" fill="#cdd3d9" />
    </g>
  )
}

/** A finger on a button, from the side that is free. `away` is how far it has let go. */
const Finger = ({ on, away = 0 }: { on: { x: number; y: number }; away?: number }) => (
  <g transform={`translate(${on.x} ${on.y}) rotate(${on.x < 14 ? 52 : -52}) translate(0 ${away})`}>
    <path d="M-3.3 30V.8C-3.3 -3.3 3.3 -3.3 3.3 .8V30Z" fill="#dfb394" stroke="#a8764f" strokeWidth=".35" />
    <path d="M-1.9 1.2C-1.9 -2.3 1.9 -2.3 1.9 1.2C1.9 2.5 -1.9 2.5 -1.9 1.2Z" fill="#f3d6c1" />
  </g>
)

/** A line in ink with a rim, so it is seen on the board and beside it. */
const Rimmed = ({ children, wide }: { children: (stroke: string, width: number) => ReactNode; wide: [number, number] }) => <>{children("var(--color-ground)", wide[0])}{children("var(--color-ink)", wide[1])}</>

const Arrow = ({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <Rimmed wide={[2.3, 1.1]}>{(stroke, width) => <path d="M0 5.5V0M-1.9 1.9L0 0L1.9 1.9" stroke={stroke} strokeWidth={width} />}</Rimmed>
  </g>
)

type Press = "down" | "up" | undefined

/** The end of the board with the plug. Which button is BOOT depends on the board. */
function Close({ boot, rst, left, names, ring, out, says }: { boot?: Press; rst?: Press; left: "boot" | "rst"; names: Names; ring?: boolean; out?: boolean; says: string }) {
  const dark = useIsDark()
  const [b, r] = left === "boot" ? [BOOT, RST] : [RST, BOOT]
  const lower = out ? 3.5 : 0
  return (
    <svg viewBox={`-5 ${out ? 36.1 : 31.6} 38 26.9`} className="block w-full rounded-[6px] bg-stage" role="img" aria-label={says}>
      <rect x="10.6" y={52.4 + lower} width="6.8" height="4" fill="#aeb6be" />
      <rect x="8.6" y={54.6 + lower} width="10.8" height="12" rx="1.6" fill={dark ? "#7c8798" : "#15181c"} />
      <Board dark={dark} names={left === "boot" ? names : [names[1], names[0]]} />
      {boot === "down" ? <Finger on={b} /> : boot === "up" ? <Finger on={b} away={8.5} /> : null}
      {rst === "down" ? <Finger on={r} /> : null}
      {ring ? <g fill="none"><Rimmed wide={[1.7, 0.75]}>{(stroke, width) => <circle cx={b.x} cy={b.y} r="3.1" stroke={stroke} strokeWidth={width} />}</Rimmed></g> : null}
      {boot === "up" ? <Arrow x={left === "boot" ? -3 : 31} y={46.2} turn={left === "boot" ? 232 : 128} /> : null}
      {out ? <Arrow x={23.8} y={54.6} /> : null}
    </svg>
  )
}

/** The whole board, with a line to each of the two buttons. */
function Whole({ says, className }: { says: [string, string]; className: string }) {
  const dark = useIsDark()
  const cable = dark ? "#7c8798" : "#15181c"
  return (
    <svg viewBox="-46 -1 120 70" className={className} role="img" aria-label={`The board with its two small buttons beside the plug: ${says[0]} and ${says[1]}`}>
      <rect x="10.6" y="52.4" width="6.8" height="4" fill="#aeb6be" />
      <rect x="8.6" y="54.6" width="10.8" height="8" rx="1.6" fill={cable} />
      <path d="M14 62V74" stroke={cable} strokeWidth="3.6" />
      <Board dark={dark} />
      {[BOOT, RST].map(({ x, y }, n) => {
        const side = n ? 1 : -1
        return (
          <g key={x} fill="none">
            <Rimmed wide={[1.8, 0.9]}>{(stroke, width) => <circle cx={x} cy={y} r="3" stroke={stroke} strokeWidth={width} />}</Rimmed>
            <Rimmed wide={[1.6, 0.6]}>{(stroke, width) => <path d={`M${x + side * 3} ${y}H${14 + side * 28.5}`} stroke={stroke} strokeWidth={width} />}</Rimmed>
            <text x={14 + side * 30} y={y + 1.6} fontSize="4.6" fontWeight="600" textAnchor={n ? "start" : "end"} fill="var(--color-ink)">{says[n]}</text>
          </g>
        )
      })}
    </svg>
  )
}

function OnDesk() {
  const dark = useIsDark()
  const cable = dark ? "#7c8798" : "#15181c"
  return (
    <svg viewBox="30 14 220 172" className="h-[344px] w-full max-w-[440px] [@media(max-height:820px)]:h-[240px]" role="img" aria-label="The board on its cable to this computer">
      <path d="M142 142C120 150 116 178 76 178V140" fill="none" stroke={cable} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="72" y="115" width="8" height="9" rx="1" fill="#aeb6be" />
      <rect x="69" y="124" width="14" height="17" rx="3" fill={cable} />
      <g transform="translate(52 26) scale(1.7)"><Board dark={dark} /></g>
      <g transform="translate(158 86) scale(1.24)"><Laptop dark={dark} /></g>
    </svg>
  )
}

const Label = ({ title, names }: { title: string; names: string[] }) => (
  <div className="flex w-[290px] flex-col items-center gap-2.5">
    <span className="text-[15px] leading-5 font-semibold text-ink">{title}</span>
    <span className="flex gap-1.5">{names.map((name) => <span key={name} className="flex h-[30px] items-center rounded-[3px] bg-[#1d2126] px-2.5 text-[14px] font-semibold text-white shadow-[0_0_0_1px_var(--color-line)]">{name}</span>)}</span>
    <span className="text-[13px] leading-[18px] text-ink-soft">It says one of these.</span>
  </div>
)

function Pictures({ board, presses, names }: { board: BoardState; presses: Presses; names: Names }) {
  const [boot, rst] = names
  const { left, known } = presses
  const { step, again = 0, hint } = board.buttons ?? {}
  if (step === "on") return <OnDesk />
  const one = "w-full max-w-[440px]"
  if (step === "start") return <div className={one}><Close rst="down" left={left} names={names} says={`A finger presses ${rst}`} /></div>
  if (!known) {
    return (
      <>
        <Whole says={["Left", "Right"]} className="h-[300px] max-w-full [@media(max-height:820px)]:h-[220px]" />
        <div className="mt-4 flex flex-wrap justify-center gap-4"><Label title="Hold this one later" names={["BOOT", "B", "0"]} /><Label title="Press this one later" names={["RST", "R", "RESET", "EN"]} /></div>
      </>
    )
  }
  if (hint === "one" || hint === "chat") return <div className={one}><Close boot="down" out left={left} names={names} says={`A finger holds ${boot} down while the cable goes in`} /></div>
  if (again > presses.after) return <div className={one}><Close boot="down" ring left={left} names={names} says={`A finger holds ${boot} down first`} /></div>
  const three: [string, string, ReactNode][] = [
    [`1. Hold ${boot} down`, "Keep it down.", <Close boot="down" left={left} names={names} says={`A finger holds ${boot} down`} />],
    [`2. Press ${rst}, let it go`, `${boot} stays down.`, <Close boot="down" rst="down" left={left} names={names} says={`Another finger presses ${rst}`} />],
    [`3. Let go of ${boot}`, "Now look here.", <Close boot="up" left={left} names={names} says={`The finger lets go of ${boot}`} />],
  ]
  return (
    <>
      <Whole says={left === "boot" ? names : [rst, boot]} className="mb-6 hidden h-[214px] max-w-full [@media(min-height:860px)]:block" />
      <ol className="grid w-full max-w-[668px] grid-cols-3 gap-4">
        {three.map(([title, more, picture]) => (
          <li key={title} className="flex min-w-0 flex-col items-center gap-2.5 text-center">
            {picture}
            <span className="flex flex-col gap-0.5"><span className="text-[15px] leading-5 font-semibold text-ink">{title}</span><span className="text-[13px] leading-[18px] text-ink-soft">{more}</span></span>
          </li>
        ))}
      </ol>
    </>
  )
}

function Body({ desk, presses, names, code, big, small }: { desk: Desk; presses: Presses; names: Names; code: boolean; big: string; small: string }) {
  const { board } = desk
  // nurb waits for the hands from the moment they see what to do.
  const now = useRef(desk)
  now.current = desk
  const waits = board.state === "press" && !board.last && !desk.putting
  useEffect(() => {
    if (waits) now.current.press(code)
  }, [waits, code])
  const on = board.buttons?.step === "on"
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="my-auto flex w-full flex-col items-center py-2">
        <Pictures board={board} presses={presses} names={names} />
        <div role="status" className="flex w-full shrink-0 flex-col items-center gap-1 pt-6 text-center">
          <p className="text-[20px] leading-7 font-semibold text-balance text-ink">{big}</p>
          <p className="max-w-[520px] text-[13px] leading-[18px] text-pretty text-ink-soft">{small}</p>
          {on ? (
            <div className="mt-4 flex w-full max-w-[360px] flex-col gap-2.5">
              <div role="progressbar" aria-label="Putting the first software on the board" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((board.progress ?? 0) * 100)} className="h-1 overflow-hidden rounded-[2px] bg-line">
                <div className="h-full rounded-[2px] bg-ink transition-[width] duration-300" style={{ width: `${(board.progress ?? 0) * 100}%` }} />
              </div>
              <span className="text-[13px] leading-[18px] text-ink-soft">{curly(board.says)}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** In place of a step that needs the board, while it needs somebody's hands for its first software. */
export function pressButtons(desk: Desk, presses: Presses, code: boolean, button: Ref<HTMLButtonElement>): { first: { title: string; more: string; back?: ReactNode }; body: ReactNode; button: ReactNode } {
  const { board } = desk
  const names = presses.names ?? USUAL
  const { title, more, big, small } = pressWords(board, presses, names)
  const step = board.buttons?.step
  const finding = !presses.known && step !== "on" && step !== "start"
  const found = finding && !!board.buttons?.again
  return {
    first: { title, more, back: found ? <Button size="md" onClick={() => presses.know("boot")}>No, it was the right one</Button> : undefined },
    body: <Body desk={desk} presses={presses} names={names} code={code} big={big} small={small} />,
    button: board.last && !board.buttons ? <Button ref={button} variant="accent" size="md" disabled={desk.putting} onClick={() => desk.press(code)}>Try again</Button>
      : finding ? <Button ref={button} variant="ink" size="md" onClick={() => presses.know(found ? "rst" : "boot")}>{found ? "Yes, the left one" : "I know which is which"}</Button>
      : <Button ref={button} variant="ink" size="md" disabled>{step === "on" ? "Putting it on…" : "Waiting for your board…"}</Button>,
  }
}
