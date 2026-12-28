package app.nurb.android.link

import android.content.Context
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import app.nurb.android.alerts.Thing
import app.nurb.android.alerts.Things
import app.nurb.android.model.LocalStore
import app.nurb.android.model.NurbModel
import org.bouncycastle.crypto.params.X25519PrivateKeyParameters
import org.bouncycastle.crypto.params.X25519PublicKeyParameters
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import java.io.DataInputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.security.MessageDigest
import java.util.Base64
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import kotlin.concurrent.thread

/**
 * The whole app over a relay and a computer in this file: whatever ends the connection, the parts saved on the phone stay,
 * and only a removal deletes them, and ends each yes to messages. Run it with `-Pfresh`, because it pairs the copy it runs in.
 */
@RunWith(AndroidJUnit4::class)
class SavedPartsTest {
    private val context: Context get() = InstrumentationRegistry.getInstrumentation().targetContext
    private val hostKey = Noise.randomKey()
    private val room = ByteArray(32) { it.toByte() }
    private lateinit var server: ServerSocket
    private lateinit var before: String
    private var mine = false

    @Before fun pairAndSave() {
        val keys = SecureComputerStore(context)
        assumeTrue("This copy is paired with a real computer", keys.read() == null)
        mine = true
        keys.write(Computer("Studio Mac", room, Noise.publicKey(hostKey), Noise.randomKey(), PairingCode.encode(ByteArray(32) { 7 })))
        server = ServerSocket(0, 8, InetAddress.getByName("127.0.0.1"))
        before = CompanionClient.relay; CompanionClient.relay = "ws://127.0.0.1:${server.localPort}"
        LocalStore(context).write("library", JSONObject("""{"parts":[{"id":"p","name":"Hook","state":"built","project":{"id":"c","name":"Hook"}}]}"""))
        LocalStore(context).write("chat:c", JSONObject("""{"rows":[{"id":"1","text":"Here is your hook."}]}"""))
        Things.of(context).agree(Thing("a".repeat(32), "b".repeat(32), "Freezer alarm", "the freezer alarm", listOf("The freezer is getting warm.")), "00", STOP, "address")
    }
    @After fun clear() {
        if (!mine) return
        CompanionClient.relay = before; server.close(); SecureComputerStore(context).clear(); LocalStore(context).clear()
        Things.of(context).run { leave(); toEnd().forEach { ended(it.second) } }
    }

    @Test fun droppedByTheComputer() = staysAfter { upgrade(it); close(it, 4002) }
    @Test fun aRequestTooBigForTheRelay() = staysAfter { upgrade(it); close(it, 1009) }
    @Test fun aLineThatBreaks() = staysAfter { upgrade(it); it.close() }
    @Test fun aComputerTheRelayForgot() = staysAfter { answer(it, "404 Not Found", "") }
    @Test fun aFirewallsPage() = staysAfter { answer(it, "403 Forbidden", "<html>Blocked</html>") }
    @Test fun anAppThatIsTooOld() = staysAfter("Update nurb on this phone") { upgrade(it); helloFromANewerComputer(it) }
    @Test fun removedWhileConnected() = goneAfter { upgrade(it); close(it, 4003) }
    @Test fun removedWhileAway() = goneAfter { answer(it, "403 Forbidden", "") }

    private fun staysAfter(says: String? = null, end: (Socket) -> Unit) = after(end) { model ->
        assertFalse(model.refused)
        if (says != null) assertTrue(model.away, model.away!!.contains(says))
        assertEquals("on the screen", listOf("Hook"), model.parts.map { it.name })
        assertNotNull("the saved library", LocalStore(context).read("library")); assertNotNull("the saved conversation", LocalStore(context).read("chat:c"))
        assertEquals("what may send messages", listOf("Freezer alarm"), Things.of(context).all().map { it.thing.name })
    }
    private fun goneAfter(end: (Socket) -> Unit) = after(end) { model ->
        assertTrue(model.refused)
        assertEquals(0, model.parts.size)
        assertNull(LocalStore(context).read("library")); assertNull(LocalStore(context).read("chat:c"))
        // The relay sends nothing here any more, so the phone may not say that the alarm is on.
        assertEquals(0, Things.of(context).all().size); assertEquals(listOf(STOP), Things.of(context).toEnd().map { it.second })
    }
    /** Connects the real app, ends it once with [end], and looks when the app has said why and has had time to delete. */
    private fun after(end: (Socket) -> Unit, look: (NurbModel) -> Unit) {
        val main = InstrumentationRegistry.getInstrumentation()
        var failed: Throwable? = null
        val relay = thread { runCatching { server.accept().use { end(it) } }.onFailure { failed = it } }
        lateinit var model: NurbModel
        main.runOnMainSync { model = NurbModel(context); model.foreground() }
        try {
            for (attempt in 0 until 100) { if (model.away != null) break; Thread.sleep(100) }
            relay.join(5000); failed?.let { throw it }
            assertNotNull("The app never said why", model.away)
            Thread.sleep(500)
            main.runOnMainSync { look(model) }
        } finally { main.runOnMainSync { model.background(); model.close() } }
    }

