package app.nurb.android.model

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.os.Handler
import android.os.Looper
import app.nurb.android.alerts.Alerts
import app.nurb.android.alerts.Thing
import app.nurb.android.alerts.Things
import app.nurb.android.link.Follow
import app.nurb.android.link.CompanionClient
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors

/** Session state survives Activity recreation. UI-observed mutations run on main. */
class NurbModel(private val context: Context) {
    private val main = Handler(Looper.getMainLooper())
    private val io = Executors.newSingleThreadExecutor()
    private val blobWorkers = Executors.newFixedThreadPool(4)
    private val blobRequests = ConcurrentHashMap<String, CompletableFuture<ByteArray>>()
    private val store = LocalStore(context)
    private val outboxFilesDir = File(context.filesDir, "outbox-files")
    private val preferences = context.getSharedPreferences("companion-ui", Context.MODE_PRIVATE)
    val things = Things.of(context)
    var changed: (() -> Unit)? = null
    var notice: ((String) -> Unit)? = null
    var parts = runCatching { store.read("library")?.let(Part::library) ?: emptyList() }.getOrDefault(emptyList())
        private set
    /** What the card of each project shows, by its id. */
    var faces = runCatching { store.read("library")?.let(Face::library) }.getOrNull() ?: emptyMap()
        private set
    @Volatile var demo = false
        private set
    /** The library came from this computer at least once, so an empty one is really empty. */
    var libraryRead = store.read("library") != null
        private set
    var printers = emptyList<Printer>()
        private set
    private var printerRequest = 0
    private var readingPrinters = false
    private var printersChanged = false
    @Volatile var ready = false
        private set
    var status = "Connect your computer"
        private set
    /** Why the computer is out of reach, from the first failed try until it answers. Null while the first try still runs. */
    var away: String? = null
        private set
    var selectedPartId: String? = null
        private set
    var chat: String? = null
        private set
    var chatNow: JSONObject? = null
        private set
    var history = JSONObject()
        private set
    var detail: JSONObject? = null
        private set
    var surfaceRevision = 0
        private set
    /** Who answers a new part. Kept, so one can be asked for while the computer is out of reach. */
    var defaultAgent: JSONObject? = preferences.getString("agent", null)?.let { runCatching { JSONObject(it) }.getOrNull() }
        private set(value) { field = value; preferences.edit().putString("agent", value?.toString()).apply() }
    var ops = emptySet<String>()
        private set
    var draft = ""
    val photos = mutableListOf<String>()
    private class PhotoJob(val id: String, val chat: String, val bytes: ByteArray, val generation: Int)
    private val photoJobs = mutableListOf<PhotoJob>()
    private var uploadingPhoto = false
    val waitingPhotos get() = photoJobs.size
    data class AttachedFile(val id: String, val name: String)
    val files = mutableListOf<AttachedFile>()
    private class FileJob(val id: String, val chat: String, val name: String, val bytes: ByteArray, val generation: Int)
    private val fileJobs = mutableListOf<FileJob>()
    private var uploadingFile = false
    val waitingFiles get() = fileJobs.size
    private var newChat = false
    /** Asked for in a project a moment ago, by the id this phone gave the part. Null once the computer has it. */
    var begun: String? = null
        private set
    /** The conversation is about all of a project and no one part. */
    var whole = false
        private set
    /** The part that was open is no longer in the library. */
    var gone = false
        private set
    /** Counts what was opened, so the screen knows that this is another one. */
    var opening = 0
        private set
    /** The library was read since the computer came in reach, so what it leaves out is not there. */
    var fresh = false
        private set
    /** Projects an agent is at work in. */
    var working = emptyMap<String, Working>()
        private set
    /** The empty part that the first message started went away when its system got a name, and this conversation is the whole system's now. */
    var named = false
        private set
    /** The conversation on the screen. */
    val talk: Talk? get() = chat?.let { id -> when {
        whole -> Talk(id, id)
        named -> parts.talk(faces, id, id, begun = false)
        else -> parts.talk(faces, id, selectedPartId ?: begun, begun = begun != null)
    } }
    /** What is written here is about this part, or about all of the project by the project's own id. Null for all of a system with an older computer. */
    private val about get() = if (whole || named) talk?.part else selectedPartId ?: begun
    private var readingLibrary = false
    private var libraryAgain = false
    private var readingHistory = false
    private var historyAgain = false
    private var needsWholeHistory = true
    /** The conversation that [history] and [chatNow] are of. */
    private var shown: Talk? = null
    private var detailRequest: String? = null
    private val streamBlocks = linkedMapOf<String, JSONObject>()
    private val busyMessages = mutableSetOf<String>()
    @Volatile private var alive = true
    @Volatile private var generation = 0
    val outbox = Outbox(store.read("outbox"))
    /** What somebody is building, step by step. */
    val bench = Bench(context, { op, args -> client.request(op, args) }, { client.blob(it) }) { emit() }
    /** This phone has a network. */
    var online = context.getSystemService(ConnectivityManager::class.java).activeNetwork != null
        private set

