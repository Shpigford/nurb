import { useContext } from "react"
import { Button, useIsDark, type Params } from "@nurb/ui"
import { absolute } from "./api"
import { ChangesContext } from "./SavedChange"
import { pictureOf, sameValues } from "./savedSizes"
import { lineText } from "./useTypedSizes"

/** Another size of a part that nurb saved: its picture, its name, how big it is, and the way to it. */
export default function SavedSizeCard({ partId, name, values, size }: { partId: string; name: string; values: Params; size?: number[] | null }) {
  const changes = useContext(ChangesContext)
  const dark = useIsDark()
  const part = changes?.parts.find((p) => p.id === partId)
  const saved = part?.variants?.find((v) => v.name === name)
  const picture = part && saved ? pictureOf(part, name) : null
  const url = picture && absolute(picture)
  // Changed since, it has another size than it had then.
  const measured = saved && size && sameValues(saved.values, values) ? size : null
  return (
    <div className="chrome flex items-center gap-3 rounded-content border border-line p-2">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-raised">
        {url ? <img src={dark ? `${url}&theme=dark` : url} alt="" draggable={false} className="size-full object-contain p-1" onError={(e) => (e.currentTarget.style.visibility = "hidden")} onLoad={(e) => (e.currentTarget.style.visibility = "")} /> : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col text-[13px] leading-[18px]">
        <span className="truncate font-medium text-ink">{name}</span>
        {changes && !saved ? <span className="text-muted">No longer saved</span> : measured ? (
          <span className="text-muted">{measured.map((mm) => lineText(mm, part?.unit)).join(" × ")} {part?.unit ?? "mm"}</span>
        ) : null}
      </span>
      {part && saved && changes?.show ? <Button variant="outline" size="sm" aria-label={`Show ${name}`} onClick={() => changes.show?.(part, name)}>Show</Button> : null}
    </div>
  )
}
