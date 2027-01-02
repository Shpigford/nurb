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
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import app.nurb.android.model.NurbModel
import app.nurb.android.model.Part
import app.nurb.android.model.Printer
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
    // The computer renders each part twice, once on a dark floor; the light one glares on a dark tile.
    fun picture(light: String?, dark: String?) = listOfNotNull(if (palette == Dark) dark else null, light)
    fun picture(part: Part) = picture(part.picture, part.pictureDark)
    /** A system in place, or else what the project makes. Things of which none is the main one share the card. */
    fun pictures(parts: List<Part>): List<List<String>> {
        val face = model.faces[parts.first().projectId]
        if (face?.picture != null) return listOf(picture(face.picture, face.pictureDark))
        val main = face?.main?.mapNotNull { id -> model.parts.find { it.id == id } }?.map(::picture).orEmpty()
        return main.ifEmpty { listOf(parts.map(::picture).firstOrNull { it.isNotEmpty() } ?: emptyList()) }
    }
    val tiles = if (project != null) project.map<Part, Tile> { Tile.One(it) } else buildList<Tile> {
        val seen = mutableSetOf<String>()
        visible.forEach { part ->
            if (!part.folder) add(Tile.One(part))
            else if (seen.add(part.projectId)) visible.filter { it.projectId == part.projectId }.let { add(if (it.size == 1 && model.faces[part.projectId]?.members == null) Tile.One(it.first()) else Tile.Many(it)) }
        }
    }
    val waiting = if (model.demo || project != null) emptyList() else model.outbox.messages.filter { it.state != "accepted" }.groupBy { it.chat }.values.map { it.first() }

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
                model.parts.find { it.id == job.part }?.let { GoOnCard(model, it, job, picture(it)) }
            }
            if (waiting.isNotEmpty()) item(span = { GridItemSpan(maxLineSpan) }) {
                Column(Modifier.clip(RoundedCornerShape(16.dp)).background(palette.tile).padding(vertical = 6.dp)) {
                    Text("Waiting to send", Modifier.padding(horizontal = 16.dp, vertical = 8.dp), style = MaterialTheme.typography.labelMedium.copy(color = palette.muted))
                    waiting.forEach { message ->
                        Surface({ model.resumeMessage(message) }, color = palette.tile) {
                            val title = message.text.ifBlank { message.fileNames.firstOrNull() ?: "Attachment" }
                            Text(title, Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), maxLines = 2, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
            if (tiles.isEmpty() && !model.refused) item(span = { GridItemSpan(maxLineSpan) }) {
                Column(Modifier.padding(top = 48.dp, start = 4.dp, end = 4.dp)) {
                    Text(if (model.libraryRead) "What would you like to make?" else "Getting your parts…", style = MaterialTheme.typography.titleLarge)
                    if (model.libraryRead) Text("Try a hook, a label, or an adapter for something that does not quite fit.", Modifier.padding(top = 8.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.muted))
                }
            }
            // What somebody is in the middle of has its card on top, with the way back.
            val going = if (project == null) model.bench.jobs.filter { it.place?.begun == true }.map { it.part } else emptyList()
            items(tiles, key = { it.key }) { tile ->
                Column {
                    when (tile) {
                        is Tile.One -> PartTile(model, listOf(picture(tile.part)), tile.part.name, tile.part.size.replace(" × ", "×").ifEmpty { tile.part.headline }, mono = tile.part.size.isNotEmpty(), stacked = false) { model.openPart(tile.part) }
                        is Tile.Many -> PartTile(model, pictures(tile.parts), tile.parts.first().projectName,
                            (model.faces[tile.parts.first().projectId]?.members?.size ?: tile.parts.size).let { "$it ${if (it == 1) "part" else "parts"}" }, mono = false, stacked = true) { ui.project = tile.parts.first().projectId }
                    }
                    // On a project it's clear which one is meant only when one has steps.
                    val whole = when (tile) { is Tile.One -> tile.part; is Tile.Many -> tile.parts.filter { it.assembles }.singleOrNull() }
                    if (whole?.assembles == true && whole.id !in going) CardSteps(model, whole)
                }
            }
        }
        if (!model.demo && !model.refused) NewPartBar(enabled = model.writes) { model.newConversation() }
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
private fun PartTile(model: NurbModel, pictures: List<List<String>>, name: String, detail: String, mono: Boolean, stacked: Boolean, onClick: () -> Unit) {
    val palette = LocalPalette.current
    val shape = RoundedCornerShape(16.dp)
    Box(Modifier.padding(top = if (stacked) 6.dp else 0.dp)) {
        // A project shows a second card peeking out behind, so it reads as several parts before the count is read.
        if (stacked) Box(Modifier.matchParentSize().padding(horizontal = 10.dp).offset(y = (-6).dp).clip(shape).background(palette.tile.copy(alpha = .6f)).border(BorderStroke(1.dp, palette.line), shape))
        Surface(onClick, Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, shape = shape, color = palette.tile, border = if (palette == Dark) BorderStroke(1.dp, palette.line) else null) {
            Column {
                Column(Modifier.fillMaxWidth().aspectRatio(1.05f).padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    pictures.chunked(2).forEach { row ->
                        Row(Modifier.fillMaxWidth().weight(1f), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            row.forEach { TilePicture(model, it, Modifier.weight(1f).fillMaxHeight()) }
                            // The third keeps its size.
                            if (row.size == 1 && pictures.size == 3) Spacer(Modifier.weight(1f))
                        }
                    }
                }
                Text(name, Modifier.padding(horizontal = 14.dp), style = MaterialTheme.typography.labelLarge, maxLines = 2, overflow = TextOverflow.Ellipsis)
                Text(detail, Modifier.padding(start = 14.dp, end = 14.dp, top = 2.dp, bottom = 14.dp), style = if (mono) numbers() else MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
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

/** Starting a part is one tap from the library, in the same place the composer sits inside a part. */
@Composable
private fun NewPartBar(enabled: Boolean, onClick: () -> Unit) {
    val palette = LocalPalette.current
    Box(Modifier.fillMaxWidth().background(palette.stage).navigationBarsPadding().padding(horizontal = 16.dp, vertical = 10.dp)) {
        Surface(onClick, Modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = enabled, shape = RoundedCornerShape(28.dp), color = palette.tile, border = BorderStroke(1.dp, palette.edge)) {
            Row(Modifier.padding(start = 20.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(if (enabled) "What do you want to make?" else "Connect your computer to make a part", Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge.copy(color = palette.muted))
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
