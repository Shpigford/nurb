import clsx from "clsx"
import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Button, Icon, Menu, useIsDark, type HardwareItem, type MenuItem } from "@nurb/ui"
import { assembles, boardPicture, fetchPlate, makingOf, nothingPrints, unprinted, type Part } from "./api"
import { priced, printTime, spokenName } from "./cards"
import { WAYS, builtNow, designsOf, useMade, type Plan, type Way } from "./made"
import { AllThere, focus, heading, link, soft, upper } from "./MakeParts"
import { isConnected, ListOffer, OnHandContext, TheirParts } from "./onHand"
import { CountAndCost, hasCosts, onceEach, Sum } from "./costs"
import { asText, firstOf, shopping, shoppingApart, type ToBuy } from "./shopping"
import ToolPicture from "./ToolPicture"
import { verdictOf } from "./verdict"

const count = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
const wide = "h-7 w-28 px-0!"
const quiet = clsx("chrome rounded-[3px] text-[13px] leading-[18px] font-medium text-ink-soft transition-colors hover:text-ink", focus)

/** What a few things are called when every one of them is one, by the last word of their names. "Pieces" fits the rest. */
const NOUNS: Record<string, string> = { foot: "feet", label: "labels", plate: "plates", bracket: "brackets", coaster: "coasters", sticker: "stickers", card: "cards", box: "boxes", tag: "tags", hook: "hooks", knob: "knobs", clip: "clips", gusset: "gussets", panel: "panels" }
function called(names: string[], n: number, else_: string) {
  const last = new Set(names.map((name) => name.toLowerCase().replace(/ [a-z\d]$/, "").split(/[\s_]+/).at(-1) ?? ""))
  // "Jar labels" is one piece with several in it, so only a name for one thing counts them.
  const word = last.size === 1 ? [...last][0] : ""
  return NOUNS[word] ? count(n, word, NOUNS[word]) : count(n, else_)
}

const TOOLS: Record<Way, { picture: string; button: string; many: string; none: string; sheet: string; act: (pieces: string) => string; before: string }> = {
  sheet: { picture: "table-saw", button: "Cut list", many: "Cut lists", none: "cut list", sheet: "sheet", act: (n) => `Cut ${n}`, before: "cutting" },
  cnc: { picture: "cnc-machine", button: "CNC files", many: "CNC files", none: "CNC file", sheet: "sheet", act: (n) => `CNC cut ${n}`, before: "cutting" },
  laser: { picture: "laser-cutter", button: "Laser files", many: "Laser files", none: "laser file", sheet: "sheet", act: (n) => `Laser cut ${n}`, before: "cutting" },
  cutter: { picture: "cricut", button: "Cricut files", many: "Cricut files", none: "cutting file", sheet: "mat", act: (n) => `Cut ${n}`, before: "cutting" },
  leather: { picture: "other", button: "Leather", many: "Leather", none: "leather pattern", sheet: "pattern", act: (n) => `Cut ${n} of leather`, before: "cutting" },
  ordered: { picture: "cutting-service", button: "Order", many: "Order", none: "file to order it", sheet: "piece", act: (n) => `Order ${n}`, before: "ordering" },
}

/** The CNC row for somebody with a Shaper Origin. */
const HELD: (typeof TOOLS)[Way] = { picture: "shaper-origin", button: "Origin files", many: "Origin files", none: "Shaper Origin file", sheet: "file", act: (n) => `Cut ${n}`, before: "cutting" }

/** What a design is short of, in a few words, or nothing. */
const short = ({ state, way }: Plan) => ({ fix: "Needs a fix", unsaved: "Sizes not saved", refused: `No ${TOOLS[way].none} yet`, error: "Did not load", waiting: null, ready: null })[state]

const NUMBERS = ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]

/** How many of the whole project somebody makes: what the print plate says, when it says the same of everything that prints. */
export function manyOf(prints: Part[], counts: Record<string, { count?: number; on?: boolean }> | undefined): number {
  const each = new Set(prints.map((part) => (counts?.[part.id]?.on === false ? 1 : counts?.[part.id]?.count ?? 1)))
  return each.size === 1 ? Math.max(1, [...each][0]) : 1
}

