package app.nurb.android.ui

import androidx.activity.compose.LocalActivity
import android.app.Activity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import app.nurb.android.model.*
import app.nurb.android.viewer.PartViewer
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.future.await
import kotlinx.coroutines.withContext
import org.json.JSONObject

/** Heights the conversation sheet settles at, as a share of the screen below the status bar. */
private val stops = listOf(.3f, .52f, .86f)

@Composable
fun PartScreen(ui: Ui) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val part = model.selectedPart
    var viewer by remember { mutableStateOf<PartViewer?>(null) }
    var leaving by remember { mutableStateOf(false) }
    var share by rememberSaveable { mutableFloatStateOf(stops[1]) }
    var dragging by remember { mutableStateOf(false) }
    val shown by animateFloatAsState(share, label = "sheet")
    fun leave() {
        if (model.gone) model.showLibrary()
        else if (model.draft.isNotBlank() || model.photos.isNotEmpty() || model.waitingPhotos > 0 || model.files.isNotEmpty() || model.waitingFiles > 0) leaving = true
        else model.showLibrary()
    }
    BackHandler { leave() }
    // Here and not in the message box, which moves when the phone is turned while somebody picks.
    val context = LocalContext.current
    val opening = model.opening
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) jpegFrom(context, uri).whenComplete { bytes, failure -> android.os.Handler(context.mainLooper).post {
            if (failure != null) ui.notice = NurbModel.errorText(failure) else if (model.opening == opening) model.attachPhoto(bytes)
        } }
    }
    val pickFile = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) fileFrom(context, uri).whenComplete { picked, failure -> android.os.Handler(context.mainLooper).post {
            if (failure != null) ui.notice = NurbModel.errorText(failure) else if (model.opening == opening) model.attachFile(picked.first, picked.second)
        } }
    }
    val addPhoto = { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
    val addFile = { pickFile.launch(arrayOf("*/*")) }

    if (model.gone) {
        Column(Modifier.fillMaxSize().background(palette.stage)) {
            TopBar(ui, null, null, onBack = ::leave)
            Column(Modifier.fillMaxSize().padding(32.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                Text("This part is gone", style = MaterialTheme.typography.titleLarge)
                Text("It is no longer in the library on your computer.", Modifier.padding(top = 8.dp), style = MaterialTheme.typography.bodyLarge.copy(color = palette.muted, textAlign = TextAlign.Center))
            }
        }
        return
    }
    // The whole screen shrinks above the keyboard, so the composer and the newest message stay in view while typing.
    BoxWithConstraints(Modifier.fillMaxSize()) {
        // Decided without the keyboard, which would turn an upright tablet into a wide one while somebody types.
        val wide = maxWidth >= 700.dp && maxWidth > maxHeight
    BoxWithConstraints(Modifier.fillMaxSize().imePadding()) {
        val height = maxHeight
        // Wider than high with room for both, as on a tablet or a phone on its side: the conversation stands beside the part.
        if (wide) {
            val talk = min(maxWidth * .42f, 440.dp)
            Row(Modifier.fillMaxSize()) {
                Column(Modifier.width(talk).fillMaxHeight().background(palette.sheet).statusBarsPadding().padding(top = 12.dp)) {
                    StatusLine(model, part, Modifier)
                    Conversation(ui, Modifier.weight(1f))
                    if (model.demo) { HorizontalDivider(color = palette.line); DemoBar(ui) } else Composer(ui, addPhoto, addFile)
                }
                VerticalDivider(color = palette.edge)
                Box(Modifier.weight(1f).fillMaxHeight()) {
                    Stage(model, part, under = 0.dp, onViewer = { viewer = it })
                    TopBar(ui, part, viewer, onBack = ::leave)
                }
            }
            return@BoxWithConstraints
        }
        val total = with(LocalDensity.current) { height.toPx() }
        val sheetShare = if (dragging) share else shown
        // The stage runs 24dp under the sheet, so the sheet's rounded corners sit on the model's own background.
        Box(Modifier.fillMaxSize()) {
            Box(Modifier.fillMaxWidth().height(height * (1f - sheetShare) + 24.dp)) {
                Stage(model, part, under = 24.dp, onViewer = { viewer = it })
                TopBar(ui, part, viewer, onBack = ::leave)
            }
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().fillMaxHeight(sheetShare).clip(RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))
                .background(palette.sheet).border(BorderStroke(1.dp, palette.edge), RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))) {
                // The grabber and the status line both drag, so the sheet moves from wherever a thumb lands on top of it.
                val drag = Modifier.draggable(rememberDraggableState { share = (share - it / total).coerceIn(.18f, .9f) }, Orientation.Vertical,
                    onDragStarted = { dragging = true }, onDragStopped = { dragging = false; share = stops.minBy { stop -> kotlin.math.abs(stop - share) } })
                Box(drag.fillMaxWidth().padding(top = 10.dp, bottom = 6.dp), contentAlignment = Alignment.Center) {
                    Box(Modifier.size(36.dp, 4.dp).clip(CircleShape).background(palette.edge))
                }
                StatusLine(model, part, drag)
                Conversation(ui, Modifier.weight(1f))
                if (model.demo) { HorizontalDivider(color = palette.line); DemoBar(ui) } else Composer(ui, addPhoto, addFile)
            }
        }
    }
    }
    if (leaving) AlertDialog(onDismissRequest = { leaving = false }, containerColor = palette.sheet,
        title = { Text("Leave this message?") }, text = { Text("The text, photos and files you have not sent are cleared.") },
        confirmButton = { TextButton({ leaving = false; model.showLibrary() }) { Text("Leave", color = palette.fail) } },
        dismissButton = { TextButton({ leaving = false }) { Text("Keep writing", color = palette.ink) } })
}

