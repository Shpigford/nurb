package app.nurb.android.ui

import android.app.Activity
import android.graphics.BitmapFactory
import android.view.HapticFeedbackConstants
import android.view.WindowManager
import androidx.activity.compose.BackHandler
import androidx.activity.compose.LocalActivity
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.rememberTransformableState
import androidx.compose.foundation.gestures.transformable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min
import androidx.compose.ui.unit.sp
import app.nurb.android.model.Assembling
import app.nurb.android.model.Bench
import app.nurb.android.model.BuildStep
import app.nurb.android.model.BuildSteps
import app.nurb.android.model.NurbModel
import app.nurb.android.model.Part
import app.nurb.android.model.Shot
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.future.await
import kotlinx.coroutines.withContext

/**
 * One step of putting a part together, for somebody at the workbench with glue on their fingers: large words, one large
 * picture and two buttons that stay where they are on every step.
 */
@Composable
fun StepScreen(ui: Ui, id: String) {
    val model = ui.model
    observe()
    val palette = LocalPalette.current
    val bench = model.bench
    val job = bench.job(id)
    val steps = job?.steps
    val at = job?.index ?: 0
    var large by remember { mutableStateOf<Shot?>(null) }
    var comparing by remember(at) { mutableStateOf(false) }
    BackHandler { if (large != null) large = null else if (comparing) comparing = false else bench.close() }
    // Nobody wants to wake a phone with glue on their fingers.
    val activity: Activity? = LocalActivity.current
    DisposableEffect(activity) {
        activity?.window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        onDispose { activity?.window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) }
    }
    Box(Modifier.fillMaxSize().background(palette.sheet).systemBarsPadding()) {
        if (job != null && steps != null && at in steps.steps.indices) Page(model, job, steps, at, comparing, { comparing = it }, { large = it })
        else Waiting(model, id)
        large?.let { LargePicture(model, id, it) { large = null } }
    }
}

/** What stands on the page: the step's own words and pictures, or others in their place. */
private class Shown(step: BuildStep, comparing: Boolean, coded: Boolean) {
    private val aside = if (coded) step.done else if (comparing) step.compare else null
    val title = aside?.title ?: step.title
    val say = aside?.say ?: step.say
    val pictures = aside?.let { listOf(it.picture) } ?: step.pictures
    val need = if (aside == null) step.need else null
}

@Composable
private fun Page(model: NurbModel, job: Bench.Job, steps: BuildSteps, at: Int, comparing: Boolean, compare: (Boolean) -> Unit, enlarge: (Shot) -> Unit) {
    val palette = LocalPalette.current
    val step = steps.steps[at]
    val coded = step.way == BuildStep.Way.CODE && job.place?.coded == true
    val last = at == steps.steps.size - 1
    val shown = Shown(step, comparing, coded)
    val view = LocalView.current
    var was by remember { mutableStateOf(coded) }
    LaunchedEffect(coded) { if (coded && !was) view.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); was = coded }
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val wide = maxWidth > maxHeight
        val high = if (maxHeight < 500.dp) 68.dp else 92.dp
        val side = min(maxWidth * .48f, 460.dp)
        Column(Modifier.fillMaxSize()) {
            signal(model, job, steps)?.let {
                Text(it, Modifier.fillMaxWidth().background(palette.raised).heightIn(min = 44.dp).wrapContentHeight().padding(horizontal = 20.dp, vertical = 8.dp),
                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium, textAlign = TextAlign.Center))
            }
            Bar(model, job.part, step, step.n?.let { "Step $it of ${steps.of}" } ?: if (last) "All ${steps.of} steps done" else "Before you start")
            if (wide) Row(Modifier.weight(1f)) {
                Column(Modifier.weight(1f).fillMaxHeight().verticalScrollIf(step.groups.isNotEmpty()).padding(horizontal = 20.dp).padding(bottom = 12.dp)) { Pictures(model, job.part, step, shown, comparing, enlarge, fills = step.groups.isEmpty()) }
                Column(Modifier.width(side).fillMaxHeight()) {
                    Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) { Words(step, shown) }
                    Compare(step, comparing, compare); Need(shown)
                    Buttons(model, job.part, step, at, last, coded, high)
                }
            } else {
                // The picture takes what the words leave, and never less than it needs: then the page scrolls and the buttons stay.
                BoxWithConstraints(Modifier.weight(1f)) {
                    val room = maxHeight
                    val fills = step.groups.isEmpty() && shown.pictures.size <= 2 && step.notes.isEmpty()
                    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
                        FillLast(room, least = if (step.groups.isNotEmpty()) 0.dp else if (shown.pictures.size > 1) 300.dp else 220.dp, fills, { Words(step, shown) }) {
                            Column(Modifier.padding(horizontal = 16.dp).padding(top = 12.dp)) { Pictures(model, job.part, step, shown, comparing, enlarge, fills) }
                        }
                    }
                }
                Compare(step, comparing, compare); Need(shown)
                Buttons(model, job.part, step, at, last, coded, high)
            }
        }
    }
}

