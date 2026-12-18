import type { CSSProperties, Ref } from "react"
import { Icon, Menu, SegmentedControl, type IconName, type MenuItem, type Section } from "@nurb/ui"

const tool = "group/tool flex size-10 items-center justify-center rounded-[5px] transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-expanded:bg-raised aria-expanded:text-ink aria-pressed:bg-accent aria-pressed:text-white"

function ToolIcon({ icon, label, shortcut }: { icon: IconName; label: string; shortcut?: string }) {
  return (
    <span title="" className="flex size-full items-center justify-center">
      <Icon name={icon} className="size-4!" />
      <span
        aria-hidden="true"
        className="panel pointer-events-none absolute bottom-full z-10 mb-2 flex items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-ink opacity-0 group-hover/tool:opacity-100 group-hover/tool:transition-opacity group-[:not(:hover)]/row:group-focus-visible/tool:opacity-100 group-aria-expanded/tool:hidden group-aria-pressed/tool:hidden"
      >
        {label}
        {shortcut && <kbd className="mono-caption text-muted">{shortcut}</kbd>}
      </span>
    </span>
  )
}

function ToolButton({ icon, label, shortcut, active, onClick }: {
  icon: IconName
  label: string
  shortcut?: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button type="button" className={tool} aria-label={label} aria-pressed={active} aria-keyshortcuts={shortcut} onClick={onClick}>
      <ToolIcon icon={icon} label={label} shortcut={shortcut} />
    </button>
  )
}

export function Slider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <input
      type="range"
      min={0}
      max={1}
      step={0.01}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={label}
      className="param-slider min-w-0 flex-1"
      style={{ "--pct": value } as CSSProperties}
    />
  )
}

interface StageToolsProps {
  ref: Ref<HTMLDivElement>
  viewItems: MenuItem[]
  section: Section | null
  setSection: (section: Section | null) => void
  apart: number | null
  setApart: (value: number) => void
  measuring: boolean
  measureCount: number
  toggleMeasuring: () => void
  labelling: boolean
  moving: string | null
  toggleLabelling?: () => void
  boards: MenuItem[]
  stopHanging?: () => void
  pointing: boolean
  togglePointing?: () => void
  /** The next click shows its spot to everyone looking at the part. */
  showing: boolean
}

export default function StageTools({
  ref, viewItems, section, setSection, apart, setApart, measuring, measureCount, toggleMeasuring,
  labelling, moving, toggleLabelling, boards, stopHanging, pointing, togglePointing, showing,
}: StageToolsProps) {
  let prompt = ""
  if (measuring && measureCount < 2) prompt = measureCount ? "Click second spot" : "Click first spot"
  if (labelling) prompt = moving ? `Click the new spot for ${moving}` : "Click a spot to name it"
  if (stopHanging) prompt = "Click the face that goes on the board"
  if (pointing) prompt = "Click a spot on the part"
  if (showing) prompt = "Click the spot to show everyone"

  // Center on the part, keeping the leftmost 112px clear for the cube on small stages.
  return (
    <div className="chrome pointer-events-none absolute bottom-4 left-[max(7rem,50%-8rem)] z-10 flex w-64 flex-col items-center gap-2 text-ink-soft">
      {section && (
        <div role="group" aria-label="Section cut" className="panel pointer-events-auto flex h-10 w-full items-center gap-2.5 rounded-[6px] pr-1.5 pl-1">
          <SegmentedControl
            label="Section axis"
            value={section.axis}
            onValueChange={(axis) => setSection({ ...section, axis: axis as Section["axis"] })}
            options={[
              { value: "x", label: "X" },
              { value: "y", label: "Y" },
              { value: "z", label: "Z" },
            ]}
          />
          <Slider label="Section position" value={section.t} onChange={(t) => setSection({ ...section, t })} />
          <button
            type="button"
            onClick={() => setSection(null)}
            aria-label="Close section cut"
            title="Close section cut (S)"
            className="flex size-6 items-center justify-center rounded-[3px] text-muted hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Icon name="xmark" />
          </button>
        </div>
      )}
      {apart !== null && (
        <label className="panel pointer-events-auto flex h-9 w-full items-center gap-3 rounded-[6px] px-3 hover:text-ink" title="Pull the pieces apart to see how they fit">
          <span className="btn-label">Pull apart</span>
          <Slider label="Pull apart" value={apart} onChange={setApart} />
        </label>
      )}
      {prompt && <div role="status" className="panel max-w-full rounded-[6px] px-3 py-2 text-center text-xs font-medium wrap-anywhere text-ink">{prompt}</div>}
      <div
        ref={ref}
        role="group"
        aria-label="Part tools"
        className={`panel group/row pointer-events-auto flex items-center gap-2 rounded-[9px] p-1 ${togglePointing ? "w-full justify-between" : ""}`}
      >
        {/* Anchor hints above the whole stack, but open menus just above the buttons. */}
        <Menu
          label="View"
          align="left"
          above
          trigger={() => <ToolIcon icon="eye" label="View" />}
          className="static!"
          menuClassName="bottom-13!"
          triggerClassName={tool}
          items={viewItems}
        />
        <span className="h-5 w-px bg-line" />
        <ToolButton icon="ruler" label="Measure" shortcut="M" active={measuring} onClick={toggleMeasuring} />
        {toggleLabelling && <ToolButton icon="tag" label="Label a spot" shortcut="L" active={labelling} onClick={toggleLabelling} />}
        {stopHanging ? (
          <ToolButton icon="pegboard" label="Hang on a board" active onClick={stopHanging} />
        ) : boards.length > 0 && (
          <Menu
            label="Hang on a board"
            above
            trigger={() => <ToolIcon icon="pegboard" label="Hang on a board" />}
            className="static!"
            menuClassName="bottom-13!"
            triggerClassName={tool}
            items={boards}
          />
        )}
        {togglePointing && <ToolButton icon="pointer" label="Point at the part" shortcut="P" active={pointing} onClick={togglePointing} />}
      </div>
    </div>
  )
}
