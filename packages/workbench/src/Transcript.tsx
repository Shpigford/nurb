import clsx from "clsx"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { AssistantMarkdown, DesignsCard, Icon, IconButton, MeasurementCard, SizeCard, SpecCard, askedSizes, changedSize, photoDescription, settledDesigns, useModal, type Message } from "@nurb/ui"
import SavedSizeCard from "./SavedSizeCard"
import CodeChange from "./CodeChange"
import FoundCard, { askedFound, SettledFound, settledFound } from "./FoundCard"
import Followed from "./Followed"
import SystemMade from "./SystemMade"
import SizesCard, { sizesLast } from "./SizesCard"
import ToolsCard, { askedTools, SettledTools, settledTools } from "./ToolsCard"
import { ChangeLine, changeLines, newestOf } from "./SavedChange"
import { SPEAKER, entryOf, isListed, steps, tell } from "./notes"

// Tool calls, the builds they ran, and sizes first written down (the plan lists those)
// are how the part got made; the page shows what was said and what changed.
function shown(message: Message): boolean {
  const payload = message.payload
  if (payload?.type === "tools") return settledTools(payload)
  if (payload?.type === "found") return settledFound(payload)
  if (message.content || !payload) return true
  if (payload.type === "ask" || payload.type === "step" || payload.type === "build" || payload.type === "part_written") return false
  return payload.type !== "measurement" || changedSize(payload.measurement)
}

function Payload({ message }: { message: Message }) {
  const payload = message.payload
  if (!payload) return null
  switch (payload.type) {
    case "spec":
      return <SpecCard spec={payload.spec} model={payload.model} effort={payload.effort} />
    case "measurement":
      return <MeasurementCard measurement={payload.measurement} />
    case "followed":
      return <Followed message={message} />
    case "system_made":
      return <SystemMade message={message} />
    case "code_change":
      return <CodeChange message={message} />
    case "designs":
      return <DesignsCard designs={payload.designs} />
    case "sizes":
      return <SizesCard partId={payload.part_id} />
    case "saved_size":
      return <SavedSizeCard partId={payload.part_id} name={payload.name} values={payload.values} size={payload.size_mm} />
    case "tools":
      return <SettledTools ask={payload} />
    case "found":
      return settledFound(payload) ? <SettledFound ask={payload} /> : null
  }
}

/** A note on the way to a reply. Folded away, the browser's own search still finds it and opens it. */
function Note({ content, open, onFound }: { content: string; open: boolean; onFound: () => void }) {
  const fold = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    // React only knows `hidden` as on or off.
    if (open) el.removeAttribute("hidden")
    else el.setAttribute("hidden", "until-found")
    el.addEventListener("beforematch", onFound)
    return () => el.removeEventListener("beforematch", onFound)
  }, [open, onFound])
  return (
    <div ref={fold} className="text-caption pl-4 text-muted [&_strong]:font-medium [&_strong]:text-inherit">
      <AssistantMarkdown content={content} />
    </div>
  )
}

const hasCard = ({ payload }: Message) => payload?.type === "spec" || payload?.type === "measurement" || payload?.type === "designs" || payload?.type === "code_change" || payload?.type === "followed" || payload?.type === "system_made" || settledTools(payload) || settledFound(payload)

