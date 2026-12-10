package app.nurb.android.model

import android.content.Context
import android.util.AtomicFile
import org.json.JSONObject
import java.io.File
import java.security.MessageDigest

/** Remote blob names are opaque and never become file paths. */
class LocalStore(context: Context) {
    private val root = File(context.noBackupFilesDir, "companion").apply { mkdirs() }
    private val blobs = File(context.cacheDir, "models").apply { mkdirs() }
    @Synchronized fun read(name: String): JSONObject? = runCatching {
        JSONObject(AtomicFile(File(root, digest(name))).openRead().bufferedReader().use { it.readText() })
    }.getOrNull()
    @Synchronized fun write(name: String, value: JSONObject) {
        val file = AtomicFile(File(root, digest(name)))
        val out = file.startWrite()
        try { out.write(value.toString().toByteArray(Charsets.UTF_8)); file.finishWrite(out) }
        catch (error: Exception) { file.failWrite(out); throw error }
    }
    @Synchronized fun blob(name: String): ByteArray? = File(blobs, digest(name)).takeIf { it.isFile }?.let {
        it.setLastModified(System.currentTimeMillis()); it.readBytes()
    }
    @Synchronized fun keepBlob(name: String, bytes: ByteArray) {
        if (bytes.size > 64 * 1024 * 1024) return
        val target = File(blobs, digest(name)); target.writeBytes(bytes)
        var total = blobs.listFiles()?.sumOf { it.length() } ?: 0
        blobs.listFiles()?.sortedBy { it.lastModified() }?.forEach {
            if (total > 128L * 1024 * 1024 && it != target) { val size = it.length(); if (it.delete()) total -= size }
        }
    }
    @Synchronized fun clear(keepOutbox: Boolean = false) {
        val kept = digest("outbox")
        root.listFiles()?.forEach { if (!keepOutbox || (it.name != kept && it.name != "$kept.bak")) it.delete() }
        blobs.listFiles()?.forEach { it.delete() }
    }
    companion object {
        fun digest(name: String): String = MessageDigest.getInstance("SHA-256").digest(name.toByteArray(Charsets.UTF_8)).joinToString("") { "%02x".format(it) }
    }
}
