package app.nurb.android.model

import app.nurb.android.alerts.Alerts
import app.nurb.android.alerts.Thing
import app.nurb.android.alerts.Things
import app.nurb.android.alerts.Yes
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class ThingsTest {
    private val id = "0123456789abcdef".repeat(2)
    private val list = "fedcba9876543210".repeat(2)
    private fun said(name: String = "Freezer alarm", called: String = "the freezer alarm", says: List<String> = listOf("The freezer is getting warm.", "The freezer is cold again.")) =
        JSONObject().put("thing", id).put("list", list).put("name", name).put("called", called).put("says", JSONArray(says))
    private val yes = Yes(Thing.read(said())!!, "room", "stop", "address", emptyList())
    private fun words(vararg more: Pair<String, String>) = Things.words(yes, mapOf(*more)) { "at $it" }

    @Test fun `a number is read off the list the person agreed to and off no other`() {
        assertEquals("Freezer alarm" to "The freezer is cold again.", words("kind" to "thing_says", "say" to "2", "list" to list))
        for ((say, from) in listOf("2" to id, "3" to list, "0" to list, "x" to list)) {
            assertEquals("Freezer alarm" to "It has news. Open nurb to see what it can say now.", words("kind" to "thing_says", "say" to say, "list" to from))
        }
    }
    @Test fun `silence is said with its hour, and in nurb's own words`() {
        assertEquals("The freezer alarm hasn’t said anything since at 1798448400000. Does it have power and Wi-Fi?", words("kind" to "thing_quiet", "at" to "1798448400")!!.second)
        assertEquals("The freezer alarm is back.", words("kind" to "thing_back")!!.second)
        assertNull(words("kind" to "thing_quiet", "at" to "x"))
        assertNull(words("kind" to "something new"))
    }
    @Test fun `what a stranger's project says stays short, plain and on its line`() {
        val thing = Thing.read(said(name = "A\nB\u202Ecod" + "x".repeat(60), called = "", says = listOf("y".repeat(300))))!!
        assertEquals("ABcod" + "x".repeat(34) + "…", thing.name)
        assertEquals(thing.name, thing.called)
        assertEquals(120, thing.says.single().length)
        for (bad in listOf(said(name = " "), said(says = emptyList()), said(says = List(21) { "a" }), said(says = listOf("a", "")), said().put("thing", "../x"), said().put("list", ""))) assertNull(Thing.read(bad))
    }
    @Test fun `an alert's number is worked out as the computer does it`() {
        assertEquals("print_finished", listOf("print_finished", "x").first { Alerts.words(it) != null })
        assertEquals(32, Alerts.ref(id).length)
        assertEquals("adb13b88b2b148cab03bc17873e1abfe", Alerts.ref(id))
    }
}
