import { useState } from "react";

/** The first six designs of a project with many, each in a cell of the same size. Fewer than that stand in the middle. */
export function Several({ pictures, className = "" }: { pictures: string[]; className?: string }) {
  const some = pictures.slice(0, 6);
  return (
    <span className={`grid size-full ${className}`} style={{ gridTemplateColumns: `repeat(${Math.min(some.length, 3)}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${Math.ceil(some.length / 3)}, minmax(0, 1fr))` }}>
      {some.map((one) => <span key={one} className="grid min-h-0 min-w-0 place-items-center"><img src={one} alt="" draggable={false} loading="lazy" className="h-[76%] max-h-full w-[76%] min-h-0 object-contain" /></span>)}
    </span>
  );
}

/** A project in a grid: its picture, its name, and what it takes. A drawing keeps some air around it, and a photo fills the tile. */
export default function Tile({ title, picture, several, photo, words, lines, note, hint, onOpen }: { title: string; picture: string | null; /** Of a project with many designs: the first six, each in a cell of the same size. */ several?: string[]; photo: boolean; /** Stand in for a picture there is none of. */ words?: string; lines: string[]; /** What somebody wrote about it, in full. */ note?: string; hint?: string; onOpen: () => void }) {
  const [failed, setFailed] = useState(false);
  return (
    <button type="button" title={hint} onClick={onOpen} className="group flex w-full min-w-0 cursor-default flex-col gap-[9px] rounded-[6px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
      <span className="flex aspect-[4/2.72] w-full items-center justify-center overflow-hidden rounded-[6px] border border-panel-edge bg-ground transition-colors group-hover:border-accent">
        {several?.length ? <Several pictures={several} className="p-[5%]" /> : picture && !failed ? (
          <img src={picture} alt="" draggable={false} loading="lazy" onError={() => setFailed(true)} className={photo ? "size-full object-cover" : "h-[76%] w-[74%] object-contain"} />
        ) : words ? <span className="line-clamp-6 px-5 text-center text-[15px] leading-[22px] text-balance wrap-anywhere text-ink">“{words}”</span> : null}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[15px] leading-[22px] font-semibold text-ink">{title}</span>
        {lines.filter(Boolean).map((line, n) => <span key={n} className="truncate text-[13px] leading-[19px] text-on-stage-muted">{line}</span>)}
        {note ? <span className="line-clamp-3 text-[14px] leading-5 text-pretty wrap-anywhere text-ink-soft">{note}</span> : null}
      </span>
    </button>
  );
}
