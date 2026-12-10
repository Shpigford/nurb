package app.nurb.android.viewer

import org.junit.Assert.*
import org.junit.Test

class OrbitTest {
    private val box = Bounds(Point(0f, 0f, 0f), Point(90f, 20f, 10f))

    @Test fun foldAndRotationReshapeKeepTheSameFraming() {
        val reshaped = Orbit().apply { fit(box, 1.1f); reshape(1.1f, 0.6f) }
        val fitted = Orbit().apply { fit(box, 0.6f) }
        assertEquals(fitted.distance, reshaped.distance, 0.001f)
    }

    @Test fun rebuildKeepsThePersonsView() {
        val orbit = Orbit().apply { fit(box, 0.6f); turn(120f, -40f) }
        val before = listOf(orbit.yaw, orbit.pitch, orbit.distance)
        val target = orbit.target
        orbit.follow(Bounds(box.low, Point(94f, 20f, 10f)), 0.6f)
        assertEquals(before, listOf(orbit.yaw, orbit.pitch, orbit.distance))
        assertEquals(target, orbit.target)
    }

    @Test fun aVeryDifferentSizeIsFramedAgain() {
        val orbit = Orbit().apply { fit(box, 0.6f) }
        val before = orbit.distance
        orbit.follow(Bounds(box.low, Point(900f, 200f, 100f)), 0.6f)
        assertTrue(orbit.distance > before * 5f)
    }

    @Test fun zoomAndOrbitHaveFiniteBounds() {
        val orbit = Orbit().apply { fit(box, 1f) }
        orbit.zoom(1000f)
        assertTrue(orbit.distance >= orbit.radius * 0.6f)
        orbit.zoom(0.00001f)
        assertTrue(orbit.distance <= orbit.radius * 20f)
        val before = orbit.distance
        orbit.zoom(Float.NaN)
        orbit.zoom(0f)
        assertEquals(before, orbit.distance, 0f)
        orbit.turn(0f, 10000f)
        assertTrue(orbit.pitch < Math.PI / 2)
    }
}
