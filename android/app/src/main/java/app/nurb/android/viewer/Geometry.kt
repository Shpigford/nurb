package app.nurb.android.viewer

import org.json.JSONArray
import org.json.JSONObject
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToLong
import kotlin.math.sqrt

data class Point(val x: Float, val y: Float, val z: Float) {
    operator fun plus(b: Point) = Point(x + b.x, y + b.y, z + b.z)
    operator fun minus(b: Point) = Point(x - b.x, y - b.y, z - b.z)
    operator fun times(s: Float) = Point(x * s, y * s, z * s)
    fun dot(b: Point) = x * b.x + y * b.y + z * b.z
    fun cross(b: Point) = Point(y * b.z - z * b.y, z * b.x - x * b.z, x * b.y - y * b.x)
    fun length() = sqrt(dot(this))
    fun unit(): Point {
        val size = length()
        return if (size.isFinite() && size > 1e-12f) this * (1f / size) else Point(0f, 0f, 1f)
    }
}

data class Bounds(val low: Point, val high: Point) {
    val center get() = (low + high) * 0.5f
    val radius get() = (high - low).length() * 0.5f

    companion object {
        fun of(bodies: List<Body>): Bounds {
            // Scenery provides context without making a small part vanish in the frame.
            val printed = bodies.filter { !it.scenery }
            var low = Point(Float.POSITIVE_INFINITY, Float.POSITIVE_INFINITY, Float.POSITIVE_INFINITY)
            var high = Point(Float.NEGATIVE_INFINITY, Float.NEGATIVE_INFINITY, Float.NEGATIVE_INFINITY)
            for (body in printed.ifEmpty { bodies }) {
                for (index in 0 until body.vertexCount) {
                    val p = body.position(index)
                    low = Point(min(low.x, p.x), min(low.y, p.y), min(low.z, p.z))
                    high = Point(max(high.x, p.x), max(high.y, p.y), max(high.z, p.z))
                }
            }
            return if (low.x.isFinite()) Bounds(low, high) else Bounds(Point(0f, 0f, 0f), Point(0f, 0f, 0f))
        }
    }
}

data class Body(
    val name: String,
    val positions: FloatArray,
    val normals: FloatArray?,
    val colors: ByteArray?,
    val indices: IntArray,
    /** What something shown beside the design is made of, in the color the design gives it. */
    val look: Look? = null,
) {
    data class Look(val rgb: Int?, val clear: Boolean)
    val vertexCount get() = positions.size / 3
    val scenery get() = name.substringBefore('@') == "context"
    fun position(i: Int) = Point(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2])
    fun normal(i: Int): Point? = normals?.let { Point(it[i * 3], it[i * 3 + 1], it[i * 3 + 2]).unit() }
    fun tinted(i: Int) = colors?.let { (0..2).any { c -> (it[i * 4 + c].toInt() and 255) != 255 } } ?: false

    /** Open edges and creases over 25 degrees, the same rule as the desktop. */
    fun creases(): FloatArray {
        data class Weld(val x: Long, val y: Long, val z: Long)
        data class Edge(val a: Int, val b: Int, val normal: Point, var kept: Boolean = true, var sides: Int = 1)
        val seen = HashMap<Weld, Int>()
        val welded = IntArray(vertexCount) { i ->
            val p = position(i)
            val key = Weld((p.x * 1e4).roundToLong(), (p.y * 1e4).roundToLong(), (p.z * 1e4).roundToLong())
            seen.getOrPut(key) { seen.size }
        }
        val edges = LinkedHashMap<Long, Edge>()
        val threshold = cos(Math.toRadians(25.0)).toFloat()
        for (t in indices.indices step 3) {
            val a = indices[t]
            val b = indices[t + 1]
            val c = indices[t + 2]
            val cross = (position(b) - position(a)).cross(position(c) - position(a))
            if (cross.length() < 1e-12f) continue
            val normal = cross.unit()
            for (side in 0..2) {
                val from = indices[t + side]
                val to = indices[t + (side + 1) % 3]
                val p = welded[from]
                val q = welded[to]
                if (p == q) continue
                val key = (min(p, q).toLong() shl 32) or max(p, q).toLong()
                val edge = edges[key]
                if (edge == null) edges[key] = Edge(from, to, normal)
                else {
                    edge.sides++
                    edge.kept = edge.sides > 2 || edge.normal.dot(normal) <= threshold
                }
            }
        }
        val result = FloatArray(edges.values.count { it.kept } * 6)
        var offset = 0
        for (edge in edges.values) if (edge.kept) {
            for (vertex in intArrayOf(edge.a, edge.b)) {
                val p = position(vertex)
                result[offset++] = p.x
                result[offset++] = p.y
                result[offset++] = p.z
            }
        }
        return result
    }
}

