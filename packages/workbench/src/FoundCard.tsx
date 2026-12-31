import { useId, useState, type FormEvent } from "react"
import clsx from "clsx"
import { Button, Icon, useSizeSaid, type FoundProduct, type FoundAnswer, type FoundAsk } from "@nurb/ui"
import { absolute } from "./api"
import { field } from "./ToolFields"

export type AskedFound = FoundAsk & { id: string }
type Row = { id: string; payload?: { type: string } | null }

const of = (payload?: { type: string } | null) => (payload?.type === "found" ? (payload as unknown as FoundAsk) : null)

/** The card that still waits for an answer, if there is one. */
export function askedFound(messages: Row[]): AskedFound | null {
  const row = messages.filter((m) => of(m.payload)?.state === "open").pop()
  return row ? { ...of(row.payload)!, id: row.id } : null
}

/** One that was answered, which stays where it was asked. */
export const settledFound = (payload?: { type: string } | null): payload is FoundAsk & { type: "found" } => ["yes", "different"].includes(of(payload)?.state ?? "")

const PAGE = { maker: "the maker’s page", shop: "a shop", other: "the web" }
const PAGE_ALONE = { maker: "The maker’s page", shop: "Its page in a shop", other: "Its page" }
const frame = "flex w-full flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground"
const focus = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
const link = "underline decoration-line underline-offset-[3px] hover:text-ink hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"

function Head({ icon, children }: { icon: "search" | "check" | "xmark"; children: string }) {
  return (
    <div className="chrome flex h-[30px] shrink-0 items-center gap-2 border-b border-line-soft bg-raised px-3">
      <Icon name={icon} className="shrink-0 text-ink" />
      <span className="text-label text-ink">{children}</span>
    </div>
  )
}

/** Product photos come on white, so that is what is behind them in dark too. */
function Photo({ product, small = false }: { product: FoundProduct; small?: boolean }) {
  const [gone, setGone] = useState(false)
  const box = small ? "size-10 shrink-0 rounded-control border border-line-soft" : "h-[176px] w-full border-b border-line-soft"
  if (!product.photo || gone) return small ? <span aria-hidden="true" className={clsx(box, "bg-raised")} /> : null
  return <img src={absolute(product.photo)} alt={small ? "" : product.name} draggable={false} onError={() => setGone(true)} className={clsx(box, "bg-white object-contain", !small && "p-2")} />
}

