import { useState } from "react"
import { Button, RailDisclosure } from "@nurb/ui"
import type { BendingReport } from "./api"

const answers = {
  weight: "The weight at the free end is ",
  load: "The weight rests ",
  support: "The strip is held in place by ",
  use: "I’m using the strip for ",
}

export default function Bending({ report, onAsk }: { report?: BendingReport; onAsk?: (text: string) => void }) {
  const [open, setOpen] = useState(false)
  if (!report) return null
  const { message, setup, question, deflection_mm } = report
  const range = deflection_mm?.map((value) => value.toFixed(2)).join("–")
  const summary = range ? `${range} mm` : question ? "Needs input" : setup ? `${setup.grams} g at the tip` : "Unsupported"
  return (
    <RailDisclosure label="Bending" summary={summary} open={open} onToggle={() => setOpen((v) => !v)}>
      <div className="flex flex-col items-start gap-1.5 px-4 py-2 text-[13px] leading-[18px] text-pretty text-ink">
        {range ? (
          <>
            <p className="font-bold">{range}&nbsp;mm after 10&nbsp;seconds</p>
            <p>This is not a safe load rating.</p>
            <p>Cracking is most likely at the clamp. Shorten the free span to reduce flex.</p>
          </>
        ) : (
          <p>{message.replace(/(\d) (mm|g)\b/g, "$1\u00a0$2")}</p>
        )}
        {question && (onAsk ? (
          <Button size="sm" variant="ink" icon="chat" title="Draft an answer without sending it"
            onClick={() => onAsk(answers[question])}>
            Answer in chat
          </Button>
        ) : (
          <p className="text-ink-soft">Reply in the chat with your connected agent.</p>
        ))}
        {setup && (
          <div className="flex flex-col gap-0.5 text-ink-soft">
            <span className="text-caption text-muted">Test setup</span>
            <p>{setup.grams}&nbsp;g at the tip · {setup.span_mm}&nbsp;mm past the clamp</p>
            <p>{setup.width_mm} × {setup.thickness_mm}&nbsp;mm strip · {setup.material.toUpperCase()} · {setup.orientation === "flat" ? "Flat" : "On edge"}</p>
          </div>
        )}
      </div>
    </RailDisclosure>
  )
}
