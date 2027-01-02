import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react"
import { Button, Icon, Menu, SegmentedControl, heardMm, inches, useUnit, type IconName, type MenuItem, type Section } from "@nurb/ui"

/** What the pointer or the bar is doing to the part. One at a time, and none puts the part back as it was. */
export type Tool = "measure" | "section" | "apart" | "move" | "hang" | "label"

const TOOLS: { tool: Tool; icon: IconName; label: string; title: string; shortcut?: string }[] = [
  { tool: "measure", icon: "ruler", label: "Measure", title: "Measure a hole, an edge or the gap between two faces", shortcut: "M" },
  { tool: "section", icon: "section", label: "Section", title: "Cut the part open to look inside", shortcut: "S" },
  { tool: "apart", icon: "layers", label: "Pull apart", title: "Pull the pieces apart to see how they fit" },
  { tool: "move", icon: "turn", label: "Move", title: "See the pieces move" },
  { tool: "hang", icon: "pegboard", label: "Hang", title: "Hang on a board" },
  { tool: "label", icon: "tag", label: "Label", title: "Name a spot on the part", shortcut: "L" },
]

const cell =
  "chrome flex h-[46px] w-15 shrink-0 flex-col items-center justify-center gap-[5px] rounded-[6px] text-[11px] leading-[14px] font-medium text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-expanded:bg-raised aria-expanded:text-ink"

function Face({ icon, label }: { icon: IconName; label: string }) {
  return (
    <span className="flex flex-col items-center gap-[5px]">
      <Icon name={icon} className="size-4! text-ink" />
      {label}
    </span>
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
      className="param-slider w-44 min-w-12 shrink"
      style={{ "--pct": value } as CSSProperties}
    />
  )
}

/** Where the cut stands, in mm from the part's low end, to read or to type. */
function CutPosition({ section, setSection, size }: { section: Section; setSection: (section: Section) => void; size: number }) {
  const [draft, edit] = useState<string>()
  const unit = useUnit()
  const commit = () => {
    const mm = draft?.trim() ? heardMm(draft, unit ?? "mm") : NaN
    if (Number.isFinite(mm)) setSection({ ...section, t: Math.max(0, Math.min(1, mm / size)) })
    edit(undefined)
  }
  return (
    <label className="mono-value flex h-7 shrink-0 items-center gap-1 rounded-[4px] border border-line px-2 text-ink focus-within:border-ink pointer-coarse:h-11">
      <input
        type="text"
        inputMode="decimal"
        aria-label={`Cut position in ${unit ? "inches" : "millimeters"}`}
        title={section.axis === "z" ? "How far up from the bottom the cut is" : section.axis === "x" ? "How far from the left the cut is" : "How far from the front the cut is"}
        className={`${unit ? "w-14" : "w-9"} bg-transparent text-right outline-none`}
        value={draft ?? (unit ? inches(section.t * size) : (section.t * size).toFixed(1))}
        onChange={(e) => edit(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit()
          if (e.key === "Escape") edit(undefined)
        }}
      />
      <span className="text-muted">{unit ?? "mm"}</span>
    </label>
  )
}

interface StageToolsProps {
  ref: Ref<HTMLDivElement>
  viewItems: MenuItem[]
  /** The tools this part can use. */
  tools: Tool[]
  tool: Tool | null
  onTool: (tool: Tool | null) => void
  section: Section | null
  setSection: (section: Section) => void
  /** The part's size along x, y and z, once a build has said. */
  size?: [number, number, number]
  apart: number
  setApart: (value: number) => void
  /** The measurement so far in words, and whether it still waits for the second thing to click. */
  measured: { text?: string; half?: boolean }
  onMeasureAgain: () => void
  /** Measuring while the part is cut, pulled apart or swung, beside that tool's own controls. */
  measuring?: boolean
  onMeasuring?: (on: boolean) => void
  /** Saves the pieces as they stand, pulled apart and with their names. `said` is what came of it, until it is old. */
  picture?: { onSave: () => void; items: MenuItem[]; busy: boolean; said: string | null }
  /** The label waiting for its new spot. */
  moving: string | null
  boards: MenuItem[]
  /** The motion's own controls, between its name and Done. */
  motion: ReactNode
  /** A line over those, as wide as they are. */
  caption?: ReactNode
  /** An agent is showing something, which takes the bar until it is done or stopped: who has the view, what the build found there, and the way out. */
  shown?: { title: string; found?: string; action: string; hint: string; onAction: () => void } | null
}

