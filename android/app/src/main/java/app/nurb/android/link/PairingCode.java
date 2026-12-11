package app.nurb.android.link;

import java.net.URI;
import java.net.URISyntaxException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

/** A code binds one room, one computer public key, and one short-lived secret. */
public final class PairingCode {
    final byte[] room;
    final byte[] computerKey;
    private final byte[] secret;
    private PairingCode(byte[] room, byte[] computerKey, byte[] secret) { this.room = room; this.computerKey = computerKey; this.secret = secret; }
    public static PairingCode parse(String text) {
        try {
            URI link = new URI(text.trim());
            if (!"https".equals(link.getScheme()) || !"nurb.app".equals(link.getHost())
                || !"/pair".equals(link.getRawPath()) || link.getRawUserInfo() != null
                || link.getPort() != -1 || link.getRawQuery() != null || link.getRawFragment() == null) throw new IllegalArgumentException();
            String[] fields = link.getRawFragment().split("\\.", -1);
            if (fields.length != 4 || !"1".equals(fields[0])) throw new IllegalArgumentException();
            return new PairingCode(decodeKey(fields[1]), decodeKey(fields[2]), decodeKey(fields[3]));
        } catch (URISyntaxException | IllegalArgumentException | NullPointerException e) {
            throw new IllegalArgumentException("Paste the pairing link from Settings > Devices in nurb on your computer.");
        }
    }
    public String joinToken() { return label("nurb-join-1"); }
    public String proof() { return label("nurb-pair-1"); }
    private String label(String name) { return encode(Noise.sha256(name.getBytes(StandardCharsets.US_ASCII), secret)); }
    static String encode(byte[] value) { return Base64.getUrlEncoder().withoutPadding().encodeToString(value); }
    static byte[] decodeKey(String value) {
        if (!value.matches("[A-Za-z0-9_-]{43}")) throw new IllegalArgumentException("Invalid key");
        byte[] bytes = Base64.getUrlDecoder().decode(value);
        if (bytes.length != 32 || !encode(bytes).equals(value)) throw new IllegalArgumentException("Invalid key");
        return bytes;
    }
}
