import { useState } from "react"
import { Icon } from "@nurb/ui"
import type { SystemPublication } from "./systemPublishing"

/** What the last place in the header is for on a part whose system has a page already: this part goes there with one press. Null once there
 *  is nothing to send, and then the part's own button says where it stands. */
export function partSaid(at: SystemPublication | null, part: string): "add" | "update" | "going" | null {
  // One with a page of its own keeps its own button, and joins from the overview.
  if (!at || at.apart.includes(part)) return null
  if (at.going?.rows.some((row) => row.part === part && row.state === "next")) return "going"
  if (at.new.includes(part) || at.rest.includes(part)) return "add"
  return at.changed.includes(part) ? "update" : null
}

export default function SystemPart({ at, part, title, busy, trouble, onPress }: { at: SystemPublication; part: string; /** The system's. */ title: string; busy: boolean; trouble: string | null; onPress: () => Promise<void> }) {
  const [pressed, setPressed] = useState(false)
  const said = partSaid(at, part)
  const works = busy || pressed || said === "going"
  return (
    <span className="flex items-center gap-3">
      {trouble ? <span role="alert" title={trouble} className="max-w-[280px] truncate text-[13px] leading-5 text-fail">{trouble}</span> : null}
      <button
        type="button" disabled={works} onClick={() => { setPressed(true); void onPress().finally(() => setPressed(false)) }}
        className="chrome flex h-9 items-center gap-2 rounded-[4px] bg-ink px-3.5 text-[13px] leading-[18px] font-semibold whitespace-nowrap text-ground transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {works ? <Icon name="loader" className="motion-safe:animate-spin" /> : null}
        {said === "going" ? "Publishing…" : works ? "Getting it ready…" : said === "add" ? <span className="max-w-[240px] truncate">Add to {title}{title.endsWith("s") ? "’" : "’s"} page…</span> : "Update the page…"}
      </button>
    </span>
  )
}
