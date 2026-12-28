package app.nurb.android.link;

import org.junit.Test;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import static org.junit.Assert.*;

public class DownloadsTest {
    private static final int PIECE = Channel.PIECE_SIZE;
    private final Map<String, byte[]> files = new LinkedHashMap<>();
    private final Map<String, CompletableFuture<byte[]>> asked = new LinkedHashMap<>();
    private final Downloads downloads = new Downloads((name, offset) -> {
        CompletableFuture<byte[]> answer = new CompletableFuture<>(); asked.put(name + "@" + offset, answer); return answer;
    }, work -> { work.run(); return true; });

    private byte[] file(String name, int size) { byte[] bytes = new byte[size]; new Random(size).nextBytes(bytes); files.put(name, bytes); return bytes; }
    private void answer(String key) {
        String[] parts = key.split("@"); byte[] whole = files.get(parts[0]); int from = Math.min(Integer.parseInt(parts[1]), whole.length);
        asked.remove(key).complete(Arrays.copyOfRange(whole, from, Math.min(from + PIECE, whole.length)));
    }

    @Test public void aLargePartComesEightPiecesAtOnceInAnyOrder() throws Exception {
        byte[] part = file("part", PIECE * 30 + 17);
        CompletableFuture<byte[]> read = downloads.read("part");
        assertEquals("the first piece goes alone", 1, asked.size());
        answer("part@0");
        assertEquals(8, asked.size());
        Random order = new Random(4);
        while (!read.isDone()) {
            assertTrue(asked.size() <= 8);
            List<String> keys = new ArrayList<>(asked.keySet()); answer(keys.get(order.nextInt(keys.size())));
        }
        assertArrayEquals(part, read.get());
    }
    @Test public void aFileThatFillsItsLastPieceStillEnds() throws Exception {
        byte[] part = file("part", PIECE * 2);
        CompletableFuture<byte[]> read = downloads.read("part");
        while (!read.isDone()) answer(asked.keySet().iterator().next());
        assertArrayEquals(part, read.get());
    }
    @Test public void anOpenedPartGoesBeforeThePictures() {
        for (int i = 0; i < 12; i++) { file("picture" + i, 900); downloads.read("picture" + i); }
        file("part", PIECE * 20); downloads.read("part");
        assertEquals(8, asked.size());
        answer("picture0@0");
        assertTrue(asked.containsKey("part@0"));
    }
    @Test public void aRefusedPieceEndsOnlyItsOwnFile() throws Exception {
        file("gone", PIECE * 9); byte[] kept = file("kept", 100);
        CompletableFuture<byte[]> gone = downloads.read("gone"), other = downloads.read("kept");
        answer("gone@0"); asked.remove("gone@" + PIECE).completeExceptionally(new IOException("gone"));
        assertThrows(ExecutionException.class, gone::get);
        answer("kept@0");
        assertArrayEquals(kept, other.get());
    }
    @Test public void aClosedConnectionLeavesNothingWaiting() {
        Downloads closed = new Downloads((name, offset) -> new CompletableFuture<>(), work -> false);
        assertTrue(closed.read("part").isCompletedExceptionally());
    }
}
