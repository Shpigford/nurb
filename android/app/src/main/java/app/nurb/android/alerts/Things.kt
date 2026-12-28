package app.nurb.android.alerts

import android.content.Context
import android.util.AtomicFile
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/** Something a person made that can write to this phone, as their computer tells it. All of it can come from somebody else's project, so it is only ever shown as plain text. */
data class Thing(val id: String, val list: String, val name: String, val called: String, val says: List<String>) {
    /** Its name at the start of a sentence. */
    val begins get() = called.replaceFirstChar(Char::uppercaseChar)
    fun json(): JSONObject = JSONObject().put("thing", id).put("list", list).put("name", name).put("called", called).put("says", JSONArray(says))
    companion object {
        private val hex = Regex("[0-9a-f]{32}")
        private fun plain(text: String, most: Int) = text.filterNot { it.isISOControl() || it.category == CharCategory.FORMAT }.trim().let { if (it.length > most) it.take(most - 1).trimEnd() + "…" else it }
        /** Null when it is not something this phone could ask about. */
        fun read(said: JSONObject): Thing? {
            val id = said.optString("thing"); val list = said.optString("list")
            val name = plain(said.optString("name"), 40)
            val says = said.optJSONArray("says")?.let { all -> (0 until all.length()).map { plain(all.optString(it), 120) } }.orEmpty()
            if (!hex.matches(id) || !hex.matches(list) || name.isEmpty() || says.size !in 1..20 || says.any { it.isEmpty() }) return null
            return Thing(id, list, name, plain(said.optString("called"), 40).ifEmpty { name }, says)
        }
    }
}

/** A message that arrived, in the words it was shown with. */
data class Said(val words: String, val at: Long)

/** A yes: the thing as it was when the person agreed, and the key that takes the yes back without the computer. */
data class Yes(val thing: Thing, val room: String, val stop: String, val address: String, val said: List<Said>)

/**
 * What this phone said yes and no to, and what arrived. Kept here and nowhere else, because an alert is read from it with no
 * computer in reach. Alerts come in on Google's thread, so everything is behind one lock.
 */
class Things private constructor(private val file: AtomicFile) {
    private var yes = listOf<Yes>()
    private var no = listOf<String>()
    /** Yeses the person took back that the relay has not heard of yet: the room and the key. */
    private var ending = listOf<Pair<String, String>>()
    /** Called on whichever thread changed something. */
    @Volatile var changed: (() -> Unit)? = null

    init {
        runCatching { JSONObject(file.openRead().bufferedReader().use { it.readText() }) }.getOrNull()?.let { kept ->
            yes = kept.optJSONArray("yes").all().mapNotNull { one ->
                Thing.read(one)?.let { Yes(it, one.optString("room"), one.optString("stop"), one.optString("address"), one.optJSONArray("said").all().map { said -> Said(said.optString("words"), said.optLong("at")) }) }
            }
            no = kept.optJSONArray("no")?.let { all -> (0 until all.length()).map(all::optString) }.orEmpty()
            ending = kept.optJSONArray("ending").all().map { it.optString("room") to it.optString("stop") }
        }
    }

    @Synchronized fun all() = yes
    @Synchronized fun find(id: String) = yes.find { it.thing.id == id }
    @Synchronized fun toEnd() = ending
    /** The first of these the person has no answer for. A thing with other sentences by now is asked about again. */
    @Synchronized fun toAsk(offered: List<Thing>) = offered.firstOrNull { thing -> thing.list !in no && yes.none { it.thing == thing } }

    @Synchronized fun agree(thing: Thing, room: String, stop: String, address: String) {
        yes = yes.filter { it.thing.id != thing.id } + Yes(thing, room, stop, address, find(thing.id)?.said.orEmpty())
        no = no - thing.list
        save()
    }
    @Synchronized fun decline(thing: Thing) { no = (no - thing.list + thing.list).takeLast(100); save() }
    @Synchronized fun moved(stop: String, address: String) { yes = yes.map { if (it.stop == stop) it.copy(address = address) else it }; save() }
    /** Ends it here at once. The relay hears of it from [toEnd], now or when there is internet again. */
    @Synchronized fun stop(id: String) {
        val one = find(id) ?: return
        yes = yes - one; ending = ending + (one.room to one.stop); no = (no - one.thing.list + one.thing.list).takeLast(100)
        save()
    }
    @Synchronized fun ended(stop: String) { ending = ending.filter { it.second != stop }; save() }
    /** The computer no longer has these, and the relay forgot them with it. */
    @Synchronized fun keepOnly(ids: Set<String>) { if (yes.any { it.thing.id !in ids }) { yes = yes.filter { it.thing.id in ids }; save() } }
    /** This phone leaves its computer: every yes is taken back. */
    @Synchronized fun leave() { ending = ending + yes.map { it.room to it.stop }; yes = emptyList(); no = emptyList(); save() }
    @Synchronized fun heard(id: String, said: Said) {
        yes = yes.map { if (it.thing.id == id && said !in it.said) it.copy(said = (it.said + said).sortedByDescending(Said::at).take(50)) else it }
        save()
    }

    private fun save() {
        val kept = JSONObject()
            .put("yes", JSONArray(yes.map { one -> one.thing.json().put("room", one.room).put("stop", one.stop).put("address", one.address).put("said", JSONArray(one.said.map { JSONObject().put("words", it.words).put("at", it.at) })) }))
            .put("no", JSONArray(no)).put("ending", JSONArray(ending.map { JSONObject().put("room", it.first).put("stop", it.second) }))
        val out = file.startWrite()
        try { out.write(kept.toString().toByteArray()); file.finishWrite(out) } catch (error: Exception) { file.failWrite(out); throw error }
        changed?.invoke()
    }

    companion object {
        private var one: Things? = null
        @Synchronized fun of(context: Context) = one ?: Things(AtomicFile(File(context.applicationContext.noBackupFilesDir, "things.json"))).also { one = it }
        /** For tests, beside the one the app uses. */
        internal fun at(file: File) = Things(AtomicFile(file))
        private fun JSONArray?.all(): List<JSONObject> = this?.let { all -> (0 until all.length()).mapNotNull(all::optJSONObject) }.orEmpty()

        /**
         * What an alert from a thing says: its name, and the sentence with that number from the list the person agreed to. A
         * number from any other list gets words that are true for all of them. [time] writes a moment as this phone does.
         */
        fun words(one: Yes, said: Map<String, String>, time: (Long) -> String): Pair<String, String>? = when (said["kind"]) {
            "thing_says" -> {
                val sentence = said["say"]?.toIntOrNull()?.takeIf { said["list"] == one.thing.list }?.let { one.thing.says.getOrNull(it - 1) }
                if (sentence != null) one.thing.name to sentence else one.thing.name to "It has news. Open nurb to see what it can say now."
            }
            "thing_quiet" -> one.thing.name to "${one.thing.begins} hasn’t said anything since ${time((said["at"]?.toLongOrNull() ?: return null) * 1000)}. Does it have power and Wi-Fi?"
            "thing_back" -> one.thing.name to "${one.thing.begins} is back."
            "thing_test" -> one.thing.name to "This is the test message. It works."
            else -> null
        }
    }
}
