package app.nurb.android.ui

import android.content.Context
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import app.nurb.android.alerts.Alerts
import app.nurb.android.alerts.Thing
import app.nurb.android.alerts.Yes
import kotlinx.coroutines.future.await
import kotlinx.coroutines.launch

/** Asks for one thing, with every sentence it can send. They can come from somebody else's project, so a yes is only for what is on the screen. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ThingQuestion(ui: Ui, thing: Thing, done: () -> Unit) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var sending by remember { mutableStateOf(false) }
    var problem by remember { mutableStateOf<String?>(null) }
    fun send() {
        sending = true; problem = null
        scope.launch {
            // Google gives this phone its address a moment after the first yes to alerts.
            for (i in 1..20) { if (Alerts.id != null) break; kotlinx.coroutines.delay(500) }
            problem = model.agree(thing).await()
            sending = false
            if (problem == null) { ui.notice = "${thing.begins} can write to you now."; done() }
        }
    }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { Alerts.answered(context.applicationContext); if (Alerts.thingsAnswer(context) == Alerts.Answer.YES) send() }
    fun yes() = when (Alerts.thingsAnswer(context)) {
        Alerts.Answer.YES -> send()
        Alerts.Answer.UNASKED -> if (Alerts.asks) ask.launch(android.Manifest.permission.POST_NOTIFICATIONS) else { Alerts.answered(context.applicationContext); send() }
        Alerts.Answer.NO -> context.startActivity(Alerts.settings(context))
    }
    val off = Alerts.thingsAnswer(context) == Alerts.Answer.NO
    ModalBottomSheet(onDismissRequest = { if (!sending) { model.decline(thing); done() } }, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = palette.sheet) {
        Column(Modifier.padding(horizontal = 24.dp).padding(bottom = 16.dp).navigationBarsPadding()) {
            Text("May ${thing.called} send you messages?", Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineMedium)
            Column(Modifier.weight(1f, fill = false).verticalScroll(rememberScrollState())) {
                Text("Also when your computer is off. It can only send these sentences, and nothing else:", Modifier.padding(top = 8.dp, bottom = 12.dp), style = MaterialTheme.typography.bodyLarge.copy(color = palette.inkSoft))
                thing.says.forEach { HorizontalDivider(color = palette.line); Text(it, Modifier.padding(vertical = 12.dp), style = MaterialTheme.typography.bodyLarge) }
                HorizontalDivider(color = palette.line)
                Text("If it goes quiet for 3 hours, nurb tells you. It may have no power.", Modifier.padding(top = 12.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
            }
            (problem ?: if (off) "Messages from nurb are off on this phone. Turn them on first." else null)?.let { Text(it, Modifier.padding(top = 12.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.fail)) }
            MainButton(if (sending) "One moment" else if (off) "Open settings" else "Yes, send them to this phone", Modifier.padding(top = 20.dp), enabled = !sending) { yes() }
            TextButton({ model.decline(thing); done() }, Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(top = 4.dp), enabled = !sending) { Text("Not now", color = palette.ink, style = MaterialTheme.typography.labelLarge) }
        }
    }
}

/** Everything that may write to this phone, or with an id that one thing. It works with no computer in reach. */
@Composable
fun ThingsScreen(ui: Ui) {
    val model = ui.model
    observe()
    val context = LocalContext.current
    val yes = model.things.all()
    val one = yes.find { it.thing.id == ui.things }
    // Forgotten when this screen goes, however it was left.
    DisposableEffect(Unit) { onDispose { ui.thingFromLibrary = false } }
    fun up() { ui.things = if (ui.thingFromLibrary) null else "" }
    fun back() { if (one != null) up() else { ui.things = null; ui.computerSheet = !model.demo && model.paired } }
    BackHandler { back() }
    if (one == null) Page("Messages from your things", "Back", ::back) {
        // Those the person said no to stay in reach, because a no is easily pressed.
        val others = if (model.thingsPossible) model.offered.filter { thing -> yes.none { it.thing.id == thing.id } } else emptyList()
        if (yes.isEmpty() && others.isEmpty()) Quiet("Nothing you made writes to this phone yet. When something can, nurb asks you here first.")
        if (yes.isNotEmpty()) Group(yes.map { { Line(it.thing.name, it.said.firstOrNull()?.let { said -> "${said.words} ${short(context, said.at)}" } ?: "Nothing yet") { ui.things = it.thing.id } } })
        if (yes.isNotEmpty()) Quiet("They send messages by themselves, also when your computer is off. Tap one to see them, or to stop them.")
        if (others.isNotEmpty()) { Head("Doesn’t write to you"); Group(others.map { { Line(it.name, "Tap to see what it could send") { ui.thingAsked = it } } }) }
    } else Page(one.thing.name, if (ui.thingFromLibrary) "Back to parts" else "Back to messages from your things", ::back) {
        Head("Last messages")
        // The way to stop it stays near, however much it wrote.
        var every by rememberSaveable(one.thing.id) { mutableStateOf(false) }
        if (one.said.isEmpty()) Quiet("Nothing yet.") else Group((if (every) one.said else one.said.take(5)).map { { Line(it.words, "${Alerts.day(it.at)}, ${android.text.format.DateFormat.getTimeFormat(context).format(java.util.Date(it.at))}") } })
        if (!every && one.said.size > 5) TextButton({ every = true }, Modifier.padding(start = 4.dp)) { Text("Show all ${one.said.size}", color = LocalPalette.current.accentInk, style = MaterialTheme.typography.labelLarge) }
        Head("Messages it can send")
        Group(one.thing.says.map { { Line(it) } })
        Quiet("And one from nurb, when it goes quiet for 3 hours.")
        // Its sentences changed on the computer and this yes is for the ones before.
        model.offered.find { it.id == one.thing.id && it != one.thing }?.takeIf { model.thingsPossible }?.let { new ->
            Group(listOf { Line("Its sentences have changed", "Tap to see the new ones and say yes to them") { ui.thingAsked = new } })
        }
        val palette = LocalPalette.current
        MainButton("Stop its messages", Modifier.padding(top = 20.dp), fill = palette.tile, label = palette.fail) { model.stopThing(one.thing); up(); ui.notice = "${one.thing.begins} no longer writes to you." }
        Quiet("${one.thing.begins} itself goes on, it only stops writing to you. This works without your computer too.")
    }
}

