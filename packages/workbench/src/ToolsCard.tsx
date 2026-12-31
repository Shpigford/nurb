import { useState, type FormEvent, type ReactNode } from "react"
import clsx from "clsx"
import { Button, Icon, PRINTER, toolUnits, type CommonTool, type ToolsAnswer, type ToolsAsk } from "@nurb/ui"
import type { Owned } from "./api"
import ModelPicker from "./ModelPicker"
import { Bit, field, link, Reach, Tick } from "./ToolFields"
import ToolPicture from "./ToolPicture"
import { drawingOf, tapes } from "./toolKinds"
import { chose, NONE, NOT_LISTED, parts, rowsOf, type Draft } from "./toolsDraft"

export type AskedTools = ToolsAsk & { id: string }

/** The card that still waits for an answer, if there is one. */
export function askedTools(messages: { id: string; payload?: { type: string } | null }[]): AskedTools | null {
  const row = messages.filter((m) => m.payload?.type === "tools" && (m.payload as unknown as ToolsAsk).state === "open").pop()
  return row ? { ...(row.payload as unknown as ToolsAsk), id: row.id } : null
}

/** One that was answered or skipped, which stays where it was asked. Older ones never said which tools. */
export const settledTools = (payload?: { type: string } | null): payload is ToolsAsk & { type: "tools" } =>
  payload?.type === "tools" && ((payload as unknown as ToolsAsk).state === "skipped" || ((payload as unknown as ToolsAsk).state === "answered" && Boolean((payload as unknown as ToolsAsk).tools?.length)))

const besides = (printers: string[]) => (printers.length ? `Besides your ${printers.length > 2 ? "printers" : printers.join(" and ")}. ` : "")

const frame = "flex w-full flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground"

function Head({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 px-3.5 py-[13px]">
      <p className="text-[14px] leading-5 font-semibold text-ink">What can you use for this?</p>
      {children ? <p className="text-[13px] leading-[18px] text-ink-soft">{children}</p> : null}
    </div>
  )
}

/** What the card leaves behind. `onSetup` opens the setup, where there is one. */
export function SettledTools({ ask, onSetup }: { ask: ToolsAsk; onSetup?: () => void }) {
  if (ask.state === "skipped") {
    return (
      <div className={frame}>
        <div className="flex items-center justify-between gap-3 px-3.5 py-[11px] text-[13px] leading-[18px] text-ink-soft">
          You skipped the tools.
          {onSetup ? <button type="button" className={link} onClick={onSetup}>Add your tools</button> : null}
        </div>
      </div>
    )
  }
  const tape = tapes(ask.tools!)
  return (
    <div className={frame}>
      <Head />
      <ul className="flex flex-col border-t border-line-soft py-1.5">
        {ask.tools!.map((name) => (
          <li key={name} className="flex h-8 items-center gap-1.5 pr-3.5 pl-2">
            <span className="flex w-10 shrink-0 justify-center"><ToolPicture tool={drawingOf(name)} tape={tape[name]} size={28} /></span>
            <span className="min-w-0 truncate text-[13px] leading-[18px] text-ink-soft">{name}</span>
          </li>
        ))}
      </ul>
      {onSetup ? <div className="flex border-t border-line-soft px-3.5 py-2.5"><button type="button" className={link} onClick={onSetup}>Change your tools</button></div> : null}
    </div>
  )
}

