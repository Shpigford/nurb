import { useId } from "react"
import { useIsDark } from "@nurb/ui"
import type { Circuit } from "./api"

// Millimeters. The board's top left corner is at 0, 3, and the plug goes in at its top edge.
const BOARD = { x: 0, y: 3, w: 51.4, h: 42 }
const SCREEN = { x: 12.6, y: 7.7, size: 25.8 }
const WIRE: Record<string, [string, string]> = {
  red: ["#e0382b", "#8f1d14"], black: ["#23282f", "#050608"], yellow: ["#f6be14", "#9a7204"], blue: ["#2f7fe0", "#164a8c"], green: ["#2fa35a", "#16602f"],
  orange: ["#f08a24", "#96500b"], purple: ["#8d5bd1", "#4e2c80"], white: ["#f4f5f7", "#8b949e"], brown: ["#8a5a3a", "#4d2f1b"],
}

/** The face the plant's code draws, in the 240 by 240 dots of its screen. */
function Face({ mood }: { mood: string }) {
  const look = mood === "thirsty" ? 10 : mood === "lost" ? -10 : 0
  return (
    <g transform={`translate(${SCREEN.x} ${SCREEN.y}) scale(${SCREEN.size / 240})`}>
      {[75, 165].map((x) => (
        <g key={x}>
          <circle cx={x} cy="80" r="32" fill="#fff" />
          <circle cx={x} cy={80 + look} r="13" fill="#000" />
        </g>
      ))}
      {mood === "happy" ? <path d="M94 140a26 26 0 0 0 52 0Z" fill="#ff8fa3" /> : mood === "drinking" ? <circle cx="120" cy="142" r="18" fill="#58b4f0" /> : <rect x="98" y="145" width="44" height="8" fill="#ff8fa3" />}
    </g>
  )
}

/** The board on the desk, its cable and this computer. */
export default function DeskPicture({ circuit, name, cable, state, className }: {
  circuit: Circuit
  name: string
  cable: "in" | "missing"
  /** What the board says it is up to, once it runs. */
  state?: string
  className?: string
}) {
  const dark = useIsDark()
  const id = useId()
  const line = dark ? "#4b525b" : "#15181c"
  const mood = !state ? null : /wire|soil|glass|today/.test(state) ? "lost" : ["happy", "thirsty", "drinking"].includes(state) ? state : null
  const wires = circuit.joins.filter((join) => join.kind === "wire").slice(0, 8)
  const [side, base] = dark ? ["#3b4654", "#2a3340"] : ["#aab7c6", "#c6d0dc"]
  return (
    <svg viewBox="-12 -46 196 132.8" className={className} role="img" aria-label={cable === "in" ? `The ${name} on its cable to this computer` : `The ${name} and this computer, with no connection between them`}>
      <defs>
        <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1="0" y1="54" x2="0" y2="76">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-20" y="0" width="120" height="120">
          <rect x="-20" y="0" width="120" height="120" fill={`url(#${id}f)`} />
        </mask>
      </defs>
      <path data-cable={cable} d="M25.7 -17V-24C25.7 -44 62 -40 74 -26S92 36 104 39" fill="none" stroke={cable === "in" ? line : "var(--color-faint)"} strokeWidth="2.8" strokeDasharray={cable === "in" ? undefined : "5 4"} />
      <g stroke={dark ? "#7d868f" : undefined} strokeWidth={dark ? 0.2 : 0}>
        <rect x="22.3" y="-1.6" width="6.8" height="5.2" rx=".4" fill="#b7bfc7" />
        <rect x="20.3" y="-16" width="10.8" height="14.6" rx="1.6" fill={line} />
        <rect x="23.7" y="-21" width="4" height="5.4" rx=".8" fill={line} />
      </g>
      <g mask={`url(#${id}m)`}>
        {wires.map(({ n, color = "black" }, i) => {
          const [fill, edge] = WIRE[color] ?? WIRE.black
          const x = BOARD.w / 2 + (i - (wires.length - 1) / 2) * 6
          return (
            <g key={n}>
              <path d={`M${x} 42V76`} stroke={dark && color === "black" ? "#97a3b1" : edge} strokeWidth="1.84" />
              <path d={`M${x} 42V76`} stroke={fill} strokeWidth="1.5" />
            </g>
          )
        })}
      </g>
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx="2.6" fill="#1d2126" stroke={dark ? "#56616f" : "none"} strokeWidth=".45" />
      {mood ? <><rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.size} height={SCREEN.size} fill="#000" /><Face mood={mood} /></> : null}
      <text x={BOARD.w / 2} y={mood ? 40.5 : 26} textAnchor="middle" fill="#fff" fontSize={mood ? 3.6 : 5} fontWeight="600" fontFamily="var(--font-sans)">{name}</text>
      <g transform="translate(110 -6)">
        <rect width="66" height="42" rx="2.4" fill={side} />
        <rect x="2.2" y="2.2" width="61.6" height="37.6" rx="1" fill="var(--color-stage)" />
        <path d="M-6 42H72L69.5 46.4A2 2 0 0 1 67.7 47.4H-1.7A2 2 0 0 1 -3.5 46.4Z" fill={base} />
        <g transform="translate(23.6 12.2) scale(.78)">
          <polygon points="3.34,7 6.64,8.9 17.36,8.9 20.66,7 13,2.2 11,2.2" fill="var(--color-part-top)" />
          <polygon points="3.06,7.5 6.64,8.9 12,18.19 12,22 4,17.7 3.06,16" fill="var(--color-part-front)" />
          <polygon points="20.94,7.5 17.36,8.9 12,18.19 12,22 20,17.7 20.94,16" fill="var(--color-part-side)" />
          <polygon points="6.64,8.9 17.36,8.9 12,18.19" fill="#ff8a6b" />
        </g>
      </g>
    </svg>
  )
}
