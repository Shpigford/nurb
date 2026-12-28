import clsx from "clsx"
import { useCallback, useEffect, useState, type ReactNode, type Ref } from "react"
import { Button, Icon, useIsDark, type Params } from "@nurb/ui"
import { absolute, fetchOwnBoard, orderedOwnBoard, saveOwnBoard, type OwnBoard, type Part } from "./api"

type Color = "green" | "purple"
type Which = "front" | "back" | "missing" | "now" | "before"
/** Where somebody is once the file is saved: picking a company, on its page, comparing pictures, or just back at a board they ordered. */
type Place = { at: "pick" | "company" | "compare" | "back"; company?: string; /** Where the file lies on this computer. */ path?: string }

/** Times, prices and tax hold for the US only. Everybody else gets the names. */
const inUs = () => /-US\b/.test(navigator.language)
const inches = (mm: number) => (mm / 25.4).toFixed(2)
const mm = (value: number) => String(Math.round(value * 100) / 100)
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const listed = (names: string[]) => names.join(", ")

const keptAt = (partId: string, number: number) => `nurb.board.${partId}.${number}`
function kept(partId: string, number: number): Place {
  try {
    return { at: "pick", ...(JSON.parse(localStorage.getItem(keptAt(partId, number)) ?? "{}") as Partial<Place>) }
  } catch {
    return { at: "pick" }
  }
}

const Title = ({ children }: { children: ReactNode }) => <h3 className="text-[15px] leading-5 font-semibold text-pretty text-ink">{children}</h3>
const Small = ({ children, className }: { children: ReactNode; className?: string }) => <p className={clsx("text-[13px] leading-[18px] text-pretty text-ink-soft", className)}>{children}</p>

/** A row of sockets and a row of pins from the side, as somebody finds them in a bag. */
function Sockets({ x }: { x: number }) {
  const at = Array.from({ length: 20 }, (_, i) => 6.2 * (i + 0.5))
  return (
    <g transform={`translate(${x} 13)`}>
      <rect width={124} height={20} rx={1.5} fill="#20252c" className="stroke-black dark:stroke-[#7c8798]" strokeWidth={0.8} />
      <path d={at.map((v) => `M${v} 20v9`).join("")} stroke="#c39a3a" strokeWidth={1.6} />
      <path d={at.map((v) => `M${v - 1.4} 3.5h2.8`).join("")} stroke="#8b97a6" strokeWidth={1.8} />
    </g>
  )
}

function Pins({ x, many }: { x: number; many: number }) {
  const at = Array.from({ length: many }, (_, i) => 6.2 * (i + 0.5))
  return (
    <g transform={`translate(${x} 13)`}>
      <path d={at.map((v) => `M${v} -13V21`).join("")} stroke="#c39a3a" strokeWidth={1.7} />
      <rect y={4} width={6.2 * many} height={7} rx={1} fill="#20252c" className="stroke-black dark:stroke-[#7c8798]" strokeWidth={0.8} />
    </g>
  )
}

function ToBuy({ pins, wires = [] }: { pins: number[]; /** What is soldered in by its own wires. */ wires?: string[] }) {
  let x = 0
  const drawn = pins.map((many) => ((x += 6.2 * many + 14), { many, x: x - 6.2 * many - 14 }))
  const kinds = [...new Set(pins)].map((many) => `${count(pins.filter((n) => n === many).length, "row")} of ${many} pins`)
  return (
    <div className="shrink-0 border-t border-line-soft pt-3">
      <Title>The board comes bare. You buy these and solder them on:</Title>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pr-4">
        <figure>
          <svg aria-hidden width={262} height={43}><Sockets x={1} /><Sockets x={137} /></svg>
          <figcaption className="text-[13px] leading-[18px] text-ink-soft">2 rows of 20 sockets, for the Pico</figcaption>
        </figure>
        {pins.length ? <figure>
          <svg aria-hidden width={x} height={43}>{drawn.map((it) => <Pins key={it.x} x={it.x + 1} many={it.many} />)}</svg>
          <figcaption className="text-[13px] leading-[18px] text-ink-soft">{listed(kinds)}</figcaption>
        </figure> : null}
      </div>
      {wires.length ? <p className="mt-3 text-[13px] leading-[18px] text-ink-soft">{`${wires.length > 1 ? `${listed(wires.slice(0, -1))} and ${wires[wires.length - 1]}` : wires[0]}: the wires go straight into the board.`}</p> : null}
    </div>
  )
}

