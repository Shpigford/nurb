import { useIsDark } from "@nurb/ui"
import { absolute, type WhatIsKnown } from "./api"

/**
 * A board, sensor or motor nurb had never heard of, on the stage until there is a design: its drawing, with a "?" where
 * nurb doesn't know, and beside it what was found and where that is from.
 */
export default function LookedUp({ found }: { found: WhatIsKnown }) {
  const dark = useIsDark()
  const { picture } = found
  return (
    <div className="@container-[size] absolute inset-0">
      <div className="absolute inset-0 flex items-center gap-8 overflow-y-auto px-8 py-6 [@container(max-width:640px)]:flex-col [@container(max-width:640px)]:gap-5 [@container(max-width:640px)]:px-4">
        <div className="flex h-full min-h-0 min-w-0 flex-1 items-center justify-center [@container(max-width:640px)]:h-[45cqh] [@container(max-width:640px)]:w-full [@container(max-width:640px)]:flex-none">
          <img
            src={absolute(dark ? `${picture.url}?theme=dark` : picture.url)}
            alt={found.picture.says}
            draggable={false}
            className="h-auto max-h-full w-auto max-w-full object-contain transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none"
            style={{ aspectRatio: `${picture.width} / ${picture.height}`, width: picture.width }}
          />
        </div>
        <section aria-label={found.title} className="panel flex w-[min(344px,44cqw)] shrink-0 flex-col [@container(max-width:640px)]:w-full">
          <header className="px-4 py-3.5">
            <h2 className="text-[18px] leading-6 font-semibold text-ink">{found.title}</h2>
            {found.under ? <p className="mt-1 text-[13px] leading-[18px] text-pretty text-muted">{found.under}</p> : null}
          </header>
          <Rows rows={found.rows} />
          {found.open.length ? (
            <>
              <h2 className="border-t border-panel-edge px-4 pt-4 pb-3 text-[18px] leading-6 font-semibold text-ink">{found.open_title}</h2>
              <Rows rows={found.open} />
            </>
          ) : null}
        </section>
      </div>
    </div>
  )
}

function Rows({ rows }: { rows: WhatIsKnown["rows"] }) {
  return (
    <dl>
      {rows.map((row) => (
        <div key={row.what} className="border-t border-panel-edge px-4 py-2.5 text-[14px] leading-5 text-ink">
          <div className="flex justify-between gap-4">
            <dt className="shrink-0">{row.what}</dt>
            <dd className="min-w-0 text-right font-medium">{row.value}</dd>
          </div>
          {row.note ? <p className="mt-0.5 text-[13px] leading-[18px] text-muted">{row.note}</p> : null}
        </div>
      ))}
    </dl>
  )
}
