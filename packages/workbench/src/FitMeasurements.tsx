import { typedNumber, words } from "@nurb/ui"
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

/** The gaps this part is made with, which a person can change by hand. */
export const fitGaps = (project: Project, part: Part) => project.measurements.filter((m) => m.fit_family && m.unit === "mm" && part.measures?.includes(m.name))

export function FitMeasurements({ projectId, fits, onError }: { projectId: string; fits: ProjectMeasurement[]; onError: (error: unknown) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-xs leading-4 text-muted">The room between things that fit together. A change goes to every part that shares it.</p>
      {fits.map((m) => (
        <div key={m.name} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 text-[13px] leading-4 text-ink [overflow-wrap:anywhere]">
              {words(m.name)}
              {m.provisional ? <span className="text-caption block text-muted">Provisional</span> : null}
            </span>
            <MeasurementInput measurement={m} onValue={(value) => void setMeasurement(projectId, m.name, value).catch(onError)} />
          </div>
          <p className="text-xs leading-4 text-muted">{m.how}</p>
        </div>
      ))}
    </div>
  )
}