const line = "absolute border-ink-soft"

/** The board as large as its room, with its two sizes. `ends` is where the board before it ended, to the right or at the top. */
function Measured({ src, size: [w, h], alt, ends }: { src: string; size: [number, number]; alt: string; ends?: [number, number] }) {
  const wider = ends && ends[0] < w, higher = ends && ends[1] < h
  const label = "absolute text-[13px] leading-[18px] font-semibold whitespace-nowrap text-ink"
  return (
    <div className="@container-[size] flex min-h-[200px] flex-1 items-center justify-center">
      <div className="relative mr-14 mb-9" style={{ aspectRatio: `${w} / ${h}`, width: `min(${ends ? 520 : 450}px, 100cqw - 76px, (100cqh - ${ends ? 80 : 44}px) * ${w / h})` }}>
        <img src={src} alt={alt} className="size-full" />
        <span aria-hidden className={clsx(line, "inset-x-0 -bottom-[18px] h-2.5 border-x")} /><span aria-hidden className={clsx(line, "inset-x-0 -bottom-[13px] border-t")} />
        <span aria-hidden className={clsx(line, "inset-y-0 -right-[18px] w-2.5 border-y")} /><span aria-hidden className={clsx(line, "inset-y-0 -right-[13px] border-l")} />
        <span className={clsx(label, "top-full left-1/2 mt-5 -translate-x-1/2")}>{mm(w)} mm</span>
        <span className={clsx(label, "top-1/2 left-full ml-6 -translate-y-1/2")}>{mm(h)} mm</span>
        {wider ? (
          <>
            <span className={clsx(label, "bottom-full mb-2.5 -translate-x-1/2")} style={{ left: `${(100 * ends[0]) / w}%` }}>The {mm(ends[0])} mm board ends here</span>
            <span aria-hidden className="absolute -inset-y-2 border-l-[3px] border-dashed border-[#15181c]" style={{ left: `${(100 * ends[0]) / w}%` }} />
          </>
        ) : higher ? (
          <>
            <span className={clsx(label, "bottom-full left-1/2 mb-2.5 -translate-x-1/2")}>The {mm(ends[1])} mm board ends at the line</span>
            <span aria-hidden className="absolute -inset-x-2 border-t-[3px] border-dashed border-[#15181c]" style={{ top: `${(100 * (h - ends[1])) / h}%` }} />
          </>
        ) : null}
      </div>
    </div>
  )
}

function File({ name, note, children }: { name: string; note?: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-3.5 gap-y-2 rounded-content border border-line py-2 pr-3 pl-3.5">
      <Icon name="file" className="size-5 shrink-0 text-ink" />
      <div className="min-w-36 flex-1">
        <p className="text-[14px] leading-[19px] font-semibold break-all text-ink">{name}</p>
        {note ? <p className="text-[12px] leading-4 text-muted">{note}</p> : null}
      </div>
      {children}
    </div>
  )
}

function Envelope({ src, size: [w, h] }: { src: string; size: [number, number] }) {
  const s = Math.min(198 / w, 152 / h)
  return (
    <svg role="img" aria-label="Your board in its envelope" viewBox="-6 -14 342 272" className="min-h-[160px] w-full flex-1">
      <g transform="rotate(-6 165 125)" strokeWidth={2} stroke="#a87c30" strokeLinejoin="round">
        <image href={src} x={165 - (w * s) / 2} y={4} width={w * s} height={h * s} />
        <path d="M20 96H310V232a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8Z" fill="#e2b567" />
        <path d="M20 96L165 178L310 96" fill="#d2a24f" />
      </g>
    </svg>
  )
}

const Thing = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <li className="flex items-center gap-3.5 py-3.5">
    <div className="flex-1"><Title>{title}</Title><Small>{text}</Small></div>
    {children}
  </li>
)

export interface OwnBoardStep {
  body: ReactNode
  button?: ReactNode
  first: { title: string; more: string; back?: ReactNode }
}

/**
 * The step in which somebody orders the circuit board of their design: the file, a company, the look at its page, and the
 * wait for the mail. One screen after the other, all in the same step. Null until nurb said what the board is.
 */
