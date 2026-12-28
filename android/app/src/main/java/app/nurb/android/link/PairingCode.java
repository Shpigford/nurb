package app.nurb.android.link;

import org.json.JSONException;
import org.json.JSONObject;
import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.UnknownHostException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;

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
            throw new IllegalArgumentException("That is not a nurb code. In nurb on your computer, open Settings, then Devices, to get one.");
        }
    }
    /** Six letters as somebody typed them, or null when they cannot be a code. No 0 and O, 1 and I and L, or U and V. */
    public static String tidy(String typed) {
        String code = typed.toUpperCase(Locale.ROOT).replaceAll("[\\s-]", "");
        return code.matches("[ABCDEFGHJKMNPQRSTWXYZ23456789]{6}") ? code : null;
    }
    /** Asks the relay which computer is showing these letters. Only their hash leaves the phone, and the computer still has to know the rest. */
    static PairingCode find(OkHttpClient http, String relay, String typed) throws IOException {
        String code = tidy(typed);
        if (code == null) throw new IOException(WRONG);
        StringBuilder find = new StringBuilder(64);
        for (byte b : Noise.sha256(("nurb-find-1" + code).getBytes(StandardCharsets.US_ASCII))) find.append(String.format(Locale.ROOT, "%02x", b & 255));
        Request request = new Request.Builder().url(relay.replaceFirst("^ws", "http").replaceAll("/+$", "") + "/v1/code").header("X-Nurb-Code", find.toString()).build();
        try (Response answer = ask(http, request)) {
            if (answer.code() == 404) throw new IOException(WRONG);
            if (answer.code() == 429) throw new IOException("Too many tries. Wait a minute, then try again.");
            if (answer.code() != 200 || answer.body() == null) throw new IOException(AWAY);
            JSONObject found = new JSONObject(answer.body().string());
            String room = found.getString("room");
            if (!room.matches("[0-9a-f]{64}")) throw new IOException(AWAY);
            byte[] bytes = new byte[32];
            for (int i = 0; i < 32; i++) bytes[i] = (byte) Integer.parseInt(room.substring(i * 2, i * 2 + 2), 16);
            return new PairingCode(bytes, decodeKey(found.getString("key")), Noise.sha256(("nurb-code-1" + code).getBytes(StandardCharsets.US_ASCII)));
        } catch (UnknownHostException e) { throw new IOException("There is no internet connection here."); }
        catch (JSONException | IllegalArgumentException e) { throw new IOException(AWAY); }
    }
    private static Response ask(OkHttpClient http, Request request) throws IOException {
        try { return http.newBuilder().callTimeout(15, TimeUnit.SECONDS).build().newCall(request).execute(); }
        catch (UnknownHostException e) { throw e; }
        catch (IOException e) { throw new IOException("Can't connect. Check the internet connection on this phone."); }
    }
    private static final String WRONG = "That code isn't right, or it ran out. Check the code on your computer.";
    private static final String AWAY = "Can't reach your computer. Check that nurb is open there and still showing the code.";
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
