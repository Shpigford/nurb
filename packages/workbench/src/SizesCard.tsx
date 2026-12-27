import { useContext, useId, useState } from "react"
import clsx from "clsx"
import { Icon, choiceRows, unitOf, type Param } from "@nurb/ui"
import type { Part } from "./api"
import { ChangesContext, type Changes } from "./SavedChange"
import { spokenName } from "./cards"
import { SharedNote, SizeField } from "./SizeLine"
import { sharedSaid } from "./sharedSizes"
import { inUnit, nameOf, valueSaid } from "./useTypedSizes"

/** Every number of the part a person can set, in the design's own order. What only drives a motion is Move's. */
export const numbersOf = (params: Param[]) => params.filter((p) => (p.kind === "int" || p.kind === "float") && typeof p.default === "number" && !p.pose)

/** All sizes of a part in the chat, each with its number to click. They are the part's present ones, also in an old message. */
export default function SizesCard({ partId }: { partId: string }) {
  const changes = useContext(ChangesContext)
  const part = changes?.parts.find((p) => p.id === partId)
  if (!changes || !part) return null
  const numbers = numbersOf(part.params)
  const counts = numbers.filter((p) => p.kind === "int")
  const rows = choiceRows([...numbers.filter((p) => p.kind !== "int"), ...counts])
  const shared = part.shared ?? []
  if (!rows.length && !shared.length) return null
  return (
    <ul aria-label={`Sizes of ${spokenName(part)}`} className="chrome rounded-content border border-line py-[5px]">
      {part.id !== changes.open ? <li className="px-3 py-1 text-[12.5px] leading-[18px] font-semibold text-ink">{spokenName(part)}</li> : null}
      {rows.map((row) => <Row key={Array.isArray(row) ? row[0].name : row.name} row={row} part={part} changes={changes} />)}
      {shared.length ? (
        <li className={rows.length ? "mt-[5px] border-t border-line pt-[5px]" : undefined}>
          <p className="px-3 py-1 text-xs leading-4 text-muted">Shared by several parts</p>
          <ul aria-label="Shared by several parts">
            {shared.map((param) => <Row key={param.name} row={param} part={part} changes={changes} />)}
          </ul>
        </li>
      ) : null}
    </ul>
  )
}

function Row({ row, part, changes }: { row: Param | [Param, Param]; part: Part; changes: Changes }) {
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  // What became of a size typed for a part that is not on the page, where nothing else says it.
  const [said, setSaid] = useState<{ text: string; bad?: boolean } | null>(null)
  const why = useId()
  const pair = Array.isArray(row)
  const params = (pair ? row : [row]).map((p) => inUnit(p, part.unit))
  const values = changes.values(part)
  const at = (p: Param) => (values[p.name] ?? p.default) as number
  const name = nameOf(pair ? { ...row[0], name: row[0].name.slice(0, -2) } : row)
  const fixed = params.map((p) => changes.fixed(part, p.name)).find(Boolean)
  const line = "flex min-h-[27px] items-center gap-2 px-3 text-[12.5px] leading-[18px]"
  if (fixed || part.archived || part.fixed_copy)
    return (
      <li>
        <button
          type="button"
          disabled={!fixed}
          aria-expanded={fixed ? open : undefined}
          aria-controls={why}
          onClick={() => setOpen(!open)}
          className={clsx(line, "w-full text-left text-ink enabled:hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent")}
        >
          {fixed ? <><Icon name="lock" className="shrink-0 text-muted" /><span className="sr-only">Fixed: </span></> : null}
          <span className="min-w-0 flex-1 truncate">{name}</span>
          <span className="mono-value">{params.map((p) => valueSaid(p, at(p)).replace(/ (mm|in)$/, "")).join(" × ")}{!pair && params[0].kind === "float" ? <span className="font-normal text-muted"> {unitOf(params[0])}</span> : null}</span>
        </button>
        {fixed && open ? (
          <div id={why} className="mx-3 mt-0.5 mb-1.5 rounded-control border border-line px-2.5 py-2 text-xs leading-4 text-muted">
            <p>{fixed.said}</p>
            {fixed.again ? <button type="button" onClick={fixed.again} className="mt-1 rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Measure again</button> : null}
          </div>
        ) : null}
      </li>
    )
  const save = (param: Param, value: number) => {
    const answer = changes.save(part, param, value)
    if (!answer) return
    setSaid({ text: `Checking ${valueSaid(param, value)}…` })
    void answer.then((refused) => setSaid(refused ? { text: `${valueSaid(param, value)} was not saved. ${refused}`, bad: true } : null))
  }
  const note = params.map((p) => sharedSaid(p, part, changes.parts)).find(Boolean) ?? null
  return (
    <li className="hover:bg-raised">
      <div className={line}>
        <span title={params[0].description} className="min-w-0 flex-1 truncate text-ink">{name}</span>
        {params.some((p) => changes.loose(part).includes(p.name)) ? <span className="shrink-0 text-xs text-fail">not saved</span> : null}
        <span className="mono-value flex items-center gap-[7px]">
          {params.map((param, i) => (
            <span key={param.name} className="contents">
              {i ? <span aria-hidden="true" className="font-normal text-muted">×</span> : null}
              <SizeField label={pair ? `${name} ${i ? "deep" : "across"}` : undefined} param={param} value={at(param)} onOpen={setTyping} onTyping={() => {}} onSave={(value) => save(param, value)} />
            </span>
          ))}
          {!pair && unitOf(params[0]) && params[0].kind === "float" ? <span aria-hidden="true" className="font-normal text-muted">{unitOf(params[0])}</span> : null}
        </span>
      </div>
      {typing ? <SharedNote note={note} className="px-3 pb-1.5" /> : null}
      {said ? <p role="status" className={clsx("px-3 pb-1.5 text-xs leading-4 break-words", said.bad ? "text-fail" : "text-muted")}>{said.text}</p> : null}
    </li>
  )
}

/**
 * The same order, with each list of sizes under what nurb said about it. An agent has to put the list up before it can
 * speak of it, and a person reads the sentence first. `who` says whose an entry is.
 */
export function sizesLast<T>(entries: T[], who: (entry: T) => "sizes" | "agent" | "person" | null): T[] {
  const out: T[] = []
  let waiting: T[] = []
  const lay = () => {
    out.push(...waiting)
    waiting = []
  }
  for (const entry of entries) {
    const of = who(entry)
    if (of === "sizes") {
      waiting.push(entry)
      continue
    }
    if (of !== "agent") lay()
    out.push(entry)
    if (of === "agent") lay()
  }
  lay()
  return out
}