@Composable
private fun Stage(model: NurbModel, part: Part?, under: Dp, onViewer: (PartViewer) -> Unit) {
    val palette = LocalPalette.current
    val blob = part?.glb
    // With no shape yet, the part's picture is the agent's rough sketch.
    val drawn = if (blob != null) null else if (palette == Dark) part?.pictureDark ?: part?.picture else part?.picture
    val sketch by produceState<ImageBitmap?>(null, drawn, model.ready) {
        value = drawn?.let { runCatching { withContext(Dispatchers.Default) { thumbnail(model.loadBlob(it).await())?.asImageBitmap() } }.getOrNull() }
    }
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    var viewer by remember { mutableStateOf<PartViewer?>(null) }
    var note by remember { mutableStateOf<String?>(null) }
    var attempt by remember { mutableIntStateOf(0) }
    // The viewer starts below the top bar so the part's name never sits on the model; its clear color is the stage, so the seam is invisible.
    AndroidView({ context -> PartViewer(context).also { viewer = it; onViewer(it); if (lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) it.onResume() } },
        // Android 9 makes room for the 3D view by erasing everything it may draw on, the part's name included, unless it is clipped.
        Modifier.fillMaxSize().statusBarsPadding().padding(top = 64.dp, bottom = under).clipToBounds())
    DisposableEffect(viewer, lifecycle) {
        val watch = LifecycleEventObserver { _, event -> if (event == Lifecycle.Event.ON_RESUME) viewer?.onResume() else if (event == Lifecycle.Event.ON_PAUSE) viewer?.onPause() }
        lifecycle.addObserver(watch)
        onDispose { lifecycle.removeObserver(watch); viewer?.onPause() }
    }
    var shown by remember(viewer) { mutableStateOf<String?>(null) }
    // Asked again when the computer connects, for a part opened before that.
    LaunchedEffect(viewer, blob, attempt, model.ready, part?.state) {
        val target = viewer ?: return@LaunchedEffect
        if (blob == null) { note = if (model.whole) null else part.waiting; return@LaunchedEffect }
        if (shown == blob) return@LaunchedEffect
        note = "Opening the part…"
        note = try { val bytes = model.loadBlob(blob).await(); withContext(Dispatchers.Default) { target.load(bytes) }; shown = blob; null }
            catch (stopped: CancellationException) { throw stopped }
            catch (failure: Throwable) { NurbModel.errorText(failure) + if (model.ready) " Tap to try again." else "" }
    }
    val project = model.chat
    if (model.whole && project != null) {
        BoxWithConstraints(Modifier.fillMaxSize().statusBarsPadding().padding(start = 16.dp, end = 16.dp, top = 64.dp, bottom = under + 8.dp)) { if (maxHeight >= 80.dp) ProjectPictures(model, project, Modifier.fillMaxSize()) }
        return
    }
    val rough = sketch
    BoxWithConstraints(Modifier.fillMaxSize().statusBarsPadding().padding(start = 16.dp, end = 16.dp, top = 64.dp, bottom = under + 8.dp)) {
        // With the sheet all the way up, only the top bar has room.
        if (maxHeight < 80.dp) return@BoxWithConstraints
        if (drawn != null && rough != null) {
            Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
                Image(rough, "Rough sketch of the part", Modifier.weight(1f).fillMaxWidth(), contentScale = ContentScale.Fit)
                Text("Rough sketch", style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
            }
        } else note?.let {
            Box(Modifier.fillMaxSize().clickable(enabled = it.endsWith("try again.")) { attempt++ }.padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
                Text(it, style = MaterialTheme.typography.bodyLarge.copy(color = palette.muted, textAlign = TextAlign.Center))
            }
        }
    }
}

