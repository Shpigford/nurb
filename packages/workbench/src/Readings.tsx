import { useIsDark } from "@nurb/ui"

const WIDE = 594
const HIGH = 78
/** A line starts out this long, so the first readings don't jump about. */
const LEAST = 120

/** What a sensor reads, as a line without numbers: that it falls is all somebody has to see. */
export default function Readings({ values, words, done }: { values: number[]; words?: [string, string]; done: boolean }) {
  const blue = useIsDark() ? "#58b4f0" : "#2a7fc0"
  const high = Math.max(...values)
  const span = Math.max(high - Math.min(...values), 0.8)
  const x = (i: number) => 4 + (i / Math.max(LEAST, values.length - 1)) * (WIDE - 8)
  const y = (v: number) => 24 + ((high - v) / span) * (HIGH - 30)
  const last = values.length - 1
  return (
    <svg viewBox={`0 0 ${WIDE} ${HIGH}`} role="img" aria-label={done ? "The reading fell when the sensor touched water." : "What the sensor reads right now."} className="mx-auto block w-full max-w-[594px]">
      {words ? <text x="4" y="13" className="fill-muted text-[12px]">{words[0]}</text> : null}
      {words && done ? <text x={Math.max(x(last), 120)} y="13" textAnchor="end" className="fill-muted text-[12px]">{words[1]}</text> : null}
      <polyline points={values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")} fill="none" stroke={blue} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(last)} cy={y(values[last])} r="4" fill={blue} />
    </svg>
  )
}
