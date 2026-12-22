import { createContext, useContext, type ReactNode } from "react"
import { IconButton } from "../Button"
import PanelStrip from "../PanelStrip"

export interface ChatPanelProps {
  strip: { label: string; trailing?: ReactNode }
  /** The agent picker, which lives in the strip's trailing area on the desktop. */
  picker?: ReactNode
  children: ReactNode
  composer: ReactNode
  /** Kept mounted but out of view, so a background conversation stays alive. */
  hidden?: boolean
  /** The desktop drags its window by the strip. */
  dragRegion?: boolean
}

/** Folds the chat away. The page that can give its room to the part provides it; anywhere else the panel has no button for it. */
export const FoldChatContext = createContext<{ fold: () => void; keys: string } | null>(null)

// The conversation panel: 372 wide, or 304 in a window too narrow for that beside a part. The transcript scrolls between a strip and a pinned composer.
export default function ChatPanel({ strip, picker, children, composer, hidden, dragRegion }: ChatPanelProps) {
  const folding = useContext(FoldChatContext)
  return (
    <section className="panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden" hidden={hidden}>
      <div {...(dragRegion ? { "data-tauri-drag-region": true } : {})}>
        <PanelStrip
          label={strip.label}
          inset={14}
          trailing={
            picker || strip.trailing || folding ? (
              <span className="flex min-w-0 items-center gap-2">
                {strip.trailing}
                {picker}
                {folding ? <IconButton icon="sidebar" label={`Fold the chat (${folding.keys})`} className="-mr-2" onClick={folding.fold} /> : null}
              </span>
            ) : undefined
          }
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      <div className="shrink-0 p-4 pt-0">{composer}</div>
    </section>
  )
}
