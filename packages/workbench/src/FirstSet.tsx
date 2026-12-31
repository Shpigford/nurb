import { useState } from "react"
import { Button, useIsDark, useSizeSaid } from "@nurb/ui"
import { absolute, type FirstSet as Begun, type Part } from "./api"
import { spokenName } from "./cards"

const TIMES = ["", "", "twice", "three times", "four times"]

const sizeOf = (part: Part) => {
  const box = part.build?.stats?.bbox
  return Array.isArray(box) && box.length === 3 ? box : null
}

/**
 * A new system's home until its test print is answered: its first parts together, and each by itself. The test comes first,
 * because every other part follows it.
 */
export default function FirstSet({ set, parts, onOpen, onPrint, onAnswer, onNewPart }: { set: Begun; parts: Part[]; onOpen: (name: string) => void; onPrint: (part: Part) => void; /** Goes to the question which of the test print's numbers fits. */ onAnswer: (part: Part) => void; onNewPart?: () => void }) {
  const dark = useIsDark()
  const [drawn, setDrawn] = useState<string>()
  const said = useSizeSaid()
  const shown = set.parts.flatMap(({ name, many, tries, picture }) => {
    const part = parts.find((one) => one.name === name)
    return part ? [{ part, many, tries, picture }] : []
  })
  const test = parts.find((one) => one.name === set.test && one.build?.glb_url)
  // A file of it went out, so what comes next is the answer.
  const out = test?.which_fits?.fits.some((one) => one.export_id && !one.chosen)
  const picture = set.picture ?? set.picked
  const line = ({ part, tries }: (typeof shown)[number]) => {
    if (tries) {
      const holds = tries.every((one) => one.of === "catch")
      const count = tries.reduce((sum, one) => sum + one.values.length, 0)
      return `${count} places, each ${holds ? "holding a little harder" : "a little looser"}`
    }
    const box = sizeOf(part)
    return box ? `${box.map((side) => said(side).replace(/ (mm|in)$/, "")).join(" × ")} ${said(1).endsWith("in") ? "in" : "mm"}` : "Building it"
  }
  return (
    <div className="@container-[size] min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <section aria-label="Your first set" className="mx-auto flex min-h-full max-w-[1180px] flex-col px-6 pt-5 pb-6 [@container(max-width:640px)]:px-4">
        <div className="flex min-h-10 items-center justify-between gap-4">
          <h2 className="text-[28px] leading-9 font-semibold tracking-[-0.02em] text-ink [@container(max-width:640px)]:text-[20px] [@container(max-width:640px)]:leading-7">Your first set</h2>
          <div className="flex flex-wrap justify-end gap-2">
            {onNewPart && test ? <Button size="lg" onClick={onNewPart}>Add part</Button> : null}
            {test && out ? <Button size="lg" onClick={() => onPrint(test)}>Print the test again</Button> : null}
            {test ? <Button variant="accent" size="lg" onClick={() => (out ? onAnswer(test) : onPrint(test))}>{out ? "Say which one fits" : "Print the test first"}</Button> : null}
          </div>
        </div>
        <div className="relative flex min-h-[200px] flex-1 items-center justify-center py-2">
          {picture && drawn !== picture ? <p role="status" className="absolute text-[14px] leading-5 text-on-stage-muted">Drawing it…</p> : null}
          {picture ? (
            <img
              key={picture}
              onLoad={() => setDrawn(picture)}
              src={absolute(dark ? `${picture}&theme=dark` : picture)}
              alt={drawn !== picture ? "" : set.picture ? "The first parts together" : "The way they hold together"}
              draggable={false}
              className="max-h-[52cqh] w-auto max-w-full object-contain transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none"
            />
          ) : null}
        </div>
        <ul className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
          {shown.map((one) => (
            <li key={one.part.id} className="min-w-0">
              <button type="button" onClick={() => onOpen(one.part.name)} className="panel block w-full overflow-hidden text-left transition-colors hover:border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                <span className="flex h-[clamp(110px,22cqh,170px)] items-center justify-center border-b border-panel-edge p-3">
                  {one.picture ? (
                    <img src={absolute(dark ? `${one.picture}&theme=dark` : one.picture)} alt="" draggable={false} className="size-full object-contain" />
                  ) : null}
                </span>
                <span className="block px-4 py-3">
                  <span className="block truncate text-[15px] leading-[22px] font-semibold text-ink">
                    {one.tries ? "The test print" : spokenName(one.part)}
                    {one.many > 1 ? `, ${TIMES[one.many] ?? `${one.many} times`}` : ""}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-[18px] text-muted">{line(one)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