@Composable
private fun Modifier.verticalScrollIf(on: Boolean) = if (on) verticalScroll(rememberScrollState()) else this

/** [first], and under it [rest] in the room that is left of [room], at least [least]. Unless it [fills] that, it can be higher, and the page scrolls. */
@Composable
private fun FillLast(room: Dp, least: Dp, fills: Boolean, first: @Composable () -> Unit, rest: @Composable () -> Unit) {
    androidx.compose.ui.layout.Layout({ Box { first() }; Box { rest() } }, Modifier.fillMaxWidth()) { (top, under), limits ->
        val above = top.measure(limits.copy(minHeight = 0))
        val left = maxOf(room.roundToPx() - above.height, least.roundToPx())
        val below = if (least > 0.dp) under.measure(androidx.compose.ui.unit.Constraints(limits.maxWidth, limits.maxWidth, left, if (fills) left else androidx.compose.ui.unit.Constraints.Infinity)) else under.measure(limits.copy(minHeight = 0))
        layout(limits.maxWidth, above.height + below.height) { above.place(0, 0); below.place(0, above.height) }
    }
}

/** One line, and nothing else changes. */
private fun signal(model: NurbModel, job: Bench.Job, steps: BuildSteps): String? {
    if (model.demo || model.ready || model.away == null && model.online) return null
    val why = if (!model.online) "No signal" else if (model.refused) "Not connected" else "Can’t reach ${model.client.computerName()}"
    return "$why. " + if (!job.whole) "Some pictures aren’t on this phone yet." else if (model.online) "All ${steps.of} steps are here." else "All ${steps.of} steps are on this phone."
}

@Composable
private fun Bar(model: NurbModel, id: String, step: BuildStep, title: String) {
    val style = MaterialTheme.typography.bodyLarge
    Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp).height(48.dp), verticalAlignment = Alignment.CenterVertically) {
        Row(Modifier.widthIn(min = 92.dp).fillMaxHeight().clickable { model.bench.close() }.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Glyph.close, null, Modifier.padding(end = 10.dp).size(16.dp)); Text("Close", style = style.copy(fontWeight = FontWeight.Medium))
        }
        Text(title, Modifier.weight(1f), style = style.copy(fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center, fontFeatureSettings = "tnum"))
        if (model.agent != null) Box(Modifier.widthIn(min = 92.dp).fillMaxHeight().clickable { model.askAbout(id, "I’m at ${step.n?.let { "step $it" } ?: "the page"}, “${step.title}” ") }.padding(horizontal = 12.dp), contentAlignment = Alignment.CenterEnd) {
            Text("Ask", style = style.copy(fontWeight = FontWeight.Medium))
        } else Spacer(Modifier.width(92.dp))
    }
}

@Composable
private fun Words(step: BuildStep, shown: Shown) {
    val palette = LocalPalette.current
    Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp).padding(top = 6.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(shown.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineMedium)
        val say = MaterialTheme.typography.bodyLarge.copy(fontSize = 18.sp, lineHeight = 25.sp)
        if (shown.say.isNotEmpty()) Text(shown.say, style = say.copy(color = palette.inkSoft))
        if (step.way == BuildStep.Way.COMPUTER) Text("Do this one at your computer.", style = say.copy(fontWeight = FontWeight.SemiBold))
    }
}