@Composable
private fun TopBar(ui: Ui, part: Part?, viewer: PartViewer?, onBack: () -> Unit) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val context = LocalContext.current
    var menu by remember { mutableStateOf(false) }
    var saving by remember { mutableStateOf(false) }
    var review by remember(part?.id) { mutableStateOf<JSONObject?>(null) }
    var ending by remember(part?.id) { mutableStateOf(false) }
    if (part != null && (ending || review != null)) {
        PublicLinkDialog(ui, part, review) { review = null; ending = false }
    }
    val printed = model.detail?.unprinted != true
    val slicer = if (printed) model.detail?.stringOrNull("slicer") else null
    Row(Modifier.fillMaxWidth().statusBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        RoundIcon(Glyph.back, "Back to parts", onClick = onBack)
        Text(if (model.gone) "" else (if (model.whole || model.named) model.projectName(model.chat.orEmpty()) ?: "New system" else part?.name) ?: "New part", Modifier.weight(1f).padding(horizontal = 12.dp).semantics { heading() }, style = MaterialTheme.typography.titleLarge, maxLines = 1, overflow = TextOverflow.Ellipsis)
        if (model.whole || model.gone) Spacer(Modifier.size(48.dp)) else Box {
            // A large part's 3MF can take half a minute to arrive, so the menu button shows the wait until the share sheet opens.
            if (saving) Surface(Modifier.size(48.dp).semantics { contentDescription = "Getting the 3MF from ${model.client.computerName()}" }, shape = CircleShape, color = palette.sheet.copy(alpha = .88f)) {
                Box(contentAlignment = Alignment.Center) { CircularProgressIndicator(Modifier.size(20.dp), strokeWidth = 2.dp, color = palette.accent) }
            } else RoundIcon(Glyph.more, "Part options") { menu = true }
            DropdownMenu(menu, { menu = false }, shape = RoundedCornerShape(12.dp), containerColor = palette.sheet, offset = androidx.compose.ui.unit.DpOffset(0.dp, 4.dp)) {
                if (printed) MenuRow("Save 3MF", Glyph.save, enabled = !saving && part?.glb != null && model.supports("part.file")) {
                    menu = false; saving = true; exportPart(context, model) { saving = false }
                }
                if (slicer != null) MenuRow("Open in $slicer", Glyph.open, enabled = model.supports("part.open")) {
                    menu = false
                    model.selectedPartId?.let { id -> model.command("part.open", json("part" to id)) { ui.notice = "Opened in ${it.stringOrNull("app") ?: slicer} on ${model.client.computerName()}" } }
                }
                if (part != null && model.supports("part.review") && model.supports("part.link")) {
                    MenuRow("Copy public link", Glyph.open, enabled = part.state == "built") {
                        menu = false
                        if (part.linkCurrent && part.publicUrl != null) copyPublicLink(context, ui, part.publicUrl)
                        else model.command("part.review", json("part" to part.id)) { checked -> review = checked }
                    }
                    if (part.publicUrl != null && model.supports("part.unlink")) {
                        MenuRow("Turn off link", Glyph.stop, enabled = true) { menu = false; ending = true }
                    }
                }
                MenuRow("Reset view", Glyph.reset, enabled = part?.glb != null) { menu = false; viewer?.resetView() }
            }
        }
    }
}

@Composable
private fun MenuRow(text: String, icon: androidx.compose.ui.graphics.vector.ImageVector, enabled: Boolean, onClick: () -> Unit) {
    val palette = LocalPalette.current
    DropdownMenuItem({ Text(text, style = MaterialTheme.typography.bodyLarge, color = Color.Unspecified) }, onClick, Modifier.heightIn(min = 52.dp).widthIn(min = 220.dp), enabled = enabled,
        leadingIcon = { Icon(icon, null, Modifier.size(22.dp)) },
        colors = MenuDefaults.itemColors(textColor = palette.ink, leadingIconColor = palette.inkSoft, disabledTextColor = palette.muted, disabledLeadingIconColor = palette.muted))
}