function Sizes({ product }: { product: FoundProduct }) {
  const said = useSizeSaid()
  const value = (mm: number[]) => mm.map((one, i) => (i < mm.length - 1 ? said(one).replace(/ ?(mm|in)$/, "") : said(one))).join(" or ") || "Not found"
  return (
    <dl>
      {product.sizes.map((size) => (
        <div key={size.name} className={clsx("border-t border-line-soft px-3 py-2 text-[13px] leading-[18px] first:border-t-0", size.open && "bg-warn-wash")}>
          <div className="flex items-baseline justify-between gap-3 text-ink">
            <dt className="min-w-0">{size.label}</dt>
            <dd className={clsx("shrink-0 font-semibold tabular-nums", size.open && "text-[color-mix(in_oklab,var(--color-warn)_55%,var(--color-ink))]")}>{value(size.mm)}</dd>
          </div>
          <dd className={clsx("text-[12px] leading-[17px]", size.open ? "text-ink-soft" : "text-muted")}>
            {size.link ? <a className={link} href={size.link} target="_blank" rel="noreferrer">{size.note}</a> : size.note}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** `named` when its name stands over it already. */
function Whole({ product, named = false }: { product: FoundProduct; named?: boolean }) {
  return (
    <>
      <Photo key={product.photo} product={product} />
      <div className="flex flex-col gap-px border-b border-line-soft px-3 pt-2.5 pb-2.5 text-[12px] leading-[17px] text-muted">
        {named ? null : <p className="text-[14px] leading-5 font-semibold text-ink">{product.name}</p>}
        <p>{product.about}</p>
        <p className="text-ink-soft"><a className={link} href={product.link} target="_blank" rel="noreferrer">{product.photo ? `Photo from ${PAGE[product.from]}` : PAGE_ALONE[product.from]}</a></p>
      </div>
      <Sizes product={product} />
    </>
  )
}

const Named = ({ product }: { product: FoundProduct }) => (
  <>
    <Photo product={product} small />
    <span className="flex min-w-0 flex-1 flex-col text-left">
      <span className="truncate text-[13px] leading-[18px] font-medium text-ink">{product.name}</span>
      <span className="truncate text-[12px] leading-[17px] text-muted">{product.about}</span>
    </span>
  </>
)

/** What the card leaves behind: which product it is, with its sizes as they are known today one click away. */
export function SettledFound({ ask }: { ask: FoundAsk }) {
  const [open, setOpen] = useState(false)
  const inside = useId()
  const product = ask.products[ask.picked]
  if (ask.state === "different")
    return (
      <div className={frame}>
        <Head icon="xmark">Not quite this one</Head>
        <div className="flex items-center gap-2.5 px-3 py-2"><Named product={product} /></div>
      </div>
    )
  return (
    <div className={frame}>
      <Head icon="check">This is the one</Head>
      <button type="button" aria-expanded={open} aria-controls={inside} onClick={() => setOpen(!open)} className={clsx("flex items-center gap-2.5 px-3 py-2 hover:bg-raised", focus)}>
        <Named product={product} />
        <Icon name="chevron-down" className={clsx("shrink-0 text-muted transition-transform motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      {open ? <div id={inside} className="border-t border-line-soft"><Whole product={product} named /></div> : null}
    </div>
  )
}

// A real product nurb looked up. Without `onAnswer` it only shows the question: a page with no agent has nobody to tell.
export default function FoundCard({ ask, onAnswer, wait = false }: {
  ask: AskedFound | null
  /** Rejects with the sentence to show above the buttons. */
  onAnswer?: (ask: AskedFound, answer: FoundAnswer) => Promise<void>
  /** nurb is still at work, so an answer has to wait. What is typed stays. */
  wait?: boolean
}) {
  return ask ? <Open key={ask.id} ask={ask} onAnswer={onAnswer} wait={wait} /> : null
}

function Open({ ask, onAnswer, wait }: { ask: AskedFound; onAnswer?: (ask: AskedFound, answer: FoundAnswer) => Promise<void>; wait: boolean }) {
  const [picked, setPicked] = useState(0)
  const [telling, setTelling] = useState(false)
  const [text, setText] = useState("")
  const [problem, setProblem] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const busy = sending || wait
  const answer = async (given: FoundAnswer) => {
    if (!onAnswer || busy) return
    setSending(true)
    setProblem(null)
    try {
      await onAnswer(ask, given)
    } catch (e) {
      setProblem((typeof e === "string" ? e : e instanceof Error ? e.message : "") || "That didn’t send. Try again.")
    } finally {
      setSending(false)
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (text.trim()) void answer({ different: text.trim() })
  }
  const others = ask.products.map((product, n) => ({ product, n })).filter(({ n }) => n !== picked)
  return (
    <section aria-label="Is this the one?" className={frame}>
      <Head icon="search">Is this the one?</Head>
      <Whole product={ask.products[picked]} />
      <form onSubmit={submit} className="flex flex-col gap-2 border-t border-line-soft p-3">
        {!onAnswer ? <p className="text-[12px] leading-[17px] text-muted">Tell your agent yes, or what’s different, and it goes on from there.</p> : telling ? (
          <>
            <input autoFocus aria-label="What’s different?" autoComplete="off" maxLength={500} placeholder="What’s different about yours?" value={text} onChange={(event) => setText(event.target.value)} className={clsx(field, "w-full")} />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="ink" disabled={busy || !text.trim()}>Send</Button>
              <Button variant="ghost" disabled={sending} onClick={() => setTelling(false)}>Back</Button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button variant="ink" disabled={busy} onClick={() => void answer({ product: picked })}>Yes, that’s it</Button>
            <Button disabled={sending} onClick={() => setTelling(true)}>Something’s different</Button>
          </div>
        )}
        {problem ? <p role="alert" className="text-[12px] leading-[17px] text-fail">{problem}</p> : null}
        {wait ? <p className="text-[12px] leading-[17px] text-muted">Wait for nurb to finish.</p> : null}
      </form>
      {others.length ? (
        <div className="border-t border-line-soft">
          <p className="px-3 pt-2.5 pb-1 text-[12px] leading-[17px] text-muted">Or is it {others.length > 1 ? "one of these" : "this one"}?</p>
          {others.map(({ product, n }) => (
            <button key={n} type="button" onClick={() => setPicked(n)} className={clsx("flex w-full items-center gap-2.5 px-3 py-2 hover:bg-raised", focus)}><Named product={product} /></button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
