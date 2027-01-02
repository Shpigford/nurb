import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { ApiError, fetchProject, unprinted, type EarlyShape, type Part, type Project } from "./api"
import { rereading, useLive } from "./live"

/** The part with geometry the engine sent ahead of its checks, until a read brings that
 * build or a newer one. Whichever build started last is the one to show, so neither a read
 * that was already on its way nor an older drag can put an older shape back. */
export function withShape(part: Part, id: string, shape: EarlyShape): Part {
  const was = part.build
  if (part.revision_id !== shape.revision_id || (was && was.started_at >= shape.started_at)) return part
  return {
    ...part,
    overrides: shape.overrides,
    next_steps: [],
    // A sketch of a revision that has a shape now is answered.
    sketch: was && was.shown_revision === part.revision ? part.sketch : null,
    needed: undefined,
    looked_up: undefined,
    joints: undefined,
    base: undefined,
    build: {
      id,
      status: "ok",
      passed: true,
      checking: true,
      started_at: shape.started_at,
      finished_at: null,
      error: null,
      findings: [],
      stats: shape.stats,
      glb_url: shape.glb_url,
      render_url: was?.render_url ?? null,
      thumbnail_url: was?.thumbnail_url ?? null,
      shown_revision: part.revision,
      stale: false,
      slice: null,
    },
  }
}

/**
 * One project, kept current. A build lands as a part, a build and a message in the
 * same breath, which is one read (`rereading`). Another project's answer can still
 * arrive last; only the newest wins. Only a 404 reports `missing`, because the caller treats that as gone
 * and lands somewhere else; a dropped connection during an engine restart keeps what
 * is on screen, and the reconnect's refetch tries again.
 */
export function useProject(projectId: string | null): {
  project: Project | null
  missing: boolean
  reload: () => void
} {
  const [project, setProject] = useState<Project | null>(null)
  const [missing, setMissing] = useState(false)
  const [early, setEarly] = useState<Record<string, { id: string; shape: EarlyShape }>>({})
  const seq = useRef(0)
  const asked = useRef<string | null>(null)

  const read = useCallback(async () => {
    const seen = ++seq.current
    // `missing` is about one project. Another one has not been answered for yet, so
    // it starts out present; a refetch of the same one keeps the verdict it earned.
    if (asked.current !== projectId) setMissing(false)
    asked.current = projectId
    if (!projectId) {
      setProject(null)
      return
    }
    // A switch shows nothing rather than the project before it; a refetch of the
    // same project keeps what is on screen until the answer lands.
    setProject((current) => (current?.id === projectId ? current : null))
    return fetchProject(projectId).then(
      (data) => {
        if (seen !== seq.current) return
        setProject(data)
        setMissing(false)
        return data.at
      },
      (error: unknown) => {
        if (seen !== seq.current) return
        if (!(error instanceof ApiError) || error.status !== 404) return
        setProject(null)
        setMissing(true)
      }
    )
  }, [projectId])
  const reload = useMemo(() => rereading(read), [read])

  useEffect(() => reload(), [reload])

  useLive((event) => {
    if (event.kind === "shape") {
      const { id, shape } = event
      if (event.project_id !== projectId) return
      if (shape) return setEarly((was) => ({ ...was, [shape.part_id]: { id, shape } }))
      setEarly((was) => Object.fromEntries(Object.entries(was).filter(([, sent]) => sent.id !== id)))
    }
    // What an agent points at changes nothing about the project.
    if (event.kind.startsWith("show")) return
    // The list of tools somebody has changes no design, only the unit the size of an unprinted one is said in.
    if (event.kind === "tools" && !project?.parts.some(unprinted)) return
    // An engine that came back has forgotten what it was checking. A bench change has no project either.
    if (!event.project_id && event.kind !== "workshop" && event.kind !== "tools") setEarly({})
    // A reconnect arrives with no project, so it refetches too. So does a bench
    // change, because it can move the printer this project prices against.
    if (!event.project_id || event.kind === "workshop" || event.project_id === projectId) reload(event.at)
  })

  const current = useMemo(() => {
    if (!project || !Object.keys(early).length) return project
    return { ...project, parts: project.parts.map((p) => (early[p.id] ? withShape(p, early[p.id].id, early[p.id].shape) : p)) }
  }, [project, early])
  return { project: current, missing, reload }
}
