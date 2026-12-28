package app.nurb.android

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import app.nurb.android.alerts.Alerts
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
        // --es relay ws://127.0.0.1:8787 --es stand_in <id>, for a relay and a Google that are both on the computer it is tested from.
        if (applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0) {
            // Kept, because a tapped alert starts the app without them.
            val kept = getSharedPreferences("debug", MODE_PRIVATE)
            for (name in listOf("relay", "stand_in")) intent.getStringExtra(name)?.let { kept.edit().putString(name, it).commit() }
            kept.getString("relay", null)?.let { app.nurb.android.link.CompanionClient.relay = it }
            Alerts.stand = kept.getString("stand_in", null)
        }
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
    override fun onStart() { super.onStart(); Alerts.refresh(applicationContext); ui.model.foreground() }
    override fun onStop() { if (!isChangingConfigurations) ui.model.background(); super.onStop() }
    override fun onDestroy() { if (!isChangingConfigurations) { ui.detach(); ui.model.close() }; super.onDestroy() }
    private fun handleLink(intent: Intent?) {
        intent?.getStringExtra(Alerts.ABOUT)?.let { ui.model.alertTapped(it) }
        intent?.data?.let { if (it.scheme == "https" && it.host == "nurb.app" && it.path == "/pair") ui.pairing = Ui.Pairing(it.toString(), connectNow = false) }
    }
}