data class Geometry(val bodies: List<Body>, val bounds: Bounds = Bounds.of(bodies))

/** Reads the engine's GLB contract. Unsupported layouts fail before reaching OpenGL. */
object Glb {
    private const val MAX_FILE = 64 * 1024 * 1024
    private const val MAX_DRAW_VERTICES = 1_500_000
    private const val MAX_SOURCE_VERTICES = 1_500_000L
    private const val MAX_DECODED_BYTES = 48L * 1024 * 1024
    private val identity = doubleArrayOf(1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0)

    fun read(bytes: ByteArray): Geometry {
        try {
            require(bytes.size in 28..MAX_FILE) { "The model is empty, incomplete, or too large for the phone." }
            val source = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
            require(source.getInt(0) == 0x46546c67 && source.getInt(4) == 2) { "This is not a GLB 2 model." }
            require(source.getInt(8) == bytes.size) { "The model download is incomplete." }
            val jsonSize = source.getInt(12)
            require(jsonSize in 2..(2 * 1024 * 1024) && jsonSize % 4 == 0 && 20L + jsonSize + 8 <= bytes.size) { "The model description is incomplete." }
            require(source.getInt(16) == 0x4e4f534a) { "The model description is missing." }
            val document = JSONObject(String(bytes, 20, jsonSize, Charsets.UTF_8))
            val binaryHeader = 20 + jsonSize
            val binarySize = source.getInt(binaryHeader)
            val binaryStart = binaryHeader + 8
            require(binarySize >= 0 && binarySize % 4 == 0 && binaryStart.toLong() + binarySize == bytes.size.toLong() && source.getInt(binaryHeader + 4) == 0x004e4942) { "The model geometry is incomplete." }
            val buffers = document.getJSONArray("buffers")
            require(buffers.length() == 1 && !buffers.getJSONObject(0).has("uri")) { "The model needs an external file." }
            val declaredSize = buffers.getJSONObject(0).number("byteLength")
            require(declaredSize >= 0 && declaredSize <= binarySize && binarySize - declaredSize <= 3) { "The model buffer length does not match." }
            val accessors = document.getJSONArray("accessors")
            val views = document.getJSONArray("bufferViews")
            val meshes = document.getJSONArray("meshes")
            val nodes = document.getJSONArray("nodes")
            require(nodes.length() <= 10_000 && meshes.length() <= 10_000) { "The model has too many pieces for the phone." }

            data class Access(val at: Int, val count: Int, val stride: Int, val component: Int)
            fun access(index: Int, type: String, accepted: Set<Int>, elementCount: Int): Access {
                require(index in 0 until accessors.length()) { "The model references missing geometry." }
                val accessor = accessors.getJSONObject(index)
                val component = accessor.number("componentType")
                require(accessor.getString("type") == type && component in accepted && !accessor.has("sparse")) { "The model uses an unsupported vertex layout." }
                val componentSize = when (component) { 5121 -> 1; 5123 -> 2; else -> 4 }
                val elementSize = elementCount * componentSize
                val count = accessor.number("count")
                require(count in 0..MAX_DRAW_VERTICES) { "The model has too much geometry for the phone." }
                val viewIndex = accessor.number("bufferView")
                require(viewIndex in 0 until views.length()) { "The model references a missing buffer." }
                val view = views.getJSONObject(viewIndex)
                require(view.number("buffer", 0) == 0) { "The model references an external buffer." }
                val viewOffset = view.number("byteOffset", 0)
                val viewSize = view.number("byteLength")
                val offset = accessor.number("byteOffset", 0)
                val stride = view.number("byteStride", elementSize)
                require(viewOffset >= 0 && viewSize >= 0 && offset >= 0 && viewOffset.toLong() + viewSize <= declaredSize) { "The model buffer extends outside the file." }
                require(stride >= elementSize && (!view.has("byteStride") || stride <= 252) && stride % componentSize == 0 && offset % componentSize == 0) { "The model has an unsupported vertex stride." }
                val used = if (count == 0) 0L else (count - 1L) * stride + elementSize
                require(offset.toLong() + used <= viewSize) { "The model geometry extends outside its buffer." }
                return Access(binaryStart + viewOffset + offset, count, stride, component)
            }

            fun vectors(a: Access): FloatArray = FloatArray(a.count * 3) { item ->
                source.getFloat(a.at + (item / 3) * a.stride + (item % 3) * 4).also {
                    require(it.isFinite() && abs(it) <= 1e7f) { "The model contains an invalid coordinate." }
                }
            }

            var totalDraw = 0L
            var totalSourceVertices = 0L
            var totalDecodedBytes = 0L
            val bodies = ArrayList<Body>()
            for (i in 0 until nodes.length()) {
                val node = nodes.getJSONObject(i)
                for ((field, expected) in listOf("matrix" to identity, "translation" to doubleArrayOf(0.0, 0.0, 0.0), "scale" to doubleArrayOf(1.0, 1.0, 1.0), "rotation" to doubleArrayOf(0.0, 0.0, 0.0, 1.0))) {
                    if (node.has(field)) require(node.getJSONArray(field).same(expected)) { "The model uses a transform the engine does not write." }
                }
                if (!node.has("mesh")) continue
                val meshIndex = node.number("mesh")
                require(meshIndex in 0 until meshes.length()) { "The model references a missing piece." }
                val primitives = meshes.getJSONObject(meshIndex).getJSONArray("primitives")
                require(primitives.length() == 1) { "The model uses an unsupported mesh layout." }
                val primitive = primitives.getJSONObject(0)
                require(primitive.number("mode", 4) == 4) { "The model must contain triangles." }
                val attributes = primitive.getJSONObject("attributes")
                val p = access(attributes.number("POSITION"), "VEC3", setOf(5126), 3)
                val n = if (attributes.has("NORMAL")) access(attributes.number("NORMAL"), "VEC3", setOf(5126), 3) else null
                val c = if (attributes.has("COLOR_0")) access(attributes.number("COLOR_0"), "VEC4", setOf(5121), 4) else null
                val a = access(primitive.number("indices"), "SCALAR", setOf(5121, 5123, 5125), 1)
                require(n == null || n.count == p.count) { "The model's surface normals do not match its vertices." }
                require(c == null || c.count == p.count) { "The model's colors do not match its vertices." }
                require(a.count % 3 == 0) { "The model contains an incomplete triangle." }
                // Nodes may reuse accessors, so input size and drawn triangle count alone
                // cannot bound decoded arrays. Charge each node before allocating it.
                totalSourceVertices += p.count
                totalDecodedBytes += p.count * 12L + (n?.count ?: 0) * 12L + (c?.count ?: 0) * 4L + a.count * 4L
                totalDraw += a.count
                require(totalSourceVertices <= MAX_SOURCE_VERTICES && totalDecodedBytes <= MAX_DECODED_BYTES) { "The model needs too much memory for the phone. Use a coarser preview." }
                require(totalDraw <= MAX_DRAW_VERTICES) { "The model has too many triangles for the phone. Use a coarser preview." }
                val positions = vectors(p)
                val normals = n?.let(::vectors)
                val colors = c?.let { color -> ByteArray(color.count * 4) { item -> bytes[color.at + (item / 4) * color.stride + item % 4] } }
                val indices = IntArray(a.count) { item ->
                    val at = a.at + item * a.stride
                    val index = when (a.component) {
                        5121 -> source.get(at).toInt() and 255
                        5123 -> source.getShort(at).toInt() and 65535
                        else -> source.getInt(at)
                    }
                    require(index in 0 until positions.size / 3) { "The model contains a triangle with a missing vertex." }
                    index
                }
                if (indices.isNotEmpty()) {
                    val look = meshes.getJSONObject(meshIndex).optJSONObject("extras")?.optJSONObject("look")?.let { Body.Look(it.optString("color").removePrefix("#").toIntOrNull(16), it.optBoolean("clear")) }
                    bodies += Body(node.optString("name", "part"), positions, normals, colors, indices, look)
                }
            }
            require(bodies.isNotEmpty()) { "This part has no triangles to show." }
            return Geometry(bodies)
        } catch (e: IllegalArgumentException) {
            throw e
        } catch (e: Exception) {
            throw IllegalArgumentException("The model contains an unsupported or incomplete GLB layout.", e)
        }
    }