    val client: CompanionClient = CompanionClient(context, object : CompanionClient.Listener {
        override fun onStatus(state: CompanionClient.State, message: String) {
            if (demo || !alive) return
            status = message
            ready = state == CompanionClient.State.READY
            when (state) {
                CompanionClient.State.AWAY, CompanionClient.State.OUTDATED, CompanionClient.State.REFUSED -> { away = message; outdated = state == CompanionClient.State.OUTDATED }
                CompanionClient.State.CONNECTING -> {}
                else -> { away = null; outdated = false }
            }
            if (!ready) { bench.lost(); clearPrinters(); needsWholeHistory = true; chatNow = null; fresh = false; working = emptyMap() }
            when (state) {
                CompanionClient.State.REFUSED -> refused = paired
                CompanionClient.State.READY, CompanionClient.State.UNPAIRED -> refused = false
                else -> {}
            }
            if (state == CompanionClient.State.REFUSED) {
                generation++; surfaceRevision++
                parts = emptyList(); history = JSONObject(); chatNow = null; detail = null
                io.execute { store.clear(keepOutbox = true) }
                bench.forget()
                // The relay dropped each yes with the phone, so none may look as if it still counts. Paired again, the phone asks again.
                offered = emptyList()
                if (things.all().isNotEmpty()) { things.leave(); settleThings() }
            }
            emit()
        }
        override fun onReady(hello: JSONObject) {
            if (demo || !alive) return
            ready = true
            // What waits here was written for the computer before this one.
            if (cameFrom != null && cameFrom != client.room()) { outbox.messages.clear(); persistOutbox(); pruneOutboxFiles() }
            cameFrom = null
            defaultAgent = hello.optJSONObject("agent")
            reached = hello.optJSONArray("alerts")?.strings() ?: emptyList(); toldAlerts = null
            ops = hello.optJSONArray("ops")?.strings()?.toSet() ?: emptySet()
            status = "Connected to ${hello.optString("name", "your computer")}"
            if (builds) bench.met(parts, fresh = true)
            refreshPrinters(); refreshLibrary(); refreshThings(); heard(hello.optJSONArray("working")); openRemoteChat(); tryUploadPhoto(); tryUploadFile(); sendWaiting(); settleSent(); tellAlerts(); openTapped(); emit()
        }
        override fun onEvent(event: JSONObject) {
            if (demo || !alive) return
            when (event.optString("ev")) {
                "hello" -> event.optJSONObject("data")?.let {
                    defaultAgent = it.optJSONObject("agent")
                    reached = it.optJSONArray("alerts")?.strings() ?: emptyList(); tellAlerts()
                    ops = it.optJSONArray("ops")?.strings()?.toSet() ?: ops
                    refreshPrinters(); heard(it.optJSONArray("working"))
                    if (it.optBoolean("reset")) { refreshLibrary(); requestHistory(full = true) }
                    emit()
                }
                "library" -> { heard(event.optJSONArray("working")); refreshPrinters(); refreshLibrary(); refreshThings(); requestHistory() }
                "place" -> StepPlace.read(event.optJSONObject("place"))?.let {
                    bench.heard(event.optString("part"), it)
                    if (builds) bench.met(parts)
                }
                "chat" -> event.optJSONObject("data")?.let {
                    // The one on the screen before can still say something. Its last word comes before the answer to opening this one.
                    if (it.optString("chat") == chat && chatNow != null) {
                        rememberNow(it)
                        val returned = it.optJSONArray("returned")?.strings() ?: emptyList()
                        outbox.messages.filter { item -> item.id in returned }.forEach { item -> item.state = "returned" }
                        persistOutbox(); requestHistory(); emit()
                    }
                }
            }
        }
    })
    private val network = context.getSystemService(ConnectivityManager::class.java)
    private val networkBack = object : ConnectivityManager.NetworkCallback() { 
        override fun onAvailable(network: Network) { main.post { online = true; emit() }; client.networkBack() }
        override fun onLost(network: Network) { main.post { online = false; emit() } }
    }
    private val alertsChanged: () -> Unit = { tellAlerts(); settleThings(); emit() }
    private val thingsChanged: () -> Unit = { main.post { emit() } }
    init { things.changed = thingsChanged; Alerts.changed = alertsChanged; runCatching { network.registerDefaultNetworkCallback(networkBack) } }
    val paired: Boolean get() = client.isPaired
    /** The computer took this phone off, so only a new code helps. */
    var refused = false
        private set
    /** Pairing starts from nothing, or in place of a computer that took this phone off. */
    val pairable get() = demo || !paired || refused
    private var cameFrom: String? = null

