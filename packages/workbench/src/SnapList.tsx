import clsx from "clsx"
import { useSizeSaid } from "@nurb/ui"
import type { SnapRow } from "./api"

/** How far a snap's strain is past its limit: the checks fail one past what the
 * plastic takes once, and warn about one past the 60% a catch that opens often may use.
 * An old clip that may have held for a year is no fault here: a finding says it where it will crack. */
export function snapState(snap: Pick<SnapRow, "strain" | "limit" | "often" | "old">): "pass" | "warn" | "fail" {
  if (snap.old) return "pass"
  if (snap.strain <= snap.limit) return "pass"
  const once = snap.often ? snap.limit / 0.6 : snap.limit
  return snap.strain <= once ? "warn" : "fail"
}

const TONE = { pass: "bg-pass", warn: "bg-warn", fail: "bg-fail" } as const

/** Identical snaps as one row with a count, like a pair of arms on a buckle. */
function grouped(snaps: SnapRow[]): [SnapRow, number][] {
  const rows = new Map<string, [SnapRow, number]>()
  for (const snap of snaps) {
    const key = JSON.stringify(snap)
    const row = rows.get(key)
    rows.set(key, row ? [snap, row[1] + 1] : [snap, 1])
  }
  return [...rows.values()]
}

type Said = ReturnType<typeof useSizeSaid>

function title(snap: SnapRow, count: number, said: Said): string {
  const what = snap.kind === "arm" ? "snap arm" : "snap ring"
  const size = snap.kind === "arm" ? `${said(snap.size)} long` : `${said(snap.size)} across`
  return count > 1 ? `${count} ${what}s, ${size}` : `${what[0].toUpperCase()}${what.slice(1)}, ${size}`
}

// Each snap the part carries, with how far it bends against how far its plastic stretches.
export default function SnapList({ snaps }: { snaps: SnapRow[] }) {
  const said = useSizeSaid()
  const material = snaps[0]?.material ?? "PLA"
  return (
    <div className="flex flex-col">
      <p className="pb-1 text-[12px] leading-4 text-muted">
        Percent of what {material} takes before it cracks.
        {snaps.some((s) => s.stand_in) ? ` ${material} has no published limit, so this uses PLA's.` : ""}
      </p>
      <ul className="flex flex-col">
        {grouped(snaps).map(([snap, count], i) => {
          const state = snapState(snap)
          const share = Math.round((snap.strain / snap.limit) * 100)
          return (
            <li key={i} className="flex flex-col gap-1.5 py-1.5">
              <span className="flex items-start gap-2">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] leading-[18px] text-ink-soft">{title(snap, count, said)}</span>
                  <span className="text-[12px] leading-4 text-muted">
                    {said(snap.depth)} {snap.kind === "arm" ? "hook" : "bead"} · {snap.often ? "opens often" : "opens rarely"} ·{" "}
                    {snap.release ? "pulls apart" : "holds until pressed"}
                  </span>
                  {state !== "pass" ? (
                    <span className={clsx("text-caption pt-0.5", state === "fail" ? "text-fail" : "text-warn")}>
                      {state === "warn" ? "Too much for a snap that opens often" : `Stretches past what ${snap.material} takes`}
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