/** A circuit board of their own. Assemble leads through the order. */
function BoardRow({ part, many, onOrder }: { part: Part; many: number; onOrder: (part: Part) => void }) {
  const dark = useIsDark()
  const size = makingOf(part)!.rows.find((row) => row.board)!.name.split(", ").at(-1)
  return (
    <Row picture={<img src={boardPicture(part, dark)} alt="" className="w-10 shrink-0" />} title={many > 1 ? `Order ${many} boards` : "Order the board"} action={<Button className={wide} title={`Open the step for ${spokenName(part)}`} onClick={() => onOrder(part)}>How to order</Button>}>
      <Line>{size}</Line>
      {/* They come in fives or in threes. */}
      <Line>{many < 3 ? "At least 3 come" : Math.max(5, many) === Math.ceil(many / 3) * 3 ? `${Math.max(5, many)} come` : `${[Math.max(5, many), Math.ceil(many / 3) * 3].sort((a, b) => a - b).join(" or ")}, by company`}</Line>
    </Row>
  )
}

function Row({ picture, title, children, action }: { picture: ReactNode; title: string; children?: ReactNode; action: ReactNode }) {
  return (
    <li className="flex items-center gap-2.5 border-t border-line-soft py-2.5 first:border-t-0">
      {typeof picture === "string" ? <ToolPicture tool={picture} size={40} /> : picture}
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <h3 className={heading}>{title}</h3>
        <div>{children}</div>
      </div>
      {action}
    </li>
  )
}

const Line = ({ children }: { children: ReactNode }) => <p className={clsx(soft, "wrap-break-word")}>{children}</p>
const Careful = ({ name, children }: { name?: string; children: ReactNode }) => (
  <p className={clsx(soft, "flex items-start gap-1.5")}>
    <Icon name="warning" className="mt-[3px] shrink-0 text-warn" />
    <span className="min-w-0 wrap-anywhere">
      {/* A name can be as long as somebody likes, and what is wrong has to stay in sight. */}
      {name ? <span className="line-clamp-2" title={name}>{name}</span> : null}
      {children}
    </span>
  </p>
)

/** One tool, for every design that needs it. */
function WayRow({ way, plans, onOpen, onMake }: { way: Way; plans: Plan[]; onOpen: (part: Part) => void; onMake: (part: Part, way: Way) => void }) {
  const held = plans.some((plan) => plan.origin)
  const tool = held ? HELD : TOOLS[way]
  const pieces = plans.reduce((sum, plan) => sum + plan.pieces, 0)
  const names = way === "sheet" || way === "cnc" ? [] : plans.flatMap((plan) => makingOf(plan.part)!.rows.filter((row) => row.how === way).map((row) => row.name))
  const title = tool.act(called(names, pieces, "piece"))
  const picture = plans.find((plan) => plan.saw)?.saw ?? tool.picture
  const machine = plans.find((plan) => plan.machine)?.machine
  const other = way === "cutter" && !!machine && !/cricut/i.test(machine)
  const go = (plan: Plan) => (plan.state === "fix" || plan.state === "unsaved" ? onOpen(plan.part) : onMake(plan.part, way))
  const sheets = (plan: Plan) => count(plan.files.length, tool.sheet)

  if (plans.length > 1) {
    const wrong = plans.filter(short)
    const items: MenuItem[] = plans.map((plan) => ({
      label: spokenName(plan.part), title: spokenName(plan.part), onSelect: () => go(plan),
      trailing: <span className={clsx("font-normal", short(plan) ? "text-ink-soft" : "text-muted")}>{short(plan) ?? (plan.state === "waiting" ? "" : sheets(plan))}</span>,
    }))
    return (
      <Row picture={picture} title={title} action={
        <Menu label={other ? "Cutting files" : tool.many} items={items} gap={6}
          triggerClassName="btn-label h-7 w-28 gap-[7px] border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink aria-expanded:border-panel-edge aria-expanded:text-ink"
          menuClassName="w-55 max-h-[min(360px,60vh)] rounded-[8px]! p-1! shadow-[0_8px_24px_rgb(24_42_74/0.18)]! [&_button]:h-8 [&_button]:rounded-[3px] [&_button]:px-2.5 [&_button]:font-medium [&_button]:text-ink"
          trigger={() => <>{other ? "Cutting files" : tool.many}<Icon name="chevron-down" /></>} />
      }>
        <Line>For {plans.length} designs</Line>
        {wrong.length === 1 ? <Careful>{short(wrong[0]) === "Needs a fix" ? "1 needs a fix" : `1 has ${wrong[0].state === "unsaved" ? "sizes that aren’t saved" : `no ${tool.none} yet`}`}</Careful> : wrong.length ? <Careful>{wrong.length} aren’t ready</Careful> : null}
      </Row>
    )
  }

  const [plan] = plans
  const name = spokenName(plan.part)
  const asks = short(plan)
  const material = plan.materials.length > 1 ? `${plan.materials.length} materials` : plan.materials[0]
  return (
    <Row picture={picture} title={title} action={
      <Button className={wide} title={asks ? `Open ${name}` : undefined} onClick={() => go(plan)}>
        {plan.state === "fix" || plan.state === "unsaved" ? "Open part" : asks ? "See why" : other ? "Cutting files" : tool.button}
      </Button>
    }>
      {plan.state === "fix" ? <Careful name={name}>needs a fix before {tool.before}</Careful>
        : plan.state === "unsaved" ? <Careful name={name}>has sizes that aren’t saved</Careful>
          : asks ? <Careful name={name}>{plan.state === "error" ? "did not load" : `has no ${tool.none} yet`}</Careful>
            : way === "cutter" && plan.state === "ready" && plan.materials.length === 1 ? <Line>{sheets(plan)} of {material}</Line>
              : (
                <>
                  <Line>{upper(material ?? "")}</Line>
                  {way === "ordered" ? (plan.why.length ? <Careful>{count(plan.why.length, "piece")} without a file</Careful> : null)
                    : <Line>{plan.state === "ready" ? sheets(plan) : builtNow(plan.part) ? "Counting the sheets" : "Building"}</Line>}
                </>
              )}
    </Row>
  )
}

