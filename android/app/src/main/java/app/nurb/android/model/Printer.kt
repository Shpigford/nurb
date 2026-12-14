package app.nurb.android.model

import org.json.JSONObject

data class Printer(val id: String, val name: String, val words: String, val progress: Int?) {
    companion object {
        fun read(row: JSONObject): Printer? {
            val status = row.optJSONObject("status") ?: return null
            val state = status.optString("state")
            val percent = status.optInt("percent", -1).takeIf { it in 0..100 }
            val words = when (state) {
                "printing", "paused" -> buildList {
                    add(if (state == "printing") "Printing" else "Paused")
                    percent?.let { add("$it%") }
                    status.optInt("minutes_left", -1).takeIf { it >= 0 }?.let { add("$it min left") }
                }.joinToString(" · ")
                "finished" -> "Finished"
                "failed" -> "Stopped"
                "idle" -> "Idle"
                else -> "Not reachable"
            }
            return Printer(row.optString("id"), row.optString("name"), words, percent.takeIf { state == "printing" })
        }
    }
}
