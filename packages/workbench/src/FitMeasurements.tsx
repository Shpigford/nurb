import { useState } from "react"
import { RailDisclosure, typedNumber, words } from "@nurb/ui"
import { setMeasurement, type Part, type Project, type ProjectMeasurement } from "./api"

export function MeasurementInput({
  measurement,
  onValue,
}: {
  measurement: Pick<ProjectMeasurement, "name" | "value_mm">
  onValue: (value: number) => void
}) {
  const { name, value_mm } = measurement
  return (
    <label className="flex h-7 w-[92px] shrink-0 items-center justify-end gap-1 rounded-[3px] border border-line bg-ground px-2 focus-within:border-accent">
      <input
        key={value_mm}
        aria-label={`${name} in millimeters`}
        inputMode="decimal"
        defaultValue={value_mm}
        onBlur={({ currentTarget }) => {
          const value = typedNumber(currentTarget.value)
          currentTarget.value = String(value_mm)
          if (Number.isFinite(value) && value !== value_mm) onValue(value)
        }}
        onKeyDown={({ key, currentTarget }) => {
          if (key === "Escape") currentTarget.value = String(value_mm)
          if (key === "Enter" || key === "Escape") currentTarget.blur()
        }}
        className="mono-value w-full min-w-0 bg-transparent text-right text-ink focus:outline-none"
      />
      <span className="text-caption text-faint">mm</span>
    </label>
  )
}

export function FitMeasurements({ project, part, onError }: {
  project: Project
  part: Part
  onError: (error: unknown) => void
}) {
  const [open, setOpen] = useState(false)
  const fits = project.measurements.filter((m) => m.fit_family && m.unit === "mm" && part.measures?.includes(m.name))
  if (!fits.length) return null
  return (
    <RailDisclosure label="Fit gaps" open={open} onToggle={() => setOpen(!open)}>
      <p className="border-b border-line-soft px-3.5 py-2 text-xs leading-4 text-ink-soft">The room left between things that fit together. A change here goes to every part that uses the same gap.</p>
      {fits.map((m) => (
        <div key={m.name} className="flex flex-col gap-1 border-b border-line-soft px-3.5 py-2 last:border-0">
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 text-[13px] leading-4 text-ink [overflow-wrap:anywhere]">
              {words(m.name)}
              {m.provisional ? <span className="text-caption block text-muted">Provisional</span> : null}
            </span>
            <MeasurementInput measurement={m} onValue={(value) => void setMeasurement(project.id, m.name, value).catch(onError)} />
          </div>
          <p className="text-xs leading-4 text-muted">{m.how}</p>
        </div>
      ))}
    </RailDisclosure>
  )
}
