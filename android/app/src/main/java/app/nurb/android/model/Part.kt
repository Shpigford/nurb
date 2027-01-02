package app.nurb.android.model

import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

fun JSONObject.stringOrNull(key: String): String? = if (isNull(key)) null else optString(key).takeIf { it.isNotEmpty() }
/** A row for something the person did to the part on the computer, like a hole added by hand. The computer signs it "You", and nobody said it. */
/** What to cut, order and buy, from `part.get`, under the computer's words for each. A print-only part has one group, its hardware. */
val JSONObject.needs: List<Pair<String, List<JSONObject>>> get() {
    val rows = optJSONArray("hardware")?.objects() ?: return emptyList()
    if (!mixed) return if (rows.isEmpty()) emptyList() else listOf("Hardware" to rows)
    val ways = rows.groupBy { when (it.optString("kind")) { "sheet" -> "Cut"; "ordered" -> "Order"; "loose" -> "Other pieces"; else -> "Buy" } }
    return listOf("Cut", "Order", "Buy", "Other pieces").mapNotNull { way -> ways[way]?.let { way to it } }
}
/** What to say where the 3D view would be, while there is no shape. */
val Part?.waiting: String get() = when (this?.state) {
    "unbuilt" -> "Not built yet. Open it in nurb on your computer. A part somebody shared asks there before it builds the first time."
    "failed" -> "This part did not build. Ask for a fix in the chat."
    else -> "The part appears here as it is made."
}
/** Some of it is cut, ordered or bought instead of printed. */
val JSONObject.mixed get() = optJSONArray("hardware")?.objects()?.any { it.optString("kind") in setOf("sheet", "ordered", "bought", "loose") } == true
/** Nothing in it is printed, so there is no print file. The computer offers the file first whenever there is one, unless something has to be fixed. */
val JSONObject.unprinted get() = mixed && optJSONArray("next_steps")?.objects()?.none { it.optString("id") in setOf("print_file", "fix") } == true

val JSONObject.did get() = !optBoolean("mine") && stringOrNull("agent") == "You"
fun JSONArray.objects(): List<JSONObject> = (0 until length()).mapNotNull { optJSONObject(it) }
fun JSONArray.strings(): List<String> = (0 until length()).mapNotNull { optString(it).takeIf(String::isNotEmpty) }
fun json(vararg entries: Pair<String, Any?>): JSONObject = JSONObject().apply { entries.forEach { (key, value) -> put(key, value ?: JSONObject.NULL) } }

data class Part(val id: String, val name: String, val projectId: String, val projectName: String,
    val folder: Boolean, val assembly: String?, val state: String, val verdict: String, val checks: Int,
    val dimensions: List<Double>, val builtAt: String, val glb: String?, val picture: String?, val revision: Int, val pictureDark: String? = null,
    val publicUrl: String? = null, val linkCurrent: Boolean = false,
    /** Some of it is cut, ordered or bought instead of printed. An older computer does not say. */
    val mixed: Boolean = false,
    /** It has something to put together, so it has steps. An older computer does not say. */
    val assembles: Boolean = false,
    /** The computer has its steps for the shape on screen. False while a size isn't saved there, null from an older computer. */
    val steps: Boolean? = null,
    /** Where somebody is who is building it. */
    val place: StepPlace? = null,
    /** What its pieces name in `assembly`. */
    val slug: String = "",
    /** "Needs 2 pins and 2 locking keys": what a part of a system can't be used without, in the computer's words. */
    val needs: String? = null) {
    val size: String get() = if (dimensions.size == 3) dimensions.joinToString(" × ") {
        String.format(Locale.getDefault(), "%.1f", it).removeSuffix(".0").removeSuffix(",0")
    } + " mm" else ""
    val headline: String get() = when (state) {
        "draft" -> "Not made yet"
        "unbuilt" -> "Not built yet"
        "building" -> "Building"
        "failed" -> if (glb == null) "The build did not work" else "The last change did not build"
        // A warning is the agent's to act on. An older computer still sends one, and it reads as ready.
        else -> if (verdict == "fail") "Needs a fix" else if (mixed) "Ready to make" else "Ready to print"
    }
    companion object {
        fun from(value: JSONObject): Part {
            val project = value.getJSONObject("project")
            val sizes = value.optJSONArray("size_mm") ?: value.optJSONArray("sizeMm") ?: JSONArray()
            return Part(value.getString("id"), value.optString("name", "Untitled part"), project.getString("id"), project.optString("name", "Project"),
                project.optBoolean("folder"), value.stringOrNull("assembly"), value.optString("state", "unbuilt"), value.optString("verdict", "none"), value.optInt("checks"),
                (0 until sizes.length()).map { sizes.optDouble(it) }.filter { it.isFinite() }, value.stringOrNull("built_at") ?: value.optString("builtAt"),
                value.stringOrNull("glb"), value.stringOrNull("picture"), value.optInt("revision"),
                value.stringOrNull("picture_dark") ?: value.stringOrNull("pictureDark"),
                value.optJSONObject("link")?.stringOrNull("url"), value.optJSONObject("link")?.optBoolean("current") == true, value.optBoolean("mixed"), value.optBoolean("assembles"), if (value.isNull("steps")) null else value.optBoolean("steps"), StepPlace.read(value.optJSONObject("place")), value.optString("slug"), value.stringOrNull("needs"))
        }
        fun library(value: JSONObject): List<Part> = (value.optJSONArray("parts") ?: JSONArray()).objects().map(::from)
            .sortedWith(compareByDescending<Part> { it.state == "draft" }.thenByDescending { it.builtAt }.thenBy { it.name.lowercase() })
    }
}

/** What the card of a project shows. An older computer sends none, and then it shows the newest part. */
data class Face(
    /** The parts on it, one to four, the main thing first. */
    val main: List<String>,
    /** The parts of a system that count, without its test print. Null for a project that is no system. */
    val members: List<String>? = null,
    /** All of a system in place, null while nothing in it is built. */
    val picture: String? = null, val pictureDark: String? = null,
    /** Whether a part can be started in it from here. Null from a computer that can't do that yet. */
    val new: New? = null) {
    /** With TRUST it is somebody else's code, and nobody said yes to it on the computer. */
    enum class New { YES, TRUST }
    companion object {
        fun library(value: JSONObject): Map<String, Face> = (value.optJSONArray("projects") ?: JSONArray()).objects().associate { said ->
            val system = said.optJSONObject("system")
            said.optString("id") to Face(said.optJSONArray("main")?.strings() ?: emptyList(), system?.let { it.optJSONArray("members")?.strings() ?: emptyList() },
                system?.stringOrNull("picture"), system?.stringOrNull("picture_dark"),
                // A word this app doesn't know is no yes.
                said.stringOrNull("new")?.let { if (it == "yes") New.YES else New.TRUST })
        }
    }
}

/** Whether the library and the project's page list it. A piece is reached through what it is in, unless it is a part of its system by itself and only shown together with others. */
fun Map<String, Face>.lists(part: Part) = part.assembly == null || this[part.projectId]?.members?.contains(part.id) == true
