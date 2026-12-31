import { Icon, sizeIn } from "@nurb/ui"
import type { FitRow } from "./api"

const NUMBERS = ["", "one place", "two places", "three places", "four places", "five places", "six places"]

/** How a part goes together with the others of its system, or null when it doesn't or nurb found something wrong with it. A
 * problem stands at the top of the card, and then nothing here may say that it fits. */
export function fitsRow(fits: FitRow[] | undefined, findings: { rule?: string }[], unit?: "in" | "mm"): string | null {
  if (!fits?.length || findings.some((one) => one.rule?.startsWith("fit_"))) return null
  const onto = fits.filter((row) => row.added)
  if (!onto.length) return "Others go onto this one."
  const [first] = onto
  // A tile or a box is held and holds the same way, so what the system says of it is truer than a count.
  if (fits.some((row) => row.fit === first.fit && !row.added)) return first.says
  const count = onto.filter((row) => row.fit === first.fit).reduce((sum, row) => sum + row.count, 0)
  return `Goes on in ${NUMBERS[count] ?? `${count} places`}${count > 1 && first.apart ? `, ${sizeIn(first.apart, unit).replace(" ", "\u00a0")} apart` : ""}.`
}

/** What the row counts are places on the system that this one stands on, whose fits have its name in front. */
export const onBase = (fits: FitRow[] | undefined) => !!fits?.find((row) => row.added)?.fit.includes(".")

/** The row over a part's size, by the name of the system it belongs to. */
export default function FitsRow({ project, says, own }: { project: string; says: string | null; /** What this part is called: a system can still have the name of its first part. */ own?: string }) {
  if (!says) return null
  const fits = own === project ? "Fits the others" : `Fits ${project}`
  return (
    <section aria-label={fits} className="flex gap-2 border-b border-line-soft px-3.5 py-2.5">
      <span className="mt-px shrink-0 text-pass"><Icon name="check" /></span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="truncate text-label text-ink">{fits}</h2>
        <p className="text-[13px] leading-[18px] text-pretty text-ink-soft">{says} nurb checked it.</p>
      </div>
    </section>
  )
}
