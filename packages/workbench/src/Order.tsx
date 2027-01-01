import clsx from "clsx"
import { useRef, useState, type ReactNode } from "react"
import { Button, Icon, StageBuilding, StageColumn, StageWaiting, ViewerIsland, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { absolute, exportOrder, fetchOrder, type Making, type OrderPiece, type Part } from "./api"
import { AlsoNeeded, MakeAside, Named, PaperPick, PieceList, StageSays, Steps, Warning, curly, focus, heading, many, section, soft, usePaper, type MakeProps } from "./MakeParts"
import { useChecked } from "./sizes"

const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const SERVICES = [{ name: "SendCutSend", url: "https://sendcutsend.com" }, { name: "OSH Cut", url: "https://www.oshcut.com" }]
type Answer = NonNullable<OrderPiece["answers"]>[number]

export const orderRows = (making: Making | null) => making?.rows.filter((one) => one.how === "ordered") ?? []

/** The checks on each ordered piece. */
export const useOrder = (part: Part, values: Params, on: boolean) => useChecked(part, values, on, fetchOrder, "The checks did not load.")

/** One answer: what is so in a few words, and what goes with it. What nobody checked is said as loudly as a check. */
function Told({ icon, title, children }: { icon: "check" | "warning" | "not-checked"; title: string; children?: ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-[13px] leading-[18px]">
      <Icon name={icon} className={clsx("mt-[3px] shrink-0", { check: "text-pass", warning: "text-warn", "not-checked": "text-muted" }[icon])} />
      <div className="min-w-0 flex-1">
        <h3 className="font-medium text-ink">{title}</h3>
        {children ? <p className="text-ink-soft">{children}</p> : null}
      </div>
    </li>
  )
}

const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0])
/** "2026-12-23" the way the person writes a day. */
const day = (read: string) => {
  const [year, month, on] = read.split("-").map(Number)
  return new Date(year, month - 1, on).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
}
const small = (text: string) => text.replace(/^[A-Z](?![A-Z\d])/, (c) => c.toLowerCase())

/** What the checks came to for every piece together. A line that isn't about all of them names the ones it is about. */
function answers(pieces: OrderPiece[], one: boolean) {
  const all = pieces.flatMap((piece) => (piece.answers ?? []).map((answer) => ({ ...answer, text: curly(answer.text), piece: piece.name })))
  // Nobody else has it either, so this is something to put right and not a matter of picking a service.
  const nowhere = (piece: string) => !all.some((answer) => answer.piece === piece && answer.is === "fits")
  const groups = new Map<string, Answer & { pieces: string[]; nowhere: boolean }>()
  for (const { piece, ...answer } of all) {
    const key = `${answer.is} ${answer.service} ${answer.text} ${nowhere(piece)}`
    const group = groups.get(key)
    if (group) group.pieces.push(piece)
    else groups.set(key, { ...answer, pieces: [piece], nowhere: nowhere(piece) })
  }
  // What fits does so whatever else is true of the piece.
  const of = (kind: Answer["is"]) => [...groups.values()].filter((group) => group.is === kind)
  const named = (title: string, { pieces: about }: { pieces: string[] }, joint = ": ") => (one || about.length === pieces.length ? title : `${title}${joint}${list(about)}`)
  return {
    fix: [
      ...of("thickness").map((group) => ({ title: named("Check the thickness", group), text: group.text })),
      ...of("wrong").map((group) => ({ title: named(`Outside ${group.service}’s limits`, group), text: group.text })),
      ...of("unlisted").filter((group) => group.nowhere).map((group) => ({ title: named(`Not on ${group.service}’s list`, group), text: group.text })),
    ],
    fits: of("fits").map((group) => named(`Inside ${group.service}’s limits`, group)),
    unlisted: of("unlisted").filter((group) => !group.nowhere).map((group) => ({ title: named(`Not on ${group.service}’s list`, group), text: group.text })),
    unknown: of("unknown").map((group) => ({ title: named("Not checked", group, ", on "), text: `${group.text} ${group.service} doesn’t publish a limit.` })),
    noLimits: of("no_limits").map((group) => ({ title: `nurb has no limits for ${group.text}` })),
    /** Is there any service with limits for any of it? */
    some: all.some((answer) => answer.is !== "no_limits" && answer.is !== "thickness"),
    /** Did any piece get as far as its shape? A material or a thickness nobody lists ends it before that. */
    shape: all.some((answer) => answer.is === "fits" || answer.is === "wrong"),
    /** The services that at least one piece is inside the limits of. */
    services: SERVICES.filter(({ name }) => all.some((answer) => answer.is === "fits" && answer.service === name)),
  }
}

