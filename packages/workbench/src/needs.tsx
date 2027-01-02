import { Button } from "@nurb/ui"
import type { Part, SystemOf } from "./api"
import { spokenName } from "./cards"

/** Another part that one can't be used without, and how many: the pins of a holder. */
export interface GoesWith { name: string; count: number }

/** "2 locking keys", with a name as somebody typed it. One with a number or a comma in it stays as it is: "2 × Pin, short". The engine
 *  (`goes_with.several`) and nurb.app say it the same way. */
export function several(name: string, n: number): string {
  if (!/^[\p{L} ]+$/u.test(name)) return `${n} × ${name}`
  const low = /^.\p{Ll}/u.test(name) ? name[0].toLowerCase() + name.slice(1) : name
  return `${n} ${low}${n === 1 ? "" : /(s|x|ch|sh)$/.test(low) ? "es" : "s"}`
}
const listed = (all: string[], and: string) => (all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")}${and}${all.at(-1)}`)
/** "2 pins and 2 locking keys" */
export const neededSaid = (needs: GoesWith[], and = " and ") => listed(needs.map((one) => several(one.name, one.count)), and)

/** What this part can't be used without, in the number that its build takes. */
export const needsOf = (part: Part | null | undefined, system: SystemOf | undefined, parts: Part[]): GoesWith[] =>
  Object.entries((part && system?.parts[part.id]?.needs) ?? {}).flatMap(([name, count]) => parts.filter((one) => one.name === name).map((one) => ({ name: spokenName(one), count })))

/** On the card of a part, under what it fits. */
export function NeedsRow({ needs, onPrint }: { needs: GoesWith[]; onPrint?: () => void }) {
  if (!needs.length) return null
  return (
    <section aria-label="Needs" className="border-b border-line-soft py-2.5 pr-3.5 pl-[35px]">
      <h2 className="text-label text-pretty text-ink">Needs {neededSaid(needs)}</h2>
      {onPrint ? <button type="button" className="text-[13px] leading-[18px] text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" onClick={onPrint}>Print {needs.length === 1 && needs[0].count === 1 ? "it" : "them"} with it</button> : null}
    </section>
  )
}

/** The same as a list, in Print and in Assemble. */
export function NeedsList({ needs, times = 1, children }: { needs: GoesWith[]; times?: number; children?: React.ReactNode }) {
  if (!needs.length) return null
  return (
    <section aria-label="It can’t be used without" className="flex flex-col gap-2.5 border-b border-line-soft px-4 py-3.5 last:border-b-0">
      <h2 className="text-label font-semibold text-ink">It can’t be used without</h2>
      <ul className="flex flex-col gap-1.5">
        {needs.map(({ name, count }) => (
          <li key={name} className="flex items-baseline gap-2">
            <span className="text-label min-w-0 flex-1 truncate font-normal text-ink-soft" title={name}>{name}</span>
            <span className="text-label shrink-0 text-ink">×{count * times}</span>
          </li>
        ))}
      </ul>
      {children}
    </section>
  )
}

/** They are on the bed from the start, and can be taken off. */
export const NeedsButton = ({ along, disabled, onChange }: { along: boolean; disabled?: boolean; onChange: (along: boolean) => void }) => (
  <Button size="md" disabled={disabled} onClick={() => onChange(!along)}>{along ? "Print without them" : "Print them with it"}</Button>
)
