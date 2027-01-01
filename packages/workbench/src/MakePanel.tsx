import clsx from "clsx"
import { useRef, useState, type ReactNode } from "react"
import { Button, Icon, Menu, StageBuilding, StageColumn, StageWaiting } from "@nurb/ui"
import { activity } from "./activity"
import type { setSheetSize } from "./api"
import { AlsoNeeded, Answer, Ask, MakeAside, Named, PieceList, Row, Said, StageSays, Steps, Value, Warning, field, heading, link, many as counted, section, soft, united, upper, useWhenFree, type MakeProps } from "./MakeParts"
import ModelPicker from "./ModelPicker"
import { useSizes } from "./sizes"

/** The person's machine, as the engine knows it. */
export interface Machine {
  name: string | null
  /** What it reaches, or its mat. */
  area: string
  guess: boolean
  /** The program its maker names, or null when nurb has no page that says so. */
  program: string | null
  /** The models to pick from while nobody knows which one it is. */
  models: string[] | null
  /** All they have of this kind, when there are several: the name is then what they pick with. */
  choice?: string[]
}

/** One sheet the pieces come from, with whichever sizes matter to the machine. */
export interface Stock {
  material: string
  thick?: number
  said?: string
  measured?: string | null
  differs?: boolean
  /** None for a tool that cuts from any board. */
  sheet?: string
  sheet_guess?: boolean
  kerf?: string
  kerf_guess?: boolean
}

interface Piece { letter: string; name: string; count: number; size: string; about: string; material: string }
interface Sheet { number: number; material: string; thick?: number; selected: string; notes: string[]; pieces: { letter: string }[] }

/** What a plan or a refusal comes down to for the panel, whichever machine it is for. */
export interface Known<S extends Sheet> {
  unit: "in" | "mm"
  machine: Machine
  stocks: Stock[]
  bit?: { said: string; guess: boolean; room: string }
  plan: { pieces: Piece[]; sheets: S[]; joined?: boolean } | null
  refused: string[] | null
}

/** The words and drawings that differ from one machine to the next. */
export interface Tool {
  way: "laser" | "cnc" | "cutter"
  picture: string
  /** What it is called while nurb knows no more. */
  called: string
  /** The file it takes, as in "Download laser file". */
  file: string
  sheet: "sheet" | "mat"
  area?: { kind: "area" | "reach" | "mat"; words: string; name: string; title: string; ask: string }
  /** Where the file is opened, when nurb doesn't know the program's name. */
  elsewhere: string
  /** The heading over what to do there, when it isn’t a program. */
  place?: string
}

/** What to set in the other program: the words of a row, and what goes with them. */
export type Step = [what: string, set: string]

type Size = Parameters<typeof setSheetSize>[2]
const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)

/** Width and depth, sent together once both are there. */
function Area({ unit, busy, onSize }: { unit: string; busy: boolean; onSize: (size: string) => Promise<void> }) {
  const [sides, setSides] = useState(["", ""])
  const box = useRef<HTMLDivElement>(null)
  const send = useWhenFree(busy, () => {
    const [wide, deep] = sides.map((side) => side.trim())
    if (wide && deep) void onSize(united(`${wide} x ${deep}`, unit))
  })
  return (
    <div ref={box} className="flex items-center gap-2" onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) send() }}>
      {["Width", "Depth"].map((side, i) => (
        <span key={side} className="contents">
          {i ? <span className={soft}>×</span> : null}
          <input aria-label={side} placeholder={side} value={sides[i]} inputMode="decimal" className={clsx(field, "w-[90px] px-[11px]")}
            onChange={(e) => setSides(sides.map((was, k) => (k === i ? e.target.value : was)))}
            onKeyDown={(e) => { if (e.key === "Enter") send() }} />
        </span>
      ))}
      <span className={soft}>{unit}</span>
    </div>
  )
}

const COLOR = /\b(white|black|gr[ae]y|silver|red|orange|yellow|gold|green|teal|turquoise|aqua|blue|navy|purple|violet|lavender|pink|magenta|coral|burgundy|maroon|brown|tan|beige|cream|ivory|clear|rainbow|copper|mint|lime)\b/i
/** Each material's color, "navy" and "gold", or null when that doesn't tell them all apart. */
function colorsOf(materials: string[]): Map<string, string> | null {
  const own = materials.map((one) => COLOR.exec(one)?.[0].toLowerCase() ?? "")
  return own.every(Boolean) && new Set(own).size === own.length ? new Map(materials.map((one, i) => [one, own[i]])) : null
}

