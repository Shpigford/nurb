package app.nurb.android.ui

import androidx.activity.compose.LocalActivity
import android.app.Activity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.nurb.android.alerts.Alerts
import app.nurb.android.alerts.Thing
import app.nurb.android.link.PairingCode
import app.nurb.android.model.NurbModel
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning
import kotlinx.coroutines.future.await
import kotlinx.coroutines.launch

/** What the screens observe. The model is plain Kotlin, so every change bumps one counter the screens read. */
class Ui(val model: NurbModel) {
    data class Pairing(val link: String, val connectNow: Boolean)
    var tick by mutableIntStateOf(0)
    var notice by mutableStateOf<String?>(null)
    var pairing by mutableStateOf<Pairing?>(null)
    var computerSheet by mutableStateOf(false)
    var project by mutableStateOf<String?>(null)
    /** Messages from things: null is closed, empty is the list of them, and otherwise the id of one. */
    var things by mutableStateOf<String?>(null)
    /** One the person tapped to be asked about again. */
    var thingAsked by mutableStateOf<Thing?>(null)
    /** A thing opened from its row in the library, so the way back leads there and not to the list of things. */
    var thingFromLibrary by mutableStateOf(false)
    private val onChange: () -> Unit = { tick++ }
    private val onNotice: (String) -> Unit = { notice = it }
    private val onAlert: (String?) -> Unit = { things = it; computerSheet = false; project = null }
    init { model.changed = onChange; model.notice = onNotice; model.alertOpened = onAlert }
    /** Clears only this screen's callbacks: after a recreation the old activity is destroyed after the new one has attached. */
    fun detach() { if (model.changed === onChange) model.changed = null; if (model.notice === onNotice) model.notice = null; if (model.alertOpened === onAlert) model.alertOpened = null }
}

/**
 * NurbModel is plain Kotlin, so Compose cannot see it change. A composable that reads the model calls [observe], which reads
 * the change counter as snapshot state, so that composable redraws on every change even inside a lazy list item.
 */
val LocalUi = staticCompositionLocalOf<Ui> { error("No Ui") }
@Composable @ReadOnlyComposable fun observe(): Int = LocalUi.current.tick

@Composable
fun App(ui: Ui) {
    val model = ui.model
    ui.tick
    val palette = LocalPalette.current
    val snackbar = remember { SnackbarHostState() }
    LaunchedEffect(ui.notice) { ui.notice?.let { snackbar.showSnackbar(it); ui.notice = null } }

    CompositionLocalProvider(LocalUi provides ui) {
    // In landscape the navigation buttons sit at a side edge; keep every screen clear of them.
    Surface(Modifier.fillMaxSize(), color = palette.stage, contentColor = palette.ink) { Box(Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal))) {
        when {
            ui.things != null -> ThingsScreen(ui)
            model.bench.shown != null -> StepScreen(ui, model.bench.shown!!)
            model.chat != null -> key(model.opening, model.surfaceRevision, model.demo) { PartScreen(ui) }
            model.demo || model.paired -> LibraryScreen(ui)
            else -> WelcomeScreen(ui)
        }
        SnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).navigationBarsPadding().imePadding().padding(bottom = 88.dp)) {
            Snackbar(it, shape = RoundedCornerShape(12.dp), containerColor = palette.ink, contentColor = palette.sheet)
        }
    } }
    ui.pairing?.let { PairingSheet(ui, it) }
    if (ui.computerSheet) ComputerSheet(ui)
    // Asked where nothing else is going on, and never over a conversation.
    val asked = ui.thingAsked ?: model.thingToAsk?.takeIf { model.chat == null && model.bench.shown == null && ui.things == null && ui.pairing == null && !ui.computerSheet }
    asked?.let { key(it) { ThingQuestion(ui, it) { ui.thingAsked = null } } }
    }
    BackHandler(enabled = model.chat == null && model.bench.shown == null && (model.demo || ui.project != null)) {
        if (ui.project != null) ui.project = null else model.leaveDemo()
    }
}

