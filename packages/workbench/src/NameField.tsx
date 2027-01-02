import { useId, useRef, useState } from "react"

/** The field a part or one of its saved sizes is named in: Enter or leaving it hands back the new name, Escape
 * hands back null, and so does a name that did not change. A name `problem` has words for stays in the field with them. */
export default function NameField({ name, label, placeholder, maxLength, problem, onDone }: {
  name: string
  label?: string
  placeholder?: string
  maxLength?: number
  problem?: (name: string) => string | null
  onDone: (name: string | null) => void
}) {
  const [draft, setDraft] = useState(name)
  const [why, setWhy] = useState<string | null>(null)
  const said = useId()
  const done = useRef(false)
  const finish = (save: boolean, left = false) => {
    if (done.current) return
    const next = draft.trim()
    const wanted = save && next && next !== name ? next : null
    const wrong = wanted && problem?.(wanted)
    if (wrong && !left) return setWhy(wrong)
    done.current = true
    onDone(wrong ? null : wanted)
  }
  return (
    <>
      <input
        autoFocus
        aria-label={label ?? `Rename ${name}`}
        aria-invalid={why ? true : undefined}
        aria-describedby={why ? said : undefined}
        placeholder={placeholder}
        maxLength={maxLength}
        value={draft}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          setDraft(e.target.value)
          setWhy(null)
        }}
        onBlur={() => finish(true, true)}
        onKeyDown={(e) => {
          // 229 is a key that an input method takes, like the Enter that picks Japanese characters.
          if (e.keyCode === 229) return
          if (e.key === "Enter") finish(true)
          else if (e.key === "Escape") finish(false)
        }}
        className={`text-label -mx-1 h-[18px] w-[180px] rounded-[2px] border bg-ground px-1 text-ink placeholder:font-normal placeholder:text-faint focus:outline-none ${why ? "border-fail" : "border-accent"}`}
      />
      {why ? <span id={said} role="alert" className="ml-3 text-xs leading-4 whitespace-nowrap text-fail">{why}</span> : null}
    </>
  )
}
