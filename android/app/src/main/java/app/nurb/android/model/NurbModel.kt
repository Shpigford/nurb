package app.nurb.android.model

import android.content.Context
import android.os.Handler
import android.os.Looper
import app.nurb.android.link.CompanionClient
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** Session state survives Activity recreation. UI-observed mutations run on main. */
class NurbModel(private val context: Context) {
    private val main = Handler(Looper.getMainLooper())
    private val io = Executors.newSingleThreadExecutor()
    private val blobWorkers = Executors.newFixedThreadPool(4)
    private val blobRequests = ConcurrentHashMap<String, CompletableFuture<ByteArray>>()
    private val store = LocalStore(context)
    private val outboxFilesDir = File(context.filesDir, "outbox-files")
    private val preferences = context.getSharedPreferences("companion-ui", Context.MODE_PRIVATE)
    var changed: (() -> Unit)? = null
    var notice: ((String) -> Unit)? = null
    var parts = runCatching { store.read("library")?.let(Part::library) ?: emptyList() }.getOrDefault(emptyList())
        private set
    @Volatile var demo = false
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
    var defaultAgent: JSONObject? = null
        private set
    var ops = emptySet<String>()
        private set
    var draft = ""
    val photos = mutableListOf<String>()
    private data class PhotoJob(val chat: String, val bytes: ByteArray, val generation: Int)
    private val photoJobs = mutableListOf<PhotoJob>()
    private var uploadingPhoto = false
    val waitingPhotos get() = photoJobs.size
    data class AttachedFile(val id: String, val name: String)
    val files = mutableListOf<AttachedFile>()
    private data class FileJob(val chat: String, val name: String, val bytes: ByteArray, val generation: Int)
    private val fileJobs = mutableListOf<FileJob>()
    private var uploadingFile = false
    val waitingFiles get() = fileJobs.size
    private var newChat = false
    private var readingLibrary = false
    private var libraryAgain = false
    private var readingHistory = false
    private var historyAgain = false
    private var needsWholeHistory = true
    private var historyChat: String? = null
    private var detailRequest: String? = null
    private val streamBlocks = linkedMapOf<String, JSONObject>()
    private val busyMessages = mutableSetOf<String>()
    @Volatile private var alive = true
    @Volatile private var generation = 0
    val outbox = Outbox(store.read("outbox"))

    val client = CompanionClient(context, object : CompanionClient.Listener {
        override fun onStatus(state: CompanionClient.State, message: String) {
            if (demo || !alive) return
            status = message
            ready = state == CompanionClient.State.READY
            if (!ready) { clearPrinters(); needsWholeHistory = true; chatNow = null }
            if (state == CompanionClient.State.REFUSED) {
                generation++; surfaceRevision++
                parts = emptyList(); history = JSONObject(); chatNow = null; detail = null
                io.execute { store.clear(keepOutbox = true) }
            }
            emit()
        }
        override fun onReady(hello: JSONObject) {
            if (demo || !alive) return
            ready = true
            defaultAgent = hello.optJSONObject("agent")
            ops = hello.optJSONArray("ops")?.strings()?.toSet() ?: emptySet()
            status = "Connected to ${hello.optString("name", "your computer")}"
            refreshPrinters(); refreshLibrary(); chat?.let(::openRemoteChat); tryUploadPhoto(); tryUploadFile(); emit()
        }
        override fun onEvent(event: JSONObject) {
            if (demo || !alive) return
            when (event.optString("ev")) {
                "hello" -> event.optJSONObject("data")?.let {
                    defaultAgent = it.optJSONObject("agent")
                    ops = it.optJSONArray("ops")?.strings()?.toSet() ?: ops
                    refreshPrinters()
                    if (it.optBoolean("reset")) { refreshLibrary(); requestHistory(full = true) }
                    emit()
                }
                "library" -> { refreshPrinters(); refreshLibrary(); requestHistory() }
                "chat" -> event.optJSONObject("data")?.let {
                    if (it.optString("chat") == chat) {
                        rememberNow(it)
                        val returned = it.optJSONArray("returned")?.strings() ?: emptyList()
                        outbox.messages.filter { item -> item.id in returned }.forEach { item -> item.state = "returned" }
                        persistOutbox(); requestHistory(); emit()
                    }
                }
            }
        }
    })
    val paired get() = client.isPaired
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
        val waiting = draft.isNotEmpty() || photos.isNotEmpty() || files.isNotEmpty() || chat?.let { outbox.forChat(it).isNotEmpty() } == true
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
    fun supports(op: String) = ready && op in ops
    fun foreground() { if (!demo) client.connect() }
    fun background() { client.disconnect() }
    fun retryConnection() { if (!demo) { client.disconnect(); client.connect() } }

