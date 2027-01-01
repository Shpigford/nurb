package app.nurb.android.model

import org.json.JSONObject

/** Where somebody is in the steps of a part, on this phone or at the computer. */
data class StepPlace(val step: String, val n: Int?, val of: Int?, val end: String?, val computer: Boolean = false,
                     /** The code went on the board while they were at that step. */
                     val coded: Boolean = false,
                     /** When, by the computer's clock. 0 until it has said so. */
                     val moved: Long = 0) {
    /** In the middle of it, so there is something to go on with. */
    val begun get() = end == null
    val words get() = if (n != null && of != null) "You’re at step $n of $of" else "You’re getting things ready"
    fun json(): JSONObject = json("step" to step, "n" to n, "of" to of, "end" to end, "computer" to computer.takeIf { it }).also { if (coded) it.put("coded", true); if (moved > 0) it.put("moved", moved) }
    companion object {
        fun read(value: JSONObject?): StepPlace? = value?.stringOrNull("step")?.let { step ->
            StepPlace(step, value.intOrNull("n"), value.intOrNull("of"), value.stringOrNull("end"), value.optBoolean("computer"), value.optBoolean("coded"), value.optLong("moved"))
        }
    }
}

private fun JSONObject.intOrNull(key: String): Int? = if (isNull(key)) null else optInt(key)
private fun JSONObject.list(key: String) = optJSONArray(key)?.objects() ?: emptyList()

/** A picture of the steps, by the names to read it with. */
data class Shot(val light: String, val dark: String, val label: String?) {
    companion object {
        fun read(value: JSONObject?): Shot? = value?.stringOrNull("light")?.let { Shot(it, value.stringOrNull("dark") ?: it, value.stringOrNull("label")) }
    }
}

/** One step for somebody at the workbench, as the computer gives it in `steps.get`. */
class BuildStep(value: JSONObject) {
    data class Thing(val count: Int, val name: String, val picture: Shot?)
    data class Group(val title: String, val say: String, val picture: Shot?, val things: List<Thing>)
    /** Another picture in place of the step's own, with its own words. */
    data class Aside(val title: String, val say: String, val picture: Shot)
    /** Where it is done. A word this phone doesn't know is for the computer. */
    enum class Way { HERE, CODE, COMPUTER }

    val id: String = value.getString("id")
    val way = when (value.optString("where")) { "here" -> Way.HERE; "code" -> Way.CODE; else -> Way.COMPUTER }
    val title: String = value.optString("title")
    val say: String = value.optString("say")
    /** The number people read. The first pages and the last one have none. */
    val n: Int? = value.intOrNull("n")
    val pictures = value.list("pictures").mapNotNull(Shot::read)
    private val takes = value.list("takes").map(::thing)
    private val use = value.stringOrNull("use")
    private val joints = value.intOrNull("joints")
    val groups = value.list("groups").map { Group(it.optString("title"), it.optString("say"), Shot.read(it.optJSONObject("picture")), it.list("things").map(::thing)) }
    val compare = aside(value.optJSONObject("compare"))
    /** What stands here once the code is on the board. */
    val done = aside(value.optJSONObject("done"))
    val notes = value.list("notes").map { it.optString("title") to it.optString("say") }

    val shots get() = pictures + groups.flatMap { listOfNotNull(it.picture) + it.things.mapNotNull(Thing::picture) } + listOfNotNull(compare?.picture, done?.picture)
    /** "4 × M3 screw, 2.5 mm hex key" */
    val need: String? get() = (takes.map { "${it.count} × ${it.name}" } + listOfNotNull(use)).takeIf { it.isNotEmpty() }?.joinToString(", ")?.replaceFirstChar { it.lowercase() }
    /** The button that goes on. */
    val next get() = when (joints) { null -> "Next"; 1 -> "It’s good"; 2 -> "Both are good"; else -> "All $joints are good" }

    private fun thing(value: JSONObject) = Thing(value.optInt("count", 1), value.optString("name"), Shot.read(value.optJSONObject("picture")))
    private fun aside(value: JSONObject?) = Shot.read(value?.optJSONObject("picture"))?.let { Aside(value!!.optString("title"), value.optString("say"), it) }
}

/** The steps of putting a part together. All of it is kept on this phone, so somebody can go on with no signal. */
class BuildSteps(val raw: JSONObject) {
    /** How many steps have a number. */
    val of = raw.optInt("of")
    val steps = raw.getJSONArray("steps").objects().map(::BuildStep)
    /** The name of these very steps with these very pictures. */
    val set: String = raw.optString("set")
    val pictures get() = steps.flatMap { it.shots }.flatMap { listOf(it.light, it.dark) }.distinct()

    /** Where a place is here. A step that is gone is the start, and the last page is the last one whatever it is called. */
    fun index(place: StepPlace?): Int {
        if (place == null) return 0
        val at = steps.indexOfFirst { it.id == place.step }
        return if (at >= 0) at else if (place.end == "last") steps.size - 1 else 0
    }
    fun place(at: Int) = steps[at].let { StepPlace(it.id, it.n, of, if (at == 0) "first" else if (at == steps.size - 1) "last" else null, it.way != BuildStep.Way.HERE) }
}
