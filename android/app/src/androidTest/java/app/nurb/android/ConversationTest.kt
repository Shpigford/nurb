package app.nurb.android

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.platform.app.InstrumentationRegistry
import app.nurb.android.model.NurbModel
import app.nurb.android.model.PendingMessage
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

    private val message = PendingMessage("sent", "chat", "Make it taller", "agent", false, null)
    private val rows = JSONArray()
    private val ui = Ui(model)

    private fun append(text: String, mine: Boolean = false) {
        rows.put(JSONObject().put("id", rows.length()).put("text", text).put("mine", mine))
    }

    private fun openChat() {
        repeat(40) { append("Message $it") }
        model.resumeMessage(message)
        model.history.put("rows", rows)
        rule.setContent { NurbTheme { App(ui) } }
    }

    @Test fun reconcilingTheLatestSendKeepsTheReaderInPlace() {
        val older = message.copy(id = "older", text = "Still waiting")
        model.outbox.messages.addAll(listOf(older, message))
        openChat()
        rule.onNode(hasScrollToIndexAction()).performScrollToIndex(25)
        rule.onNodeWithText("Message 17").assertIsDisplayed()
        rule.runOnIdle {
            rows.put(JSONObject().put("id", message.id).put("text", message.text).put("mine", true))
            model.outbox.reconcile(message.chat, model.history)
            ui.tick++
        }
        rule.onNodeWithText("Message 17").assertIsDisplayed()
        rule.onNodeWithText(older.text).assertIsNotDisplayed()
    }

    @Test fun sendingShowsDeliveryStatusWithOpenMeasurements() {
        openChat()
        val asks = JSONArray()
        repeat(3) { asks.put(JSONObject().put("id", it).put("open", true).put("measure", "Width $it")) }
        rule.runOnIdle { model.history.put("asks", asks); ui.tick++ }
        rule.onNode(hasScrollToIndexAction()).performScrollToIndex(25)
        rule.runOnIdle { model.outbox.messages.add(message); ui.tick++ }
        rule.onNodeWithText(message.text).assertIsDisplayed()
        rule.onNodeWithText("Waiting for your computer", substring = true).assertIsDisplayed()
    }

    @Test fun sendingReturnsToTheBottomAndRepliesRespectScrolling() {
        openChat()
        rule.onNode(hasScrollToIndexAction()).performScrollToIndex(25)
        rule.onNodeWithText("Message 39").assertIsNotDisplayed()
        rule.runOnIdle {
            model.outbox.messages.add(message)
            ui.tick++
        }
        rule.onNodeWithText(message.text).assertIsDisplayed()
        rule.onNodeWithText("Waiting for your computer", substring = true).assertIsDisplayed()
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

    @Test fun aHandEditIsNobodysWordsAndTheNextReplyIsNamed() {
        rows.put(JSONObject().put("id", "a").put("text", "You added a 4 mm hole on the top.").put("mine", false).put("agent", "You"))
        rows.put(JSONObject().put("id", "b").put("text", "The hole is clear of the edge.").put("mine", false).put("agent", "Claude"))
        model.resumeMessage(message)
        model.history.put("rows", rows)
        rule.setContent { NurbTheme { App(ui) } }
        rule.onNodeWithText("You added a 4 mm hole on the top.").assertIsDisplayed()
        rule.onNodeWithText("You").assertDoesNotExist()
        rule.onNodeWithText("nurb").assertIsDisplayed()
        rule.onNodeWithText("Claude").assertDoesNotExist()
    }

    @Test fun aPartFromTheLibraryShowsItsRequest() {
        rows.put(JSONObject().put("id", "a").put("text", "Make a cable clip").put("mine", true).put("from_library", true))
        rows.put(JSONObject().put("id", "b").put("text", "It is ready.").put("mine", false).put("agent", "Claude").put("from_library", true))
        model.resumeMessage(message)
        model.history.put("rows", rows)
        rule.setContent { NurbTheme { App(ui) } }
        rule.onNodeWithText("Make a cable clip").assertIsDisplayed()
        rule.onNodeWithText("From library chat").assertIsDisplayed()
        rule.onNodeWithText("nurb · From library chat").assertIsDisplayed()
    }
}
