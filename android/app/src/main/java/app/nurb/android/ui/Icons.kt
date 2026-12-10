package app.nurb.android.ui

import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.dp
import androidx.compose.ui.graphics.Color

/** A handful of line icons on a 24 grid, drawn here so the app carries no icon library. Tinted by Icon. */
object Glyph {
    private fun line(name: String, vararg paths: String, width: Float = 1.9f) = ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f).apply {
        paths.forEach { addPath(PathParser().parsePathString(it).toNodes(), stroke = SolidColor(Color.Black), strokeLineWidth = width, strokeLineCap = StrokeCap.Round, strokeLineJoin = StrokeJoin.Round) }
    }.build()
    private fun solid(name: String, vararg paths: String) = ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f).apply {
        paths.forEach { addPath(PathParser().parsePathString(it).toNodes(), fill = SolidColor(Color.Black)) }
    }.build()

    val back = line("back", "M20 12H5", "M11 5l-7 7 7 7")
    val more = solid("more", "M12 3a2 2 0 1 1 0 4a2 2 0 1 1 0-4Z", "M12 10a2 2 0 1 1 0 4a2 2 0 1 1 0-4Z", "M12 17a2 2 0 1 1 0 4a2 2 0 1 1 0-4Z")
    val save = line("save", "M12 4v11", "M7.5 10.5 12 15l4.5-4.5", "M5 19h14")
    val open = line("open", "M14 4h6v6", "M20 4l-9 9", "M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5")
    val reset = line("reset", "M4 12a8 8 0 1 0 2.4-5.7", "M4 4v4h4")
    val camera = line("camera", "M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z", "M12 10a3 3 0 1 1 0 6a3 3 0 1 1 0-6Z")
    val send = line("send", "M12 19V5", "M6 11l6-6 6 6", width = 2.2f)
    val stop = solid("stop", "M7 7h10v10H7Z")
    val close = line("close", "M6 6l12 12", "M18 6 6 18", width = 2.2f)
    val chevron = line("chevron", "M6 9l6 6 6-6")
    val scan = line("scan", "M4 8V5a1 1 0 0 1 1-1h3", "M16 4h3a1 1 0 0 1 1 1v3", "M20 16v3a1 1 0 0 1-1 1h-3", "M8 20H5a1 1 0 0 1-1-1v-3", "M4 12h16")
}