/** How many plates one of each takes. Laying them out builds every part, so only a small project is asked about
 * without the person opening its print plate. */
const FEW = 12
const laid = new Map<string, { needed: number; arranger: boolean } | null>()
/** For tests, and for nothing else. */
export const forgetPlates = () => laid.clear()
function usePlates(projectId: string | undefined, key: string, prints: Part[], ready: boolean, many: number) {
  const at = `${projectId} ${key}`
  const [, redraw] = useState(0)
  useEffect(() => {
    if (!projectId || !ready || prints.length > FEW || laid.has(at)) return
    let gone = false
    // Behind whatever the person does first, since the engine lays out one thing at a time.
    const wait = setTimeout(() => {
      fetchPlate(projectId).then((plate) => {
        // The plate is what somebody chose to print. It says how many plates one of each takes only while it is that.
        const plain = plate.items.every((item) => item.on && item.count === many && !item.variant && !item.too_big && !item.error)
        laid.set(at, plain && plate.needed ? { needed: plate.needed, arranger: !!plate.arranger } : null)
        if (!gone) redraw((n) => n + 1)
      }, () => {})
    }, 600)
    return () => {
      gone = true
      clearTimeout(wait)
    }
  }, [at, ready])
  return laid.get(at) ?? null
}

/** The parts of a project that need a fix: each design, and a piece whose own assembly does not say so already. */
export function brokenOf(parts: Part[]): Part[] {
  const active = parts.filter((part) => !part.archived)
  const bad = (part?: Part) => verdictOf(part?.build) === "fail"
  return active.filter((part) => bad(part) && !(part.assembly && bad(active.find((one) => one.name === part.assembly))))
}

/** "4 feet" or "9 parts": what one of each of these designs prints, or null when a build doesn't say. `all` is every
 * part in the project, for the names of what an assembly places. */
export function printsSaid(parts: Part[], all: Part[], many = 1): string | null {
  // An assembly built before it counted its prints has no number, and one nurb made up would be worse than none.
  const each = parts.map((part) => makingOf(part)?.printed ?? (part.build?.stats?.prints as number | undefined) ?? (part.uses?.length ? null : 1))
  if (each.includes(null)) return null
  const names = parts.flatMap((part) => (part.uses?.length ? all.filter((one) => part.uses!.includes(one.name) && !unprinted(one)) : [part]).map(spokenName))
  return called(names, many * each.reduce<number>((sum, n) => sum + n!, 0), "part")
}

