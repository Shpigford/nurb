package app.nurb.android.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import app.nurb.android.link.Report
import app.nurb.android.model.NurbModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** Asked until the answer is yes, whenever a conversation opens. Without the service there is no Report to press. */
private var known = false
@Composable
fun reportsTaken(): Boolean {
    val taken by produceState(known) { if (!known) { known = withContext(Dispatchers.IO) { Report.taken() }; value = known } }
    return taken
}

/** Reports one reply. It shows exactly what goes out, which is that reply and the reason. */
@Composable
fun ReportReply(ui: Ui, reply: String, dismiss: () -> Unit) {
    val palette = LocalPalette.current
    val scope = rememberCoroutineScope()
    var reason by rememberSaveable { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    var problem by remember { mutableStateOf<String?>(null) }
    AlertDialog(onDismissRequest = { if (!sending) dismiss() }, containerColor = palette.sheet,
        title = { Text("Report this reply", style = MaterialTheme.typography.titleLarge) },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState())) {
                Text(reply, Modifier.fillMaxWidth().heightIn(max = 120.dp).clip(RoundedCornerShape(12.dp)).background(palette.raised).verticalScroll(rememberScrollState()).padding(12.dp),
                    style = MaterialTheme.typography.bodyMedium)
                OutlinedTextField(reason, { reason = it.take(2000) }, Modifier.fillMaxWidth().padding(top = 12.dp).semantics { contentDescription = "What is wrong with it?" },
                    placeholder = { Text("What is wrong with it?", color = palette.muted) }, enabled = !sending, minLines = 2, maxLines = 4, shape = RoundedCornerShape(12.dp),
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences))
                Text("This reply and your words go to the people who make nurb. Nothing else is sent, and it is deleted after 30 days.",
                    Modifier.padding(top = 12.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
                problem?.let { Text(it, Modifier.padding(top = 12.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.fail)) }
            }
        },
        confirmButton = { TextButton({
            sending = true; problem = null
            scope.launch {
                runCatching { withContext(Dispatchers.IO) { Report.send(reply, reason) } }
                    .onSuccess { ui.notice = "Thank you. The report is sent."; dismiss() }
                    .onFailure { problem = NurbModel.errorText(it); sending = false }
            }
        }, enabled = !sending) { Text(if (sending) "Sending" else "Send report", color = palette.accentInk) } },
        dismissButton = { TextButton(dismiss, enabled = !sending) { Text("Cancel", color = palette.ink) } })
}
