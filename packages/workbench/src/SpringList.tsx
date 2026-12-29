import clsx from "clsx"
import { useSizeSaid } from "@nurb/ui"
import type { SpringRow } from "./api"
import { snapState } from "./SnapList"

const TONE = { pass: "bg-pass", warn: "bg-warn", fail: "bg-fail" } as const

const NAME = { serpentine: "Serpentine", leaf: "Leaf", spiral: "Spiral", centering: "Centering" } as const

type Said = ReturnType<typeof useSizeSaid>

function title(spring: SpringRow, count: number, said: Said): string {
  const size = spring.kind === "serpentine" || spring.kind === "leaf" ? `${said(spring.size)} long` : `${said(spring.size)} across`
  const name = NAME[spring.kind]
  return count > 1 ? `${count} ${name.toLowerCase()} springs, ${size}` : `${name} spring, ${size}`
}

function motion(spring: SpringRow, said: Said): string {
  const n = spring.count
  if (spring.kind === "serpentine") return `moves ${said(spring.travel)} · ${n} ${n === 1 ? "fold" : "folds"}`
  if (spring.kind === "spiral") return `turns ${spring.travel}° · ${n} ${n === 1 ? "coil" : "coils"}`
  if (spring.kind === "centering") return `moves ${said(spring.travel)} off center · ${n} arms`
  return `tip moves ${said(spring.travel)}`
}

/** Identical springs as one row with a count. */
function grouped(springs: SpringRow[]): [SpringRow, number][] {
  const rows = new Map<string, [SpringRow, number]>()
  for (const spring of springs) {
    const key = JSON.stringify(spring)
    const row = rows.get(key)
    rows.set(key, row ? [spring, row[1] + 1] : [spring, 1])
  }
  return [...rows.values()]
}

// Each spring the part carries, with how far it bends at full travel against how far its plastic stretches.
export default function SpringList({ springs }: { springs: SpringRow[] }) {
  const said = useSizeSaid()
  const material = springs[0]?.material ?? "PLA"
  return (
    <div className="flex flex-col">
      <p className="pb-1 text-[12px] leading-4 text-muted">
        Percent of what {material} takes, at full travel.
        {springs.some((s) => s.stand_in) ? ` ${material} has no published limit, so this uses PLA's.` : ""}
      </p>
      <ul className="flex flex-col">
        {grouped(springs).map(([spring, count], i) => {
          const state = snapState(spring)
          const share = Math.round((spring.strain / spring.limit) * 100)
          return (
            <li key={i} className="flex flex-col gap-1.5 py-1.5">
              <span className="flex items-start gap-2">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] leading-[18px] text-ink-soft">{title(spring, count, said)}</span>
                  <span className="text-[12px] leading-4 text-muted">{motion(spring, said)}</span>
                  {state !== "pass" ? (
                    <span className={clsx("text-caption pt-0.5", state === "fail" ? "text-fail" : "text-warn")}>
                      {state === "warn" ? "Too much for a spring that moves often" : `Bends past what ${spring.material} takes`}
                    </span>
                  ) : null}
                </span>
                <span
                  className={clsx(
                    "w-10 shrink-0 text-right font-mono text-[11px] leading-[18px]",
                    state === "pass" ? "text-ink" : state === "fail" ? "text-fail" : "text-warn"
                  )}
                >
                  {share}%
                </span>
              </span>
              <span className="flex h-[3px] rounded-full bg-line-soft" aria-hidden>
                <span className={clsx("h-[3px] rounded-full", TONE[state])} style={{ width: `${Math.min(share, 100)}%` }} />
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
