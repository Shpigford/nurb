package app.nurb.android.viewer

import android.content.Context
import android.content.res.Configuration
import android.opengl.GLES20
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.os.Bundle
import android.view.GestureDetector
import android.view.MotionEvent
import android.view.ScaleGestureDetector
import android.view.accessibility.AccessibilityNodeInfo
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10
import kotlin.math.max

/** A local, offline 3D viewer. Parsing and preparation may be called on a worker thread. */
class PartViewer(context: Context) : GLSurfaceView(context) {
    private val scene = SceneRenderer(context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES)
    private val density = resources.displayMetrics.density
    private var previousX = 0f
    private var previousY = 0f
    private var previousPointers = 0
    private val pinch = ScaleGestureDetector(context, object : ScaleGestureDetector.SimpleOnScaleGestureListener() {
        override fun onScale(detector: ScaleGestureDetector): Boolean {
            val factor = detector.scaleFactor
            queueEvent { scene.orbit.zoom(factor) }
            requestRender()
            return true
        }
    })
    private val taps = GestureDetector(context, object : GestureDetector.SimpleOnGestureListener() {
        override fun onDown(e: MotionEvent) = true
        override fun onDoubleTap(e: MotionEvent): Boolean { resetView(); return true }
        override fun onSingleTapConfirmed(e: MotionEvent): Boolean { performClick(); return true }
    })

    init {
        setEGLContextClientVersion(2)
        setEGLConfigChooser(8, 8, 8, 0, 16, 0)
        preserveEGLContextOnPause = true
        setRenderer(scene)
        renderMode = RENDERMODE_WHEN_DIRTY
        contentDescription = "3D part. Drag to rotate, pinch to zoom, or double tap to fit."
        isFocusable = true
        importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_YES
    }

    /** Throws IllegalArgumentException for damaged or unsupported models. Keeps the old view on failure. */
    fun load(bytes: ByteArray) = load(Glb.read(bytes))

    fun load(geometry: Geometry) {
        val prepared = geometry.bodies.map { PreparedBody(it) }
        queueEvent { scene.setGeometry(geometry, prepared) }
        requestRender()
    }

    fun resetView() {
        queueEvent { scene.fit() }
        requestRender()
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        pinch.onTouchEvent(event)
        taps.onTouchEvent(event)
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> parent?.requestDisallowInterceptTouchEvent(true)
            MotionEvent.ACTION_MOVE -> if (event.pointerCount == 1 && previousPointers == 1 && !pinch.isInProgress) {
                val dx = (event.x - previousX) / density
                val dy = (event.y - previousY) / density
                queueEvent { scene.orbit.turn(dx, dy) }
                requestRender()
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> parent?.requestDisallowInterceptTouchEvent(false)
        }
        previousX = event.x
        previousY = event.y
        previousPointers = event.pointerCount
        return true
    }

    override fun performClick(): Boolean { super.performClick(); return true }

    override fun onInitializeAccessibilityNodeInfo(info: AccessibilityNodeInfo) {
        super.onInitializeAccessibilityNodeInfo(info)
        info.className = "android.widget.SeekBar"
        info.isScrollable = true
        info.addAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_FORWARD)
        info.addAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_BACKWARD)
        info.addAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_CLICK)
    }

    override fun performAccessibilityAction(action: Int, arguments: Bundle?): Boolean {
        if (action == AccessibilityNodeInfo.ACTION_SCROLL_FORWARD || action == AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD) {
            queueEvent { scene.orbit.turn(if (action == AccessibilityNodeInfo.ACTION_SCROLL_FORWARD) 60f else -60f, 0f) }
            requestRender()
            return true
        }
        if (action == AccessibilityNodeInfo.ACTION_CLICK) { resetView(); return true }
        return super.performAccessibilityAction(action, arguments)
    }
}

private fun floats(values: FloatArray): FloatBuffer = ByteBuffer.allocateDirect(values.size * 4)
    .order(ByteOrder.nativeOrder()).asFloatBuffer().apply { put(values); position(0) }

private class PreparedBody(body: Body) {
    val vertexCount = body.indices.size
    val triangles: FloatBuffer
    val lines: FloatBuffer
    val lineCount: Int
    /** Seen through, so it is drawn last and hides nothing. */
    val clear: Boolean
    /** A wall or a desk, which hides nothing from behind. */
    val place = body.look?.place == true

