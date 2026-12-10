package app.nurb.android.model

import org.junit.Assert.assertEquals
import org.junit.Test

class ProseTest {
    @Test fun blocks() {
        val text = "## Plan\nI made the **hook** wider.\nIt fits now.\n\n- one\n  runs on\n2. two\n\n```\nwidth=40\n```\n| a | b |\n|---|---|\n| 1 | 2 |"
        assertEquals(listOf(
            Prose.Heading("Plan"), Prose.Paragraph("I made the **hook** wider. It fits now."),
            Prose.Item("•", "one runs on"), Prose.Item("2.", "two"), Prose.Code("width=40"),
            Prose.Paragraph("a, b"), Prose.Paragraph("1, 2"),
        ), Prose.read(text))
    }

    @Test fun codeStillArriving() = assertEquals(listOf(Prose.Paragraph("Here:"), Prose.Code("x = 1")), Prose.read("Here:\n```\nx = 1"))

    @Test fun inlineMarks() {
        val found = Prose.inline.findAll("a `b` **c** *d* _e_ [f](https://g) snake_case 2*3*4").map { it.value }.toList()
        assertEquals(listOf("`b`", "**c**", "*d*", "_e_", "[f](https://g)"), found)
    }

    @Test fun boldInsideItalic() {
        val line = "*(Use the 0.8 mm nozzle on the **floor skid base** too, and 0.4 mm for the **top cap**.)*"
        val outer = Prose.inline.find(line)!!
        assertEquals(line, outer.value)
        assertEquals(listOf("**floor skid base**", "**top cap**"), Prose.inline.findAll(outer.groupValues[6]).map { it.value }.toList())
    }
}