/** With [fills] the pictures share the room there is, and otherwise each has its own height. */
@Composable
private fun ColumnScope.Pictures(model: NurbModel, id: String, step: BuildStep, shown: Shown, comparing: Boolean, enlarge: (Shot) -> Unit, fills: Boolean) {
    val palette = LocalPalette.current
    @Composable fun one(shot: Shot, modifier: Modifier, high: Dp = 240.dp) = Column(modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        StepPicture(model, id, shot, Modifier.then(if (fills) Modifier.weight(1f) else Modifier.height(high)).fillMaxWidth()
            .clickable(onClickLabel = "Make it fill the screen") { enlarge(shot) }.semantics { contentDescription = "Picture: ${shot.label ?: shown.title}" })
        shot.label?.let { Text(it, Modifier.padding(top = 4.dp), style = MaterialTheme.typography.bodyMedium.copy(color = palette.inkSoft, textAlign = TextAlign.Center)) }
    }
    if (step.groups.isNotEmpty() && !comparing) step.groups.forEach { GroupRow(model, id, it) }
    else if (shown.pictures.size > 2) {
        // What goes where comes first and large, and where its screws go in stands under it.
        one(shown.pictures[0], (if (fills) Modifier.weight(1.6f) else Modifier).padding(bottom = 16.dp))
        shown.pictures.drop(1).chunked(2).forEach { two ->
            Row((if (fills) Modifier.weight(1f) else Modifier).padding(bottom = 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) { two.forEach { one(it, Modifier.weight(1f), 130.dp) }; if (two.size < 2) Spacer(Modifier.weight(1f)) }
        }
    } else shown.pictures.forEach { one(it, (if (fills) Modifier.weight(1f) else Modifier).padding(bottom = if (shown.pictures.size > 1) 12.dp else 0.dp)) }
    step.notes.forEach { (title, say) ->
        Text(title, Modifier.padding(top = 12.dp), style = MaterialTheme.typography.titleMedium)
        Text(say, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 17.sp, color = palette.inkSoft))
    }
}

/** What to get ready before the first step. */
@Composable
private fun GroupRow(model: NurbModel, id: String, group: BuildStep.Group) {
    val palette = LocalPalette.current
    Column(Modifier.fillMaxWidth().padding(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(group.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
        group.picture?.let { StepPicture(model, id, it, Modifier.fillMaxWidth().height(170.dp)) }
        // The list of things says the same words with a picture beside each.
        if (group.things.isNotEmpty()) group.things.forEach { thing ->
            Row(verticalAlignment = Alignment.CenterVertically) {
                thing.picture?.let { StepPicture(model, id, it, Modifier.padding(end = 14.dp).size(64.dp, 48.dp)) }
                Text(if (thing.count > 1) "${thing.count} × ${thing.name}" else thing.name, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 17.sp))
            }
        } else Text(group.say, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 17.sp, color = palette.inkSoft))
    }
}

@Composable
private fun Compare(step: BuildStep, comparing: Boolean, compare: (Boolean) -> Unit) {
    if (step.compare == null) return
    val palette = LocalPalette.current
    Row(Modifier.fillMaxWidth().heightIn(min = 50.dp).clickable { compare(!comparing) }, horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
        if (comparing) Icon(Glyph.chevron, null, Modifier.padding(end = 6.dp).size(18.dp).rotate(90f), tint = palette.inkSoft)
        Text(if (comparing) "Back to the boards" else "One looks different", style = MaterialTheme.typography.bodyLarge.copy(fontSize = 17.sp, fontWeight = FontWeight.Medium, color = palette.inkSoft))
        if (!comparing) Icon(Glyph.chevron, null, Modifier.padding(start = 6.dp).size(18.dp).rotate(-90f), tint = palette.inkSoft)
    }
}

