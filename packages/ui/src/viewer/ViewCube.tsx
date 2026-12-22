import { useState, type FormEvent, type Ref } from "react"
import type { PerspectiveCamera } from "three"
import Button from "../Button"
import Icon from "../Icon"
import Menu from "../Menu"
import type { NamedView } from "./views"

type Direction = readonly [number, number, number]
export type CameraView = Direction | "home"

const directions = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1],
} as const
const names = Object.keys(directions) as (keyof typeof directions)[]

// A corner spans three faces, an edge two. Give each patch the same world
// direction and hover label as its neighbours across those seams.
function face(name: keyof typeof directions, rotation: string, right: Direction, up: Direction) {
  const cells = Array.from({ length: 9 }, (_, i) => {
    const x = i % 3 - 1
    const y = 1 - Math.floor(i / 3)
    const direction = directions[name].map((n, j) => n + x * right[j] + y * up[j]) as [number, number, number]
    const label = names.filter((key) => directions[key].some((n, j) => n && n === direction[j])).join(" ")
    return { direction, label, center: i === 4 }
  })
  return { name, rotation, cells }
}

const faces = [
  face("Front", "rotateY(0deg)", directions.Right, directions.Top),
  face("Right", "rotateY(90deg)", directions.Back, directions.Top),
  face("Back", "rotateY(180deg)", directions.Left, directions.Top),
  face("Left", "rotateY(-90deg)", directions.Front, directions.Top),
  face("Top", "rotateX(90deg)", directions.Right, directions.Back),
  face("Bottom", "rotateX(-90deg)", directions.Right, directions.Front),
]

// CSS axes in the front view are world +X, -Z and -Y. After the camera
// transform, screen Y points down. Ignore translation, including all pans.
export function orientCube(cube: HTMLDivElement, camera: PerspectiveCamera) {
  const m = camera.matrixWorldInverse.elements
  cube.style.transform = `matrix3d(${m[0]},${-m[1]},${m[2]},0,${-m[8]},${m[9]},${-m[10]},0,${-m[4]},${m[5]},${-m[6]},0,0,0,0,1)`
}

/** Names the view on screen, over the menu that asked for it. */
function SaveView({ onSave, onClose }: { onSave: (name: string) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    try {
      await onSave(name.trim())
      onClose()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The view did not save.")
      setBusy(false)
    }
  }
  return (
    <form
      onSubmit={submit}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="absolute bottom-full left-0 z-30 mb-1 flex w-64 flex-col gap-2.5 rounded-[6px] border border-panel-edge bg-ground p-3 shadow-[var(--shadow-panel)]"
    >
      <label htmlFor="view-name" className="text-caption text-muted">Name this view</label>
      <input
        id="view-name"
        ref={focus}
        maxLength={100}
        value={name}
        placeholder="Latch, hinge, back side…"
        onChange={(e) => setName(e.target.value)}
        className="h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
      />
      {error ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{error}</p> : null}
      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="ink" disabled={busy || !name.trim()}>Save view</Button>
      </div>
    </form>
  )
}

const focus = (field: HTMLInputElement | null) => field?.focus({ preventScroll: true })

export function ViewCube({ cube, snap, views = [], at, onView, onSave, onRemove }: {
  cube: Ref<HTMLDivElement>
  snap: (view: CameraView) => void
  /** Views saved with the part, listed over the six sides. */
  views?: NamedView[]
  /** The saved view the camera is at. */
  at?: string | null
  onView?: (view: NamedView) => void
  onSave?: (name: string) => Promise<void>
  onRemove?: (name: string) => Promise<void>
}) {
  const [hover, setHover] = useState("")
  const [naming, setNaming] = useState(false)
  const here = views.find((view) => view.name === at)
  return (
    <div
      className="pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
    >
      <div className="group grid size-24 place-items-center">
        <div ref={cube} className="pointer-events-none relative size-[56px]" style={{ transformStyle: "preserve-3d" }}>
          {faces.map(({ name, rotation, cells }) => (
            <div
              key={name}
              className="absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge"
              style={{ transform: `${rotation} translateZ(28px)`, backfaceVisibility: "hidden" }}
            >
              {cells.map(({ label, direction, center }) => (
                <button
                  key={label}
                  type="button"
                  tabIndex={-1}
                  aria-label={`${label} view`}
                  title={`${label} view`}
                  className={`pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${hover === label ? "bg-accent text-white" : ""}`}
                  onPointerEnter={() => setHover(label)}
                  onPointerLeave={() => setHover("")}
                  onClick={() => {
                    setHover("")
                    snap(direction)
                  }}
                >
                  {center && <span className="pointer-events-none block font-mono text-[10px] font-semibold uppercase">{name}</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center rounded-[4px] border border-line bg-ground">
        <button type="button" className="text-caption h-6 px-2 font-medium hover:text-ink" title="Reset camera" onClick={() => snap("home")}>Home</button>
        <Menu
          label="Camera views"
          align="left"
          above
          trigger={() => <Icon name="chevron-up" />}
          triggerClassName="size-6 border-l border-line"
          menuClassName="max-h-[min(420px,60vh)] max-w-64 overflow-y-auto!"
          items={[
            ...views.map((view) => ({ label: view.name, section: "Saved views", checked: view === here, onSelect: () => onView?.(view) })),
            ...(onSave ? [{ label: "Save this view…", separated: views.length > 0, onSelect: () => setNaming(true) }] : []),
            ...(here && onRemove ? [{ label: `Remove ${here.name}`, onSelect: () => void onRemove(here.name) }] : []),
            ...names.map((name, i) => ({ label: name, separated: i === 0 && (views.length > 0 || !!onSave), onSelect: () => snap(directions[name]) })),
          ]}
        />
      </div>
      {naming && onSave ? <SaveView onSave={onSave} onClose={() => setNaming(false)} /> : null}
    </div>
  )
}
