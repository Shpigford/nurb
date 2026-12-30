package app.nurb.android.link;

import android.content.Context;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.IOException;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

/**
 * The Android companion's encrypted connection and pairing lifecycle.
 * Listener calls run on the main thread. Future continuations run off the main thread.
 * Call connect on foreground and disconnect on background; explicit requests are never
 * replayed automatically after an interrupted connection.
 */
public final class CompanionClient implements AutoCloseable {
    public enum State { UNPAIRED, CONNECTING, AWAY, OUTDATED, READY, REFUSED, DISCONNECTED }
    public interface Listener {
        void onStatus(State state, String message);
        void onReady(JSONObject hello);
        void onEvent(JSONObject event);
    }
    /** A debug build can be pointed at a relay on the computer it is tested from. */
    public static volatile String relay = "wss://relay.nurb.app";
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ScheduledExecutorService worker = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread thread = new Thread(r, "nurb-companion"); thread.setDaemon(true); return thread;
    });
    private final SecureComputerStore store;
    private final String version;
    private final Listener listener;
    private volatile Computer computer;
    private volatile RelayConnection connection;
    private volatile boolean ready;
    private volatile Set<String> operations = Collections.emptySet();
    private boolean foreground;
    private volatile long generation;
    private int retry;
    private String epoch = "";
    private long sequence;
    private String loadFailure;
    private ScheduledFuture<?> reconnect;
    private ScheduledFuture<?> heartbeat;
    private ScheduledFuture<?> pairTimeout;
    private CompletableFuture<JSONObject> pairing;

    public CompanionClient(Context context, Listener listener) {
        this.listener = listener;
        String found;
        try { found = context.getPackageManager().getPackageInfo(context.getPackageName(), 0).versionName; } catch (android.content.pm.PackageManager.NameNotFoundException e) { found = "?"; }
        version = found;
        store = new SecureComputerStore(context.getApplicationContext());
        worker.execute(() -> {
            try { computer = store.read(); } catch (IOException e) { loadFailure = e.getMessage(); }
        });
    }
    public boolean isPaired() { return computer != null; }
    public boolean isReady() { return ready; }
    /** Store screenshots show this in place of the real computer's name. Set only in debug builds. */
    public static volatile String shownName;
    public String computerName() { if (shownName != null) return shownName; Computer saved = computer; return saved == null ? "your computer" : saved.name; }
    public boolean supports(String operation) { return ready && operations.contains(operation); }

    public void connect() {
        worker.execute(() -> {
            foreground = true;
            if (connection != null) return;
            if (computer == null) { status(State.UNPAIRED, loadFailure == null ? "Connect to nurb on your computer." : loadFailure); return; }
            retry = 0; start(computer, null, null);
        });
    }
    /** The phone has a network again, so the next try is now and not when the last pause is over. */
    public void networkBack() {
        worker.execute(() -> {
            if (!foreground || connection != null || computer == null) return;
            retry = 0; start(computer, null, null);
        });
    }
    /** Pairs from what the squares say, or from the six letters under them. */
    public CompletableFuture<JSONObject> pair(String text) {
        CompletableFuture<JSONObject> result = new CompletableFuture<>();
        worker.execute(() -> {
            final PairingCode code;
            try { code = PairingCode.tidy(text) != null ? PairingCode.find(RelayConnection.HTTP, relay, text) : PairingCode.parse(text); }
            catch (IOException | IllegalArgumentException e) { result.completeExceptionally(e); return; }
            stopConnection("The previous connection was replaced.");
            foreground = true; pairing = result; retry = 0; epoch = ""; sequence = 0;
            start(new Computer(code), code, result);
            long attempt = generation;
            pairTimeout = worker.schedule(() -> {
                if (attempt != generation || result.isDone()) return;
                result.completeExceptionally(new IOException("Pairing timed out. Keep nurb open on your computer and create a new code in Settings > Devices."));
                stopConnection("Pairing timed out.");
                status(State.AWAY, "Could not finish pairing. Create a new code and try again.");
            }, 25, TimeUnit.SECONDS);
        });
        return result;
    }
    public CompletableFuture<JSONObject> request(String operation, JSONObject args) {
        RelayConnection active = connection;
        if (!ready || active == null) return failed(new RelayConnection.Lost("Connect to your computer before continuing."));
        if (!operations.contains(operation)) return failed(new IOException("Update nurb on your computer to use this feature."));
        return active.ask(operation, args);
    }
    /** The paired computer's room at the relay, or null without one. */
    public String room() { Computer saved = computer; return saved == null ? null : saved.room(); }
    /** Says yes to a thing at the relay, itself and not through the computer. Blocks. */
    public int follow(String thing, String list, String address, String stop) {
        Computer saved = computer;
        return saved == null ? 403 : Follow.yes(RelayConnection.HTTP, relay, saved.join(), saved.room(), thing, list, address, stop);
    }
    /** The computer's code for saying no, or null when it was the connection that failed. */
    public static String refusal(Throwable failure) {
        for (Throwable cause = failure; cause != null; cause = cause.getCause()) if (cause instanceof RelayConnection.Refusal) return ((RelayConnection.Refusal) cause).code;
        return null;
    }
    /** True when the connection went, so the same request can go again on the next one. */
    public static boolean lost(Throwable failure) {
        for (Throwable cause = failure; cause != null; cause = cause.getCause()) if (cause instanceof RelayConnection.Lost) return true;
        return false;
    }
    public CompletableFuture<byte[]> blob(String name) {
        RelayConnection active = connection;
        if (!ready || active == null) return failed(new RelayConnection.Lost("Connect to your computer to download this part."));
        return active.blob(name);
    }
    public CompletableFuture<String> uploadPhoto(String photo, byte[] jpeg) {
        CompletableFuture<String> result = new CompletableFuture<>();
        worker.execute(() -> {
            RelayConnection active = connection;
            if (!ready || active == null) { result.completeExceptionally(new RelayConnection.Lost("Connect to your computer before attaching a photo.")); return; }
            if (!operations.contains("photo.begin") || !operations.contains("photo.put")) {
                result.completeExceptionally(new IOException("Update nurb on your computer to attach photos.")); return;
            }
            active.uploadPhoto(photo, jpeg).whenComplete((id, error) -> { if (error == null) result.complete(id); else result.completeExceptionally(error); });
        });
        return result;
    }
    public CompletableFuture<String> uploadFile(String file, String name, byte[] bytes) {
        CompletableFuture<String> result = new CompletableFuture<>();
        worker.execute(() -> {
            RelayConnection active = connection;
            if (!ready || active == null) { result.completeExceptionally(new RelayConnection.Lost("Connect to your computer before attaching a file.")); return; }
            if (!operations.contains("file.begin") || !operations.contains("file.put")) {
                result.completeExceptionally(new IOException("Update nurb on your computer to attach files.")); return;
            }
            active.uploadFile(file, name, bytes).whenComplete((id, error) -> { if (error == null) result.complete(id); else result.completeExceptionally(error); });
        });
        return result;
    }
    public void disconnect() {
        worker.execute(() -> {
            foreground = false; stopConnection("Disconnected.");
            status(computer == null ? State.UNPAIRED : State.DISCONNECTED, "Disconnected.");
        });
    }
    /** Releases the lifecycle executor when the owning Activity is destroyed. */
    @Override public void close() {
        worker.execute(() -> { foreground = false; stopConnection("Disconnected."); worker.shutdown(); });
    }
    /** Removes the device key locally even when the old computer cannot be reached. */
    public CompletableFuture<Void> forget() {
        CompletableFuture<Void> result = new CompletableFuture<>();
        worker.execute(() -> {
            foreground = false;
            RelayConnection active = connection;
            CompletableFuture<JSONObject> remote = active != null && ready ? active.ask("unpair", new JSONObject()) : CompletableFuture.completedFuture(new JSONObject());
            Runnable clear = () -> {
                if (result.isDone()) return;
                stopConnection("The computer was disconnected.");
                try {
                    store.clear(); computer = null; loadFailure = null; epoch = ""; sequence = 0;
                    status(State.UNPAIRED, "Connect to nurb on your computer."); result.complete(null);
                } catch (IOException e) { result.completeExceptionally(e); }
            };
            remote.whenCompleteAsync((ignored, failure) -> clear.run(), worker);
            worker.schedule(clear, 2, TimeUnit.SECONDS);
        });
        return result;
    }
    private void start(Computer target, PairingCode code, CompletableFuture<JSONObject> pairResult) {
        cancel(reconnect); reconnect = null;
        long attempt = ++generation;
        status(State.CONNECTING, code == null ? "Connecting to " + target.name + "…" : "Connecting securely to your computer…");
        RelayConnection next = new RelayConnection(target, relay, new RelayConnection.Listener() {
            @Override public void onReady() {
                if (!current(attempt)) return;
                RelayConnection active = connection;
                if (code == null || (pairResult != null && pairResult.isDone())) greet(active, attempt, pairResult);
                else {
                    try {
                        JSONObject args = new JSONObject().put("proof", code.proof()).put("name", Build.MODEL);
                        active.ask("pair", args).whenCompleteAsync((answer, failure) -> {
                            if (!current(attempt)) return;
                            if (failure != null) { pairFailed(pairResult, failure); return; }
                            try {
                                Computer paired = target.named(answer.optString("name", "your computer"));
                                store.write(paired); computer = paired; loadFailure = null;
                                greet(active, attempt, pairResult);
                            } catch (IOException e) { pairFailed(pairResult, e); }
                        }, worker);
                    } catch (JSONException e) { pairFailed(pairResult, e); }
                }
            }
            @Override public void onAway() {
                if (!current(attempt)) return;
                cancel(heartbeat);
                status(State.AWAY, "Can't reach " + target.name + ". Open nurb there, and check that the computer is awake.");
                if (pairResult != null && !pairResult.isDone()) pairFailed(pairResult, new IOException("Your computer is offline. Keep nurb open and showing the pairing code."));
            }
            @Override public void onEvent(JSONObject event) {
                if (!current(attempt)) return;
                if ("library".equals(event.optString("ev"))) sequence = Math.max(sequence, event.optLong("seq", sequence));
                main.post(() -> { if (current(attempt) && ready) listener.onEvent(event); });
            }
            @Override public void onClosed(RelayConnection.Ending ending) {
                if (!current(attempt)) return;
                connection = null; cancel(heartbeat);
                if (pairResult != null && !pairResult.isDone()) {
                    pairResult.completeExceptionally(new IOException(ending.message)); cancel(pairTimeout); pairing = null;
                    // A code that didn't work says nothing about the computer this phone has.
                    status(State.AWAY, ending.message);
                    return;
                }
                // The one place that says removed, and with it the saved parts go.
                if (ending.kind == RelayConnection.Ending.Kind.REFUSED) status(State.REFUSED, target.name + " doesn't let this phone in any more. To connect again, create a new code there in Settings > Devices.");
                else status(State.AWAY, ending.message);
                if (foreground && computer != null) {
                    // A relay restart briefly loses its allowlist until the host reconnects.
                    long delay = ending.kind == RelayConnection.Ending.Kind.REFUSED ? 30
                        : ending.kind == RelayConnection.Ending.Kind.WAIT ? ending.retryAfterSeconds : Math.min(30, 1L << Math.min(retry++, 5));
                    reconnect = worker.schedule(() -> { if (foreground && connection == null) start(computer, null, null); }, delay, TimeUnit.SECONDS);
                }
            }
        }, worker);
        connection = next; next.open();
    }
    private void greet(RelayConnection active, long attempt, CompletableFuture<JSONObject> pairResult) {
        hello(active).whenCompleteAsync((answer, failure) -> {
            if (!current(attempt)) return;
            if (failure != null) {
                if (pairResult != null && !pairResult.isDone()) pairFailed(pairResult, failure); else active.close();
                return;
            }
            if (!acceptHello(answer)) {
                IOException error = new IOException("Update nurb on this phone to connect to this computer.");
                if (pairResult != null) pairFailed(pairResult, error);
                else { stopConnection(error.getMessage()); status(State.OUTDATED, error.getMessage()); }
                return;
            }
            retry = 0;
            status(State.READY, "Connected to " + computerName());
            main.post(() -> { if (current(attempt) && ready) listener.onReady(answer); });
            if (pairResult != null) { pairResult.complete(answer); pairing = null; cancel(pairTimeout); }
            cancel(heartbeat);
            heartbeat = worker.scheduleAtFixedRate(() -> {
                if (!current(attempt) || !ready || !foreground) return;
                hello(active).whenCompleteAsync((next, error) -> {
                    if (!current(attempt)) return;
                    if (error != null || !acceptHello(next)) { active.close(); return; }
                    try {
                        JSONObject event = new JSONObject().put("ev", "hello").put("data", next);
                        main.post(() -> { if (current(attempt) && ready) listener.onEvent(event); });
                    } catch (JSONException ignored) { active.close(); }
                }, worker);
            }, 20, 20, TimeUnit.SECONDS);
        }, worker);
    }
    private CompletableFuture<JSONObject> hello(RelayConnection active) {
        try {
            return active.ask("hello", new JSONObject().put("proto", 1).put("min", 1).put("app", "android/" + version).put("epoch", epoch).put("after", sequence));
        } catch (JSONException e) { return failed(e); }
    }
    private boolean acceptHello(JSONObject answer) {
        if (answer == null || answer.optInt("min", 1) > 1 || answer.optInt("proto", 1) < 1) return false;
        epoch = answer.optString("epoch", ""); sequence = answer.optLong("seq", 0);
        Set<String> allowed = new HashSet<>();
        JSONArray offered = answer.optJSONArray("ops");
        if (offered != null) for (int i = 0; i < offered.length(); i++) allowed.add(offered.optString(i));
        operations = Collections.unmodifiableSet(allowed); return true;
    }
    private void pairFailed(CompletableFuture<JSONObject> result, Throwable failure) {
        Throwable cause = failure;
        while (cause instanceof CompletionException && cause.getCause() != null) cause = cause.getCause();
        String message = cause.getMessage() == null ? "Pairing did not finish. Create a new code and try again." : cause.getMessage();
        if (result != null) result.completeExceptionally(new IOException(message, cause));
        stopConnection(message); status(State.AWAY, message);
    }
    private boolean current(long attempt) { return attempt == generation && connection != null; }
    private void stopConnection(String message) {
        generation++;
        cancel(reconnect); reconnect = null; cancel(heartbeat); heartbeat = null; cancel(pairTimeout); pairTimeout = null;
        ready = false; operations = Collections.emptySet();
        RelayConnection old = connection; connection = null;
        if (old != null) old.close();
        if (pairing != null && !pairing.isDone()) pairing.completeExceptionally(new IOException(message));
        pairing = null;
    }
    private void status(State state, String message) {
        ready = state == State.READY;
        long attempt = generation;
        main.post(() -> { if (attempt == generation) listener.onStatus(state, message); });
    }
    private static void cancel(ScheduledFuture<?> task) { if (task != null) task.cancel(false); }
    private static <T> CompletableFuture<T> failed(Throwable failure) {
        CompletableFuture<T> future = new CompletableFuture<>(); future.completeExceptionally(failure); return future;
    }
}