export default function Transcript({ messages, onStage }: { messages: Message[]; /** The size that the stage asks for, so the chat doesn't ask it too. */ onStage?: string }) {
  const scroller = useRef<HTMLDivElement>(null)
  const { notes, repeats } = useMemo(() => tell(messages.map(entryOf), false), [messages])
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set())
  const turns = new Map<string, string[]>()
  for (const [id, turn] of notes) turns.set(turn, [...(turns.get(turn) ?? []), id])
  const settled = settledDesigns(messages)
  const lines = useMemo(() => changeLines(messages), [messages])
  const newest = useMemo(() => newestOf(messages, lines), [messages, lines])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    // On a fresh load the cards get their height after the fonts land, so the bottom is only real a frame later.
    const frame = requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight
    })
    return () => cancelAnimationFrame(frame)
  }, [messages.length])

  const rows = sizesLast(
    messages.filter((message) => shown(message) && lines.get(message.id) !== null && !settled.has(message.id) && !(repeats.has(message.id) && !hasCard(message))),
    (message) => (isListed(message.payload) ? "sizes" : message.role === "user" ? "person" : message.role === "assistant" && message.content ? "agent" : null)
  )
  return (
    <div ref={scroller} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
      {messages.length === 0 ? (
        <p className="text-caption text-muted">Nothing here yet. Ask your agent to build a part.</p>
      ) : null}
      {rows.map((message, i) => {
        const joined = !!lines.get(message.id) && i > 0 && !!lines.get(rows[i - 1].id)
        const turn = notes.get(message.id)
        const open = turn !== undefined && opened.has(turn)
        const first = turn !== undefined && turns.get(turn)![0] === message.id
        // A folded note is still in the page, and takes no room there.
        const folded = turn !== undefined && !open && !first && !hasCard(message)
        return (
        <div key={message.id} className={clsx("flex flex-col gap-1.5", (folded || joined) && "-mt-3")}>
          {first ? (
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpened((was) => new Set(open ? [...was].filter((id) => id !== turn) : [...was, turn]))}
              className="text-caption -my-1 flex items-center gap-1.5 self-start rounded-[3px] py-1 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            >
              <Icon name="chevron-down" className={clsx("size-2.5", !open && "-rotate-90")} />
              {steps(turns.get(turn)!.length)}
            </button>
          ) : null}
          {message.content && message.payload?.type !== "tools" && !isListed(message.payload) && !repeats.has(message.id) ? (
            message.role === "event" ? (
              lines.has(message.id) ? (
                lines.get(message.id) ? <ChangeLine message={message} change={lines.get(message.id)!} last={newest.has(message.id)} joined={joined} /> : null
              ) : <p className="text-caption text-muted">{message.content}</p>
            ) : message.role === "user" ? (
              <p className="text-chat relative ml-8 rounded-content bg-raised px-3 py-2 text-ink"><span className="sr-only">You: </span>{message.content}</p>
            ) : turn !== undefined ? (
              <Note content={message.content} open={open} onFound={() => setOpened((was) => new Set([...was, turn]))} />
            ) : (
              <div className="text-chat relative text-ink-soft">
                <span className="sr-only">{SPEAKER}: </span>
                <AssistantMarkdown content={message.content} />
              </div>
            )
          ) : null}
          {message.files?.length ? (
            <div className="ml-8 flex flex-wrap gap-2">
              {message.files.map((name, i) => {
                const description = photoDescription(name, i, message.photo_readings)
                return message.thumbnails?.[i]
                  ? <img key={i} src={message.thumbnails[i]!} alt={description} title={description} className="size-20 rounded-control object-cover" />
                  : <span key={i} className="text-caption text-muted">{description}</span>
              })}
            </div>
          ) : null}
          <Payload message={message} />
        </div>
        )
      })}
      <FoundCard ask={askedFound(messages)} />
      <SizeCard asks={askedSizes(messages).some((ask) => ask.id === onStage) ? [] : askedSizes(messages)} />
      <ToolsCard ask={askedTools(messages)} />
    </div>
  )
}

export function EarlierChats({ messages }: { messages: Message[] }) {
  const [open, setOpen] = useState(false)
  if (!messages.some(shown) && !askedSizes(messages).length && !askedTools(messages) && !askedFound(messages)) return null
  return (
    <>
      <button
        type="button"
        className="chrome text-label h-[50px] border-l border-line px-3.5 text-muted transition-colors hover:text-ink"
        onClick={() => setOpen(true)}
      >
        Earlier chats
      </button>
      {open && <EarlierDialog messages={messages} close={() => setOpen(false)} />}
    </>
  )
}

function EarlierDialog({ messages, close }: { messages: Message[]; close: () => void }) {
  return (
    <dialog
      ref={useModal()}
      aria-labelledby="earlier-chats-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      className="modal panel m-auto flex max-h-[80vh] w-[560px] flex-col p-0 text-ink backdrop:bg-scrim/30"
    >
      <div className="border-b border-line-soft p-4">
        <div className="flex items-center justify-between">
          <h2 id="earlier-chats-title" className="font-display text-[16px] font-bold">Earlier chats</h2>
          <IconButton icon="xmark" label="Close" onClick={close} />
        </div>
        <p className="text-chat text-muted">These messages predate separate chats or belong to parts no longer in this project. You can read them here.</p>
      </div>
      <Transcript messages={messages} />
    </dialog>
  )
}