    /** The kinds of app an alert can reach, as the computer has it from the relay. */
    private var reached = emptyList<String>()
    private var toldAlerts: String? = null
    private var tapped: String? = null
    /** Alerts would come: the relay and the computer can send them here and this build can have them. */
    val alertable get() = !demo && supports("alerts.set") && "android" in reached && Alerts.possible(context)
    val alertAnswer get() = Alerts.answer(context)
    /** Says to the computer where alerts for this phone go, or that they are off. Once for each connection and change. */
    private fun tellAlerts() {
        if (!alertable) return
        val answer = alertAnswer
        val id = Alerts.id
        if (answer == Alerts.Answer.UNASKED || (answer == Alerts.Answer.YES && id == null)) return
        val said = if (answer == Alerts.Answer.YES) id!! else ""
        if (toldAlerts == said) return
        toldAlerts = said
        if (said.isNotEmpty()) Alerts.told(context)
        client.request("alerts.set", if (said.isEmpty()) JSONObject() else json("token" to said, "env" to "android")).whenComplete { _, failure ->
            if (failure != null) main.post { if (toldAlerts == said) toldAlerts = null }
        }
    }
    /** An alert leads to what it is about: the printers in the library, or the part whose number it carries. */
    fun alertTapped(about: String) { if (!demo) { tapped = about; openTapped() } }
    private fun openTapped() {
        val about = tapped ?: return
        val opened = alertOpened ?: return
        if (about.startsWith(Alerts.THING)) { tapped = null; opened(about.removePrefix(Alerts.THING)); return }
        if (about == Alerts.LIBRARY) { tapped = null; opened(null); showLibrary(); return }
        fun lead(there: Boolean, open: () -> Unit) { tapped = null; bench.close(); opened(null); if (!there) open() }
        parts.find { Alerts.ref(it.id) == about }?.let { part -> return lead(selectedPartId == part.id && !named) { openPart(part) } }
        val of = parts.find { Alerts.ref(it.projectId) == about && it.assembly == null } ?: parts.find { Alerts.ref(it.projectId) == about }
        // A project has a conversation of its own, or with an older computer each of its parts shows it.
        if (of != null) return if (faces[of.projectId]?.new != null) lead(talk?.whole == true && chat == of.projectId) { openWhole(of.projectId) } else lead(selectedPartId == of.id) { openPart(of) }
        // One this phone has not heard of yet comes with the library, unless it was asked for here.
        val asked = outbox.messages.find { it.begins && Alerts.ref(it.part.orEmpty()) == about } ?: outbox.messages.find { Alerts.ref(it.chat) == about } ?: return
        lead(chat == asked.chat && begun == asked.part) { resumeMessage(asked) }
    }
    /** The things the computer has now. */
    var offered = emptyList<Thing>()
        private set
    /** A tapped alert leads somewhere: with the id of a thing to that, and otherwise the screen under it is the one to see. */
    var alertOpened: ((String?) -> Unit)? = null
        set(value) { field = value; if (value != null) openTapped() }
    /** Things can write to this phone: the computer knows them, and the relay reaches Android. */
    val thingsPossible get() = !demo && supports("things.list") && "android" in reached && Alerts.possible(context)
    /** What the phone should ask about now. */
    val thingToAsk: Thing? get() = if (thingsPossible) things.toAsk(offered) else null
    private fun refreshThings() {
        if (!thingsPossible) return
        val session = generation
        client.request("things.list", JSONObject()).whenComplete { said, failure -> main.post {
            if (!alive || demo || failure != null || session != generation) return@post
            offered = said.optJSONArray("things")?.objects()?.mapNotNull(Thing::read).orEmpty()
            things.keepOnly(offered.map { it.id }.toSet())
            settleThings(); emit()
        } }
    }
    /** Says yes at the relay first and then to the computer, which only waits for it. Null when it worked, or why not. */
    fun agree(thing: Thing): CompletableFuture<String?> {
        val address = Alerts.id ?: return CompletableFuture.completedFuture("Google hasn’t answered yet. Try again in a moment.")
        val room = client.room() ?: return CompletableFuture.completedFuture("Connect your computer first.")
        val stop = things.find(thing.id)?.stop ?: Follow.key()
        return CompletableFuture.supplyAsync({
            when (client.follow(thing.id, thing.list, address, stop)) {
                204 -> { things.agree(thing, room, stop, address); Alerts.told(context); null }
                404, 409 -> { main.post { refreshThings() }; "This has changed on your computer. Look at the sentences once more." }
                429 -> "That was too often. Try again in a minute."
                0 -> "There is no internet. Try again when it’s back."
                else -> "That didn’t work. Try again in a moment."
            }
        }, blobWorkers).whenComplete { why, _ -> if (why == null) answerThing(thing, true) }
    }
    fun decline(thing: Thing) { things.decline(thing); answerThing(thing, false) }
    /** Takes a yes back here at once, and at the relay as soon as there is internet. */
    fun stopThing(thing: Thing) { things.stop(thing.id); answerThing(thing, false); settleThings() }
    private fun answerThing(thing: Thing, yes: Boolean) { main.post { if (supports("things.answer")) client.request("things.answer", json("thing" to thing.id, "list" to thing.list, "yes" to yes)) } }
    /** What the relay has not heard from this phone yet: a no, and a new address for each yes. */
    private fun settleThings() {
        val address = Alerts.id
        runCatching { blobWorkers.execute {
            things.toEnd().forEach { (room, stop) -> if (Follow.no(room, stop) == 204) things.ended(stop) }
            if (address != null) things.all().filter { it.address != address }.forEach { if (client.follow(it.thing.id, it.thing.list, address, it.stop) == 204) things.moved(it.stop, address) }
        } }
    }
    /** What is on the screen while the app is in front, so its alerts neither come nor stay. */
    private var front = false
    private fun markShown() {
        // Of a project's parts only the one whose conversation this is, with its pieces.
        val now = talk?.takeIf { front && !demo }
        Alerts.showing = if (now == null) emptySet() else (parts.filter { it.projectId == now.chat && (now.part == null || parts.talker(it) == now.part) }.map { it.id } + (now.part ?: now.chat)).map(Alerts::ref).toSet()
        Alerts.clear(context, Alerts.showing)
    }
    val selectedPart get() = parts.find { it.id == selectedPartId }
    val agent: JSONObject? get() = chatNow?.optJSONObject("agent") ?: history.optJSONObject("agent") ?: defaultAgent
    /** What to do next, picked by the computer from the build. Only the steps this phone can do. */
    val nextSteps: List<JSONObject> get() = detail?.optJSONArray("next_steps")?.objects()
        ?.filter { it.stringOrNull("say") != null || (it.optString("id") == "print_file" && supports("part.file")) } ?: emptyList()
    /** Replies whose next steps were already answered, by picking one or by writing. */
    val stepsGone = mutableSetOf<String>()
    fun offeredSteps(): List<JSONObject> {
        val last = lastSaid() ?: return emptyList()
        val open = history.optJSONArray("asks")?.objects()?.any { it.optBoolean("open") } == true
        val waiting = draft.isNotEmpty() || photos.isNotEmpty() || files.isNotEmpty() || talk?.let { outbox.of(it).isNotEmpty() } == true
        if (demo || !ready || agent == null || busy || open || waiting || chatNow?.stringOrNull("trouble") != null || (chatNow?.optJSONArray("notes")?.length() ?: 0) > 0) return emptyList()
        return if (last.optBoolean("mine") || last.optString("id") in stepsGone) emptyList() else nextSteps
    }
    private fun lastSaid() = history.optJSONArray("rows")?.objects()?.lastOrNull { it.stringOrNull("text") != null && !it.did }
    fun dropSteps() { lastSaid()?.let { stepsGone.add(it.optString("id")) }; emit() }
    /** Sends the step's words. Before the person agreed to this AI they wait in the composer, whose Send asks. */
    fun say(words: String) {
        dropSteps(); draft = words
        if (agent?.let(::hasConsent) == true) send()
        emit()
    }
    val busy get() = chatNow?.optString("phase") in setOf("starting", "working", "stopping", "restoring")
    /** The agent is at work on this part, or on what it is a piece of. */
    fun works(part: Part) = working[part.projectId]?.let { !part.folder || (it.part != null && it.part == parts.talker(part)) } == true
    /** When something that waits in a project gets its turn: after the part that is being made, or what is said about the whole project. Null when nothing is before it. */
    fun turn(talk: Talk) = working[talk.chat]?.before(talk, parts, outbox)
    fun projectName(id: String) = parts.find { it.projectId == id }?.projectName
    private fun heard(now: JSONArray?) {
        val next = now?.objects()?.associate { it.optString("chat") to Working(it.stringOrNull("part")) } ?: return
        val quiet = working.keys - next.keys
        working = next
        // A part that waited in line there is not about to start any more, and only the transcript says so.
        quiet.filter { id -> outbox.messages.any { it.begins && it.chat == id && it.state == "accepted" } }.forEach(::settle)
        emit()
    }
    /** The computer has the steps of its parts for this phone. */
    val builds get() = supports("steps.get")
    /** This phone's nurb is too old for the one on the computer. */
    private var outdated = false
    /** nurb works on the part that is open, or waits for a size it needs. */
    val unsettled get() = busy || missingSizes > 0
    /** Sizes that nurb asked for here and only the person can get. */
    val missingSizes get() = history.optJSONArray("asks")?.objects()?.count { it.optBoolean("open") } ?: 0
    /** What was written here waits while another part of the project is being made. */
    val waits get() = chatNow?.optBoolean("elsewhere") == true && (chatNow?.optJSONArray("queue")?.length() ?: 0) > 0
    /** The way to a part's steps. A piece without steps of its own leads to those of what it belongs to. */
    fun assembling(part: Part, busy: Boolean = false): Assembling? {
        if (demo) return null
        val whole = if (part.assembles) part else parts.find { it.projectId == part.projectId && part.assembly != null && it.slug == part.assembly } ?: return null
        val reach = if (ready) Assembling.Reach.NEAR else if (outdated) Assembling.Reach.OUTDATED else if (!online) Assembling.Reach.OFFLINE else if (away != null) Assembling.Reach.AWAY else Assembling.Reach.CONNECTING
        return Assembling.to(whole, whole.id != part.id, bench.job(whole.id), reach, builds, client.computerName(), busy)
    }
    /** Opens the part's conversation with a question about its step begun. */
    fun askAbout(id: String, words: String) {
        val part = parts.find { it.id == id } ?: return
        bench.close()
        if (selectedPartId != id || chat != part.projectId) openPart(part)
        draft = if (draft.isBlank()) words else "$draft\n$words"
        emit()
    }
    fun supports(op: String) = ready && op in ops
    /** Somebody can write now. Without the computer it waits on this phone. */
    val writes get() = !demo && paired && agent != null && (!ready || "chat.send" in ops)
    fun foreground() { front = true; markShown(); if (!demo) client.connect() }
    fun background() { front = false; markShown(); client.disconnect() }
    fun retryConnection() { if (!demo) { client.disconnect(); client.connect() } }