/** Google's scanner runs in Play services, so the app needs no camera permission. On cancel, or without a camera, the six letters can be typed. */
fun scanPairing(ui: Ui, activity: Activity) {
    val model = ui.model
    if (!model.pairable) { ui.computerSheet = true; return }
    val options = GmsBarcodeScannerOptions.Builder().setBarcodeFormats(Barcode.FORMAT_QR_CODE).build()
    GmsBarcodeScanning.getClient(activity, options).startScan()
        .addOnSuccessListener { ui.pairing = Ui.Pairing(it.rawValue.orEmpty(), connectNow = true) }
        .addOnCanceledListener { ui.pairing = Ui.Pairing("", connectNow = false) }
        .addOnFailureListener { ui.pairing = Ui.Pairing("", connectNow = false) }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun PairingSheet(ui: Ui, start: Ui.Pairing) {
    val model = ui.model
    val palette = LocalPalette.current
    val activity = checkNotNull(LocalActivity.current)
    val scope = rememberCoroutineScope()
    var link by remember(start) { mutableStateOf(if (start.connectNow) "" else start.link) }
    var error by remember { mutableStateOf<String?>(null) }
    var connecting by remember { mutableStateOf(false) }
    val sheet = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    fun connect(value: String = link.trim()) {
        if (value.isEmpty()) return
        if (!model.pairable) { error = "Disconnect the computer you have first."; return }
        connecting = true; error = null
        scope.launch {
            runCatching { model.pair(value).await() }
                .onSuccess { ui.pairing = null }
                .onFailure { error = NurbModel.errorText(it) }
            connecting = false
        }
    }
    LaunchedEffect(start) { if (start.connectNow && start.link.isNotEmpty()) connect(start.link) }
    ModalBottomSheet(onDismissRequest = { ui.pairing = null }, sheetState = sheet, containerColor = palette.sheet) {
        Column(Modifier.padding(horizontal = 24.dp).padding(bottom = 24.dp).navigationBarsPadding().imePadding()) {
            // A link that opened the app asks first, because a link can come from anyone.
            val opened = start.link.isNotEmpty() && !start.connectNow
            Text(if (opened) "Connect to this computer?" else "Scan the code on your computer", style = MaterialTheme.typography.headlineMedium)
            Text(if (opened) "Only do this if you just scanned the code on your own computer." else "In nurb, open Settings, then Devices, and choose Connect a phone or computer.",
                Modifier.padding(top = 8.dp), style = MaterialTheme.typography.bodyLarge.copy(color = palette.inkSoft))
            if (connecting) Row(Modifier.padding(top = 24.dp), verticalAlignment = Alignment.CenterVertically) {
                CircularProgressIndicator(Modifier.size(20.dp), strokeWidth = 2.dp, color = palette.accent)
                Text("Connecting", Modifier.padding(start = 12.dp), style = MaterialTheme.typography.labelLarge)
            } else if (opened) {
                error?.let { Text(it, Modifier.padding(top = 16.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.fail)) }
                MainButton("Connect", Modifier.padding(top = 24.dp)) { connect() }
                MainButton("Not now", Modifier.padding(top = 10.dp), fill = palette.raised, label = palette.ink) { ui.pairing = null }
            } else {
                MainButton("Scan the code", Modifier.padding(top = 24.dp), icon = Glyph.scan) { ui.pairing = null; scanPairing(ui, activity) }
                Text("Can’t scan? Type the code under the squares.", Modifier.padding(top = 24.dp, bottom = 8.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
                OutlinedTextField(link, { link = if (it.length > 8) it else it.uppercase(); error = null }, Modifier.fillMaxWidth().semantics { contentDescription = "Code" }, placeholder = { Text("7RK M4Q", color = palette.muted) },
                    isError = error != null, supportingText = error?.let { { Text(it, style = MaterialTheme.typography.bodyMedium.copy(color = palette.fail)) } }, singleLine = true,
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Characters, autoCorrectEnabled = false, keyboardType = KeyboardType.Ascii, imeAction = ImeAction.Go),
                    keyboardActions = KeyboardActions(onGo = { connect() }), shape = RoundedCornerShape(12.dp))
                MainButton("Connect", Modifier.padding(top = 8.dp), fill = palette.raised, label = palette.ink, enabled = PairingCode.tidy(link) != null || link.startsWith("https://")) { connect() }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ComputerSheet(ui: Ui) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val activity = checkNotNull(LocalActivity.current)
    var asking by remember { mutableStateOf(false) }
    ModalBottomSheet(onDismissRequest = { ui.computerSheet = false }, containerColor = palette.sheet) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 24.dp).padding(bottom = 24.dp).navigationBarsPadding()) {
            Text(model.client.computerName(), style = MaterialTheme.typography.headlineMedium)
            Row(Modifier.padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Dot(reachColor(model, palette)); Text(if (model.ready) "Connected" else model.status, Modifier.padding(start = 8.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
            }
            Text("Your parts and messages travel between here and this computer, encrypted on the way. It has to be awake, with nurb running" + (if (model.alertable) ", also for alerts." else "."),
                Modifier.padding(top = 16.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
            AlertsOffer(model, Modifier.padding(top = 20.dp), always = true)
            // Also with the computer gone, because stopping one has to work then.
            if (model.things.all().isNotEmpty() || (model.thingsPossible && model.offered.isNotEmpty()))
                MainButton("Messages from your things", Modifier.padding(top = 20.dp), fill = palette.raised, label = palette.ink) { ui.computerSheet = false; ui.things = "" }
            if (model.refused) MainButton("Scan a new code", Modifier.padding(top = 24.dp), icon = Glyph.scan) { ui.computerSheet = false; scanPairing(ui, activity) }
            else if (!model.ready) MainButton("Reconnect", Modifier.padding(top = 24.dp)) { model.retryConnection() }
            MainButton("Disconnect", Modifier.padding(top = if (model.ready) 24.dp else 10.dp), fill = palette.raised, label = palette.fail) { asking = true }
        }
    }
    if (asking) AlertDialog(onDismissRequest = { asking = false },
        title = { Text("Disconnect from ${model.client.computerName()}?") },
        text = { Text("The parts saved on this phone are removed. They stay on your computer.") },
        confirmButton = { TextButton({ asking = false; ui.computerSheet = false; model.forget() }) { Text("Disconnect", color = palette.fail) } },
        dismissButton = { TextButton({ asking = false }) { Text("Cancel", color = palette.ink) } },
        containerColor = palette.sheet)
}

/**
 * Asks for alerts where it is clear what they are for: at the computer, and while a part is being made. Android asks once,
 * and after a no only its settings can turn them on, so that is what [always] offers then.
 */
@Composable
fun AlertsOffer(model: NurbModel, modifier: Modifier = Modifier, always: Boolean = false) {
    observe()
    val palette = LocalPalette.current
    val context = LocalContext.current
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { Alerts.answered(context.applicationContext) }
    if (!model.alertable) return
    when (model.alertAnswer) {
        Alerts.Answer.UNASKED -> MainButton("Turn on alerts for parts and prints", modifier, fill = palette.raised, label = palette.ink, icon = Glyph.bell) {
            if (Alerts.asks) ask.launch(android.Manifest.permission.POST_NOTIFICATIONS) else Alerts.answered(context.applicationContext)
        }
        Alerts.Answer.NO -> if (always) Row(modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text("Alerts for parts and prints are off.", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
            TextButton({ context.startActivity(Alerts.settings(context)) }) { Text("Open settings", color = palette.accentInk, style = MaterialTheme.typography.labelLarge) }
        }
        Alerts.Answer.YES -> if (always) Text("Alerts for parts and prints are on.", modifier, style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
    }
}

fun reachColor(model: NurbModel, palette: Palette): Color = when {
    model.ready -> palette.pass
    model.status.startsWith("Connecting") -> palette.warn
    else -> palette.muted
}

@Composable
fun Dot(color: Color, size: Dp = 8.dp) = Box(Modifier.size(size).clip(CircleShape).background(color))

/** The one full-width button. Rounded, never a pill, so it reads as a control rather than a tag. */
@Composable
fun MainButton(text: String, modifier: Modifier = Modifier, fill: Color = LocalPalette.current.accent, label: Color = LocalPalette.current.onAccent,
               enabled: Boolean = true, icon: ImageVector? = null, onClick: () -> Unit) {
    Button(onClick, modifier.fillMaxWidth().heightIn(min = 54.dp), enabled = enabled, shape = RoundedCornerShape(14.dp),
        colors = ButtonDefaults.buttonColors(containerColor = fill, contentColor = label, disabledContainerColor = fill.copy(alpha = .45f), disabledContentColor = label.copy(alpha = .6f)),
        elevation = null) {
        icon?.let { Icon(it, null, Modifier.padding(end = 10.dp).size(20.dp)) }
        Text(text, style = MaterialTheme.typography.labelLarge, color = Color.Unspecified, textAlign = TextAlign.Center)
    }
}

/** A smaller button for choices inside the conversation. */
@Composable
fun SmallButton(text: String, modifier: Modifier = Modifier, enabled: Boolean = true, onClick: () -> Unit) {
    val palette = LocalPalette.current
    OutlinedButton(onClick, modifier.heightIn(min = 44.dp), enabled = enabled, shape = RoundedCornerShape(12.dp), border = BorderStroke(1.dp, palette.edge),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = palette.ink), contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp)) {
        Text(text, style = MaterialTheme.typography.labelMedium, color = Color.Unspecified)
    }
}

/** A round 48dp control that floats over the model, like the back and menu buttons. */
@Composable
fun RoundIcon(icon: ImageVector, description: String, modifier: Modifier = Modifier, fill: Color = LocalPalette.current.sheet.copy(alpha = .88f),
              tint: Color = LocalPalette.current.ink, enabled: Boolean = true, size: Dp = 48.dp, onClick: () -> Unit) {
    Surface(onClick, modifier.size(size), enabled = enabled, shape = CircleShape, color = fill, contentColor = tint) {
        Box(contentAlignment = Alignment.Center) { Icon(icon, description, Modifier.size(22.dp)) }
    }
}
