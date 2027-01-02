package app.nurb.android.model

import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

/** Which conversation a part, a piece, a project and a message that waits belong to. The iPhone's are in `LibraryTests` and `TalkTests`. */
class TalkTest {
    private fun row(id: String, more: String = "") = """{"id":"$id","name":"$id","slug":"$id","project":{"id":"wall","name":"Wall","folder":true},"state":"built"$more}"""
    private val said = """{"parts":[${row("box")},${row("lid", ""","assembly":"box"""")},${row("hook")}],"projects":[{"id":"wall","main":["box"],"system":null,"new":"yes"},{"id":"theirs","main":["x"],"new":"trust"},{"id":"later","main":["x"],"new":"maybe"},{"id":"old","main":["x"]}]}"""
    private val parts = Part.library(JSONObject(said))
    private val faces = Face.library(JSONObject(said))
    private fun message(part: String?, new: Boolean = false, chat: String = "wall", talk: String? = part, state: String = "waiting", id: String = part.orEmpty()) =
        PendingMessage(id, chat, "a tray", "claude", new, part, state = state, talk = talk)

    @Test fun onlyAYesLetsSomebodyStartAPart() =
        assertEquals(listOf(Face.New.YES, Face.New.TRUST, Face.New.TRUST, null), listOf("wall", "theirs", "later", "old").map { faces[it]?.new })

    @Test fun aPartShowsOnlyItsOwnAndAPieceItsAssemblys() {
        fun talk(about: String?, begun: Boolean = false) = parts.talk(faces, "wall", about, begun)
        assertEquals(Talk("wall", "hook"), talk("hook"))
        assertEquals(Talk("wall", "box"), talk("lid"))
        // Asked for a moment ago, and not in the library yet.
        assertEquals(Talk("wall", "tray"), talk("tray", begun = true))
        // The empty part of a system that got its name: the project's own.
        assertTrue(talk("tray").whole)
        // An older computer has one conversation for all of them.
        assertEquals(Talk("wall"), parts.talk(emptyMap(), "wall", "hook", false))
        assertEquals("chat:wall", Talk("wall").kept); assertEquals("chat:wall:hook", Talk("wall", "hook").kept)
    }

    @Test fun aMessageStaysInItsConversationAndOneFromBeforeInAll() {
        val box = Outbox().apply { messages += listOf(message("tray", new = true), message("hook"), message("hook", talk = null, id = "kept")) }
        val again = Outbox(JSONObject(box.saved().toString()))
        assertEquals(listOf("tray", "kept"), again.of(Talk("wall", "tray")).map { it.id })
        assertEquals(3, again.of(Talk("wall")).size)
        assertEquals(0, again.of(Talk("other")).size)
        assertTrue(again.messages.first().begins); assertFalse(message(null, new = true).begins)
        again.messages.forEach { it.state = "accepted" }
        assertEquals("""["tray","kept"]""", again.acknowledged(Talk("wall", "tray")).toString())
    }

    @Test fun oneMessageStartsAPartUnlessItCameBack() {
        val box = Outbox().apply { messages += message("tray", new = true, id = "a") }
        assertFalse(box.starts("tray")); assertTrue(box.starts("tray", besides = "a")); assertTrue(box.starts("cup"))
        box.messages.single().state = "returned"
        assertTrue(box.starts("tray"))
    }

    @Test fun whatWasAskedForHasOneCardWhereItBelongs() {
        val box = Outbox().apply { messages += listOf(message("tray", new = true), message("tray", id = "more"), message("cup", new = true), message("hook", new = true), message(null, new = true, chat = "alone", id = "b")) }
        assertEquals(listOf("cup", "tray"), box.asked("wall", parts).map { it.part })
        assertEquals(listOf("alone"), box.asked(null, parts).map { it.chat })
    }

    @Test fun theSecondPartSaysWhatItStartsAfter() {
        val box = Outbox().apply { messages += message("tray", new = true) }
        fun line(working: String?, mine: String) = Working(working).before(Talk("wall", mine), parts, box)
        assertEquals("Starts after hook", line("hook", "cup"))
        assertEquals("Starts after a tray", line("tray", "cup"))
        assertEquals("Starts after the project chat", line(null, "cup"))
        assertNull(line("cup", "cup")); assertNull(line(null, "wall"))
    }

    @Test fun whatWasWrittenAboutAnEmptyPartGoesToItsSystem() {
        val box = Outbox().apply { messages += listOf(message("draft", talk = null), message("draft", chat = "old", talk = null, id = "o"), message("draft", new = true, id = "n")) }
        assertTrue(box.leave(setOf("draft"), setOf("wall")))
        assertEquals(listOf("wall", null, "draft"), box.messages.map { it.part })
        assertEquals("wall", box.messages.first().talk)
    }
}