function Pieces({ tool, known, pieces, at, waiting, picked, onPick }: { tool: Tool; known: Known<Sheet> | null; pieces: Piece[]; at: number; waiting: boolean; picked: string | null; onPick: (letter: string | null) => void }) {
  const plan = known?.plan
  const lettered = tool.way !== "cutter"
  const materials = [...new Set(pieces.map((p) => p.material))]
  // On a cutting machine the color is what tells two pieces apart. A sheet of plywood gets a line of its own.
  const colors = materials.length > 1 && !lettered ? colorsOf(materials) : null
  const elsewhere = (letter: string) => {
    if (!plan || !lettered || plan.sheets.length < 2 || plan.sheets[at].pieces.some((p) => p.letter === letter)) return null
    return plan.sheets.find((sheet) => sheet.pieces.some((p) => p.letter === letter))?.number ?? null
  }
  return (
    <PieceList title={`${known?.refused ? "" : "Cut "}${counted(pieces.reduce((sum, p) => sum + p.count, 0))}`} unit={plan && !waiting ? known.unit : null} picked={picked} onPick={onPick}
      rows={pieces.map((p) => {
        const color = colors?.get(p.material)
        const other = elsewhere(p.letter)
        return {
          key: p.letter, letter: lettered ? p.letter : undefined, count: p.count, about: waiting ? "" : p.about,
          name: color && !p.name.toLowerCase().includes(color) ? `${p.name}, ${color}` : p.name,
          exact: p.size ? `${p.size}${known ? ` ${known.unit}` : ""}` : undefined,
          elsewhere: other === null ? null : `${tool.sheet} ${other}`, from: materials.length > 1 && !colors ? p.material : undefined,
        }
      })}>
      {plan?.sheets[at].notes.map((why) => <Warning key={why} className="pt-[9px]">{why}</Warning>)}
    </PieceList>
  )
}