/** What a thing said last, at the top of the library, also without the computer. */
@Composable
fun ThingRow(one: Yes, open: () -> Unit) {
    val palette = LocalPalette.current
    val last = one.said.firstOrNull()
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(palette.tile).clickable(onClickLabel = "Open its messages", onClick = open)
        .semantics(mergeDescendants = true) {}.padding(horizontal = 16.dp, vertical = 12.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(one.thing.name, Modifier.weight(1f).alignByBaseline(), style = MaterialTheme.typography.titleMedium, color = palette.ink)
            last?.let { Text(short(LocalContext.current, it.at), Modifier.alignByBaseline(), style = MaterialTheme.typography.bodyMedium, color = palette.muted) }
        }
        Text(last?.words ?: "No messages yet", Modifier.padding(top = 2.dp), style = MaterialTheme.typography.bodyMedium, color = palette.inkSoft)
    }
}

private fun short(context: Context, at: Long) = if (Alerts.day(at) == "Today") android.text.format.DateFormat.getTimeFormat(context).format(java.util.Date(at)) else Alerts.day(at)

@Composable
private fun Page(title: String, backTo: String, back: () -> Unit, content: @Composable ColumnScope.() -> Unit) {
    val palette = LocalPalette.current
    Column(Modifier.fillMaxSize().background(palette.stage).verticalScroll(rememberScrollState()).statusBarsPadding().navigationBarsPadding().padding(horizontal = 16.dp).padding(bottom = 32.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Column(Modifier.widthIn(max = 640.dp).fillMaxWidth()) {
            RoundIcon(Glyph.back, backTo, Modifier.padding(top = 12.dp), fill = palette.tile, onClick = back)
            Text(title, Modifier.padding(top = 16.dp, bottom = 16.dp).semantics { heading() }, style = MaterialTheme.typography.headlineMedium)
            content()
        }
    }
}
@Composable
private fun Head(text: String) = Text(text, Modifier.padding(start = 16.dp, top = 16.dp, bottom = 8.dp).semantics { heading() }, style = MaterialTheme.typography.labelLarge)
@Composable
private fun Quiet(text: String) = Text(text, Modifier.padding(horizontal = 16.dp, vertical = 12.dp), style = MaterialTheme.typography.bodyMedium.copy(color = LocalPalette.current.muted))
@Composable
private fun Group(rows: List<@Composable () -> Unit>) {
    val palette = LocalPalette.current
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(palette.tile)) {
        rows.forEachIndexed { at, row -> if (at > 0) HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = palette.line); row() }
    }
}
@Composable
private fun Line(title: String, below: String? = null, open: (() -> Unit)? = null) {
    val palette = LocalPalette.current
    Row((if (open != null) Modifier.clickable(onClick = open) else Modifier).fillMaxWidth().heightIn(min = 48.dp).padding(horizontal = 16.dp, vertical = 12.dp).semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.bodyLarge)
            below?.let { Text(it, style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted)) }
        }
        if (open != null) Icon(Glyph.chevron, null, Modifier.padding(start = 12.dp).size(18.dp).rotate(-90f), tint = palette.muted)
    }
}
