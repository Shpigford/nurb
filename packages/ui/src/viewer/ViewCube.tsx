import { useState, type Ref } from "react"
import type { PerspectiveCamera } from "three"
import Icon from "../Icon"
import Menu from "../Menu"

type Direction = readonly [number, number, number]
export type CameraView = Direction | "clockwise" | "counterclockwise" | "home"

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

export function ViewCube({ cube, snap, free }: { cube: Ref<HTMLDivElement>; snap: (view: CameraView) => void; free: boolean }) {
  const [hover, setHover] = useState("")
  return (
    <div
      className="pointer-events-auto flex w-24 flex-col items-center text-ink-soft"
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
        <button type="button" className="btn-label h-6 px-2 hover:text-ink" title="Reset camera" onClick={() => snap("home")}>Home</button>
        <Menu
          label="Camera views"
          align="left"
          above
          trigger={() => <Icon name="chevron-up" />}
          triggerClassName="size-6 border-l border-line"
          items={[
            ...names.map((name) => ({ label: name, onSelect: () => snap(directions[name]) })),
            ...(free ? [
              { label: "Rotate left 90°", separated: true, onSelect: () => snap("counterclockwise") },
              { label: "Rotate right 90°", onSelect: () => snap("clockwise") },
            ] : []),
          ]}
        />
      </div>
    </div>
  )
}