/** What the sheet is, as nurb knows it, and one question for what it doesn't. */
function Material({ known, stock, silent, warning, busy, stale, writing, said, onSize, onTest }: { known: Known<Sheet>; stock: Stock; /** Something else is being asked. */ silent: boolean; warning: string | null; busy: boolean; stale: boolean; writing: boolean; said: ReactNode; onSize: (sent: Size) => Promise<void>; onTest: () => void }) {
  const [again, measureAgain] = useState(false)
  const { unit, bit, plan } = known
  const { material } = stock
  // Without a plan nobody has looked. A laser cuts joints more often than not, so it asks.
  const joined = plan ? !!plan.joined : stock.kerf !== undefined
  const thickness = (size: string) => onSize({ kind: "thickness", size, material }).then(() => measureAgain(false))
  const question = silent ? null : again ? "thickness" : stock.differs && !stale ? "differs" : stock.measured === null && joined ? "thickness" : stock.kerf_guess ? "kerf" : bit?.guess ? "bit" : null
  const rows: ReactNode[] = []
  const ask = (key: string, box: ReactNode, last: boolean) => rows.push(<div key={key} className={clsx(rows.length ? "pt-2" : "pt-1", !last && "pb-2")}>{box}</div>)
  const fitTest = <button type="button" disabled={writing} className={link} onMouseDown={(e) => e.preventDefault()} onClick={onTest}>Download fit test</button>

  if (stock.said !== undefined) {
    if (question === "differs") {
      ask("thickness", (
        <Ask title={`Yours is ${stock.measured} ${unit} thick`} controls={
          <div className="flex gap-2">
            <Button variant="ink" className="h-8 px-3.5" disabled={busy} onClick={() => void thickness(`${stock.measured} ${unit}`)}>Use {stock.measured} {unit}</Button>
            <Button className="h-8 px-[13px]" disabled={busy} onClick={() => measureAgain(true)}>Measure again</Button>
          </div>
        }>
          {joined ? `These joints are drawn for ${stock.said} ${unit}, so they won’t go together.` : `The design is drawn for ${stock.said} ${unit}.`}
        </Ask>
      ), false)
    } else if (question === "thickness") {
      ask("thickness", (
        <Ask title="How thick is it really?" controls={<Answer label="Thickness" unit={unit} busy={busy} autoFocus={again} className="w-[98px]" onSize={thickness} onEscape={() => measureAgain(false)} />}>
          {joined ? "Joints fit only at the real thickness. Measure yours with calipers." : "Measure yours with calipers."}
        </Ask>
      ), false)
    } else {
      rows.push(<Row key="thickness" label={stock.measured === null ? "Thickness, not measured" : "Thickness, measured"}><Value label="Thickness" value={stock.said} unit={unit} busy={busy} onSize={thickness} /></Row>)
    }
  }
  if (stock.sheet) rows.push(<Row key="sheet" label={stock.sheet_guess ? "Sheet size, a guess" : "Sheet size"}><Value label="Sheet" value={stock.sheet} busy={busy} onSize={(size) => onSize({ kind: "sheet", size, material })} /></Row>)
  if (stock.kerf !== undefined) {
    const kerf = (size: string) => onSize({ kind: "kerf", size, material })
    if (question === "kerf") {
      ask("kerf", (
        <Ask title="How wide does your laser cut?" controls={
          <div className="flex gap-2">
            <Button className="h-8 px-[11px]" disabled={writing} onClick={onTest}>Download fit test</Button>
            <Answer label="Width of the cut" unit={unit} busy={busy} className="w-[98px]" onSize={kerf} />
          </div>
        }>
          Cut the fit test, with its blue numbers scored, then type the number under the tightest slot the tab still fits in. Until then, nurb uses {stock.kerf} {unit}.
        </Ask>
      ), true)
    } else {
      rows.push(<Row key="kerf" label={stock.kerf_guess ? "Width of the cut, a guess" : "Width of the cut"}><Value label="Width of the cut" value={stock.kerf} unit={unit} busy={busy} more={fitTest} onSize={kerf} /></Row>)
    }
  }
  if (bit) {
    const width = (size: string) => onSize({ kind: "bit", size })
    if (question === "bit") {
      ask("bit", (
        <Ask title="How wide is your bit?" controls={
          <div className="flex gap-2">
            {(unit === "in" ? ["1/8 in", "1/4 in"] : ["3 mm", "6 mm"]).map((size) => <Button key={size} className="h-8 px-[11px]" disabled={busy} onClick={() => void width(size)}>{size}</Button>)}
            <Answer label="Another width" unit={unit} placeholder="Other" busy={busy} className="min-w-0 flex-1" onSize={width} />
          </div>
        }>
          A round bit can’t cut a sharp inside corner, so nurb widens the ones another piece fits into. Until you say, it uses {bit.said} {unit}.
        </Ask>
      ), true)
    } else {
      rows.push(<Row key="bit" label={bit.guess ? "Bit width, a guess" : "Bit width"}><Value label="Bit width" value={bit.said} unit={unit} busy={busy} onSize={width} /></Row>)
    }
    if (joined && question !== "bit") rows.push(<Row key="room" label="Gap in the joints"><Value label="Gap in the joints" value={bit.room} unit={unit} busy={busy} onSize={(size) => onSize({ kind: "room", size })} /></Row>)
  }
  return (
    <section aria-label={material} className={section}>
      <h2 className={clsx(heading, "pb-[5px]")}>{upper(material)}</h2>
      {rows}
      {warning ? <Warning className="pt-[9px]">{warning}</Warning> : null}
      {said}
    </section>
  )
}

/** Make, at a machine that cuts from a file: the pieces where they are cut, beside the machine, the pieces, the
 *  material and what to set in the other program. One pattern for the laser, the CNC router and the cutting machine. */
