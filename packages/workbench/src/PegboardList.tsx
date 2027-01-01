import { useSizeSaid } from "@nurb/ui"
import type { PegboardRow } from "./api"

// The map's width inside the panel's 16px gutters, and the tallest it may grow.
const WIDE = 220
const TALL = 110
// Multiconnect's slot is 20.3 across its pocket; a SKÅDIS slot is 5 by 15.
const SLOT_ROUND = 10.15

function title(row: PegboardRow): string {
  const used = row.active.length
  const room = row.available.length
  return row.kind !== "slot"
    ? `${row.board} ${row.kind === "hook" ? "hooks" : "T-clips"}, ${used} of ${room} holes`
    : `Multiconnect slots, ${used} of ${room} places`
}

/** The sides as the view cube names them. */
const SIDES: Record<string, string> = { "-Y": "front", "+Y": "back", "-X": "left side", "+X": "right side" }

function detail(row: PegboardRow, said: (mm: number, places?: number) => string): string {
  const face = row.facing === "up" || row.facing === "down" ? `the face pointing ${row.facing}` : row.facing === "sloped" ? "a sloped face"  : `the ${SIDES[row.facing] ?? `${row.facing} face`}`
  return row.kind !== "slot"
    ? `On ${face} · holes ${said(row.pitch[0], 1)} across, ${said(row.pitch[1], 1)} up`
    : `On ${face} · ${said(row.pitch[0], 1)} apart for ${row.board}`
}

/** The face as it meets the board, with a mark at every place a connector fits: filled where one went. */
function Lattice({ row }: { row: PegboardRow }) {
  const [faceLowU, faceLowV, faceHighU, faceHighV] = row.face
  // A SKÅDIS slot reaches past the face, above the hook that hangs in it.
  const pad = row.kind !== "slot" ? 7.5 : 0
  const [lowU, lowV, highU, highV] = [faceLowU, faceLowV - pad, faceHighU, faceHighV + pad]
  const spanU = Math.max(highU - lowU, 1)
  const spanV = Math.max(highV - lowV, 1)
  const scale = Math.min(WIDE / spanU, TALL / spanV)
  const w = spanU * scale
  const h = spanV * scale
  const x = (u: number) => (u - lowU) * scale
  const y = (v: number) => (highV - v) * scale
  const used = new Set(row.active.map(([u, v]) => `${u},${v}`))
  return (
    <svg
      role="img"
      aria-label={`${row.active.length} of ${row.available.length} places used`}
      width={w + 2}
      height={h + 2}
      viewBox={`-1 -1 ${w + 2} ${h + 2}`}
      className="self-center"
    >
      <rect x={0} y={y(faceHighV)} width={w} height={(faceHighV - faceLowV) * scale} rx={3} fill="none" stroke="var(--color-line)" strokeDasharray="3 3" />
      {row.available.map(([u, v]) => {
        const on = used.has(`${u},${v}`)
        const paint = on ? { fill: "var(--color-accent)" } : { fill: "none", stroke: "var(--color-faint)", strokeWidth: 1.4 }
        if (row.kind !== "slot") {
          const sw = 5 * scale
          const sh = 15 * scale
          return <rect key={`${u},${v}`} data-used={on || undefined} x={x(u) - sw / 2} y={y(v) - sh / 2} width={sw} height={sh} rx={sw / 2} {...paint} />
        }
        // A Multiconnect slot: its round end, and the channel running out of the bottom edge.
        const r = SLOT_ROUND * scale
        return <rect key={`${u},${v}`} data-used={on || undefined} x={x(u) - r} y={y(v) - r} width={2 * r} height={y(faceLowV) - y(v) + r} rx={r} {...paint} />
      })}
    </svg>
  )
}

/** How many of the places a connector fits have one: "4 of 8 holes". */
export function placesUsed(boards: PegboardRow[]): string {
  const sum = (of: (row: PegboardRow) => unknown[]) => boards.reduce((n, row) => n + of(row).length, 0)
  return `${sum((row) => row.active)} of ${sum((row) => row.available)} ${boards.every((row) => row.kind !== "slot") ? "holes" : "places"}`
}

// Each board the part hangs on: which connectors it has, and where else on that face one would fit.
export default function PegboardList({ boards }: { boards: PegboardRow[] }) {
  const said = useSizeSaid()
  return (
    <div className="flex flex-col">
      {boards.map((row, i) => (
        <div key={i} className="flex flex-col gap-2.5 pb-3">
          <span className="flex flex-col gap-0.5">
            <span className="text-[13px] leading-[18px] text-ink-soft">{title(row)}</span>
            <span className="text-[12px] leading-4 text-muted">{detail(row, said)}</span>
          </span>
          <Lattice row={row} />
          <span className="flex items-center gap-3.5 text-[12px] leading-4 text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-1.5 rounded-full bg-accent" />
              {{ hook: "Hook", seat: "T-clip", slot: "Slot" }[row.kind]}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-1.5 rounded-full border-[1.4px] border-faint" />
              Room for one
            </span>
          </span>
        </div>
      ))}
      <p className="text-[12px] leading-4 text-muted">
        The back as it meets the board. Ask in the chat to move a connector to a free place.
      </p>
    </div>
  )
}
