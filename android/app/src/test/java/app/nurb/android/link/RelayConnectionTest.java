package app.nurb.android.link;

import org.json.JSONObject;
import org.junit.Test;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import static org.junit.Assert.*;

public class RelayConnectionTest {
    private static Computer computer() {
        String key = PairingCode.encode(new byte[32]);
        // The relay-down tests never perform DH, so only the static key's shape matters.
        return new Computer(PairingCode.parse("https://nurb.app/pair#1." + key + "." + key + "." + key));
    }
    private static final class Events implements RelayConnection.Listener {
        final CompletableFuture<Void> away = new CompletableFuture<>();
        final CompletableFuture<RelayConnection.Ending> closed = new CompletableFuture<>();
        @Override public void onReady() { fail("Unexpected encrypted greeting"); }
        @Override public void onAway() { away.complete(null); }
        @Override public void onEvent(JSONObject event) { fail("Unexpected encrypted event"); }
        @Override public void onClosed(RelayConnection.Ending ending) { closed.complete(ending); }
    }
    @Test(timeout = 15000) public void expiredPairingIsRefusedAndCredentialsStayOutOfUrl() throws Exception {
        try (ServerSocket server = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) {
            Events events = new Events();
            RelayConnection connection = new RelayConnection(computer(), "ws://127.0.0.1:" + server.getLocalPort(), events, Runnable::run);
            connection.open();
            try (Socket accepted = server.accept()) {
                accepted.setSoTimeout(5000); String request = headers(accepted.getInputStream());
                assertTrue(request.startsWith("GET /v1/phone HTTP/1.1\r\n"));
                assertTrue(request.toLowerCase(Locale.ROOT).contains("authorization: bearer "));
                assertTrue(request.toLowerCase(Locale.ROOT).contains("x-nurb-room: "));
                accepted.getOutputStream().write("HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".getBytes(StandardCharsets.US_ASCII)); accepted.getOutputStream().flush();
                RelayConnection.Ending ending = events.closed.get(5, TimeUnit.SECONDS);
                assertEquals(RelayConnection.Ending.Kind.REFUSED, ending.kind); assertTrue(ending.message.contains("expired"));
                assertThrows(ExecutionException.class, () -> connection.ask("library.list", new JSONObject()).get(2, TimeUnit.SECONDS));
            } finally { connection.close(); }
        }
    }
    @Test(timeout = 15000) public void relayRetryAfterIsRespected() throws Exception {
        try (ServerSocket server = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) {
            Events events = new Events();
            RelayConnection connection = new RelayConnection(computer(), "ws://127.0.0.1:" + server.getLocalPort(), events, Runnable::run);
            connection.open();
            try (Socket accepted = server.accept()) {
                accepted.setSoTimeout(5000); headers(accepted.getInputStream());
                accepted.getOutputStream().write("HTTP/1.1 429 Too Many Requests\r\nRetry-After: 120\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".getBytes(StandardCharsets.US_ASCII)); accepted.getOutputStream().flush();
                RelayConnection.Ending ending = events.closed.get(5, TimeUnit.SECONDS);
                assertEquals(RelayConnection.Ending.Kind.WAIT, ending.kind); assertEquals(120, ending.retryAfterSeconds);
            } finally { connection.close(); }
        }
    }
    @Test(timeout = 15000) public void offlineComputerDoesNotLeaveRequestsUnresolved() throws Exception {
        try (ServerSocket server = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) {
            Events events = new Events();
            RelayConnection connection = new RelayConnection(computer(), "ws://127.0.0.1:" + server.getLocalPort(), events, Runnable::run);
            connection.open();
            try (Socket accepted = server.accept()) {
                accepted.setSoTimeout(5000); upgrade(accepted);
                byte[] message = "{\"t\":\"host\",\"up\":false}".getBytes(StandardCharsets.UTF_8);
                accepted.getOutputStream().write(0x81); accepted.getOutputStream().write(message.length);
                accepted.getOutputStream().write(message); accepted.getOutputStream().flush();
                events.away.get(5, TimeUnit.SECONDS);
                assertThrows(ExecutionException.class, () -> connection.ask("library.list", new JSONObject()).get(2, TimeUnit.SECONDS));
                connection.close(); events.closed.get(5, TimeUnit.SECONDS);
                assertThrows(ExecutionException.class, () -> connection.blob("part.glb").get(2, TimeUnit.SECONDS));
            } finally { connection.close(); }
        }
    }
    private static PairingCode find(String answer, java.util.concurrent.atomic.AtomicReference<String> request) throws Exception {
        try (ServerSocket server = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) {
            CompletableFuture<PairingCode> found = CompletableFuture.supplyAsync(() -> {
                try { return PairingCode.find(new okhttp3.OkHttpClient(), "ws://127.0.0.1:" + server.getLocalPort(), " 7rk-m4q "); }
                catch (IOException e) { throw new java.util.concurrent.CompletionException(e); }
            });
            try (Socket accepted = server.accept()) {
                accepted.setSoTimeout(5000); request.set(headers(accepted.getInputStream()));
                accepted.getOutputStream().write(answer.getBytes(StandardCharsets.US_ASCII)); accepted.getOutputStream().flush();
                return found.get(5, TimeUnit.SECONDS);
            }
        }
    }
    private static String http(int code, String body) { return "HTTP/1.1 " + code + " X\r\nContent-Length: " + body.length() + "\r\nConnection: close\r\n\r\n" + body; }
    @Test(timeout = 15000) public void sixLettersFindTheComputerAndOnlyTheirHashIsSent() throws Exception {
        java.util.concurrent.atomic.AtomicReference<String> asked = new java.util.concurrent.atomic.AtomicReference<>();
        byte[] key = new byte[32]; key[0] = 9;
        PairingCode code = find(http(200, "{\"room\":\"" + "0a".repeat(32) + "\",\"key\":\"" + PairingCode.encode(key) + "\"}"), asked);
        assertTrue(asked.get().startsWith("GET /v1/code HTTP/1.1\r\n"));
        StringBuilder hash = new StringBuilder();
        for (byte b : Noise.sha256("nurb-find-17RKM4Q".getBytes(StandardCharsets.US_ASCII))) hash.append(String.format("%02x", b & 255));
        assertTrue(asked.get().contains("X-Nurb-Code: " + hash)); assertFalse(asked.get().toUpperCase(Locale.ROOT).contains("7RK"));
        assertEquals(10, code.room[31]); assertArrayEquals(key, code.computerKey);
        byte[] secret = Noise.sha256("nurb-code-17RKM4Q".getBytes(StandardCharsets.US_ASCII));
        assertEquals(PairingCode.encode(Noise.sha256("nurb-join-1".getBytes(StandardCharsets.US_ASCII), secret)), code.joinToken());
    }
    /** How a connection ended for the app, after the relay did [answer] and, once it is a WebSocket, closed it with [close]. */
    private static RelayConnection.Ending ending(String answer, int close) throws Exception {
        try (ServerSocket server = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) {
            Events events = new Events();
            RelayConnection connection = new RelayConnection(computer(), "ws://127.0.0.1:" + server.getLocalPort(), events, Runnable::run);
            connection.open();
            try (Socket accepted = server.accept()) {
                accepted.setSoTimeout(5000);
                if (answer != null) { headers(accepted.getInputStream()); accepted.getOutputStream().write(answer.getBytes(StandardCharsets.US_ASCII)); }
                else { upgrade(accepted); if (close > 0) accepted.getOutputStream().write(new byte[]{(byte) 0x88, 2, (byte) (close >> 8), (byte) close}); else accepted.close(); }
                if (!accepted.isClosed()) accepted.getOutputStream().flush();
                return events.closed.get(5, TimeUnit.SECONDS);
            } finally { connection.close(); }
        }
    }
    @Test(timeout = 30000) public void theSavedPartsOutliveEverythingButARemoval() throws Exception {
        RelayConnection.Ending.Kind removed = RelayConnection.Ending.Kind.REFUSED;
        assertEquals(removed, ending(null, 4003).kind);
        assertEquals(removed, ending(http(403, ""), 0).kind);
        // Dropped by the computer, also over a request too big for it; too big for the relay; and a line that just broke.
        for (int close : new int[]{4002, 1009, 0}) assertEquals("close " + close, RelayConnection.Ending.Kind.LOST, ending(null, close).kind);
        for (int code : new int[]{400, 401, 404, 426, 500}) assertEquals("answer " + code, RelayConnection.Ending.Kind.LOST, ending(http(code, ""), 0).kind);
        assertEquals("a firewall's page", RelayConnection.Ending.Kind.LOST, ending("HTTP/1.1 403 Forbidden\r\nContent-Type: text/html\r\nContent-Length: 2\r\nConnection: close\r\n\r\nno", 0).kind);
    }
    @Test public void onlyBeingRemovedCountsAsRemoved() {
        assertEquals(RelayConnection.Ending.Kind.REFUSED, RelayConnection.closeReason(4003).kind);
        // The phone deletes its saved parts when it was removed, so nothing else may look like that.
        for (int code : new int[]{1000, 1006, 1008, 1009, 4001, 4002}) assertEquals(String.valueOf(code), RelayConnection.Ending.Kind.LOST, RelayConnection.closeReason(code).kind);
        for (int code : new int[]{1013, 4008}) assertEquals(String.valueOf(code), RelayConnection.Ending.Kind.WAIT, RelayConnection.closeReason(code).kind);
    }
    @Test(timeout = 15000) public void aWrongOrOldCodeSaysSo() {
        java.util.concurrent.atomic.AtomicReference<String> asked = new java.util.concurrent.atomic.AtomicReference<>();
        assertTrue(assertThrows(ExecutionException.class, () -> find(http(404, ""), asked)).getCause().getMessage().contains("isn't right"));
        assertTrue(assertThrows(ExecutionException.class, () -> find(http(429, ""), asked)).getCause().getMessage().contains("Too many tries"));
        assertTrue(assertThrows(ExecutionException.class, () -> find(http(200, "{\"room\":\"x\"}"), asked)).getCause().getMessage().contains("Can't reach"));
        for (String no : new String[]{"", "7RKM4", "7RKM4QQ", "O0I1LU", "https://nurb.app/pair#1"}) assertNull(no, PairingCode.tidy(no));
    }
    @Test(timeout = 15000) public void reportsAreOfferedOnlyWhileSomebodyTakesThem() throws Exception {
        for (int code : new int[]{401, 404, 503}) try (ServerSocket server = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) {
            CompletableFuture<Boolean> taken = CompletableFuture.supplyAsync(() -> Report.taken(new okhttp3.OkHttpClient(), "http://127.0.0.1:" + server.getLocalPort()));
            try (Socket accepted = server.accept()) {
                accepted.setSoTimeout(5000); assertTrue(headers(accepted.getInputStream()).startsWith("GET /v1/report "));
                accepted.getOutputStream().write(http(code, "").getBytes(StandardCharsets.US_ASCII)); accepted.getOutputStream().flush();
                assertEquals(code == 401, taken.get(5, TimeUnit.SECONDS));
            }
        }
        assertFalse(Report.taken(new okhttp3.OkHttpClient(), "http://127.0.0.1:1"));
    }
    @Test(timeout = 15000) public void aReportCarriesTheReplyAndTheReasonOnly() throws Exception {
        try (ServerSocket server = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) {
            CompletableFuture<Void> sent = CompletableFuture.runAsync(() -> {
                try { Report.send(new okhttp3.OkHttpClient(), "http://127.0.0.1:" + server.getLocalPort(), "Something rude", " It insulted me "); }
                catch (IOException e) { throw new java.util.concurrent.CompletionException(e); }
            });
            try (Socket accepted = server.accept()) {
                accepted.setSoTimeout(5000); String asked = headers(accepted.getInputStream());
                assertTrue(asked.startsWith("POST /v1/report HTTP/1.1\r\n"));
                java.util.regex.Matcher size = java.util.regex.Pattern.compile("(?i)content-length: (\\d+)").matcher(asked); assertTrue(size.find());
                JSONObject body = new JSONObject(new String(accepted.getInputStream().readNBytes(Integer.parseInt(size.group(1))), StandardCharsets.UTF_8));
                assertEquals(2, body.length()); assertEquals("Something rude", body.getString("reply")); assertEquals("It insulted me", body.getString("reason"));
                accepted.getOutputStream().write(http(503, "").getBytes(StandardCharsets.US_ASCII)); accepted.getOutputStream().flush();
                assertTrue(assertThrows(ExecutionException.class, () -> sent.get(5, TimeUnit.SECONDS)).getCause().getMessage().contains("hello@nurb.app"));
            }
        }
    }
    private static String headers(InputStream input) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream(); int state = 0;
        while (bytes.size() < 16_384) {
            int next = input.read(); if (next < 0) throw new IOException("Connection ended before headers"); bytes.write(next);
            int expected = (state % 2 == 0) ? '\r' : '\n';
            state = next == expected ? state + 1 : (next == '\r' ? 1 : 0);
            if (state == 4) return new String(bytes.toByteArray(), StandardCharsets.US_ASCII);
        }
        throw new IOException("Headers too large");
    }
    private static void upgrade(Socket socket) throws Exception {
        String request = headers(socket.getInputStream()); Map<String, String> headers = new HashMap<>();
        for (String line : request.split("\r\n")) {
            int colon = line.indexOf(':'); if (colon > 0) headers.put(line.substring(0, colon).toLowerCase(Locale.ROOT), line.substring(colon + 1).trim());
        }
        String key = headers.get("sec-websocket-key"); assertNotNull(key);
        String accept = Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-1").digest((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes(StandardCharsets.US_ASCII)));
        String reply = "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n";
        socket.getOutputStream().write(reply.getBytes(StandardCharsets.US_ASCII)); socket.getOutputStream().flush();
    }
}
