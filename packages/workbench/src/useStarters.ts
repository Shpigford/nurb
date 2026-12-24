import { useCallback, useEffect, useState } from "react"
import { absolute, fetchStarters, type Starter } from "./api"
import { useLive } from "./live"
import { pickStarters, type Have, type Reach, type StarterPick } from "./starterPicks"

/** The finished parts to offer somebody with these tools: all of them on New part, and a `short` choice in the empty library. Undefined until the engine answers. */
export function useStarters(have: Have | null, reach: Reach, short = false): StarterPick[] | undefined {
  const [starters, setStarters] = useState<Starter[]>()
  const load = useCallback(() => {
    fetchStarters().then((got) => setStarters(got.starters), () => setStarters((had) => had ?? []))
  }, [])
  useEffect(load, [load])
  // The engine came back.
  useLive((event) => { if (!event.id) load() })
  return starters && pickStarters(starters, have, short, reach)
}

/** Its picture, drawn without what the nice-to-have tools they lack would make. */
export function pictureOf({ starter, without }: StarterPick, dark: boolean): string {
  const query = new URLSearchParams([...(dark ? [["theme", "dark"]] : []), ...without.map((tool) => ["without", tool])]).toString()
  return absolute(starter.picture_url) + (query && `?${query}`)
}
