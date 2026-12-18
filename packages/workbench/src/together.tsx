import { useEffect, useState } from "react"
import { backOff, Button, type CameraState, type Vec3, type ViewerAnchor } from "@nurb/ui"

export type Spot = Vec3

/** Someone looking at the part: the owner, or a guest with the link. */
export interface Person {
  id: number
  name: string
  owner: boolean
  /** Where they point, on one build and no other. */
  point: { run: string; at: Spot; label: string | null } | null
  camera: CameraState | null
}

/** An invitation to look at a part, as its owner's window shows it. */
export interface Look {
  part: string
  url: string
  expiresAt: number
  link: "connecting" | "online" | "waiting"
  /** How many people it lets in at once. */
  most: number
  people: Person[]
}

/** What the host offers for looking at a part together. Only the desktop app can. */
export interface Together {
  looks: Look[]
  invite: (project: string, part: string) => Promise<void>
  end: (part: string) => void
  point: (part: string, point: { run: string; at: Spot; from: Spot; to?: Spot } | { at: null }) => void
  camera: (part: string, camera: CameraState) => void
}

/** Where everyone points on this build. A spot on any other build is not drawn, because the part may have moved under it.
 * A tag that carries a feature's name stands where the feature's own was, so with `onPoint` it can be chosen too. */
export function pointers(people: Person[], run: string | undefined, you: number | null, onPoint?: (label: string) => void): ViewerAnchor[] {
  const taken = new Map<string, number>()
  return people.flatMap(({ id, name, point }) => {
    if (!point || point.run !== run) return []
    // Two people on one named feature share its spot, so their names stack.
    const spot = point.at.join()
    const row = taken.get(spot) ?? 0
    taken.set(spot, row + 1)
    return [{ key: `pointer:${id}`, point: point.at, node: <Pointer name={id === you ? "You" : name} label={point.label} row={row} onPoint={onPoint} /> }]
  })
}

/** Names already on a pointer's tag, so a feature is not named twice in one spot. */
export const pointedAt = (people: Person[], run: string | undefined) =>
  new Set(people.flatMap(({ point }) => (point?.run === run && point?.label ? [point.label] : [])))

// Solid ink, so a person pointing never reads as one of the part's own outlined labels.
function Pointer({ name, label, row, onPoint }: { name: string; label: string | null; row: number; onPoint?: (label: string) => void }) {
  const chosen = label && onPoint ? { type: "button" as const, title: `Point at ${label}`, onClick: () => onPoint(label) } : null
  const Tag = chosen ? "button" : "div"
  return (
    <Tag {...chosen} data-pointer className={`chrome ${chosen ? "" : "pointer-events-none!"} flex -translate-x-[7px] -translate-y-[12px] items-center gap-1.5 group-data-[flip]:translate-x-[7px] group-data-[flip]:flex-row-reverse`}>
      <span data-dot={label ?? undefined} className="size-3.5 shrink-0 rounded-full border-[3px] border-ground bg-ink ring-1 ring-ink" />
      <span
        className="flex h-6 items-center gap-1.5 rounded-[4px] bg-ink px-2 text-[13px] leading-4 whitespace-nowrap text-ground"
        style={{ transform: `translateY(${row * 28}px)` }}
      >
        <strong className="max-w-40 truncate font-semibold">{name}</strong>
        {label ? <span className="max-w-40 truncate">{label}</span> : null}
      </span>
    </Tag>
  )
}

/** Everyone else, each with a way to see the part from where they do. */
export function People({ people, following, onFollow }: { people: Person[]; following: number | null; onFollow: (id: number | null) => void }) {
  return people.map(({ id, name }) => (
    <div key={id} className="flex h-8 min-w-0 items-center gap-2 pl-2.5">
      <span className="max-w-32 truncate text-[13px] leading-4 font-semibold text-ink" title={name}>{name}</span>
      <Button
        variant={following === id ? "ink" : "outline"}
        aria-pressed={following === id}
        aria-label={following === id ? `Stop following ${name}` : `Follow ${name}'s view`}
        onClick={() => onFollow(following === id ? null : id)}
      >
        {following === id ? "Following" : "Follow view"}
      </Button>
    </div>
  ))
}

/** The view of someone followed, backed off until a narrow stage holds the same part. Someone who has not turned it still sees it as it opened. */
export function viewFor(leader: Person | undefined, aspect: number): CameraState | "home" | null {
  if (!leader) return null
  const { camera } = leader
  const back = backOff(aspect)
  if (!camera || back === 1) return camera ?? "home"
  const { position, target } = camera
  return { ...camera, position: position.map((at, axis) => target[axis] + (at - target[axis]) * back) as Vec3 }
}

const action = "h-8 rounded-[4px] px-2.5 text-[13px] leading-4 font-medium whitespace-nowrap transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-accent aria-pressed:text-white"

/** Over the owner's stage while an invitation is out: who is here, and the way to end it. */
export function LookBar({ look, following, onFollow, showing, onShow, onClear, onEnd, onCopy, low }: {
  look: Look
  following: number | null
  onFollow: (id: number | null) => void
  showing: boolean
  onShow: () => void
  onClear: () => void
  onEnd: () => void
  onCopy?: (text: string) => Promise<void>
  /** An assembly's strip already sits at the top, so the bar goes under it. */
  low?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const guests = look.people.filter((person) => !person.owner)
  const copy = () => {
    const write = onCopy ?? ((text: string) => navigator.clipboard.writeText(text))
    write(look.url).then(() => setCopied(true), () => {})
  }
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <div className={`pointer-events-none absolute inset-x-2 z-10 flex justify-center ${low ? "top-20" : "top-3"}`}>
      <div role="group" aria-label="Looking together" className="panel pointer-events-auto flex max-w-full flex-wrap items-center gap-1 rounded-[9px] p-1">
        {look.link === "waiting" ? (
          <p role="status" className="px-2.5 text-[13px] leading-4 text-ink-soft">No connection. Trying again…</p>
        ) : guests.length ? (
          <People people={guests} following={following} onFollow={onFollow} />
        ) : (
          <>
            <p className="px-2.5 text-[13px] leading-4 text-ink-soft">Nobody has opened the link yet</p>
            <button type="button" className={action} onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
          </>
        )}
        <span className="h-5 w-px bg-line" />
        {guests.length ? <button type="button" className={action} aria-pressed={showing} onClick={onShow}>Show them a spot</button> : null}
        {look.people.some((person) => person.owner && person.point) ? <button type="button" className={action} onClick={onClear}>Clear my spot</button> : null}
        <button type="button" className={`${action} text-fail`} onClick={onEnd}>End for everyone</button>
      </div>
    </div>
  )
}
