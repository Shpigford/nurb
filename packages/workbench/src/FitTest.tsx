import { useState, type ReactNode } from "react"
import { Button, Icon, words } from "@nurb/ui"
import { confirmFit, type Part, type ProjectMeasurement } from "./api"
import { spokenName as title } from "./cards"
import { fitTestFor, isFitTest, LONG_PRINT_S, parentOf, untested } from "./fits"

function hours(seconds: number): string {
  const minutes = Math.round(seconds / 60)
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`
}

function list(names: string[]): string {
  const said = names.map((name) => words(name).toLowerCase())
  return said.length < 2 ? said.join("") : `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]}`
}

// Sits above Download. On a long print with a fit nobody has printed, it offers a fit
// test; on a fit test, it asks whether it fit. The agent never makes one unasked.
export default function FitTest({
  part,
  parts,
  measurements,
  seconds,
  atSavedValues = true,
  onSelectPart,
  onAsk,
  onChangeGap,
  scanned = [],
}: {
  part: Part
  parts: Part[]
  measurements: ProjectMeasurement[]
  /** The sliced print time, null until there is one. */
  seconds: number | null
  atSavedValues?: boolean
  onSelectPart?: (name: string) => void
  /** Writes a request in the chat for the person to send. */
  onAsk?: (text: string) => void
  /** Opens the gap this test is for, to type another one. */
  onChangeGap?: () => void
  /** Scanned objects the part is shaped around, which make a fit worth testing too. */
  scanned?: string[]
}) {
  const [saving, setSaving] = useState(false)
  const dismissKey = `nurb.fit-offer-dismissed.${part.id}`
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(dismissKey) === "1"
    } catch {
      return false
    }
  })
  const dismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(dismissKey, "1")
    } catch {
      // A private window keeps no storage; hiding it for now is enough.
    }
  }
  const [error, setError] = useState<string | null>(null)
  const owed = untested(part, measurements)

  if (isFitTest(part.name)) {
    const parent = parentOf(part, parts)
    if (owed.length === 0) {
      if (!parent || !onSelectPart) return null
      return (
        <Card icon="check" heading="Fit confirmed">
          <p className="text-xs leading-4 text-muted">
            {untested(parent, measurements).length === 0
              ? `${title(parent)} has no untested fits.`
              : `${title(parent)} still has fits nobody has printed.`}
          </p>
          <div className="mt-1 flex">
            <Button size="sm" onClick={() => onSelectPart(parent.name)}>
              Open {title(parent)}
            </Button>
          </div>
        </Card>
      )
    }
    const exportId = atSavedValues ? part.fit_export_id : null
    const confirm = async (value?: number) => {
      if (!exportId) return
      setSaving(true)
      setError(null)
      try {
        await confirmFit(part.id, exportId, value)
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      } finally {
        setSaving(false)
      }
    }
    const back =
      parent && onSelectPart ? (
        <button
          type="button"
          onClick={() => onSelectPart(parent.name)}
          className="text-caption flex items-center gap-1 self-start text-muted transition-colors hover:text-ink"
        >
          <Icon name="chevron-left" />
          Back to {title(parent)}
        </button>
      ) : null
    const gap = onChangeGap ? (
      <Button size="sm" variant="ghost" className="w-full justify-center" title="Type another gap yourself" onClick={onChangeGap}>Change the gap</Button>
    ) : null
    const steps = part.fit_steps
    if (steps && owed.includes(steps.name)) {
      const [low, high] = [steps.values[0], steps.values[steps.values.length - 1]]
      return (
        <Card icon="ruler" heading="Which one fit?">
          <p className="text-xs leading-4 text-muted">
            {exportId
              ? `Print the latest download and try each step on the real thing. Each is marked with its ${words(steps.name).toLowerCase()} in mm.`
              : `Download an STL or 3MF at the saved dimensions, then print it and try each step on the real thing.`}
          </p>
          <div className="mt-1 flex gap-1.5">
            {steps.values.map((value) => (
              <Button
                key={value}
                size="sm"
                className="min-w-0 flex-1 justify-center"
                disabled={saving || !exportId}
                title={`Record ${value} mm and mark the fit as printed`}
                onClick={() => void confirm(value)}
              >
                {String(value)}
              </Button>
            ))}
          </div>
          {onAsk ? (
            <div className="grid grid-cols-2 gap-1.5">
              <Button size="sm" variant="ghost" title="Writes it in the chat for you to send" onClick={() => onAsk(allLoose(low))}>
                All too loose
              </Button>
              <Button size="sm" variant="ghost" title="Writes it in the chat for you to send" onClick={() => onAsk(allTight(high))}>
                All too tight
              </Button>
            </div>
          ) : null}
          {gap}
          {error ? <p className="text-xs leading-4 text-fail">{error}</p> : null}
          {back}
        </Card>
      )
    }
    return (
      <Card icon="ruler" heading="Did it fit?">
        <p className="text-xs leading-4 text-muted">
          {exportId
            ? `Print the latest download and try it on the real thing. It tests ${list(owed)}.`
            : `Download an STL or 3MF at the saved dimensions, then print it to test ${list(owed)}.`}
        </p>
        <div className="mt-1 grid grid-cols-2 gap-1.5">
          <Button size="sm" variant="ink" className="col-span-2" disabled={saving || !exportId} onClick={() => void confirm()}>
            {saving ? "Saving…" : "It fits"}
          </Button>
          {onAsk ? (
            <>
              <Button size="sm" title="Writes it in the chat for you to send" onClick={() => onAsk(LOOSE)}>
                Too loose
              </Button>
              <Button size="sm" title="Writes it in the chat for you to send" onClick={() => onAsk(TIGHT)}>
                Too tight
              </Button>
            </>
          ) : null}
        </div>
        {gap}
        {error ? <p className="text-xs leading-4 text-fail">{error}</p> : null}
        {back}
      </Card>
    )
  }

  // An offer, never a warning: most people want the part, so it shows only when the
  // sliced print is long enough that a ten-minute test saves real time, and the
  // person can wave it off for this part.
  const testing = owed.length ? list(owed) : scanned.length ? `the fit around the ${list(scanned)}` : ""
  if (!testing || seconds === null || seconds < LONG_PRINT_S || dismissed) return null
  const test = fitTestFor(part, parts, owed)
  const open = test && onSelectPart ? () => onSelectPart(test.name) : null
  const ask = onAsk ? () => onAsk(askFor(testing)) : null
  if (!open && !ask) return null
  return (
    <Card icon="ruler" heading="Test the fit first?">
      <p className="text-xs leading-4 text-muted">
        {`A small print of just the fitting part checks ${testing} before this ${hours(seconds)} print.`}
      </p>
      <div className="mt-1 flex flex-wrap gap-1.5 *:grow">
        {open ? (
          <Button size="sm" variant="ink" onClick={open}>
            Open fit test
          </Button>
        ) : (
          <Button size="sm" variant="ink" icon="chat" title="Writes the request in the chat for you to send" onClick={ask!}>
            Ask for a fit test
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={dismiss}>
          Not now
        </Button>
      </div>
    </Card>
  )
}

const LOOSE = "The fit test came out too loose. "
const TIGHT = "The fit test came out too tight. "
const allLoose = (low: number) => `Every step of the fit test was too loose, even ${low}. `
const allTight = (high: number) => `Every step of the fit test was too tight, even ${high}. `
const askFor = (testing: string) =>
  `Make a fit test for this part before I print it. It should test ${testing} and take a few minutes of filament.`

export function Card({ icon, heading, children }: { icon: "ruler" | "warning" | "check" | "box"; heading: string; children: ReactNode }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[6px] border border-line">
      <div className="chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3">
        <span className="text-label flex items-center gap-2 text-ink">
          <Icon name={icon} />
          {heading}
        </span>
      </div>
      <div className="flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5">{children}</div>
    </div>
  )
}
