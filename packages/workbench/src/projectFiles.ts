import { exportProjectFile, type ExportSettings, type Part, type ProjectFile } from "./api"
import { spokenName } from "./cards"

export type Destination = {
  write: (filename: string, data: Blob, printer?: string) => Promise<void>
  finish: () => Promise<string>
}

export type ChooseDestination = (project: string) => Promise<Destination | null>
export type Job = { name: string; printer?: string; file: ProjectFile; history: Record<string, string> }

export function fileStem(name: string) {
  const clean = Array.from(name.normalize("NFC").replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " "))
  // Keep a part plus a variant and any duplicate suffix under a 255-byte component.
  const encoder = new TextEncoder()
  let prefix = ""
  for (const char of clean) {
    if (encoder.encode(prefix + char).length > 115) break
    prefix += char
  }
  const stem = prefix.trim().replace(/^[. ]+|[. ]+$/g, "") || "Part"
  return /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(stem) ? "_" + stem : stem
}

export function signature(part: Part, parts: Part[], settings?: ExportSettings) {
  const seen = new Set<Part>()
  function add(item: Part) {
    if (seen.has(item)) return
    seen.add(item)
    for (const name of item.uses ?? []) {
      const child = parts.find(p => p.name === name)
      if (child) add(child)
    }
  }
  add(part)
  return JSON.stringify([Array.from(seen, p => [p.revision_id, p.title, p.build?.stats.glb_hash]), settings])
}

export function filesFor(
  rows: { part: Part; variant?: string; settings?: ExportSettings; stamp: string }[],
  format: ProjectFile["format"], combined: boolean, folder: string, printers: Record<string, { name: string }>
): Job[] {
  const picks = rows.map(({ part, variant }) => ({ id: part.id, revision: part.revision_id, variant }))
  if (combined && rows.length) return [{
    name: fileStem(folder) + ".3mf", file: { format: "3mf", settings: rows[0].settings, parts: picks }, history: {},
  }]
  const used = new Set<string>()
  const multi = new Set(rows.map(row => row.settings?.printer)).size > 1
  return rows.map(({ part, settings, variant, stamp }, i) => {
    const stem = fileStem(spokenName(part)) + (variant ? " - " + fileStem(variant) : "")
    let name = stem + "." + format
    for (let n = 2; used.has(name.toLowerCase()); n++) name = stem + " " + n + "." + format
    used.add(name.toLowerCase())
    return {
      name, printer: multi && settings ? fileStem(printers[settings.printer]?.name ?? settings.printer) : undefined,
      file: { format, settings, parts: [picks[i]] },
      history: { [JSON.stringify([part.id, variant, format])]: stamp },
    }
  })
}

/** A name from the engine as every disk takes it: no slashes, and not too long, with its end kept. */
export function safeName(filename: string) {
  const dot = filename.lastIndexOf(".")
  const clean = (text: string) => text.normalize("NFC").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-").replace(/\s+/g, " ")
  const end = clean(dot > 0 ? filename.slice(dot) : "")
  const chars = Array.from(clean(dot > 0 ? filename.slice(0, dot) : filename).replace(/^[. ]+/, ""))
  const tail = chars.slice(-60)
  const head = chars.slice(0, -60)
  while (head.length && new TextEncoder().encode([...head, ...tail].join("") + end).length > 220) head.pop()
  return ([...head, ...tail].join("") || "File") + end
}

export function browserDestination(folder: string, save: (filename: string, blob: Blob) => Promise<unknown>): Destination {
  const files: Record<string, Uint8Array> = {}
  return {
    async write(name, blob, printer) {
      files[printer ? printer + "/" + name : name] = new Uint8Array(await blob.arrayBuffer())
    },
    async finish() {
      const names = Object.keys(files)
      if (names.length === 1) await save(names[0].split("/").pop()!, new Blob([new Uint8Array(files[names[0]])]))
      else {
        const { zipSync } = await import("three/addons/libs/fflate.module.js")
        await save(fileStem(folder) + ".zip", new Blob([new Uint8Array(zipSync(files, { level: 0 }))], { type: "application/zip" }))
      }
      return "Download started"
    },
  }
}

export async function runExport(id: string, jobs: Job[], destination: Destination, signal: AbortSignal,
  progress: (text: string) => void, remember: (history: Record<string, string>) => void, desktop: boolean) {
  return runWork(jobs.map(job => ({
    name: job.name, folder: job.printer, history: job.history,
    make: async (signal: AbortSignal) => ({ blob: await exportProjectFile(id, job.file, signal).catch(noSlicer("under Printer")), filename: job.name }),
  })), destination, signal, progress, remember, desktop)
}

/** The engine says this one for an agent too. A person has to hear what to pick instead, and `where` that is. */
export const noSlicer = (where: string) => (failure: unknown): never => {
  if (failure instanceof Error && /no slicer found/i.test(failure.message)) throw new Error(`No slicer on this computer can add the print settings. Pick STL, or “Geometry only” ${where}.`)
  throw failure
}

/** The designs these files are for, by what each keeps for the next time. */
export const designsIn = (saved: Iterable<string>) => [...new Set([...saved].map((key) => (JSON.parse(key) as [string])[0]))]

/** One file to save. The name is what it's called while it is worked on, and the file brings its own. */
export type Work = {
  name: string
  folder?: string
  /** Goes in front of a file name that is taken. */
  design?: string
  /** Two designs give a file this name, so each of them says whose it is. */
  shared?: boolean
  history: Record<string, string>
  make: (signal: AbortSignal) => Promise<{ blob: Blob; filename: string }>
}

export async function runWork(jobs: Work[], destination: Destination, signal: AbortSignal,
  progress: (text: string) => void, remember: (history: Record<string, string>) => void, desktop: boolean, missed?: string) {
  const history = {}
  const errors: string[] = []
  const used = new Set<string>()
  const free = (filename: string, { folder, design, shared }: Work) => {
    const taken = (name: string) => used.has(`${folder ?? ""}/${name}`.toLowerCase())
    const whose = safeName(`${design}, ${filename}`)
    // Two designs with one name: saying it twice tells nobody which is which, and a number does.
    const said = design && filename.toLowerCase().startsWith(safeName(design).toLowerCase())
    let name = design && !said && (shared || taken(filename)) ? whose : filename
    const dot = name.lastIndexOf(".")
    const [stem, end] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""]
    for (let n = 2; taken(name); n++) name = `${stem} ${n}${end}`
    used.add(`${folder ?? ""}/${name}`.toLowerCase())
    return name
  }
  for (const [i, job] of jobs.entries()) {
    if (signal.aborted) break
    progress(`${i + 1} / ${jobs.length} · ${job.name}`)
    try {
      const { blob, filename } = await job.make(signal)
      if (signal.aborted) break
      await destination.write(free(filename, job), blob, job.folder)
      if (desktop) remember(job.history)
      else Object.assign(history, job.history)
    } catch (error) {
      if (!signal.aborted) errors.push(job.name + " · " + String(error instanceof Error ? error.message : error))
    }
  }
  if (signal.aborted) return desktop ? "Stopped. Files already saved are in your folder." : "Stopped before download."
  let result = ""
  if (errors.length < jobs.length) {
    result = await destination.finish()
    if (!desktop) remember(history)
  }
  return [result, errors.length ? missed : "", ...errors].filter(Boolean).join("\n")
}
