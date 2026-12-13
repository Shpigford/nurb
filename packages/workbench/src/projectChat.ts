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
