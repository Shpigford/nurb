import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react"
import { Lockup, ViewerIsland, type CameraState, type Vec3, type ViewerAnchor } from "@nurb/ui"
import { canJoin, type Link } from "./channel"
import { join, NOBODY, type Joined, type Seen } from "./session"
import { People, pointedAt, pointers, viewFor } from "../together"

const NAME = "nurb-look-name"

function remembered(): string {
  try {
    return localStorage.getItem(NAME) ?? ""
  } catch {
    return ""
  }
}

function remember(name: string) {
  try {
    localStorage.setItem(NAME, name)
  } catch {
    // The next visit asks again.
  }
}

const big = "inline-flex h-12 items-center justify-center rounded-[6px] bg-accent px-5 text-[16px] leading-5 font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

/** The page a person opens from an invitation: one part, the people looking at it, and nothing else. */
export function Look({ link, relay }: { link: Link | null; relay: string }) {
  const [able, setAble] = useState(true)
  const [name, setName] = useState(remembered)
  const [seen, setSeen] = useState<Seen | null>(null)
  const joined = useRef<Joined | null>(null)

  useEffect(() => void canJoin().then(setAble), [])
  // Closing the page says goodbye, so the owner sees the person go at once.
  useEffect(() => () => joined.current?.leave(), [])

  const open = () => {
    if (!link) return
    remember(name.trim())
    setSeen(NOBODY)
    joined.current = join(link, relay, name.trim(), setSeen)
  }

  if (!link) return <Notice title="This link is not complete">Copy the whole link from the message it came in, then open it again.</Notice>
  if (!able) return <Notice title="Update your browser to open this">This page needs a newer browser. Update yours, or open the link in another one.</Notice>
  if (!seen) return <Join name={name} setName={setName} onJoin={open} />
  if (seen.part) return <Together seen={seen} part={seen.part} joined={joined} />
  switch (seen.status) {
    case "ended":
      return <Notice title="This invitation has ended">Ask the person who sent it for a new link.</Notice>
    case "full":
      return <Notice title="No room right now" action={<button type="button" className={big} onClick={open}>Try again</button>}>This invitation has as many people as it can hold. Try again when someone leaves.</Notice>
    case "busy":
      return <Notice title="This link has been used a lot today">Ask the person who sent it for a new link.</Notice>
    case "old":
      return <Notice title="Their nurb needs an update">Ask the person who invited you to update nurb, then open the link again.</Notice>
    case "left":
      return <Notice title="You left" action={<button type="button" className={big} onClick={open}>Open the part again</button>}>You can come back with the same link until it ends.</Notice>
    case "away":
      return <Notice title="Waiting for their computer" live>The computer sharing this part is asleep or offline. The part opens here when it's back.</Notice>
    default:
      // A big part takes a while on a slow connection. The number is for the eye, so it is not read out at each step.
      return <Notice title="Opening the part…" live>{seen.got ? <span aria-hidden>{Math.round(seen.got * 100)}%</span> : null}</Notice>
  }
}

function Page({ children }: { children: ReactNode }) {
  return (
    <main className="flex h-full flex-col items-center justify-center overflow-y-auto bg-stage px-6 py-10 font-sans text-ink">
      <div className="flex w-full max-w-[380px] flex-col gap-5">
        <Lockup size="panel" />
        {children}
      </div>
    </main>
  )
}

function Notice({ title, children, action, live }: { title: string; children?: ReactNode; action?: ReactNode; live?: boolean }) {
  return (
    <Page>
      <div className="flex flex-col gap-3" role={live ? "status" : undefined}>
        <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-balance">{title}</h1>
        {children ? <p className="text-[17px] leading-[25px] text-pretty text-ink-soft">{children}</p> : null}
      </div>
      {action}
    </Page>
  )
}

function Join({ name, setName, onJoin }: { name: string; setName: (name: string) => void; onJoin: () => void }) {
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (name.trim()) onJoin()
  }
  return (
    <Page>
      <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em]">Look at a part together</h1>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-[14px] leading-5 font-semibold">Your name</label>
          <input
            id="name"
            required
            autoFocus
            autoComplete="given-name"
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-12 rounded-[6px] border border-ink bg-ground px-3 text-[17px] text-ink focus:outline-2 focus:outline-offset-1 focus:outline-accent"
          />
          <p className="text-[14px] leading-5 text-ink-soft">The others see your name and where you point.</p>
        </div>
        <button type="submit" className={big}>Open the part</button>
      </form>
    </Page>
  )
}

