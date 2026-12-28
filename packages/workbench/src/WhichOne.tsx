import type { ReactNode, Ref } from "react"
import { Button, useIsDark } from "@nurb/ui"
import type { BoardState } from "./api"
import { curly, type Desk } from "./board"
import { Laptop } from "./DeskPicture"

const BODIES: Record<string, string> = { black: "#1d2126", blue: "#1f49a5", green: "#0d8f52", red: "#b3262e", white: "#f1f2f0", purple: "#5b2d86", yellow: "#e3b93a" }
const COUNTS = ["", "Something is", "Two things are", "Three things are", "Four things are"]

/** What the page says while nurb watches the cables. */
export function whichWords(board: BoardState): { more: string; big: string; small: string } {
  const name = board.board ?? "board"
  const things = board.things ?? 1
  const looks = board.color && BODIES[board.color] ? `small ${board.color} ` : ""
  const more = `${COUNTS[things] ?? "Several things are"} plugged into this computer, and nurb can’t tell ${things > 1 ? "them apart" : "what it is"}.`
  if (board.step === "printer") return { more, big: "That was your 3D printer. Please plug it in again.", small: `Then pull the cable out of the ${name}${looks ? `, the ${looks.trim()} one` : ""}.` }
  if (board.step === "push") return { more, big: "Good. Now push the same cable in again.", small: `nurb only watches which one comes back. It hasn’t talked to ${things > 2 ? "any of them" : things > 1 ? "either" : "it"}.` }
  if (board.step === "yes") {
    return {
      more,
      big: board.new ? `Did you just plug in the ${name}?` : `Did you just unplug the ${name} and plug it in again?`,
      small: `If yes, nurb connects to ${things > 1 ? `this one and leaves the other${things > 2 ? "s" : " one"} alone` : "it"}.`,
    }
  }
  return {
    more,
    big: `Pull the cable out of the ${looks}${name}.`,
    small: things > 1 || board.printer ? "Leave everything else plugged in: a 3D printer might be printing." : "nurb only watches the cable. It could also be a 3D printer’s, so nurb asks before it connects.",
  }
}

function Printer({ dark }: { dark: boolean }) {
  const [light, deep] = dark ? ["#7c8798", "#566170"] : ["#8b97a6", "#5d6877"]
  return (
    <g>
      <rect x="4" y="72" width="72" height="10" rx="2" fill={deep} />
      <rect x="8" y="4" width="6" height="70" rx="1" fill={light} />
      <rect x="66" y="4" width="6" height="70" rx="1" fill={light} />
      <rect x="8" y="2" width="64" height="6" rx="1" fill={light} />
      <rect x="8" y="32" width="64" height="5" rx="1" fill={deep} />
      <rect x="33" y="28" width="14" height="16" rx="1.5" fill={deep} />
      <path d="M37 44h6l-3 5z" fill={deep} />
      <rect x="18" y="66" width="44" height="4" rx="1" fill={light} />
      <path d="M30 66V54h20v12z" fill="var(--color-part-front)" />
      <path d="M30 54l4-3h20l-4 3z" fill="var(--color-part-top)" />
      <path d="M50 54l4-3v12l-4 3z" fill="var(--color-part-side)" />
    </g>
  )
}

