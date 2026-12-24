import { useCallback, useEffect, useState } from "react";
import { fetchOwned, type Owned } from "@nurb/workbench/api";
import { useLive } from "@nurb/workbench/live";

/** The tools and materials saved on this computer, kept fresh. Undefined until the engine answers, and null where it can't. */
export function useOwned() {
  const [owned, setOwned] = useState<Owned | null>();
  const load = useCallback(() => {
    fetchOwned().then(setOwned, () => setOwned((had) => had ?? null));
  }, []);
  useEffect(load, [load]);
  // A tool saved from a chat or Settings, a printer added or named, and an engine that came back.
  useLive((event) => { if (event.kind === "tools" || event.kind === "workshop" || !event.id) load(); });
  return [owned, setOwned] as const;
}