    fun pair(link: String): CompletableFuture<JSONObject> {
        demo = false; status = "Connecting securely…"; cameFrom = client.room(); emit()
        return client.pair(link)
    }
    fun forget() {
        client.forget().whenComplete { _, failure -> main.post {
            if (!alive) return@post
            if (failure != null) { fail(failure); return@post }
            generation++; bench.forget(); parts = emptyList(); libraryRead = false; outbox.messages.clear(); showLibrary()
            ops = emptySet(); clearPrinters(); ready = false; status = "Connect your computer"; things.leave(); offered = emptyList(); settleThings(); Alerts.leave(context); toldAlerts = null; tapped = null
            preferences.edit().remove("consent").apply(); defaultAgent = null; away = null
            io.execute { store.clear(); outboxFilesDir.deleteRecursively() }; emit()
        } }
    }
    fun startDemo() {
        generation++; demo = true; clearPrinters(); client.disconnect(); ready = false
        status = "Example parts · connect a computer to make your own"; showLibrary()
        parts = Part.library(JSONObject(context.assets.open("demo/library.json").bufferedReader().use { it.readText() })); faces = emptyMap(); emit()
    }
    fun leaveDemo() {
        generation++; demo = false; parts = store.read("library")?.let(Part::library) ?: emptyList(); faces = store.read("library")?.let(Face::library) ?: emptyMap(); showLibrary()
        status = if (paired) "Connecting…" else "Connect your computer"; client.connect(); emit()
    }
    private fun clearPrinters() {
        printerRequest++
        readingPrinters = false
        printers = emptyList()
    }

    private fun refreshPrinters() {
        if (!supports("printers.list")) { clearPrinters(); return }
        if (readingPrinters) { printersChanged = true; return }
        readingPrinters = true
        printersChanged = false
        val request = ++printerRequest
        val session = generation
        client.request("printers.list", JSONObject()).whenComplete { result, _ -> main.post {
            if (request != printerRequest) return@post
            readingPrinters = false
            if (!alive || !ready || demo || session != generation) return@post
            printers = result?.optJSONArray("printers")?.objects()?.mapNotNull(Printer::read).orEmpty()
            if (printersChanged) refreshPrinters()
            emit()
        } }
    }