    private fun JSONObject.number(key: String, fallback: Int? = null): Int {
        if (!has(key) && fallback != null) return fallback
        val raw = get(key)
        require(raw is Number && raw.toDouble().isFinite() && raw.toDouble() == raw.toInt().toDouble()) { "The model contains an invalid $key." }
        return raw.toInt()
    }

    private fun JSONArray.same(values: DoubleArray) = length() == values.size && values.indices.all { getDouble(it) == values[it] }
}

/**
 * The colors the library's pictures have, from `engine/src/nurb/raster.py`: a face that looks up shows its material's own
 * color, and one that looks elsewhere is a shade of it.
 */
object Paint {
    data class Material(val rgb: Int, val edge: Int, val alpha: Float = 1f, val deepens: Boolean = false)
    fun of(node: String, look: Body.Look? = null): Material {
        val name = node.substringBefore('@')
        val found = when {
            name == "text" -> Material(0xfafafb, 0x8b95a6)
            look?.rgb != null -> own(look.rgb)
            name == "context" -> Material(0x78818d, 0x78818d, alpha = 0.3f)
            name == "hardware-brass" -> own(0xb5893b)
            name == "hardware-steel" -> own(0x585c64)
            name == "hardware-rubber" -> own(0x28282c)
            name == "hardware-bulb" -> own(0xf0d696).copy(alpha = 0.45f)
            name.startsWith("color-") -> name.drop(6).take(6).toIntOrNull(16)?.let(::own) ?: plastic
            name.startsWith("piece-") && name.endsWith("-1") -> plastic.copy(rgb = 0x8f2a12)
            else -> plastic
        }
        return if (look?.clear == true) found.copy(alpha = 0.35f) else found
    }
    private val plastic = Material(0xff7050, 0xa32409, deepens = true)
    /** The print's orange turns to red in the shade, where a plain shade of it would look like brown. */
    private val deep = floatArrayOf(.9f, 3.1f, 5f)
    /** Its edges are a darker shade of it. On what is nearly black only a lighter one is seen. */
    private fun own(rgb: Int): Material {
        val parts = listOf(16, 8, 0).map { (rgb shr it) and 255 }
        val dark = parts.max() + parts.min() < 102
        return Material(rgb, parts.fold(0) { all, part -> (all shl 8) or if (dark) part + (255 - part) * 27 / 100 else part / 2 })
    }

    fun channels(rgb: Int) = floatArrayOf(((rgb shr 16) and 255) / 255f, ((rgb shr 8) and 255) / 255f, (rgb and 255) / 255f)
    /** 1 for a face that looks up, 0.88 to the front, 0.74 to a side and 0.62 down, and what lies between runs smoothly. */
    fun shade(normal: Point): Float {
        val n = normal.unit()
        val level = 0.74f + 0.14f * max(-n.y, 0f)
        return if (n.z >= 0f) level + (1f - level) * n.z else level + (0.62f - level) * -n.z
    }
    fun lit(material: Material, normal: Point, tint: FloatArray = floatArrayOf(1f, 1f, 1f)): FloatArray {
        val shade = shade(normal)
        val base = channels(material.rgb)
        return FloatArray(4) { channel -> if (channel == 3) material.alpha else base[channel] * (if (material.deepens) shade.pow(deep[channel]) else shade) * tint[channel].coerceIn(0f, 1f).pow(1f / 2.2f) }
    }
}
