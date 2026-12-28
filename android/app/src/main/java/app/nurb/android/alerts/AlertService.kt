package app.nurb.android.alerts

import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

/** Where Google hands over an alert, also when nurb isn't open. */
class AlertService : FirebaseMessagingService() {
    override fun onRegistered(id: String) = Alerts.registered(id)
    override fun onMessageReceived(message: RemoteMessage) = Alerts.show(applicationContext, message.data)
}
