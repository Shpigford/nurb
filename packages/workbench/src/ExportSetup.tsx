import { useEffect, useState } from "react"
import { exportPresets, type ExportOptions, type ExportSettings } from "./api"

export const control = "h-8 w-full min-w-0 rounded-control border border-line bg-ground px-2 text-xs text-ink focus:outline-accent"

export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback }
  catch { return fallback }
}

const preference = (id: string) => "nurb.export.printer." + id

export function forPrinter(options: ExportOptions, id: string): ExportSettings {
  const machine = options.printers[id]
  const defaults = id === options.defaults.printer ? options.defaults : {
    printer: id, nozzle: machine?.nozzle ?? "0.4", material: options.defaults.material,
  }
  return id ? readLocal(preference(id), defaults) : defaults
}

const advanced = [
  ["brim", "Brim", { preset: "Automatic", none: "None", outer: "Outer", inner: "Inner", both: "Both" }],
  ["seam", "Seam position", { preset: "From preset", nearest: "Nearest", aligned: "Aligned", back: "Back", random: "Random" }],
  ["wall_generator", "Wall generator", { preset: "From preset", classic: "Classic", arachne: "Arachne" }],
  ["support_regions", "Support regions", { preset: "From preset", critical: "Critical regions only", all: "All regions" }],
] as const

export function summary(settings: Partial<ExportSettings>, options: ExportOptions) {
  return [
    settings.printer && (options.printers[settings.printer]?.name ?? "Printer unavailable"),
    settings.nozzle && settings.nozzle + " mm nozzle", settings.material?.toUpperCase(),
    settings.process, settings.filament, settings.layer != null && settings.layer + " mm layers",
    settings.walls != null && settings.walls + " walls", settings.infill != null && settings.infill + "% infill",
    settings.supports != null && (settings.supports ? "Tree supports" : "Supports off"),
    ...advanced.map(([key, label, choices]) => {
      const choice = settings[key]
      return choice && label + " · " + Object.entries(choices).find(([id]) => id === choice)?.[1]
    }),
  ].filter(Boolean).join(" · ")
}

export default function ExportSetup({ options, value, change, individual }: {
  options: ExportOptions
  value: ExportSettings
  change: (settings: ExportSettings) => void
  individual: boolean
}) {
  const [presets, setPresets] = useState<Awaited<ReturnType<typeof exportPresets>>>()
  const [note, setNote] = useState("")
  const machine = options.printers[value.printer]
  const profile = machine?.profile
  useEffect(() => {
    let current = true
    setPresets(undefined)
    if (profile) exportPresets(profile, value.nozzle).then(result => {
      if (current) setPresets(result)
    }).catch(() => { if (current) setNote("Could not load slicer presets.") })
    return () => { current = false }
  }, [profile, value.nozzle])
  const update = (patch: Partial<ExportSettings>) => {
    setNote("")
    change({ ...value, ...patch })
  }
  return <>
    <label className="col-span-2">Printer
      <select className={control} value={value.printer} onChange={e => {
        setNote("")
        change(forPrinter(options, e.target.value))
      }}>
        {!individual && <option value="">Geometry only</option>}
        {value.printer && !machine && <option value={value.printer}>Printer unavailable</option>}
        {Object.entries(options.printers).map(([id, m]) =>
          <option key={id} value={id}>{m.name} · {m.bed.join(" × ")} mm</option>)}
      </select>
    </label>
    {machine && <>
      <label>Nozzle
        <select value={value.nozzle} className={control} onChange={e => update({ nozzle: e.target.value, process: undefined, filament: undefined })}>
          {[...new Set([value.nozzle, ...machine.nozzles])].map(n => <option key={n} value={n}>{n} mm</option>)}
        </select>
      </label>
      <label>Material
        <select className={control} value={value.material} onChange={e => update({ material: e.target.value, filament: undefined })}>
          {options.materials.map(m => <option value={m} key={m}>{m.toUpperCase()}</option>)}
        </select>
      </label>
      {(["process", "filament"] as const).map(key => {
        const list = key === "process" ? presets?.processes : presets?.filaments
        return <label key={key}>{key === "process" ? "Print preset" : "Filament preset"}
          <select className={control} value={value[key] ?? ""} onChange={e => update({ [key]: e.target.value || undefined })}>
            <option value="">{key === "process" ? "Nurb standard" : "Stock"}</option>
            {value[key] && !list?.includes(value[key]) && <option>{value[key]}</option>}
            {list?.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
      })}
      {(["layer", "walls", "infill"] as const).map(key => <label key={key}>
        {key === "layer" ? "Layer height (mm)" : key === "walls" ? "Walls" : "Infill (%)"}
        <input type="number" className={control} min={key === "layer" ? 0.04 : key === "walls" ? 1 : 0}
          max={key === "layer" ? Number(value.nozzle) * .8 : key === "walls" ? 20 : 100}
          step={key === "layer" ? .01 : 1} placeholder="From preset" value={value[key] ?? ""}
          onChange={e => update({ [key]: e.target.value === "" ? undefined : e.target.valueAsNumber })} />
      </label>)}
      <label>Supports
        <select className={control} value={String(value.supports)} onChange={e => update({
          supports: e.target.value === "undefined" ? undefined : e.target.value === "true",
          support_regions: individual ? "preset" : undefined,
        })}>
          <option value="undefined">From design</option><option value="true">Tree, bed only</option><option value="false">Off</option>
        </select>
      </label>
      {presets?.available && <details className="col-span-2 border-y border-line-soft py-2">
        <summary className="cursor-pointer text-ink">Advanced</summary>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {advanced.map(([key, label, choices]) => <label key={key}>{label}
            <select className={control} value={value[key] ?? "preset"} disabled={key === "support_regions" && !value.supports}
              onChange={e => update({ [key]: !individual && e.target.value === "preset" ? undefined : e.target.value })}>
              {Object.entries(choices).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>)}
          {!value.supports && <p className="col-span-2">Choose tree supports to change support regions.</p>}
        </div>
      </details>}
      {presets && !presets.available && <p className="col-span-2 text-warn">No compatible slicer found for this printer and nozzle.</p>}
      {!individual && <div className="col-span-2 flex flex-wrap justify-between gap-1">
        <button type="button" className="text-accent" onClick={() => {
          try {
            localStorage.setItem(preference(value.printer), JSON.stringify(value))
            setNote("Saved for exports on this computer.")
          } catch { setNote("Could not save printer settings.") }
        }}>Remember for {machine.name}</button>
        <button type="button" onClick={() => {
          try { localStorage.removeItem(preference(value.printer)) } catch { return }
          change(forPrinter(options, value.printer))
          setNote("Using default settings.")
        }}>Reset</button>
      </div>}
      {note && <p role="status" className="col-span-2">{note}</p>}
    </>}
  </>
}