    private companion object { const val STOP = "stop" }

    private fun headers(socket: Socket): String {
        socket.soTimeout = 10_000
        val said = StringBuilder()
        while (!said.endsWith("\r\n\r\n")) said.append(socket.getInputStream().read().also { check(it >= 0) }.toChar())
        return said.toString()
    }
    private fun answer(socket: Socket, status: String, page: String) {
        headers(socket)
        val type = if (page.isEmpty()) "" else "Content-Type: text/html\r\n"
        socket.getOutputStream().write("HTTP/1.1 $status\r\n${type}Content-Length: ${page.length}\r\nConnection: close\r\n\r\n$page".toByteArray()); socket.getOutputStream().flush()
    }
    private fun upgrade(socket: Socket) {
        val key = Regex("(?i)sec-websocket-key: (\\S+)").find(headers(socket))!!.groupValues[1]
        val accept = Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-1").digest((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").toByteArray()))
        socket.getOutputStream().write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: $accept\r\n\r\n".toByteArray()); socket.getOutputStream().flush()
    }
    private fun frame(socket: Socket, kind: Int, data: ByteArray) {
        val size = if (data.size < 126) byteArrayOf(data.size.toByte()) else byteArrayOf(126, (data.size shr 8).toByte(), data.size.toByte())
        socket.getOutputStream().write(byteArrayOf((0x80 or kind).toByte()) + size + data); socket.getOutputStream().flush()
    }
    private fun close(socket: Socket, code: Int) { frame(socket, 8, byteArrayOf((code shr 8).toByte(), code.toByte())); Thread.sleep(300) }
    private fun heard(socket: Socket): ByteArray {
        val from = DataInputStream(socket.getInputStream())
        from.readByte()
        val size = (from.readByte().toInt() and 127).let { if (it == 126) from.readUnsignedShort() else it }
        val mask = ByteArray(4).also(from::readFully)
        return ByteArray(size).also(from::readFully).also { for (i in it.indices) it[i] = (it[i].toInt() xor mask[i % 4].toInt()).toByte() }
    }

    /** The computer's half of the greeting in `relay/PROTOCOL.md`, and then an answer to hello that asks for a newer app. */
    private fun helloFromANewerComputer(socket: Socket) {
        frame(socket, 1, """{"t":"host","up":true}""".toByteArray())
        val first = heard(socket)
        var chain = "Noise_IK_25519_ChaChaPoly_SHA256".toByteArray(); var hash = chain
        var key = ByteArray(32)
        fun mix(data: ByteArray) { hash = Noise.sha256(hash, data) }
        fun derive(input: ByteArray): Pair<ByteArray, ByteArray> {
            fun hmac(key: ByteArray, data: ByteArray) = Mac.getInstance("HmacSHA256").run { init(SecretKeySpec(key, "HmacSHA256")); doFinal(data) }
            val mixed = hmac(chain, input); val one = hmac(mixed, byteArrayOf(1))
            return one to hmac(mixed, one + 2)
        }
        fun meet(private: ByteArray, public: ByteArray) {
            val shared = ByteArray(32); X25519PrivateKeyParameters(private, 0).generateSecret(X25519PublicKeyParameters(public, 0), shared, 0)
            derive(shared).let { chain = it.first; key = it.second }
        }
        mix("nurb-relay-1".toByteArray() + room); mix(Noise.publicKey(hostKey))
        val theirs = first.copyOf(32); mix(theirs); meet(hostKey, theirs)
        val sealed = first.copyOfRange(32, 80); val phone = Noise.Cipher(key).open(sealed, hash); mix(sealed); meet(hostKey, phone)
        val payload = first.copyOfRange(80, first.size); Noise.Cipher(key).open(payload, hash); mix(payload)
        val fresh = Noise.randomKey(); mix(Noise.publicKey(fresh)); meet(fresh, theirs); meet(fresh, phone)
        frame(socket, 2, Noise.publicKey(fresh) + Noise.Cipher(key).seal(ByteArray(0), hash))
        val (toComputer, toPhone) = derive(ByteArray(0))
        val channel = Channel(Noise.Cipher(toPhone), Noise.Cipher(toComputer))
        val asked = JSONObject(String(channel.open(heard(socket)).data)); assertEquals("hello", asked.getString("op"))
        val answer = JSONObject().put("id", asked.getLong("id")).put("ok", JSONObject().put("proto", 2).put("min", 2).put("name", "Studio Mac"))
        channel.seal(answer.toString().toByteArray()).forEach { frame(socket, 2, it) }
        Thread.sleep(1000)
    }
}
