import { useIsDark, type Dot } from "@nurb/ui"
import { absolute, type BoardPicture } from "./api"

// Millimeters. The cable comes down to this point, where the picture of the boards has its plug.
const PLUG = [25.7, 3]
/** The same for a board with its socket on the left, like an Uno: the cable goes over the board and round to there. */
const LEFT = [16, 26]
/** Bigger boards are drawn smaller, so that they never reach the computer. */
const WIDEST = 70
const TALLEST = 62

/** What the screen shows, in its own 240 by 240 dots. */
function Face({ dots, at: [x, y, w, h] }: { dots: Dot[]; at: [number, number, number, number] }) {
  // The part of a screen that lights up is square, and beside its ribbon.
  const side = Math.min(w, h)
  return (
    <g transform={`translate(${x + w - side} ${y + h - side}) scale(${side / 240})`}>
      {dots.map((dot, n) =>
        "circle" in dot ? <circle key={n} cx={dot.circle[0]} cy={dot.circle[1]} r={dot.circle[2]} fill={dot.color} />
        : "bar" in dot ? <rect key={n} x={dot.bar[0]} y={dot.bar[1]} width={dot.bar[2]} height={dot.bar[3]} fill={dot.color} />
        : "smile" in dot ? <path key={n} d={`M${dot.smile[0] - dot.smile[2]} ${dot.smile[1]}a${dot.smile[2]} ${dot.smile[2]} 0 0 0 ${2 * dot.smile[2]} 0Z`} fill={dot.color} />
        : <text key={n} x="120" y={dot.y} textAnchor="middle" fill="#fff" fontSize="24" fontFamily="var(--font-mono)">{dot.words}</text>
      )}
    </g>
  )
}

/** This computer, 66 wide. */
export function Laptop({ dark }: { dark: boolean }) {
  const [side, base] = dark ? ["#3b4654", "#2a3340"] : ["#aab7c6", "#c6d0dc"]
  return (
    <g>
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
  )
}

/** The board on the desk, its cable and this computer. */
export default function DeskPicture({ picture, name, cable, face, className }: {
  picture: BoardPicture | null
  name: string
  cable: "in" | "missing"
  /** What its screen shows, once it runs. */
  face?: Dot[] | null
  className?: string
}) {
  const dark = useIsDark()
  const line = dark ? "#4b525b" : "#15181c"
  const [px, py] = picture?.plug ?? [0, 0]
  const left = picture?.side === "left"
  // An Uno's own socket stands out over its edge by 6 mm.
  const [x, y] = left ? LEFT : PLUG
  const scale = picture ? Math.min(1, WIDEST / picture.boards[2], TALLEST / picture.boards[3]) : 1
  return (
    <svg viewBox={left ? "-28 -46 212 132.8" : "-12 -46 196 132.8"} className={className} role="img" aria-label={cable === "in" ? `The ${name} on its cable to this computer` : `The ${name} and this computer, with no connection between them`}>
      <path data-cable={cable} d={left ? "M-14 26C-32 26 -24 -34 14 -38S84 -34 92 -8S96 37 104 39" : "M25.7 -17V-24C25.7 -44 62 -40 74 -26S92 36 104 39"} fill="none" stroke={cable === "in" ? line : "var(--color-faint)"} strokeWidth="2.8" strokeDasharray={cable === "in" ? undefined : "5 4"} />
      <g transform={left ? `translate(${x - 6} ${y}) rotate(-90) translate(-25.7 -3.6)` : undefined} stroke={dark ? "#7d868f" : undefined} strokeWidth={dark ? 0.2 : 0}>
        <rect x="22.3" y="-1.6" width="6.8" height="5.2" rx=".4" fill="#b7bfc7" />
        <rect x="20.3" y="-16" width="10.8" height="14.6" rx="1.6" fill={line} />
        <rect x="23.7" y="-21" width="4" height="5.4" rx=".8" fill={line} />
      </g>
      {picture ? (
        <g transform={`translate(${x - px * scale} ${y - py * scale}) scale(${scale})`}>
          <image href={`${absolute(picture.url)}${picture.url.includes("?") ? "&" : "?"}theme=${dark ? "dark" : "light"}`} width={picture.size[0]} height={picture.size[1]} />
          {face && picture.screen ? <Face dots={face} at={picture.screen} /> : null}
        </g>
      ) : null}
      <g transform="translate(110 -6)">
        <Laptop dark={dark} />
      </g>
    </svg>
  )
}
