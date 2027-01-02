package app.nurb.android.viewer

import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.abs

class GlbTest {
    // Unmodified engine/tests/golden/part.glb, also checked by the engine and iOS suites.
    private fun golden() = requireNotNull(javaClass.getResourceAsStream("/viewer/part.glb")).use { it.readBytes() }

    @Test fun readsTheEnginesRealFourBodyFixture() {
        val geometry = Glb.read(golden())
        assertEquals(listOf("part", "color-2f6fed-1", "text", "context"), geometry.bodies.map { it.name })
        assertEquals(Point(-20f, -10f, 0f), geometry.bounds.low)
        assertEquals(Point(20f, 10f, 16f), geometry.bounds.high)
        assertTrue(geometry.bodies.last().normals == null)
        val part = geometry.bodies.first()
        val tinted = (0 until part.vertexCount).filter { part.tinted(it) }
        assertTrue(tinted.isNotEmpty() && tinted.size < part.vertexCount)
        assertTrue(tinted.all { part.normal(it)!!.z < -0.99f })
        assertTrue((0 until part.vertexCount).all { abs(part.normal(it)!!.length() - 1f) < 0.001f })
    }

    @Test fun aPartStandsTheWayItIsUsed() {
        // +Y of the design is up, and its bed is the wall.
        val stands = """{"turn":[1,0,0,0,0,-1,0,1,0],"clear":true,"from":[0.7,-0.75,0.6],"patch":{"on":"wall","points":[[0,0,0],[9,0,0],[0,9,0]],"faces":[[0,1,2]],"color":"#64748b","share":0.2}}"""
        fun with(said: String) = Glb.read(editJson { it.getJSONObject("asset").put("extras", JSONObject().put("stands", JSONObject(said))) })
        val used = with(stands)
        assertEquals(5, used.bodies.size)
        val drawn = Glb.read(golden())
        val (before, after) = drawn.bodies.first() to used.bodies.first()
        assertTrue((0 until before.vertexCount).all { (after.position(it) - before.position(it).let { p -> Point(p.x, -p.z, p.y) }).length() < 0.001f })
        assertTrue(used.bounds.radius < drawn.bounds.radius * 3)
        assertEquals(0.42f, Paint.of("context", used.bodies[3].look).alpha, 0f)
        assertTrue(used.bodies.last().look!!.place && Paint.of("context", used.bodies.last().look).alpha == 0.2f)
        // What this app can't read shows the part as it is drawn.
        for (odd in listOf("""{"turn":[1,0]}""", """{"later":1}""", """{"turn":[2,0,0,0,1,0,0,0,1]}""")) {
            assertEquals(drawn.bounds, with(odd).bounds)
            assertEquals(4, with(odd).bodies.size)
        }
    }

    @Test fun theBlueBoxHasTwelveCreases() {
        val box = Glb.read(golden()).bodies[1]
        assertEquals(12 * 2 * 3, box.creases().size)
    }

    @Test fun refusesTruncatedFilesAtEveryLayer() {
        val bytes = golden()
        for (length in listOf(0, 10, 28, 100, bytes.size / 2, bytes.size - 1)) rejected(bytes.copyOf(length))
        rejected(ByteArray(500) { 1 })
    }

    @Test fun validatesTheContainerAndBufferLengths() {
        val wrongChunk = golden().copyOf()
        buffer(wrongChunk).putInt(16, 123)
        rejected(wrongChunk)
        rejected(editJson { it.getJSONArray("buffers").getJSONObject(0).put("byteLength", 8) })
        rejected(editJson { it.getJSONArray("bufferViews").getJSONObject(1).put("byteLength", 12) })
        rejected(editJson { it.getJSONArray("accessors").getJSONObject(1).put("byteOffset", -4) })
        rejected(editJson { it.getJSONArray("accessors").getJSONObject(1).put("count", Long.MAX_VALUE) })
    }

    @Test fun refusesExternalGeometryAndUnsupportedNodeTransforms() {
        rejected(editJson { it.getJSONArray("buffers").getJSONObject(0).put("uri", "https://example.invalid/model.bin") })
        rejected(editJson { it.getJSONArray("nodes").getJSONObject(0).put("translation", org.json.JSONArray("[1,0,0]")) })
        rejected(editJson { it.getJSONArray("meshes").getJSONObject(0).getJSONArray("primitives").getJSONObject(0).put("mode", 1) })
    }

    @Test fun refusesAnOutOfBoundsIndexAndNonFiniteVertex() {
        val index = golden()
        val start = 28 + buffer(index).getInt(12)
        buffer(index).putInt(start, Int.MAX_VALUE)
        rejected(index)
        val nan = golden()
        // The golden's second buffer view is the part's positions, after 84 uint32 indices.
        buffer(nan).putFloat(start + 84 * 4, Float.NaN)
        rejected(nan)
    }

