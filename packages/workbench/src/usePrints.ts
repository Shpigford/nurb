import { useCallback, useEffect, useMemo, useState } from "react"
import { fetchRefit, sayRefit, setPlate, type Part, type PlateChoice, type Project, type Refit } from "./api"
import { rereading, useLive } from "./live"

/** The answer, asked again whenever a part or the project changes, and what the person says to it. */
export function useRefit(project: Pick<Project, "id" | "folder" | "systems"> | null | undefined) {
  const id = project?.systems && project.folder ? project.id : null
  const [refit, setRefit] = useState<Refit | null>(null)
  const ask = useMemo(() => rereading(async () => {
    if (!id) return
    const said = await fetchRefit(id)
    setRefit(said.refit)
    return said.at
  }), [id])
  useEffect(() => {
    setRefit(null)
    ask()
  }, [ask])
  useLive((event) => {
    if (id && (event.project_id === id || !event.project_id) && (event.kind === "part" || event.kind === "build" || event.kind === "project")) ask(event.at)
  })
  const say = useCallback(
    async (said: { printed?: string[]; closed?: boolean }) => {
      if (!id || !refit) return
      setRefit((await sayRefit(id, { id: refit.id, ...said })).refit)
    },
    [id, refit]
  )
  return { refit, say }
}

/** Puts one of each of these on the project's print plate, and nothing else. */
export function plateOnly(projectId: string, parts: Part[], plate: Project["plate"], wanted: string[]) {
  const rows: Record<string, PlateChoice> = {}
  for (const key of [...parts.map((part) => part.id), ...Object.keys(plate?.parts ?? {})]) rows[key] = { on: false }
  for (const id of wanted) rows[id] = { count: 1, on: true }
  return setPlate(projectId, { parts: rows })
}

/** Said by the line in the chat, and heard by the page the chat stands beside. */
export const PRINTS = "nurb:prints"