function PrintRow({ parts, all, many, broken, printer, plates, marked, onMark, onOpen, onPlate, onAddPrinter }: { parts: Part[]; /** Every part in the project, for what an assembly places. */ all: Part[]; many: number; broken: Part[]; printer: boolean; plates: ReturnType<typeof usePlates>; marked: boolean; onMark: () => void; onOpen: (part: Part) => void; onPlate?: () => void; onAddPrinter?: () => void }) {
  const title = `Print ${printsSaid(parts, all, many) ?? "the parts"}`
  const prices = parts.map(priced)
  const sliced = prices.filter((one) => one !== null)
  const seconds = many * sliced.reduce((sum, one) => sum + one.seconds, 0)
  const grams = sliced.every((one) => one.grams !== null) ? Math.round(many * sliced.reduce((sum, one) => sum + one.grams!, 0)) : 0
  const missing = prices.length - sliced.length
  const said = plates && `${plates.arranger && plates.needed > 1 ? "Up to " : ""}${count(plates.needed, "plate")}`
  const time = seconds ? printTime(seconds) : null
  const plate = onPlate ? <Button className={wide} onClick={onPlate}>Print plate</Button> : null
  if (broken.length) return (
    <Row picture="3d-printer" title={title} action={<div className="flex flex-col items-center gap-1.5">{broken.length === 1 ? <Button className={wide} title={`Open ${spokenName(broken[0])}`} onClick={() => onOpen(broken[0])}>Open part</Button> : <Button className={wide} aria-pressed={marked} onClick={onMark}>{marked ? "Hide marks" : "Show them"}</Button>}
      {/* The parts that are fine can still go on the bed. */}
      {onPlate ? <button type="button" className={quiet} onClick={onPlate}>Print plate</button> : null}
    </div>}>
      {broken.length === 1 ? <Careful name={spokenName(broken[0])}>needs a fix before printing</Careful> : <Careful>{broken.length} parts need a fix before printing</Careful>}
    </Row>
  )
  if (!printer && onAddPrinter) return (
    <Row picture="3d-printer" title={title} action={<Button className={wide} onClick={onAddPrinter}>Add a printer</Button>}><Line>Add one to see plates and print time</Line></Row>
  )
  return (
    <Row picture="3d-printer" title={title} action={plate}>
      {!time ? <Line>{said ? `${said}. ` : ""}Not sliced yet, so no print time</Line> : (
        <>
          <Line>{[said, time].filter(Boolean).join(", ")}</Line>
          {missing ? <Line>{missing} not sliced yet</Line> : grams ? <Line>{grams} g of filament</Line> : null}
        </>
      )}
    </Row>
  )
}

function Buy({ rows, title = "Buy", looking, onCopy, onManage }: { rows: ToBuy[]; title?: string; looking?: boolean; onCopy?: (text: string) => Promise<unknown> | void; onManage?: () => void }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState<"yes" | "no" | null>(null)
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(wait.current), [])
  const copy = async () => {
    try {
      await (onCopy ? onCopy(asText(rows)) : navigator.clipboard.writeText(asText(rows)))
      setCopied("yes")
    } catch {
      setCopied("no")
    }
    clearTimeout(wait.current)
    wait.current = setTimeout(() => setCopied(null), 2000)
  }
  const all = onceEach(rows)
  const first = firstOf(all)
  return (
    <section aria-label={title} className="border-t border-line-soft px-4 py-[13px]">
      <div className="flex justify-between pb-1">
        <h3 className={heading}>{title}</h3>
        <button type="button" className={clsx(link, "chrome")} onClick={() => void copy()}>
          <span role="status">{copied === "yes" ? "Copied" : copied === "no" ? "Could not copy" : "Copy list"}</span>
        </button>
      </div>
      {rows.every((row) => row.have) ? <AllThere /> : null}
      <ul>
        {(open ? all : first).map((row) => (
          <li key={row.name} className={clsx("flex min-h-[26px] items-start justify-between gap-3 py-1 text-[13px] leading-[18px]", row.have ? "text-muted" : "text-ink-soft")}>
            <span className="min-w-0 wrap-anywhere">
              {row.name}
              {row.note ? <span className="block text-[12px] leading-4 text-muted">{row.note}</span> : null}
            </span>
            {row.have ? <span className="shrink-0">You have these</span> : <CountAndCost row={row} costs={hasCosts(rows, looking)} />}
          </li>
        ))}
      </ul>
      <Sum rows={rows} looking={looking} />
      {rows.length > first.length || onManage ? (
        <div className="flex justify-between gap-3 pt-1">
          {rows.length > first.length ? <button type="button" aria-expanded={open} className={quiet} onClick={() => setOpen(!open)}>{open ? "Show fewer" : `Show all ${rows.length}`}</button> : null}
          {onManage ? <button type="button" className={quiet} onClick={onManage}>Your hardware</button> : null}
        </div>
      ) : null}
    </section>
  )
}

