package app.nurb.android.model

import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

data class PendingMessage(val id: String, val chat: String, val text: String, val agent: String,
    val newPart: Boolean, var part: String?, val photos: List<String> = emptyList(), val files: List<String> = emptyList(),
    val fileNames: List<String> = emptyList(), var state: String = "waiting",
    /** Why it came back, in the computer's words. */
    var why: String? = null,
    /** The part whose conversation it is in, by its id. Null where a project has only one, and in messages kept from before. */
    var talk: String? = null) {
    /** Starts a part in a project that is there. Without a part it starts one of its own. */
    val begins get() = newPart && part != null
    /** What stands for a part that is only words so far. */
    val title get() = text.ifBlank { fileNames.firstOrNull() ?: "From a photo" }
    fun toJson(): JSONObject = json("id" to id, "chat" to chat, "text" to text, "agent" to agent, "new" to newPart, "part" to part,
        "photos" to JSONArray(photos), "files" to JSONArray(files), "fileNames" to JSONArray(fileNames), "state" to state, "why" to why, "talk" to talk)
    fun request(): JSONObject = json("msg" to id, "chat" to chat, "text" to text, "agent" to agent, "new" to newPart, "part" to part,
        "photos" to JSONArray(photos)).apply { if (files.isNotEmpty()) put("files", JSONArray(files)) }
    companion object {
        fun id(): String = UUID.randomUUID().toString().replace("-", "")
        fun from(value: JSONObject): PendingMessage = PendingMessage(value.getString("id"), value.getString("chat"), value.getString("text"),
            value.getString("agent"), value.optBoolean("new"), value.stringOrNull("part"),
            value.optJSONArray("photos")?.strings() ?: emptyList(),
            value.optJSONArray("files")?.strings() ?: emptyList(),
            value.optJSONArray("fileNames")?.strings() ?: emptyList(),
            value.optString("state", "waiting"), value.stringOrNull("why"), value.stringOrNull("talk"))
    }
}

/**
 * The acknowledged message stays here until its transcript row is confirmed. A message is `waiting`, then `handing` from the
 * moment it leaves until the computer answers, then `accepted`. One that came back is `returned`.
 */
class Outbox(value: JSONObject? = null) {
    val messages: MutableList<PendingMessage> = value?.optJSONArray("messages")?.objects()?.map(PendingMessage::from)?.toMutableList() ?: mutableListOf()
    init {
        // Up to 0.1.4 a message that did not go out waited for a tap, so an old one doesn't leave by itself now.
        if (value != null && !value.has("v")) messages.filter { it.state == "waiting" }.forEach { it.state = "returned"; it.why = "This was not sent before the update. Send it again if you still want it." }
    }
    fun saved(): JSONObject = json("v" to 1, "messages" to JSONArray(messages.map { it.toJson() }))
    /** What goes out next. In the order it was written, and nothing that came back, which waits for the person. */
    fun next(): PendingMessage? = messages.firstOrNull { it.state == "waiting" || it.state == "handing" }
    /** Files whose bytes are still needed, to send them again or to put them back in the message box. */
    fun kept(): Set<String> = messages.flatMapTo(mutableSetOf()) { it.photos + it.files }
    /** What was written about an empty part that is gone is about its whole system, or the computer would refuse it. In a project of [own] that is a conversation of its own. */
    fun leave(parts: Set<String>, own: Set<String>): Boolean = messages.filter { it.part in parts && !it.newPart }.onEach { it.part = it.chat.takeIf(own::contains); it.talk = it.part }.isNotEmpty()
    fun of(talk: Talk): List<PendingMessage> = messages.filter(talk::has)
    fun acknowledged(talk: Talk): JSONArray = JSONArray(of(talk).filter { it.state == "accepted" }.map { it.id })
    /** Whether a message still has to start this part: none but the one named [besides] is on its way to. */
    fun starts(part: String, besides: String? = null): Boolean = messages.none { it.begins && it.part == part && it.state != "returned" && it.id != besides }
    /** Parts asked for that the computer doesn't have yet, newest first: in a [project], or without one each in a project of its own. */
    fun asked(project: String?, parts: List<Part>): List<PendingMessage> =
        if (project != null) messages.filter { it.begins && it.chat == project && parts.none { part -> part.id == it.part } }.distinctBy { it.part }.reversed()
        else messages.filter { it.newPart && !it.begins && parts.none { part -> part.projectId == it.chat } }.distinctBy { it.chat }.reversed()
    fun reconcile(chat: String, history: JSONObject) {
        val rows = history.optJSONArray("rows")?.objects()?.map { it.optString("id") }?.toSet() ?: emptySet()
        messages.removeAll { it.chat == chat && it.id in rows }
        val lost = history.optJSONArray("lost")?.strings()?.toSet() ?: emptySet()
        messages.filter { it.chat == chat && it.id in lost && it.state == "accepted" }.forEach { it.state = "returned" }
    }
}