// Asked once for the whole library, and only when a job is better with more than a
// printer. Nothing is ticked for the person, and nothing is needed to go on. Without
// `onAnswer` it only shows the question: a page with no agent has nobody to tell.
export default function ToolsCard({ ask, owned, onAnswer, wait = false }: {
  ask: AskedTools | null
  /** The engine's list, with the models to pick from. Without it the names alone can be ticked. */
  owned?: Owned | null
  /** Rejects with the sentence to show above the buttons. */
  onAnswer?: (ask: AskedTools, answer: ToolsAnswer) => Promise<void>
  /** nurb is still at work, so an answer has to wait. What is ticked stays. */
  wait?: boolean
}) {
  const [draft, setDraft] = useState<Draft>({ ticked: [], choices: {}, other: "" })
  const [more, setMore] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  if (!ask) return null
  if (!onAnswer) return <div className={frame}><Head>Tell your agent which tools you have, and it goes on from there.</Head></div>

  const units = toolUnits(owned?.unit)
  const tools: CommonTool[] = ask.offered.map((name) => (name === PRINTER ? owned?.printer : owned?.common.find((tool) => tool.name === name)) ?? { name })
  const tape = tapes(ask.offered)
  const typed = more ? draft.other : ""
  const count = draft.ticked.length + parts(typed).length
  const machines = tools.filter((tool) => (tool.models || tool.usual_bit) && draft.ticked.includes(tool.name))
  const alone = tools.length % 2 === 0
  const busy = sending || wait

  const change = (next: Partial<Draft>) => {
    setDraft({ ...draft, ...next })
    setProblem(null)
  }
  const answer = async (given: ToolsAnswer) => {
    if (busy) return
    setSending(true)
    setProblem(null)
    try {
      await onAnswer(ask, given)
    } catch (e) {
      const said = typeof e === "string" ? e : e instanceof Error ? e.message : ""
      setProblem(said || "That didn’t send. Try again.")
    } finally {
      setSending(false)
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    // A new list, so nothing in it had another name before.
    const { rows, other } = rowsOf({ ...draft, other: typed, more }, { common: tools.filter((tool) => tool.name !== PRINTER), tools: [], unit: owned?.unit })
    const printer = draft.ticked.includes(PRINTER) ? draft.choices[PRINTER]?.model : ""
    void answer({ tools: rows, other, shown_in: units, ...(printer && printer !== NOT_LISTED ? { printer } : {}) })
  }
  const cell = (name: string, at: number, last: boolean, drawing: string, on: boolean, toggle: (on: boolean) => void) => (
    <label
      key={name}
      className={clsx(
        "flex h-12 items-center gap-1 border-b border-line-soft pr-[11px] pl-1.5 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent",
        last ? "col-span-2" : at % 2 === 0 && "border-r",
        on ? "bg-picked" : "bg-ground hover:bg-raised",
      )}
    >
      <ToolPicture tool={drawing} tape={tape[name]} size={40} />
      <span className="min-w-0 flex-1 truncate text-[13px] leading-[18px] font-medium text-ink">{name}</span>
      <Tick checked={on} onChange={toggle} />
    </label>
  )

  return (
    <form aria-label="What can you use for this?" onSubmit={submit} className={frame}>
      <Head>{besides(ask.printers)}nurb asks this once.</Head>
      <div className="grid grid-cols-2 border-t border-line-soft">
        {tools.map(({ name }, at) =>
          cell(name, at, false, drawingOf(name), draft.ticked.includes(name), (on) => change({ ticked: on ? [...draft.ticked, name] : draft.ticked.filter((had) => had !== name) })),
        )}
        {cell("Other", tools.length, alone, "other", more, (on) => {
          setMore(on)
          setProblem(null)
        })}
      </div>
      {machines.map((tool, at) => {
        const choice = draft.choices[tool.name] ?? NONE
        const choose = (next: typeof choice) => change(chose(draft, tools, tool.name, next))
        return (
          <div key={tool.name} className={clsx("flex flex-col gap-[7px] px-3.5 pt-2.5 pb-[11px]", (more || at < machines.length - 1) && "border-b border-line-soft")}>
            <div className="flex min-h-[18px] items-center justify-between gap-3">
              <span className="text-[13px] leading-[18px] font-medium text-ink">{tool.name}</span>
              <span className="flex min-w-0 items-center gap-2">{tool.models ? <Reach tool={tool} choice={choice} units={units} onChange={choose} words={false} /> : <Bit tool={tool} choice={choice} units={units} onChange={choose} />}</span>
            </div>
            {tool.models ? <ModelPicker wide label={tool.name} models={tool.models} value={choice.model} onChange={(model) => choose({ model, size: choice.typing ? ["", ""] : choice.size })} /> : null}
          </div>
        )
      })}
      {more ? (
        <div className="flex px-3.5 pt-2.5 pb-[11px]">
          <input autoFocus aria-label="Other tools you have" autoComplete="off" maxLength={200} placeholder="Band saw, sander, heat gun…" value={draft.other} onChange={(event) => change({ other: event.target.value })} className={clsx(field, "min-w-0 flex-1")} />
        </div>
      ) : null}
      <div className="flex flex-col gap-2.5 px-3 py-2.5">
        {problem ? <p role="alert" className="flex items-center gap-2 px-0.5 text-[13px] leading-[18px] text-fail"><Icon name="warning" />{problem}</p> : null}
        <div className="flex items-center justify-end gap-2">
          {wait ? <p className="min-w-0 flex-1 text-[12px] leading-[17px] text-muted">Wait for nurb to finish.</p> : null}
          <Button variant="ghost" className="px-2.5!" disabled={sending} onClick={() => void answer({ tools: [], skip: true })}>Skip</Button>
          <Button type="submit" variant="ink" className="disabled:bg-raised disabled:text-muted disabled:opacity-100" disabled={busy || (!count && !ask.printers.length)}>
            {count ? `Use ${count} ${count === 1 ? "tool" : "tools"}` : ask.printers.length ? "Just my printer" : "Use these"}
          </Button>
        </div>
      </div>
    </form>
  )
}
