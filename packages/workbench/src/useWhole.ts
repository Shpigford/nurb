import { useCallback, useLayoutEffect, useRef, useState } from "react"
import type { Project } from "./api"
import { chosen, toShow, type Choice } from "./whole"

const KEY = "nurb.chosen"

const read = (): Record<string, Choice> => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}
  } catch {
    return {}
  }
}

/** Goes to the whole thing by itself (`toShow`), and remembers for each project which part somebody chose instead. */
export function useWhole({ projectId, project, open, show, link }: {
  projectId: string | null
  project: Project | null
  open: string | null
  show: (name: string) => void
  /** What a page's address named when it opened. A part named there is shown, until a whole thing appears. */
  link?: { project: string | null; part: string | null }
}) {
  const choices = useRef<Record<string, Choice>>(null)
  choices.current ??= read()
  // A part chosen before its project, or its row, is here.
  const asked = useRef<{ project: string; name: string; linked?: boolean } | null>(
    link?.project && link.part ? { project: link.project, name: link.part, linked: true } : null
  )
  const [arriving, setArriving] = useState<string | true | null>(link && !link.part ? true : null)
  const here = useRef(project)
  here.current = project?.id === projectId ? project : null

  const keep = (id: string, choice: Choice | null) => {
    const { [id]: _, ...rest } = choices.current!
    choices.current = choice ? { ...rest, [id]: choice } : rest
    try {
      localStorage.setItem(KEY, JSON.stringify(choices.current))
    } catch {
      // Remembered for this run only.
    }
  }

  /** Somebody went to this part, or with null to the overview. */
  const choose = useCallback((id: string, name: string | null) => {
    setArriving(null)
    const now = here.current?.id === id ? here.current : null
    const part = now?.parts.find((p) => p.name === name)
    asked.current = name && !part ? { project: id, name } : null
    if (!name) keep(id, null)
    else if (now && part) keep(id, chosen(now, part.id))
  }, [])

  // Before the page is drawn, so an opened project never shows another part first.
  useLayoutEffect(() => {
    if (!project || project.id !== projectId) return
    const waiting = asked.current
    if (waiting?.project === project.id && waiting.name === open) {
      const part = project.parts.find((p) => p.name === open)
      if (!part) return
      keep(project.id, { ...chosen(project, part.id), ...(waiting.linked ? { said: "" } : {}) })
    }
    asked.current = null
    const choice = choices.current![project.id]
    const next = toShow(project, open, choice, arriving === true || arriving === project.id)
    if (arriving) setArriving(null)
    if (next && next !== open) return show(next)
    // Whoever stays with their part while the whole thing appears has seen it, so their next message moves nothing.
    const part = choice && project.parts.find((p) => p.id === choice.part)
    if (part && part.name === open) {
      const { knew } = chosen(project, part.id)
      if (knew.some((id) => !choice.knew.includes(id))) keep(project.id, { ...choice, knew: [...new Set([...choice.knew, ...knew])] })
    }
  }, [projectId, project, open, arriving, show])

  /** A project was opened, and none of its parts asked for. */
  const arrive = useCallback((id: string) => {
    asked.current = null
    setArriving(id)
  }, [])

  return { choose, arrive }
}
