import type { DesignOption, Message } from "./types"

/** The comparisons nobody has to choose from: the agent saved that part itself before the
    person said anything. `messages` is the conversation in order. */
export function settledDesigns(messages: Message[]): Set<string> {
  const settled = new Set<string>()
  let open: { id: string; part?: string | null }[] = []
  for (const { id, role, payload } of messages) {
    if (role === "user") open = []
    else if (payload?.type === "designs") open.push({ id, part: payload.part_name })
    else if (payload?.tool === "write_part_source" || payload?.tool === "edit_part_source") {
      // nurb refuses a write that should have waited for the person, and that saved nothing.
      if (payload.type === "step" && payload.step.status === "failed") continue
      const saved = payload.type === "build" ? payload.build.part_name : payload.type === "step" ? payload.step.object : null
      for (const card of open) if (!card.part || card.part === saved) settled.add(card.id)
    }
  }
  return settled
}

// Two designs the agent built side by side for one choice, as pictures, so the person
// chooses between shapes they can see. `onChoose` is given only while the choice is open.
export default function DesignsCard({ designs, onChoose }: { designs: DesignOption[]; onChoose?: (design: DesignOption) => void }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[6px] border border-line">
      <div className="chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3">
        <span className="mono-label text-ink">{onChoose ? "Choose a design" : "Two designs"}</span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-line-soft">
        {designs.map((design, i) => (
          <div key={design.method} className="flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3">
            <img
              src={`data:image/png;base64,${design.picture}`}
              alt={design.method}
              className="aspect-[4/3] w-full rounded-control bg-raised object-contain"
            />
            <span className="text-xs leading-4 text-ink">
              {i + 1}. {design.method}
            </span>
            <p className="flex-1 text-xs leading-4 text-muted">{design.tradeoff}</p>
            {onChoose ? (
              <button
                type="button"
                onClick={() => onChoose(design)}
                className="btn-label chrome mt-0.5 self-start rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft"
              >
                Use this one
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}
