package app.nurb.android

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import app.nurb.android.alerts.Alerts

/** Stands in for Google in a debug build: `adb shell am broadcast -n app.nurb.android/.TestAlerts --es kind print_finished --es ref <32 hex>`. Only adb may call it. */
class TestAlerts : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val said = intent.extras ?: return
        @Suppress("DEPRECATION")
        Alerts.show(context.applicationContext, said.keySet().associateWith { said.get(it).toString() })
    }
}