export function useOwnBoard({ part, values, on, onKeepFile, onShowFile, onOpenLink, onAsk, onMake, onShopping }: {
  part: Part
  values: Params
  /** Whether the design has such a step. */
  on: boolean
  /** Puts the ZIP on this computer, and says where when it knows. */
  onKeepFile: (filename: string, blob: Blob) => Promise<string | void>
  onShowFile?: (path: string) => void
  onOpenLink?: (url: string) => void
  /** Writes a message in the chat for the person to send. */
  onAsk?: (text: string) => void
  onMake?: () => void
  onShopping?: () => void
}): { /** The step in which it is ordered. */ order: (next: () => void, button: Ref<HTMLButtonElement>) => OwnBoardStep; /** What its company makes it in. */ color: Color; /** Whether the design has changed since they saved or ordered a board, so what follows is about another one. */ older: boolean; /** Under the first step after the mail. */ fits: ReactNode } | null {
  const dark = useIsDark()
  const [board, setBoard] = useState<OwnBoard | null>(null)
  const [place, setPlace] = useState<Place>({ at: "pick" })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sent = JSON.stringify(values)
  const read = useCallback(async (still: () => boolean = () => true) => {
    const now = await fetchOwnBoard(part.id, values)
    if (!still()) return
    if (now.number) setPlace(kept(part.id, now.number))
    setBoard(now)
  }, [part.id, sent])
  useEffect(() => {
    if (!on) return
    let live = true
    setError(null)
    read(() => live).catch((failure: Error) => live && setError(failure.message))
    return () => void (live = false)
  }, [part.build?.id, read, on])
  if (!on) return null

  const go = (to: Partial<Place>) => {
    setError(null)
    setPlace((was) => {
      const now = { ...was, ...to }
      try {
        if (board?.number) localStorage.setItem(keptAt(part.id, board.number), JSON.stringify(now))
      } catch {
        // It starts with the companies next time.
      }
      return now
    })
  }
  const act = async (work: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await work()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That didn’t work. Try it again.")
    } finally {
      setBusy(false)
    }
  }

  const bought = board?.ordered || (board?.saved ? place.company : undefined)
  const order = (next: () => void, button: Ref<HTMLButtonElement>): OwnBoardStep => {
    const said = (title: string, more: string, body: ReactNode, right?: ReactNode, back?: ReactNode): OwnBoardStep => ({
      first: { title, more, back },
      body: (
        <div className="flex min-h-0 flex-1 flex-col gap-5">
          {error ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{error}</p> : null}
          {body}
        </div>
      ),
      // Without one of its own there is nothing to go on to yet.
      button: right ?? <span className="min-w-20" />,
    })
    if (!board) return said("Order your board.", error ? "" : "nurb is laying it out.", error ? <Button className="self-start" onClick={() => void act(() => read())}>Try again</Button> : <span role="status" aria-label="Laying out the board" className="m-auto size-4 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />)

    const us = inUs()
    const picture = (which: Which, color: Color = "green", raised = false) => `${absolute(board.pictures)}/${which}.png?w=640&h=480&color=${color}&theme=${dark ? "dark" : "light"}${raised ? "&on=raised" : ""}&n=${board.number ?? 0}`
    const [w, h] = board.size

    if (board.refused) {
      const { size, why, part: place } = board.refused
      const keep = (variant: "outline" | "ink") => onAsk ? <Button ref={variant === "ink" ? button : undefined} variant={variant} size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk("Leave out the circuit board, and keep the loose wires.")}>Keep the wires</Button> : null
      if (!size) return said("This one keeps its wires.", why, <div className="flex-1" />, keep("ink"))
      const [more, was, will] = size[0] > w && size[1] > h ? [null, `${mm(w)} × ${mm(h)} mm`, `${mm(size[0])} × ${mm(size[1])} mm`] : size[0] > w ? [size[0] - w, `${mm(w)} mm`, `${mm(size[0])} mm`] : [size[1] - h, `${mm(h)} mm`, `${mm(size[1])} mm`]
      return said(more ? `The board needs ${mm(more)} mm more.` : "The board needs to be larger.", `On ${was} there’s no room for ${place ? `the ${place.toLowerCase()}` : "everything"}. With ${will} it fits, and the box grows too.`,
        <Measured src={picture("front")} size={size} alt="The larger board from above" ends={[w, h]} />,
        <div className="flex gap-2">
          {keep("outline")}
          {onAsk ? <Button ref={button} variant="ink" size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk(`Make the circuit board ${mm(size[0])} × ${mm(size[1])} mm, and the box to fit it.`)}>Make it larger</Button> : null}
        </div>)
    }

    const number = board.number!, file = board.file!, makers = board.makers!
    const save = () => act(async () => {
      const { blob, filename } = await saveOwnBoard(part.id, values)
      const path = (await onKeepFile(filename, blob)) || undefined
      try {
        localStorage.setItem(keptAt(part.id, number), JSON.stringify({ at: "pick", path }))
      } catch {
        // Then the step can't show where it is.
      }
      await read()
    })
    const colorOf = (name?: string | null): Color => makers.find((maker) => maker.name === name)?.color ?? "green"
    const alt = `Your board from above, with ${listed(board.words!)}`

    if (board.ordered !== null && board.ordered !== undefined && place.at === "back") {
      return said("Back to the board you ordered.", "The design is the way it was when you saved its file.", (
        <figure className="my-auto flex flex-col items-center gap-0.5 text-center">
          <div className="mb-3 flex w-full justify-center rounded-content bg-raised p-3.5"><img src={picture("front", colorOf(board.ordered), true)} alt={alt} className="max-h-[300px] max-w-full object-contain" /></div>
          <Title>{`Board ${number}${board.ordered ? `, from ${board.ordered}` : ""}`}</Title>
          <Small>The number is printed on it, at the bottom.</Small>
        </figure>
      ), <Button ref={button} variant="ink" size="md" className="min-w-20" onClick={() => {
        go({ at: "company" })
        next()
      }}>Next</Button>)
    }

    if (board.ordered !== null && board.ordered !== undefined) {
      return said("Now you wait for the mail.", "Two things you can do until your board is here.", (
        <>
          <Envelope src={picture("front", colorOf(board.ordered || place.company))} size={board.size} />
          <ul className="shrink-0 divide-y divide-line-soft">
            <Thing title="Print the box." text="It’s ready before the mail comes.">{onMake ? <Button size="md" onClick={onMake}>Open Make</Button> : null}</Thing>
            <Thing title={board.pins?.length ? "Get the sockets and the pins." : "Get the sockets."} text="The company sends only the bare board.">{onShopping ? <Button size="md" onClick={onShopping}>Shopping list</Button> : null}</Thing>
          </ul>
        </>
      ), <Button ref={button} variant="ink" size="md" onClick={next}>It’s here</Button>)
    }

    if (!board.saved && board.before) {
      const before = board.before
      const Side = ({ src, alt, title, text, name }: { src: string; alt: string; title: string; text: string; name: string }) => (
        <li className="flex min-w-0 flex-1 flex-col items-center gap-0.5 text-center">
          <div className="mb-3 w-full rounded-content bg-raised p-3.5"><img src={src} alt={alt} className="mx-auto max-h-[240px] w-full object-contain" /></div>
          <Title>{title}</Title>
          <Small>{text}</Small>
          <p className="text-[13px] leading-[18px] font-semibold break-all text-ink">{name}</p>
        </li>
      )
      return said("Your saved file is of an older board.", before.ordered ? `Board ${before.number} is on its way. Go back to it, or save the new one and order that too.` : `Save the new one, or go back to board ${before.number} if you already ordered it.`, (
        <ul className="my-auto flex gap-3">
          <Side src={picture("before", "green", true)} alt={`Board ${before.number} from above`} title={`Board ${before.number}, ${before.ordered ? "ordered" : "saved"}`} text={before.said} name={before.file} />
          <Side src={picture("now", "green", true)} alt={`Board ${number} from above`} title={`Board ${number}, now`} text={before.now} name={file} />
        </ul>
      ), (
        <div className="flex gap-2">
          <Button size="md" disabled={busy} onClick={() => void act(async () => {
            const was = kept(part.id, before.number)
            await orderedOwnBoard(part.id, { number: before.number, maker: was.company ?? "", back: true })
            try {
              localStorage.setItem(keptAt(part.id, before.number), JSON.stringify({ ...was, at: "back" }))
            } catch {
              // Then it goes straight on to the wait for the mail.
            }
            await read()
          })}>{`Go back to board ${before.number}`}</Button>
          <Button ref={button} variant="accent" size="md" disabled={busy} onClick={() => void save()}>Save the new files</Button>
        </div>
      ))
    }

    if (!board.saved) {
      return said("Order your board.", us ? "A company makes it from one file. It comes by mail in one to three weeks." : "A company makes it from one file. It comes by mail.", (
        <>
          <Measured src={picture("front")} size={board.size} alt={alt} />
          <ToBuy pins={board.pins!} wires={board.wires} />
        </>
      ), <Button ref={button} variant="accent" size="md" disabled={busy} onClick={() => void save()}>{busy ? "Checking the files…" : "Save the board files"}</Button>)
    }

    // Two files with one name lie beside each other in Downloads, and this is the one that was written last.
    const name = place.path?.split(/[\\/]/).pop() ?? file
    const zip = (
      <File name={name} note={place.path ? "In your Downloads" : undefined}>
        {place.path && onShowFile ? <Button size="md" onClick={() => onShowFile(place.path!)}>Show it</Button> : <Button size="md" disabled={busy} onClick={() => void save()}>Save it again</Button>}
      </File>
    )
    const maker = place.at === "pick" ? undefined : makers.find(({ name }) => name === place.company)

    if (!maker) {
      return said("Your board files are saved.", "It’s one ZIP file. Leave it as it is, you don’t have to open it.", (
        <>
          {zip}
          <div className="mt-2 shrink-0"><Title>Now pick a company.</Title><Small>{us ? "Each one makes the same board from this file. Soonest first." : "Each one makes the same board from this file."}</Small></div>
          <ul className="grid shrink-0 grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
            {makers.map((it) => (
              <li key={it.name} className="flex flex-col rounded-content border border-line p-3.5">
                <h4 className="text-[14px] leading-5 font-semibold text-ink">{it.name}</h4>
                {us ? <p className="py-1 text-[20px] leading-6 font-semibold tracking-tight whitespace-nowrap text-ink">{it.us.time}</p> : null}
                <ul className="my-1.5 flex flex-1 flex-col gap-1.5 text-[13px] leading-[18px] text-ink-soft">
                  {[it.count, ...(us ? [it.us.way, it.us.tax, it.us.price] : [])].map((line) => <li key={line}>{line}</li>)}
                </ul>
                <Button size="md" className="mt-2" aria-label={`Open the page of ${it.name}`} onClick={() => {
                  if (onOpenLink) onOpenLink(it.url)
                  else window.open(it.url, "_blank", "noopener")
                  go({ at: "company", company: it.name })
                }}>Open its page</Button>
              </li>
            ))}
          </ul>
        </>
      ))
    }

    if (place.at === "compare") {
      const rows: { which: Which; title: string; text: string; then: string }[] = [
        { which: "front", title: "The same as yours", text: "Outline, holes and words match.", then: "Go on with the size." },
        { which: "back", title: "The back of your board", text: "It says “Solder on this side”.", then: "Look for the other picture." },
        ...(board.missing ? [{ which: "missing" as const, title: "Something is missing", text: `Here it’s “${board.missing}”. Then it was another file.`, then: `Upload ${name} again.` }] : []),
      ]
      return said("Which one is it like?", `Compare the picture on their page with these ${rows.length === 3 ? "three" : "two"}.`, (
        <ul className="flex min-h-0 flex-1 flex-col gap-3">
          {rows.map((row) => (
            <li key={row.which} className="flex min-h-[130px] flex-1 items-center gap-6 max-[1100px]:gap-4">
              <div className="flex h-full w-[46%] shrink-0 items-center justify-center rounded-content bg-raised p-3.5"><img src={picture(row.which, maker.color, true)} alt="" className="max-h-full max-w-full object-contain" /></div>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-[17px] leading-6 font-semibold text-ink">{row.title}</h3>
                <Small>{row.text}</Small>
                <p className="text-[13px] leading-[18px] font-semibold text-pretty text-ink">{row.then}</p>
              </div>
            </li>
          ))}
        </ul>
      ), (
        <div className="flex gap-2">
          {onAsk ? <Button size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk(`The picture on the page of ${maker.name} is like none of these. What can it be? I add a screenshot of their page.`)}>None of these</Button> : null}
          <Button ref={button} variant="ink" size="md" onClick={() => go({ at: "company" })}>It’s the same now</Button>
        </div>
      ), <Button size="md" className="min-w-20" onClick={() => go({ at: "company" })}>Back</Button>)
    }

    const look: [string, ReactNode][] = [
      ["Words", <>{listed(board.words!)}, and “board {number}” at the bottom</>],
      ["Large holes", `${board.corners}, one in each corner`],
      ["Small holes", board.rows!.map((line, i) => <span key={line} className="block">{line}{i < board.rows!.length - 1 ? "," : ""}</span>)],
    ]
    const todo: [ReactNode, ReactNode][] = [
      ["Upload the ZIP.", <div className="pt-2">{zip}</div>],
      ["Compare their picture with this one.", (
        <div className="flex items-center gap-5 pt-2 max-[1100px]:gap-4">
          <img src={picture("front", maker.color)} alt={alt} className="w-[62%] min-w-0 max-w-[400px] object-contain" />
          <dl className="flex min-w-0 flex-1 flex-col gap-3">
            {look.map(([title, text]) => <div key={title}><dt className="text-[13px] leading-[18px] font-semibold text-ink">{title}</dt><dd className="text-[13px] leading-[18px] text-ink-soft">{text}</dd></div>)}
          </dl>
        </div>
      )],
      [`Check the numbers: ${mm(w)} × ${mm(h)} mm, 2 layers, ${board.holes} holes.`, <Small>In inches: {inches(w)} × {inches(h)}. It’s {mm(board.thick!)} mm thick. Leave everything else as it is.</Small>],
      ["Choose how many, and pay.", <Small>{maker.choose}</Small>],
    ]
    return said(`Order at ${maker.name}.`, "Its page is open in your browser. Four things to do there.", (
      <ol className="flex flex-col gap-5">
        {todo.map(([title, text], i) => (
          <li key={i} className="flex">
            <span aria-hidden className="w-[26px] shrink-0 text-[15px] leading-5 font-semibold text-ink tabular-nums">{i + 1}.</span>
            <div className="min-w-0 flex-1"><Title>{title}</Title>{text}</div>
          </li>
        ))}
      </ol>
    ), (
      <div className="flex gap-2">
        <Button size="md" onClick={() => go({ at: "compare" })}>The picture is different</Button>
        <Button ref={button} variant="ink" size="md" disabled={busy} onClick={() => void act(async () => {
          await orderedOwnBoard(part.id, { number, maker: maker.name })
          await read()
        })}>I ordered it</Button>
      </div>
    ), <Button size="md" className="min-w-20" onClick={() => go({ at: "pick" })}>Back</Button>)
  }
  return { order, color: board?.makers?.find((maker) => maker.name === bought)?.color ?? "green", older: !!board?.before && !board.saved, fits: <DoesntFit board={board} maker={bought} onAsk={onAsk} onOpenLink={onOpenLink} /> }
}