    init {
        val material = Paint.of(body.name, body.look)
        clear = material.alpha < 1f
        val vertices = FloatArray(vertexCount * 7)
        for (t in body.indices.indices step 3) {
            val a = body.position(body.indices[t])
            val fallbackNormal = (body.position(body.indices[t + 1]) - a).cross(body.position(body.indices[t + 2]) - a).unit()
            for (corner in 0..2) {
                val i = body.indices[t + corner]
                val point = body.position(i)
                val tint = body.colors?.let { colors -> FloatArray(3) { (colors[i * 4 + it].toInt() and 255) / 255f } }
                    ?: floatArrayOf(1f, 1f, 1f)
                val color = Paint.lit(material, body.normal(i) ?: fallbackNormal, tint)
                val at = (t + corner) * 7
                vertices[at] = point.x
                vertices[at + 1] = point.y
                vertices[at + 2] = point.z
                for (channel in 0..3) vertices[at + 3 + channel] = color[channel]
            }
        }
        triangles = floats(vertices)
        // Dense imported meshes stay interactive without retaining an enormous edge map.
        // What is printed on a board, names and gold edges, has no edges of its own.
        val edges = if (!body.name.substringBefore('@').endsWith("-paint") && !clear && vertexCount <= 300_000) body.creases() else FloatArray(0)
        lineCount = edges.size / 3
        val edgeColor = Paint.channels(material.edge)
        lines = floats(FloatArray(lineCount * 7) { i ->
            val field = i % 7
            when {
                field < 3 -> edges[(i / 7) * 3 + field]
                field < 6 -> edgeColor[field - 3]
                else -> 1f
            }
        })
    }
}

private class SceneRenderer(private val dark: Boolean) : GLSurfaceView.Renderer {
    val orbit = Orbit()
    private var aspect = 1f
    private var bounds: Bounds? = null
    private var bodies = emptyList<PreparedBody>()
    private var grid = floats(FloatArray(0))
    private var gridCount = 0
    private var program = 0
    private var positionAttribute = -1
    private var colorAttribute = -1
    private var matrixUniform = -1
    private val projection = FloatArray(16)
    private val view = FloatArray(16)
    private val mvp = FloatArray(16)

    private var from: Point? = null

    fun setGeometry(geometry: Geometry, prepared: List<PreparedBody>) {
        val next = geometry.bounds
        from = geometry.from
        if (bounds == null) orbit.fit(next, aspect, from) else orbit.follow(next, aspect, from)
        bounds = next
        bodies = prepared
        val radius = max(next.radius, 1f)
        val center = next.center
        val z = next.low.z - radius * 0.012f
        val color = Paint.channels(if (dark) 0x252e3b else 0xcfe0f1)
        val lines = FloatArray(21 * 4 * 7)
        var at = 0
        fun vertex(x: Float, y: Float) {
            lines[at++] = x
            lines[at++] = y
            lines[at++] = z
            lines[at++] = color[0]
            lines[at++] = color[1]
            lines[at++] = color[2]
            lines[at++] = 1f
        }
        for (i in -10..10) {
            val offset = i * radius * 0.15f
            vertex(center.x + offset, center.y - radius * 1.5f)
            vertex(center.x + offset, center.y + radius * 1.5f)
            vertex(center.x - radius * 1.5f, center.y + offset)
            vertex(center.x + radius * 1.5f, center.y + offset)
        }
        grid = floats(lines)
        // One that hangs on a wall or stands on a desk shows that in place of the floor.
        gridCount = if (prepared.any { it.place }) 0 else lines.size / 7
    }

