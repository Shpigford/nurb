package app.nurb.android.ui

import android.app.Activity
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

@Composable
fun WelcomeScreen(ui: Ui) {
    val palette = LocalPalette.current
    val context = LocalContext.current
    val file = if (palette == Dark) "book_stack_pen_cup-dark.png" else "book_stack_pen_cup.png"
    val picture = remember(file) { context.assets.open("demo/blobs/$file").use(BitmapFactory::decodeStream).asImageBitmap() }
    Column(Modifier.fillMaxSize().systemBarsPadding().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp)) {
        Spacer(Modifier.weight(1f))
        // The part sits on the same blue stage the viewer uses, so the first thing seen is a real part.
        Image(picture, "A pen cup shaped like a stack of books, made with nurb", Modifier.fillMaxWidth().heightIn(max = 300.dp).aspectRatio(1.1f).align(Alignment.CenterHorizontally), contentScale = ContentScale.Fit)
        Spacer(Modifier.weight(1f))
        Text("Your parts, wherever you are", Modifier.widthIn(max = 340.dp), style = MaterialTheme.typography.displaySmall)
        Text("Describe or photograph what you need. nurb on your computer designs it for your 3D printer, and you see it here.",
            Modifier.padding(top = 12.dp).widthIn(max = 360.dp), style = MaterialTheme.typography.bodyLarge.copy(color = palette.inkSoft))
        MainButton("Connect my computer", Modifier.padding(top = 32.dp)) { scanPairing(ui, context as Activity) }
        MainButton("Try a demo", Modifier.padding(top = 10.dp), fill = palette.tile, label = palette.ink) { ui.model.startDemo() }
        TextButton({ context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://nurb.app"))) }, Modifier.align(Alignment.CenterHorizontally).padding(top = 8.dp, bottom = 8.dp)) {
            Text("Get nurb for my computer", style = MaterialTheme.typography.labelMedium, color = palette.accentInk)
        }
    }
}
