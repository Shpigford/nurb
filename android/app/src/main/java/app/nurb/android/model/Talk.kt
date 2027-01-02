package app.nurb.android.model

/** Which conversation: a project's, or with [part] the one of a part in it. The pieces of an assembly share the assembly's. The same as `Talk` on the iPhone. */
data class Talk(val chat: String, val part: String? = null) {
    /** What its transcript is called among what is saved. */
    val kept get() = "chat:$chat" + part?.let { ":$it" }.orEmpty()
    /** The project's own, which is about all of its parts. */
    val whole get() = part == chat
    /** A message from before this knows only its project, and stays in sight on each of its parts. */
    fun has(message: PendingMessage) = message.chat == chat && (part == null || message.talk == null || message.talk == part)
}

/** What a piece belongs to. */
fun List<Part>.whole(part: Part): Part? = part.assembly?.let { slug -> find { it.projectId == part.projectId && it.slug == slug } }
/** The part whose conversation this one is in: its assembly's for a piece. */
fun List<Part>.talker(part: Part): String = whole(part)?.id ?: part.id

/**
 * The conversation about a part, about one that was only just asked for, or by the project's id about all of it. With an older
 * computer all parts of a project share one.
 */
fun List<Part>.talk(faces: Map<String, Face>, project: String, about: String?, begun: Boolean): Talk {
    if (about == null || faces[project]?.new == null) return Talk(project)
    // The empty part that a system's first message started goes away with its name, and what was said is the project's own then.
    return Talk(project, find { it.id == about }?.let { talker(it) } ?: if (begun) about else project)
}

/** A project an agent is at work in. [part] is null for the project's own conversation, a part on its own, and from an older computer. */
data class Working(val part: String?) {
    /** When something that waits in this project gets its turn, or null when nothing is before it. */
    fun before(talk: Talk, parts: List<Part>, outbox: Outbox): String? {
        if (talk.part == null || (part ?: talk.chat) == talk.part) return null
        val ahead = part?.let { id -> parts.find { it.id == id }?.name ?: outbox.messages.find { it.begins && it.part == id }?.title }
        return "Starts after ${ahead ?: "the project chat"}"
    }
}
