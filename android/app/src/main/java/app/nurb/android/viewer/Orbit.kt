package app.nurb.android.viewer

import kotlin.math.atan
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.tan

/** Camera coordinates stay in the engine's millimetres, with Z pointing up. */
class Orbit {
    var target = Point(0f, 0f, 0f)
        private set
    var yaw = initialYaw
        private set
    var pitch = initialPitch
        private set
    var distance = 300f
        private set
    var radius = 50f
        private set
    val eye get() = target + Point(cos(pitch) * cos(yaw), cos(pitch) * sin(yaw), sin(pitch)) * distance

    /** `from` is the side a wall mount is seen from, which goes round to where its front is. */
    fun fit(bounds: Bounds, aspect: Float, from: Point? = null) {
        target = bounds.center
        radius = max(bounds.radius, 1f)
        yaw = if (from == null) initialYaw else atan2(if (from.y > 0f) -sin(initialYaw) else sin(initialYaw), if (from.x < 0f) -cos(initialYaw) else cos(initialYaw))
        pitch = initialPitch
        distance = radius * reach(aspect) * 1.08f
    }

    fun follow(bounds: Bounds, aspect: Float, from: Point? = null) {
        if ((bounds.center - target).length() > radius * 2f || bounds.radius > radius * 2f || bounds.radius < radius / 2f) {
            fit(bounds, aspect, from)
        } else radius = max(bounds.radius, 1f)
    }

    fun reshape(oldAspect: Float, newAspect: Float) {
        distance *= reach(newAspect) / reach(oldAspect)
    }

    fun turn(dx: Float, dy: Float) {
        yaw -= dx * 0.009f
        pitch = (pitch + dy * 0.009f).coerceIn(-1.55f, 1.55f)
    }

    fun zoom(factor: Float) {
        if (!factor.isFinite() || factor <= 0f) return
        distance = (distance / factor).coerceIn(radius * 0.6f, radius * 20f)
    }

    companion object {
        const val FIELD_OF_VIEW_DEGREES = 32f
        private val initialYaw = -47f * Math.PI.toFloat() / 180f
        private val initialPitch = 30f * Math.PI.toFloat() / 180f
        private val halfAngle = FIELD_OF_VIEW_DEGREES * Math.PI.toFloat() / 360f
        private fun reach(aspect: Float) = 1f / sin(min(halfAngle, atan(tan(halfAngle) * max(aspect, 0.1f))))
    }
}
