import { Icon, useIsDark } from "@nurb/ui"
import clsx from "clsx"
import type { WireGroup } from "./api"

/** The edge of a wire. A black one gets a light edge on a dark ground. */
export const edgeOn = (dark: boolean, color: string, edge: string) => (dark && color === "#23282f" ? "#97a3b1" : edge)

/** A short piece of the wire, or of a flat cable with all its colors. */
function Piece({ colors, edge }: { colors: string[]; edge: string }) {
  const dark = useIsDark()
  return (
    <svg width="22" height="10" viewBox="0 0 22 10" aria-hidden className="shrink-0">
      {colors.length > 1 ? (
        colors.map((color, i) => <path key={i} d={`M1.5 ${5 + (i - (colors.length - 1) / 2) * 2.6}H20.5`} stroke={color} strokeWidth="2.6" />)
      ) : (
        <>
          <path d="M3 5H19" stroke={edgeOn(dark, colors[0], edge)} strokeWidth="5" strokeLinecap="round" />
          <path d="M3 5H19" stroke={colors[0]} strokeWidth="3.6" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

/**
 * Every wire, what it comes from and where it goes. The ones before `next` are in. `now` is this step's, or several at
 * once: somebody who looks for a loose one looks at wires that are in, so those keep their check.
 */
export default function WireList({ groups, now, next }: { groups: WireGroup[]; now?: number | number[]; next: number }) {
  const these = now === undefined ? [] : [now].flat()
  return groups.map(({ title, rows }) => (
    <div key={title} className="border-line-soft px-2.5 py-3 not-first:border-t">
      <h2 className="text-label px-1.5 pb-1 font-semibold text-ink">{title}</h2>
      <ul className="flex flex-col">
        {rows.map((row, i) => {
          const current = these.includes(row.n)
          const done = row.n < next
          return (
            <li key={i} aria-current={current ? "step" : undefined} className={clsx("flex min-h-6 items-center gap-2.5 rounded-sm px-1.5 text-[13px] leading-[18px]", current ? "bg-raised font-semibold text-ink" : done ? "text-ink-soft" : "text-muted")}>
              <Piece colors={row.colors} edge={row.edge} />
              <span className="min-w-0 flex-1">{row.name}</span>
              <span className="shrink-0">{row.to}</span>
              <span className="flex w-3 shrink-0 justify-end text-ink">{done ? <span role="img" aria-label="Connected"><Icon name="check" className="size-3" /></span> : null}</span>
            </li>
          )
        })}
      </ul>
    </div>
  ))
}