    fun refreshLibrary() {
        if (!alive || demo || !ready) return
        if (readingLibrary) { libraryAgain = true; return }
        readingLibrary = true
        val current = generation
        client.request("library.list", JSONObject()).whenComplete { result, failure -> main.post {
            if (!alive) return@post
            readingLibrary = false
            if (!demo && current == generation) {
                if (failure == null) {
                    val old = selectedPart
                    val before = talk
                    val drafts = parts.filter { it.state == "draft" }.map { it.id }.toSet()
                    runCatching { val read = Part.library(result); faces = Face.library(result); parts = read; libraryRead = true; fresh = true }.onSuccess { if (builds) bench.met(parts) }.onFailure(::fail)
                    val left = drafts - parts.map { it.id }.toSet()
                    if (left.isNotEmpty() && outbox.leave(left, faces.filterValues { it.new != null }.keys)) persistOutbox()
                    io.execute { store.write("library", result) }
                    settleOpen(left)
                    if (talk != before) turnTo()
                    openTapped()
                    if (old?.revision != selectedPart?.revision || old?.glb != selectedPart?.glb) {
                        detail = null
                        if (old?.glb != null && selectedPart?.glb == null) surfaceRevision++
                        refreshDetail()
                    }
                    emit()
                } else fail(failure)
            }
            if (libraryAgain) { libraryAgain = false; refreshLibrary() }
        } }
    }
    /** Finds the part that is open in a library that was just read. [left] are empty parts that are gone. */
    private fun settleOpen(left: Set<String>) {
        if (chat == null || whole) return
        val missing = selectedPartId?.takeIf { id -> parts.none { it.id == id } }
        if (missing != null) {
            // Without a word in the conversation it wasn't a name that took the part away.
            val silent = !needsWholeHistory && (history.optJSONArray("rows")?.length() ?: 0) == 0
            if (missing in left && !silent) named = true else if (!named) gone = true
            selectedPartId = null
        }
        if (selectedPartId != null || gone) return
        selectedPartId = if (begun != null) parts.find { it.id == begun }?.id else parts.firstOrNull { it.projectId == chat && it.assembly == null }?.id
        if (selectedPartId != null) begun = null
    }
    fun showLibrary() {
        if (!demo && ready && chat != null) client.request("chat.close", JSONObject())
        selectedPartId = null; chat = null; chatNow = null; detail = null; history = JSONObject(); shown = null
        newChat = false; begun = null; whole = false; gone = false; named = false; draft = ""; photos.clear(); photoJobs.clear(); clearFiles(); streamBlocks.clear(); markShown(); emit()
    }
    fun openPart(part: Part) { open(part.projectId, part.id); refreshDetail() }
    /** The conversation about all of a project. */
    fun openWhole(project: String) = open(project, whole = true)
    private fun refreshDetail() {
        val part = selectedPart ?: return
        if (demo || !supports("part.get")) return
        val key = "${part.id}:${part.revision}:${part.glb}"
        if (detailRequest == key) return
        detailRequest = key
        client.request("part.get", json("part" to part.id)).whenComplete { value, failure -> main.post {
            if (!alive) return@post
            if (detailRequest == key) detailRequest = null
            val current = selectedPart
            if (current?.id == part.id && current.revision == part.revision && current.glb == part.glb && !demo) {
                if (failure != null) fail(failure)
                else if (value.optInt("revision") == part.revision && value.stringOrNull("glb") == part.glb) detail = value
                else refreshLibrary()
                emit()
            }
        } }
    }
    /** A part that somebody is about to ask for, in a [project] or as one of its own. */
    fun newConversation(project: String? = null) {
        if (writes) { if (project != null) open(project, begun = PendingMessage.id(), isNew = true) else open(PendingMessage.id(), isNew = true) }
    }
    fun resumeMessage(message: PendingMessage) {
        val part = message.part
        val here = parts.any { it.id == part }
        when {
            part == message.chat -> openWhole(message.chat)
            part != null && !here && outbox.messages.any { it.begins && it.part == part } -> open(message.chat, begun = part, isNew = outbox.messages.none { it.part == part && it.state == "accepted" })
            else -> { open(message.chat, part ?: parts.firstOrNull { it.projectId == message.chat }?.id, isNew = message.newPart && !here && message.state != "accepted"); refreshDetail() }
        }
    }
    private fun open(id: String, part: String? = null, begun: String? = null, whole: Boolean = false, isNew: Boolean = false) {
        if (chat != id || selectedPartId != part || this.begun != begun || this.whole != whole) { draft = ""; photos.clear(); photoJobs.clear(); clearFiles() }
        opening++; chat = id; selectedPartId = part; this.begun = begun; this.whole = whole; newChat = isNew; named = false; gone = false; detail = null
        turnTo(); emit()
    }
    /** Shows the conversation that is open now. Which one that is can turn out while it is open: a system got its name, the part went into an assembly, or the computer was updated. */
    private fun turnTo() {
        val now = talk ?: return
        shown = now; chatNow = null; streamBlocks.clear(); needsWholeHistory = true
        history = if (demo) runCatching { JSONObject(context.assets.open("demo/blobs/chat.${now.chat}").bufferedReader().use { it.readText() }) }.getOrDefault(JSONObject())
            else store.read(now.kept) ?: JSONObject()
        openRemoteChat(); markShown()
    }
    private fun openRemoteChat() {
        val asked = talk ?: return
        if (demo || newChat || gone || !supports("chat.open")) return
        // `own` only where a part has a conversation of its own, so an older computer reads this as it always did.
        val args = json("chat" to asked.chat, "part" to if (asked.whole) asked.part else selectedPartId ?: asked.part).apply { if (asked.part != null) put("own", true) }
        client.request("chat.open", args).whenComplete { value, failure -> main.post {
            if (!alive || talk != asked || demo) return@post
            // Opened again before the answer, which comes with the newer one.
            if (failure == null) { streamBlocks.clear(); rememberNow(value); requestHistory(true) } else if (CompanionClient.refusal(failure) != "closed") fail(failure)
            emit()
        } }
    }
    fun requestHistory(full: Boolean = false) {
        if (full) needsWholeHistory = true
        val asked = shown ?: return
        if (demo || !supports("chat.history") || newChat) return
        if (readingHistory) { historyAgain = true; return }
        readingHistory = true
        val after = if (!needsWholeHistory) history.optInt("last") else 0
        client.request("chat.history", json("chat" to asked.chat, "after" to after, "sent" to outbox.acknowledged(asked)).apply { asked.part?.let { put("part", it) } }).whenComplete { value, failure -> main.post {
            if (!alive) return@post
            readingHistory = false
            if (shown == asked && !demo) {
                if (failure == null) {
                    val old = if (after == 0) emptyList() else history.optJSONArray("rows")?.objects() ?: emptyList()
                    val rows = (old + (value.optJSONArray("rows")?.objects() ?: emptyList())).distinctBy { it.optString("id") }
                    val who = agent
                    history = JSONObject(value.toString()).put("rows", JSONArray(rows)); who?.let { history.put("agent", it) }
                    needsWholeHistory = false
                    streamBlocks.keys.removeAll(rows.map { it.optString("id") }.toSet())
                    chatNow?.put("said", JSONArray(streamBlocks.values.toList()))
                    outbox.reconcile(asked.chat, history); persistOutbox(); pruneOutboxFiles()
                    val snapshot = JSONObject(history.toString()); io.execute { store.write(asked.kept, snapshot) }
                } else fail(failure)
                emit()
            }
            if (historyAgain) { historyAgain = false; requestHistory() }
        } }
    }
    /** What became of messages in conversations that aren't open. The open one reads its own transcript. */
    private fun settleSent() = outbox.messages.filter { it.state == "accepted" && shown?.has(it) != true }.map { it.chat }.distinct().forEach(::settle)
    private fun settle(id: String) {
        if (demo || !supports("chat.history") || !settling.add(id)) return
        client.request("chat.history", json("chat" to id, "after" to 0, "sent" to outbox.acknowledged(Talk(id)))).whenComplete { value, failure -> main.post {
            settling.remove(id)
            if (!alive || demo || failure != null) return@post
            outbox.reconcile(id, value); persistOutbox(); pruneOutboxFiles(); emit()
        } }
    }
    private val settling = mutableSetOf<String>()
    private fun rememberNow(next: JSONObject) {
        val known = history.optJSONArray("rows")?.objects()?.map { it.optString("id") }?.toSet() ?: emptySet()
        next.optJSONArray("said")?.objects()?.forEach { if (it.optString("id") !in known) streamBlocks[it.optString("id")] = it }
        chatNow = JSONObject(next.toString()).put("said", JSONArray(streamBlocks.values.toList()))
    }
    private fun consentKey(who: JSONObject) = "${who.optString("id")}:${who.optString("maker")}:${client.computerName()}"
    fun hasConsent(who: JSONObject) = preferences.getStringSet("consent", emptySet())!!.contains(consentKey(who))
    fun agree(who: JSONObject) {
        val accepted = preferences.getStringSet("consent", emptySet())!!.toMutableSet(); accepted.add(consentKey(who))
        preferences.edit().putStringSet("consent", accepted).apply()
    }
    fun send() {
        val id = chat ?: return
        val who = agent ?: return
        val words = draft.trim()
        // Connected, what is still uploading finishes first. Out of reach, it goes along with the message later.
        val uploading = photoJobs.isNotEmpty() || fileJobs.isNotEmpty()
        if ((words.isEmpty() && photos.isEmpty() && files.isEmpty() && !uploading) || !writes || !hasConsent(who) || (ready && uploading)) return
        val new = begun?.let { starts(it) } ?: (newChat && selectedPart == null)
        val message = PendingMessage(PendingMessage.id(), id, words, who.getString("id"), new, about, photos + photoJobs.map { it.id },
            files.map { it.id } + fileJobs.map { it.id }, files.map { it.name } + fileJobs.map { it.name }, talk = talk?.part)
        val first = ready && outbox.next() == null
        outbox.messages.add(message); draft = ""; photos.clear(); files.clear(); photoJobs.clear(); fileJobs.clear()
        if (first) saveThenDeliver(message) else { persistOutbox(); sendWaiting(); emit() }
    }
    /** Whether a message still has to start this part in its project. Its first words in the transcript say that it is there, and the library can be a moment behind. */
    private fun starts(part: String, besides: String? = null) = parts.none { it.id == part } && outbox.starts(part, besides) && !(shown?.part == part && (history.optJSONArray("rows")?.length() ?: 0) > 0)
    /** Sends what waited for the computer, one after another. The same id again is the same message, so an interrupted one is safe to repeat. */
    private fun sendWaiting() {
        val message = outbox.next() ?: return
        if (!ready || demo || busyMessages.isNotEmpty() || "chat.send" !in ops) return
        resend(message)
    }
    /** Sends a message whose photos and files the computer may not have any more. */
    private fun resend(message: PendingMessage) {
        if (message.files.isEmpty() && message.photos.isEmpty()) { saveThenDeliver(message); return }
        val current = generation
        busyMessages.add(message.id); emit()
        reupload(message).whenComplete { _, failure -> main.post {
            busyMessages.remove(message.id)
            if (!alive || current != generation) return@post
            if (message !in outbox.messages) sendWaiting() // the computer had it after all
            else if (failure != null) cameBack(message, failure)
            else saveThenDeliver(message)
            emit()
        } }
    }
    /** One the connection lost goes again by itself. Any other that did not go out waits for the person and says why, so it never holds up the rest. */
    private fun cameBack(message: PendingMessage, failure: Throwable) {
        when {
            CompanionClient.lost(failure) -> {}
            // The engine on the computer is still starting, and nothing says when it is up.
            CompanionClient.refusal(failure) == "starting" -> main.postDelayed({ if (alive) sendWaiting() }, 3000)
            else -> { message.state = "returned"; message.why = errorText(failure); sendWaiting() }
        }
        persistOutbox(); emit()
    }
    /**
     * Takes a message off the line, to change, drop or repeat it. One that may have reached the computer only when the computer
     * says it will not run, because otherwise it would run as it was and as it becomes.
     */
    private fun take(message: PendingMessage, taken: () -> Unit) {
        if (message.id in busyMessages || message.state == "accepted" || message !in outbox.messages) return
        if (message.state == "waiting") { taken(); return }
        if (!ready) { if (message.state == "returned") taken(); return }
        busyMessages.add(message.id); emit()
        client.request("chat.unsend", json("chat" to message.chat, "msg" to message.id)).whenComplete { answer, failure -> main.post {
            busyMessages.remove(message.id)
            if (!alive || message !in outbox.messages) return@post
            when {
                message.state == "returned" || answer?.optBoolean("taken") == true -> taken()
                failure == null -> { message.state = "accepted"; notice?.invoke("Your computer already has this message."); persistOutbox(); requestHistory(); sendWaiting() }
                else -> fail(failure)
            }
            emit()
        } }
    }
    fun retry(message: PendingMessage) {
        if (!ready) return
        val who = agent ?: return
        if (!hasConsent(who)) { edit(message); return }
        take(message) {
            outbox.messages.remove(message)
            // What it was to start can be there by now.
            val new = message.part?.takeIf { message.begins }?.let { starts(it, besides = message.id) } ?: message.newPart
            outbox.messages.add(message.copy(id = PendingMessage.id(), state = "waiting", why = null, agent = who.getString("id"), newPart = new))
            persistOutbox(); sendWaiting()
        }
    }
    /** Puts a message that did not go out back into the message box, with its photos and files. */
    fun edit(message: PendingMessage) = take(message) {
        val target = message.chat; val current = generation; val screen = opening
        // Busy while its files are read, so it doesn't leave in the meantime.
        busyMessages.add(message.id)
        CompletableFuture.supplyAsync({ (message.photos + message.files).map { id -> File(outboxFilesDir, id).takeIf { it.exists() }?.readBytes() } }, io).whenComplete { bytes, _ -> main.post {
            busyMessages.remove(message.id)
            if (!alive) return@post
            if (chat == target && screen == opening && current == generation) {
                outbox.messages.remove(message)
                draft = listOf(message.text, draft).filter { it.isNotBlank() }.joinToString("\n")
                message.photos.forEachIndexed { i, id -> bytes?.get(i)?.let { photoJobs.add(PhotoJob(id, target, it, generation)) } }
                message.files.forEachIndexed { i, id -> bytes?.get(message.photos.size + i)?.let { fileJobs.add(FileJob(id, target, message.fileNames.getOrElse(i) { "file" }, it, generation)) } }
                if (message.part?.takeIf { message.begins }?.let { starts(it) } ?: message.newPart) newChat = true
                persistOutbox(); tryUploadPhoto(); tryUploadFile()
            }
            sendWaiting(); emit()
        } }
    }
    fun deletePending(message: PendingMessage) = take(message) {
        outbox.messages.remove(message)
        persistOutbox(); pruneOutboxFiles(); sendWaiting(); emit()
    }
    private fun reupload(message: PendingMessage): CompletableFuture<Void> {
        val sends = message.photos.map { id -> id to { bytes: ByteArray -> client.uploadPhoto(id, bytes) } } +
            message.files.mapIndexed { i, id -> id to { bytes: ByteArray -> client.uploadFile(id, message.fileNames.getOrElse(i) { "file" }, bytes) } }
        return sends.fold(CompletableFuture.completedFuture<Void>(null)) { before, (id, upload) ->
            before.thenCompose { CompletableFuture.supplyAsync({ File(outboxFilesDir, id).takeIf { it.exists() }?.readBytes() }, io) }
                // Without its bytes, the computer may still have it from before.
                .thenCompose { bytes -> if (bytes == null) CompletableFuture.completedFuture<Void>(null) else upload(bytes).thenApply { null } }
        }
    }
    fun isSending(message: PendingMessage) = message.id in busyMessages
    private fun saveThenDeliver(message: PendingMessage) {
        val current = generation; busyMessages.add(message.id); emit()
        // From here on the computer may have it, also when its answer never comes.
        if (ready) message.state = "handing"
        // One IO queue preserves snapshot order. No message leaves before its id is durable.
        persistOutbox().whenComplete { _, failure -> main.post {
            busyMessages.remove(message.id)
            if (!alive || current != generation) return@post
            if (failure != null) fail(failure) else deliver(message)
            emit()
        } }
    }
    private fun deliver(message: PendingMessage) {
        if (!ready) return
        val current = generation
        busyMessages.add(message.id); emit()
        client.request("chat.send", message.request()).whenComplete { _, failure -> main.post {
            if (!alive) return@post
            busyMessages.remove(message.id)
            if (current != generation) return@post
            if (message !in outbox.messages) { sendWaiting(); return@post }
            if (failure == null) {
                message.state = "accepted"
                if (talk?.has(message) == true) { newChat = false; openRemoteChat() }
                refreshLibrary()
                persistOutbox(); sendWaiting()
            } else cameBack(message, failure)
        } }
    }
    fun command(op: String, args: JSONObject = JSONObject(), failed: (() -> Unit)? = null, complete: ((JSONObject) -> Unit)? = null) {
        if (!supports(op)) { notice?.invoke("Connect your computer to do this."); failed?.invoke(); return }
        client.request(op, args).whenComplete { value, failure -> main.post {
            if (!alive) return@post
            if (failure != null) { fail(failure); failed?.invoke() } else { complete?.invoke(value); requestHistory() }
            emit()
        } }
    }
    fun answerSize(ask: JSONObject, size: String?, unit: String, skip: Boolean = false) {
        val id = chat ?: return
        val who = agent ?: return
        command("chat.size", json("chat" to id, "ask" to ask.getString("id"), "msg" to PendingMessage.id(), "agent" to who.getString("id"),
            "size" to size, "unit" to unit, "skip" to skip, "part" to about))
    }
    fun loadBlob(name: String): CompletableFuture<ByteArray> {
        val isDemo = demo; val current = generation; val key = "$current:$isDemo:$name"
        val gone = "The connection changed. Open the part again."
        val shared = blobRequests.computeIfAbsent(key) {
            CompletableFuture.supplyAsync({
                check(alive && current == generation) { gone }
                if (isDemo) {
                    require(name.matches(Regex("[A-Za-z0-9_.-]+"))) { "This example file is unavailable." }
                    context.assets.open("demo/blobs/$name").use { it.readBytes() }
                } else store.blob(name) ?: ByteArray(0).also { check(ready && !demo) { "This part isn’t on this phone yet. It loads when your computer is in reach." } }
            }, blobWorkers).thenCompose { kept ->
                if (kept.isNotEmpty()) CompletableFuture.completedFuture(kept)
                else client.blob(name).thenApplyAsync({ bytes -> check(alive && current == generation) { gone }; store.keepBlob(name, bytes); bytes }, blobWorkers)
            }
        }
        shared.whenComplete { _, _ -> blobRequests.remove(key, shared) }
        // A copy for each caller, because giving up on it cancels it.
        return shared.thenApply { it }
    }
    fun attachPhoto(jpeg: ByteArray) {
        val target = chat ?: return
        if (photos.size + photoJobs.size >= 3) { notice?.invoke("Send up to three photos with one message."); return }
        photoJobs.add(PhotoJob(PendingMessage.id(), target, jpeg, generation).also { saveOutboxFile(it.id, jpeg) }); emit(); tryUploadPhoto()
    }
    fun clearPhotos() { photos.clear(); photoJobs.clear(); pruneOutboxFiles(); emit() }
    fun attachFile(name: String, bytes: ByteArray) {
        val target = chat ?: return
        if (files.size + fileJobs.size >= 5) { notice?.invoke("Send up to five files with one message."); return }
        fileJobs.add(FileJob(PendingMessage.id(), target, name, bytes, generation).also { saveOutboxFile(it.id, bytes) }); emit(); tryUploadFile()
    }
    fun removeFile(id: String) {
        files.removeAll { it.id == id }
        pruneOutboxFiles()
        emit()
    }
    fun cancelWaitingFiles() { fileJobs.clear(); emit() }
    fun clearFiles() {
        files.clear(); fileJobs.clear()
        pruneOutboxFiles()
        emit()
    }
    private fun saveOutboxFile(id: String, bytes: ByteArray) {
        io.execute {
            runCatching {
                outboxFilesDir.mkdirs()
                File(outboxFilesDir, id).writeBytes(bytes)
            }
        }
    }
    private fun pruneOutboxFiles() {
        val kept = outbox.kept() + files.map { it.id } + photos + photoJobs.map { it.id } + fileJobs.map { it.id }
        io.execute {
            outboxFilesDir.listFiles()?.forEach { file -> if (file.name !in kept) file.delete() }
        }
    }
    private fun tryUploadPhoto() {
        if (!ready || uploadingPhoto || demo || photoJobs.isEmpty()) return
        val job = photoJobs.first(); uploadingPhoto = true
        client.uploadPhoto(job.id, job.bytes).whenComplete { id, failure -> main.post {
            if (!alive) return@post
            uploadingPhoto = false
            val wanted = job.generation == generation && job.chat == chat && job in photoJobs
            // One the connection lost stays, and goes when the computer is back.
            if (wanted && failure != null && CompanionClient.lost(failure)) { emit(); return@post }
            photoJobs.remove(job)
            if (wanted) { if (failure != null) fail(failure) else photos.add(id) }
            emit(); tryUploadPhoto()
        } }
    }
    private fun tryUploadFile() {
        if (!ready || uploadingFile || demo || fileJobs.isEmpty()) return
        val job = fileJobs.first(); uploadingFile = true
        client.uploadFile(job.id, job.name, job.bytes).whenComplete { id, failure -> main.post {
            if (!alive) return@post
            uploadingFile = false
            val wanted = job.generation == generation && job.chat == chat && job in fileJobs
            if (wanted && failure != null && CompanionClient.lost(failure)) { emit(); return@post }
            fileJobs.remove(job)
            if (wanted) {
                if (failure != null) fail(failure)
                else {
                    files.add(AttachedFile(id, job.name))
                }
            }
            emit(); tryUploadFile()
        } }
    }
    private fun persistOutbox(): CompletableFuture<Void> {
        val snapshot = outbox.saved(); return CompletableFuture.runAsync({ store.write("outbox", snapshot) }, io)
    }
    private fun emit() { if (alive) changed?.invoke() }
    private fun fail(error: Throwable) { if (alive) notice?.invoke(errorText(error)) }
    fun close() { alive = false; if (Alerts.changed === alertsChanged) Alerts.changed = null; if (things.changed === thingsChanged) things.changed = null; runCatching { network.unregisterNetworkCallback(networkBack) }; client.close(); bench.shutdown(); io.shutdown(); blobWorkers.shutdownNow(); changed = null; notice = null }
    companion object {
        /** The first sentence written for a person, and never the system's own reason underneath it. */
        fun errorText(error: Throwable): String {
            var cause: Throwable? = error
            while (cause is java.util.concurrent.CompletionException || cause is java.util.concurrent.ExecutionException) cause = cause.cause
            return cause?.message ?: "The computer could not finish that request. Reconnect and try again."
        }
    }
}
