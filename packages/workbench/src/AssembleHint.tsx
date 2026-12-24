import { Button } from "@nurb/ui"
import { nothingPrints, type Part } from "./api"
import { Card } from "./FitTest"
import { isFitTest } from "./fits"

/** The parts a project could show put together, or nothing once it has an assembly. */
function assemblable(parts: Part[]): Part[] {
  if (parts.some((p) => p.uses?.length || p.assembly)) return []
  const real = parts.filter((p) => !isFitTest(p.name))
  return real.length >= 2 ? real : []
}

// Nothing in separate parts says where each one sits on the others, so the overview
// cannot just stack them: the placement is design, and the agent writes it down as an
// assembly. This card is how someone learns that the view exists at all.
export default function AssembleHint({ folder, parts, onAsk }: { folder: string; parts: Part[]; onAsk?: (text: string) => void }) {
  const shown = assemblable(parts)
  if (shown.length === 0) return null
  return (
    <div className="max-w-[440px]">
      <Card icon="box" heading="See them put together">
        <p className="text-xs leading-4 text-muted">
          An assembly shows {shown.length === 2 ? "both" : `all ${shown.length}`} parts where they go, in one view you can turn while you design.{nothingPrints(parts) ? "" : " Each part still prints on its own."}
          {onAsk ? "" : " Ask for one in the conversation."}
        </p>
        {onAsk ? (
          <div className="mt-1 flex">
            <Button size="sm" variant="ink" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk(askFor(folder, shown.length))}>
              Ask for an assembly
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  )
}

const askFor = (folder: string, count: number) =>
  `Make an assembly that shows the ${count} parts of ${folder} put together, each where it goes when it's in use, so I can see the whole thing while I design.`