export default function MachineMake<S extends Sheet>({ tool, known, listed, error, busy: loading, refresh, drawing, steps, safety, write, send, ref, part, making, values, building, shown, tabs, hardware, savedHardware, onManageHardware, about, notices, save, onApply, onAsk, onCopy, onDesign }: MakeProps & {
  tool: Tool
  known: Known<S> | null
  /** The pieces as the build lists them, for while there is no plan. */
  listed: { letter?: string; name: string; count: number; material?: string }[]
  error: string | null
  busy: boolean
  refresh: () => void
  drawing: (at: number, picked: string | null, onPick: (letter: string | null) => void) => ReactNode
  steps: (sheet: S, stock: Stock | undefined, unit: string) => Step[]
  safety: (sheet: S, program: string) => string | null
  /** The file of a sheet, or a fit test for a material. */
  write: (what: { sheet: number } | { test: string }) => Promise<{ blob: Blob; filename: string }>
  /** What to press in place of the download, for a tool with a way of its own to take files. */
  send?: (off: boolean) => ReactNode
}) {
  const [picked, pick] = useState<string | null>(null)
  const [writing, setWriting] = useState<"file" | "test" | null>(null)
  const { saving, said, setSize } = useSizes(part, values, onApply, refresh)
  const failed = part.build?.status === "error"
  const plan = known?.plan ?? null
  const refused = known?.refused ?? null
  // A file for the shape before this one is not a file to cut.
  const waiting = loading || building || !!part.build?.checking
  const busy = saving || waiting
  const at = Math.min(shown, (plan?.sheets.length ?? 1) - 1)
  const sheet = plan?.sheets[at]
  const many = (plan?.sheets.length ?? 1) > 1
  const machine = known?.machine
  const unknown = machine?.models ?? null
  const pieces: Piece[] = plan
    ? plan.pieces
    : listed.map((one) => ({ letter: one.letter ?? "", name: one.name, count: one.count, size: "", about: "", material: one.material ?? "" }))
        .sort((a, b) => a.letter.length - b.letter.length || a.letter.localeCompare(b.letter))
  // The material on the sheet that is showing. With no sheet to show, all of them.
  const stocks = (known?.stocks ?? []).filter((stock) => !sheet || (stock.material === sheet.material && (stock.thick === undefined || sheet.thick === undefined || Math.abs(stock.thick - sheet.thick) < 0.001)))
  // The sheet of a stock, for what has to be put right on one that isn't showing.
  const sheetOf = (stock: Stock) => plan?.sheets.find((one) => one.material === stock.material && (stock.thick === undefined || one.thick === undefined || Math.abs(stock.thick - one.thick) < 0.001))
  const others = plan ? known!.stocks.filter((stock) => !stocks.includes(stock) && sheetOf(stock) && (stock.differs || (stock.measured === null && plan.joined))) : []
  const elsewhere = others.length ? `Look at ${tool.sheet} ${sheetOf(others[0])!.number} before you cut. ${others[0].differs ? `Your ${others[0].material} isn’t as thick as the design.` : `Nobody has measured the ${others[0].material}.`}` : null
  const program = machine?.program ?? null
  const place = tool.place ?? (program ? `In ${program}` : `In ${tool.elsewhere}`)
  const caution = sheet ? safety(sheet, program ?? tool.elsewhere) : null
  const answer = <Said said={said} onAsk={onAsk} />
  // The question and the material each have a place for it.
  const answered = !failed && !!known && (!!unknown || stocks.length > 0)

  const download = async (what: { sheet: number } | { test: string }) => {
    const id = `${tool.way}-${part.id}-${Date.now()}`
    const title = "test" in what ? "Writing the fit test" : `Writing the ${tool.file}`
    setWriting("test" in what ? "test" : "file")
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename } = await write(what)
      const where = await save(filename, blob)
      activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, `The ${tool.file} did not finish.`), tone: "fail" })
      refresh()
    } finally {
      setWriting(null)
    }
  }

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid={`${tool.way}-stage`} className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="z-10 flex shrink-0 flex-col items-center gap-2">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!known && waiting} label={building ? undefined : "Laying the pieces out"} /></div>
          <div className={clsx("flex min-h-0 flex-1 flex-col transition-opacity duration-300", !!known && waiting && "opacity-45")}>
            {plan ? (
              drawing(at, picked, pick)
            ) : refused ? (
              <StageSays title={`No ${tool.file}`}>
                <div className="flex flex-col gap-2">
                  {refused.slice(0, 4).map((why) => <p key={why} className="text-[14px] leading-5 text-pretty text-ink-soft">{why}</p>)}
                  {refused.length > 4 ? <p className="text-[14px] leading-5 text-ink-soft">And {refused.length - 4} more.</p> : null}
                </div>
                {onAsk ? <Button variant="accent" size="md" onClick={() => onAsk(`There is no ${tool.file} for this: ${refused.join(" ")} What can I do instead?`)}>Sort it out in the chat</Button> : null}
              </StageSays>
            ) : error ? (
              <StageSays title={`The ${tool.file} did not load`}>
                <p className="text-[14px] leading-5 text-ink-soft">{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </StageSays>
            ) : (
              <StageWaiting title={`Getting the ${tool.file} ready`} doing="Laying the pieces out" />
            )}
          </div>
        </div>
      </StageColumn>

      <MakeAside failed={failed} picture={tool.picture}
        header={machine ? (
          <Named name={machine.name ?? tool.called} pick={machine.choice ? (name) => (
            <Menu label={`Cut with ${machine.name}. Pick another one`} align="left" gap={4} className="min-w-0 max-w-full" triggerClassName="flex max-w-full items-center gap-1.5 rounded-[3px] hover:text-accent-ink disabled:opacity-60"
              items={machine.choice!.map((one) => ({ label: one, checked: one === machine.name, disabled: busy, onSelect: () => { if (one !== machine.name) void setSize({ kind: "router", size: one }) } }))}
              trigger={() => <>{name}<Icon name="chevron-down" className="shrink-0 text-muted" /></>} />
          ) : undefined}>
            {unknown ? "Model not known" : !tool.area ? "One file for each different piece" : <>{tool.area.words} <Value quiet={!machine.guess} label={tool.area.name} value={machine.area} busy={busy} onSize={(size) => setSize({ kind: tool.area!.kind, size })} />{machine.guess ? ", a guess" : ""}</>}
          </Named>
        ) : null}
        footer={failed ? (
          <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
        ) : sheet && send ? send(!!unknown || busy) : sheet ? (
          <Button variant="accent" size="md" disabled={!!unknown || busy || writing !== null} onClick={() => void download({ sheet: sheet.number })}>
            {writing === "file" ? "Writing the file…" : many ? `Download ${tool.sheet} ${sheet.number}` : `Download ${tool.file}`}
          </Button>
        ) : null}>
          {known && unknown && tool.area && !failed ? (
            <section aria-label={tool.called} className={section}>
              <Ask title={tool.area.title} controls={
                <>
                  <ModelPicker wide listed label={tool.called} models={unknown.map((name) => ({ name, label: name }))} value="" disabled={busy} onChange={(model) => void setSize({ kind: "model", size: model, way: tool.way, shown_in: known.unit })} />
                  <Area unit={tool.way === "cutter" ? "in" : known.unit} busy={busy} onSize={(size) => setSize({ kind: tool.area!.kind, size })} />
                </>
              }>{tool.area.ask}</Ask>
              {answer}
            </section>
          ) : null}
          {said && !answered ? <section className={section}>{answer}</section> : null}
          <Pieces tool={tool} known={known} pieces={pieces} at={at} waiting={waiting} picked={picked} onPick={pick} />
          {known && (!unknown || refused) && !failed ? (
            <>
              {stocks.map((stock) => (
                <Material key={stock.material} known={known} stock={stock} silent={!!unknown} warning={stock === stocks.at(-1) ? elsewhere : null} busy={busy} stale={waiting} writing={writing !== null} onSize={setSize} onTest={() => void download({ test: stock.material })} said={stock === stocks.at(-1) && !unknown ? answer : null} />
              ))}
              {sheet ? (
                <section aria-label={place} className={section}>
                  <h2 className={clsx(heading, "pb-[5px]")}>{place}{many ? `, for ${tool.sheet} ${sheet.number}` : ""}</h2>
                  <Steps rows={steps(sheet, stocks[0], known.unit)} />
                  {caution ? <Warning className="pt-[9px]">{caution}</Warning> : null}
                </section>
              ) : null}
            </>
          ) : null}
          <AlsoNeeded part={part} making={making} onCopy={onCopy} hardware={hardware} savedHardware={savedHardware} onManageHardware={onManageHardware} about={about} />
      </MakeAside>
    </>
  )
}
