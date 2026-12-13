import { useEffect, useRef, useState } from "react"
import { Button } from "@nurb/ui"
import { checkExportSettings, type ExportOptions, type ExportProposal, type ExportSettings, type Part } from "./api"
import { control } from "./ExportSetup"
import "./ExportPrompt.css"

// The middle row leads the outer rows by one beat, forming a moving chevron.
const pixelBeats = [1, 2, 3, 0, 1, 2, 1, 2, 3]

type Props = {
  id: string
  options: ExportOptions
  settings: ExportSettings
  overrides: ExportProposal["overrides"]
  parts: Part[]
  combined: boolean
  busy: boolean
  pending: boolean
  setPending: (pending: boolean) => void
  suggest: (input: unknown) => Promise<unknown>
  apply: (proposal: ExportProposal) => void
}

export function outdated(proposal: ExportProposal, parts: Part[]) {
  return parts.length !== Object.keys(proposal.revisions).length ||
    parts.some(p => proposal.revisions[p.name] !== p.revision_id)
}

export default function ExportPrompt({
  id, options, settings, overrides, parts, combined, busy, pending, setPending, suggest, apply,
}: Props) {
  const [text, setText] = useState("")
  const [error, setError] = useState("")
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])
  const available = Object.keys(options.printers).length > 0
  const context = {
    printers: options.printers, materials: options.materials, settings, combined,
    parts: parts.map(p => ({
      name: p.name, title: p.title, material: p.material,
      dimensions_mm: !p.build?.stale && !Object.keys(p.overrides).length ? p.build?.stats.bbox : undefined,
      override: combined ? undefined : overrides[p.name],
    })),
  }
  const key = JSON.stringify([context, parts.map(p => p.revision_id)])
  const latest = useRef(key)
  latest.current = key

  async function adjust() {
    if (!text.trim() || busy || request.current || !available || !parts.length) return
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setError("")
    try {
      const reply = await suggest({ ...context, request: text.trim() })
      if (controller.signal.aborted) return
      const proposal = await checkExportSettings(id, reply, controller.signal)
      if (controller.signal.aborted) return
      if (latest.current !== key || parts.some(p => proposal.revisions[p.name] !== p.revision_id))
        throw new Error("The parts or settings changed. Apply your request again.")
      const names = Object.keys(proposal.overrides)
      if (combined && names.length) throw new Error("Choose one file per part to use different settings.")
      if (names.some(name => !parts.some(p => p.name === name)))
        throw new Error("The reply changed a part outside the selection. Try again.")
      apply(proposal)
      setText("")
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : String(e))
    } finally {
      if (request.current === controller) {
        request.current = null
        setPending(false)
      }
    }
  }

  return <form className="px-5 pt-4" onSubmit={e => { e.preventDefault(); void adjust() }}>
    <div className="flex items-center gap-2">
      <input autoFocus className={control} aria-label="Describe print settings" maxLength={1500}
        placeholder={available ? "Describe print settings, like “Use PETG and give the hooks five walls”" : "Add a printer below to describe print settings"}
        value={text} onChange={e => { setText(e.target.value); setError("") }}
        disabled={!available || pending || busy} />
      {pending ? <Button key="cancel" type="button" onClick={() => {
        request.current?.abort()
        request.current = null
        setPending(false)
      }}>Cancel</Button> :
        <Button type="submit" disabled={!text.trim() || !available || busy || !parts.length}>Apply</Button>}
    </div>
    {pending && <p role="status" className="mt-2 flex items-center gap-2.5 text-xs font-medium text-muted">
      <span aria-hidden="true" className="grid shrink-0 grid-cols-3 gap-[1.5px]">
        {pixelBeats.map((beat, i) => <span key={i} className="export-pixel size-1 rounded-[1px] bg-accent"
          style={{ animationDelay: `${beat * 90}ms` }} />)}
      </span>
      <span className="export-shimmer">Adjusting settings…</span>
    </p>}
    {error && <p role="alert" className="mt-2 text-xs text-fail">{error}</p>}
  </form>
}
