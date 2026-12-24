import { useCallback, useEffect, useState } from "react"
import { absolute, fetchStarters, type Starter } from "./api"
import { useLive } from "./live"
import { pickOne, pickStarters, type Have, type Reach, type StarterPick } from "./starterPicks"

/** The finished parts to offer somebody with these tools: all of them on New part, and a `short` choice in the empty library. Undefined until the engine answers. */
export function useStarters(have: Have | null, reach: Reach, short = false): StarterPick[] | undefined {
  const starters = useList()
  return starters && pickStarters(starters, have, short, reach)
}

/** The one starter with this name. Undefined until the engine answers, and null when it has none. */
export function useStarter(name: string | null, have: Have | null, reach: Reach): StarterPick | null | undefined {
  const starters = useList()
  if (!name) return null
  // It always has some, so none at all is an engine that didn't answer.
  if (!starters?.length) return undefined
  const starter = starters.find((one) => one.name === name)
  return starter ? pickOne(starter, have, reach) : null
}

function useList(): Starter[] | undefined {
  const [starters, setStarters] = useState<Starter[]>()
  const load = useCallback(() => {
    fetchStarters().then((got) => setStarters(got.starters), () => setStarters((had) => had ?? []))
  }, [])
  useEffect(load, [load])
  // The engine came back.
  useLive((event) => { if (!event.id) load() })
  return starters
}

/** Its picture, drawn without what the nice-to-have tools they lack would make. */
export function pictureOf({ starter, without }: StarterPick, dark: boolean): string {
  const query = new URLSearchParams([...(dark ? [["theme", "dark"]] : []), ...without.map((tool) => ["without", tool])]).toString()
  return absolute(starter.picture_url) + (query && `?${query}`)
}
