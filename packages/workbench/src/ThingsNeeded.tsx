import { useIsDark } from "@nurb/ui"
import { useRef, useState } from "react"
import { absolute, type WhatItTakes } from "./api"
import { LookingUp, StagePrice } from "./costs"

type Thing = WhatItTakes["groups"][number]["things"][number]

/** "100 nF" and "20 × 12 mm" stay on one line. */
const together = (text: string) => text.replace(/(\d) (?=×|[\p{L}Ω]{1,4}(?![\p{L}\d]))/gu, "$1\u00a0").replace(/× (?=\d)/g, "×\u00a0")

/** What it is called, what it does here and what it costs. */
const Words = ({ name, note, price }: Thing) => (
  <>
    <span className="block text-[13px] leading-[18px] font-medium text-ink">{together(name)}</span>
    <span className="block text-[12px] leading-4 text-on-stage-muted">{together(note)}</span>
    <StagePrice name={name} price={price} />
  </>
)

/** The same columns in every group, so the eye goes down as well as across. In a low window the pictures give way first. */
const COLUMNS = "grid grid-cols-[repeat(auto-fill,minmax(168px,1fr))] gap-x-5"

/** What the white ground of a shop's photo turns into: pure white is the loudest thing on the page, and most of all on the dark one. */
const TILE = { light: "#f2f7fc", dark: "#c3cbd6" }

/** The drawing at once, and the photo of a certain product in its place as soon as it is there. Nothing moves for it. */
function Picture({ thing, dark }: { thing: Thing; dark: boolean }) {
  const [there, setThere] = useState<string>()
  const photo = thing.photo
  const shown = photo && there === photo.url
  return (
    <div className="relative mb-2.5 flex h-[calc(92px*var(--small))] items-center [@container(max-height:680px)]:mb-1.5">
      {thing.url && !shown ? (
        <img
          src={absolute(dark ? `${thing.url}${thing.url.includes("?") ? "&" : "?"}theme=dark` : thing.url)}
          alt=""
          draggable={false}
          style={{ width: `calc(${thing.width}px * var(--small))`, aspectRatio: `${thing.width} / ${thing.height}` }}
        />
      ) : null}
      {photo ? (
        <span
          className={`absolute left-0 overflow-hidden rounded-lg transition-opacity duration-200 motion-reduce:transition-none ${shown ? "" : "opacity-0"}`}
          style={{ width: `calc(${photo.width}px * var(--small))`, aspectRatio: `${photo.width} / ${photo.height}`, background: TILE[dark ? "dark" : "light"] }}
        >
          <img src={absolute(photo.url)} alt="" draggable={false} onLoad={() => setThere(photo.url)} className="size-full mix-blend-multiply" />
        </span>
      ) : null}
    </div>
  )
}

/**
 * What an electronics project takes, on the stage until its first shape: what the person has, what to get, and what
 * is in every house. A thing without a picture stands below the others with its words alone, because a box with its name on it
 * tells nobody what to look for.
 */
export default function ThingsNeeded({ needed }: { needed: WhatItTakes }) {
  const dark = useIsDark()
  // A place that was kept for a photo stays one until somebody opens the list again, also when none came.
  const places = useRef(new Set<string>())
  for (const { things } of needed.groups) for (const { name, url, photo } of things) if (url || photo !== undefined) places.current.add(`${needed.id} ${name}`)
  const hasPlace = ({ name }: Thing) => places.current.has(`${needed.id} ${name}`)
  return (
    <div className="@container-[size] absolute inset-0">
      <div className="absolute inset-0 overflow-y-auto overscroll-contain px-8 pt-3 pb-6 [--small:1] [@container(max-height:680px)]:pt-0 [@container(max-height:680px)]:pb-0 [@container(max-height:680px)]:[--small:0.72]">
        {needed.groups.map((group, i) => {
          const pictured = group.things.filter(hasPlace)
          const bare = group.things.filter((thing) => !hasPlace(thing))
          return (
            <section
              key={group.title}
              aria-label={group.title}
              className={`grid gap-y-5 py-5 transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none [@container(max-height:680px)]:gap-y-2.5 [@container(max-height:680px)]:py-2.5 ${i ? "border-t border-panel-edge" : ""}`}
            >
              <h2 className="text-[20px] leading-7 font-semibold text-ink">{group.title}</h2>
              {pictured.length ? (
                <ul className={`${COLUMNS} gap-y-6 [@container(max-height:680px)]:gap-y-3`}>
                  {pictured.map((thing) => (
                    <li key={thing.name}>
                      <Picture thing={thing} dark={dark} />
                      <Words {...thing} />
                    </li>
                  ))}
                </ul>
              ) : null}
              {bare.length ? (
                <ul className={`${COLUMNS} gap-y-3`}>
                  {bare.map((thing) => (
                    <li key={thing.name}>
                      <Words {...thing} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          )
        })}
        {needed.words?.length || needed.looking ? (
          <div className="flex max-w-[860px] flex-col gap-1.5 border-t border-panel-edge py-4 text-[14px] leading-5 text-ink [@container(max-height:680px)]:gap-0.5 [@container(max-height:680px)]:py-2.5">
            {needed.words?.map((words) => (
              <p key={words}>{words}</p>
            ))}
            {needed.looking ? <LookingUp /> : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