    fun pair(link: String): CompletableFuture<JSONObject> {
        demo = false; status = "Connecting securely…"; emit()
        return client.pair(link)
    }
    fun forget() {
        client.forget().whenComplete { _, failure -> main.post {
            if (!alive) return@post
            if (failure != null) { fail(failure); return@post }
            generation++; parts = emptyList(); outbox.messages.clear(); showLibrary()
            ops = emptySet(); clearPrinters(); ready = false; status = "Connect your computer"
            preferences.edit().remove("consent").apply()
            io.execute { store.clear(); outboxFilesDir.deleteRecursively() }; emit()
        } }
    }
    fun startDemo() {
        generation++; demo = true; clearPrinters(); client.disconnect(); ready = false
        status = "Example parts · connect a computer to make your own"; showLibrary()
        parts = Part.library(JSONObject(context.assets.open("demo/library.json").bufferedReader().use { it.readText() })); emit()
    }
    fun leaveDemo() {
        generation++; demo = false; parts = store.read("library")?.let(Part::library) ?: emptyList(); showLibrary()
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
                    runCatching { parts = Part.library(result) }.onFailure(::fail)
                    io.execute { store.write("library", result) }
                    if (selectedPartId != null && parts.none { it.id == selectedPartId }) selectedPartId = null
                    if (selectedPartId == null && chat != null) selectedPartId = parts.firstOrNull { it.projectId == chat && it.assembly == null }?.id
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
    fun showLibrary() {
        if (!demo && ready && chat != null) client.request("chat.close", JSONObject())
        selectedPartId = null; chat = null; chatNow = null; detail = null; history = JSONObject(); historyChat = null
        newChat = false; draft = ""; photos.clear(); photoJobs.clear(); clearFiles(); streamBlocks.clear(); emit()
    }
    fun openPart(part: Part) { selectedPartId = part.id; openConversation(part.projectId); refreshDetail() }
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
    fun newConversation() {
        if (supports("chat.send")) { selectedPartId = null; openConversation(PendingMessage.id(), true) }
    }
    fun resumeMessage(message: PendingMessage) {
        selectedPartId = message.part ?: parts.firstOrNull { it.projectId == message.chat }?.id
        openConversation(message.chat, message.newPart && message.state != "accepted")
    }
    private fun openConversation(id: String, isNew: Boolean = false) {
        if (chat != id) { draft = ""; photos.clear(); photoJobs.clear(); clearFiles() }
        chat = id; newChat = isNew; historyChat = id; chatNow = null; detail = null; streamBlocks.clear(); needsWholeHistory = true
        history = if (demo) runCatching { JSONObject(context.assets.open("demo/blobs/chat.$id").bufferedReader().use { it.readText() }) }.getOrDefault(JSONObject())
            else store.read("chat:$id") ?: JSONObject()
        if (!demo && !isNew && ready) openRemoteChat(id)
        emit()
    }
    private fun openRemoteChat(id: String) {
        if (newChat || !supports("chat.open")) return
        client.request("chat.open", json("chat" to id, "part" to selectedPartId)).whenComplete { value, failure -> main.post {
            if (!alive || chat != id || demo) return@post
            if (failure == null) { streamBlocks.clear(); rememberNow(value); requestHistory(true) } else fail(failure)
            emit()
        } }
    }
    fun requestHistory(full: Boolean = false) {
        if (full) needsWholeHistory = true
        val id = chat ?: return
        if (demo || !supports("chat.history") || newChat) return
        if (readingHistory) { historyAgain = true; return }
        readingHistory = true
        val after = if (historyChat == id && !needsWholeHistory) history.optInt("last") else 0
        client.request("chat.history", json("chat" to id, "after" to after, "sent" to outbox.acknowledged(id))).whenComplete { value, failure -> main.post {
            if (!alive) return@post
            readingHistory = false
            if (chat == id && !demo) {
                if (failure == null) {
                    val old = if (after == 0) emptyList() else history.optJSONArray("rows")?.objects() ?: emptyList()
                    val rows = (old + (value.optJSONArray("rows")?.objects() ?: emptyList())).distinctBy { it.optString("id") }
                    val who = agent
                    history = JSONObject(value.toString()).put("rows", JSONArray(rows)); who?.let { history.put("agent", it) }
                    historyChat = id; needsWholeHistory = false
                    streamBlocks.keys.removeAll(rows.map { it.optString("id") }.toSet())
                    chatNow?.put("said", JSONArray(streamBlocks.values.toList()))
                    outbox.reconcile(id, history); persistOutbox(); pruneOutboxFiles()
                    val snapshot = JSONObject(history.toString()); io.execute { store.write("chat:$id", snapshot) }
                } else fail(failure)
                emit()
            }
            if (historyAgain) { historyAgain = false; requestHistory() }
        } }
    }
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
        if ((words.isEmpty() && photos.isEmpty() && files.isEmpty()) || !supports("chat.send") || !hasConsent(who) || photoJobs.isNotEmpty() || fileJobs.isNotEmpty()) return
        val message = PendingMessage(PendingMessage.id(), id, words, who.getString("id"), newChat, selectedPartId, photos.toList(),
            files.map { it.id }, files.map { it.name })
        outbox.messages.add(message); draft = ""; photos.clear(); files.clear(); saveThenDeliver(message)
    }
    fun retry(message: PendingMessage) {
        if (!ready || message.id in busyMessages) return
        if (message.state == "accepted") { requestHistory(); return }
        if (agent?.optString("id") != message.agent) { notice?.invoke("The computer is using a different AI. Copy your message and send it again after agreeing to that AI."); return }
        fun resend(base: PendingMessage) {
            if (base.files.isEmpty()) { saveThenDeliver(base); return }
            val current = generation
            busyMessages.add(base.id); emit()
            reuploadFiles(base).whenComplete { freshIds, failure -> main.post {
                busyMessages.remove(base.id)
                if (!alive || current != generation) return@post
                if (failure != null) { fail(failure); emit(); return@post }
                val idx = outbox.messages.indexOfFirst { it.id == base.id }
                if (idx < 0) return@post
                val updated = base.copy(files = freshIds)
                outbox.messages[idx] = updated
                saveThenDeliver(updated)
            } }
        }
        if (message.state == "returned") client.request("chat.unsend", json("chat" to message.chat, "msg" to message.id)).whenComplete { _, failure -> main.post {
            if (!alive) return@post
            if (failure != null) { fail(failure); return@post }
            outbox.messages.remove(message)
            val replacement = message.copy(id = PendingMessage.id(), state = "waiting")
            outbox.messages.add(replacement); resend(replacement)
        } } else resend(message)
    }
    fun deletePending(message: PendingMessage) {
        if (message.id in busyMessages || message.state == "accepted") return
        val drop = {
            outbox.messages.remove(message)
            persistOutbox()
            pruneOutboxFiles()
            emit()
        }
        if (message.state == "returned" && ready) {
            busyMessages.add(message.id); emit()
            client.request("chat.unsend", json("chat" to message.chat, "msg" to message.id)).whenComplete { _, _ -> main.post {
                busyMessages.remove(message.id)
                if (!alive) return@post
                drop()
            } }
        } else drop()
    }
    private fun reuploadFiles(message: PendingMessage): CompletableFuture<List<String>> {
        val pairs = message.files.mapIndexed { i, id -> id to message.fileNames.getOrElse(i) { "file" } }
        var chain: CompletableFuture<MutableList<String>> = CompletableFuture.completedFuture(mutableListOf())
        for ((oldId, name) in pairs) {
            chain = chain.thenCompose { uploaded ->
                CompletableFuture.supplyAsync({
                    val cached = File(outboxFilesDir, oldId)
                    if (cached.exists()) cached.readBytes() else null
                }, io).thenCompose { bytes ->
                    if (bytes == null) {
                        uploaded.add(oldId)
                        CompletableFuture.completedFuture(uploaded)
                    } else {
                        client.uploadFile(name, bytes).thenApply { newId ->
                            saveOutboxFile(newId, bytes)
                            uploaded.add(newId)
                            uploaded
                        }
                    }
                }
            }
        }
        return chain.thenApply { it.toList() }
    }
    fun isSending(message: PendingMessage) = message.id in busyMessages
    private fun saveThenDeliver(message: PendingMessage) {
        val current = generation; busyMessages.add(message.id); emit()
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
            if (current != generation || message !in outbox.messages) return@post
            if (failure == null) {
                message.state = "accepted"
                if (chat == message.chat) { newChat = false; openRemoteChat(message.chat) }
                refreshLibrary()
            } else fail(failure)
            persistOutbox(); emit()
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
            "size" to size, "unit" to unit, "skip" to skip, "part" to selectedPartId))
    }
    fun loadBlob(name: String): CompletableFuture<ByteArray> {
        val isDemo = demo; val current = generation; val key = "$current:$isDemo:$name"
        val future = blobRequests.computeIfAbsent(key) {
            CompletableFuture.supplyAsync({
                check(alive && current == generation) { "The connection changed. Open the part again." }
                if (isDemo) {
                    require(name.matches(Regex("[A-Za-z0-9_.-]+"))) { "This example file is unavailable." }
                    context.assets.open("demo/blobs/$name").use { it.readBytes() }
                } else store.blob(name) ?: run {
                    check(ready && !demo) { "This part is not saved on this phone. Reconnect your computer to download it." }
                    val bytes = client.blob(name).get(95, TimeUnit.SECONDS)
                    check(alive && current == generation) { "The connection changed. Open the part again." }
                    store.keepBlob(name, bytes); bytes
                }
            }, blobWorkers)
        }
        future.whenComplete { _, _ -> blobRequests.remove(key, future) }; return future
    }
    fun attachPhoto(jpeg: ByteArray) {
        val target = chat ?: return
        if (photos.size + photoJobs.size >= 3) { notice?.invoke("Send up to three photos with one message."); return }
        photoJobs.add(PhotoJob(target, jpeg, generation)); emit(); tryUploadPhoto()
    }
    fun clearPhotos() { photos.clear(); photoJobs.clear(); emit() }
    fun attachFile(name: String, bytes: ByteArray) {
        val target = chat ?: return
        if (files.size + fileJobs.size >= 5) { notice?.invoke("Send up to five files with one message."); return }
        fileJobs.add(FileJob(target, name, bytes, generation)); emit(); tryUploadFile()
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
        val kept = outbox.messages.flatMapTo(mutableSetOf()) { it.files } + files.map { it.id }
        io.execute {
            outboxFilesDir.listFiles()?.forEach { file -> if (file.name !in kept) file.delete() }
        }
    }
    private fun tryUploadPhoto() {
        if (!ready || uploadingPhoto || demo || photoJobs.isEmpty()) return
        val job = photoJobs.first(); uploadingPhoto = true
        client.uploadPhoto(job.bytes).whenComplete { id, failure -> main.post {
            if (!alive) return@post
            uploadingPhoto = false
            val wanted = job.generation == generation && job.chat == chat && job in photoJobs
            photoJobs.remove(job)
            if (wanted) { if (failure != null) fail(failure) else photos.add(id) }
            emit(); tryUploadPhoto()
        } }
    }
    private fun tryUploadFile() {
        if (!ready || uploadingFile || demo || fileJobs.isEmpty()) return
        val job = fileJobs.first(); uploadingFile = true
        client.uploadFile(job.name, job.bytes).whenComplete { id, failure -> main.post {
            if (!alive) return@post
            uploadingFile = false
            val wanted = job.generation == generation && job.chat == chat && job in fileJobs
            fileJobs.remove(job)
            if (wanted) {
                if (failure != null) fail(failure)
                else {
                    saveOutboxFile(id, job.bytes)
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
    fun close() { alive = false; client.close(); io.shutdown(); blobWorkers.shutdownNow(); changed = null; notice = null }
    companion object {
        fun errorText(error: Throwable): String {
            var cause = error
            while (cause.cause != null && cause.cause !== cause) cause = cause.cause!!
            return cause.message ?: "The computer could not finish that request. Reconnect and try again."
        }
    }
}
