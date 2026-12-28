package app.nurb.android.link;

import org.json.JSONException;
import org.json.JSONObject;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import okhttp3.OkHttpClient;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;
import okio.ByteString;

/** One relay socket. All cipher and framing state stays on one serial executor. */
final class RelayConnection implements AutoCloseable {
    interface Listener {
        void onReady();
        void onAway();
        void onEvent(JSONObject event);
        void onClosed(Ending ending);
    }
    static final class Ending {
        enum Kind { LOST, REFUSED, WAIT }
        final Kind kind;
        final String message;
        final long retryAfterSeconds;
        Ending(Kind kind, String message, long retryAfterSeconds) { this.kind = kind; this.message = message; this.retryAfterSeconds = retryAfterSeconds; }
    }
    public static final class Refusal extends IOException {
        public final String code;
        Refusal(String code, String message) { super(message); this.code = code; }
    }
    /** The connection went, and not the request: the same one can go again on the next. */
    static final class Lost extends IOException { Lost(String message) { super(message); } }
    private static final int MAX_PENDING = 16;
    static final OkHttpClient HTTP = new OkHttpClient.Builder().connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(0, TimeUnit.SECONDS).pingInterval(20, TimeUnit.SECONDS).build();
    private final ScheduledExecutorService serial = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread thread = new Thread(r, "nurb-relay"); thread.setDaemon(true); return thread;
    });
    private final Computer computer;
    private final String relay;
    private final Listener listener;
    private final Executor callbacks;
    private final OkHttpClient http;
    private final Map<Long, Pending> pending = new HashMap<>();
    private final Downloads downloads = new Downloads(this::piece, this::dispatch);
    private WebSocket socket;
    private Noise.Greeting greeting;
    private Channel channel;
    private long lastId;
    private long greetingNumber;
    private boolean opened;
    private volatile boolean ended;

    private static final class Pending {
        final CompletableFuture<byte[]> result = new CompletableFuture<>();
        final boolean blob;
        ScheduledFuture<?> timeout;
        Pending(boolean blob) { this.blob = blob; }
        void fail(Throwable error) { if (timeout != null) timeout.cancel(false); result.completeExceptionally(error); }
        void complete(byte[] bytes) { if (timeout != null) timeout.cancel(false); result.complete(bytes); }
    }
    RelayConnection(Computer computer, String relay, Listener listener, Executor callbacks) { this(computer, relay, listener, callbacks, HTTP); }
    RelayConnection(Computer computer, String relay, Listener listener, Executor callbacks, OkHttpClient http) {
        this.computer = computer; this.relay = relay; this.listener = listener; this.callbacks = callbacks; this.http = http;
    }
    void open() {
        dispatch(() -> {
            if (opened || ended) return;
            opened = true;
            socket = http.newWebSocket(computer.request(relay), new WebSocketListener() {
                @Override public void onMessage(WebSocket webSocket, String text) { dispatch(() -> receiveControl(text)); }
                @Override public void onMessage(WebSocket webSocket, ByteString bytes) {
                    if (bytes.size() > Channel.MAX_FRAME) dispatch(() -> end(lost("The relay sent an oversized frame.")));
                    else { byte[] frame = bytes.toByteArray(); dispatch(() -> receiveFrame(frame)); }
                }
                @Override public void onClosing(WebSocket webSocket, int code, String reason) { webSocket.close(code, null); dispatch(() -> end(closeReason(code))); }
                @Override public void onClosed(WebSocket webSocket, int code, String reason) { dispatch(() -> end(closeReason(code))); }
                @Override public void onFailure(WebSocket webSocket, Throwable failure, Response response) {
                    dispatch(() -> end(httpReason(response)));
                    // The person sees a plain reason; the log keeps the real one. Plain JVM tests have no Android log.
                    try { android.util.Log.w("nurb", "Relay connection failed" + (response != null ? " (HTTP " + response.code() + ")" : ""), failure); } catch (RuntimeException ignored) { }
                }
            });
        });
    }
    CompletableFuture<JSONObject> ask(String operation, JSONObject args) { return decode(post(operation, args, false)); }
    private CompletableFuture<JSONObject> decode(CompletableFuture<byte[]> response) {
        return response.thenApply(bytes -> {
            try {
                JSONObject answer = new JSONObject(new String(bytes, StandardCharsets.UTF_8));
                JSONObject ok = answer.optJSONObject("ok");
                if (ok == null) throw new JSONException("No answer object");
                return ok;
            } catch (JSONException e) { throw new java.util.concurrent.CompletionException(new IOException("The computer sent an unreadable answer.", e)); }
        });
    }
    CompletableFuture<byte[]> blob(String name) { return downloads.read(name); }
    private CompletableFuture<byte[]> piece(String name, int offset) {
        try { return post("blob.get", new JSONObject().put("blob", name).put("offset", offset), true); }
        catch (JSONException e) { CompletableFuture<byte[]> failed = new CompletableFuture<>(); failed.completeExceptionally(e); return failed; }
    }
    CompletableFuture<String> uploadPhoto(String id, byte[] jpeg) {
        CompletableFuture<String> result = new CompletableFuture<>();
        if (jpeg.length < 3 || jpeg.length > (10 << 20) || (jpeg[0] & 255) != 255 || (jpeg[1] & 255) != 216) {
            result.completeExceptionally(new IOException("Choose a JPEG photo no larger than 10 MB.")); return result;
        }
        return upload("photo", id, null, jpeg, "The photo upload did not advance correctly.");
    }
    CompletableFuture<String> uploadFile(String id, String name, byte[] bytes) {
        CompletableFuture<String> result = new CompletableFuture<>();
        if (name == null || name.trim().isEmpty()) {
            result.completeExceptionally(new IOException("That file needs a name.")); return result;
        }
        if (bytes.length == 0) {
            result.completeExceptionally(new IOException(name + " is empty.")); return result;
        }
        if (bytes.length > (40 << 20)) {
            result.completeExceptionally(new IOException(name + " is too big to send (over 40 MB).")); return result;
        }
        return upload("file", id, name, bytes, "The file upload did not advance correctly.");
    }
    /** The phone picks the id, so an upload the connection cut off goes on where it stopped. */
    private CompletableFuture<String> upload(String kind, String id, String name, byte[] bytes, String orderError) {
        CompletableFuture<String> result = new CompletableFuture<>();
        StringBuilder hash = new StringBuilder(64);
        for (byte value : Noise.sha256(bytes)) hash.append(String.format(Locale.ROOT, "%02x", value & 255));
        try {
            JSONObject args = new JSONObject().put(kind, id).put("size", bytes.length).put("sha256", hash.toString());
            if (name != null) args.put("name", name);
            ask(kind + ".begin", args).whenComplete((begun, failure) -> {
                if (failure != null) { result.completeExceptionally(failure); return; }
                int offset = begun.optInt("offset", -1);
                if (offset < 0 || offset > bytes.length) result.completeExceptionally(new IOException("The computer sent an invalid upload offset."));
                else uploadPiece(kind, id, bytes, offset, orderError, result);
            });
        } catch (JSONException e) { result.completeExceptionally(e); }
        return result;
    }
    private void uploadPiece(String kind, String id, byte[] data, int offset, String orderError, CompletableFuture<String> result) {
        if (result.isDone()) return;
        if (offset == data.length) { result.complete(id); return; }
        int end = Math.min(offset + Channel.PIECE_SIZE, data.length);
        try {
            JSONObject args = new JSONObject().put(kind, id).put("offset", offset);
            decode(post(kind + ".put", args, false, Arrays.copyOfRange(data, offset, end))).whenComplete((answer, failure) -> {
                if (failure != null) { result.completeExceptionally(failure); return; }
                if (answer.optInt("offset", -1) != end) { result.completeExceptionally(new IOException(orderError)); return; }
                uploadPiece(kind, id, data, end, orderError, result);
            });
        } catch (JSONException e) { result.completeExceptionally(e); }
    }
    private CompletableFuture<byte[]> post(String operation, JSONObject args, boolean blob) { return post(operation, args, blob, null); }
    private CompletableFuture<byte[]> post(String operation, JSONObject args, boolean blob, byte[] piece) {
        Pending asked = new Pending(blob);
        if (ended) { asked.fail(new Lost("The connection is closed.")); return asked.result; }
        // JSONObject is mutable. Snapshot before handing the request to another thread.
        final String arguments = args == null ? "{}" : args.toString();
        boolean accepted = dispatch(() -> {
            if (ended || channel == null) { asked.fail(new Lost("Your computer is not connected.")); return; }
            if (pending.size() >= MAX_PENDING) { asked.fail(new Refusal("starting", "The computer is busy. Try again shortly.")); return; }
            if (lastId == 0xffff_ffffL) { asked.fail(new Lost("The connection needs to be renewed.")); end(lost("Renewing the encrypted connection.")); return; }
            long id = ++lastId;
            try {
                byte[] json = new JSONObject().put("id", id).put("op", operation).put("args", new JSONObject(arguments)).toString().getBytes(StandardCharsets.UTF_8);
                if (json.length > Channel.MAX_REQUEST) { asked.fail(new IOException("The message is too large.")); return; }
                pending.put(id, asked);
                asked.timeout = serial.schedule(() -> {
                    if (pending.remove(id) != null) {
                        asked.fail(new Lost("The computer did not answer in time. Check that nurb is still open there."));
                        end(lost("The computer stopped answering."));
                    }
                }, "part.file".equals(operation) || "part.open".equals(operation) ? 90 : 45, TimeUnit.SECONDS);
                for (byte[] frame : channel.seal(json)) send(frame);
                if (piece != null) send(channel.sealPiece(id, piece));
            } catch (Exception e) { pending.remove(id); asked.fail(e); end(lost("The encrypted request could not be sent.")); }
        });
        if (!accepted) asked.fail(new Lost("The connection is closed."));
        return asked.result;
    }
    private void receiveControl(String text) {
        if (ended) return;
        try {
            if (text.length() > 4096) throw new IOException("Control frame too large");
            JSONObject control = new JSONObject(text);
            if (!"host".equals(control.optString("t"))) return;
            channel = null; greeting = null; greetingNumber++;
            failPending(new Lost("The computer connection changed."));
            if (!control.getBoolean("up")) { emit(listener::onAway); return; }
            greeting = computer.greeting();
            send(greeting.first());
            long number = greetingNumber;
            serial.schedule(() -> { if (!ended && greeting != null && greetingNumber == number) end(lost("Your computer did not finish connecting.")); }, 8, TimeUnit.SECONDS);
        } catch (Exception e) { end(lost("The relay sent an invalid connection update.")); }
    }
    private void receiveFrame(byte[] frame) {
        if (ended) return;
        try {
            if (greeting != null) {
                if (frame.length != 48) throw new GeneralSecurityException("Invalid greeting size");
                Noise.Opened answer = greeting.second(frame);
                if (answer.payload.length != 0) throw new GeneralSecurityException("Unexpected greeting payload");
                greeting = null; channel = new Channel(answer.send, answer.receive);
                emit(listener::onReady); return;
            }
            if (channel == null) throw new GeneralSecurityException("No encrypted channel");
            Channel.Heard heard = channel.open(frame);
            if (heard == null) return;
            if (heard.blob) {
                Pending asked = pending.remove(heard.id);
                if (asked != null) {
                    if (!asked.blob) { asked.fail(new IOException("Unexpected file response.")); throw new IOException("Wrong response kind"); }
                    asked.complete(heard.data);
                }
                return;
            }
            JSONObject object = new JSONObject(new String(heard.data, StandardCharsets.UTF_8));
            if (object.has("id")) {
                long id = object.getLong("id");
                if (id < 1 || id > 0xffff_ffffL) throw new IOException("Invalid response id");
                Pending asked = pending.remove(id);
                if (asked == null) return;
                JSONObject refusal = object.optJSONObject("err");
                if (refusal != null) asked.fail(new Refusal(refusal.optString("code"), refusal.optString("message", "The computer could not complete this request.")));
                else if (asked.blob || object.optJSONObject("ok") == null) asked.fail(new IOException("The computer sent an unexpected answer."));
                else asked.complete(heard.data);
            } else if (object.has("ev")) emit(() -> listener.onEvent(object));
            else throw new IOException("Response has no id or event");
        } catch (Exception e) { end(lost("The encrypted connection could not be verified. Reconnecting is required.")); }
    }
    private void send(byte[] frame) throws IOException { if (socket == null || !socket.send(ByteString.of(frame))) throw new Lost("The relay connection is closed"); }
    private void failPending(Exception failure) {
        Pending[] old = pending.values().toArray(new Pending[0]); pending.clear();
        for (Pending asked : old) asked.fail(failure);
    }
    private void end(Ending reason) {
        if (ended) return;
        ended = true; greeting = null; channel = null;
        failPending(new Lost(reason.message));
        if (socket != null) socket.cancel();
        emit(() -> listener.onClosed(reason)); serial.shutdown();
    }
    private void emit(Runnable callback) { try { callbacks.execute(callback); } catch (RejectedExecutionException ignored) { } }
    private boolean dispatch(Runnable work) { try { serial.execute(work); return true; } catch (RejectedExecutionException ignored) { return false; } }
    private static final String NO_CODE = "This code has expired or was used already. Create a new one on your computer in Settings > Devices.";
    private static Ending lost(String message) { return new Ending(Ending.Kind.LOST, message, 0); }
    static Ending closeReason(int code) {
        if (code == 4003) return new Ending(Ending.Kind.REFUSED, NO_CODE, 0);
        // The computer also ends a connection over one request it can't take, and the phone is still paired then.
        if (code == 4002) return lost("The computer ended the connection. Try again.");
        if (code == 4008 || code == 1013) return new Ending(Ending.Kind.WAIT, "The relay is temporarily unavailable. Reconnecting shortly.", 60);
        return lost("The connection was interrupted. Reconnecting shortly.");
    }
    private static Ending httpReason(Response response) {
        if (response != null) {
            // The relay's own 403 has no page. One with a page is from something on the way, which knows nothing of this phone.
            if (response.code() == 403 && response.header("Content-Type") == null) return new Ending(Ending.Kind.REFUSED, NO_CODE, 0);
            if (response.code() == 429 || response.code() == 503) {
                long delay = 60;
                try { delay = Long.parseLong(response.header("Retry-After", "60")); } catch (NumberFormatException ignored) { }
                return new Ending(Ending.Kind.WAIT, "The relay is temporarily unavailable. Reconnecting shortly.", Math.max(1, Math.min(delay, 3600)));
            }
        }
        return lost("Can't connect. Check the internet connection on this phone.");
    }
    @Override public void close() { dispatch(() -> end(lost("Disconnected."))); }
}
