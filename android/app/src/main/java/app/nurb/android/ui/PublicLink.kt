package app.nurb.android.ui

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import app.nurb.android.model.Part
import app.nurb.android.model.json
import org.json.JSONObject

fun copyPublicLink(context: Context, ui: Ui, url: String) {
    context.getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Part link", url))
    ui.notice = "Public link copied."
}

@Composable
fun PublicLinkDialog(ui: Ui, part: Part, review: JSONObject?, dismiss: () -> Unit) {
    val context = LocalContext.current
    val palette = LocalPalette.current
    val linked = part.publicUrl != null
    val ending = review == null
    AlertDialog(
        containerColor = palette.sheet,
        onDismissRequest = dismiss,
        title = { Text(when {
            ending -> "Turn off the public link?"
            linked -> "Update the public link?"
            else -> "Make a public link?"
        }) },
        text = {
            Text(review?.getString("summary") ?: "The link will stop working for everyone who has it.",
                Modifier.verticalScroll(rememberScrollState()))
        },
        confirmButton = {
            TextButton(onClick = {
                dismiss()
                if (review == null) {
                    ui.model.command("part.unlink", json("part" to part.id)) {
                        ui.notice = "The link is off."
                        ui.model.refreshLibrary()
                    }
                } else {
                    val args = json("part" to part.id, "digest" to review.getString("digest"))
                    ui.model.command("part.link", args) {
                        copyPublicLink(context, ui, it.getString("url"))
                        ui.model.refreshLibrary()
                    }
                }
            }) { Text(if (ending) "Turn off" else if (linked) "Update and copy" else "Make link and copy") }
        },
        dismissButton = { TextButton(onClick = dismiss) { Text("Cancel") } }
    )
}
