package app.nurb.android.ui

import androidx.activity.compose.LocalActivity
import android.app.Activity
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import app.nurb.android.model.Face
import app.nurb.android.model.NurbModel
import app.nurb.android.model.Part
import app.nurb.android.model.PendingMessage
import app.nurb.android.model.Printer
import app.nurb.android.model.Talk
import app.nurb.android.model.lists
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.future.await
import kotlinx.coroutines.withContext

/** A tile is a part on its own or a whole project; a project opens to its own grid. */
private sealed class Tile(val key: String) {
    class One(val part: Part) : Tile(part.id)
    class Many(val parts: List<Part>) : Tile("project:" + parts.first().projectId)
}

@Composable
fun LibraryScreen(ui: Ui) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val activity = checkNotNull(LocalActivity.current)
    val visible = model.parts.filter { model.faces.lists(it) }
    val project = ui.project?.let { id -> visible.filter { it.projectId == id } }?.takeIf { it.isNotEmpty() }
    if (ui.project != null && project == null) ui.project = null
    val tiles = if (project != null) project.map<Part, Tile> { Tile.One(it) } else buildList<Tile> {
        val seen = mutableSetOf<String>()
        visible.forEach { part ->
            if (!part.folder) add(Tile.One(part))
            else if (seen.add(part.projectId)) visible.filter { it.projectId == part.projectId }.let { add(if (it.size == 1 && model.faces[part.projectId]?.let { face -> face.members ?: face.new } == null) Tile.One(it.first()) else Tile.Many(it)) }
        }
    }
    val asked = if (model.demo) emptyList() else model.outbox.asked(ui.project, model.parts)
    // A new part has a card of its own, here or in its project.
    val waiting = if (model.demo || project != null) emptyList() else model.outbox.messages.filter { it.state != "accepted" && !it.begins && asked.none { card -> card.chat == it.chat } }.groupBy { it.chat to it.talk }.values.map { it.first() }
    val new = project?.let { model.faces[ui.project]?.new }

    Box(Modifier.fillMaxSize()) {
    Column(Modifier.fillMaxSize()) {
        LazyVerticalGrid(GridCells.Adaptive(160.dp), Modifier.weight(1f),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 24.dp, top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()),
            horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            item(span = { GridItemSpan(maxLineSpan) }) {
                Row(Modifier.padding(top = 12.dp, bottom = 8.dp).heightIn(min = 56.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (project != null) RoundIcon(Glyph.back, "Back to parts", Modifier.padding(end = 8.dp), fill = palette.tile) { ui.project = null }
                    Text(project?.first()?.projectName ?: if (model.demo) "Examples" else "Parts", Modifier.weight(1f), style = MaterialTheme.typography.headlineMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    if (project == null && !model.demo) ComputerChip(ui) { ui.computerSheet = true }
                }
            }
            if (project == null && !model.demo) {
                items(model.things.all(), key = { "thing:" + it.thing.id }, span = { GridItemSpan(maxLineSpan) }) { one -> ThingRow(one) { ui.thingFromLibrary = true; ui.things = one.thing.id } }
            }
            if (project == null && !model.demo && model.ready) {
                items(model.printers, key = { "printer:" + it.id }, span = { GridItemSpan(maxLineSpan) }) { PrinterRow(it) }
            }
            if (model.demo && project == null) item(span = { GridItemSpan(maxLineSpan) }) { DemoNote { scanPairing(ui, activity) } }
            if (!model.demo && project == null) model.away?.let { words -> item(span = { GridItemSpan(maxLineSpan) }) {
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(palette.tile).padding(16.dp)) {
                    Text(words, style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
                    if (model.refused) MainButton("Scan a new code", Modifier.padding(top = 16.dp), icon = Glyph.scan) { scanPairing(ui, activity) }
                }
            } }
            if (project == null && !model.demo) items(model.bench.jobs.filter { it.place?.begun == true }, key = { "build:" + it.part }, span = { GridItemSpan(maxLineSpan) }) { job ->
                model.parts.find { it.id == job.part }?.let { GoOnCard(model, it, job, pictures(it)) }
            }
            // An older computer mixes it into the conversation of every part.
            if (new != null) item(key = "talk", span = { GridItemSpan(maxLineSpan) }) { ProjectTalkRow(model, ui.project.orEmpty()) }
            if (waiting.isNotEmpty()) item(span = { GridItemSpan(maxLineSpan) }) {
                Column(Modifier.clip(RoundedCornerShape(16.dp)).background(palette.tile).padding(vertical = 6.dp)) {
                    Text("Waiting to send", Modifier.padding(horizontal = 16.dp, vertical = 8.dp), style = MaterialTheme.typography.labelMedium.copy(color = palette.muted))
                    waiting.forEach { message ->
                        Surface({ model.resumeMessage(message) }, color = palette.tile) {
                            Text(message.title, Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), maxLines = 2, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
            if (tiles.isEmpty() && asked.isEmpty() && !model.refused) item(span = { GridItemSpan(maxLineSpan) }) {
                Column(Modifier.padding(top = 48.dp, start = 4.dp, end = 4.dp)) {
                    Text(if (model.libraryRead) "What would you like to make?" else "Getting your parts…", style = MaterialTheme.typography.titleLarge)
                    if (model.libraryRead) Text("Try a hook, a label, or an adapter for something that does not quite fit.", Modifier.padding(top = 8.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
                }
            }
            // What somebody is in the middle of has its card on top, with the way back.
            val going = if (project == null) model.bench.jobs.filter { it.place?.begun == true }.map { it.part } else emptyList()
            items(asked, key = { "asked:" + (it.part ?: it.chat) }) { AskedTile(model, it) { model.resumeMessage(it) } }
            items(tiles, key = { it.key }) { tile ->
                Column {
                    when (tile) {
                        is Tile.One -> PartTile(tile.part.name, tile.part.size.replace(" × ", "×").ifEmpty { tile.part.headline }, mono = tile.part.size.isNotEmpty(), working = model.works(tile.part), stacked = false,
                            pictures = { Pictures(model, listOf(pictures(tile.part)), it) }) { model.openPart(tile.part) }
                        is Tile.Many -> PartTile(tile.parts.first().projectName, (model.faces[tile.parts.first().projectId]?.members?.size ?: tile.parts.size).let { "$it ${if (it == 1) "part" else "parts"}" }, mono = false,
                            working = tile.parts.first().projectId in model.working, stacked = true, pictures = { ProjectPictures(model, tile.parts.first().projectId, it) }) { ui.project = tile.parts.first().projectId }
                    }
                    // On a project it's clear which one is meant only when one has steps.
                    val whole = when (tile) { is Tile.One -> tile.part; is Tile.Many -> tile.parts.filter { it.assembles }.singleOrNull() }
                    if (whole?.assembles == true && whole.id !in going) CardSteps(model, whole)
                }
            }
        }
        if (!model.demo && !model.refused) {
            val name = project?.first()?.projectName
            val computer = model.client.computerName()
            when {
                name == null -> NewPartBar(if (model.writes) "What do you want to make?" else "Connect your computer to make a part", model.writes) { model.newConversation() }
                // A longer name would take a second line.
                new == Face.New.YES -> NewPartBar(if (name.length > 16) "Make a part for this project" else "Make a part for $name", model.writes) { model.newConversation(ui.project) }
                new == Face.New.TRUST -> BarNote("Somebody else made $name. Open it in nurb on $computer and press Trust and build. Then you can make parts for it here.")
                model.fresh -> BarNote("To make a part for $name from here, update nurb on $computer.")
            }
        }
    }
    // Tiles scroll under the clock; a strip of the page color keeps the status bar readable.
    Box(Modifier.fillMaxWidth().windowInsetsTopHeight(WindowInsets.statusBars).background(palette.stage))
    }
}

/** Which computer this phone talks to, and whether it can reach it right now. */
@Composable
private fun ComputerChip(ui: Ui, onClick: () -> Unit) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val name = if (model.demo) "Connect" else model.client.computerName()
    // Built out here so the lambda captures the text itself: a lambda capturing only the model is reused and never re-reads it.
    val label = "$name, ${if (model.ready) "Connected" else model.status}"
    Surface(onClick, Modifier.heightIn(min = 40.dp).semantics { contentDescription = label }, shape = RoundedCornerShape(12.dp), color = palette.tile) {
        Row(Modifier.padding(horizontal = 12.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            if (!model.demo) Dot(reachColor(model, palette))
            Text(name, Modifier.padding(start = if (model.demo) 0.dp else 8.dp).widthIn(max = 150.dp), style = MaterialTheme.typography.labelMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    }
}

@Composable
private fun DemoNote(connect: () -> Unit) {
    val palette = LocalPalette.current
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(palette.tile).padding(start = 16.dp, end = 8.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Text("This is a demo. Connect your computer to make your own.", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
        TextButton(connect) { Text("Connect", style = MaterialTheme.typography.labelLarge, color = palette.accentInk) }
    }
}

@Composable
private fun PartTile(name: String, detail: String, mono: Boolean, working: Boolean, stacked: Boolean, pictures: @Composable (Modifier) -> Unit, onClick: () -> Unit) {
    val palette = LocalPalette.current
    val shape = RoundedCornerShape(16.dp)
    Box(Modifier.padding(top = if (stacked) 6.dp else 0.dp)) {
        // A project shows a second card peeking out behind, so it reads as several parts before the count is read.
        if (stacked) Box(Modifier.matchParentSize().padding(horizontal = 10.dp).offset(y = (-6).dp).clip(shape).background(palette.tile.copy(alpha = .6f)).border(BorderStroke(1.dp, palette.line), shape))
        Surface(onClick, Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, shape = shape, color = palette.tile, border = if (palette == Dark) BorderStroke(1.dp, palette.line) else null) {
            Column {
                pictures(Modifier.fillMaxWidth().aspectRatio(1.05f).padding(12.dp))
                Text(name, Modifier.padding(horizontal = 14.dp), style = MaterialTheme.typography.labelLarge, maxLines = 2, overflow = TextOverflow.Ellipsis)
                val below = Modifier.padding(start = 14.dp, end = 14.dp, top = 2.dp, bottom = 14.dp)
                if (working) AtWork(below) else Text(detail, below, style = if (mono) numbers() else MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}

/** Says who is at work, in place of what the card says otherwise. */
@Composable
private fun AtWork(modifier: Modifier = Modifier) = Row(modifier, verticalAlignment = Alignment.CenterVertically) {
    Dot(LocalPalette.current.accent, 7.dp)
    Text("$SPEAKER is working", Modifier.padding(start = 6.dp), style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
}

/** A part that is only words so far. */
@Composable
private fun AskedTile(model: NurbModel, message: PendingMessage, onClick: () -> Unit) {
    observe()
    val muted = LocalPalette.current.muted
    val state = when (message.state) {
        "returned" -> "Not sent"
        "accepted" -> model.turn(Talk(message.chat, message.part)) ?: "Starting"
        else -> if (model.ready) "Sending" else "Waiting to send"
    }
    PartTile(message.title, state, mono = false, working = model.working[message.chat]?.let { if (message.begins) it.part == message.part else true } == true, stacked = false,
        pictures = { Box(it, contentAlignment = Alignment.Center) { Icon(Glyph.cube, null, Modifier.size(32.dp), tint = muted) } }, onClick = onClick)
}

/** The way to the conversation about all of a project. */
@Composable
private fun ProjectTalkRow(model: NurbModel, project: String) {
    observe()
    val palette = LocalPalette.current
    Surface({ model.openWhole(project) }, Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, shape = RoundedCornerShape(16.dp), color = palette.tile) {
        Row(Modifier.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Project chat", style = MaterialTheme.typography.titleMedium)
                if (model.working[project]?.let { it.part == null } == true) AtWork(Modifier.padding(top = 2.dp))
                else Text("Ask for a change to all parts", Modifier.padding(top = 2.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
            }
            Icon(Glyph.chevron, null, Modifier.padding(start = 12.dp).size(20.dp).rotate(-90f), tint = palette.muted)
        }
    }
}

/** The computer renders each part twice, once on a dark floor; the light one glares on a dark tile. The first that can be read is shown. */
@Composable @ReadOnlyComposable
private fun pictures(light: String?, dark: String?) = listOfNotNull(if (LocalPalette.current == Dark) dark else null, light)
@Composable @ReadOnlyComposable
private fun pictures(part: Part) = pictures(part.picture, part.pictureDark)

/** A system in place, or else what the project makes. Things of which none is the main one share the room. */
@Composable
fun ProjectPictures(model: NurbModel, project: String, modifier: Modifier) {
    observe()
    val face = model.faces[project]
    val main = face?.main?.mapNotNull { id -> model.parts.find { it.id == id } }.orEmpty().map { pictures(it) }
    val any = model.parts.filter { it.projectId == project && model.faces.lists(it) }.map { pictures(it) }.firstOrNull { it.isNotEmpty() }
    Pictures(model, if (face?.picture != null) listOf(pictures(face.picture, face.pictureDark)) else main.ifEmpty { listOf(any.orEmpty()) }, modifier)
}

@Composable
private fun Pictures(model: NurbModel, pictures: List<List<String>>, modifier: Modifier) = Column(modifier, verticalArrangement = Arrangement.spacedBy(4.dp)) {
    pictures.chunked(2).forEach { row ->
        Row(Modifier.fillMaxWidth().weight(1f), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            row.forEach { TilePicture(model, it, Modifier.weight(1f).fillMaxHeight()) }
            // The third keeps its size.
            if (row.size == 1 && pictures.size == 3) Spacer(Modifier.weight(1f))
        }
    }
}

/** One thing on a card. The first name that can be read is shown. */
@Composable
private fun TilePicture(model: NurbModel, pictures: List<String>, modifier: Modifier) {
    observe()
    // Tried again when the computer connects, since a picture this phone has not saved needs it; the light picture stands in for a missing dark one.
    // A part that was built again has a new picture, and the old one stays until that is here.
    var shown by remember { mutableStateOf<String?>(null) }
    val image by produceState<ImageBitmap?>(null, pictures, model.ready) {
        for (name in pictures) {
            if (name == shown) break
            val found = runCatching { withContext(Dispatchers.Default) { thumbnail(model.loadBlob(name).await())?.asImageBitmap() } }.getOrNull() ?: continue
            value = found; shown = name; break
        }
    }
    Box(modifier, contentAlignment = Alignment.Center) { image?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Fit) } }
}

/** What has to happen on the computer first, in the place of the bar. */
@Composable
private fun BarNote(words: String) {
    val palette = LocalPalette.current
    Box(Modifier.fillMaxWidth().background(palette.stage).navigationBarsPadding().padding(horizontal = 16.dp, vertical = 10.dp)) {
        Text(words, Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(palette.tile).border(BorderStroke(1.dp, palette.edge), RoundedCornerShape(16.dp)).padding(16.dp),
            style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft))
    }
}

/** Starting a part is one tap from the library or its project, in the same place the composer sits inside a part. */
@Composable
private fun NewPartBar(words: String, enabled: Boolean, onClick: () -> Unit) {
    val palette = LocalPalette.current
    Box(Modifier.fillMaxWidth().background(palette.stage).navigationBarsPadding().padding(horizontal = 16.dp, vertical = 10.dp)) {
        Surface(onClick, Modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = enabled, shape = RoundedCornerShape(28.dp), color = palette.tile, border = BorderStroke(1.dp, palette.edge)) {
            Row(Modifier.padding(start = 20.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(words, Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge.copy(color = palette.muted))
                Box(Modifier.size(40.dp).clip(RoundedCornerShape(20.dp)).background(if (enabled) palette.accent else palette.raised), contentAlignment = Alignment.Center) {
                    Icon(Glyph.send, null, Modifier.size(20.dp), tint = if (enabled) palette.onAccent else palette.muted)
                }
            }
        }
    }
}

@Composable
private fun PrinterRow(printer: Printer) {
    val palette = LocalPalette.current
    Column(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}
        .background(palette.tile, RoundedCornerShape(16.dp)).padding(horizontal = 16.dp, vertical = 12.dp)) {
        FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(printer.name, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, color = palette.ink)
            Text(printer.words, style = MaterialTheme.typography.bodyMedium, color = palette.inkSoft)
        }
        printer.progress?.let { percent ->
            Box(Modifier.padding(top = 8.dp).fillMaxWidth().height(3.dp).background(palette.line, RoundedCornerShape(2.dp))) {
                Box(Modifier.fillMaxHeight().fillMaxWidth(percent / 100f).background(palette.accent, RoundedCornerShape(2.dp)))
            }
        }
    }
}
