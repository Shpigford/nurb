package app.nurb.android.link;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.security.GeneralSecurityException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** Framing is separate from transport so the published cryptographic vectors cover it. */
final class Channel {
    static final int MAX_FRAME = 65_535;
    static final int PIECE_SIZE = 65_000;
    static final int JSON_BODY = MAX_FRAME - 16 - 1;
    static final int MAX_REQUEST = 1 << 20;
    static final int MAX_RESPONSE = 8 << 20;
    private final Noise.Cipher send;
    private final Noise.Cipher receive;
    private final ByteArrayOutputStream partial = new ByteArrayOutputStream();
    Channel(Noise.Cipher send, Noise.Cipher receive) { this.send = send; this.receive = receive; }

    static final class Heard {
        final long id;
        final byte[] data;
        final boolean blob;
        Heard(long id, byte[] data, boolean blob) { this.id = id; this.data = data; this.blob = blob; }
    }
    List<byte[]> seal(byte[] json) throws GeneralSecurityException {
        if (json.length > MAX_REQUEST) throw new GeneralSecurityException("The request is too large");
        List<byte[]> frames = new ArrayList<>();
        int offset = 0;
        do {
            int end = Math.min(offset + JSON_BODY, json.length);
            byte[] plain = new byte[end - offset + 1];
            plain[0] = (byte) (end == json.length ? 0 : 1);
            System.arraycopy(json, offset, plain, 1, end - offset);
            frames.add(send.seal(plain));
            offset = end;
        } while (offset < json.length);
        return frames;
    }
    byte[] sealPiece(long id, byte[] bytes) throws GeneralSecurityException {
        if (id < 1 || id > 0xffff_ffffL || bytes.length > PIECE_SIZE) throw new GeneralSecurityException("Invalid blob piece");
        return send.seal(ByteBuffer.allocate(bytes.length + 5).put((byte) 2).putInt((int) id).put(bytes).array());
    }
    Heard open(byte[] frame) throws GeneralSecurityException {
        if (frame.length < 17 || frame.length > MAX_FRAME) throw new GeneralSecurityException("Invalid encrypted frame size");
        byte[] plain = receive.open(frame);
        int kind = plain[0] & 255;
        if (kind == 0 || kind == 1) {
            if (partial.size() > MAX_RESPONSE - (plain.length - 1)) throw new GeneralSecurityException("The response is too large");
            partial.write(plain, 1, plain.length - 1);
            if (kind == 1) return null;
            byte[] whole = partial.toByteArray(); partial.reset();
            return new Heard(0, whole, false);
        }
        if (kind == 2 && plain.length >= 5 && plain.length <= PIECE_SIZE + 5) {
            long id = ByteBuffer.wrap(plain, 1, 4).getInt() & 0xffff_ffffL;
            if (id == 0) throw new GeneralSecurityException("Blob response has no request id");
            return new Heard(id, Arrays.copyOfRange(plain, 5, plain.length), true);
        }
        throw new GeneralSecurityException("Unknown encrypted frame kind");
    }
}
