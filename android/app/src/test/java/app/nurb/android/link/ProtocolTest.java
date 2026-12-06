package app.nurb.android.link;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.Arrays;
import java.util.List;
import okhttp3.Request;
import static org.junit.Assert.*;

public class ProtocolTest {
    private static JSONObject fixture() throws Exception {
        try (InputStream input = ProtocolTest.class.getResourceAsStream("/noise-ik-25519-chachapoly-sha256.json")) {
            assertNotNull(input);
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            byte[] block = new byte[4096]; int count;
            while ((count = input.read(block)) != -1) bytes.write(block, 0, count);
            return new JSONObject(new String(bytes.toByteArray(), StandardCharsets.UTF_8));
        }
    }
    private static byte[] hex(String value) {
        byte[] bytes = new byte[value.length() / 2];
        for (int i = 0; i < bytes.length; i++) bytes[i] = (byte) Integer.parseInt(value.substring(i * 2, i * 2 + 2), 16);
        return bytes;
    }
    private static Noise.Greeting greeting(JSONObject vector) throws Exception {
        return new Noise.Greeting(hex(vector.getString("init_prologue")), hex(vector.getString("init_static")),
            hex(vector.getString("init_remote_static")), hex(vector.getString("init_ephemeral")));
    }
    @Test public void matchesPublishedNoiseVectorInBothDirections() throws Exception {
        JSONObject vector = fixture(); JSONArray messages = vector.getJSONArray("messages");
        Noise.Greeting greeting = greeting(vector);
        assertArrayEquals(hex(messages.getJSONObject(0).getString("ciphertext")), greeting.first(hex(messages.getJSONObject(0).getString("payload"))));
        Noise.Opened opened = greeting.second(hex(messages.getJSONObject(1).getString("ciphertext")));
        assertArrayEquals(hex(messages.getJSONObject(1).getString("payload")), opened.payload);
        for (int i = 2; i < messages.length(); i++) {
            JSONObject message = messages.getJSONObject(i);
            byte[] plain = hex(message.getString("payload")); byte[] sealed = hex(message.getString("ciphertext"));
            if ((i & 1) == 0) assertArrayEquals(sealed, opened.send.seal(plain)); else assertArrayEquals(plain, opened.receive.open(sealed));
        }
    }
    @Test public void rejectsWrongComputerAndReusedGreeting() throws Exception {
        JSONObject vector = fixture();
        Noise.Greeting greeting = new Noise.Greeting(new byte[0], Noise.randomKey(), Noise.publicKey(Noise.randomKey()));
        assertEquals(96, greeting.first().length);
        assertThrows(GeneralSecurityException.class, greeting::first);
        assertThrows(GeneralSecurityException.class, () -> greeting.second(hex(vector.getJSONArray("messages").getJSONObject(1).getString("ciphertext"))));
        assertThrows(GeneralSecurityException.class, () -> greeting.second(new byte[48]));
    }
    @Test public void rejectsLowOrderComputerKeys() throws Exception {
        Noise.Greeting greeting = new Noise.Greeting(new byte[0], Noise.randomKey(), new byte[32]);
        assertThrows(GeneralSecurityException.class, greeting::first);
    }
    @Test public void rejectsTruncatedGreeting() throws Exception {
        Noise.Greeting greeting = greeting(fixture()); greeting.first();
        assertThrows(GeneralSecurityException.class, () -> greeting.second(new byte[47]));
    }
    private static Channel[] channels() {
        byte[] send = new byte[32]; Arrays.fill(send, (byte) 17);
        byte[] receive = new byte[32]; Arrays.fill(receive, (byte) 61);
        return new Channel[]{new Channel(new Noise.Cipher(send), new Noise.Cipher(receive)), new Channel(new Noise.Cipher(receive), new Noise.Cipher(send))};
    }
    @Test public void fragmentsLongJsonAndRestoresEveryByte() throws Exception {
        Channel[] pair = channels(); byte[] json = new byte[200_000];
        for (int i = 0; i < json.length; i++) json[i] = (byte) (i * 7);
        List<byte[]> frames = pair[0].seal(json); assertEquals(4, frames.size());
        for (int i = 0; i < frames.size(); i++) {
            assertTrue(frames.get(i).length <= 65_535);
            Channel.Heard heard = pair[1].open(frames.get(i));
            if (i < frames.size() - 1) assertNull(heard); else { assertFalse(heard.blob); assertArrayEquals(json, heard.data); }
        }
    }
    @Test public void rejectsReplayReorderingAndTamperingWithoutAdvancingNonce() throws Exception {
        Channel[] pair = channels();
        byte[] first = pair[0].seal("one".getBytes(StandardCharsets.UTF_8)).get(0);
        byte[] second = pair[0].seal("two".getBytes(StandardCharsets.UTF_8)).get(0);
        assertThrows(GeneralSecurityException.class, () -> pair[1].open(second));
        assertArrayEquals("one".getBytes(StandardCharsets.UTF_8), pair[1].open(first).data);
        assertThrows(GeneralSecurityException.class, () -> pair[1].open(first));
        byte[] altered = second.clone(); altered[0] ^= 1;
        assertThrows(GeneralSecurityException.class, () -> pair[1].open(altered));
        assertArrayEquals("two".getBytes(StandardCharsets.UTF_8), pair[1].open(second).data);
    }
    @Test public void blobIdsAreUnsignedBigEndianAndPiecesAreBounded() throws Exception {
        Channel[] pair = channels(); byte[] content = new byte[65_000]; Arrays.fill(content, (byte) 42);
        Channel.Heard heard = pair[1].open(pair[0].sealPiece(0xfedcba98L, content));
        assertTrue(heard.blob); assertEquals(0xfedcba98L, heard.id); assertArrayEquals(content, heard.data);
        assertThrows(GeneralSecurityException.class, () -> pair[0].sealPiece(1, new byte[65_001]));
        assertThrows(GeneralSecurityException.class, () -> pair[0].sealPiece(0, new byte[0]));
        assertThrows(GeneralSecurityException.class, () -> pair[0].sealPiece(0x1_0000_0000L, new byte[0]));
    }
    @Test public void outboundJsonIsLimitedToOneMiB() throws Exception {
        Channel[] pair = channels();
        assertThrows(GeneralSecurityException.class, () -> pair[0].seal(new byte[(1 << 20) + 1]));
        assertArrayEquals(new byte[0], pair[1].open(pair[0].seal(new byte[0]).get(0)).data);
    }
    @Test public void inboundJsonIsLimitedToEightMiB() throws Exception {
        byte[] key = new byte[32]; Noise.Cipher sender = new Noise.Cipher(key);
        Channel receiver = new Channel(new Noise.Cipher(key), new Noise.Cipher(key));
        byte[] partial = new byte[Channel.JSON_BODY + 1]; partial[0] = 1; int bytes = 0;
        while (bytes + Channel.JSON_BODY <= Channel.MAX_RESPONSE) { assertNull(receiver.open(sender.seal(partial))); bytes += Channel.JSON_BODY; }
        assertThrows(GeneralSecurityException.class, () -> receiver.open(sender.seal(partial)));
    }
    @Test public void rejectsInvalidKindsAndFrames() throws Exception {
        byte[] key = new byte[32]; Channel receiver = new Channel(new Noise.Cipher(key), new Noise.Cipher(key)); Noise.Cipher sender = new Noise.Cipher(key);
        assertThrows(GeneralSecurityException.class, () -> receiver.open(new byte[16]));
        assertThrows(GeneralSecurityException.class, () -> receiver.open(new byte[65_536]));
        assertThrows(GeneralSecurityException.class, () -> receiver.open(sender.seal(new byte[]{3})));
        assertThrows(GeneralSecurityException.class, () -> receiver.open(sender.seal(new byte[]{2, 0, 0})));
        assertThrows(GeneralSecurityException.class, () -> receiver.open(sender.seal(ByteBuffer.allocate(5).put((byte) 2).putInt(0).array())));
    }
    private static String validLink() {
        byte[] key = new byte[32]; Arrays.fill(key, (byte) 7); String field = PairingCode.encode(key);
        return "https://nurb.app/pair#1." + field + "." + field + "." + field;
    }
    @Test public void pairingTokensHaveSeparateCryptographicDomains() {
        PairingCode code = PairingCode.parse(" \n" + validLink() + "\n"); byte[] secret = new byte[32]; Arrays.fill(secret, (byte) 7);
        assertEquals(PairingCode.encode(Noise.sha256("nurb-join-1".getBytes(StandardCharsets.UTF_8), secret)), code.joinToken());
        assertEquals(43, code.joinToken().length()); assertNotEquals(code.joinToken(), code.proof());
    }
    @Test public void rejectsUntrustedAndMalformedPairingUrls() {
        String link = validLink();
        String[] bad = {"", "hello", "https://nurb.app/pair", link.replace("https:", "http:"), link.replace("nurb.app", "nurb.app.evil.example"),
            link.replace("nurb.app", "attacker@nurb.app"), link.replace("nurb.app", "nurb.app:443"), link.replace("/pair#", "/pair?track=1#"),
            link.replace("/pair#", "/pair/#"), link.replace("#1.", "#2."), link + ".extra", link + "=", link.substring(0, link.length() - 1), link.replace("#1.", "#1.%41")};
        for (String value : bad) assertThrows(value, IllegalArgumentException.class, () -> PairingCode.parse(value));
    }
    @Test public void credentialsTravelInHeadersAndRoundTripWithoutLosingKeys() throws Exception {
        PairingCode code = PairingCode.parse(validLink()); Computer computer = new Computer(code).named("Studio Mac");
        Request request = computer.request("wss://relay.nurb.app");
        assertEquals("https://relay.nurb.app/v1/phone", request.url().toString());
        assertEquals("Bearer " + code.joinToken(), request.header("Authorization"));
        assertEquals("0707070707070707070707070707070707070707070707070707070707070707", request.header("X-Nurb-Room"));
        assertFalse(request.url().toString().contains(code.joinToken()));
        Computer restored = Computer.fromJson(computer.json());
        assertEquals("Studio Mac", restored.name); assertEquals(computer.json().toString(), restored.json().toString());
        assertThrows(IllegalArgumentException.class, () -> computer.request("ws://relay.nurb.app"));
    }
}