/** Any board with a USB chip, in millimeters: a metal lid, two rows of holes, two buttons and its plug at the bottom. */
function Board({ color, dark }: { color?: string; dark: boolean }) {
  return (
    <g>
      <rect width="28" height="52" rx="1.5" fill={BODIES[color ?? ""] ?? BODIES.black} stroke={dark ? "#56616f" : "none"} strokeWidth=".5" />
      <g fill="none" stroke="#c9a14a" strokeWidth=".6">
        {[2.6, 25.4].flatMap((x) => [2.6, 49.4].map((y) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.5" />))}
        {[1.9, 26.1].flatMap((x) => Array.from({ length: 15 }, (_, n) => <circle key={`${x} ${n}`} cx={x} cy={7.6 + n * 2.543} r=".8" />))}
      </g>
      <rect x="6" y="3" width="16" height="18" rx=".6" fill="#d5dade" stroke="#b7bfc7" strokeWidth=".4" />
      {[8.5, 19.5].map((x) => (
        <g key={x}>
          <rect x={x - 1.7} y="43.8" width="3.4" height="3.4" rx=".4" fill="#b7bfc7" />
          <circle cx={x} cy="45.5" r="1" fill="#1d2126" />
        </g>
      ))}
      <rect x="10.2" y="47" width="7.6" height="6.2" rx=".6" fill="#cdd3d9" />
    </g>
  )
}

/** An Uno the same way round: its square plug and the round one for power, the black rows for wires, and the long chip. */
function Uno({ color, dark }: { color?: string; dark: boolean }) {
  return (
    <g transform="translate(5.4 14)">
      <path d="M1 0H24L29.4 4V37.6H0V1A1 1 0 0 1 1 0Z" fill={BODIES[color ?? ""] ?? BODIES.blue} stroke={dark ? "#56616f" : "none"} strokeWidth=".5" />
      <rect x="1" y="5" width="2.2" height="26" rx=".3" fill="#1d2126" />
      <rect x="26.2" y="9" width="2.2" height="19" rx=".3" fill="#1d2126" />
      <rect x="17.6" y="8" width="4.6" height="18" rx=".4" fill="#1d2126" />
      <circle cx="19.9" cy="8.6" r=".8" fill="#56616f" />
      <rect x="5.2" y="30.6" width="6.8" height="8.8" rx=".5" fill="#cdd3d9" stroke="#aeb6be" strokeWidth=".4" />
      <rect x="21.4" y="30.6" width="5.2" height="8" rx=".5" fill="#1d2126" stroke={dark ? "#56616f" : "none"} strokeWidth=".4" />
    </g>
  )
}

function Plug({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <>
      <rect x={x - 4} y={y - 9} width="8" height="9" rx="1" fill="#aeb6be" />
      <rect x={x - 7} y={y} width="14" height="17" rx="3" fill={fill} />
    </>
  )
}

/** An arrow along a cable, `up` for in and down for out. */
const Arrow = ({ x, y, up }: { x: number; y: number; up?: boolean }) => (
  <path data-arrow={up ? "in" : "out"} transform={`translate(${x} ${y})${up ? " scale(1 -1)" : ""}`} d="M0 -16V9M-6.5 8H6.5L0 17Z" fill="var(--color-ink)" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ paintOrder: "stroke" }} />
)

/** The computer in the middle, the board at the left and what else hangs there at the right. */
function Cables({ board }: { board: BoardState }) {
  const dark = useIsDark()
  const cable = dark ? "#7c8798" : "#15181c"
  const { step, printer } = board
  const out = step === "push" ? 18 : 0
  const theirs = step === "printer" ? 16 : 0
  const other = (board.things ?? 1) > 1 || printer
  const name = board.board ?? "board"
  const says = step === "pull" ? "the cable comes out" : step === "push" ? "the cable goes in again" : step === "printer" ? "the printer’s cable goes in again" : "its cable is in"
  return (
    <svg viewBox="-4 0 372 200" className="min-h-[120px] w-full max-w-[670px] flex-1" role="img" aria-label={`The ${name} on a cable to this computer: ${says}`}>
      <path d={`M126 142C104 150 100 178 50 178V${140 + out}`} fill="none" stroke={cable} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <Plug x={50} y={124 + out} fill={cable} />
      <g transform="translate(26 26) scale(1.7)">{name === "Arduino Uno" ? <Uno color={board.color} dark={dark} /> : <Board color={board.color} dark={dark} />}</g>
      {other ? (
        <>
          <g opacity={theirs ? 1 : 0.5}>
            <path d={`M238 142C262 150 266 178 312 178V${156 + theirs}`} fill="none" stroke={cable} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <Plug x={312} y={142 + theirs} fill={cable} />
          </g>
          <g opacity={theirs ? 1 : 0.7} transform="translate(264 34) scale(1.24)"><Printer dark={dark} /></g>
        </>
      ) : null}
      <g transform="translate(142 86) scale(1.24)"><Laptop dark={dark} /></g>
      {step === "pull" ? <Arrow x={14} y={132} /> : step === "push" ? <Arrow x={14} y={144} up /> : step === "printer" ? <Arrow x={350} y={158} up /> : null}
      {step === "yes" ? <rect x="12" y="18" width="76" height="136" rx="14" fill="none" stroke="var(--color-ink)" strokeWidth="2.6" /> : null}
      <g fontSize="10" fontWeight="600" textAnchor="middle" fill="var(--color-ink)">
        <text x="50" y="10">Your {name}</text>
        {other ? <text x="314" y="10">{printer ? "Your 3D printer" : "Something else."}</text> : null}
        {other && !printer ? <text x="314" y="23" fontWeight="400">Maybe a 3D printer</text> : null}
      </g>
    </svg>
  )
}

/** In place of a step that needs the board, while nurb doesn't know which cable goes to it. */
export function whichOne(desk: Desk, button: Ref<HTMLButtonElement>): { first: { title: string; more: string; back?: ReactNode }; body: ReactNode; button: ReactNode } {
  const board = desk.connecting ?? desk.board
  const { more, big, small } = desk.connecting ? { ...whichWords(board), big: `Connecting to the ${board.board ?? "board"}.`, small: "Please leave the cable in. This can take half a minute." } : whichWords(board)
  const asks = board.step === "yes" && !desk.connecting
  return {
    first: { title: "Which one is it?", more, back: asks ? <Button size="md" onClick={() => desk.that(false)}>No, let me try again</Button> : undefined },
    body: (
      <div className="flex min-h-0 flex-1 flex-col items-center">
        <Cables board={board} />
        <div role="status" className="flex min-h-[152px] w-full shrink-0 flex-col items-center gap-1 pt-4 text-center [@media(max-height:760px)]:min-h-[104px]">
          <p className="text-[20px] leading-7 font-semibold text-balance text-ink">{big}</p>
          <p className="max-w-[520px] text-[13px] leading-[18px] text-pretty text-ink-soft">{small}</p>
          {board.last && !asks && !desk.connecting ? <p className="mt-2 max-w-[520px] text-[13px] leading-[18px] text-pretty text-ink">Last time: {curly(board.last.says)}</p> : null}
        </div>
      </div>
    ),
    button: asks
      ? <Button ref={button} variant="accent" size="md" onClick={() => desk.that(true)}>Yes, connect to it</Button>
      : <Button ref={button} variant="ink" size="md" disabled>{desk.connecting ? "Connecting…" : "Waiting for the cable…"}</Button>,
  }
}
