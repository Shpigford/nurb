package app.nurb.android.link;

import org.json.JSONException;
import org.json.JSONObject;
import java.io.IOException;
import java.util.concurrent.TimeUnit;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

/** This phone's own yes and no to something a person made, said to the relay itself. The answer is the relay's status, or 0 without internet. */
public final class Follow {
    private Follow() {}
    static int yes(OkHttpClient http, String relay, String join, String room, String thing, String list, String address, String stop) {
        try {
            String said = new JSONObject().put("thing", thing).put("list", list).put("token", address).put("env", "android").put("stop", stop).toString();
            return send(http, at(relay, room, join).put(RequestBody.create(said, MediaType.get("application/json"))).build());
        } catch (JSONException e) { return 400; }
    }
    /** Needs no computer: the key this phone made when it said yes is enough. */
    public static int no(String room, String stop) { return no(RelayConnection.HTTP, CompanionClient.relay, room, stop); }
    static int no(OkHttpClient http, String relay, String room, String stop) { return send(http, at(relay, room, stop).delete().build()); }
    private static Request.Builder at(String relay, String room, String key) {
        return new Request.Builder().url(relay.replaceFirst("^ws", "http").replaceAll("/+$", "") + "/v1/follow").header("Authorization", "Bearer " + key).header("X-Nurb-Room", room);
    }
    private static int send(OkHttpClient http, Request request) {
        try (Response answer = http.newBuilder().callTimeout(15, TimeUnit.SECONDS).build().newCall(request).execute()) { return answer.code(); }
        catch (IOException e) { return 0; }
    }
    /** A new key only this phone has. */
    public static String key() { return PairingCode.encode(Noise.randomKey()); }
}
