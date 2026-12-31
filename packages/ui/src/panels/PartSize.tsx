import type { ReactNode } from "react"
import clsx from "clsx"
import Button from "../Button"
import { formatBbox } from "../format"
import type { BuildStats, MadeFrom } from "../types"

// How a split part's pieces line up, after "prints in N pieces".
const JOINED = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat",
} as const

function dimensions(size: number[], unit?: "in"): string {
  return `${formatBbox(size, unit)} ${unit ?? "mm"}`
}

function fileName(file: MadeFrom): string {
  const path = typeof file === "string" ? file : file.path
  return path.split("/").pop() ?? path
}

/** "holster.stl and truck_insert.stl", the names the person attached them under. */
export function meshNames(files: MadeFrom[]): string {
  const names = files.map(fileName)
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

/** How big the part is, and in how many pieces it prints. */
export function PartSize({ stats, unit, building, now, room, line, onChooseJoint }: {
  stats?: BuildStats | null
  /** The size line with numbers to type in, in place of the plain one. */
  line?: ReactNode
  /** What the size is said in: mm unless it says inches. */
  unit?: "in"
  /** A rebuild is on its way, so these are the numbers of the shape still on the stage. */
  building?: boolean
  /** Its size with the pieces where a motion has put them. */
  now?: [number, number, number]
  /** What it needs around it to move. */
  room?: { text: string; title: string }
  /** Writes a request in the chat to offer the joint between a split part's pieces as a choice. */
  onChooseJoint?: () => void
}) {
  if (!stats?.size_mm) return line ? <div className="chrome border-b border-line px-3.5 py-2">{line}</div> : null
  const split = stats.pieces && stats.pieces > 1 ? stats.pieces : null
  return (
    <div className="chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft">
      {stats.finished_bbox ? <Dimensions label="Finished" size={stats.finished_bbox} unit={unit} /> : null}
      {line ?? <Dimensions label={stats.finished_bbox ? "With fins" : undefined} size={now ?? stats.size_mm} unit={unit} fading={building} />}
      {room ? <span className="text-xs leading-4" title={room.title}>{room.text}</span> : null}
      {split ? (
        <span className="text-caption">
          Prints in {split} pieces{stats.joint ? `, ${JOINED[stats.joint]}` : null}
        </span>
      ) : null}
      {split && stats.joint && onChooseJoint ? (
        <Button className="mt-1" icon="chat" title="Writes the request in the chat for you to send" onClick={onChooseJoint}>
          Choose how the pieces join
        </Button>
      ) : null}
      {stats.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        <span className="text-xs leading-4" data-testid="mesh-sources">
          Made from {meshNames(stats.meshes)}
        </span>
      ) : null}
      {stats.meshes?.map((file) => typeof file === "string" ? null : (
        <span key={file.path} className="text-xs leading-4">
          {stats.meshes!.length > 1 ? `${fileName(file)}: ` : null}{file.mended}
        </span>
      ))}
    </div>
  )
}

function Dimensions({ label, size, unit, fading }: { label?: string; size: number[]; unit?: "in"; fading?: boolean }) {
  return (
    <span className={clsx("text-caption transition-opacity", fading && "opacity-50")}>
      {label ? `${label} ` : null}
      <span className="mono-value font-normal">{dimensions(size, unit)}</span>
    </span>
  )
}
