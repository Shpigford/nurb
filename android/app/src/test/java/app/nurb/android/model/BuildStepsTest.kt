package app.nurb.android.model

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test

/** The same steps as `BenchTests` on the iPhone. */
class BuildStepsTest {
    private val steps = BuildSteps(JSONObject("""
        {"set":"s","title":"Desk clock","of":3,"place":null,"steps":[
         {"id":"parts","where":"here","title":"Get these ready.","say":"","groups":[{"title":"Buy these","say":"Glue.","things":[{"count":2,"name":"Screw","picture":{"light":"step.a","dark":"step_dark.a","size":[80,60]}}]}]},
         {"id":"wire-4","where":"here","n":1,"title":"Blue wire.","say":"Push it in.","joints":8,"takes":[{"count":4,"name":"M3 screw"}],"use":"Hex key","pictures":[{"light":"step.b","dark":"step_dark.b","size":[360,380]}]},
         {"id":"code","where":"code","n":2,"title":"Take it to your computer.","say":"","done":{"title":"The code is on it.","say":"","picture":{"light":"step.c","dark":"step_dark.c","size":[360,380]}}},
         {"id":"new","where":"something later","n":3,"title":"Sing.","say":""},
         {"id":"done","where":"here","title":"Compare.","say":""}]}"""))

    @Test fun `a step says what it takes and where it is done`() {
        assertEquals(listOf(BuildStep.Way.HERE, BuildStep.Way.HERE, BuildStep.Way.CODE, BuildStep.Way.COMPUTER, BuildStep.Way.HERE), steps.steps.map { it.way })
        assertEquals("4 × M3 screw, Hex key", steps.steps[1].need)
        assertEquals("All 8 are good", steps.steps[1].next)
        assertEquals(listOf("step.a", "step_dark.a", "step.b", "step_dark.b", "step.c", "step_dark.c"), steps.pictures)
    }

    @Test fun `a place finds its step, and one that is gone is the start`() {
        assertEquals(4, steps.index(StepPlace("closing", null, null, "last")))
        assertEquals(0, steps.index(StepPlace("gone", 2, 3, null)))
        assertEquals(StepPlace("code", 2, 3, null, computer = true), steps.place(2))
        val place = steps.place(2).copy(moved = 12)
        assertEquals(place, StepPlace.read(place.json()))
    }

    @Test fun `what somebody is building is still there after a restart`() {
        for (untold in listOf(null, 99L)) {
            val job = Bench.Job("p", steps, whole = true, place = steps.place(1), untold = untold)
            val again = Bench.Job.read(JSONObject(job.json().toString()))
            assertEquals(listOf("p", true, null, steps.place(1), untold, 1), listOf(again.part, again.whole, again.shape, again.place, again.untold, again.index))
        }
    }

    /** The button is there whenever the steps can come, and never leads to a refusal by an older computer. */
    @Test fun `the way to the steps is there whenever they can come`() {
        fun way(more: String, state: String = "built", verdict: String = "pass", piece: Boolean = false, job: Bench.Job? = null, reach: Assembling.Reach = Assembling.Reach.NEAR, builds: Boolean = true, busy: Boolean = false): Assembling? {
            val part = Part.from(JSONObject("""{"id":"p","name":"Desk clock","slug":"clock","project":{"id":"p","name":"Clock","folder":false},"state":"$state","verdict":"$verdict","checks":0,"assembles":true$more}"""))
            return Assembling.to(part, piece, job, reach, builds, "Sam’s MacBook", busy)
        }
        val new = ""","steps":true"""
        assertEquals(Assembling.Look.LOUD, way(new)?.look)
        assertEquals("Assemble Desk clock", way(new, piece = true)?.title)
        assertEquals(Assembling.Look.QUIET, way(new, verdict = "fail")?.look)
        assertEquals(Assembling.Look.QUIET, way(new, state = "failed", verdict = "fail")?.look)
        assertEquals(Assembling.Look.QUIET, way(new, busy = true)?.look)
        assertEquals(Assembling.Look.QUIET, way(new, state = "building", verdict = "none")?.look)
        assertEquals("Undo the new size on Sam’s MacBook first", way(""","steps":false""")?.words)
        for (reach in listOf(Assembling.Reach.AWAY, Assembling.Reach.OFFLINE, Assembling.Reach.OUTDATED)) assertEquals(Assembling.Look.OFF, way(new, reach = reach)?.look)
        // An older computer doesn't say, and may refuse what isn't built and fine.
        assertEquals(Assembling.Look.LOUD, way("")?.look)
        assertEquals(listOf(null, null, null), listOf(way("", verdict = "fail"), way("", state = "failed", verdict = "fail"), way("", builds = false)))
        // With the steps on the phone nobody else is needed.
        val job = Bench.Job("p", steps, place = StepPlace("wire-4", 1, 3, null))
        assertEquals(Assembling.Look.QUIET, way("", verdict = "fail", job = job, reach = Assembling.Reach.AWAY)?.look)
        assertEquals("You’re at step 1 of 3", way(new, job = job, reach = Assembling.Reach.OFFLINE, busy = true)?.words)
    }
}
