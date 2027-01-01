import { useEffect, useState } from "react"
import { subscribe } from "./live"

/** What the engine is busy with for one part: see `progress.py`. */
export interface Progress {
  doing: "waiting" | "starting" | "updating" | "building" | "drawing" | "turning" | "checking" | "checking wood" | "laying" | "ordering" | "picturing"
  name: string | null
  /** This one of how many, only when both are known. */
  done: number | null
  total: number | null
}

/** What the engine is doing for this part right now, or null when it is doing nothing. `part` is its code name. */
export function useProgress(projectId: string | null, part: string | null): Progress | null {
  const [at, setAt] = useState<{ of: string; progress: Progress } | null>(null)
  const of = `${projectId}/${part}`
  useEffect(
    () =>
      subscribe(
        (event) => {
          if (event.kind === "progress" && `${event.project_id}/${event.id}` === of) setAt(event.progress ? { of, progress: event.progress } : null)
        },
        // An engine that went away is doing nothing.
        () => setAt(null)
      ),
    [of]
  )
  return at?.of === of ? at.progress : null
}

/** One line for it. `named` turns a part's code name into what the page calls it. */
export function progressWords({ doing, name, done, total }: Progress, named: (name: string) => string): string {
  const it = name ? named(name) : null
  switch (doing) {
    case "waiting":
      return it ? `Finishing ${it} first` : "Getting ready"
    case "starting":
      return "Starting the engine"
    case "updating":
      return done && total ? `Updating ${done} of ${total} parts` : "Putting the parts together"
    case "building":
      return `Building ${it ?? "the parts"}`
    case "drawing":
      return "Drawing the pieces"
    case "turning":
      return `Checking how ${it ?? "it"} turns`
    case "checking":
      return `Checking ${it ?? "each piece"}`
    case "checking wood":
      return "Checking how the pieces fit together"
    case "laying":
      return "Laying out the pieces"
    case "ordering":
      return "Working out the order"
    case "picturing":
      return "Drawing the pictures"
  }
}

/** What it is on and how far, apart from each other, for where they stand in two places. */
export interface Doing {
  what: string
  count: string | null
}
export const doingOf = (progress: Progress, named: (name: string) => string): Doing => ({
  what: progress.doing === "updating" ? "Putting the parts together" : progressWords(progress, named),
  count: progress.done && progress.total ? `${progress.done} of ${progress.total}` : null,
})

/** The same with its count, for where there is no bar beside it. */
export const progressLine = (progress: Progress, named: (name: string) => string): string =>
  progressWords(progress, named) + (progress.doing !== "updating" && progress.done && progress.total ? `, ${progress.done} of ${progress.total}` : "")
