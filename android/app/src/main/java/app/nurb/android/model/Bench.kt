package app.nurb.android.model

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.AtomicFile
import app.nurb.android.link.CompanionClient
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.concurrent.CompletableFuture
import java.util.concurrent.Executors

/**
 * What somebody is building right now: the steps with all their pictures, kept until it is done, and where they are. Whoever
 * moved last is right, this phone or the computer. Without a signal this phone keeps its place and tells the computer later
 * how long ago that was. Everything here is read and changed on main.
 *
 * It lies in the app's own files. Android may empty the cache, where the shapes of parts are, whenever it needs room.
 */
class Bench(context: Context, private val request: (String, JSONObject) -> CompletableFuture<JSONObject>, private val blob: (String) -> CompletableFuture<ByteArray>, private val changed: () -> Unit) {
    class Job(val part: String, var steps: BuildSteps? = null, var whole: Boolean = false, var shape: String? = null, var place: StepPlace? = null,
              /** When this phone went there, while the computer doesn't know yet. */
              var untold: Long? = null) {
        val index get() = steps?.index(place) ?: 0
        fun json(): JSONObject = json("part" to part, "steps" to steps?.raw, "whole" to whole, "shape" to shape, "place" to place?.json(), "untold" to untold)
        companion object {
            fun read(value: JSONObject) = Job(value.getString("part"), value.optJSONObject("steps")?.let(::BuildSteps), value.optBoolean("whole"), value.stringOrNull("shape"),
                StepPlace.read(value.optJSONObject("place")), if (value.isNull("untold")) null else value.getLong("untold"))
        }
    }

    private val main = Handler(Looper.getMainLooper())
    private val io = Executors.newSingleThreadExecutor()
    private val folder = File(context.noBackupFilesDir, "building")
    private val list = AtomicFile(File(folder, "jobs.json"))
    /** The parts somebody is building, the one touched last first. */
    var jobs = load()
        private set
    /** The part whose steps are on the screen. */
    var shown: String? = null
        private set
    /** Why the steps didn't come, for the part on the screen. */
    var trouble: String? = null
        private set
    private var near = false
    private val reading = mutableSetOf<String>()
    private val telling = mutableSetOf<String>()

    fun job(part: String) = jobs.find { it.part == part }

    // ---- on this phone

    private fun load(): List<Job> = runCatching {
        JSONArray(list.openRead().bufferedReader().use { it.readText() }).objects().map(Job::read)
    }.getOrDefault(emptyList())

    private fun keep() {
        val said = JSONArray(jobs.map { it.json() }).toString()
        io.execute { runCatching {
            folder.mkdirs()
            val out = list.startWrite()
            try { out.write(said.toByteArray(Charsets.UTF_8)); list.finishWrite(out) } catch (error: Exception) { list.failWrite(out) }
        } }
        changed()
    }

    // Names from the computer never say where a file goes.
    private fun home(part: String) = File(folder, LocalStore.digest(part))
    private fun file(name: String, part: String) = File(home(part), LocalStore.digest(name))

    fun picture(name: String, part: String): CompletableFuture<ByteArray> = CompletableFuture.supplyAsync({ file(name, part).takeIf { it.isFile }?.readBytes() ?: ByteArray(0) }, io)
        .thenCompose { if (it.isNotEmpty()) CompletableFuture.completedFuture(it) else blob(name) }

    private fun drop(part: String) { jobs = jobs.filter { it.part != part }; io.execute { home(part).deleteRecursively() }; keep() }
    /** Done, or never begun, and nobody looks at it: its pictures go. */
    private fun tidy() = jobs.filter { it.part != shown && it.untold == null && it.place?.begun != true }.forEach { drop(it.part) }
    fun close() { shown = null; trouble = null; tidy(); changed() }
    fun forget() { jobs = emptyList(); shown = null; near = false; io.execute { folder.deleteRecursively() }; changed() }
    fun shutdown() { io.shutdown() }

    // ---- with the computer

    /** The computer is in reach, or its library changed. */
    fun met(parts: List<Part>, fresh: Boolean = false) {
        near = true
        parts.filter { it.place?.begun == true && job(it.id) == null }.forEach { jobs = jobs + Job(it.id, place = it.place) }
        jobs.forEach { job ->
            val part = parts.find { it.id == job.part }
            if (part == null) { if (!fresh) drop(job.part); return@forEach }
            if (job.untold != null) tell(job.part) else if (fresh) ask(job.part)
            if (job.steps == null || !job.whole || job.shape != part.glb) read(part)
        }
    }
    fun lost() { near = false }

