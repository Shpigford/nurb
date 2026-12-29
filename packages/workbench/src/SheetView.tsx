import clsx from "clsx"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Button, StageBuilding, StageColumn, StageWaiting, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { exportCutList, fetchSheets, type Making, type Part, type SheetPlan, type SheetSizes } from "./api"
import { lowered } from "./LaserView"
import { AlsoNeeded, Answer, Ask, MakeAside, Named, PaperPick, PieceList, Row, Said, StageSays, Steps, Value, Warning, curly, heading, many as counted, section, upper, united, usePaper, type MakeProps } from "./MakeParts"
import { useChecked, useSizes } from "./sizes"
import ToolPicture from "./ToolPicture"

type Sheets = { plan: SheetPlan } | ({ refused: string[] } & SheetSizes)
type SetSize = ReturnType<typeof useSizes>["setSize"]
type Stock = SheetSizes["stocks"][number]
const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
// Wood looks the same in the dark, as the model beside it does. The one that is picked is outlined in the page's own ink.
const WOOD = { plain: "#DDB780", picked: "#C99C58", edge: "#8A6A3A", rim: "#B08D54", ink: "#2A2114" }
const SAWS = [["Table", "Table saw", "table-saw"], ["Circular", "Circular saw", "circular-saw"], ["Jigsaw", "Jigsaw", "jigsaw"], ["Hand", "Hand saw", "hand-saw"]]

export const sheetRows = (making: Making | null) => making?.rows.filter((one) => one.how === "sheet") ?? []

/** The checked layout for the saw. */
export const useSheets = (part: Part, values: Params, on: boolean) => useChecked<Sheets>(part, values, on, fetchSheets, "The cut list did not load.")

let pen: CanvasRenderingContext2D | null | undefined
/** How wide some words are on the page. */
function wide(text: string, size: number, weight = 400) {
  if (pen === undefined) {
    try {
      pen = document.createElement("canvas").getContext("2d")
    } catch {
      pen = null
    }
  }
  if (!pen) return text.length * size * 0.56
  pen.font = `${weight} ${size}px ${getComputedStyle(document.body).fontFamily}`
  return pen.measureText(text).width
}

const COUNTS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"]

type Shows = "name" | "line" | "size" | "letter" | "small" | "nothing"
/** The most a piece can say in the room it has. */
function saying(w: number, h: number, letter: string, name: string, size: string): Shows {
  if (h >= 42 && w >= Math.max(wide(`${letter} · ${name}`, 13, 600), wide(size, 12)) + 12) return "name"
  if (h >= 17 && w >= wide(letter, 12, 600) + 9 + wide(size, 12) + 10) return "line"
  if (h >= 36 && w >= wide(size, 11) + 6) return "size"
  if (h >= 13 && w >= Math.max(13, wide(letter, 12, 600) + 2)) return "letter"
  return h >= 10 && w >= Math.max(10, wide(letter, 9, 600) + 2) ? "small" : "nothing"
}

// "Cut 1" and the end of its line stand above the sheet, and the grain under it.
const ABOVE = 34
const BELOW = 33

