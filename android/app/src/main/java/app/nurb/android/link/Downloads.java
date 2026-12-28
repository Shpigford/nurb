package app.nurb.android.link;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.function.Predicate;

/** Files on their way from the computer, several pieces at once. Everything but {@link #read} runs on the connection's serial executor. */
final class Downloads {
    interface Asker { CompletableFuture<byte[]> piece(String name, int offset); }
    /** Pieces on the way at once, for every file together. The computer allows a phone eight. */
    static final int WINDOW = 8;
    private static final int MOST = 64 << 20;
    private final Asker asker;
    private final Predicate<Runnable> serial;
    private final ArrayDeque<Download> downloads = new ArrayDeque<>();
    private int flying;

    /** @param serial runs work in order, and answers false once the connection is closed. */
    Downloads(Asker asker, Predicate<Runnable> serial) { this.asker = asker; this.serial = serial; }

    /** Reads a whole file. The newest one goes first, so an opened part does not wait behind the library's pictures. */
    CompletableFuture<byte[]> read(String name) {
        Download download = new Download(name);
        if (!serial.test(() -> { downloads.addFirst(download); ask(); })) download.result.completeExceptionally(closed());
        return download.result;
    }

    private void ask() {
        downloads.removeIf(download -> download.result.isDone());
        for (Download download : downloads.toArray(new Download[0])) while (flying < WINDOW && download.wantsMore()) {
            int offset = download.asked;
            download.asked += Channel.PIECE_SIZE; flying++;
            asker.piece(download.name, offset).whenComplete((bytes, failure) -> {
                boolean open = serial.test(() -> {
                    flying--;
                    if (failure != null) download.result.completeExceptionally(failure); else download.take(offset, bytes);
                    ask();
                });
                if (!open) download.result.completeExceptionally(failure != null ? failure : closed());
            });
        }
    }
    private static IOException closed() { return new RelayConnection.Lost("The connection is closed."); }

    /** Pieces can arrive in any order, and one shorter than the rest is the last. */
    private static final class Download {
        final String name;
        final CompletableFuture<byte[]> result = new CompletableFuture<>();
        private final Map<Integer, byte[]> early = new HashMap<>();
        private final ByteArrayOutputStream whole = new ByteArrayOutputStream();
        private boolean ending;
        int asked;
        Download(String name) { this.name = name; }
        /** The first piece goes alone, because most pictures are one or two. */
        boolean wantsMore() { return !result.isDone() && !ending && (asked == 0 || whole.size() > 0); }
        void take(int offset, byte[] piece) {
            if (piece.length < Channel.PIECE_SIZE) ending = true;
            early.put(offset, piece);
            for (byte[] next; !result.isDone() && (next = early.remove(whole.size())) != null; ) {
                if (whole.size() > MOST - next.length) { result.completeExceptionally(new IOException("This part is too large to open on this phone.")); return; }
                whole.write(next, 0, next.length);
                if (next.length < Channel.PIECE_SIZE) result.complete(whole.toByteArray());
            }
        }
    }
}