/** What Export saves, in a line. */
function filesSaid(ways: Way[], several: (way: Way) => boolean, prints: boolean, steps: boolean, board: boolean) {
  const cut = ways.map((way) => ({ sheet: several(way) ? "cut lists" : "cut list", cnc: "CNC files", laser: "laser files", cutter: "cutting files", leather: "leather patterns", ordered: "order files" })[way])
  if (cut.length + Number(prints) > 2) return `Every file above${steps ? ", and steps" : ""}`
  const all = [...(prints ? ["print files"] : []), ...cut, ...(board ? ["board files"] : []), ...(steps && cut.length ? ["steps"] : []), "3D files"].slice(0, 3)
  return (all.length < 3 ? all.join(" and ") : all.join(", ")).replace(/^[a-z](?![A-Z])/, (c) => c.toUpperCase())
}

export interface MakeProjectProps {
  projectId?: string
  parts: Part[]
  /** Changes with the parts, the printer and what is on the plate. */
  plateKey: string
  /** What is on the print plate, by part. */
  counts?: Record<string, { count?: number; on?: boolean }>
  printer: boolean
  saved: HardwareItem[] | null
  marked: boolean
  onMark: () => void
  onOpen: (part: Part) => void
  onMake: (part: Part, way: Way) => void
  /** Goes to the step in which its circuit board is ordered. */
  onOrder?: (part: Part) => void
  onPlate?: () => void
  onAddPrinter?: () => void
  onManageHardware?: () => void
  onCopy?: (text: string) => Promise<unknown> | void
  onExport?: () => void
  /** What a system has in place of the heading and the row for the prints. */
  lead?: ReactNode
  /** The parts of a system that all of it stands on or hangs by. Any other is one somebody picks, so what only that one needs is said apart. */
  under?: (part: Part) => boolean
}

