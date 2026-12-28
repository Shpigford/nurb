package app.nurb.android.ui

import android.content.res.AssetManager
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

/** The nurb tokens from the product design file, in light and dark. Parts keep the brand colors, so no wallpaper colors. */
@Immutable
data class Palette(
    val stage: Color, val tile: Color, val sheet: Color, val raised: Color, val edge: Color, val line: Color,
    val ink: Color, val inkSoft: Color, val muted: Color,
    val accent: Color, val accentInk: Color, val onAccent: Color,
    val pass: Color, val warn: Color, val fail: Color,
)

val Light = Palette(
    stage = Color(0xFFE5F0FB), tile = Color.White, sheet = Color.White, raised = Color(0xFFEEF2F8), edge = Color(0xFFBDCEE2), line = Color(0x1A121821),
    ink = Color(0xFF121821), inkSoft = Color(0xFF38424F), muted = Color(0xFF64707F),
    accent = Color(0xFFD6380E), accentInk = Color(0xFFD6380E), onAccent = Color.White,
    pass = Color(0xFF00A45A), warn = Color(0xFFE08700), fail = Color(0xFFB3001B),
)

val Dark = Palette(
    stage = Color(0xFF0E1218), tile = Color(0xFF18202B), sheet = Color(0xFF151C25), raised = Color(0xFF1F2834), edge = Color(0x1FFFFFFF), line = Color(0x14FFFFFF),
    ink = Color(0xFFEEF2F8), inkSoft = Color(0xFFD3DAE4), muted = Color(0xFF9AA6B6),
    accent = Color(0xFFE0451E), accentInk = Color(0xFFFF866D), onAccent = Color.White,
    pass = Color(0xFF3CCB86), warn = Color(0xFFF2A93B), fail = Color(0xFFFF6B7D),
)

val LocalPalette = staticCompositionLocalOf { Light }

object Type {
    lateinit var sans: FontFamily
    lateinit var mono: FontFamily
    fun load(assets: AssetManager) {
        if (::sans.isInitialized) return
        fun face(path: String, weight: Int) = Font(path, assets, FontWeight(weight), variationSettings = FontVariation.Settings(FontVariation.weight(weight)))
        sans = FontFamily(listOf(400, 500, 600, 700).map { face("fonts/InstrumentSans-Variable.ttf", it) })
        mono = FontFamily(listOf(400, 500).map { face("fonts/JetBrainsMono-Variable.ttf", it) })
    }
}

@Composable
fun NurbTheme(content: @Composable () -> Unit) {
    val dark = isSystemInDarkTheme()
    val palette = if (dark) Dark else Light
    Type.load(LocalContext.current.assets)
    val sans = Type.sans
    // No color here: text takes the content color of what it sits on, so labels on the accent stay white.
    val base = TextStyle(fontFamily = sans)
    // Headings balance their lines, so a wrapped name never leaves one word alone on the last line.
    val heading = base.copy(lineBreak = androidx.compose.ui.text.style.LineBreak.Heading)
    val typography = Typography(
        displaySmall = heading.copy(fontSize = 34.sp, lineHeight = 40.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.03).em),
        headlineMedium = heading.copy(fontSize = 28.sp, lineHeight = 34.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.022).em),
        // The titles of questions in the middle of the screen.
        headlineSmall = heading.copy(fontSize = 20.sp, lineHeight = 26.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.011).em),
        titleLarge = heading.copy(fontSize = 20.sp, lineHeight = 26.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.011).em),
        titleMedium = heading.copy(fontSize = 17.sp, lineHeight = 24.sp, fontWeight = FontWeight.SemiBold),
        bodyLarge = base.copy(fontSize = 16.sp, lineHeight = 24.sp),
        bodyMedium = base.copy(fontSize = 15.sp, lineHeight = 22.sp),
        bodySmall = base.copy(fontSize = 14.sp, lineHeight = 20.sp, color = palette.muted),
        labelLarge = heading.copy(fontSize = 16.sp, lineHeight = 22.sp, fontWeight = FontWeight.SemiBold),
        labelMedium = base.copy(fontSize = 14.sp, lineHeight = 18.sp, fontWeight = FontWeight.Medium),
    )
    val scheme = (if (dark) darkColorScheme() else lightColorScheme()).copy(
        primary = palette.accent, onPrimary = palette.onAccent, background = palette.stage, onBackground = palette.ink,
        surface = palette.sheet, onSurface = palette.ink, onSurfaceVariant = palette.muted, surfaceContainer = palette.sheet,
        surfaceContainerHigh = palette.sheet, surfaceContainerLow = palette.sheet, outline = palette.edge, outlineVariant = palette.line, error = palette.fail,
    )
    androidx.compose.runtime.CompositionLocalProvider(LocalPalette provides palette) {
        MaterialTheme(colorScheme = scheme, typography = typography, content = content)
    }
}

/** Sizes, with tabular digits so they line up without the width of a monospace face. */
@Composable
fun numbers() = TextStyle(fontFamily = Type.sans, fontSize = 14.sp, lineHeight = 20.sp, color = LocalPalette.current.muted, fontFeatureSettings = "tnum")
