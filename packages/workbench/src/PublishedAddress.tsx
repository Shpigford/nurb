import { useEffect, useState, type ReactNode } from "react"
import { Button, IconButton } from "@nurb/ui"
import { midSentence } from "./mine"
import { reasonSaid, standing, type Publication } from "./publishing"

// Which designs were sent for the first time and haven't shown their address yet. It outlasts nurb being closed, because a person
// may look at one for a day.
const KEY = "nurb.publish.address"
const waiting = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]")
  } catch {
    return []
  }
}
const keep = (ids: string[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids))
  } catch {
    // The button has the address too.
  }
}
export const showsAddress = (partId: string) => waiting().includes(partId)
/** They were asked to publish it, and nobody could see it before. */
export const willShowAddress = (partId: string) => keep([...new Set([...waiting(), partId])])

/** Beside a design right after it was published: that it is being looked at, and then its address, once. */
export default function PublishedAddress({ partId, title, publication, onCopy, onVisit }: {
  partId: string
  title: string
  publication: Publication | null
  onCopy: (address: string) => Promise<void>
  onVisit: (address: string) => void
}) {
  const [waits] = useState(() => showsAddress(partId))
  const [closed, setClosed] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(false)
  const at = standing(publication)
  const project = publication?.project
  const address = project?.shown ? project.address : null
  useEffect(() => { if (waits && address) keep(waiting().filter((id) => id !== partId)) }, [waits, address, partId])
  const says = address ? "public" : at === "checking" || at === "held" ? at : null
  if (!waits || !says || closed === says) return null
  const close = () => setClosed(says)
  const name = `Your ${midSentence(title)}`
  if (says === "checking") return <Card title={`${name} is being checked`} onClose={close}>That usually takes less than a minute. Then its address is here.</Card>
  if (says === "held") return (
    <Card title={`A person looks at your ${midSentence(title)} first`} onClose={close}>
      {reasonSaid(project?.waiting?.reason, false) || "The program wasn’t sure about it."} Nobody else sees it yet. You get an email when it’s public, and then its address is here.
    </Card>
  )
  return (
    <Card title={`${name} is public`} onClose={close} below={
      <>
        <p title={address!} className="mt-3 truncate rounded-[3px] border border-line bg-raised px-2.5 py-1.5 text-[14px] leading-5 text-ink select-all">{address!.replace(/^https?:\/\//, "")}</p>
        <div className="mt-2 flex flex-col gap-2">
          <Button variant="ink" size="md" aria-live="polite" onClick={() => void onCopy(address!).then(() => { setCopied(true); setError(false) }, () => setError(true))}>{copied ? "Copied" : "Copy the address"}</Button>
          <Button size="md" onClick={() => onVisit(address!)}>Open the page</Button>
        </div>
        {error ? <p role="alert" className="mt-2 text-[13px] leading-5 text-fail">It couldn’t be copied. Select it above and copy it from there.</p> : null}
      </>
    }>Everybody can see it.</Card>
  )
}

function Card({ title, children, below, onClose }: { title: string; children: ReactNode; below?: ReactNode; onClose: () => void }) {
  return (
    <section aria-label={title} className="panel relative w-full shrink-0 p-4">
      <IconButton icon="xmark" label="Close" className="absolute! top-2.5 right-2.5" onClick={onClose} />
      <div role="status">
        <h2 className="pr-6 text-[16px] leading-[22px] font-semibold text-pretty text-ink">{title}</h2>
        <p className="mt-0.5 text-[14px] leading-5 text-pretty text-ink-soft">{children}</p>
      </div>
      {below}
    </section>
  )
}
