type Member = { id: string; name: string; assembly?: string | null }

// The engine already resolves nested pieces to their outermost assembly.
// Overview has its own session, separate from the older shared conversation.
export function projectChat<T extends { part?: string | null; project_chat?: boolean }>(
  projectId: string,
  parts: Member[],
  messages: T[],
  selected: string | null,
  draftId: string | null = null,
) {
  const byName = new Map(parts.map((part) => [part.name, part]))
  const owner = (name: string | null | undefined) => {
    const part = name ? byName.get(name) : undefined
    return (part?.assembly && byName.get(part.assembly)?.id) || part?.id || null
  }
  if (!selected) {
    const current: T[] = []
    const history: T[] = []
    for (const message of messages) {
      if (owner(message.part)) continue
      if (!message.part && message.project_chat) current.push(message)
      else history.push(message)
    }
    return { id: projectId, messages: current, history }
  }
  const id = owner(selected) ?? draftId
  // Selection can arrive before the draft's row, or just ahead of a rename.
  if (!id) return null
  return { id, messages: messages.filter((message) => owner(message.part) === id) }
}

/**
 * The conversation a turn is in now. A turn keeps the id it started under, while the agent's own work moves the
 * conversation: a second part makes a project of a part on its own, and an assembly takes in the parts it places.
 * What the person said is filed under the part it is about, and that follows every one of those changes.
 */
export function turnChat(
  project: { id: string; folder: boolean; parts: Member[]; messages: { id: string; role: string; part?: string | null; from_library?: string }[] },
  chatId: string | null | undefined,
  message?: string | null,
): string | null {
  if (!project.folder) return null
  const part = project.parts.find((p) => p.id === chatId)
  // The project's own chat, or a new part whose row is not here yet.
  if (chatId && !part) return chatId
  const asked = project.messages.find((m) => m.id === message) ?? [...project.messages].reverse().find((m) => m.role === "user" && !m.from_library)
  const about = part ?? project.parts.find((p) => p.name === asked?.part)
  if (!about) return project.id
  return project.parts.find((p) => p.name === about.assembly)?.id ?? about.id
}
