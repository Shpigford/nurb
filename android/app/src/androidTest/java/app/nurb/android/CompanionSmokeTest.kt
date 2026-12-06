package app.nurb.android

import android.graphics.Bitmap
import android.os.Handler
import android.os.Looper
import android.view.PixelCopy
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import app.nurb.android.viewer.PartViewer
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

@RunWith(AndroidJUnit4::class)
class CompanionSmokeTest {
    private fun all(view: View): List<View> = listOf(view) + if (view is ViewGroup) (0 until view.childCount).flatMap { all(view.getChildAt(it)) } else emptyList()
    private fun root(activity: MainActivity): View = activity.findViewById(android.R.id.content)
    private fun click(activity: MainActivity, label: String) {
        var target = all(root(activity)).filterIsInstance<TextView>().first { it.text.toString() == label } as View
        while (!target.isClickable && target.parent is View) target = target.parent as View
        assertTrue("$label should be clickable", target.performClick())
    }
    @Test fun examplesRenderRealGeometryAndSurviveRecreation() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            scenario.onActivity {
                assertTrue(all(root(it)).filterIsInstance<TextView>().any { view -> view.text.contains("A part starts") })
                click(it, "Explore example parts"); click(it, "Desk headphone hook")
            }
            var rendered: Bitmap? = null
            var red = 0
            // Copy the GL surface itself: a populated view tree cannot prove geometry was drawn.
            for (attempt in 0 until 40) {
                if (red > 100) break
                val done = CountDownLatch(1)
                scenario.onActivity { activity ->
                    val viewer = all(root(activity)).filterIsInstance<PartViewer>().single()
                    if (viewer.width == 0 || viewer.height == 0) { done.countDown(); return@onActivity }
                    val bitmap = Bitmap.createBitmap(viewer.width, viewer.height, Bitmap.Config.ARGB_8888)
                    PixelCopy.request(viewer, bitmap, { result ->
                        if (result == PixelCopy.SUCCESS) {
                            val pixels = IntArray(bitmap.width * bitmap.height)
                            bitmap.getPixels(pixels, 0, bitmap.width, 0, 0, bitmap.width, bitmap.height)
                            red = pixels.count { pixel -> val r = (pixel ushr 16) and 255; val g = (pixel ushr 8) and 255; val b = pixel and 255; r > 110 && r > g * 1.3 && r > b * 1.3 }
                            rendered?.recycle(); rendered = bitmap
                        } else bitmap.recycle()
                        done.countDown()
                    }, Handler(Looper.getMainLooper()))
                }
                assertTrue("Native renderer did not answer PixelCopy", done.await(5, TimeUnit.SECONDS))
                if (red <= 100) Thread.sleep(150)
            }
            assertTrue("Expected orange model geometry, not an empty stage (pixels=$red)", red > 100)
            val folder = File(instrumentation.targetContext.getExternalFilesDir(null), "screenshots").apply { mkdirs() }
            rendered!!.let { bitmap -> File(folder, "hook-render.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }; bitmap.recycle() }
            instrumentation.uiAutomation.takeScreenshot()?.let { bitmap -> File(folder, "part-screen.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }; bitmap.recycle() }
            scenario.recreate()
            scenario.onActivity {
                assertTrue(all(root(it)).filterIsInstance<TextView>().any { view -> view.text.toString() == "Desk headphone hook" })
                click(it, "Reset view"); click(it, "‹ Parts"); click(it, "Dog name tag")
                assertTrue(all(root(it)).filterIsInstance<TextView>().any { view -> view.text.toString() == "45 × 18 × 3 mm" })
            }
        }
    }
}
