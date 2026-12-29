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
}
