import { useEffect, useState } from "react"
import Button, { IconButton } from "./Button"
import PanelStrip from "./PanelStrip"
import { bedLine, type CustomPrinterInput, type SlicerChoice } from "./AddPrinterDialog"

export interface EditablePrinter {
  id?: string
  name: string
  nozzle?: string
  nozzles?: string[]
  label: string
  bed: number[]
  custom?: boolean
  customized?: boolean
  default_bed?: number[]
  slicer?: string | null
  slicer_app?: string | null
}

export interface EditPrinterDialogProps {
  printer: EditablePrinter
  sharedModel?: boolean
  slicers?: SlicerChoice[]
  busy?: boolean
  error?: string | null
  onSave: (input: CustomPrinterInput) => void
  onReset?: () => void
  onClose: () => void
}

const fieldClass =
  "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent"
const labelClass = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase"

// Edit a custom printer's full details, or customize a built-in printer's build volume and slicer.
export default function EditPrinterDialog({
  printer,
  sharedModel,
  slicers,
  busy,
  error,
  onSave,
  onReset,
  onClose,
}: EditPrinterDialogProps) {
  const initialName = printer.id ? printer.name : printer.label
  const [label, setLabel] = useState(initialName)
  const [nozzle, setNozzle] = useState(printer.nozzle)
  const [bedX, setBedX] = useState(String(printer.bed[0] ?? 256))
  const [bedY, setBedY] = useState(String(printer.bed[1] ?? 256))
  const [bedZ, setBedZ] = useState(String(printer.bed[2] ?? 256))
  const [slicerProfile, setSlicerProfile] = useState(printer.slicer ?? "")
  const [slicerApp, setSlicerApp] = useState(printer.slicer_app ?? "")
  const [localError, setLocalError] = useState<string | null>(null)
  const [submittedName, setSubmittedName] = useState(initialName)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const submit = () => {
    const cleanLabel = label.trim()
    if (!cleanLabel) {
      setLocalError("Give this printer a name.")
      return
    }
    const nums = [Number(bedX), Number(bedY), Number(bedZ)]
    if (nums.some((n) => !Number.isFinite(n) || n < 10 || n > 2000)) {
      setLocalError("Build volume width, depth and height must each be between 10 and 2000 mm.")
      return
    }
    setLocalError(null)
    setSubmittedName(label)
    onSave({
      ...(printer.id ? { name: cleanLabel, nozzle } : { label: cleanLabel }),
      bed: [nums[0], nums[1], nums[2]],
      slicer: slicerProfile.trim(),
      slicer_app: slicerApp,
    })
  }

  const shownError = localError || (submittedName === label ? error : null)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="panel flex max-h-full w-[480px] flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${initialName}`}
      >
        <PanelStrip
          label="Edit printer"
          inset={16}
          trailing={<IconButton icon="xmark" label="Close" onClick={onClose} className="-mr-2" />}
        />

        <form
          className="flex min-h-0 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <div className="flex flex-col gap-3.5 overflow-y-auto px-5 py-4">
            <div className="flex items-end gap-2.5">
              <label className="flex min-w-0 flex-1 flex-col gap-1">
                <span className={labelClass}>Printer name</span>
                <input
                  name="edit-printer-name"
                  className={fieldClass}
                  value={label}
                  maxLength={80}
                  onChange={(event) => { setLabel(event.target.value); setLocalError(null) }}
                  autoFocus
                />
              </label>
              {printer.nozzles && (
                <label className="flex w-28 flex-col gap-1">
                  <span className={labelClass}>Nozzle</span>
                  <select name="edit-nozzle" className={fieldClass} value={nozzle} onChange={(e) => setNozzle(e.target.value)}>
                    {printer.nozzles.map((size) => <option key={size} value={size}>{size} mm</option>)}
                  </select>
                </label>
              )}
            </div>
            {sharedModel && (
              <p className="border-t border-line-soft pt-3 text-[12px] leading-4 text-muted">
                Build volume and slicer settings apply to all your {printer.label} printers.
              </p>
            )}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className={labelClass}>Build volume (mm)</span>
                {printer.default_bed ? (
                  <span className="font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums">
                    Default {bedLine(printer.default_bed)} mm
                  </span>
                ) : null}
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase">Width (X)</span>
                  <input
                    name="edit-bed-x"
                    inputMode="decimal"
                    className={`${fieldClass} font-mono tabular-nums`}
                    value={bedX}
                    onChange={(event) => setBedX(event.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase">Depth (Y)</span>
                  <input
                    name="edit-bed-y"
                    inputMode="decimal"
                    className={`${fieldClass} font-mono tabular-nums`}
                    value={bedY}
                    onChange={(event) => setBedY(event.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase">Height (Z)</span>
                  <input
                    name="edit-bed-z"
                    inputMode="decimal"
                    className={`${fieldClass} font-mono tabular-nums`}
                    value={bedZ}
                    onChange={(event) => setBedZ(event.target.value)}
                  />
                </label>
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className={labelClass}>Preferred slicer</span>
              <select
                name="edit-slicer-app"
                className={fieldClass}
                value={slicerApp}
                onChange={(event) => setSlicerApp(event.target.value)}
              >
                <option value="">Automatic</option>
                {(slicers ?? []).map((entry) => (
                  <option key={entry.name} value={entry.name}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className={labelClass}>Slicer machine profile (optional)</span>
              <input
                name="edit-slicer-profile"
                className={fieldClass}
                placeholder="e.g. Elegoo Centauri Carbon"
                value={slicerProfile}
                onChange={(event) => setSlicerProfile(event.target.value)}
              />
              <span className="text-[12px] leading-4 text-muted">
                Exact machine name in your slicer for print time and weight.
              </span>
            </label>
          </div>

          {shownError ? (
            <p className="shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail" role="alert">
              {shownError}
            </p>
          ) : null}

          <div className="flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4">
            {!printer.custom && printer.customized && onReset ? (
              <button
                type="button"
                disabled={busy}
                onClick={onReset}
                className="chrome mono-label text-muted transition-colors hover:text-ink disabled:opacity-50"
              >
                Reset model settings
              </button>
            ) : null}
            <div className="flex-1" />
            <Button size="md" className="px-3.5" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="accent" size="md" className="px-3.5" type="submit" disabled={busy}>
              {busy ? "Saving" : "Save"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
