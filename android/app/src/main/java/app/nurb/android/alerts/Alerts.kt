package app.nurb.android.alerts

import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.Looper
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import app.nurb.android.MainActivity
import app.nurb.android.R
import com.google.firebase.FirebaseApp
import com.google.firebase.installations.FirebaseInstallations
import com.google.firebase.messaging.FirebaseMessaging
import java.security.MessageDigest

/**
 * Alerts for a part or a print nobody is looking at. The computer says when, the relay hands it to Google as a kind and a
 * scrambled number, and the words are written here. Google hears of this phone only once the person asked for alerts.
 */
object Alerts {
    enum class Answer { UNASKED, YES, NO }

    private const val CHANNEL = "parts-and-prints"
    private const val THINGS = "things"
    private val main by lazy { Handler(Looper.getMainLooper()) }
    /** What Google calls this app on this phone, once it is known. */
    @Volatile var id: String? = null
        private set
    /** Called on the main thread when the answer or the id changed. */
    var changed: (() -> Unit)? = null
    /** What is on the screen now. It needs no alert. */
    @Volatile var showing: Set<String> = emptySet()

    private fun saved(context: Context) = context.getSharedPreferences("alerts", Context.MODE_PRIVATE)
    /** This build can have alerts: it carries the numbers of a Firebase project, or a test stands in for Google. */
    fun possible(context: Context) = stand != null || FirebaseApp.getApps(context).isNotEmpty()

    /** What the person said, and what Android's own settings say since. */
    fun answer(context: Context): Answer = when {
        !saved(context).getBoolean("asked", false) -> Answer.UNASKED
        NotificationManagerCompat.from(context).areNotificationsEnabled() && open(context, CHANNEL) -> Answer.YES
        else -> Answer.NO
    }
    /** The same for messages from things, which Android lets a person turn off apart. */
    fun thingsAnswer(context: Context): Answer = when {
        !saved(context).getBoolean("asked", false) -> Answer.UNASKED
        NotificationManagerCompat.from(context).areNotificationsEnabled() && open(context, THINGS) -> Answer.YES
        else -> Answer.NO
    }
    private fun open(context: Context, channel: String) = context.getSystemService(NotificationManager::class.java).getNotificationChannel(channel)?.importance != NotificationManager.IMPORTANCE_NONE

    fun answered(context: Context) {
        saved(context).edit().putBoolean("asked", true).apply()
        refresh(context)
    }

    /** Every time the app comes to the front, because Google may have changed the id and the person the settings. */
    fun refresh(context: Context) {
        channels(context)
        if (possible(context) && (answer(context) == Answer.YES || thingsAnswer(context) == Answer.YES)) stand?.let { registered(it) } ?: FirebaseMessaging.getInstance().register()
        changed?.invoke()
    }

    /**
     * Takes the id back and has Google delete it, so a computer this phone left can't reach it. Google goes on taking alerts
     * for a deleted id for a while, so until the phone has a computer again it shows none that still come.
     */
    fun leave(context: Context) {
        saved(context).edit().putBoolean("left", true).apply()
        if (id != null && stand == null) FirebaseMessaging.getInstance().unregister().addOnCompleteListener { FirebaseInstallations.getInstance().delete() }
        id = null
        NotificationManagerCompat.from(context).cancelAll()
    }

    fun registered(id: String) { main.post { if (this.id != id) { this.id = id; changed?.invoke() } } }

    /** A computer has this phone's id now, so its alerts are wanted. */
    fun told(context: Context) = saved(context).edit().putBoolean("left", false).apply()

    /** What an alert calls a part or a conversation. The computer works out the same. */
    fun ref(id: String): String = MessageDigest.getInstance("SHA-256").digest("nurb-alert-1$id".toByteArray()).take(16).joinToString("") { "%02x".format(it) }

    /** The title and the line under it, or null for a kind this version doesn't know. The same as on an iPhone. */
    fun words(kind: String?): Pair<String, String>? = when (kind) {
        "ready" -> "Your part is ready" to "Open nurb to look at it."
        "question" -> "Your part needs an answer from you" to "Open nurb to answer, and it goes on."
        "reply" -> "There is a reply for you" to "Open nurb to read it."
        "failed" -> "Your part is not finished" to "Something stopped it. Open nurb to see what."
        "print_finished" -> "Your print finished" to "Open nurb to see your printers."
        "print_stopped" -> "Your print stopped" to "Check your printer before trying again."
        else -> null
    }