    /** Somebody moved, there or here. */
    fun heard(part: String, place: StepPlace) {
        val job = job(part)
        if (job == null) { if (place.begun) { jobs = jobs + Job(part, place = place); keep() }; return }
        if (job.untold != null || place.moved <= (job.place?.moved ?: 0)) return
        job.place = place; keep(); tidy()
    }

    /** Parts whose steps were opened with nobody in the middle of them, so they begin at the front, also when they were done before. */
    private val anew = mutableSetOf<String>()

    /** Opens the steps of a part, where somebody is. */
    fun open(part: Part) {
        trouble = null; shown = part.id
        if ((job(part.id)?.place ?: part.place)?.begun != true) anew.add(part.id)
        if (job(part.id) == null) jobs = jobs + Job(part.id, place = part.place)
        read(part); changed()
    }

    fun go(part: String, at: Int) {
        val job = job(part) ?: return
        val steps = job.steps ?: return
        if (at !in steps.steps.indices) return
        // Nothing the computer said before this counts any more.
        job.place = steps.place(at).copy(moved = job.place?.moved ?: 0); job.untold = System.currentTimeMillis()
        jobs = listOf(job) + (jobs - job)
        keep(); tell(part)
    }

    /** One at a time, and the last place there is by then. */
    private fun tell(part: String) {
        val job = job(part) ?: return
        val since = job.untold ?: return
        val place = job.place ?: return
        if (!near || !telling.add(part)) return
        request("steps.place", place.json().put("part", part).put("ago", maxOf(0, System.currentTimeMillis() - since))).whenComplete { said, failure -> main.post {
            telling.remove(part)
            if (failure != null) return@post
            if (job.untold != since) { tell(part); return@post }
            // Somebody at the computer may have moved since, and then that is the place.
            job.place = StepPlace.read(said.optJSONObject("place")) ?: place; job.untold = null
            keep(); tidy()
        } }
    }

    private fun ask(part: String) {
        request("steps.place", json("part" to part)).whenComplete { said, failure -> main.post { if (failure == null) StepPlace.read(said.optJSONObject("place"))?.let { heard(part, it) } } }
    }

    /** Reads the steps, and then every picture they have that isn't here yet. */
    private fun read(part: Part) {
        if (!near || !reading.add(part.id)) return
        request("steps.get", json("part" to part.id)).whenComplete { said, failure -> main.post {
            val job = job(part.id)
            val steps = if (failure == null) runCatching { BuildSteps(said) }.getOrNull() else null
            if (job == null || steps == null) {
                reading.remove(part.id)
                if (shown == part.id && job?.steps == null && !(failure != null && CompanionClient.lost(failure))) trouble = failure?.let(NurbModel::errorText) ?: "Update nurb on this phone to see these steps."
                changed(); return@post
            }
            trouble = null
            if (job.steps?.set != steps.set) job.whole = false
            job.steps = steps; job.shape = part.glb
            StepPlace.read(said.optJSONObject("place"))?.let { heard(part.id, it) }
            if (anew.remove(part.id) && job.place?.begun != true) go(part.id, 0)
            keep()
            // The ones somebody needs next come first.
            val soon = steps.steps.drop(job.index).take(3).flatMap { it.shots }.flatMap { listOf(it.light, it.dark) }
            fetch(part.id, (soon + steps.pictures).distinct()).whenComplete { _, lost -> main.post {
                reading.remove(part.id)
                if (lost == null && job.steps === steps) { job.whole = true; keep(); sweep(part.id, steps.pictures) }
            } }
        } }
    }

    /** Four at a time, so that a tap on Next isn't behind all of them. */
    private fun fetch(part: String, names: List<String>): CompletableFuture<Void> = CompletableFuture.supplyAsync({ home(part).mkdirs(); names.filter { !file(it, part).isFile } }, io).thenCompose { missing ->
        val lanes = (0 until 4).map { lane -> missing.filterIndexed { n, _ -> n % 4 == lane }.fold(CompletableFuture.completedFuture<Unit>(Unit)) { before, name ->
            before.thenCompose { blob(name) }.thenApplyAsync({ bytes ->
                // Whole or not at all, because a file that is there counts as kept.
                val half = File(home(part), "${LocalStore.digest(name)}.half")
                half.writeBytes(bytes); check(half.renameTo(file(name, part)))
            }, io)
        } }
        CompletableFuture.allOf(*lanes.toTypedArray())
    }

    /** Pictures of steps that are gone. */
    private fun sweep(part: String, names: List<String>) {
        val mine = names.map(LocalStore::digest).toSet()
        io.execute { home(part).listFiles()?.filter { it.name !in mine }?.forEach { it.delete() } }
    }

    fun tryAgain(part: Part) { trouble = null; read(part); changed() }
}
