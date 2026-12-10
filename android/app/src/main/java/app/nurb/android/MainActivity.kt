package app.nurb.android

import android.app.Activity
import android.app.AlertDialog
import android.content.ClipData
import android.content.Intent
import android.content.res.Configuration
import android.graphics.*
import android.graphics.drawable.GradientDrawable
import android.media.ExifInterface
import android.os.Build
import android.os.Bundle
import android.text.InputType
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.style.*
import android.view.*
import android.view.inputmethod.InputMethodManager
import android.widget.*
import android.window.OnBackInvokedDispatcher
import androidx.core.content.FileProvider
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning
import app.nurb.android.model.*
import app.nurb.android.viewer.PartViewer
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.concurrent.CompletableFuture

/** Native Android screens; CAD and AI work stays on the paired computer. */
class MainActivity : Activity() {
    private lateinit var model: NurbModel
    private lateinit var body: FrameLayout
    private lateinit var statusView: TextView
    private lateinit var titleView: TextView
    private lateinit var computerButton: Button
    private var screen = ""
    private var libraryStamp = ""
    private var conversationStamp = ""
    private var displayedBlob: String? = null
    private var activeBlob: String? = null
    private var viewer: PartViewer? = null
    private var stageNotice: TextView? = null
    private var subtitle: TextView? = null
    private var chatContent: LinearLayout? = null
    private var chatScroll: ScrollView? = null
    private var libraryContent: LinearLayout? = null
    private var composer: EditText? = null
    private var sendButton: Button? = null
    private var photoButton: Button? = null
    private var exportButton: Button? = null
    private var slicerButton: Button? = null
    private var attachmentNote: TextView? = null
    private var resumed = false
    private var rendering = false
    private var libraryLimit = 60
    private var font: Typeface? = null
    private val dark get() = resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
    private val ground get() = color(if (dark) "#121821" else "#ffffff")
    private val raised get() = color(if (dark) "#1c2532" else "#eef2f8")
    private val ink get() = color(if (dark) "#eef2f8" else "#121821")
    private val muted get() = color(if (dark) "#adb8c7" else "#64707f")
    private val accent = Color.rgb(255, 82, 48)
    private val accentText get() = color(if (dark) "#ff866d" else "#d6380e")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        model = (lastNonConfigurationInstance as? NurbModel) ?: NurbModel(applicationContext)
        font = runCatching { Typeface.createFromAsset(assets, "fonts/InstrumentSans-Variable.ttf") }.getOrNull()
        model.changed = { render() }; model.notice = { showError(it) }
        buildFrame()
        if (Build.VERSION.SDK_INT >= 33) onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT) { navigateBack() }
        render()
        if (savedInstanceState == null) handleLink(intent)
    }
    override fun onRetainNonConfigurationInstance(): Any = model
    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); setIntent(intent); handleLink(intent) }
    override fun onStart() { super.onStart(); model.foreground() }
    override fun onResume() { super.onResume(); resumed = true; viewer?.onResume() }
    override fun onPause() { composer?.let { model.draft = it.text.toString() }; resumed = false; viewer?.onPause(); super.onPause() }
    override fun onStop() { if (!isChangingConfigurations) model.background(); super.onStop() }
    override fun onDestroy() { model.changed = null; model.notice = null; if (!isChangingConfigurations) model.close(); super.onDestroy() }
    @Deprecated("Legacy system back on API 28 to 32")
    override fun onBackPressed() = navigateBack()
    private fun navigateBack() { when { model.chat != null -> leaveConversation(); model.demo -> model.leaveDemo(); else -> finish() } }
    private fun handleLink(intent: Intent?) { intent?.data?.let { if (it.scheme == "https" && it.host == "nurb.app" && it.path == "/pair") showPairing(it.toString()) } }

    private fun buildFrame() {
        val frame = column().apply { setBackgroundColor(ground) }
        frame.setOnApplyWindowInsetsListener { view, insets ->
            if (Build.VERSION.SDK_INT >= 30) {
                val bars = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime())
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            } else {
                @Suppress("DEPRECATION")
                view.setPadding(insets.systemWindowInsetLeft, insets.systemWindowInsetTop, insets.systemWindowInsetRight, insets.systemWindowInsetBottom)
            }
            insets
        }
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = if (dark) 0 else View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        val header = row().apply { setPadding(dp(16), dp(6), dp(12), 0); gravity = Gravity.CENTER_VERTICAL }
        titleView = text("nurb", 27f, bold = true).apply { gravity = Gravity.CENTER_VERTICAL }
        header.addView(titleView, LinearLayout.LayoutParams(0, dp(56), 1f))
        computerButton = button("Computer", false) { showComputer() }; header.addView(computerButton); frame.addView(header)
        statusView = text("", 13f, muted).apply { setPadding(dp(18), 0, dp(18), dp(12)); accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE }
        frame.addView(statusView)
        body = FrameLayout(this); frame.addView(body, LinearLayout.LayoutParams(-1, 0, 1f))
        setContentView(frame); frame.requestApplyInsets()
    }
    private fun render() {
        if (isFinishing || rendering) return
        rendering = true
        try {
            val route = when { model.chat != null -> "chat:${model.chat}:${model.demo}:${model.surfaceRevision}"; model.demo || model.paired -> "library:${model.demo}"; else -> "welcome" }
            statusView.text = model.status; computerButton.text = if (model.demo) "Connect" else "Computer"
            if (screen != route) {
                viewer?.onPause(); viewer = null; composer = null; chatContent = null; displayedBlob = null; activeBlob = null
                libraryStamp = ""; conversationStamp = ""; body.removeAllViews(); screen = route
                when { route == "welcome" -> buildWelcome(); route.startsWith("library") -> buildLibrary(); else -> buildPart() }
            }
            if (route.startsWith("library")) updateLibrary()
            if (route.startsWith("chat")) updatePart()
        } finally { rendering = false }
    }
    private fun buildWelcome() {
        titleView.text = "nurb"; titleView.textSize = 27f
        val content = column().apply { setPadding(dp(24), dp(8), dp(24), dp(24)) }
        content.addView(ImageView(this).apply {
            scaleType = ImageView.ScaleType.FIT_CENTER; contentDescription = "A desk headphone hook designed with nurb"
            setImageBitmap(assets.open("demo/blobs/desk_headphone_hook.png").use(BitmapFactory::decodeStream))
            background = rounded(color(if (dark) "#1c2b3b" else "#e5f0fb"), 16)
        }, LinearLayout.LayoutParams(-1, dp(220)))
        content.addView(text("A part starts with\nan idea.", 34f, bold = true).margins(top = 22))
        content.addView(text("Describe what you want to print. Your computer designs it, and your phone keeps the conversation and the part in view.", 17f, muted).margins(top = 12, bottom = 22))
        content.addView(button("Connect your computer") { scanPairing() }, LinearLayout.LayoutParams(-1, dp(52)))
        content.addView(button("Explore example parts", false) { model.startDemo() }.margins(top = 10))
        content.addView(text("Open nurb on your computer, then Settings › Phones. Your computer runs the CAD tools and your chosen AI.", 14f, muted).margins(top = 18))
        body.addView(scroll(content), FrameLayout.LayoutParams(-1, -1))
    }
    private fun buildLibrary() {
        titleView.text = if (model.demo) "Example parts" else "Your parts"; titleView.textSize = 27f
        libraryContent = column().apply { setPadding(dp(18), 0, dp(18), dp(20)) }
        body.addView(scroll(libraryContent!!), FrameLayout.LayoutParams(-1, -1))
    }
    private fun updateLibrary() {
        val signature = model.parts.toString() + model.ready + model.outbox.saved() + model.demo + libraryLimit
        if (signature == libraryStamp) return
        libraryStamp = signature
        val content = libraryContent ?: return; content.removeAllViews()
        if (!model.demo) {
            content.addView(button("+  New part") { model.newConversation() }.apply { isEnabled = model.supports("chat.send") }, LinearLayout.LayoutParams(-1, dp(52)))
            if (!model.ready) content.addView(button("Reconnect", false) { model.retryConnection() })
        } else content.addView(text("These parts and conversations were made with nurb. Open one and turn it around.", 15f, muted).margins(bottom = 16))
        if (!model.demo && model.outbox.messages.isNotEmpty()) {
            content.addView(text("Messages on this phone", 17f, bold = true).margins(top = 18, bottom = 8))
            model.outbox.messages.groupBy { it.chat }.values.forEach { items ->
                content.addView(button(items.first().text.take(70), false) { model.resumeMessage(items.first()) }.margins(bottom = 6))
            }
        }
        if (model.parts.isEmpty()) {
            content.addView(text(if (model.ready) "What would you like to make?" else "Your parts will appear when your computer connects.", 23f, bold = true).margins(top = 36, bottom = 8))
            content.addView(text("Try a hook, a label, or an adapter for something that does not quite fit.", 16f, muted))
        }
        val visible = model.parts.filter { it.assembly == null }
        var project = ""
        visible.take(libraryLimit).forEach { part ->
            if (part.folder && part.projectId != project) { content.addView(text(part.projectName, 17f, bold = true).margins(top = 18, bottom = 6)); project = part.projectId }
            val card = column().apply {
                setPadding(dp(16), dp(10), dp(16), dp(16)); background = rounded(raised, 14); isClickable = true; isFocusable = true
                contentDescription = "${part.name}. ${part.headline}. ${part.size}. Open part."; setOnClickListener { model.openPart(part) }
            }
            part.picture?.let { name ->
                val image = ImageView(this).apply { scaleType = ImageView.ScaleType.FIT_CENTER; importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO }
                card.addView(image, LinearLayout.LayoutParams(-1, dp(170)))
                model.loadBlob(name).thenApplyAsync { bytes ->
                    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                    BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
                    val options = BitmapFactory.Options().apply { inSampleSize = 1; while (maxOf(bounds.outWidth, bounds.outHeight) / inSampleSize > 512) inSampleSize *= 2 }
                    BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
                }.whenComplete { bitmap, failure -> if (failure == null) runOnUiThread { if (!isDestroyed) image.setImageBitmap(bitmap) } }
            }
            card.addView(text(part.name, 21f, bold = true).margins(top = 8)); card.addView(text(part.size.ifEmpty { part.headline }, 14f, muted).margins(top = 5))
            if (part.size.isNotEmpty() && part.verdict != "pass") card.addView(text(part.headline, 14f, muted).margins(top = 4))
            content.addView(card, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })
        }
        if (visible.size > libraryLimit) content.addView(button("Show more parts", false) { libraryLimit += 60; render() }.margins(top = 12))
    }
    private fun buildPart() {
        val whole = column()
        val navigation = row().apply { setPadding(dp(10), 0, dp(10), 0); gravity = Gravity.CENTER_VERTICAL }
        navigation.addView(button("‹ Parts", false) { leaveConversation() })
        subtitle = text("", 13f, muted).apply { gravity = Gravity.END or Gravity.CENTER_VERTICAL }
        navigation.addView(subtitle, LinearLayout.LayoutParams(0, -2, 1f)); whole.addView(navigation)
        val wide = resources.configuration.screenWidthDp >= 700
        val split = LinearLayout(this).apply { orientation = if (wide) LinearLayout.HORIZONTAL else LinearLayout.VERTICAL }
        whole.addView(split, LinearLayout.LayoutParams(-1, 0, 1f))
        val partArea = column(); val stage = FrameLayout(this)
        viewer = PartViewer(this).also { stage.addView(it, FrameLayout.LayoutParams(-1, -1)); if (resumed) it.onResume() }
        stageNotice = text("The part will appear here as it is made.", 16f, muted).apply { setPadding(dp(24), dp(24), dp(24), dp(24)); gravity = Gravity.CENTER }
        stage.addView(stageNotice, FrameLayout.LayoutParams(-1, -1)); partArea.addView(stage, LinearLayout.LayoutParams(-1, 0, 1f))
        val tools = row().apply { gravity = Gravity.CENTER_VERTICAL; setPadding(dp(8), 0, dp(8), 0) }
        tools.addView(button("Reset view", false) { viewer?.resetView() }, LinearLayout.LayoutParams(0, dp(48), 1f))
        exportButton = button("Save 3MF", false) { exportPart() }; tools.addView(exportButton, LinearLayout.LayoutParams(0, dp(48), 1f))
        slicerButton = button("Open in slicer", false) { model.selectedPartId?.let { id -> model.command("part.open", json("part" to id)) { Toast.makeText(this, "Opened in ${it.optString("app", "your slicer")}", Toast.LENGTH_LONG).show() } } }
        tools.addView(slicerButton, LinearLayout.LayoutParams(0, dp(48), 1f)); partArea.addView(tools)
        val conversation = column().apply { setBackgroundColor(ground) }
        chatContent = column().apply { setPadding(dp(16), dp(10), dp(16), dp(12)) }; chatScroll = scroll(chatContent!!)
        conversation.addView(chatScroll, LinearLayout.LayoutParams(-1, 0, 1f))
        if (model.demo) conversation.addView(button("Connect to make your own", false) { scanPairing() }, LinearLayout.LayoutParams(-1, dp(52))) else {
            val compose = column().apply { setPadding(dp(12), dp(6), dp(12), dp(10)); background = rounded(raised, 12) }
            attachmentNote = text("", 13f, muted).apply { setOnClickListener { model.clearPhotos() } }; compose.addView(attachmentNote)
            composer = EditText(this).apply {
                hint = "Describe what you want to print…"; setText(model.draft); setTextColor(ink); setHintTextColor(muted); typeface = font; textSize = 16f
                minLines = 1; maxLines = 4; inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
                setPadding(dp(8), dp(8), dp(8), dp(8)); background = null
                addTextChangedListener(object : android.text.TextWatcher {
                    override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
                    override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) { model.draft = s.toString() }
                    override fun afterTextChanged(s: android.text.Editable?) = Unit
                })
            }
            compose.addView(composer, LinearLayout.LayoutParams(-1, -2))
            val actions = row().apply { gravity = Gravity.END or Gravity.CENTER_VERTICAL }
            photoButton = button("Add photo", false) { pickPhoto() }; actions.addView(photoButton, LinearLayout.LayoutParams(0, dp(48), 1f))
            sendButton = button("Send") { sendMessage() }; actions.addView(sendButton, LinearLayout.LayoutParams(dp(104), dp(48)))
            compose.addView(actions); conversation.addView(compose)
        }
        if (wide) { split.addView(partArea, LinearLayout.LayoutParams(0, -1, 1.05f)); split.addView(conversation, LinearLayout.LayoutParams(0, -1, 1f)) }
        else { split.addView(partArea, LinearLayout.LayoutParams(-1, 0, .9f)); split.addView(conversation, LinearLayout.LayoutParams(-1, 0, 1.1f)) }
        body.addView(whole, FrameLayout.LayoutParams(-1, -1))
    }
    private fun updatePart() {
        val part = model.selectedPart
        titleView.text = part?.name ?: "New part"; titleView.textSize = 21f; titleView.maxLines = 2; subtitle?.text = part?.size ?: ""
        sendButton?.isEnabled = model.supports("chat.send") && model.agent != null && model.waitingPhotos == 0
        photoButton?.isEnabled = model.supports("photo.begin") && model.photos.size + model.waitingPhotos < 3
        exportButton?.isEnabled = part?.glb != null && model.supports("part.file")
        slicerButton?.visibility = if (model.detail?.stringOrNull("slicer") != null) View.VISIBLE else View.GONE; slicerButton?.isEnabled = model.supports("part.open")
        attachmentNote?.text = when {
            model.waitingPhotos > 0 -> if (model.ready) "Sending photo… · tap to cancel" else "Photo waiting for your computer · tap to remove"
            model.photos.isNotEmpty() -> "${model.photos.size} photo${if (model.photos.size == 1) "" else "s"} attached · tap to remove"
            else -> ""
        }
        attachmentNote?.visibility = if (model.photos.isEmpty() && model.waitingPhotos == 0) View.GONE else View.VISIBLE
        if (composer?.text?.toString() != model.draft) composer?.setText(model.draft)
        val blob = part?.glb
        if (blob != null && blob != displayedBlob && blob != activeBlob) {
            val target = viewer; activeBlob = blob; stageNotice?.text = "Opening the part…"; stageNotice?.visibility = View.VISIBLE
            model.loadBlob(blob).thenAcceptAsync { target?.load(it) }.whenComplete { _, failure -> runOnUiThread {
                if (viewer !== target || activeBlob != blob || isDestroyed) return@runOnUiThread
                activeBlob = null
                if (failure == null) { displayedBlob = blob; stageNotice?.visibility = View.GONE }
                else { stageNotice?.text = NurbModel.errorText(failure); stageNotice?.setOnClickListener { displayedBlob = null; render() } }
            } }
        }
        updateConversation()
    }
    private fun updateConversation() {
        val content = chatContent ?: return; val id = model.chat ?: return; val now = model.chatNow; val history = model.history; val pending = model.outbox.forChat(id)
        val signature = history.toString() + now.toString() + pending.toString() + model.ready + model.detail.toString()
        if (signature == conversationStamp) return
        conversationStamp = signature
        val bottom = chatScroll?.let { it.getChildAt(0).height - it.height - it.scrollY < dp(80) } ?: true
        content.removeAllViews()
        model.selectedPart?.let { content.addView(text(it.headline, 17f, bold = true).margins(bottom = 10)) }
        model.detail?.optJSONArray("findings")?.objects()?.forEach {
            content.addView(text("${it.optString("label", "Check")}: ${it.optString("message")}", 14f, if (it.optString("severity") == "fail") accentText else muted).margins(bottom = 8))
        }
        val rows = history.optJSONArray("rows")?.objects() ?: emptyList()
        rows.forEach { item ->
            item.stringOrNull("text")?.let { message(content, if (item.optBoolean("mine")) "You" else (item.stringOrNull("agent") ?: speaker), it, item.optBoolean("mine")) }
            item.optJSONObject("plan")?.stringOrNull("summary")?.let { content.addView(text("The plan", 13f, accentText, true)); content.addView(text(it, 15f, muted).margins(bottom = 12)) }
            item.optJSONObject("size")?.let { content.addView(text("${it.optString("name")}: ${it.optDouble("mm")} mm", 14f, muted).margins(bottom = 8)) }
        }
        val known = rows.map { it.optString("id") }.toSet()
        now?.optJSONArray("said")?.objects()?.filter { it.optString("id") !in known }?.forEach { message(content, speaker, it.optString("text"), false) }
        now?.stringOrNull("text")?.let { message(content, speaker, it, false) }
        pending.forEach { item ->
            message(content, "You", item.text, true)
            content.addView(text(when { model.isSending(item) -> "Sending…"; item.state == "accepted" -> "Received by your computer"; item.state == "returned" -> "Waiting for you to send again"; else -> "Delivery not confirmed" }, 13f, muted))
            if (!model.isSending(item) && item.state != "accepted") content.addView(button("Send again", false) { model.retry(item) }.apply { isEnabled = model.ready })
        }
        now?.stringOrNull("trouble")?.let { content.addView(text(it, 15f, accentText).margins(top = 10, bottom = 8)); if (now.optBoolean("retry")) content.addView(button("Try again", false) { model.command("chat.retry", json("chat" to id)) }) }
        if (model.busy) { content.addView(text(now?.stringOrNull("doing") ?: "Your computer is working…", 14f, muted)); content.addView(button("Stop", false) { model.command("chat.stop", json("chat" to id)) }.apply { isEnabled = model.supports("chat.stop") }) }
        now?.optJSONArray("questions")?.objects()?.forEach { question ->
            content.addView(text(question.optString("title"), 17f, bold = true).margins(top = 16))
            question.optJSONArray("options")?.objects()?.forEach { option -> content.addView(button(option.optString("name"), false) {
                model.command("chat.answer", json("chat" to id, "question" to question.getInt("id"), "option" to (option.stringOrNull("option_id") ?: option.getString("optionId"))))
            }.apply { isEnabled = model.supports("chat.answer") }) }
        }
        history.optJSONArray("asks")?.objects()?.filter { it.optBoolean("open") }?.forEach { content.addView(sizeCard(it).margins(top = 16)) }
        if (rows.isEmpty() && pending.isEmpty() && now?.stringOrNull("text") == null) {
            content.addView(text("Tell your AI what you need.", 23f, bold = true).margins(top = 18, bottom = 8)); content.addView(text("Describe the part, what it should fit, and any sizes you know. You can attach a photo too.", 16f, muted))
        }
        if (bottom) chatScroll?.post { chatScroll?.fullScroll(View.FOCUS_DOWN) }
    }
    /** Who is answering, by the name the computer gives. JSON null must not read as the word "null". */
    private val speaker get() = model.agent?.stringOrNull("label") ?: "nurb"
    private fun message(parent: LinearLayout, who: String, words: String, mine: Boolean) {
        val bubble = column().apply { setPadding(dp(12), dp(10), dp(12), dp(12)); if (mine) background = rounded(raised, 12) }
        bubble.addView(text(who, 12f, if (mine) muted else accentText, true).margins(bottom = 4)); bubble.addView(text(words, 16f).apply { if (!mine) text = prose(words); setTextIsSelectable(true) })
        parent.addView(bubble, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(10) })
    }
    private fun sizeCard(ask: JSONObject): View {
        val card = column().apply { setPadding(dp(12), dp(12), dp(12), dp(12)); background = rounded(raised, 12) }
        card.addView(text(ask.optString("measure", ask.optString("name")), 18f, bold = true)); card.addView(text(ask.optString("why"), 14f, muted).margins(top = 5, bottom = 8))
        val inputs = row(); val size = EditText(this).apply { hint = "Size, for example 25.4"; setTextColor(ink); setHintTextColor(muted); inputType = InputType.TYPE_CLASS_TEXT; contentDescription = "Measured size" }
        inputs.addView(size, LinearLayout.LayoutParams(0, dp(52), 1f))
        val unit = Spinner(this).apply { adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, arrayOf("mm", "in")); setSelection(if (ask.optString("unit") == "in") 1 else 0); contentDescription = "Measurement unit" }
        inputs.addView(unit, LinearLayout.LayoutParams(dp(72), dp(52))); card.addView(inputs)
        val enabled = model.supports("chat.size") && !model.busy
        card.addView(button("Save size") { val value = size.text.toString().trim(); if (value.isEmpty()) size.error = "Enter a size first." else model.answerSize(ask, value, unit.selectedItem.toString()) }.apply { isEnabled = enabled })
        card.addView(button("I don’t know", false) { model.answerSize(ask, null, unit.selectedItem.toString()) }.apply { isEnabled = enabled })
        card.addView(button("Skip this question", false) { model.answerSize(ask, null, unit.selectedItem.toString(), true) }.apply { isEnabled = enabled })
        if (!enabled) card.addView(text(if (model.busy) "You can answer when your AI finishes this turn." else "Reconnect your computer to answer.", 13f, muted))
        return card
    }
    private fun sendMessage() {
        val agent = model.agent ?: return
        if (model.draft.isBlank()) { composer?.error = "Describe what you want to make."; return }
        val send = { model.send(); (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(composer?.windowToken, 0); Unit }
        if (model.hasConsent(agent)) send() else AlertDialog.Builder(this).setTitle("Send to ${(agent.stringOrNull("label") ?: "your AI")}?")
            .setMessage("Your messages, photos, and part context go through your computer to ${agent.optString("maker", "the AI provider")}. nurb uses the AI account signed in on your computer.")
            .setNegativeButton("Not now", null).setPositiveButton("Agree and send") { _, _ -> model.agree(agent); send() }.show()
    }
    private fun leaveConversation() {
        if (model.draft.isNotBlank() || model.photos.isNotEmpty() || model.waitingPhotos > 0) AlertDialog.Builder(this).setTitle("Leave this message?")
            .setMessage("The text and photos you have not sent will be cleared.").setNegativeButton("Keep writing", null).setPositiveButton("Leave") { _, _ -> model.showLibrary() }.show()
        else model.showLibrary()
    }
    private fun showComputer() {
        if (!model.paired || model.demo) { scanPairing(); return }
        AlertDialog.Builder(this).setTitle(model.client.computerName()).setMessage(model.status).setPositiveButton("Reconnect") { _, _ -> model.retryConnection() }
            .setNeutralButton("Disconnect") { _, _ -> AlertDialog.Builder(this).setTitle("Forget this computer?").setMessage("The pairing, saved parts, and messages on this phone will be removed. Your computer keeps its parts.")
                .setNegativeButton("Cancel", null).setPositiveButton("Forget") { _, _ -> model.forget() }.show() }.setNegativeButton("Close", null).show()
    }
    /** Google's scanner runs in Play services, so the app needs no camera permission. Without it, or on cancel, the link can still be pasted. */
    private fun scanPairing() {
        if (model.paired && !model.demo) { showPairing(); return }
        val options = GmsBarcodeScannerOptions.Builder().setBarcodeFormats(Barcode.FORMAT_QR_CODE).build()
        GmsBarcodeScanning.getClient(this, options).startScan()
            .addOnSuccessListener { showPairing(it.rawValue.orEmpty(), connectNow = true) }
            .addOnCanceledListener { showPairing() }
            .addOnFailureListener { showPairing() }
    }
    private fun showPairing(link: String = "", connectNow: Boolean = false) {
        if (model.paired) {
            if (model.demo && link.isEmpty()) { model.leaveDemo(); return }
            AlertDialog.Builder(this).setTitle("A computer is already connected").setMessage("Open Computer and forget the existing pairing before adding another computer.").setPositiveButton("OK", null).show(); return
        }
        val content = column().apply { setPadding(dp(24), dp(8), dp(24), dp(4)) }
        content.addView(text("On your computer, open nurb, then Settings › Phones › Add a phone. Scan the code, or copy the link and paste it here.", 16f).margins(bottom = 10))
        val input = EditText(this).apply {
            hint = "https://nurb.app/pair#…"; setText(link); setTextColor(ink); setHintTextColor(muted)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD; setSingleLine(false); maxLines = 4
            importantForAutofill = View.IMPORTANT_FOR_AUTOFILL_NO; contentDescription = "Pairing link"
        }
        content.addView(input, LinearLayout.LayoutParams(-1, -2)); content.addView(text("Pairing links expire after five minutes and can be used once.", 13f, muted).margins(top = 8))
        val dialog = AlertDialog.Builder(this).setTitle("Connect your computer").setView(content).setNegativeButton("Cancel", null).setNeutralButton("Scan code", null).setPositiveButton("Connect", null).create()
        dialog.setOnShowListener {
            dialog.getButton(AlertDialog.BUTTON_NEUTRAL).setOnClickListener { dialog.dismiss(); scanPairing() }
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                val value = input.text.toString().trim()
                if (value.isEmpty()) { input.error = "Paste the pairing link from your computer."; return@setOnClickListener }
                val connect = dialog.getButton(AlertDialog.BUTTON_POSITIVE); connect.isEnabled = false
                model.pair(value).whenComplete { _, failure -> runOnUiThread {
                    if (isDestroyed || !dialog.isShowing) return@runOnUiThread
                    connect.isEnabled = true
                    if (failure == null) { input.text.clear(); dialog.dismiss(); render() } else input.error = NurbModel.errorText(failure)
                } }
            }
            // The buttons only get their listeners here, so a scanned link connects from here too.
            if (connectNow && link.isNotEmpty()) dialog.getButton(AlertDialog.BUTTON_POSITIVE).performClick()
        }
        dialog.show()
    }
    private fun exportPart() {
        val id = model.selectedPartId ?: return
        exportButton?.isEnabled = false
        model.command("part.file", json("part" to id)) { result ->
            val filename = result.optString("name", "part.3mf").substringAfterLast('/').substringAfterLast('\\').replace(Regex("[^A-Za-z0-9_. -]"), "_").take(120).let { if (it.endsWith(".3mf", true)) it else "$it.3mf" }
            model.loadBlob(result.getString("blob")).thenApplyAsync { bytes -> File(File(cacheDir, "exports").apply { mkdirs() }, filename).apply { writeBytes(bytes) } }
                .whenComplete { file, failure -> runOnUiThread {
                    if (isDestroyed) return@runOnUiThread
                    exportButton?.isEnabled = model.supports("part.file")
                    if (failure != null) { showError(NurbModel.errorText(failure)); return@runOnUiThread }
                    val uri = FileProvider.getUriForFile(this, "$packageName.files", file)
                    val share = Intent(Intent.ACTION_SEND).apply { type = "model/3mf"; putExtra(Intent.EXTRA_STREAM, uri); clipData = ClipData.newRawUri("3MF part", uri); addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION) }
                    startActivity(Intent.createChooser(share, "Save or share the 3MF"))
                } }
        }
    }
    private fun pickPhoto() { startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).apply { type = "image/*"; addCategory(Intent.CATEGORY_OPENABLE) }, 31) }
    @Deprecated("Platform document picker does not require storage or camera permission")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != 31 || resultCode != RESULT_OK) return
        val uri = data?.data ?: return; val originalChat = model.chat
        CompletableFuture.supplyAsync {
            val dimensions = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, dimensions) }
            require(dimensions.outWidth > 0 && dimensions.outHeight > 0) { "This image could not be opened. Choose a JPEG or PNG photo." }
            var sample = 1; while (maxOf(dimensions.outWidth, dimensions.outHeight) / sample > 2048) sample *= 2
            var bitmap = contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample }) }
                ?: throw IllegalArgumentException("This photo could not be opened.")
            val orientation = runCatching { contentResolver.openInputStream(uri)?.use { ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL) } }.getOrNull() ?: ExifInterface.ORIENTATION_NORMAL
            val transform = Matrix()
            when (orientation) {
                ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> transform.setScale(-1f, 1f)
                ExifInterface.ORIENTATION_ROTATE_180 -> transform.setRotate(180f)
                ExifInterface.ORIENTATION_FLIP_VERTICAL -> transform.setScale(1f, -1f)
                ExifInterface.ORIENTATION_TRANSPOSE -> { transform.setRotate(90f); transform.postScale(-1f, 1f) }
                ExifInterface.ORIENTATION_ROTATE_90 -> transform.setRotate(90f)
                ExifInterface.ORIENTATION_TRANSVERSE -> { transform.setRotate(270f); transform.postScale(-1f, 1f) }
                ExifInterface.ORIENTATION_ROTATE_270 -> transform.setRotate(270f)
            }
            if (!transform.isIdentity) { val rotated = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, transform, true); if (rotated !== bitmap) bitmap.recycle(); bitmap = rotated }
            ByteArrayOutputStream().use { out -> bitmap.compress(Bitmap.CompressFormat.JPEG, 88, out); bitmap.recycle(); out.toByteArray() }
        }.whenComplete { bytes, failure -> runOnUiThread {
            if (isDestroyed) return@runOnUiThread
            if (failure != null) showError(NurbModel.errorText(failure)) else if (model.chat == originalChat && originalChat != null) model.attachPhoto(bytes)
        } }
    }
    private fun showError(message: String) { if (!isFinishing && !isDestroyed) Toast.makeText(this, message, Toast.LENGTH_LONG).show() }
    private fun column() = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    private fun row() = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    private fun scroll(child: View) = ScrollView(this).apply { isFillViewport = true; addView(child, ViewGroup.LayoutParams(-1, -2)) }
    /** An agent's Markdown as styled text: headings, lists, code, bold, italic and links. */
    private fun prose(words: String): CharSequence {
        val out = SpannableStringBuilder()
        fun styled(start: Int, vararg spans: Any) = spans.forEach { out.setSpan(it, start, out.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE) }
        fun inline(line: String) {
            var at = 0
            for (m in Prose.inline.findAll(line)) {
                out.append(line, at, m.range.first); at = m.range.last + 1
                val g = m.groupValues; val start = out.length
                when {
                    g[1].isNotEmpty() -> { out.append(g[1]); styled(start, TypefaceSpan("monospace"), BackgroundColorSpan(raised)) }
                    g[2].isNotEmpty() || g[3].isNotEmpty() -> { inline(g[2].ifEmpty { g[3] }); styled(start, StyleSpan(Typeface.BOLD)) }
                    g[4].isNotEmpty() -> { inline(g[4]); styled(start, URLSpan(g[5])) }
                    else -> { inline(g[6].ifEmpty { g[7] }); styled(start, StyleSpan(Typeface.ITALIC)) }
                }
            }
            out.append(line, at, line.length)
        }
        var last: Prose? = null
        for (block in Prose.read(words)) {
            if (out.isNotEmpty()) out.append(if (block is Prose.Item && last is Prose.Item) "\n" else "\n\n")
            val start = out.length
            when (block) {
                is Prose.Paragraph -> inline(block.text)
                is Prose.Heading -> { inline(block.text); styled(start, StyleSpan(Typeface.BOLD), RelativeSizeSpan(1.1f)) }
                is Prose.Item -> { out.append(block.mark).append("  "); inline(block.text); styled(start, LeadingMarginSpan.Standard(0, dp(18))) }
                is Prose.Code -> { out.append(block.text); styled(start, TypefaceSpan("monospace"), RelativeSizeSpan(0.9f), BackgroundColorSpan(raised)) }
            }
            last = block
        }
        return out
    }
    private fun text(words: String, size: Float, tint: Int = ink, bold: Boolean = false) = TextView(this).apply {
        text = words; textSize = size; setTextColor(tint); typeface = Typeface.create(font ?: Typeface.DEFAULT, if (bold) Typeface.BOLD else Typeface.NORMAL)
        setLineSpacing(dp(2).toFloat(), 1f); if (bold) isAccessibilityHeading = true
    }
    private fun button(label: String, primary: Boolean = true, action: () -> Unit) = Button(this).apply {
        text = label; isAllCaps = false; textSize = 15f; typeface = Typeface.create(font ?: Typeface.DEFAULT, Typeface.BOLD)
        setTextColor(if (primary) Color.WHITE else accentText); background = rounded(if (primary) accent else Color.TRANSPARENT, 10)
        minHeight = dp(48); minimumHeight = dp(48); setPadding(dp(14), dp(6), dp(14), dp(6)); setOnClickListener { action() }
    }
    private fun View.margins(top: Int = 0, bottom: Int = 0): View = apply { layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(top); bottomMargin = dp(bottom) } }
    private fun rounded(fill: Int, radius: Int) = GradientDrawable().apply { setColor(fill); cornerRadius = dp(radius).toFloat() }
    private fun dp(value: Int) = (value * resources.displayMetrics.density + .5f).toInt()
    private fun color(value: String) = Color.parseColor(value)
}
