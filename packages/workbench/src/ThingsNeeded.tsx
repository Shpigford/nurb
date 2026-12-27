import { useIsDark } from "@nurb/ui"
import { absolute, type WhatItTakes } from "./api"

/** As wide as it is drawn, and less when the words beside it leave no more height, or four of them no more width. */
const roomFor = (width: number) => `max(${width * 0.4}px, min(${width}px, calc((100cqh - 300px) * ${width / 490}), ${width / 9.2}cqw))`

/**
 * What an electronics project takes, on the stage until its first shape: what the person has, what to get, and what
 * is in every house. The pictures shrink with the stage, so a small window still shows all of it.
 */
export default function ThingsNeeded({ needed }: { needed: WhatItTakes }) {
  const dark = useIsDark()
  return (
    <div className="@container-[size] absolute inset-0">
      <div className="absolute inset-0 overflow-y-auto overscroll-contain px-8 pt-3 pb-6 [@container(max-height:680px)]:pt-0 [@container(max-height:680px)]:pb-0">
        {needed.groups.map((group, i) => (
          <section
            key={group.title}
            aria-label={group.title}
            className={`flex flex-wrap transition-opacity duration-300 starting:opacity-0 gap-x-[clamp(20px,4cqw,48px)] gap-y-5 py-5 [@container(max-height:680px)]:gap-y-1.5 [@container(max-height:680px)]:py-2.5 motion-reduce:transition-none ${i ? "border-t border-panel-edge" : ""}`}
          >
            <h2 className="w-full text-[20px] leading-7 font-semibold text-ink">{group.title}</h2>
            <ul className="flex min-w-0 flex-1 flex-wrap items-end gap-x-[clamp(16px,5cqw,56px)] gap-y-5 [@container(max-height:680px)]:gap-y-2">
              {group.things.map((thing) => (
                <li key={thing.url} className="flex max-w-60 min-w-24 flex-col items-center text-center">
                  <img
                    src={absolute(dark ? `${thing.url}?theme=dark` : thing.url)}
                    alt=""
                    draggable={false}
                    style={{ width: roomFor(thing.width), aspectRatio: `${thing.width} / ${thing.height}` }}
                  />
                  <span className="mt-2.5 text-[13px] [@container(max-height:680px)]:mt-1.5 leading-[18px] font-medium text-ink">{thing.name}</span>
                  <span className="text-[12px] leading-4 text-on-stage-muted">{thing.note}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
