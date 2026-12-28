package app.nurb.android.link;

import org.json.JSONException;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import okhttp3.Request;

final class Computer {
    final String name;
    private final byte[] room;
    private final byte[] computerKey;
    private final byte[] phoneKey;
    private final String joinToken;
    Computer(PairingCode code) { this("your computer", code.room, code.computerKey, Noise.randomKey(), code.joinToken()); }
    Computer(String name, byte[] room, byte[] computerKey, byte[] phoneKey, String joinToken) {
        Noise.checkKey(room); Noise.checkKey(computerKey); Noise.checkKey(phoneKey); PairingCode.decodeKey(joinToken);
        this.name = name; this.room = room.clone(); this.computerKey = computerKey.clone(); this.phoneKey = phoneKey.clone(); this.joinToken = joinToken;
    }
    Computer named(String name) { return new Computer(name, room, computerKey, phoneKey, joinToken); }
    Noise.Greeting greeting() { return new Noise.Greeting(Noise.concat("nurb-relay-1".getBytes(StandardCharsets.US_ASCII), room), phoneKey, computerKey); }
    String room() {
        StringBuilder hex = new StringBuilder(64);
        for (byte b : room) hex.append(String.format(Locale.ROOT, "%02x", b & 255));
        return hex.toString();
    }
    String join() { return joinToken; }
    Request request(String relay) {
        if (!relay.startsWith("wss://") && !relay.startsWith("ws://127.0.0.1:") && !relay.startsWith("ws://localhost:")) throw new IllegalArgumentException("The relay must use a secure connection");
        return new Request.Builder().url(relay.replaceAll("/+$", "") + "/v1/phone")
            .header("Authorization", "Bearer " + joinToken).header("X-Nurb-Room", room()).build();
    }
    JSONObject json() throws JSONException {
        return new JSONObject().put("name", name).put("room", PairingCode.encode(room)).put("computerKey", PairingCode.encode(computerKey))
            .put("phoneKey", PairingCode.encode(phoneKey)).put("joinToken", joinToken);
    }
    static Computer fromJson(JSONObject object) throws JSONException {
        return new Computer(object.getString("name"), PairingCode.decodeKey(object.getString("room")), PairingCode.decodeKey(object.getString("computerKey")),
            PairingCode.decodeKey(object.getString("phoneKey")), object.getString("joinToken"));
    }
}