@Composable
private fun StatusLine(model: NurbModel, part: Part?, drag: Modifier) {
    observe()
    val palette = LocalPalette.current
    // Only what has to be fixed before printing. An older computer also sends warnings.
    val findings = model.detail?.optJSONArray("findings")?.objects()?.filter { it.optString("severity") == "fail" } ?: emptyList()
    val needs = if (part?.state == "built") model.detail?.needs ?: emptyList() else emptyList()
    val mixed = model.detail?.mixed == true
    val more = findings.isNotEmpty() || needs.isNotEmpty()
    var open by rememberSaveable { mutableStateOf(false) }
    val missing = if (model.busy) 0 else model.missingSizes
    val waits = model.waits
    // Before the conversation is here, the library says who is at work.
    val busy = model.chatNow?.let { model.busy && it.optString("phase") != "restoring" } ?: if (model.whole) model.working[model.chat]?.let { it.part == null } == true else part?.let(model::works) == true
    val headline = when {
        missing > 0 -> if (missing == 1) "$SPEAKER needs a size" else "$SPEAKER needs $missing sizes"
        model.whole && !waits -> if (busy) "$SPEAKER is working on ${model.projectName(model.chat.orEmpty()) ?: "this project"}" else "Project chat"
        busy -> if (part?.glb == null) "$SPEAKER is designing this" else "$SPEAKER is working on this"
        waits && part?.glb == null -> model.talk?.let(model::turn) ?: "Waits for its turn"
        part != null -> if (mixed && part.state == "built" && part.verdict != "fail") "Ready to make" else part.headline
        else -> if (model.talk?.let { model.outbox.of(it).isNotEmpty() } == true) "Not sent yet" else "Not made yet"
    }
    val color = when {
        busy || missing > 0 || part?.state == "building" -> palette.accent
        part == null || part.state in setOf("draft", "unbuilt") -> palette.muted
        part.state == "failed" || part.verdict == "fail" -> palette.fail
        else -> palette.pass
    }
    Column(drag.fillMaxWidth().clickable(enabled = more) { open = !open }.padding(horizontal = 20.dp).padding(bottom = 10.dp)) {
        Row(Modifier.heightIn(min = 32.dp), verticalAlignment = Alignment.CenterVertically) {
            val mark = !model.whole || busy || missing > 0
            if (mark) Dot(color)
            // With large text both don't fit on one line, and the size goes under the words instead of cutting them short.
            FlowRow(Modifier.padding(start = if (mark) 10.dp else 0.dp).weight(1f), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(headline, Modifier.padding(end = 8.dp).align(Alignment.CenterVertically), style = MaterialTheme.typography.labelMedium)
                if (part != null && part.size.isNotEmpty()) Text(part.size, Modifier.align(Alignment.CenterVertically), style = numbers())
            }
            if (more) Icon(Glyph.chevron, (if (open) "Hide" else "Show") + if (findings.isNotEmpty()) " what to fix" else " what you’ll need", Modifier.padding(start = 6.dp).size(20.dp).rotate(if (open) 180f else 0f), tint = palette.muted)
        }
        if (model.whole && !busy && missing == 0) Text("About all parts of this project", style = MaterialTheme.typography.bodySmall.copy(color = palette.inkSoft))
        part?.needs?.takeIf { !model.busy }?.let { Text(it, Modifier.padding(start = 18.dp), style = MaterialTheme.typography.bodySmall.copy(color = palette.inkSoft)) }
        if (open && more) Column(Modifier.heightIn(max = 220.dp).verticalScroll(rememberScrollState()).padding(top = 6.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            findings.forEach {
                Text("${it.stringOrNull("label") ?: "Check"}: ${it.optString("message")}", style = MaterialTheme.typography.bodySmall.copy(color = palette.fail))
            }
            if (mixed && needs.isNotEmpty()) Text("What you’ll need", style = MaterialTheme.typography.labelMedium.copy(color = palette.muted))
            needs.forEach { (way, rows) ->
                Text(way, Modifier.padding(top = 4.dp).semantics { heading() }, style = MaterialTheme.typography.labelLarge)
                rows.forEach { row ->
                    Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}) {
                        Column(Modifier.weight(1f)) {
                            Text(row.optString("name"), style = MaterialTheme.typography.bodyMedium)
                            row.stringOrNull("note")?.let { Text(it, style = MaterialTheme.typography.bodySmall.copy(color = palette.muted)) }
                        }
                        Text("× ${row.optInt("count")}", Modifier.padding(start = 12.dp), style = numbers())
                    }
                }
            }
        }
    }
    if (part != null) model.assembling(part, busy = model.unsettled)?.let { way -> AssembleButton(way, Modifier.padding(horizontal = 20.dp).padding(bottom = 12.dp)) { model.bench.open(way.whole) } }
    HorizontalDivider(color = palette.line)
}

/** Who speaks in a conversation, whichever model runs, as on the computer. The model's own name is for agreeing to send to it, and its sign-in, limits and errors. */
const val SPEAKER = "nurb"

