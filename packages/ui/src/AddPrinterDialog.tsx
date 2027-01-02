import { createPortal } from "react-dom"
import { useEffect, useMemo, useState } from "react"
import clsx from "clsx"
import Button, { IconButton } from "./Button"
import Icon from "./Icon"
import PanelStrip from "./PanelStrip"
import { typedNumber } from "./panels/paramsState"
import SegmentedControl from "./motion/SegmentedControl"
import { useModal } from "./motion/useModal"

/** A shipped profile, as the catalogue lists it. */
export interface PrinterCatalogueEntry {
  name: string
  label: string
  brand: string
  bed: number[]
}

/** A slicer option the user can pair with a printer. */
export interface SlicerChoice {
  name: string
  label: string
}

/** Fields submitted when creating a custom printer or editing an existing one. */
export interface CustomPrinterInput {
  label?: string
  name?: string
  nozzle?: string
  bed: [number, number, number]
  slicer?: string
  slicer_app?: string
}

export interface AddPrinterDialogProps {
  catalogue: PrinterCatalogueEntry[]
  /** Installed and custom slicers, offered as an optional preferred slicer on custom printers. */
  slicers?: SlicerChoice[]
  busy?: boolean
  error?: string | null
  onAdd: (name: string) => void
  onCreateCustom?: (input: CustomPrinterInput) => void
  onClose: () => void
}

export const bedLine = (bed: number[] | null | undefined) =>
  bed && bed.length === 3 ? bed.map((n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10))).join(" × ") : ""

const plain = (text: string) => text.toLowerCase().replace(/×/g, "x").replace(/[\s-]/g, "")

/** The printers a search finds: every word has to be in the name or the brand, or be a side or all of the bed. */
export function findPrinters(catalogue: PrinterCatalogueEntry[], query: string) {
  // "256 x 256" is one size and not three words.
  const words = query.replace(/(\d)\s*[x×]\s*(?=\d)/gi, "$1x").split(/\s+/).map(plain).filter(Boolean)
  return catalogue.filter((entry) => {
    const names = [plain(entry.label), plain(entry.brand)]
    const bed = plain(bedLine(entry.bed))
    // The 3 of "Ender 3" is not the start of a bed of 300.
    return words.every((word) => names.some((name) => name.includes(word)) || (/^\d{3}|\dx\d/.test(word) && bed.includes(word)))
  })
}

const fieldClass =
  "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent"
const labelClass = "text-caption text-muted"

