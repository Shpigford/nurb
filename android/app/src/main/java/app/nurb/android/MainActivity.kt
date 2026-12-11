package app.nurb.android

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import app.nurb.android.model.NurbModel
import app.nurb.android.ui.App
import app.nurb.android.ui.NurbTheme
import app.nurb.android.ui.Ui

/** Native Android screens; CAD and AI work stays on the paired computer. */
class MainActivity : ComponentActivity() {
    private lateinit var ui: Ui

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        // adb shell am start ... --es screenshot_name "My MacBook Pro", for store screenshots without a real computer's name.
        if (applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0) intent.getStringExtra("screenshot_name")?.let { app.nurb.android.link.CompanionClient.shownName = it }
        // Three-button navigation gets a white scrim by default; the screens paint that strip themselves.
        if (android.os.Build.VERSION.SDK_INT >= 29) window.isNavigationBarContrastEnforced = false
        // The model and what is open on screen both outlive a rotation.
        @Suppress("DEPRECATION")
        ui = (lastCustomNonConfigurationInstance as? Ui) ?: Ui(NurbModel(applicationContext))
        setContent { NurbTheme { App(ui) } }
        if (savedInstanceState == null) handleLink(intent)
    }
    @Deprecated("Keeps the session across rotation without a ViewModel")
    override fun onRetainCustomNonConfigurationInstance(): Any = ui
    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); setIntent(intent); handleLink(intent) }
    override fun onStart() { super.onStart(); ui.model.foreground() }
    override fun onStop() { if (!isChangingConfigurations) ui.model.background(); super.onStop() }
    override fun onDestroy() { if (!isChangingConfigurations) { ui.detach(); ui.model.close() }; super.onDestroy() }
    private fun handleLink(intent: Intent?) {
        intent?.data?.let { if (it.scheme == "https" && it.host == "nurb.app" && it.path == "/pair") ui.pairing = Ui.Pairing(it.toString(), connectNow = false) }
    }
}
