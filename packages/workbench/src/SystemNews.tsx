import { Button } from "@nurb/ui"
import { heading, soft } from "./MakeParts"
import { possessive } from "./systemPublishing"

/** On a system's overview: how many parts by other people are new on its page, or that somebody else's system has another fit now. */
export default function SystemNews({ title, others, busy, trouble, onPress }: { title: string; /** Null when its fit has changed. */ others: number | null; busy: boolean; trouble: string | null; onPress: () => void }) {
  return (
    <section className="flex flex-col items-start gap-2 border-b border-line-soft px-4 py-[13px]">
      <h2 className={heading}>{others ? `${others} new by others` : `${title} has changed how its parts hold`}</h2>
      {others ? null : <p className={soft}>Check that yours still go on.</p>}
      <Button disabled={busy} onClick={onPress}>{others ? `Open ${possessive(title)} page` : busy ? "Checking them…" : "Check them again"}</Button>
      {trouble ? <p role="alert" className="text-[13px] leading-[18px] text-pretty text-fail">{trouble}</p> : null}
    </section>
  )
}
