package app.nurb.android

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import app.nurb.android.model.PendingMessage
import androidx.test.platform.app.InstrumentationRegistry
import app.nurb.android.model.NurbModel
import app.nurb.android.ui.App
import app.nurb.android.ui.NurbTheme
import app.nurb.android.ui.Ui
import org.junit.After
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Rule
import org.junit.Test

class ConversationTest {
    @get:Rule val rule = createComposeRule()

    private val model = NurbModel(InstrumentationRegistry.getInstrumentation().targetContext)
    @After fun close() = model.close()

    @Test fun sendingReturnsToTheBottomAndRepliesRespectScrolling() {
        val message = PendingMessage("sent", "chat", "Make it taller", "agent", false, null)
        val rows = JSONArray()
        fun append(text: String, mine: Boolean = false) {
            rows.put(JSONObject().put("id", rows.length()).put("text", text).put("mine", mine))
        }
        repeat(40) { append("Message $it") }
        val ui = Ui(model)
        model.resumeMessage(message)
        model.history.put("rows", rows)
        rule.setContent { NurbTheme { App(ui) } }
        rule.onNode(hasScrollToIndexAction()).performScrollToIndex(25)
        rule.onNodeWithText("Message 39").assertIsNotDisplayed()
        rule.runOnIdle {
            model.outbox.messages.add(message)
            ui.tick++
        }
        rule.onNodeWithText(message.text).assertIsDisplayed()
        rule.onNodeWithText("Waiting for your computer").assertIsDisplayed()
        rule.runOnIdle {
            model.outbox.messages.remove(message)
            append(message.text, mine = true)
            ui.tick++
        }
        rule.onNodeWithText(message.text).assertIsDisplayed()
        rule.runOnIdle { append("Updated"); ui.tick++ }
        rule.onNodeWithText("Updated").assertIsDisplayed()
        rule.onNode(hasScrollToIndexAction()).performScrollToIndex(25)
        rule.runOnIdle { append("Finished"); ui.tick++ }
        rule.onNodeWithText("Finished").assertIsNotDisplayed()
    }
}