const REPORT = "https://github.com/Shpigford/nurb/issues/new"

/** The board is here and is wrong: the chat helps, and nurb hears of it. A board can't be changed any more, but the next one can. */
function DoesntFit({ board, maker, onAsk, onOpenLink }: { board: OwnBoard | null; maker?: string; onAsk?: (text: string) => void; onOpenLink?: (url: string) => void }) {
  const [asked, setAsked] = useState(false)
  if (!board?.number) return null
  const which = `${mm(board.size[0])} × ${mm(board.size[1])} mm, ${board.holes} holes, with ${listed(board.words!)}${maker ? `, made by ${maker}` : ""}`
  const report = `${REPORT}?${new URLSearchParams({ template: "bug_report.yml", surface: "Desktop app", "what-happened": `My circuit board came, and something doesn’t fit.\n\nThe board: ${which}.\n\nWhat doesn’t fit: ` })}`
  return asked ? (
    <div role="status" className="-my-1 flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[14px] leading-5 text-ink-soft">
      {onAsk ? "Say in the chat what doesn’t fit. A photo helps." : "Tell nurb what doesn’t fit."}
      <Button size="md" onClick={() => (onOpenLink ? onOpenLink(report) : window.open(report, "_blank", "noopener"))}>Report it to nurb</Button>
    </div>
  ) : (
    <button type="button" className="-my-1 flex h-9 shrink-0 items-center self-center rounded-sm px-3 text-[14px] leading-5 font-medium text-ink-soft hover:text-ink" onClick={() => {
      setAsked(true)
      onAsk?.(`My circuit board ${board.number} is here, and something doesn’t fit: `)
    }}>Something doesn’t fit</button>
  )
}
