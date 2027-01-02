package app.nurb.android.model

import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class CompanionModelTest {
    @Test fun printerNumbersOnlyDescribeAnActiveJob() {
        val row = JSONObject("""{"id":"a","name":"Studio","status":{"state":"printing","percent":62,"minutes_left":40}}""")
        assertEquals("Printing · 62% · 40 min left", Printer.read(row)?.words)
        assertEquals(62, Printer.read(row)?.progress)
        row.getJSONObject("status").put("state", "not_reachable")
        assertEquals("Not reachable", Printer.read(row)?.words)
        assertNull(Printer.read(row)?.progress)
        assertNull(Printer.read(row.put("status", JSONObject.NULL)))
    }

    private fun pending(state: String = "waiting") = PendingMessage("1".repeat(32), "2".repeat(32), "Make this hook wider", "claude", false, "3".repeat(32), state = state)
    @Test fun aCardShowsWhatTheComputerSaysAndAnOlderOneSaysNothing() {
        fun row(id: String, more: String = "") = """{"id":"$id","name":"$id","slug":"$id","project":{"id":"a","name":"Wall","folder":true},"state":"built","verdict":"pass"$more}"""
        val said = JSONObject("""{"parts":[${row("holder", ""","assembly":"scene","needs":"Needs 2 pins"""")},${row("lid", ""","assembly":"box"""")},${row("scene")}],
            "projects":[{"id":"a","main":["scene"],"system":{"members":["holder"],"picture":"w","picture_dark":"d"}},{"id":"b","main":["x"],"system":null}]}""")
        val faces = Face.library(said)
        assertEquals(Face(listOf("scene"), listOf("holder"), "w", "d"), faces["a"])
        assertEquals(Face(listOf("x")), faces["b"])
        val parts = Part.library(said)
        // A holder that a scene only shows is a part of its system by itself.
        assertEquals(setOf("holder", "scene"), parts.filter { faces.lists(it) }.map { it.id }.toSet())
        assertEquals("Needs 2 pins", parts.first { it.id == "holder" }.needs)
        said.remove("projects")
        assertEquals(listOf("scene"), parts.filter { Face.library(said).lists(it) }.map { it.id })
    }

    @Test fun interruptedSendKeepsItsIdAcrossRestart() {
        val first = Outbox().apply { messages.add(pending()) }
        val restored = Outbox(JSONObject(first.saved().toString()))
        assertEquals(first.messages.single().request().toString(), restored.messages.single().request().toString())
        assertEquals("waiting", restored.messages.single().state)
        assertEquals(0, restored.acknowledged(Talk("2".repeat(32))).length())
    }
    @Test fun acknowledgementRetainsTheDurableCopyUntilTranscriptConfirms() {
        val box = Outbox().apply { messages.add(pending("accepted")) }
        box.reconcile("2".repeat(32), json("rows" to JSONArray(), "lost" to JSONArray()))
        assertEquals(1, box.messages.size)
        assertEquals("1".repeat(32), box.acknowledged(Talk("2".repeat(32))).getString(0))
        box.reconcile("2".repeat(32), json("rows" to JSONArray().put(json("id" to "1".repeat(32)))))
        assertTrue(box.messages.isEmpty())
    }
    @Test fun acceptedButLostMessageNeedsExplicitResend() {
        val box = Outbox().apply { messages.add(pending("accepted")) }
        box.reconcile("2".repeat(32), json("rows" to JSONArray(), "lost" to JSONArray().put("1".repeat(32))))
        assertEquals("returned", box.messages.single().state)
        assertEquals(0, box.acknowledged(Talk("2".repeat(32))).length())
    }
    @Test fun waitingMessagesGoInOrderAndOneThatCameBackStays() {
        val box = Outbox().apply {
            messages.add(pending("returned").apply { why = "Sign in to Claude on your computer." })
            messages.add(pending().copy(id = "a", photos = listOf("p")))
            messages.add(pending().copy(id = "b", files = listOf("f")))
        }
        val restored = Outbox(JSONObject(box.saved().toString()))
        assertEquals("Sign in to Claude on your computer.", restored.messages.first().why)
        assertEquals("a", restored.next()?.id)
        assertEquals(setOf("p", "f"), restored.kept())
        restored.next()?.state = "accepted"
        assertEquals("b", restored.next()?.id)
        restored.next()?.state = "accepted"
        assertNull(restored.next())
    }
    @Test fun aMessageThatLeftWithoutAnAnswerGoesFirstAndKeepsItsId() {
        val box = Outbox().apply { messages.add(pending("handing")); messages.add(pending().copy(id = "later")) }
        val restored = Outbox(JSONObject(box.saved().toString()))
        assertEquals("1".repeat(32), restored.next()?.id)
        assertEquals("handing", restored.next()?.state)
    }
    @Test fun whatAnOlderVersionLeftUnsentWaitsForATap() {
        val old = JSONObject().put("messages", JSONArray().put(pending().toJson()).put(pending("accepted").toJson()))
        val box = Outbox(old)
        assertEquals(listOf("returned", "accepted"), box.messages.map { it.state })
        assertNotNull(box.messages.first().why); assertNull(box.next())
    }
    @Test fun aFailureShowsTheSentenceForAPerson() {
        val failure = java.util.concurrent.CompletionException(java.io.IOException("There is no internet connection here.", java.net.UnknownHostException("getaddrinfo failed")))
        assertEquals("There is no internet connection here.", NurbModel.errorText(failure))
    }
    @Test fun anotherConversationCannotRemovePendingMessage() {
        val box = Outbox().apply { messages.add(pending("accepted")) }
        box.reconcile("9".repeat(32), json("rows" to JSONArray().put(json("id" to "1".repeat(32)))))
        assertEquals(1, box.messages.size)
    }
    @Test fun photoIdsSurviveInterruptedSend() {
        val message = pending().copy(photos = listOf("4".repeat(32), "5".repeat(32)))
        val restored = PendingMessage.from(JSONObject(message.toJson().toString()))
        assertEquals(message.photos, restored.photos); assertEquals(message.id, restored.request().getString("msg"))
        assertFalse(restored.request().has("files"))
    }
    @Test fun fileIdsAndNamesSurviveInterruptedSend() {
        val message = pending().copy(text = "", files = listOf("6".repeat(32)), fileNames = listOf("spec.md"))
        val restored = PendingMessage.from(JSONObject(message.toJson().toString()))
        assertEquals(listOf("6".repeat(32)), restored.files)
        assertEquals(listOf("spec.md"), restored.fileNames)
        assertEquals("6".repeat(32), restored.request().getJSONArray("files").getString(0))
    }
    @Test fun desktopWireAndIosDemoDescribeTheSamePart() {
        val source = json("id" to "a", "name" to "Hook", "project" to json("id" to "b", "name" to "One part", "folder" to false),
            "state" to "failed", "verdict" to "warn", "checks" to 1, "glb" to "opaque-blob", "revision" to 4)
        val desktop = JSONObject(source.toString()).put("size_mm", JSONArray(listOf(62.0, 73.3, 25.0))).put("built_at", "2026-12-03T19:55:57Z")
        val demo = JSONObject(source.toString()).put("sizeMm", JSONArray(listOf(62.0, 73.3, 25.0))).put("builtAt", "2026-12-03T19:55:57Z")
        assertEquals(Part.from(desktop), Part.from(demo)); assertEquals("The last change did not build", Part.from(desktop).headline)
    }
    @Test fun aWarningFromAnOlderComputerReadsAsReady() {
        fun part(verdict: String) = Part.from(json("id" to "a", "project" to json("id" to "b"), "state" to "built", "verdict" to verdict, "checks" to 2))
        assertEquals("Ready to print", part("warn").headline)
        assertEquals("Needs a fix", part("fail").headline)
    }
    @Test fun aPartThatIsNotAllPrintedIsReadyToMake() {
        fun part(verdict: String, vararg more: Pair<String, Any?>) = Part.from(json("id" to "a", "project" to json("id" to "b"), "state" to "built", "verdict" to verdict, *more))
        assertEquals("Ready to make", part("pass", "mixed" to true).headline)
        assertEquals("Needs a fix", part("fail", "mixed" to true).headline)
        assertEquals("Ready to print", part("pass", "mixed" to false).headline)
        assertEquals("Ready to print", part("pass").headline) // an older computer
    }
    @Test fun aPartWithoutAShapeSaysWhatItWaitsFor() {
        fun part(state: String) = Part.from(json("id" to "a", "project" to json("id" to "b"), "state" to state))
        assertTrue(part("unbuilt").waiting.contains("on your computer"))
        assertTrue(part("failed").waiting.contains("did not build"))
        assertEquals("The part appears here as it is made.", part("draft").waiting)
        assertEquals("The part appears here as it is made.", null.waiting)
    }
    @Test fun draftsPrecedeRecentlyBuiltParts() {
        fun part(id: String, state: String, built: String) = json("id" to id, "name" to id, "project" to json("id" to id), "state" to state, "built_at" to built)
        val ordered = Part.library(json("parts" to JSONArray(listOf(part("old", "built", "2020"), part("recent", "built", "2026"), part("draft", "draft", "")))))
        assertEquals(listOf("draft", "recent", "old"), ordered.map { it.id })
    }

    @Test fun whatIsCutIsNeverAPrint() {
        val panel = """{"kind":"sheet","name":"Left end","count":2}"""
        val screw = """{"kind":"screw","name":"M3 × 8 mm screw","count":4}"""
        fun read(hardware: String, step: String) = JSONObject("""{"hardware":[$hardware],"next_steps":[{"id":"$step"}]}""")
        val cut = read("$screw,$panel", "colors")
        assertTrue(cut.mixed && cut.unprinted)
        assertEquals(listOf("Cut", "Buy"), cut.needs.map { it.first })
        assertFalse(read(panel, "print_file").unprinted)
        assertFalse(read(panel, "fix").unprinted)
        val prints = read(screw, "colors")
        assertFalse(prints.mixed || prints.unprinted)
        assertEquals(listOf("Hardware"), prints.needs.map { it.first })
        assertTrue(read("", "print_file").needs.isEmpty())
    }

    @Test fun aWaitingMessageOutlivesTheEmptyPartOfASystem() {
        val outbox = Outbox()
        outbox.messages.add(PendingMessage("one", "chat", "call it Cobble", "claude", false, "empty"))
        outbox.messages.add(PendingMessage("two", "chat", "wider", "claude", false, "other"))
        assertTrue(outbox.leave(setOf("empty")))
        assertEquals(listOf(null, "other"), outbox.messages.map { it.part })
    }
}