/** Everything the computer said and everything waiting on this phone, newest at the bottom. */
@Composable
private fun Conversation(ui: Ui, modifier: Modifier) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val id = model.chat ?: return
    val now = model.chatNow
    val rows = model.history.optJSONArray("rows")?.objects() ?: emptyList()
    val pending = model.talk?.let(model.outbox::of).orEmpty()
    val reports = reportsTaken()
    var reporting by rememberSaveable { mutableStateOf<String?>(null) }
    reporting?.let { ReportReply(ui, it) { reporting = null } }
    val entries = buildList<Pair<String, @Composable () -> Unit>> {
        rows.forEachIndexed { at, row ->
            val key = row.optString("id")
            val text = row.stringOrNull("text").orEmpty()
            val rowFiles = row.optJSONArray("files")?.objects()?.mapNotNull(::rowAttachment) ?: emptyList()
            if (row.did) add("t$key" to { SelectionContainer { Text(text, style = MaterialTheme.typography.bodySmall.copy(color = palette.muted)) } })
            else if (text.isNotEmpty() || rowFiles.isNotEmpty()) {
                val who = if (row.optBoolean("mine")) null else SPEAKER
                // The answer to a message can be reported, and not every note on the way to it.
                val answer = reports && who != null && text.isNotEmpty() && rows.drop(at + 1).firstOrNull { it.stringOrNull("text") != null }?.optBoolean("mine") != false
                add("t$key" to { Message(who, text, rowFiles, fromLibrary = row.optBoolean("from_library"), report = if (answer) ({ reporting = text }) else null) })
            }
            row.optJSONObject("plan")?.stringOrNull("summary")?.let { add("p$key" to { Plan(it) }) }
            row.optJSONObject("size")?.let { size -> add("s$key" to { Text("${size.optString("name")}: ${size.optDouble("mm")} mm", style = MaterialTheme.typography.bodySmall) }) }
        }
        val known = rows.map { it.optString("id") }.toSet()
        now?.optJSONArray("said")?.objects()?.filter { it.optString("id") !in known }?.forEach { block -> add("said" + block.optString("id") to { Message(SPEAKER, block.optString("text")) }) }
        now?.stringOrNull("text")?.let { add("now" to { Message(SPEAKER, it) }) }
        now?.stringOrNull("trouble")?.let { trouble -> add("trouble" to {
            observe()
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(trouble, style = MaterialTheme.typography.bodyMedium.copy(color = palette.fail))
                if (now.optBoolean("retry")) SmallButton("Try again", enabled = model.supports("chat.retry")) { model.command("chat.retry", json("chat" to id)) }
            }
        }) }
        if (model.busy) add("busy" to { Column { Working(now?.stringOrNull("doing")); AlertsOffer(model, Modifier.padding(top = 14.dp)) } })
        now?.optJSONArray("questions")?.objects()?.forEach { question -> add("q" + question.optInt("id") to { Question(model, id, question) }) }
        model.history.optJSONArray("asks")?.objects()?.filter { it.optBoolean("open") }?.forEach { ask -> add("ask" + ask.optString("id") to { SizeCard(model, ask) }) }
        // Keep delivery status next to the composer even when questions fill the sheet.
        pending.forEach { item -> add("out" + item.id to { Waiting(model, item) }) }
        val steps = model.offeredSteps()
        if (steps.isNotEmpty()) add("next" to { NextSteps(model, steps) })
        if (rows.isEmpty() && pending.isEmpty() && now?.stringOrNull("text") == null) add("empty" to {
            if (model.whole) Text("Nothing has been said about all of this project yet. Ask for a change to all parts below.", style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
            else if (model.selectedPart != null && !model.demo) Text("Nothing has been said about this part yet. Ask for a change below.", style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
            else Column(Modifier.padding(top = 8.dp)) {
                Text(if (model.demo) "No conversation for this part." else "What should it be?", style = MaterialTheme.typography.titleLarge)
                if (!model.demo) Text("Describe the part, what it should fit, and any sizes you know. You can add a photo or file too.", Modifier.padding(top = 6.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
            }
        })
    }
    val list = rememberLazyListState()
    val pendingIds = pending.map { it.id }
    var previousIds by remember { mutableStateOf(pendingIds) }
    LaunchedEffect(pendingIds) {
        // Reconciliation can expose an older message at the end of the outbox.
        val newest = pendingIds.lastOrNull()
        val sent = newest != null && newest !in previousIds
        previousIds = pendingIds
        if (sent) list.scrollToItem(0)
    }
    // What to do next belongs to the answer above it, so somebody who reads the end sees all of it.
    val offered = model.offeredSteps().isNotEmpty()
    LaunchedEffect(offered) { if (offered && list.firstVisibleItemIndex <= 2) list.scrollToItem(0) }
    LazyColumn(modifier.fillMaxWidth(), state = list, reverseLayout = true, contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 16.dp), verticalArrangement = Arrangement.spacedBy(18.dp, Alignment.Bottom)) {
        // Anchor the bottom to a permanent item. Otherwise Compose keeps the previous last message in place as replies arrive.
        item(key = "bottom") { Spacer(Modifier.height(1.dp)) }
        items(entries.asReversed(), key = { it.first }) { it.second() }
    }
}

private data class RowAttachment(val label: String, val icon: androidx.compose.ui.graphics.vector.ImageVector)

private fun rowAttachment(entry: JSONObject): RowAttachment? {
    val name = entry.stringOrNull("name") ?: return null
    val lower = name.lowercase()
    val isImage = entry.stringOrNull("picture") != null ||
        listOf(".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic", ".heif", ".bmp", ".tif", ".tiff", ".avif").any { lower.endsWith(it) }
    return when {
        isImage -> RowAttachment("Photo", Glyph.camera)
        lower == "scan.stl" -> RowAttachment("Scan of the object", Glyph.scan)
        else -> RowAttachment(name, Glyph.document)
    }
}

@Composable
private fun Message(who: String?, words: String, files: List<RowAttachment> = emptyList(), fromLibrary: Boolean = false, report: (() -> Unit)? = null) {
    val palette = LocalPalette.current
    if (who == null) Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        if (fromLibrary) Text("From library chat", style = MaterialTheme.typography.labelMedium.copy(color = palette.muted))
        files.forEach { file ->
            Row(Modifier.clip(RoundedCornerShape(10.dp)).background(palette.raised).padding(horizontal = 10.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(file.icon, null, Modifier.size(14.dp), tint = palette.inkSoft)
                Text(file.label, Modifier.padding(start = 6.dp).widthIn(max = 220.dp), style = MaterialTheme.typography.labelMedium.copy(color = palette.inkSoft), maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
        if (words.isNotEmpty()) SelectionContainer {
            Text(words, Modifier.padding(start = 48.dp).clip(RoundedCornerShape(18.dp)).background(if (palette == Dark) palette.raised else palette.stage).padding(horizontal = 14.dp, vertical = 10.dp),
                style = MaterialTheme.typography.bodyLarge)
        }
    } else Column {
        Text(if (fromLibrary) "$who · From library chat" else who, Modifier.padding(bottom = 4.dp), style = MaterialTheme.typography.labelMedium.copy(color = palette.muted))
        SelectionContainer { ProseText(words) }
        report?.let { Text("Report", Modifier.clip(RoundedCornerShape(8.dp)).clickable(onClickLabel = "Report this reply", onClick = it).minimumInteractiveComponentSize().wrapContentHeight(), style = MaterialTheme.typography.labelMedium.copy(color = palette.muted)) }
    }
}

/** What to do next with the part, under the last answer. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun NextSteps(model: NurbModel, steps: List<JSONObject>) {
    observe()
    val palette = LocalPalette.current
    val context = LocalContext.current
    var saving by remember { mutableStateOf(false) }
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        steps.forEach { step ->
            val say = step.stringOrNull("say")
            Surface({
                if (say != null) model.say(say) else { saving = true; exportPart(context, model) { saving = false; model.dropSteps() } }
            }, enabled = !saving, shape = RoundedCornerShape(8.dp), color = palette.sheet, border = BorderStroke(1.dp, palette.line)) {
                Text(if (saving && say == null) "Getting the file…" else step.optString("label"),
                    Modifier.heightIn(min = 48.dp).wrapContentHeight().padding(horizontal = 14.dp), style = MaterialTheme.typography.labelLarge.copy(color = palette.ink))
            }
        }
    }
}

@Composable
private fun Plan(summary: String) {
    val palette = LocalPalette.current
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(palette.raised).padding(16.dp)) {
        Text("The plan", style = MaterialTheme.typography.labelLarge)
        ProseText(summary, Modifier.padding(top = 6.dp))
    }
}

@Composable
private fun Waiting(model: NurbModel, item: PendingMessage) {
    observe()
    val palette = LocalPalette.current
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.End) {
        Message(null, item.text, item.photos.map { RowAttachment("Photo", Glyph.camera) } + item.fileNames.map { RowAttachment(it, Glyph.document) })
        val state = when {
            model.isSending(item) -> "Sending…"
            item.state == "handing" && !model.ready -> "The connection went while this was sending. It finishes when ${model.client.computerName()} is in reach."
            item.state == "accepted" && model.waits -> (model.talk?.let(model::turn) ?: "Waits for its turn") + "."
            item.state == "accepted" -> "Received by your computer"
            item.state == "returned" -> item.why ?: "Not sent, because the turn before it did not finish."
            model.ready -> "Goes next"
            else -> "Waiting for ${model.client.computerName()}. It sends when nurb is open there."
        }
        Text(state, Modifier.padding(top = 6.dp, end = 4.dp, start = 48.dp), style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.End)
        if (!model.isSending(item) && item.state != "accepted" && (item.state != "handing" || model.ready)) Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            if (item.state == "returned") TextButton({ model.retry(item) }, enabled = model.ready) { Text("Send again", color = palette.accentInk, style = MaterialTheme.typography.labelMedium) }
            TextButton({ model.edit(item) }) { Text("Edit", color = palette.ink, style = MaterialTheme.typography.labelMedium) }
            TextButton({ model.deletePending(item) }) { Text("Delete", color = palette.fail, style = MaterialTheme.typography.labelMedium) }
        }
    }
}

@Composable
private fun Working(doing: String?) {
    val palette = LocalPalette.current
    Row(verticalAlignment = Alignment.CenterVertically) {
        CircularProgressIndicator(Modifier.size(16.dp), strokeWidth = 2.dp, color = palette.accent)
        Text(doing ?: "$SPEAKER is working", Modifier.padding(start = 10.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted), maxLines = 2, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
private fun Question(model: NurbModel, chat: String, question: JSONObject) {
    observe()
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(question.optString("title"), style = MaterialTheme.typography.titleMedium)
        question.optJSONArray("options")?.objects()?.forEach { option ->
            SmallButton(option.optString("name"), Modifier.fillMaxWidth(), enabled = model.supports("chat.answer")) {
                model.command("chat.answer", json("chat" to chat, "question" to question.getInt("id"), "option" to (option.stringOrNull("option_id") ?: option.getString("optionId"))))
            }
        }
    }
}

@Composable
private fun SizeCard(model: NurbModel, ask: JSONObject) {
    observe()
    val palette = LocalPalette.current
    var size by remember(ask.optString("id")) { mutableStateOf("") }
    var unit by remember(ask.optString("id")) { mutableStateOf(if (ask.optString("unit") == "in") "in" else "mm") }
    val enabled = model.supports("chat.size") && !model.busy
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(palette.raised).padding(16.dp)) {
        Text(ask.stringOrNull("measure") ?: ask.optString("name"), style = MaterialTheme.typography.titleMedium)
        ask.stringOrNull("why")?.let { Text(it, Modifier.padding(top = 4.dp), style = MaterialTheme.typography.bodySmall) }
        Row(Modifier.padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(size, { size = it }, Modifier.weight(1f), placeholder = { Text(if (unit == "in") "5/16" else "0") }, singleLine = true, shape = RoundedCornerShape(12.dp),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Text), colors = OutlinedTextFieldDefaults.colors(unfocusedContainerColor = palette.sheet, focusedContainerColor = palette.sheet))
            listOf("mm", "in").forEach { option ->
                Surface({ unit = option }, Modifier.padding(start = 8.dp).size(52.dp).semantics { contentDescription = if (option == "mm") "Millimeters" else "Inches" },
                    shape = RoundedCornerShape(12.dp), color = if (unit == option) palette.ink else palette.sheet, contentColor = if (unit == option) palette.sheet else palette.ink) {
                    Box(contentAlignment = Alignment.Center) { Text(option, style = MaterialTheme.typography.labelMedium, color = Color.Unspecified) }
                }
            }
        }
        MainButton("Use this size", Modifier.padding(top = 12.dp), enabled = enabled && size.isNotBlank()) { model.answerSize(ask, size.trim(), unit) }
        Row(Modifier.padding(top = 4.dp)) {
            TextButton({ model.answerSize(ask, null, unit) }, enabled = enabled) { Text("I don’t know", color = palette.ink, style = MaterialTheme.typography.labelMedium) }
            TextButton({ model.answerSize(ask, null, unit, skip = true) }, enabled = enabled) { Text("Skip", color = palette.muted, style = MaterialTheme.typography.labelMedium) }
        }
        if (!enabled) Text(if (model.busy) "You can answer when $SPEAKER is done." else "Reconnect your computer to answer.", style = MaterialTheme.typography.bodySmall)
    }
}

@Composable
private fun DemoBar(ui: Ui) {
    val palette = LocalPalette.current
    val activity = checkNotNull(LocalActivity.current)
    Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(start = 20.dp, end = 8.dp, top = 6.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        Text("This is a demo. Connect your computer to make your own.", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
        TextButton({ scanPairing(ui, activity) }) { Text("Connect", style = MaterialTheme.typography.labelLarge, color = palette.accentInk) }
    }
}

@Composable
private fun Composer(ui: Ui, pick: () -> Unit, pickFile: () -> Unit) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val context = LocalContext.current
    val keyboard = LocalSoftwareKeyboardController.current
    val focusManager = LocalFocusManager.current
    var text by remember { mutableStateOf(model.draft) }
    var consent by remember { mutableStateOf<JSONObject?>(null) }
    val focus = remember { FocusRequester() }
    LaunchedEffect(model.draft) { if (model.draft != text) text = model.draft }
    LaunchedEffect(Unit) { if (model.selectedPart == null && !model.whole && model.talk?.let(model.outbox::of).isNullOrEmpty() && (model.history.optJSONArray("rows")?.length() ?: 0) == 0) runCatching { focus.requestFocus() } }
    val chat = model.chat
    val agent = model.agent
    val hasContent = text.isNotBlank() || model.photos.isNotEmpty() || model.files.isNotEmpty() || model.waitingPhotos > 0 || model.waitingFiles > 0
    // Out of reach, photos and files wait together with the message.
    val canSend = model.writes && hasContent && (!model.ready || (model.waitingPhotos == 0 && model.waitingFiles == 0))
    fun send() {
        val who = agent ?: return
        if (!model.hasConsent(who)) { consent = who; return }
        model.send(); text = model.draft; keyboard?.hide(); focusManager.clearFocus()
    }
    val attached = model.photos.size + model.waitingPhotos
    val attachedFiles = model.files.size + model.waitingFiles
    Column(Modifier.fillMaxWidth().navigationBarsPadding().padding(start = 12.dp, end = 12.dp, top = 4.dp, bottom = 10.dp)) {
        model.away?.let { Text("$it What you write waits here.", Modifier.padding(horizontal = 8.dp).padding(bottom = 6.dp), style = MaterialTheme.typography.bodySmall) }
        if (attached > 0) Row(Modifier.padding(start = 8.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(when {
                model.waitingPhotos > 0 && !model.ready -> "$attached ${if (attached == 1) "photo" else "photos"} added"
                model.waitingPhotos > 0 -> "Adding photo…"
                else -> "$attached ${if (attached == 1) "photo" else "photos"} added"
            }, Modifier.weight(1f), style = MaterialTheme.typography.bodySmall)
            TextButton({ model.clearPhotos() }) { Text("Remove", color = palette.accentInk, style = MaterialTheme.typography.labelMedium) }
        }
        if (attachedFiles > 0) {
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(start = 4.dp, bottom = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                model.files.forEach { file ->
                    Row(Modifier.heightIn(min = 36.dp).clip(RoundedCornerShape(12.dp)).background(palette.raised).padding(start = 10.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Glyph.document, null, Modifier.size(16.dp), tint = palette.ink)
                        Text(file.name, Modifier.padding(start = 6.dp).widthIn(max = 180.dp), style = MaterialTheme.typography.labelMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        RoundIcon(Glyph.close, "Remove ${file.name}", fill = Color.Transparent, tint = palette.muted, size = 32.dp) { model.removeFile(file.id) }
                    }
                }
                if (model.waitingFiles > 0) Row(Modifier.heightIn(min = 36.dp).clip(RoundedCornerShape(12.dp)).background(palette.raised).padding(start = 12.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                    CircularProgressIndicator(Modifier.size(14.dp), strokeWidth = 2.dp, color = palette.accent)
                    Text(if (model.ready) "Adding file…" else "$attachedFiles ${if (attachedFiles == 1) "file" else "files"} added", Modifier.padding(start = 8.dp), style = MaterialTheme.typography.bodySmall)
                    RoundIcon(Glyph.close, "Cancel file upload", fill = Color.Transparent, tint = palette.muted, size = 32.dp) { model.cancelWaitingFiles() }
                }
            }
        }
        Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).clip(RoundedCornerShape(28.dp)).background(palette.sheet).border(BorderStroke(1.dp, palette.edge), RoundedCornerShape(28.dp))
            .padding(horizontal = 6.dp, vertical = 6.dp), verticalAlignment = Alignment.Bottom) {
            RoundIcon(Glyph.camera, "Add a photo", fill = Color.Transparent, tint = palette.inkSoft, size = 44.dp, enabled = (!model.ready || model.supports("photo.begin")) && attached < 3) {
                pick()
            }
            if (!model.ready || model.supports("file.begin")) {
                RoundIcon(Glyph.paperclip, "Attach a file", fill = Color.Transparent, tint = palette.inkSoft, size = 44.dp, enabled = attachedFiles < 5) {
                    pickFile()
                }
            }
            BasicTextField(text, { if (text.isEmpty() && it.isNotEmpty()) model.dropSteps(); text = it; model.draft = it }, Modifier.weight(1f).padding(horizontal = 6.dp, vertical = 11.dp).focusRequester(focus),
                textStyle = MaterialTheme.typography.bodyLarge.copy(color = palette.ink), cursorBrush = SolidColor(palette.accent), maxLines = 5,
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                decorationBox = { field -> Box { if (text.isEmpty()) Text(when {
                    model.busy -> "Add something for $SPEAKER"
                    model.whole -> "Ask for a change to all parts"
                    model.named || model.selectedPart?.state?.equals("draft") == false -> "Ask for a change"
                    model.talk?.let(model.outbox::of).isNullOrEmpty() && (model.history.optJSONArray("rows")?.length() ?: 0) == 0 -> "What do you want to make?"
                    else -> "Say more about it"
                }, style = MaterialTheme.typography.bodyLarge.copy(color = palette.muted)); field() } })
            if (model.busy && model.supports("chat.stop") && !hasContent) RoundIcon(Glyph.stop, "Stop", fill = palette.ink, tint = palette.sheet, size = 44.dp) { model.command("chat.stop", json("chat" to (chat ?: return@RoundIcon))) }
            else RoundIcon(Glyph.send, "Send", fill = if (canSend) palette.accent else palette.raised, tint = if (canSend) palette.onAccent else palette.muted, size = 44.dp, enabled = canSend) { send() }
        }
    }
    consent?.let { who ->
        val name = who.stringOrNull("label") ?: "your AI"
        AlertDialog(onDismissRequest = { consent = null }, containerColor = palette.sheet,
            title = { Text("Send this to $name?") },
            text = { Text("Your messages, photos, files and part go through your computer to ${who.stringOrNull("maker") ?: "the AI provider"}. nurb uses the AI account signed in on your computer.") },
            confirmButton = { TextButton({ consent = null; model.agree(who); send() }) { Text("Agree and send", color = palette.accentInk) } },
            dismissButton = { TextButton({ consent = null }) { Text("Not now", color = palette.ink) } })
    }
}