// Picking the machine on the bench, or defining a custom one with its own build volume.
export default function AddPrinterDialog({
  catalogue,
  slicers,
  busy,
  error,
  onAdd,
  onCreateCustom,
  onClose,
}: AddPrinterDialogProps) {
  const over = useModal<HTMLDivElement>()
  const [mode, setMode] = useState<"catalog" | "custom">("catalog")
  const [query, setQuery] = useState("")
  const [picked, setPicked] = useState<string | null>(null)
  const [customName, setCustomName] = useState("")
  const [bedX, setBedX] = useState("256")
  const [bedY, setBedY] = useState("256")
  const [bedZ, setBedZ] = useState("256")
  const [slicerProfile, setSlicerProfile] = useState("")
  const [slicerApp, setSlicerApp] = useState("")
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const groups = useMemo(() => {
    const matched = findPrinters(catalogue, query)
    const order: string[] = []
    const byBrand = new Map<string, PrinterCatalogueEntry[]>()
    for (const entry of matched) {
      if (!byBrand.has(entry.brand)) {
        byBrand.set(entry.brand, [])
        order.push(entry.brand)
      }
      byBrand.get(entry.brand)!.push(entry)
    }
    return order.map((brand) => ({ brand, rows: byBrand.get(brand)! }))
  }, [catalogue, query])

  const openCustom = (seedName?: string) => {
    if (seedName && !customName.trim()) setCustomName(seedName.trim())
    setLocalError(null)
    setMode("custom")
  }

  const submitCustom = () => {
    if (!onCreateCustom) return
    const label = customName.trim()
    if (!label) {
      setLocalError("Give this printer a name.")
      return
    }
    const nums = [bedX, bedY, bedZ].map(typedNumber)
    if (nums.some((n) => !Number.isFinite(n) || n < 10 || n > 2000)) {
      setLocalError("Build volume width, depth and height must each be between 10 and 2000 mm.")
      return
    }
    setLocalError(null)
    onCreateCustom({
      label,
      bed: [nums[0], nums[1], nums[2]],
      ...(slicerProfile.trim() ? { slicer: slicerProfile.trim() } : {}),
      ...(slicerApp ? { slicer_app: slicerApp } : {}),
    })
  }

  const shownError = localError || error

  // On the body, so nothing beside the page it was opened from lies over it.
  return createPortal(
    <div
      ref={over}
      className="modal-over fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="panel flex max-h-full w-[520px] flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Add a printer"
      >
        <PanelStrip
          label="Add a printer"
          inset={14}
          trailing={<IconButton icon="xmark" label="Close" onClick={onClose} className="-mr-2" />}
        />

        <div className="flex shrink-0 flex-col gap-3 px-5 pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft">
              {mode === "catalog"
                ? "Choose a model. You can add the same model more than once."
                : "Define your machine's build volume in millimeters. Checks and print plates use it immediately."}
            </p>
            {onCreateCustom ? (
              <SegmentedControl
                label="Printer source"
                options={[
                  { value: "catalog", label: "Catalog" },
                  { value: "custom", label: "Custom" },
                ]}
                value={mode}
                onValueChange={(next) => {
                  setLocalError(null)
                  setMode(next as "catalog" | "custom")
                }}
                className="shrink-0"
              />
            ) : null}
          </div>

          {mode === "catalog" ? (
            <div className="flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5">
              <span className="shrink-0 text-faint">
                <Icon name="search" />
              </span>
              <input
                name="printer-search"
                aria-label="Search printers"
                placeholder="Search printers or bed size"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoFocus
                className="min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
              />
            </div>
          ) : null}
        </div>

        {mode === "catalog" ? (
          <>
            <div className="mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft">
              {groups.length === 0 ? (
                <div className="flex flex-col gap-2 px-5 py-4">
                  <p className="text-[13px] leading-[18px] text-muted">No printer matches that.</p>
                  {onCreateCustom ? (
                    <button
                      type="button"
                      onClick={() => openCustom(query)}
                      className="chrome text-label self-start text-accent-ink transition-colors hover:text-accent"
                    >
                      + Add {query.trim() ? `"${query.trim()}"` : "a custom printer"}
                    </button>
                  ) : null}
                </div>
              ) : (
                groups.map((group) => (
                  <div key={group.brand} className="flex flex-col">
                    <div className="flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint">
                      {group.brand}
                    </div>
                    {group.rows.map((entry) => {
                      const selected = picked === entry.name
                      return (
                        <button
                          key={entry.name}
                          type="button"
                          disabled={busy}
                          aria-pressed={selected}
                          onClick={() => setPicked(entry.name)}
                          className={clsx(
                            "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                            selected
                              ? "bg-accent-wash text-ink"
                              : "text-ink-soft hover:bg-raised hover:text-ink"
                          )}
                        >
                          <span className="flex size-3 shrink-0 items-center justify-center">
                            {selected ? <Icon name="check" /> : null}
                          </span>
                          <span className="min-w-0 flex-1 truncate font-mono text-[11px] leading-4">
                            {entry.label}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums">
                            {bedLine(entry.bed)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>

            {shownError ? (
              <p className="shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail" role="alert">
                {shownError}
              </p>
            ) : null}

            <div className="flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4">
              {onCreateCustom ? (
                <div className="min-w-0 flex-1 text-[12px] leading-4 text-muted">
                  Not listed?{" "}
                  <button
                    type="button"
                    onClick={() => openCustom(query)}
                    className="chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent"
                  >
                    Add a custom printer
                  </button>
                </div>
              ) : (
                <p className="min-w-0 flex-1 text-[12px] leading-4 text-muted">
                  Not listed? Pick the one with the closest bed size. That is all the checks use.
                </p>
              )}
              <Button size="md" className="px-3.5" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="accent"
                size="md"
                className="px-3.5"
                disabled={!picked || busy}
                onClick={() => picked && onAdd(picked)}
              >
                {busy ? "Adding" : "Add printer"}
              </Button>
            </div>
          </>
        ) : (
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(event) => {
              event.preventDefault()
              submitCustom()
            }}
          >
            <div className="mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4">
              <label className="flex flex-col gap-1">
                <span className={labelClass}>Printer name</span>
                <input
                  name="custom-printer-name"
                  className={fieldClass}
                  placeholder="e.g. Custom CoreXY 270"
                  value={customName}
                  onChange={(event) => setCustomName(event.target.value)}
                  autoFocus
                />
              </label>

              <div className="flex flex-col gap-1">
                <span className={labelClass}>Build volume (mm)</span>
                <div className="grid grid-cols-3 gap-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="text-caption text-faint">Width (X)</span>
                    <input
                      name="bed-x"
                      inputMode="decimal"
                      className={`${fieldClass} font-mono tabular-nums`}
                      value={bedX}
                      onChange={(event) => setBedX(event.target.value)}
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-caption text-faint">Depth (Y)</span>
                    <input
                      name="bed-y"
                      inputMode="decimal"
                      className={`${fieldClass} font-mono tabular-nums`}
                      value={bedY}
                      onChange={(event) => setBedY(event.target.value)}
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-caption text-faint">Height (Z)</span>
                    <input
                      name="bed-z"
                      inputMode="decimal"
                      className={`${fieldClass} font-mono tabular-nums`}
                      value={bedZ}
                      onChange={(event) => setBedZ(event.target.value)}
                    />
                  </label>
                </div>
              </div>

              {slicers && slicers.length > 0 ? (
                <label className="flex flex-col gap-1">
                  <span className={labelClass}>Preferred slicer</span>
                  <select
                    name="slicer-app"
                    className={fieldClass}
                    value={slicerApp}
                    onChange={(event) => setSlicerApp(event.target.value)}
                  >
                    <option value="">Automatic</option>
                    {slicers.map((entry) => (
                      <option key={entry.name} value={entry.name}>
                        {entry.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              <label className="flex flex-col gap-1">
                <span className={labelClass}>Slicer machine profile (optional)</span>
                <input
                  name="slicer-profile"
                  className={fieldClass}
                  placeholder="e.g. Voron 2.4 300"
                  value={slicerProfile}
                  onChange={(event) => setSlicerProfile(event.target.value)}
                />
                <span className="text-[12px] leading-4 text-muted">
                  Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export.
                </span>
              </label>
            </div>

            {shownError ? (
              <p className="shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail" role="alert">
                {shownError}
              </p>
            ) : null}

            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4">
              <Button size="md" className="px-3.5" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="accent" size="md" className="px-3.5" type="submit" disabled={busy}>
                {busy ? "Adding" : "Add printer"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  )
}