/** Make, for what a cutting service makes: the pieces lying flat, beside what was checked, a page to try them on
 *  paper, what to do on the service's site, and the files. nurb places no order and says no price. */
export default function OrderView({ ref, part, making, values, building, order, alone, tabs, hardware, savedHardware, onManageHardware, about, notices, save, onAsk, onOpenLink, onCopy, onDesign }: Omit<MakeProps, "shown" | "onApply"> & {
  order: ReturnType<typeof useOrder>
  /** No sheet has the list of what else the job takes, so it is here. */
  alone: boolean
}) {
  const { found, error, busy, refresh } = order
  const free = useRef<HTMLDivElement>(null)
  const covers = useRef([])
  const [picked, pick] = useState<string | null>(null)
  const [writing, setWriting] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [paper, setPaper] = usePaper(found?.unit)
  const failed = part.build?.status === "error"
  // Checks for the shape before this one are not checks of this one.
  const waiting = busy || building || !!part.build?.checking
  const now = !waiting && found ? found : null
  const pieces: OrderPiece[] = now?.pieces ?? orderRows(making).map((row) => ({ name: row.name, count: row.count, material: row.material ?? "" }))
  const ready = now?.pieces.filter((piece) => piece.size) ?? []
  const refused = now?.pieces.filter((piece) => piece.refused) ?? []
  const one = pieces.length === 1
  const told = answers(ready, one)
  const unit = now?.unit === "in" ? "inches" : "mm"
  const from = (piece: OrderPiece) => (piece.thick ? `${piece.material}, ${piece.thick}` : piece.material)
  const materials = new Set(ready.map(from)).size
  const glb = found?.glb_url ?? null
  const read = ready[0]?.read_on

  const run = async (setBusy: (busy: boolean) => void, title: string, work: () => Promise<string>) => {
    const id = `order-${part.id}-${Date.now()}`
    setBusy(true)
    activity({ id, title, tone: "working" })
    try {
      activity({ id, title, detail: await work(), tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The file did not finish."), tone: "fail" })
      refresh()
    } finally {
      setBusy(false)
    }
  }
  const files = ready.length > 1 ? `${ready.length} DXF files` : "DXF"
  const download = () => run(setWriting, ready.length > 1 ? `Writing ${files}` : `Writing the file for ${ready[0].name}`, async () => {
    // All of them first, so nobody is left with some of a design that changed meanwhile.
    const written = await Promise.all(ready.map((piece) => exportOrder(part.id, values, { name: piece.name })))
    const where: string[] = []
    for (const { blob, filename } of written) where.push(((await save(filename, blob)) as string | undefined) ?? "")
    if (written.length === 1) return where[0] ? `Saved to ${where[0]}` : `Saved ${written[0].filename}`
    return `Saved ${written.map(({ filename }) => filename).join(", ")}`
  })
  const onPaper = () => run(setDrawing, ready.length > 1 ? "Drawing the pieces at true size" : `Drawing ${ready[0].name} at true size`, async () => {
    const { blob, filename, left } = await exportOrder(part.id, values, { name: ready.length > 1 ? undefined : ready[0].name, paper })
    const where = await save(filename, blob)
    return `${where ? `Saved to ${where}` : `Saved ${filename}`}${left ? `. ${left}` : ""}`
  })

  const goTo = (
    <>
      {told.services.map(({ name, url }, i) => (
        <span key={name}>
          {i ? ", " : ""}
          <a href={url} target="_blank" rel="noreferrer" className={clsx("rounded-[2px] whitespace-nowrap font-medium text-ink underline decoration-1 underline-offset-4 hover:decoration-2", focus)}
            onClick={(e) => {
              if (!onOpenLink) return
              e.preventDefault()
              onOpenLink(url)
            }}>{name}</a>
        </span>
      ))}
      {told.services.length ? " or another service" : "a service that can cut it"}
    </>
  )
  const all = ready.length === 2 ? "both DXF files" : `all ${ready.length} DXF files`
  const steps: [string, ReactNode][] = ready.length ? [
    ...(told.some ? [["Go to", goTo] as [string, ReactNode]] : []),
    ["Upload", `${ready.length > 1 ? all : "the DXF"}, in ${unit}`],
    ...(materials > 1 ? ready.map((piece): [string, ReactNode] => [piece.name, `${from(piece)}, ×${piece.count}\n${piece.size}`]) : [["Pick", from(ready[0])] as [string, ReactNode]]),
    ...(materials < 2 && (ready.length > 1 || ready[0].count > 1) ? [["How many", ready.length > 1 ? ready.map((piece) => `${piece.name} ×${piece.count}`).join(", ") : ready[0].count] as [string, ReactNode]] : []),
    ...(materials < 2 ? [["Check the size", ready.length > 1 ? ready.map((piece) => `${piece.name} ${piece.size}`).join("\n") : ready[0].size] as [string, ReactNode]] : []),
  ] : []
  const fix = (about: OrderPiece[]) => onAsk?.(about.map((piece) => `Fix ${piece.name} so I can order it. ${piece.refused}`).join(" "))

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={(el) => {
          free.current = el
          if (typeof ref === "function") ref(el)
          else if (ref) ref.current = el
        }} data-testid="order-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          {glb ? (
            <div className="fixed inset-0 z-0">
              <ViewerIsland key={part.id} free={free} covers={covers.current} glbUrl={absolute(glb)} floorGrid={false} viewCube onPiece={(piece) => pick(piece?.part ?? null)}
                className={clsx("transition-opacity duration-300", waiting && "opacity-45")} />
            </div>
          ) : error ? (
            <StageSays title="The checks did not load"><p className="text-[14px] leading-5 text-ink-soft">{error}</p></StageSays>
          ) : (
            <StageWaiting title="Getting the pieces ready" doing="Checking them" />
          )}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center gap-2 *:pointer-events-auto">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!glb && waiting} label={building ? undefined : "Checking the pieces"} /></div>
        </div>
      </StageColumn>

      <MakeAside failed={failed} picture="cutting-service"
        header={<Named name="A cutting service">You order and pay on their site</Named>}
        footer={failed ? (
          <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
        ) : refused.length && !ready.length ? (
          onAsk ? <Button variant="accent" size="md" onClick={() => fix(refused)}>Fix this in the chat</Button> : null
        ) : (
          <Button variant="accent" size="md" disabled={!ready.length || writing} onClick={() => void download()}>{writing ? (ready.length > 1 ? "Writing the files…" : "Writing the file…") : `Download ${ready.length ? files : one ? "DXF" : "DXF files"}`}</Button>
        )}>
        <PieceList title={`Order ${many(pieces.reduce((sum, piece) => sum + piece.count, 0))}`} unit={ready.length ? now!.unit : null} picked={picked} onPick={pick}
          rows={pieces.map((piece) => ({ key: piece.name, name: piece.name, count: piece.count, about: piece.about ?? "", exact: piece.size, from: from(piece) }))}>
          {ready.flatMap((piece) => (piece.notes ?? []).map((note) => <Warning key={piece.name + note} className="pt-[9px]">{one ? curly(note) : `${piece.name}: ${curly(note)}`}</Warning>))}
        </PieceList>
        {failed ? null : (
          <>
            {refused.length ? (
              <section aria-label="No file yet" className={section}>
                <h2 className={clsx(heading, "pb-[5px]")}>No file yet</h2>
                <ul className="flex flex-col gap-2 pt-1">
                  {refused.map((piece) => {
                    const why = piece.short ? (one ? piece.short : `${piece.name}: ${small(piece.short)}`) : one ? "nurb can’t make one" : piece.name
                    return <Told key={piece.name} icon="warning" title={why}>{curly(piece.refused!)}</Told>
                  })}
                </ul>
                {ready.length && onAsk ? <Button className="mt-[9px] h-8 px-[13px]" onClick={() => fix(refused)}>Fix this in the chat</Button> : null}
              </section>
            ) : null}
            {ready.length || !refused.length ? (
              <section aria-label="Checks" className={section}>
                <h2 className={clsx(heading, "pb-[5px]")}>{ready.length ? (told.some ? "Checked for you" : "Nothing is checked") : error && !waiting ? "Not checked" : "Checked for you"}</h2>
                {ready.length ? (
                  <>
                    {told.some && read ? <p className={soft}>{told.shape ? "Shape, size and thickness" : "Only the material and thickness"}, against the limits nurb read on {day(read)}. Their sites check again.</p> : null}
                    {told.fix.length ? (
                      <div className="pt-[9px] pb-1">
                        <div className="-mx-2 flex flex-col gap-2.5 rounded-[6px] bg-raised p-3">
                          {told.fix.map(({ title, text }) => (
                            <div key={title + text} className="flex flex-col gap-0.5">
                              <h3 className={heading}>{title}</h3>
                              <p className={soft}>{text}</p>
                            </div>
                          ))}
                          {onAsk ? <Button className="h-8 self-start px-[13px]" onClick={() => onAsk(`Change ${list([...new Set(ready.filter((piece) => piece.wrong?.length).map((piece) => piece.name))])} so a cutting service can make it. ${told.fix.map(({ text }) => text).join(" ")}`)}>Fix this in the chat</Button> : null}
                        </div>
                      </div>
                    ) : null}
                    <ul className={clsx("flex flex-col gap-2 empty:hidden", told.some ? "pt-2" : "pt-1")}>
                      {told.fits.map((title) => <Told key={title} icon="check" title={title} />)}
                      {told.unlisted.map(({ title, text }) => <Told key={title + text} icon="warning" title={title}>{text}</Told>)}
                      {told.noLimits.map(({ title }) => <Told key={title} icon="warning" title={title}>Ask the service you choose if it can cut this before you order.</Told>)}
                      {told.unknown.map(({ title, text }) => <Told key={title} icon="not-checked" title={title}>{text}</Told>)}
                    </ul>
                  </>
                ) : error && !waiting ? (
                  <>
                    <ul className="pt-1"><Told icon="warning" title="The checks did not load">Load them before you order.</Told></ul>
                    <Button className="mt-3 h-8 px-[13px]" onClick={refresh}>Try again</Button>
                  </>
                ) : (
                  <p role="status" className="pt-1 text-[13px] leading-[18px] text-muted">Checking {one ? "it" : "them"}…</p>
                )}
              </section>
            ) : null}
            {ready.length ? (
              <>
                <section aria-label="Try on paper" className={section}>
                  <h2 className={clsx(heading, "pb-[5px]")}>Try {ready.length > 1 ? "them" : "it"} on paper first</h2>
                  <p className={soft}>Lay {ready.length > 1 ? "true-size prints" : "a true-size print"} on the real thing.</p>
                  <div className="flex items-center gap-3 pt-[9px]">
                    <Button className="h-8 px-[11px]" disabled={drawing} onClick={() => void onPaper()}>{drawing ? "Drawing…" : "Print on paper"}</Button>
                    <PaperPick paper={paper} onPaper={setPaper} />
                  </div>
                </section>
                <section aria-label="On their site" className={section}>
                  <h2 className={clsx(heading, "pb-[5px]")}>On their site</h2>
                  <Steps rows={steps} />
                </section>
              </>
            ) : null}
          </>
        )}
        {alone ? <AlsoNeeded part={part} making={making} onCopy={onCopy} hardware={hardware} savedHardware={savedHardware} onManageHardware={onManageHardware} about={about} /> : null}
      </MakeAside>
    </>
  )
}