/**
 * The bar under the part: the tools it can use, each with its name. Turning one on puts that
 * tool's controls in place of the rest, and Done, or Escape, puts them back.
 */
export default function StageTools({
  ref, viewItems, tools, tool, onTool, section, setSection, size, apart, setApart, measured, onMeasureAgain, measuring, onMeasuring, picture, moving, boards, motion, caption, shown,
}: StageToolsProps) {
  const bar = useRef<HTMLDivElement>(null)
  // Swapping the bar takes away the button that was pressed. A keyboard stays in the bar:
  // on the tool's first control as it opens, and on the tool's own button as it closes.
  const keyed = useRef(false)
  const was = useRef(tool)
  useLayoutEffect(() => {
    const before = was.current
    was.current = tool
    if (before === tool || !keyed.current) return
    keyed.current = false
    const next = tool
      ? bar.current?.querySelector<HTMLElement>("input, select, [role=radio][tabindex='0'], button")
      : bar.current?.querySelector<HTMLElement>(`button[data-tool=${before}], [data-tool=${before}] button`)
    next?.focus()
  }, [tool])
  const noteKeys = () => {
    keyed.current = !!bar.current?.querySelector(":focus-visible")
  }
  const pick = (next: Tool | null) => {
    noteKeys()
    onTool(next)
  }
  // Escape is the page's to handle, but the focus it takes away was in here.
  const onKeyDown = (event: { key: string }) => {
    if (event.key === "Escape" && tool) keyed.current = true
  }

  const on = TOOLS.find((t) => t.tool === tool)
  // These two have the most in the bar.
  const full = tool === "section" || (tool === "apart" && !!picture)
  const said = tool === "move" && !shown && !!caption
  const say = (text: string) => <span role="status" className="text-label min-w-0 font-normal wrap-anywhere text-ink-soft">{text}</span>
  const controls = {
    measure: () => !measured.text ? say("Click a hole, an edge or a face") : (
      <>
        <span role="status" className="text-label min-w-0 truncate font-normal text-ink">{measured.text}</span>
        {measured.half ? <span className="text-label font-normal text-ink-soft @max-[940px]:hidden">Click another to get the gap</span> : null}
        <Button size="sm" className="h-8 text-ink" onClick={onMeasureAgain}>Start over</Button>
      </>
    ),
    section: () => section ? (
      <>
        <span className="shrink-0">
          <SegmentedControl
            label="Cut across"
            value={section.axis}
            onValueChange={(axis) => setSection({ axis: axis as Section["axis"], t: 0.5 })}
            options={[{ value: "x", label: "X" }, { value: "y", label: "Y" }, { value: "z", label: "Z" }]}
          />
        </span>
        {/* In the smallest window there is no room for it. The number and the handle on the part do the same. */}
        <span className="contents @max-[800px]:hidden"><Slider label="Section position" value={section.t} onChange={(t) => setSection({ ...section, t })} /></span>
        {size ? <CutPosition section={section} setSection={setSection} size={size["xyz".indexOf(section.axis)]} /> : null}
        <Button size="sm" className="h-8 text-ink" title="Show the other half" onClick={() => setSection({ ...section, flip: !section.flip })}>Flip</Button>
      </>
    ) : null,
    apart: () => <Slider label="Pull apart" value={apart} onChange={setApart} />,
    move: () => motion,
    hang: () => say("Click the face that goes on the board"),
    label: () => say(moving ? `Click the new spot for ${moving}` : "Click a spot to name it"),
  }

  return (
    <div className="@container pointer-events-none absolute inset-x-0 bottom-0 z-10">
      <div ref={ref} className="flex">
      {/* In the middle, until that would run into the view cube. */}
      <span className="min-w-24 flex-1" />
      <div
        ref={bar}
        role="group"
        aria-label={shown ? shown.title : on ? on.label : "Part tools"}
        onKeyDown={onKeyDown}
        className={`panel pointer-events-auto flex min-h-14 max-w-full min-w-0 items-center ${shown ? "gap-3 pr-[11px] pl-4" : on ? `gap-3.5 pr-[11px] pl-4 ${said ? "@max-[700px]:gap-2" : ""}` : "p-1"} ${full && !shown ? "@max-[940px]:gap-2" : ""} ${said ? "relative mt-9" : ""}`}
      >
        {said ? <div className="panel absolute inset-x-0 bottom-full mb-1.5 py-2 pr-[11px] pl-4">{caption}</div> : null}
        {shown ? (
          <>
            <Icon name="pointer" className="size-4! shrink-0 text-ink" />
            <span role="status" className="text-label shrink-0 font-semibold text-ink">{shown.title}</span>
            {shown.found ? <span className="text-label min-w-0 truncate font-normal text-ink-soft" title={`${shown.found}. From the build’s own check.`}>{shown.found}</span> : null}
            <Button variant="ink" className="h-8 shrink-0 px-3.5" title={shown.hint} onClick={shown.onAction}>
              {shown.action}
            </Button>
          </>
        ) : on ? (
          <>
            <Icon name={on.icon} className={`size-4! text-ink ${on.tool === "section" ? "@max-[800px]:hidden" : said ? "@max-[700px]:hidden" : ""}`} />
            {on.tool === "move" ? null : <span className={`text-label shrink-0 font-semibold text-ink ${full ? "@max-[940px]:sr-only" : ""}`}>{on.tool === "section" ? "Section cut" : on.label}</span>}
            {controls[on.tool]()}
            {onMeasuring && !said && (on.tool === "section" || on.tool === "apart" || on.tool === "move") ? (
              <button
                type="button"
                aria-pressed={!!measuring}
                aria-label="Measure"
                aria-keyshortcuts="M"
                title={measuring ? "Stop measuring (M)" : "Measure with the part like this (M)"}
                onClick={() => onMeasuring(!measuring)}
                className={`grid size-8 shrink-0 place-items-center rounded-[4px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent pointer-coarse:size-11 ${measuring ? "border-ink bg-ink text-ground" : "border-line text-ink hover:bg-raised"}`}
              >
                <Icon name="ruler" />
              </button>
            ) : null}
            {on.tool === "apart" && picture ? (
              <span className="flex h-8 shrink-0 items-stretch rounded-[4px] border border-line text-ink pointer-coarse:h-11">
                <button
                  type="button"
                  disabled={picture.busy}
                  title="Save this view as a picture, with the names"
                  onClick={picture.onSave}
                  className="text-label flex items-center gap-2 rounded-l-[3px] px-2.5 font-medium transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                >
                  <Icon name="image" />
                  <span role="status">{picture.said ?? "Save picture"}</span>
                </button>
                <Menu
                  label="Other ways to save the picture"
                  above
                  gap={8}
                  trigger={() => <Icon name="chevron-up" />}
                  triggerClassName="grid h-full w-7 place-items-center rounded-r-[3px] border-l border-line transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent pointer-coarse:w-11"
                  items={picture.items}
                />
              </span>
            ) : null}
            <Button variant="ink" className={`${full ? "@max-[940px]:ml-0" : ""} ml-3.5 h-8 shrink-0 px-3.5`} title="Put the part back and show the tools (Esc)" onClick={() => pick(null)}>
              Done
            </Button>
          </>
        ) : (
          <>
            <Menu
              label="View"
              align="left"
              above
              trigger={() => <Face icon="eye" label="View" />}
              gap={8}
              triggerClassName={cell}
              items={viewItems}
            />
            <span className="h-7 w-px shrink-0 bg-line" />
            {TOOLS.filter((t) => tools.includes(t.tool)).map((t) =>
              t.tool === "hang" ? (
                <span key={t.tool} data-tool={t.tool} className="contents">
                  <Menu
                    label={t.title}
                    above
                    trigger={() => <Face icon={t.icon} label={t.label} />}
                    gap={8}
                    triggerClassName={cell}
                    items={boards.map((board) => ({
                      ...board,
                      onSelect: () => {
                        noteKeys()
                        board.onSelect()
                      },
                    }))}
                  />
                </span>
              ) : (
                <button
                  key={t.tool}
                  type="button"
                  data-tool={t.tool}
                  aria-keyshortcuts={t.shortcut}
                  title={t.shortcut ? `${t.title} (${t.shortcut})` : t.title}
                  onClick={() => pick(t.tool)}
                  className={cell}
                >
                  <Face icon={t.icon} label={t.label} />
                </button>
              )
            )}
          </>
        )}
      </div>
      {/* The print card stands in the corner beside the bar. */}
      <span className="min-w-[var(--card,260px)] flex-1" />
      </div>
    </div>
  )
}