@Composable
private fun Need(shown: Shown) {
    val need = shown.need ?: return
    Text(buildAnnotatedString { withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append("You need  ") }; append(need) },
        Modifier.fillMaxWidth().padding(top = 10.dp).heightIn(min = 46.dp).wrapContentHeight().padding(horizontal = 20.dp), style = MaterialTheme.typography.bodyLarge.copy(fontSize = 18.sp))
}

@Composable
private fun Buttons(model: NurbModel, id: String, step: BuildStep, at: Int, last: Boolean, coded: Boolean, high: Dp) {
    val palette = LocalPalette.current
    // The filled one is for a plain Next. What somebody did at the computer, where this phone can't see it, is said with an outlined one.
    val quiet = step.way != BuildStep.Way.HERE && !coded
    val shape = RoundedCornerShape(12.dp)
    val style = MaterialTheme.typography.labelLarge
    Row(Modifier.padding(horizontal = 16.dp, vertical = 14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Surface({ model.bench.go(id, at - 1) }, Modifier.size(104.dp, high), enabled = at > 0, shape = shape, color = palette.sheet, border = BorderStroke(1.dp, palette.edge)) {
            Box(contentAlignment = Alignment.Center) { Text("Back", style = style.copy(fontSize = 18.sp), color = if (at > 0) palette.ink else palette.muted.copy(alpha = .6f)) }
        }
        Surface({ if (last) model.bench.close() else model.bench.go(id, at + 1) }, Modifier.weight(1f).height(high), shape = shape, color = if (quiet) palette.sheet else palette.ink, border = if (quiet) BorderStroke(1.dp, palette.edge) else null) {
            Box(Modifier.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                Text(if (last) "Done" else if (coded) "Next" else if (step.way == BuildStep.Way.CODE) "It’s on the board" else if (quiet) "I’ve done it" else step.next,
                    style = style.copy(fontSize = if (quiet) 18.sp else 21.sp, lineHeight = 26.sp, textAlign = TextAlign.Center), color = if (quiet) palette.ink else palette.sheet)
            }
        }
    }
}

/** Before the steps are here. */
@Composable
private fun Waiting(model: NurbModel, id: String) {
    val palette = LocalPalette.current
    val part = model.parts.find { it.id == id }
    Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
        Row(Modifier.align(Alignment.Start).padding(horizontal = 8.dp).height(48.dp).clickable { model.bench.close() }.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Glyph.close, null, Modifier.padding(end = 10.dp).size(16.dp)); Text("Close", style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Medium))
        }
        Column(Modifier.weight(1f).padding(horizontal = 32.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
            val trouble = model.bench.trouble ?: if (model.away != null) "The steps aren’t on this phone yet. They come as soon as ${model.client.computerName()} is in reach." else null
            if (trouble == null) CircularProgressIndicator(Modifier.size(24.dp), strokeWidth = 2.dp, color = palette.muted)
            Text(trouble ?: "Getting the steps of ${part?.name ?: "this part"}", Modifier.padding(top = 16.dp), style = MaterialTheme.typography.bodyLarge.copy(color = palette.inkSoft, textAlign = TextAlign.Center))
            if (trouble != null && part != null) MainButton("Try again", Modifier.padding(top = 16.dp).widthIn(max = 220.dp), fill = palette.raised, label = palette.ink) { model.bench.tryAgain(part) }
        }
    }
}

/** A picture of the steps, from this phone or the computer. The one before stays until the next is here. */
@Composable
private fun StepPicture(model: NurbModel, id: String, shot: Shot, modifier: Modifier) {
    val name = if (LocalPalette.current == Dark) shot.dark else shot.light
    val image by produceState<ImageBitmap?>(null, name, model.ready) {
        runCatching { withContext(Dispatchers.Default) { model.bench.picture(name, id).await().let { BitmapFactory.decodeByteArray(it, 0, it.size) }?.asImageBitmap() } }.getOrNull()?.let { value = it }
    }
    Box(modifier, contentAlignment = Alignment.Center) { image?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Fit) } }
}