/** How to make all of a project: a row for each tool, what to buy, and the files. */
export default function MakeProject({ projectId, parts, plateKey, counts, printer, saved, marked, onMark, onOpen, onMake, onOrder, onPlate, onAddPrinter, onManageHardware, onCopy, onExport, lead, under }: MakeProjectProps) {
  const plans = useMade(parts)
  const connected = isConnected(useContext(OnHandContext)?.list)
  const designs = designsOf(parts)
  const built = designs.filter((part) => part.build?.glb_url)
  const missing = designs.length - built.length
  const prints = nothingPrints(parts) ? [] : built.filter((part) => !unprinted(part))
  const ways = WAYS.filter((way) => plans.some((plan) => plan.way === way))
  const cut = new Set(plans.map((plan) => plan.part.id))
  // A design with something to cut says it in that row.
  const broken = brokenOf(parts).filter((part) => !cut.has(part.id) && !unprinted(part))
  const elsewhere = brokenOf(parts).filter((part) => !cut.has(part.id) && unprinted(part))
  const many = manyOf(prints, counts)
  const boards = built.filter((part) => makingOf(part)?.rows.some((row) => row.board))
  const plates = usePlates(projectId, plateKey, prints, !lead && prints.length > 0 && !broken.length && !missing && printer && built.every(builtNow), many)
  const buy = shopping(under ? built.filter(under) : built, saved, many)
  const looking = built.some((part) => makingOf(part)?.looking)
  const single = under ? shoppingApart(built.filter((part) => !under(part)), saved) : []
  const loose = built.flatMap((part) => makingOf(part)?.rows.filter((row) => row.how === "loose").map((row) => ({ part, count: row.count })) ?? [])
  const scroller = useRef<HTMLDivElement>(null)
  const [below, setBelow] = useState(false)
  const look = () => {
    const el = scroller.current
    if (el) setBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 4)
  }
  useLayoutEffect(look)
  useEffect(() => {
    const watch = new ResizeObserver(look)
    if (scroller.current) watch.observe(scroller.current)
    if (scroller.current?.firstElementChild) watch.observe(scroller.current.firstElementChild)
    return () => watch.disconnect()
  }, [])
  const others = ways.length > 0 || boards.length > 0 || missing > 0 || elsewhere.length > 0 || loose.length > 0
  const row = (way: Way) => (ways.includes(way) ? <WayRow key={way} way={way} plans={plans.filter((plan) => plan.way === way)} onOpen={onOpen} onMake={onMake} /> : null)
  return (
    <aside aria-label="Make this project" className="panel relative flex min-h-0 w-full flex-col overflow-hidden @min-[560px]:max-h-full @min-[560px]:w-[328px]">
      <div ref={scroller} onScroll={look} className="min-h-0 overflow-y-auto">
        <div>
          {lead}
          {lead && !others ? null : <section className={clsx("px-4 pt-3 pb-1.5", lead && "border-t border-line-soft")}>
            <h2 hidden={!!lead} className="pb-1 text-[14px] leading-5 font-semibold text-ink">Make {many > 1 ? `${NUMBERS[many] ?? many} of ` : ""}this project</h2>
            {missing || elsewhere.length || loose.length ? (
              <div className="flex flex-col gap-1 pb-1.5">
                {missing ? <Line>{count(missing, "part isn’t", "parts aren’t")} built yet, so not counted here.</Line> : null}
                {elsewhere.map((part) => <Careful key={part.id}>{spokenName(part)} needs a fix. <button type="button" className={link} onClick={() => onOpen(part)}>Open part</button></Careful>)}
                {loose.length ? <Careful>nurb doesn’t know yet how {count(loose.reduce((sum, one) => sum + one.count, 0), "piece is", "pieces are")} made. <button type="button" className={link} onClick={() => onOpen(loose[0].part)}>Open {spokenName(loose[0].part)}</button></Careful> : null}
              </div>
            ) : null}
            <ul>
              {(["sheet", "cnc", "laser", "cutter", "leather"] as const).map(row)}
              {prints.length && !lead ? <PrintRow parts={prints} all={parts} many={many} broken={broken} printer={printer} plates={plates} marked={marked} onMark={onMark} onOpen={onOpen} onPlate={onPlate} onAddPrinter={onAddPrinter} /> : null}
              {row("ordered")}
              {onOrder ? boards.map((part) => <BoardRow key={part.id} part={part} many={many} onOrder={onOrder} />) : null}
            </ul>
          </section>}
          {!buy.length ? null : connected ? <div className="border-t border-line-soft"><TheirParts of="project" rows={buy} looking={looking} onCopy={onCopy} /></div> : <Buy rows={buy} looking={looking} onCopy={onCopy} onManage={onManageHardware} />}
          {single.length ? <Buy title="Buy only for some parts" rows={single} onCopy={onCopy} onManage={buy.length ? undefined : onManageHardware} /> : null}
          <ListOffer rows={buy} />
          {onExport ? (
            <section aria-label="Files" className="flex items-center gap-3 border-t border-line-soft px-4 py-[13px]">
              <div className="flex min-w-0 flex-1 flex-col gap-px">
                <h3 className={heading}>Files</h3>
                <p className={soft}>{filesSaid(ways, (way) => plans.filter((plan) => plan.way === way).length > 1, prints.length > 0, built.some(assembles), boards.length > 0)}</p>
              </div>
              <Button className={wide} onClick={onExport}>Export</Button>
            </section>
          ) : null}
        </div>
      </div>
      {below ? <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-ground to-transparent" /> : null}
    </aside>
  )
}
