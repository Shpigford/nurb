import { useIsDark } from "@nurb/ui"
import { absolute, type BoardPicture } from "./api"

// Millimeters. The cable comes down to this point, where the picture of the boards has its plug.
const PLUG = [25.7, 3]
/** Bigger boards are drawn smaller, so that they never reach the computer. */
const WIDEST = 70
const TALLEST = 62

const WORDS: Record<string, string> = { thirsty: "So thirsty", drinking: "Slurp!" }

/** The face the plant's code draws, in the 240 by 240 dots of its screen. */
function Face({ mood, at: [x, y, w, h] }: { mood: string; at: [number, number, number, number] }) {
  const look = mood === "thirsty" ? 10 : mood === "lost" ? -10 : 0
  // The part of a screen that lights up is square, and beside its ribbon.
  const side = Math.min(w, h)
  return (
    <g transform={`translate(${x + w - side} ${y + h - side}) scale(${side / 240})`}>
      {[75, 165].map((x) => (
        <g key={x}>
          <circle cx={x} cy="80" r="32" fill="#fff" />
          <circle cx={x} cy={80 + look} r="13" fill="#000" />
        </g>
      ))}
      {mood === "happy" ? <path d="M94 140a26 26 0 0 0 52 0Z" fill="#ff8fa3" /> : mood === "drinking" ? <circle cx="120" cy="142" r="18" fill="#58b4f0" /> : <rect x="98" y="145" width="44" height="8" fill="#ff8fa3" />}
      {WORDS[mood] ? <text x="120" y="200" textAnchor="middle" fill="#fff" fontSize="24" fontFamily="var(--font-mono)">{WORDS[mood]}</text> : null}
    </g>
  )
}

/** The board on the desk, its cable and this computer. */
export default function DeskPicture({ picture, name, cable, state, className }: {
  picture: BoardPicture | null
  name: string
  cable: "in" | "missing"
  /** What the board says it is up to, once it runs. */
  state?: string
  className?: string
}) {
  const dark = useIsDark()
  const line = dark ? "#4b525b" : "#15181c"
  const mood = !state ? null : /wire|soil|glass|today/.test(state) ? "lost" : ["happy", "thirsty", "drinking"].includes(state) ? state : null
  const [px, py] = picture?.plug ?? [0, 0]
  const scale = picture ? Math.min(1, WIDEST / picture.boards[2], TALLEST / picture.boards[3]) : 1
  const [side, base] = dark ? ["#3b4654", "#2a3340"] : ["#aab7c6", "#c6d0dc"]
  return (
    <svg viewBox="-12 -46 196 132.8" className={className} role="img" aria-label={cable === "in" ? `The ${name} on its cable to this computer` : `The ${name} and this computer, with no connection between them`}>
      <path data-cable={cable} d="M25.7 -17V-24C25.7 -44 62 -40 74 -26S92 36 104 39" fill="none" stroke={cable === "in" ? line : "var(--color-faint)"} strokeWidth="2.8" strokeDasharray={cable === "in" ? undefined : "5 4"} />
      <g stroke={dark ? "#7d868f" : undefined} strokeWidth={dark ? 0.2 : 0}>
        <rect x="22.3" y="-1.6" width="6.8" height="5.2" rx=".4" fill="#b7bfc7" />
        <rect x="20.3" y="-16" width="10.8" height="14.6" rx="1.6" fill={line} />
        <rect x="23.7" y="-21" width="4" height="5.4" rx=".8" fill={line} />
      </g>
      {picture ? (
        <g transform={`translate(${PLUG[0] - px * scale} ${PLUG[1] - py * scale}) scale(${scale})`}>
          <image href={`${absolute(picture.url)}?theme=${dark ? "dark" : "light"}`} width={picture.size[0]} height={picture.size[1]} />
          {mood && picture.screen ? <Face mood={mood} at={picture.screen} /> : null}
        </g>
      ) : null}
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
