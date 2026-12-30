package app.nurb.android.model

/**
 * The way to the steps of something that goes together: the same place and name every time, and one line that says how
 * things stand or what has to happen first. The same as `Assembling` on the iPhone.
 */
data class Assembling(
    /** What the steps are of, which for a piece is what it belongs to. */
    val whole: Part, val title: String, val words: String, val look: Look) {
    enum class Look { LOUD, QUIET, OFF }
    /** A computer that lets this phone in no more takes the saved parts with it, so nothing is left to put together. */
    enum class Reach { NEAR, CONNECTING, AWAY, OFFLINE, OUTDATED }

    companion object {
        fun to(whole: Part, piece: Boolean, job: Bench.Job?, reach: Reach, builds: Boolean, computer: String, busy: Boolean): Assembling? {
            if (!whole.assembles) return null
            val title = if (piece) "Assemble ${whole.name}" else "Assemble"
            val fix = whole.verdict == "fail"
            // Steps that are on this phone need nobody.
            if (job?.steps == null) {
                // An older computer may refuse the steps of anything that isn't built and fine.
                if (whole.steps == null && (whole.state != "built" || fix) || reach == Reach.NEAR && !builds) return null
                val first = when (reach) {
                    Reach.NEAR, Reach.CONNECTING -> if (whole.steps == false) "Undo the new size on $computer first" else null
                    Reach.AWAY -> "Open nurb on $computer first"
                    Reach.OFFLINE -> "Connect this phone to the internet first"
                    Reach.OUTDATED -> "Update nurb first"
                }
                if (first != null) return Assembling(whole, title, first, Look.OFF)
            }
            val place = (job?.place ?: whole.place)?.takeIf { it.begun }
            val moving = busy || whole.state == "building"
            val words = if (fix) "Read the steps now, build after the fix"
                else place?.words ?: if (moving) "The steps may still change" else if (piece) "See where this piece goes" else "See how it goes together"
            return Assembling(whole, title, words, if (piece || fix || moving && place == null) Look.QUIET else Look.LOUD)
        }
    }
}
