import { useRef, useState } from "react"

/** The field a part is renamed in: Enter or leaving it hands back the new name, Escape
 * hands back null, and so does a name that did not change. */
export default function NameField({ name, onDone }: { name: string; onDone: (name: string | null) => void }) {
  const [draft, setDraft] = useState(name)
  const done = useRef(false)
  const finish = (save: boolean) => {
    if (done.current) return
    done.current = true
    const next = draft.trim()
    onDone(save && next && next !== name ? next : null)
  }
  return (
    <input
      autoFocus
      aria-label={`Rename ${name}`}
      value={draft}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter") finish(true)
        else if (e.key === "Escape") finish(false)
      }}
      className="mono-value -mx-1 h-[18px] w-[180px] rounded-[2px] border border-accent bg-ground px-1 text-ink focus:outline-none"
    />
  )
}
