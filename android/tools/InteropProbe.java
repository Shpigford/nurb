package app.nurb.android.link;

import org.json.JSONObject;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;

/** Drives the production Java transport against an independent Python Noise responder. */
public final class InteropProbe {
    public static void main(String[] args) throws Exception {
        Thread.setDefaultUncaughtExceptionHandler((thread, error) -> { error.printStackTrace(); System.exit(1); });
        JSONObject fixture = new JSONObject(Files.readString(Path.of(args[0])));
        PairingCode code = PairingCode.parse(fixture.getString("link"));
        CompletableFuture<Void> ready = new CompletableFuture<>();
        CompletableFuture<JSONObject> libraryEvent = new CompletableFuture<>();
        CompletableFuture<JSONObject> chatEvent = new CompletableFuture<>();
        RelayConnection.Listener listener = new RelayConnection.Listener() {
            @Override public void onReady() { ready.complete(null); }
            @Override public void onAway() { ready.completeExceptionally(new IOException("Responder unexpectedly offline")); }
            @Override public void onEvent(JSONObject event) {
                if ("library".equals(event.optString("ev"))) libraryEvent.complete(event);
                if ("chat".equals(event.optString("ev"))) chatEvent.complete(event);
            }
            @Override public void onClosed(RelayConnection.Ending ending) { ready.completeExceptionally(new IOException(ending.message)); }
        };
        try (RelayConnection connection = new RelayConnection(new Computer(code), fixture.getString("relay"), listener, Runnable::run)) {
            connection.open(); ready.get(10, TimeUnit.SECONDS);
            JSONObject paired = connection.ask("pair", new JSONObject().put("proof", code.proof()).put("name", "Android interop test")).get(5, TimeUnit.SECONDS);
            require("Interop responder".equals(paired.getString("name")), "Pair response");
            JSONObject hello = connection.ask("hello", new JSONObject().put("proto", 1).put("min", 1).put("app", "android-test").put("epoch", "").put("after", 0)).get(5, TimeUnit.SECONDS);
            require(hello.getInt("proto") == 1, "Hello version");
            require(libraryEvent.get(5, TimeUnit.SECONDS).getLong("seq") == 42, "Library event");
            require("hello from the host".equals(chatEvent.get(5, TimeUnit.SECONDS).getJSONObject("data").getString("text")), "Chat event");

            char[] letters = new char[200_000]; Arrays.fill(letters, 'x');
            String longText = new String(letters);
            JSONObject echo = connection.ask("echo", new JSONObject().put("text", longText)).get(5, TimeUnit.SECONDS);
            require(longText.equals(echo.getString("text")), "Bidirectional fragmented JSON");

            byte[] blob = connection.blob("large.glb").get(5, TimeUnit.SECONDS);
            require(blob.length == 140_123, "Blob length");
            for (int i = 0; i < blob.length; i++) require(blob[i] == (byte) (i * 17 + 3), "Blob byte " + i);
            byte[] exact = connection.blob("exact.glb").get(5, TimeUnit.SECONDS);
            require(exact.length == 130_000, "Exact boundary blob");
            for (int i = 0; i < exact.length; i++) require(exact[i] == (byte) (i * 17 + 3), "Exact blob byte " + i);

            byte[] photo = new byte[130_051];
            for (int i = 0; i < photo.length; i++) photo[i] = (byte) (i * 7);
            photo[0] = (byte) 255; photo[1] = (byte) 216;
            String uploaded = connection.uploadPhoto(photo).get(5, TimeUnit.SECONDS);
            require(uploaded.matches("[0-9a-f]{32}"), "Photo id");
            JSONObject verified = connection.ask("verify", new JSONObject().put("photo", uploaded)).get(5, TimeUnit.SECONDS);
            require(verified.getInt("bytes") == photo.length, "Upload verified by host");

            boolean refused = false;
            try { connection.ask("unknown.operation", new JSONObject()).get(5, TimeUnit.SECONDS); }
            catch (ExecutionException error) {
                Throwable cause = error.getCause();
                refused = cause instanceof RelayConnection.Refusal && "unsupported".equals(((RelayConnection.Refusal) cause).code);
            }
            require(refused, "Encrypted remote refusal");
            CompletableFuture<JSONObject> pending = connection.ask("stall", new JSONObject());
            connection.close();
            boolean closed = false;
            try { pending.get(5, TimeUnit.SECONDS); } catch (ExecutionException expected) { closed = true; }
            require(closed, "Pending request is completed on close");
            System.out.println(new JSONObject().put("passed", true).put("pair", true).put("hello", true).put("library_event", true)
                .put("chat_event", true).put("fragmented_json_bytes", longText.getBytes(StandardCharsets.UTF_8).length)
                .put("download_bytes", blob.length).put("exact_boundary_download_bytes", exact.length).put("upload_bytes", photo.length)
                .put("encrypted_refusal", true).put("close_settles_requests", true));
        }
        // OkHttp keeps its dispatcher alive for reuse; this one-shot probe has finished.
        System.exit(0);
    }
    private static void require(boolean condition, String context) {
        if (!condition) throw new AssertionError(context);
    }
}
