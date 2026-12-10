package app.nurb.android.ui

import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import androidx.core.content.FileProvider
import app.nurb.android.model.NurbModel
import app.nurb.android.model.json
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.concurrent.CompletableFuture

/** A picked photo as an upright JPEG no larger than 2048 px, which is what the computer takes. */
fun jpegFrom(context: Context, uri: Uri): CompletableFuture<ByteArray> = CompletableFuture.supplyAsync {
    val resolver = context.contentResolver
    val dimensions = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    resolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, dimensions) }
    require(dimensions.outWidth > 0 && dimensions.outHeight > 0) { "This image could not be opened. Choose a JPEG or PNG photo." }
    var sample = 1; while (maxOf(dimensions.outWidth, dimensions.outHeight) / sample > 2048) sample *= 2
    var bitmap = resolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample }) }
        ?: throw IllegalArgumentException("This photo could not be opened.")
    val orientation = runCatching { resolver.openInputStream(uri)?.use { ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL) } }.getOrNull() ?: ExifInterface.ORIENTATION_NORMAL
    val transform = Matrix()
    when (orientation) {
        ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> transform.setScale(-1f, 1f)
        ExifInterface.ORIENTATION_ROTATE_180 -> transform.setRotate(180f)
        ExifInterface.ORIENTATION_FLIP_VERTICAL -> transform.setScale(1f, -1f)
        ExifInterface.ORIENTATION_TRANSPOSE -> { transform.setRotate(90f); transform.postScale(-1f, 1f) }
        ExifInterface.ORIENTATION_ROTATE_90 -> transform.setRotate(90f)
        ExifInterface.ORIENTATION_TRANSVERSE -> { transform.setRotate(270f); transform.postScale(-1f, 1f) }
        ExifInterface.ORIENTATION_ROTATE_270 -> transform.setRotate(270f)
    }
    if (!transform.isIdentity) { val rotated = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, transform, true); if (rotated !== bitmap) bitmap.recycle(); bitmap = rotated }
    ByteArrayOutputStream().use { out -> bitmap.compress(Bitmap.CompressFormat.JPEG, 88, out); bitmap.recycle(); out.toByteArray() }
}

/** A library picture, decoded small enough for a tile. */
fun thumbnail(bytes: ByteArray): Bitmap? {
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
    val options = BitmapFactory.Options().apply { inSampleSize = 1; while (maxOf(bounds.outWidth, bounds.outHeight) / inSampleSize > 640) inSampleSize *= 2 }
    return BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
}

/** Ask the computer for the part's 3MF, then hand it to Android's share sheet to save or open in a phone slicer. */
fun exportPart(context: Context, model: NurbModel, done: () -> Unit) {
    val id = model.selectedPartId ?: return done()
    model.command("part.file", json("part" to id), failed = done) { result ->
        val filename = result.optString("name", "part.3mf").substringAfterLast('/').substringAfterLast('\\').replace(Regex("[^A-Za-z0-9_. -]"), "_").take(120).let { if (it.endsWith(".3mf", true)) it else "$it.3mf" }
        model.loadBlob(result.getString("blob")).thenApplyAsync { bytes -> File(File(context.cacheDir, "exports").apply { mkdirs() }, filename).apply { writeBytes(bytes) } }
            .whenComplete { file, failure -> android.os.Handler(context.mainLooper).post {
                done()
                // A rotation during a slow download leaves this activity gone; the 3MF stays in the cache.
                if ((context as? android.app.Activity)?.isDestroyed == true) return@post
                if (failure != null) { model.notice?.invoke(NurbModel.errorText(failure)); return@post }
                val uri = FileProvider.getUriForFile(context, "${context.packageName}.files", file)
                val share = Intent(Intent.ACTION_SEND).apply { type = "model/3mf"; putExtra(Intent.EXTRA_STREAM, uri); clipData = ClipData.newRawUri("3MF part", uri); addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION) }
                context.startActivity(Intent.createChooser(share, "Save or share the 3MF"))
            } }
    }
}
