package app.nurb.android.model

/** An agent's words, cut into blocks. Agents write Markdown; this reads the part a chat needs, like the iPhone app's Prose. */
sealed class Prose {
    data class Paragraph(val text: String) : Prose()
    data class Heading(val text: String) : Prose()
    /** A list item with its mark, a dot or a number. */
    data class Item(val mark: String, val text: String) : Prose()
    data class Code(val text: String) : Prose()

    companion object {
        private val heading = Regex("""^#{1,6}\s+(.+)$""")
        private val item = Regex("""^(?:[-*+]|(\d+[.)]))\s+(.+)$""")

        fun read(text: String): List<Prose> {
            val blocks = mutableListOf<Prose>()
            val open = mutableListOf<String>()
            var code: MutableList<String>? = null
            fun close() { if (open.isNotEmpty()) blocks += Paragraph(open.joinToString(" ")); open.clear() }
            for (raw in text.split("\n")) {
                val line = raw.trim()
                when {
                    line.startsWith("```") -> {
                        code?.let { blocks += Code(it.joinToString("\n")) } ?: close()
                        code = if (code == null) mutableListOf() else null
                    }
                    code != null -> code!!.add(raw)
                    line.isEmpty() || (line.length >= 3 && line.all { it in "-*_" }) -> close()
                    heading.matches(line) -> { close(); blocks += Heading(heading.find(line)!!.groupValues[1]) }
                    item.matches(line) -> {
                        close(); val m = item.find(line)!!
                        blocks += Item(m.groupValues[1].ifEmpty { "•" }, m.groupValues[2])
                    }
                    line.startsWith("|") -> {
                        // A table has no room here. Its rows read as lines, without the rule under the head.
                        close()
                        val cells = line.split("|").map { it.trim() }
                        if (!cells.all { c -> c.all { it in "-: " } }) blocks += Paragraph(cells.filter { it.isNotEmpty() }.joinToString(", "))
                    }
                    raw.firstOrNull()?.isWhitespace() == true && open.isEmpty() && blocks.lastOrNull() is Item -> {
                        // An item that runs on to the next line.
                        val last = blocks.last() as Item
                        blocks[blocks.size - 1] = Item(last.mark, last.text + " " + line)
                    }
                    else -> open += line
                }
            }
            // Words still arriving can end inside a block.
            code?.let { if (it.isNotEmpty()) blocks += Code(it.joinToString("\n")) }
            close()
            return blocks
        }

        /** Code, bold, italic and links inside a line, in that order of precedence. */
        val inline = Regex("""`([^`]+)`|\*\*(.+?)\*\*|__(.+?)__|\[([^\]]+)\]\(([^)\s]+)\)|(?<![\w*])\*(?![\s*])(.+?)(?<![\s*])\*(?!\*)|(?<![\w_])_(?![\s_])(.+?)(?<![\s_])_(?![\w_])""")
    }
}
