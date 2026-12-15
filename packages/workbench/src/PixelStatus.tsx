import "./ExportPrompt.css"

// The middle row leads the outer rows by one beat, forming a moving chevron.
const pixelBeats = [1, 2, 3, 0, 1, 2, 1, 2, 3]

export default function PixelStatus({ children }: { children: string }) {
  return (
    <span role="status" className="flex items-center gap-2.5 text-xs font-medium text-muted">
      <span aria-hidden="true" className="grid shrink-0 grid-cols-3 gap-[1.5px]">
        {pixelBeats.map((beat, i) => <span key={i} className="export-pixel size-1 rounded-[1px] bg-accent"
          style={{ animationDelay: `${beat * 90}ms` }} />)}
      </span>
      <span className="export-shimmer">{children}</span>
    </span>
  )
}