    /** Shows what came from Google. Everything in it is a kind or a number, and anything else is dropped. */
    @SuppressLint("MissingPermission") // answer() asks Android whether it may.
    fun show(context: Context, said: Map<String, String>) {
        if (saved(context).getBoolean("left", false)) return
        if (said["kind"]?.startsWith("thing_") == true) return showThing(context, said)
        val (title, body) = words(said["kind"]) ?: return
        val ref = said["ref"]?.takeIf { it.length == 32 && it.all { c -> c in '0'..'9' || c in 'a'..'f' } } ?: return
        if (answer(context) != Answer.YES || ref in showing) return
        // A later word about the same part takes the place of the one before it.
        post(context, CHANNEL, ref, title, body, if (said["kind"]!!.startsWith("print_")) LIBRARY else ref)
    }

    /** A message from something this phone said yes to. One it stopped is not shown, even when it was on its way already. */
    @SuppressLint("MissingPermission")
    private fun showThing(context: Context, said: Map<String, String>) {
        val things = Things.of(context)
        val one = things.find(said["thing"] ?: return) ?: return
        val at = said["at"]?.toLongOrNull()?.times(1000)?.takeIf { it > 0 } ?: return
        val (title, body) = Things.words(one, said) { moment(context, it) } ?: return
        // For silence the moment is when it last spoke, and in the list it stands when that was noticed.
        things.heard(one.thing.id, Said(body, if (said["kind"] == "thing_quiet") System.currentTimeMillis() else at))
        if (thingsAnswer(context) != Answer.YES) return
        val state = said["kind"] == "thing_quiet" || said["kind"] == "thing_back"
        post(context, THINGS, "${one.thing.id}-${if (state) "state" else said["say"] ?: "test"}", title, body, THING + one.thing.id, at.takeIf { !state })
    }

    @SuppressLint("MissingPermission")
    private fun post(context: Context, channel: String, tag: String, title: String, body: String, about: String, at: Long? = null) {
        channels(context)
        val open = Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP).putExtra(ABOUT, about)
        val alert = NotificationCompat.Builder(context, channel).setSmallIcon(R.drawable.ic_alert).setColor(0xFFD9380F.toInt())
            .setContentTitle(title).setContentText(body).setStyle(NotificationCompat.BigTextStyle().bigText(body)).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(context, tag.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
        at?.let { alert.setWhen(it).setShowWhen(true) }
        NotificationManagerCompat.from(context).notify(tag, 0, alert.build())
    }

    /** "18:04", and the day before it when that isn't today. */
    fun moment(context: Context, at: Long): String {
        val time = android.text.format.DateFormat.getTimeFormat(context).format(java.util.Date(at))
        return if (android.text.format.DateUtils.isToday(at)) time else "${day(at)}, $time"
    }
    fun day(at: Long): String = when {
        android.text.format.DateUtils.isToday(at) -> "Today"
        android.text.format.DateUtils.isToday(at + 86_400_000) -> "Yesterday"
        else -> java.text.SimpleDateFormat(if (System.currentTimeMillis() - at < 6 * 86_400_000L) "EEEE" else "MMMM d", java.util.Locale.ENGLISH).format(java.util.Date(at))
    }

    /** Takes away the alerts about something that is on the screen now. */
    fun clear(context: Context, refs: Set<String>) = refs.forEach { NotificationManagerCompat.from(context).cancel(it, 0) }

    private fun channels(context: Context) = context.getSystemService(NotificationManager::class.java).createNotificationChannels(listOf(
        NotificationChannel(CHANNEL, "Parts and prints", NotificationManager.IMPORTANCE_DEFAULT),
        // A warm freezer should be heard.
        NotificationChannel(THINGS, "Messages from your things", NotificationManager.IMPORTANCE_HIGH)))

    /** Android's own page for this app's alerts. */
    fun settings(context: Context): Intent = Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, context.packageName)

    val asks = Build.VERSION.SDK_INT >= 33
    const val ABOUT = "about"
    const val LIBRARY = "library"
    const val THING = "thing:"
    /** An id that stands in for Google's, set only by the debug build's test door. */
    @Volatile var stand: String? = null
}
