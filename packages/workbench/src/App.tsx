import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { ChatPanel, EmptyShelf, HeaderStack, Stage, StageEmpty } from "@nurb/ui"
import { fetchProjects, type ProjectSummary } from "./api"
import { useLive } from "./live"
import { readSelection, writeSelection } from "./selection"
import PartView from "./PartView"
import Transcript from "./Transcript"
import { projectChat } from "./projectChat"
import { useProject } from "./useProject"
import { useWhole } from "./useWhole"

export default function App() {
  const initial = useMemo(readSelection, [])
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [projectId, setProjectId] = useState<string | null>(initial.project)
  const [partName, setPartName] = useState<string | null>(initial.part)
  const [loadedProjects, setLoadedProjects] = useState(false)

  // Two lists land at once after a build, so an older answer can arrive last.
  const listSeq = useRef(0)

  const loadProjects = useCallback(async () => {
    const seq = ++listSeq.current
    const data = await fetchProjects().catch(() => null)
    if (!data || seq !== listSeq.current) return
    setProjects(data.projects)
    setLoadedProjects(true)
    setProjectId((current) => current ?? data.projects[0]?.id ?? null)
  }, [])

  const { project, missing } = useProject(projectId)
  const { choose, arrive } = useWhole({ projectId, project, open: partName, show: setPartName, link: initial })

  useEffect(() => {
    void loadProjects()
  }, [loadProjects])

  // The link named a project that is gone, so fall back to one that is here.
  useEffect(() => {
    if (!missing) return
    setProjectId(null)
    void loadProjects()
  }, [missing, loadProjects])

  useLive((event) => {
    // A reconnect arrives with no project, so the list refetches too. Every project
    // event refetches, because one is how a project arrives and how it goes, and
    // "already in the list" is exactly the case a delete leaves behind.
    if (!event.project_id || event.kind === "project") void loadProjects()
  })

  const parts = project?.parts ?? []
  // A folder with no part named opens on the folder itself.
  const part = parts.find((p) => p.name === partName) ?? (project?.folder ? null : parts[0] ?? null)
  const chat = project?.folder ? projectChat(project.id, parts, project.messages, partName) : null
  const messages = project?.folder ? chat?.messages ?? [] : project?.messages ?? []
  const label = project?.folder && !partName ? "Project chat" : "Chat"

  useEffect(() => {
    // Until the project has loaded there is no resolved part, and writing then
    // would strip the part the deep link asked for.
    if (projectId && project?.id !== projectId) return
    writeSelection({ project: projectId, part: part?.name ?? null })
  }, [projectId, project?.id, part?.name])

  if (loadedProjects && projects.length === 0) {
    return (
      <Stage>
        <StageEmpty>
          <EmptyShelf />
          <p className="text-caption max-w-[40ch] text-center text-on-stage-muted">
            Add the nurb connection to your agent, then ask it for a part.
          </p>
        </StageEmpty>
      </Stage>
    )
  }

  return (
    <PartView
      project={project}
      earlierChats={chat?.history}
      opening={Boolean(projectId) && !project}
      partName={partName}
      onSelectPart={(name) => {
        if (projectId) choose(projectId, name)
        setPartName(name)
      }}
      onPartRenamed={(was, name) => setPartName((open) => (open === was ? name : open))}
      header={{
        start: (
          <HeaderStack
            // The breadcrumb names the project that is open; this switches to another.
            className="max-sm:px-2!"
            label="Switch to"
            value={
              <select
                aria-label="Project"
                value={projectId ?? ""}
                onChange={(e) => {
                  setProjectId(e.target.value)
                  setPartName(null)
                  arrive(e.target.value)
                }}
                className="text-label -mx-1 max-w-[180px] max-sm:max-w-[16vw] rounded-control bg-transparent px-1 text-ink hover:bg-raised"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            }
          />
        ),
      }}
      chatReplies={messages.filter((m) => m.role !== "user").length}
      chat={
        <ChatPanel
          key={chat?.id ?? projectId}
          strip={{ label, trailing: `${messages.length} ${messages.length === 1 ? "turn" : "turns"}` }}
          composer={
            <p className="text-caption text-muted">The agent talks here through the nurb connection.</p>
          }
        >
          <Transcript messages={messages} onStage={part?.base?.need?.id} />
        </ChatPanel>
      }
    />
  )
}