/** One sheet, drawn to scale in the room there is. */
function Layout({ plan, at, plain, picked, onPick }: { plan: SheetPlan; at: number; /** Something beside the sheet is a warning or a guess, so only the sheet is shown. */ plain: boolean; picked: string | null; onPick: (letter: string | null) => void }) {
  const sheet = plan.sheets[at]
  const names = new Map(plan.panels.map((p) => [p.letter, p.name]))
  const room = useRef<HTMLDivElement>(null)
  const [[width, down], place] = useState([0, 0])
  const [length, across] = sheet.size
  useLayoutEffect(() => {
    const el = room.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      const long = Math.max(0, Math.floor(Math.min(box.width - 26, (box.height - ABOVE - BELOW) * (length / across))))
      place([long, Math.max(ABOVE, Math.min(box.height - long * (across / length) - BELOW, lowered(el, long * (across / length), 0.464)))])
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [length, across])
  const scale = width / length
  const drawn = sheet.pieces.map((p) => {
    const w = p.along * scale
    const h = p.across * scale
    const name = names.get(p.letter) ?? ""
    return { ...p, w, h, x: p.u * scale, y: p.v * scale, name, shows: saying(w, h, p.letter, name, p.size) }
  })
  // One tag, on the first of its kind, for a piece with no room for its name.
  const first = drawn.find((p) => p.letter === picked)
  const said = first && first.shows !== "name" ? `${first.letter} · ${first.name}, ${first.size}` : null
  const tag = said ? Math.min(width, wide(said, 12, 500) + 20) : 0
  const strip = plain ? null : sheet.strip
  const left = strip && `Left over: ${strip.size}.`
  const stirs = strip && `${COUNTS[strip.stirrers] ?? strip.stirrers} paint stirrer${strip.stirrers === 1 ? "" : "s"}.`
  return (
    <div ref={room} className="flex min-h-0 w-full flex-1 flex-col items-center">
      <div className="shrink-0" style={{ marginTop: down }}>
        {width ? (
          <div role="img" aria-label={`${sheet.thing === "board" ? "Board" : "Sheet"} ${sheet.number}: ${sheet.pieces.map((p) => `${p.letter}, ${names.get(p.letter)}, ${p.size}`).join("; ")}${left ? `. ${left}` : ""}`}
            className="relative box-content bg-ground" style={{ width, height: across * scale, border: `1px solid ${WOOD.rim}` }} onPointerLeave={() => onPick(null)}>
            {drawn.map((p, i) => {
              const on = picked === p.letter
              return (
                <div key={i} onPointerEnter={() => onPick(p.letter)}
                  className="absolute flex flex-col items-center justify-center overflow-hidden whitespace-nowrap"
                  style={{ left: p.x, top: p.y, width: p.w, height: p.h, color: WOOD.ink, backgroundColor: on ? WOOD.picked : WOOD.plain, boxShadow: on ? "inset 0 0 0 2px var(--color-ink)" : `inset 0 0 0 1px ${WOOD.edge}` }}>
                  {p.shows === "name" ? (
                    <>
                      <span className="text-[13px] leading-[18px] font-semibold">{p.letter} · {p.name}</span>
                      <span className="text-[12px] leading-[17px]">{p.size}</span>
                    </>
                  ) : p.shows === "line" ? (
                    <span className="flex gap-[9px] text-[12px] leading-[14px]"><b className="font-semibold">{p.letter}</b>{p.size}</span>
                  ) : p.shows === "nothing" ? null : (
                    <>
                      <span className="font-semibold" style={{ fontSize: p.shows === "small" ? 9 : 12, lineHeight: p.shows === "small" ? "10px" : p.shows === "size" ? "15px" : "13px" }}>{p.letter}</span>
                      {p.shows === "size" ? <span className="text-[11px] leading-[14px]">{p.size}</span> : null}
                    </>
                  )}
                </div>
              )
            })}
            {sheet.left ? (
              <div className="pointer-events-none absolute inset-y-0 flex flex-col items-center justify-center overflow-hidden text-center text-ink-soft" style={{ left: sheet.left.at * scale, right: 0 }}>
                <span className="text-[13px] leading-[18px] font-medium">Left over</span>
                <span className="text-[12px] leading-[17px]">{sheet.left.size}</span>
              </div>
            ) : null}
            {sheet.cuts.map((x, i) => (
              <div key={x} aria-hidden className="pointer-events-none absolute -top-3 -bottom-3 w-0 text-ink" style={{ left: x * scale }}>
                <svg className="absolute inset-y-0 h-full w-0.5 -translate-x-1/2 overflow-visible"><line x1="1" y1="0" x2="1" y2="100%" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2.5" /></svg>
                <span className="absolute bottom-full mb-[3px] -translate-x-1/2 text-[12px] leading-[17px] font-semibold whitespace-nowrap">Cut {i + 1}</span>
              </div>
            ))}
            {said && first ? (
              <div className="pointer-events-none absolute z-10 h-[26px] truncate rounded-[4px] bg-ink px-2.5 text-center text-[12px] leading-[26px] font-medium text-ground"
                style={{ width: Math.ceil(tag), top: first.y - 33, left: Math.max(0, Math.min(width - tag, first.x + first.w / 2 - tag / 2)) }}>{said}</div>
            ) : null}
            {left && width > wide(`${left}  ${stirs}`, 12) + 110 ? (
              <div className="absolute top-full right-0 mt-[14px] flex gap-[5px] text-[12px] leading-[17px] whitespace-nowrap text-ink-soft">
                <p>{left}</p>
                <p aria-hidden>{stirs}</p>
              </div>
            ) : null}
            <div className="absolute top-full left-0 mt-[14px] flex items-center gap-2 text-[12px] leading-[17px] text-ink-soft">
              <span>Grain</span>
              <svg role="img" aria-label="runs left to right" width="40" height="9" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d="M0.6 4.5H39M35 0.8 39 4.5 35 8.2" /></svg>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

/** Which saw it is, while nobody has said. */
function WhichSaw({ busy, onSize }: { busy: boolean; onSize: SetSize }) {
  return (
    <Ask title="Which saw do you have?" controls={
      <div className="grid grid-cols-2 gap-2">
        {SAWS.map(([called, name, picture]) => (
          <Button key={name} aria-label={name} className="h-9 justify-start! gap-1.5! rounded-[4px]! pr-2 pl-1.5" disabled={busy} onClick={() => void onSize({ kind: "saw", size: name })}>
            <ToolPicture tool={picture} size={28} />{called}
          </Button>
        ))}
      </div>
    }>nurb warns you when a cut won’t fit it.</Ask>
  )
}

/** How wide a table saw cuts, once a cut may be too wide for it. */
function WidestCut({ unit, busy, onSize }: { unit: string; busy: boolean; onSize: SetSize }) {
  return (
    <Ask title="How wide can your saw cut?" controls={<Answer label="Widest cut" unit={unit} busy={busy} className="w-[98px]" onSize={(size) => onSize({ kind: "rip", size })} />}>
      From the blade to the fence, as far out as it goes. nurb warns you when a cut is wider.
    </Ask>
  )
}

/** The sheet as nurb knows it, and one question for what it doesn't. */
function Material({ sizes, stock, saw, quiet, refused, busy, stale, children, onSize }: { sizes: SheetSizes; stock: Stock; saw: string | null; /** Something else is being asked. */ quiet: boolean; refused: boolean; busy: boolean; stale: boolean; children?: ReactNode; onSize: SetSize }) {
  const [again, measureAgain] = useState(false)
  const { unit, blade } = sizes
  const { material, measured } = stock
  const drawn = `${stock.said} ${unit}`
  const differs = stock.differs && !stale
  const thickness = (size: string) => onSize({ kind: "thickness", size, material }).then(() => measureAgain(false))
  // A thickness that isn't the design's can be what keeps the cut list away, so that one is asked even then.
  const question = quiet ? null : again ? "thickness" : differs ? "differs" : refused ? null : measured === null ? "thickness" : blade.guess ? "blade" : null
  const width = (size: string) => onSize({ kind: "blade", size, saw: blade.saw ?? saw })
  const other = blade.saw && saw && blade.saw !== saw ? `, ${blade.saw.replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase())}` : ""
  return (
    <section aria-label={material} className={section}>
      <h2 className={clsx(heading, "pb-[5px]")}>{upper(material)}</h2>
      {question === "differs" ? (
        <div className="pt-1 pb-2">
          <Ask title={`Yours is ${measured} thick`} controls={
            <div className="flex gap-2">
              <Button variant="ink" className="h-8 px-3.5" disabled={busy} onClick={() => void thickness(measured!)}>Use {measured}</Button>
              <Button className="h-8 px-[13px]" disabled={busy} onClick={() => measureAgain(true)}>Measure again</Button>
            </div>
          }>These pieces are sized for {drawn}, so some would come out the wrong length.</Ask>
        </div>
      ) : question === "thickness" ? (
        <div className="pt-1 pb-2">
          <Ask title="How thick is it really?" controls={<Answer label="Thickness" unit={unit} busy={busy} autoFocus={again} className="w-[98px]" onSize={thickness} onEscape={() => measureAgain(false)} />}>
            {stock.thing === "board" ? "Boards are thinner than their name, and these" : /ply/i.test(material) ? "Plywood is thinner than its name, and these" : "Sheets are often thinner than their name, and these"} pieces are sized for {drawn}. Measure yours before you cut.
          </Ask>
        </div>
      ) : (
        <>
          <Row label={stock.differs ? (differs ? "Thickness in the design" : "Thickness") : measured === null ? "Thickness, not measured" : "Thickness, measured"}>
            <Value label="Thickness" value={stock.said} unit={unit} busy={busy} onSize={thickness} />
          </Row>
          {differs ? <Warning className="pt-0.5 pb-1.5">Yours is {measured}. These pieces are sized for {drawn}, so some would come out the wrong length.</Warning>
            : measured === null ? <Warning className="pt-0.5 pb-1.5">Measure yours before you cut.</Warning> : null}
        </>
      )}
      <Row label={stock.thing === "board" ? "Board length" : stock.sheet_guess ? "Sheet size, a guess" : "Sheet size"}><Value label={stock.thing === "board" ? "Board" : "Sheet"} value={stock.sheet} busy={busy} onSize={(size) => onSize({ kind: "sheet", size, material })} /></Row>
      {question === "blade" ? (
        <div className="pt-2">
          <Ask title="How wide does your blade cut?" controls={
            <div className="flex gap-2">
              {(unit === "in" ? ["3/32 in", "1/8 in"] : ["2 mm", "3 mm"]).map((size) => <Button key={size} className="h-8 px-[11px]" disabled={busy} onClick={() => void width(size)}>{size}</Button>)}
              <Answer label="Another width" unit={unit} placeholder="Other" busy={busy} className="min-w-0 flex-1" onSize={width} />
            </div>
          }>Cut into a scrap and measure the slot. Until you say, nurb allows {blade.said} {unit}.</Ask>
        </div>
      ) : (
        <Row label={`Blade width${blade.guess ? ", a guess" : other}`}><Value label="Blade width" value={blade.said} unit={unit} busy={busy} onSize={width} /></Row>
      )}
      {children}
    </section>
  )
}

const and = (words: string[]) => (words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}` : words[0])

/** The order to cut in, with the distances the printed page has. */
function steps(sheet: SheetPlan["sheets"][number], unit: string): [string, ReactNode][] {
  // A size never breaks across two lines.
  const far = (size: string) => <span className="whitespace-nowrap">{size} {unit}</span>
  return [
    ...(sheet.across.length === 1 ? [["Cut across", <>{far(sheet.across[0])} from the left end</>] as [string, ReactNode]] : []),
    ...(sheet.across.length > 1 ? [["Cut across", sheet.across.map((size, i) => <span key={i} className="block">{i + 1}: {far(size)} from {i ? `cut ${i}` : "the left end"}</span>)] as [string, ReactNode]] : []),
    ...(sheet.rips ? [["Rip to width", "along the grain"] as [string, ReactNode]] : []),
    ...(sheet.lengths ? [["Cut to length", sheet.trims.length || sheet.thing === "board" ? "each piece" : "each piece, last"] as [string, ReactNode]] : []),
    ...(sheet.trims.length ? [["Trim to width", `${and(sheet.trims)}, last`] as [string, ReactNode]] : []),
  ]
}

/** Make, at the saw: the pieces where they are cut from the sheet, beside the saw, the list, the sheet and the page to print. */
export default function SheetView({ ref, part, making, values, building, sheets, shown, tabs, hardware, savedHardware, onManageHardware, about, notices, save, onApply, onAsk, onCopy, onDesign }: MakeProps & { sheets: ReturnType<typeof useSheets> }) {
  const { found, error, busy: loading, refresh } = sheets
  const [picked, pick] = useState<string | null>(null)
  const { saving, said, setSize } = useSizes(part, values, onApply, refresh)
  const [drawing, setDrawing] = useState(false)
  const failed = part.build?.status === "error"
  const plan = found && "plan" in found ? found.plan : null
  const refused = found && "refused" in found ? found.refused : null
  const sizes: SheetSizes | null = plan ?? (found && "refused" in found ? found : null)
  const [paper, setPaper] = usePaper(sizes?.unit)
  // Sizes for the shape before this one are not sizes to cut to.
  const waiting = loading || building || !!part.build?.checking
  const busy = saving || waiting
  const at = Math.min(shown, (plan?.sheets.length ?? 1) - 1)
  const sheet = plan?.sheets[at]
  const several = (plan?.sheets.length ?? 1) > 1
  const saw = sizes?.saw
  const asks = !!saw && !saw.name && !refused && !failed
  const panels = plan
    ? plan.panels
    : sheetRows(making).map((one) => ({ letter: one.letter ?? "", name: one.name, count: one.count, size: "", material: one.material ?? "" }))
        .sort((a, b) => a.letter.length - b.letter.length || a.letter.localeCompare(b.letter))
  const materials = new Set(panels.map((p) => p.material)).size
  const same = (stock: Stock, one: SheetPlan["sheets"][number]) => one.material === stock.material && Math.abs(one.thick - stock.thick) < 0.001
  // The material on the sheet that is showing. With no sheet to show, all of them.
  const stocks = (sizes?.stocks ?? []).filter((stock) => !sheet || same(stock, sheet))
  const elsewhere = plan?.stocks.filter((stock) => !stocks.includes(stock) && (stock.differs || stock.measured === null)).map((stock) => (
    <Warning key={`${stock.material} ${stock.thick}`} className="pt-[9px]">Look at {stock.thing ?? "sheet"} {plan.sheets.find((one) => same(stock, one))!.number} before you cut. {stock.differs ? `Your ${stock.material} isn’t as thick as the design.` : `Nobody has measured the ${stock.material}.`}</Warning>
  ))
  const order = sheet ? steps(sheet, plan!.unit) : []
  // Last of the questions, when everything else is known.
  const widest = !!saw?.name && saw.kind === "table-saw" && !saw.takes && !!plan?.sheets.some((one) => one.wide) && !plan.blade.guess && plan.stocks.every((stock) => stock.measured !== null && !stock.differs) && !failed
  // Everything about this sheet is measured, and nothing in the list beside it is a warning.
  const unsure = !!elsewhere?.length || !!sizes?.blade.guess || stocks.some((stock) => stock.differs || stock.measured === null || stock.sheet_guess)
  const answer = <Said said={said} onAsk={onAsk} />
  const elsewhereOf = (letter: string) => {
    if (!several || sheet!.pieces.some((p) => p.letter === letter)) return null
    const on = plan!.sheets.find((one) => one.pieces.some((p) => p.letter === letter))
    return on ? `${on.thing ?? "sheet"} ${on.number}` : null
  }

  const download = async () => {
    const id = `cut-list-${part.id}-${Date.now()}`
    const title = "Drawing the cut list"
    setDrawing(true)
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename } = await exportCutList(part.id, values, paper)
      const where = await save(filename, blob)
      activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The cut list did not finish."), tone: "fail" })
      refresh()
    } finally {
      setDrawing(false)
    }
  }
  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid="sheet-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="z-10 flex shrink-0 flex-col items-center gap-2">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!found && waiting} label={building ? undefined : "Laying the pieces out"} /></div>
          <div className={clsx("flex min-h-0 flex-1 flex-col transition-opacity duration-300", !!found && waiting && "opacity-45")}>
            {plan ? (
              <Layout plan={plan} at={at} plain={unsure} picked={picked} onPick={pick} />
            ) : refused ? (
              <StageSays title="No cut list yet">
                <div className="flex flex-col gap-2">
                  {refused.slice(0, 4).map((why) => <p key={why} className="text-[14px] leading-5 text-pretty text-ink-soft">{curly(why)}</p>)}
                  {refused.length > 4 ? <p className="text-[14px] leading-5 text-ink-soft">And {refused.length - 4} more.</p> : null}
                </div>
              </StageSays>
            ) : error ? (
              <StageSays title="The cut list did not load">
                <p className="text-[14px] leading-5 text-ink-soft">{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </StageSays>
            ) : (
              <StageWaiting title="Getting the sheet ready" doing="Laying the pieces out" />
            )}
          </div>
        </div>
      </StageColumn>

      <MakeAside failed={failed} picture={saw?.kind ?? "table-saw"}
        header={!saw ? null : !saw.name ? <Named name="Your saw">Not known yet</Named> : (
          <Named name={saw.name}>
            {saw.takes ? <>Cuts up to <span className="mx-0.5"><Value inline label="Widest cut" value={saw.takes} busy={busy} onSize={(size) => setSize({ kind: "rip", size: united(size, sizes!.unit) })} /></span> wide</> : null}
          </Named>
        )}
        footer={failed ? (
          <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
        ) : refused ? (
          onAsk ? <Button variant="accent" size="md" onClick={() => onAsk(`Fix this so I can cut it: ${refused.join(" ")}`)}>Fix this in the chat</Button> : null
        ) : plan ? (
          <>
            <Button variant="accent" size="md" disabled={busy || drawing} onClick={() => void download()}>{drawing ? "Drawing the pages…" : "Download cut list"}</Button>
            <div className="flex items-center px-1 pt-[9px]"><PaperPick paper={paper} onPaper={setPaper} /></div>
          </>
        ) : null}>
        {asks ? (
          <section aria-label="Your saw" className={section}>
            <WhichSaw busy={busy} onSize={setSize} />
            {answer}
          </section>
        ) : null}
        {widest ? <section aria-label="Your saw" className={section}><WidestCut unit={plan!.unit} busy={busy} onSize={setSize} /></section> : null}
        {said && (failed || !sizes) ? <section className={section}>{answer}</section> : null}
        <PieceList title={`${refused ? "" : "Cut "}${counted(panels.reduce((sum, p) => sum + p.count, 0))}`} unit={plan && !waiting ? plan.unit : null} picked={picked} onPick={pick}
          rows={panels.map((p) => ({
            key: p.letter, letter: p.letter, name: p.name, count: p.count, about: waiting ? "" : p.size,
            exact: p.size ? `${p.size} ${sizes?.unit ?? ""}` : undefined, elsewhere: elsewhereOf(p.letter), 
            // With a plan, each sheet is one material, and the pieces that aren't on this one say where they are.
            from: !plan && materials > 1 ? p.material : undefined,
          }))}>
          {sheet?.notes.map((why) => <Warning key={why} className="pt-[9px]">{curly(why)}</Warning>)}
        </PieceList>
        {refused && !failed ? (
          <section aria-label="No cut list yet" className={section}>
            <h2 className={clsx(heading, "pb-[5px]")}>No cut list yet</h2>
            {refused.map((why) => <Warning key={why} className="pt-[9px]">{curly(why)}</Warning>)}
          </section>
        ) : null}
        {sizes && !failed ? stocks.map((stock) => (
          <Material key={`${stock.material} ${stock.thick}`} sizes={sizes} stock={stock} saw={saw?.name ?? null} quiet={asks} refused={!!refused} busy={busy} stale={waiting} onSize={setSize}>
            {stock === stocks.at(-1) ? <>{order.length ? null : elsewhere}{asks ? null : answer}</> : null}
          </Material>
        )) : null}
        {order.length && !failed ? (
          <section aria-label="At the saw" className={section}>
            <h2 className={clsx(heading, "pb-[5px]")}>At the saw{several ? `, for ${sheet!.thing ?? "sheet"} ${sheet!.number}` : ""}</h2>
            <Steps rows={order} />
            {elsewhere}
          </section>
        ) : null}
        <AlsoNeeded part={part} making={making} onCopy={onCopy} hardware={hardware} savedHardware={savedHardware} onManageHardware={onManageHardware} about={about} />
      </MakeAside>
    </>
  )
}