    @Test fun repeatedNodesCannotMultiplySourceArraysPastTheMemoryBudget() {
        // A tiny triangle can reference a huge, mostly unused vertex array. Repeating
        // its node must count those source vertices again, even though drawing is small.
        val count = 100_000
        val binary = ByteArray(count * 12 + 12)
        buffer(binary).putInt(count * 12, 0).putInt(count * 12 + 4, 1).putInt(count * 12 + 8, 2)
        val nodes = (0 until 16).joinToString(",") { "{\"name\":\"part$it\",\"mesh\":0}" }
        val document = JSONObject("""
            {"asset":{"version":"2.0"},"buffers":[{"byteLength":${binary.size}}],
             "bufferViews":[{"buffer":0,"byteOffset":0,"byteLength":${count * 12}},{"buffer":0,"byteOffset":${count * 12},"byteLength":12}],
             "accessors":[{"bufferView":0,"componentType":5126,"type":"VEC3","count":$count},{"bufferView":1,"componentType":5125,"type":"SCALAR","count":3}],
             "meshes":[{"primitives":[{"attributes":{"POSITION":0},"indices":1}]}],"nodes":[$nodes]}
        """.trimIndent())
        try { Glb.read(container(document, binary)); fail("Repeated source arrays exceeded the memory budget") }
        catch (error: IllegalArgumentException) { assertTrue(error.message!!.contains("memory")) }
    }

    @Test fun assemblySuffixDoesNotChangeTheFilamentColor() {
        assertEquals(Paint.of("color-2f6fed-1"), Paint.of("color-2f6fed-1@housing@2"))
        assertEquals(0x2f6fed, Paint.of("color-2f6fed-1").rgb)
        // A line is a darker shade of its piece, and a lighter one on what is nearly black.
        assertEquals(0x173776, Paint.of("color-2f6fed-1").edge)
        assertEquals(0x58595b, Paint.of("color-1b1c1f-1").edge)
        assertEquals(0.3f, Paint.of("context").alpha, 0f)
    }

    @Test fun aFaceThatLooksUpShowsItsOwnColorAndTheOthersAreShadesOfIt() {
        val wood = Paint.of("color-d8b27a-1")
        assertArrayEquals(Paint.channels(0xd8b27a), Paint.lit(wood, Point(0f, 0f, 1f)).copyOf(3), 0.001f)
        // The library's pictures use the same shades, in engine/src/nurb/raster.py.
        assertEquals(0.88f, Paint.shade(Point(0f, -1f, 0f)), 0.001f)
        assertEquals(0.74f, Paint.shade(Point(1f, 0f, 0f)), 0.001f)
        assertEquals(0.62f, Paint.shade(Point(0f, 0f, -1f)), 0.001f)
        // A print's side is #c42d12 there.
        assertArrayEquals(Paint.channels(0xc42d12), Paint.lit(Paint.of("part"), Point(1f, 0f, 0f)).copyOf(3), 0.02f)
        val blue = Paint.lit(wood, Point(0f, 0f, 1f), floatArrayOf(89 / 255f, 166 / 255f, 1f))
        assertTrue(blue[0] < 0xd8 / 255f && blue.all { it in 0f..1f })
    }

    @Test fun screwsAreMetalAndGlassIsSeenThrough() {
        assertNotEquals(Paint.of("part").rgb, Paint.of("hardware-steel").rgb)
        val glass = Paint.of("context@@3", Body.Look(0x9cc3dc, clear = true))
        assertEquals(0x9cc3dc, glass.rgb); assertTrue(glass.alpha < 1f)
        assertEquals(1f, Paint.of("context@@4", Body.Look(0x5fa35a, clear = false)).alpha, 0f)
        val bytes = editJson { it.getJSONArray("meshes").getJSONObject(0).put("extras", JSONObject("""{"look":{"color":"#9cc3dc","clear":true}}""")) }
        assertEquals(Body.Look(0x9cc3dc, true), Glb.read(bytes).bodies.firstNotNullOf { it.look })
    }

    private fun rejected(bytes: ByteArray) {
        try { Glb.read(bytes); fail("Malformed geometry was accepted") }
        catch (error: IllegalArgumentException) { assertTrue(error.message?.isNotBlank() == true) }
    }

    private fun buffer(bytes: ByteArray) = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)

    private fun container(document: JSONObject, binary: ByteArray): ByteArray {
        val json = document.toString().toByteArray()
        val padded = (json.size + 3) / 4 * 4
        val result = ByteArray(28 + padded + binary.size)
        buffer(result).putInt(0, 0x46546c67).putInt(4, 2).putInt(8, result.size)
            .putInt(12, padded).putInt(16, 0x4e4f534a).putInt(20 + padded, binary.size).putInt(24 + padded, 0x004e4942)
        json.copyInto(result, 20)
        java.util.Arrays.fill(result, 20 + json.size, 20 + padded, 32.toByte())
        binary.copyInto(result, 28 + padded)
        return result
    }

    private fun editJson(edit: (JSONObject) -> Unit): ByteArray {
        val bytes = golden()
        val oldSize = buffer(bytes).getInt(12)
        val document = JSONObject(String(bytes, 20, oldSize, Charsets.UTF_8))
        edit(document)
        return container(document, bytes.copyOfRange(28 + oldSize, bytes.size))
    }
}
