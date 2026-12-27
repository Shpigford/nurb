import { useCallback, useEffect, useRef, useState } from "react"
import { getSystem, type ProjectSystem } from "./api"
import { useLive } from "./live"

/** What the parts of a project share, read again whenever one of them changes. */
export function useSystem(projectId: string) {
  const [system, setSystem] = useState<ProjectSystem>()
  const [failure, setFailure] = useState("")
  const seq = useRef(0)
  const fail = (e: unknown) => setFailure(e instanceof Error ? e.message : String(e))
  const settled = (next: ProjectSystem) => {
    seq.current++
    setSystem(next)
    setFailure("")
  }
  const load = useCallback(() => {
    const id = ++seq.current
    getSystem(projectId).then(next => {
      if (seq.current === id) setSystem(next)
    }).catch(e => { if (seq.current === id) fail(e) })
  }, [projectId])
  useEffect(load, [load])
  useLive(event => {
    if (event.kind === "project" || event.kind === "workshop" || (event.kind === "part" && event.project_id === projectId)) load()
  })
  return { system, failure, settled, fail }
}