    fun fit() { bounds?.let { orbit.fit(it, aspect, from) } }

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
        val clear = Paint.channels(if (dark) 0x0e1218 else 0xe5f0fb)
        GLES20.glClearColor(clear[0], clear[1], clear[2], 1f)
        GLES20.glEnable(GLES20.GL_DEPTH_TEST)
        GLES20.glDepthFunc(GLES20.GL_LEQUAL)
        GLES20.glDisable(GLES20.GL_CULL_FACE)
        val vertex = shader(GLES20.GL_VERTEX_SHADER, """
            uniform mat4 uMvp;
            attribute vec3 aPosition;
            attribute vec4 aColor;
            varying vec4 vColor;
            void main() { gl_Position = uMvp * vec4(aPosition, 1.0); vColor = aColor; }
        """.trimIndent())
        val fragment = shader(GLES20.GL_FRAGMENT_SHADER, """
            precision mediump float;
            varying vec4 vColor;
            void main() { gl_FragColor = vColor; }
        """.trimIndent())
        program = GLES20.glCreateProgram()
        GLES20.glAttachShader(program, vertex)
        GLES20.glAttachShader(program, fragment)
        GLES20.glLinkProgram(program)
        val result = IntArray(1)
        GLES20.glGetProgramiv(program, GLES20.GL_LINK_STATUS, result, 0)
        check(result[0] != 0) { "The device could not start the 3D viewer: ${GLES20.glGetProgramInfoLog(program)}" }
        GLES20.glDeleteShader(vertex)
        GLES20.glDeleteShader(fragment)
        positionAttribute = GLES20.glGetAttribLocation(program, "aPosition")
        colorAttribute = GLES20.glGetAttribLocation(program, "aColor")
        matrixUniform = GLES20.glGetUniformLocation(program, "uMvp")
    }

    override fun onSurfaceChanged(gl: GL10?, width: Int, height: Int) {
        GLES20.glViewport(0, 0, width, height)
        val next = max(width, 1).toFloat() / max(height, 1)
        orbit.reshape(aspect, next)
        aspect = next
    }

    override fun onDrawFrame(gl: GL10?) {
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT or GLES20.GL_DEPTH_BUFFER_BIT)
        if (bodies.isEmpty()) return
        val eye = orbit.eye
        val target = orbit.target
        Matrix.setLookAtM(view, 0, eye.x, eye.y, eye.z, target.x, target.y, target.z, 0f, 0f, 1f)
        Matrix.perspectiveM(projection, 0, Orbit.FIELD_OF_VIEW_DEGREES, aspect,
            max(orbit.radius / 100f, orbit.distance - orbit.radius * 6f), orbit.distance + orbit.radius * 30f)
        Matrix.multiplyMM(mvp, 0, projection, 0, view, 0)
        GLES20.glUseProgram(program)
        GLES20.glUniformMatrix4fv(matrixUniform, 1, false, mvp, 0)
        GLES20.glDisable(GLES20.GL_BLEND)
        GLES20.glDepthMask(true)
        draw(grid, gridCount, GLES20.GL_LINES)
        GLES20.glEnable(GLES20.GL_POLYGON_OFFSET_FILL)
        GLES20.glPolygonOffset(1f, 1f)
        for (body in bodies) if (!body.clear) draw(body.triangles, body.vertexCount, GLES20.GL_TRIANGLES)
        GLES20.glDisable(GLES20.GL_POLYGON_OFFSET_FILL)
        GLES20.glLineWidth(1.5f)
        for (body in bodies) if (!body.clear) draw(body.lines, body.lineCount, GLES20.GL_LINES)
        GLES20.glEnable(GLES20.GL_BLEND)
        GLES20.glBlendFunc(GLES20.GL_SRC_ALPHA, GLES20.GL_ONE_MINUS_SRC_ALPHA)
        GLES20.glDepthMask(false)
        // The place is behind what it holds, so it comes first.
        GLES20.glEnable(GLES20.GL_CULL_FACE)
        for (body in bodies) if (body.place) draw(body.triangles, body.vertexCount, GLES20.GL_TRIANGLES)
        GLES20.glDisable(GLES20.GL_CULL_FACE)
        for (body in bodies) if (body.clear && !body.place) draw(body.triangles, body.vertexCount, GLES20.GL_TRIANGLES)
        GLES20.glDepthMask(true)
    }

    private fun draw(buffer: FloatBuffer, count: Int, mode: Int) {
        if (count == 0) return
        buffer.position(0)
        GLES20.glVertexAttribPointer(positionAttribute, 3, GLES20.GL_FLOAT, false, 28, buffer)
        GLES20.glEnableVertexAttribArray(positionAttribute)
        buffer.position(3)
        GLES20.glVertexAttribPointer(colorAttribute, 4, GLES20.GL_FLOAT, false, 28, buffer)
        GLES20.glEnableVertexAttribArray(colorAttribute)
        GLES20.glDrawArrays(mode, 0, count)
    }

    private fun shader(kind: Int, code: String): Int {
        val shader = GLES20.glCreateShader(kind)
        GLES20.glShaderSource(shader, code)
        GLES20.glCompileShader(shader)
        val result = IntArray(1)
        GLES20.glGetShaderiv(shader, GLES20.GL_COMPILE_STATUS, result, 0)
        check(result[0] != 0) { "The device could not compile the 3D viewer: ${GLES20.glGetShaderInfoLog(shader)}" }
        return shader
    }
}
