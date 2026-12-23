package app.nurb.android

import android.graphics.Bitmap
import android.os.Handler
import android.os.Looper
import android.view.PixelCopy
import android.view.View
import android.view.ViewGroup
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import app.nurb.android.viewer.PartViewer
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/** Run it against an unpaired copy (`./gradlew connectedDebugAndroidTest -Pfresh`): it starts at the welcome screen. */
@RunWith(AndroidJUnit4::class)
class CompanionSmokeTest {
    @get:Rule val rule = createAndroidComposeRule<MainActivity>()
    private fun all(view: View): List<View> = listOf(view) + if (view is ViewGroup) (0 until view.childCount).flatMap { all(view.getChildAt(it)) } else emptyList()

    @Test fun examplesRenderRealGeometryAndSurviveRecreation() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        rule.onNodeWithText("Your parts, wherever you are").assertExists()
        rule.onNodeWithText("Try a demo").performClick()
        rule.onNodeWithText("Book stack pen cup").performClick()
        rule.onNodeWithContentDescription("Part options").assertExists()
        var rendered: Bitmap? = null
        var red = 0
        var seen = "no viewer"
        // Copy the GL surface itself: a populated view tree cannot prove geometry was drawn.
        for (attempt in 0 until 40) {
            if (red > 100) break
            val done = CountDownLatch(1)
            // The test owns the frame clock, so let Compose lay out the viewer before looking for it.
            rule.waitForIdle()
            rule.activityRule.scenario.onActivity { activity ->
                // The viewer joins the view tree a frame after the part screen composes.
                val viewer = all(activity.window.decorView).filterIsInstance<PartViewer>().firstOrNull()
                seen = viewer?.let { "viewer ${it.width}x${it.height}" } ?: "no viewer"
                if (viewer == null || viewer.width == 0 || viewer.height == 0) { done.countDown(); return@onActivity }
                val bitmap = Bitmap.createBitmap(viewer.width, viewer.height, Bitmap.Config.ARGB_8888)
                PixelCopy.request(viewer, bitmap, { result ->
                    if (result == PixelCopy.SUCCESS) {
                        val pixels = IntArray(bitmap.width * bitmap.height)
                        bitmap.getPixels(pixels, 0, bitmap.width, 0, 0, bitmap.width, bitmap.height)
                        red = pixels.count { pixel -> val r = (pixel ushr 16) and 255; val g = (pixel ushr 8) and 255; val b = pixel and 255; r > 110 && r > g * 1.3 && r > b * 1.3 }
                        rendered?.recycle(); rendered = bitmap
                    } else { seen += " copy=$result"; bitmap.recycle() }
                    done.countDown()
                }, Handler(Looper.getMainLooper()))
            }
            assertTrue("Native renderer did not answer PixelCopy", done.await(5, TimeUnit.SECONDS))
            if (red <= 100) Thread.sleep(150)
        }
        val folder = File(instrumentation.targetContext.getExternalFilesDir(null), "screenshots").apply { mkdirs() }
        instrumentation.uiAutomation.takeScreenshot()?.let { bitmap -> File(folder, "part-screen.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }; bitmap.recycle() }
        assertTrue("Expected the pen cup's red and mustard books, not an empty stage (pixels=$red, $seen)", red > 100)
        rendered!!.let { bitmap -> File(folder, "part-render.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }; bitmap.recycle() }
        rule.activityRule.scenario.recreate()
        rule.onNodeWithText("Book stack pen cup").assertExists()
        rule.onNodeWithContentDescription("Part options").performClick()
        rule.onNodeWithText("Reset view").performClick()
        rule.onNodeWithContentDescription("Back to parts").performClick()
        rule.onNodeWithText("Biscuit sign").performClick()
        rule.onNodeWithText("210 × 82 × 8.8 mm").assertExists()
    }
}