@Composable
private fun LargePicture(model: NurbModel, id: String, shot: Shot, close: () -> Unit) {
    var zoom by remember { mutableFloatStateOf(1f) }
    var moved by remember { mutableStateOf(Offset.Zero) }
    val pinch = rememberTransformableState { by, pan, _ -> zoom = (zoom * by).coerceIn(1f, 5f); moved = if (zoom == 1f) Offset.Zero else moved + pan }
    Box(Modifier.fillMaxSize().background(LocalPalette.current.sheet).clickable(onClickLabel = "Close the picture", onClick = close).transformable(pinch)) {
        StepPicture(model, id, shot, Modifier.fillMaxSize().graphicsLayer { scaleX = zoom; scaleY = zoom; translationX = moved.x; translationY = moved.y }.semantics { contentDescription = shot.label ?: "Picture of this step" })
    }
}

/** On top of the library: what somebody is building, and the way back to it. */
@Composable
fun GoOnCard(model: NurbModel, part: Part, job: Bench.Job, pictures: List<String>) {
    observe()
    val palette = LocalPalette.current
    val image by produceState<ImageBitmap?>(null, pictures, model.ready) {
        for (name in pictures) { value = runCatching { withContext(Dispatchers.Default) { thumbnail(model.loadBlob(name).await())?.asImageBitmap() } }.getOrNull() ?: continue; break }
    }
    val place = job.place
    Column(Modifier.fillMaxWidth().background(palette.tile, RoundedCornerShape(16.dp)).padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(Modifier.semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(84.dp, 72.dp)) { image?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Fit) } }
            Column(Modifier.weight(1f).padding(start = 14.dp)) {
                Text(part.name, style = MaterialTheme.typography.titleLarge)
                Text(place?.words.orEmpty(), style = MaterialTheme.typography.bodyLarge.copy(color = palette.inkSoft))
            }
        }
        MainButton(place?.n?.let { "Go to step $it" } ?: "Go on", fill = palette.ink, label = palette.tile) { model.bench.open(part) }
    }
}

/** The way to the steps on a part's screen, drawn like the two buttons under a step. */
@Composable
fun AssembleButton(way: Assembling, modifier: Modifier = Modifier, open: () -> Unit) {
    val palette = LocalPalette.current
    val (fill, title, words) = when (way.look) {
        Assembling.Look.LOUD -> Triple(palette.ink, palette.sheet, palette.sheet)
        Assembling.Look.QUIET -> Triple(palette.sheet, palette.ink, palette.inkSoft)
        Assembling.Look.OFF -> Triple(palette.raised, palette.muted, palette.inkSoft)
    }
    Surface(open, modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = way.look != Assembling.Look.OFF, shape = RoundedCornerShape(12.dp), color = fill,
        border = if (way.look == Assembling.Look.QUIET) BorderStroke(1.dp, palette.edge) else null) {
        Column(Modifier.padding(horizontal = 16.dp, vertical = 8.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
            Text(way.title, style = MaterialTheme.typography.labelLarge.copy(fontSize = 18.sp, lineHeight = 24.sp, textAlign = TextAlign.Center), color = title)
            Text(way.words, style = MaterialTheme.typography.bodySmall.copy(textAlign = TextAlign.Center), color = words)
        }
    }
}

/** Straight to the steps from a card in the library. While they can't come it leads to the part, which says why. */
@Composable
fun CardSteps(model: NurbModel, part: Part) {
    observe()
    val palette = LocalPalette.current
    val way = model.assembling(part) ?: return
    Surface({ if (way.look == Assembling.Look.OFF) model.openPart(part) else model.bench.open(part) }, Modifier.padding(top = 8.dp).fillMaxWidth().heightIn(min = 44.dp).semantics { contentDescription = "Assemble ${part.name}" },
        shape = RoundedCornerShape(12.dp), color = palette.tile, border = BorderStroke(1.dp, palette.edge)) {
        Box(contentAlignment = Alignment.Center) { Text("Assemble", Modifier.clearAndSetSemantics {}, style = MaterialTheme.typography.labelLarge, color = palette.ink) }
    }
}
