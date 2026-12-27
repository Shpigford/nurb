import clsx from "clsx"
import { createContext, useContext } from "react"
import type { Message, Param, Params, SavedChange } from "@nurb/ui"
import type { Part } from "./api"
import { spokenName } from "./cards"
import { inParts } from "./sharedSizes"
import { inUnit, nameOf, bothSaid, sizeOf } from "./useTypedSizes"

/** The parts as they are now and the way to put a size back, for the lines in the chat. Without one a line only says what changed. */
export const ChangesContext = createContext<Changes | null>(null)

export interface Changes {
  parts: Part[]
  /** The part on the page. Pieces of an assembly share a chat, so anything about another part names it. */
  open?: string
  undo: (part: Part, change: SavedChange) => void
  /** What a part's settings are now, as the page shows them. */
  values: (part: Part) => Params
  /** For a part that is not on the page it answers why it was not saved, or null. The page itself says it for its own. */
  save: (part: Part, param: Param, value: number) => Promise<string | null> | void
  /** Sizes on show that the part does not have. */
  loose: (part: Part) => string[]
  /** Bring a saved size of a part up on the page. */
  show?: (part: Part, size: string) => void
  /** Where a size that can't be changed comes from, or null for one that can. */
  fixed: (part: Part, name: string) => { said: string; again?: () => void } | null
}

/** One size set again within this long is one line. The history groups by the same time. */
const AGAIN_MS = 120_000

const changeOf = (message: Message): SavedChange | null => {
  const payload = message.payload
  return message.role === "event" && payload && "change" in payload && payload.change ? payload.change : null
}

/**
 * The lines the chat draws for changed sizes: message id to what to say, or null for one that is part of another line.
 * A size set several times in a row is one line, and one that was put back at once is none.
 */
export function changeLines(messages: Message[]): Map<string, SavedChange | null> {
  const lines = new Map<string, SavedChange | null>()
  // What came before the newest line, for when that one goes.
  const open: { id: string; part: string | null; at: number; change: SavedChange }[] = []
  for (const message of messages) {
    const change = changeOf(message)
    if (!change) {
      // The plan that follows a size is not something said in between.
      if (message.payload?.type !== "spec") open.length = 0
      continue
    }
    const at = Date.parse(message.created_at ?? "")
    const part = message.part ?? null
    const last = open.at(-1)
    if (last && last.part === part && last.change.name === change.name && last.change.variant === change.variant && last.change.to === change.from && (change.undo || !last.change.undo) && !(at - last.at > AGAIN_MS)) {
      open.pop()
      lines.set(last.id, null)
      const whole = { ...change, from: last.change.from }
      const back = whole.to === whole.from
      lines.set(message.id, back ? null : whole)
      if (!back) open.push({ id: message.id, part, at, change: whole })
      continue
    }
    lines.set(message.id, change)
    open.push({ id: message.id, part, at, change })
  }
  return lines
}

/** "Width 100 → 120 mm" */
export function changeSaid(param: Param | undefined, change: SavedChange): string {
  const of = param ?? ({ name: change.name, kind: typeof change.to === "number" ? "int" : "str", default: change.from } as Param)
  const [from, to] = bothSaid(of, change.from, change.to)
  if (change.beside !== undefined && /_[xy]$/.test(change.name)) {
    const pair = (n: SavedChange["to"]) => (change.name.endsWith("_x") ? `${n} × ${change.beside}` : `${change.beside} × ${n}`)
    return `${change.variant ? `${change.variant}: ` : ""}${nameOf({ ...of, name: change.name.slice(0, -2) })} ${pair(change.from)} → ${pair(change.to)}`
  }
  if (of.kind === "layout" || from.length + to.length > 60) return `${change.variant ? `${change.variant}: ` : ""}${nameOf(of)} changed`
  const unit = / (mm|in)$/.exec(to)?.[0]
  return `${change.variant ? `${change.variant}: ` : ""}${nameOf(of)} ${unit && from.endsWith(unit) ? from.slice(0, -unit.length) : from} → ${to}`
}

/** A size the person changed, in the chat. The newest line about a size can put it back. */
export function ChangeLine({ message, change, last, joined }: { message: Message; change: SavedChange; last: boolean; /** The line before it is one of these too, and they share a border. */ joined?: boolean }) {
  const changes = useContext(ChangesContext)
  const part = changes?.parts.find((p) => p.name === message.part)
  const param = part && sizeOf(part, change.name)
  const whose = part && changes && part.id !== changes.open && !change.shared ? `${spokenName(part)}: ` : ""
  const said = whose + changeSaid(param && inUnit(param, part?.unit), change) + inParts(change.shared, changes?.parts ?? [])
  const its = change.variant === null ? undefined : part?.variants?.find((v) => v.name === change.variant)?.values
  // Put back some other way, there is nothing left to undo.
  const back = (its ? its[change.name] : param?.default) === change.from
  return (
    <div className={clsx("flex items-center gap-3 border-line py-2 text-[13px] leading-[18px] text-muted", joined ? "border-b" : "border-y")}>
      <span className="min-w-0 flex-1 break-words select-text">{said}</span>
      {last && !back && changes && part && param && !part.archived && (change.variant === null || its) ? (
        <button
          type="button"
          onClick={() => changes.undo(part, change)}
          aria-label={`Undo ${said}`}
          className="shrink-0 rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Undo
        </button>
      ) : null}
    </div>
  )
}

/** The newest line about each size, which is the one that can still be put back. */
export function newestOf(messages: Message[], lines: Map<string, SavedChange | null>): Set<string> {
  const newest = new Map<string, string>()
  for (const message of messages) {
    const change = lines.get(message.id)
    if (change) newest.set(`${message.part}:${change.variant}:${change.name}`, message.id)
  }
  return new Set(newest.values())
}
