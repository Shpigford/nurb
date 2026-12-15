import { Button } from "@nurb/ui"
import type { PartBuild } from "./api"

type Props = {
  fit: NonNullable<PartBuild["stats"]["object_fit"]>
  onAsk?: (text: string) => void
}

export default function ObjectFitChecks({ fit, onAsk }: Props) {
  if (!fit.insert && fit.access?.length === 0) return null
  const pending = fit.spans?.filter(s => s.state !== "checked") ?? []
  const adjustments = fit.spans?.filter(s => s.clearance_note) ?? []
  const adjust = adjustments.length > 0 && !pending.length && adjustments.every(s => s.clearance?.status !== "uncertain")
  const request = pending.some(s => s.section)
    ? "Check the holder at the marked contact point. Use the measurement for that exact position and rebuild. "
    : "Check the pocket against the widest sizes that pass through it. Reuse confirmed measurements, ask for any missing ones and rebuild. "
  return (
    <div className="px-3 pb-3 text-xs leading-5 text-muted">
      {fit.spans?.map(s => (
        <p key={s.axis} className="mb-2">
          {s.opening_mm} mm {s.section ? "between supports" : "opening"} · {s.measured_mm === null ? `Confirm ${s.label}` : `${s.measured_mm} mm ${s.label}`}
          {s.extra_mm != null && <span className="block">{s.extra_mm} mm extra at the {s.section ? "measured section" : "opening"}</span>}
          {s.clearance?.status === "estimated" && (
            <span className="block">Scan estimate · {s.clearance.play_mm} mm of play along {s.clearance.axis}</span>
          )}
        </p>
      ))}
      {(adjustments.length || pending.length) && onAsk ? (
        <Button
          className="my-2"
          size="sm"
          variant="ink"
          icon="chat"
          title="Writes the request in the chat for you to send"
          onClick={() => onAsk(
            (adjust ? "Adjust the fit using the recorded sizes. Rebuild and check clearance, insertion and access. " : request)
            + [...adjustments.map(s => s.clearance_note), ...pending.map(s => s.question)].join(" ")
          )}
        >
          {adjust ? "Ask to adjust fit" : "Ask to check fit"}
        </Button>
      ) : null}
      {fit.insert ? <p>Checked straight insertion and removal along {fit.insert.slice(-1)}.</p> : null}
      {fit.access?.length ? <p>Checked space for {fit.access.join(", ")}.</p> : null}
      {fit.access === null ? (
        <>
          <p>Access to controls, ports and grips is unchecked.</p>
          {onAsk ? (
            <Button
              className="mt-2"
              size="sm"
              variant="ink"
              icon="chat"
              title="Writes the request in the chat for you to send"
              onClick={() => onAsk("Check the scan and photos for controls, ports or grips I need to reach. Reserve space for them and rebuild. Ask me for any missing measurements that affect access.")}
            >
              Ask to check access
            </Button>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
