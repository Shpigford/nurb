package app.nurb.android.model

import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

fun JSONObject.stringOrNull(key: String): String? = if (isNull(key)) null else optString(key).takeIf { it.isNotEmpty() }
/** A row for something the person did to the part on the computer, like a hole added by hand. The computer signs it "You", and nobody said it. */
val JSONObject.did get() = !optBoolean("mine") && stringOrNull("agent") == "You"
fun JSONArray.objects(): List<JSONObject> = (0 until length()).mapNotNull { optJSONObject(it) }
fun JSONArray.strings(): List<String> = (0 until length()).mapNotNull { optString(it).takeIf(String::isNotEmpty) }
fun json(vararg entries: Pair<String, Any?>): JSONObject = JSONObject().apply { entries.forEach { (key, value) -> put(key, value ?: JSONObject.NULL) } }

data class Part(val id: String, val name: String, val projectId: String, val projectName: String,
    val folder: Boolean, val assembly: String?, val state: String, val verdict: String, val checks: Int,
    val dimensions: List<Double>, val builtAt: String, val glb: String?, val picture: String?, val revision: Int, val pictureDark: String? = null,
    val publicUrl: String? = null, val linkCurrent: Boolean = false) {
    val size: String get() = if (dimensions.size == 3) dimensions.joinToString(" × ") {
        String.format(Locale.getDefault(), "%.1f", it).removeSuffix(".0").removeSuffix(",0")
    } + " mm" else ""
    val headline: String get() = when (state) {
        "draft" -> "Not made yet"
        "unbuilt" -> "Not built yet"
        "building" -> "Building"
        "failed" -> if (glb == null) "The build did not work" else "The last change did not build"
        // A warning is the agent's to act on. An older computer still sends one, and it reads as ready.
        else -> if (verdict == "fail") "Needs a fix" else "Ready to print"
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
                value.optJSONObject("link")?.stringOrNull("url"), value.optJSONObject("link")?.optBoolean("current") == true)
        }
        fun library(value: JSONObject): List<Part> = (value.optJSONArray("parts") ?: JSONArray()).objects().map(::from)
            .sortedWith(compareByDescending<Part> { it.state == "draft" }.thenByDescending { it.builtAt }.thenBy { it.name.lowercase() })
    }
}