function Together({ seen, part, joined }: { seen: Seen; part: NonNullable<Seen["part"]>; joined: { current: Joined | null } }) {
  const { people, you, status } = seen
  const say = useCallback<Joined["say"]>((said) => joined.current?.say(said), [joined])
  const [own, setOwn] = useState<CameraState | null>(null)
  const [following, setFollowing] = useState<number | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [aspect, setAspect] = useState(1)
  useLayoutEffect(() => {
    const size = () => setAspect(stage.current ? stage.current.clientWidth / stage.current.clientHeight : 1)
    size()
    window.addEventListener("resize", size)
    return () => window.removeEventListener("resize", size)
  }, [])

  const others = people.filter(({ id }) => id !== you)
  const leader = others.find(({ id }) => id === following)
  // Whoever was followed may leave. Your own view comes back.
  useEffect(() => { if (following !== null && status === "here" && !leader) setFollowing(null) }, [following, leader, status])
  const followed = useMemo(() => viewFor(leader, aspect), [leader?.id, leader?.camera, aspect])

  const onCamera = useCallback((camera: CameraState) => {
    // Turning the part yourself takes your own view back.
    setFollowing(null)
    setOwn(camera)
    say({ op: "camera", camera })
  }, [say])
  const onPick = useCallback(({ point, from, to }: { point: Vec3; from: Vec3; to?: Vec3 }) => say({ op: "point", run: part.run, at: point, from, to }), [say, part.run])

  const anchors = useMemo<ViewerAnchor[]>(() => {
    const taken = pointedAt(people, part.run)
    const onPoint = (label: string) => say({ op: "point", run: part.run, label })
    return [
      ...part.labels.filter(({ name }) => !taken.has(name)).map(({ name, point }) => ({
        key: `label:${name}`,
        point,
        node: <Label name={name} onPoint={onPoint} />,
      })),
      ...pointers(people, part.run, you, onPoint),
    ]
  }, [part.labels, part.run, people, you, say])

  const mine = people.find(({ id }) => id === you)?.point
  return (
    <div className="relative h-full bg-stage font-sans text-ink">
      <header className="panel chrome absolute inset-x-2 top-2 z-10 flex h-[52px] items-center md:inset-x-4 md:top-4">
        <div className="flex h-full items-center border-r border-line px-[18px] max-md:hidden"><Lockup /></div>
        <div className="flex min-w-0 flex-1 items-baseline gap-x-4 px-4 max-md:flex-col max-md:items-start">
          <h1 className="max-w-full truncate text-[15px] leading-5 font-semibold">{part.title}</h1>
          {part.size ? <p className="font-mono text-[12px] leading-4 whitespace-nowrap text-muted">{part.size.map((n) => Number(n.toFixed(1))).join(" × ")} mm</p> : null}
        </div>
        <button type="button" onClick={() => joined.current?.leave()} className="h-full rounded-r-[11px] border-l border-line px-[18px] text-[14px] font-semibold hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
          Leave
        </button>
      </header>
      <div ref={stage} className="absolute inset-0">
        <ViewerIsland
          glbUrl={part.url}
          anchors={anchors}
          onPick={status === "here" ? onPick : null}
          camera={followed ?? own}
          onCamera={onCamera}
          freeOrbit
          className="h-full"
        />
        {status === "away" ? (
          <p role="status" className="panel absolute top-20 left-1/2 w-max max-w-[calc(100%-1rem)] -translate-x-1/2 px-4 py-2.5 text-[14px] leading-5 text-pretty">
            The computer sharing this part is asleep or offline. This page carries on when it's back.
          </p>
        ) : null}
      </div>
      {status === "here" ? (
        <div className="pointer-events-none absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-2.5 md:bottom-6">
          <p className="text-[14px] leading-5 font-medium text-on-stage-muted">
            <span className="pointer-coarse:hidden">Click</span><span className="pointer-fine:hidden">Tap</span> the part to show everyone a spot.
          </p>
          <div role="group" aria-label="People looking" className="panel pointer-events-auto flex max-w-full flex-wrap items-center gap-x-1 gap-y-1 rounded-[9px] p-1.5">
            <People people={others} following={following} onFollow={setFollowing} />
            {mine ? (
              <button type="button" onClick={() => say({ op: "point", at: null })} className="h-8 rounded-[4px] px-2.5 text-[13px] font-medium hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent">
                Clear my spot
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

/** A finger gets some room around each label, and that room can lie over the next one's hole,
 * or over a named spot someone points at. */
function tapped(event: MouseEvent<HTMLButtonElement>, name: string): string {
  // A key has no place, and the dot and the name are what they look like.
  if (event.detail === 0 || event.target !== event.currentTarget) return name
  const dots = [...document.querySelectorAll<HTMLElement>("[data-dot]")].map((dot) => {
    const { x, y, width, height } = dot.getBoundingClientRect()
    return { name: dot.dataset.dot!, off: Math.hypot(x + width / 2 - event.clientX, y + height / 2 - event.clientY) }
  })
  return dots.reduce((near, dot) => (dot.off < near.off ? dot : near)).name
}

/** One of the owner's named spots. Choosing it points there, with no aiming needed. */
function Label({ name, onPoint }: { name: string; onPoint: (name: string) => void }) {
  return (
    <button
      type="button"
      onClick={(event) => onPoint(tapped(event, name))}
      title={`Point at ${name}`}
      className="relative flex -translate-x-[5px] -translate-y-[11px] items-center gap-1.5 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 group-data-[flip]:translate-x-[5px] group-data-[flip]:flex-row-reverse"
    >
      <span data-dot={name} className="size-2.5 shrink-0 rounded-full border-2 border-ink bg-ground" />
      <span className="mono-caption flex h-[22px] items-center rounded-[3px] border border-ink bg-ground px-2 whitespace-nowrap text-ink">{name}</span>
    </button>
  )
}
