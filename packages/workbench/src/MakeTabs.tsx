import clsx from "clsx"
import ToolPicture from "./ToolPicture"

/** What is on the stage in Make, once a machine that cuts from a file has more than one sheet, or isn't the only tool.
 *  Each tab has its tool's drawing when the tools differ. */
export default function MakeTabs({ tabs, shown, onShow }: { tabs: { label: string; tool: string }[]; shown: number; onShow: (index: number) => void }) {
  if (tabs.length < 2) return null
  const drawn = new Set(tabs.map((tab) => tab.tool)).size > 1
  return (
    <div role="tablist" aria-label="Sheets" className="panel pointer-events-auto flex max-w-full gap-0.5 overflow-x-auto p-1"
      onKeyDown={(event) => {
        const to = { ArrowRight: shown + 1, ArrowLeft: shown - 1, Home: 0, End: tabs.length - 1 }[event.key]
        if (to === undefined || !tabs[to]) return
        event.preventDefault()
        ;(event.currentTarget.children[to] as HTMLElement).focus()
        onShow(to)
      }}>
      {tabs.map(({ label, tool }, i) => (
        <button key={i} type="button" role="tab" aria-selected={shown === i} tabIndex={shown === i ? 0 : -1} onClick={() => onShow(i)}
          className={clsx("chrome text-label flex h-[34px] shrink-0 items-center gap-[5px] rounded-[8px] pr-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent", drawn ? "pl-[5px]" : "pl-3", shown === i ? "bg-picked text-ink" : "text-ink-soft hover:bg-raised")}>
          {drawn ? <ToolPicture tool={tool} size={28} /> : null}
          {label}
        </button>
      ))}
    </div>
  )
}
