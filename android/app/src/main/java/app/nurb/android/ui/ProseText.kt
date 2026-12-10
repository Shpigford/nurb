package app.nurb.android.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withLink
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import app.nurb.android.model.Prose

/** Code, bold, italic and links inside one line of an agent's Markdown. */
fun inlineProse(line: String, palette: Palette): AnnotatedString = buildAnnotatedString {
    fun walk(text: String) {
        var at = 0
        for (m in Prose.inline.findAll(text)) {
            append(text.substring(at, m.range.first)); at = m.range.last + 1
            val g = m.groupValues
            when {
                g[1].isNotEmpty() -> withStyle(SpanStyle(fontFamily = Type.mono, fontSize = 0.88.em, background = palette.raised)) { append(g[1]) }
                g[2].isNotEmpty() || g[3].isNotEmpty() -> withStyle(SpanStyle(fontWeight = FontWeight.SemiBold, color = palette.ink)) { walk(g[2].ifEmpty { g[3] }) }
                g[4].isNotEmpty() -> withLink(LinkAnnotation.Url(g[5], TextLinkStyles(SpanStyle(color = palette.accentInk, textDecoration = TextDecoration.Underline)))) { walk(g[4]) }
                else -> withStyle(SpanStyle(fontStyle = FontStyle.Italic)) { walk(g[6].ifEmpty { g[7] }) }
            }
        }
        append(text.substring(at))
    }
    walk(line)
}

/** An agent's message: one Text per block, so paragraphs, lists and code get real spacing. */
@Composable
fun ProseText(words: String, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    val blocks = remember(words) { Prose.read(words) }
    val body = MaterialTheme.typography.bodyLarge.copy(color = palette.inkSoft)
    Column(modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        var index = 0
        while (index < blocks.size) {
            when (val block = blocks[index]) {
                is Prose.Paragraph -> Text(inlineProse(block.text, palette), style = body)
                is Prose.Heading -> Text(inlineProse(block.text, palette), style = MaterialTheme.typography.titleMedium)
                is Prose.Code -> Text(block.text, Modifier.fillMaxWidth().clip(RoundedCornerShape(8.dp)).background(palette.raised).padding(12.dp),
                    style = body.copy(fontFamily = Type.mono, fontSize = 13.sp, lineHeight = 19.sp))
                is Prose.Item -> {
                    // A run of items is one list, set tighter than the paragraphs around it.
                    val run = blocks.drop(index).takeWhile { it is Prose.Item }.map { it as Prose.Item }
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        run.forEach { item ->
                            Row {
                                // A drawn dot, because the font's bullet glyph is a small square at this size.
                                if (item.mark == "•") Box(Modifier.width(18.dp).height(24.dp), contentAlignment = Alignment.CenterStart) { Dot(palette.muted, 5.dp) }
                                else Text(item.mark, Modifier.width(26.dp), style = body.copy(color = palette.muted, fontFeatureSettings = "tnum"))
                                Text(inlineProse(item.text, palette), style = body)
                            }
                        }
                    }
                    index += run.size - 1
                }
            }
            index++
        }
    }
}
