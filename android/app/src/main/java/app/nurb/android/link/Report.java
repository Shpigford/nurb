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

/** Something the AI said that somebody reports to the people who make nurb: that reply and their reason, and nothing else. */
public final class Report {
    private Report() {}
    public static void send(String reply, String reason) throws IOException { send(RelayConnection.HTTP, "https://relay.nurb.app", reply, reason); }
    /** Somebody takes reports at the moment. Without the key to read them, the service answers 401 when it runs and something else when it doesn't. */
    public static boolean taken() { return taken(RelayConnection.HTTP, "https://relay.nurb.app"); }
    static boolean taken(OkHttpClient http, String base) {
        Request request = new Request.Builder().url(base + "/v1/report").build();
        try (Response answer = http.newBuilder().callTimeout(15, TimeUnit.SECONDS).build().newCall(request).execute()) { return answer.code() == 401; }
        catch (IOException e) { return false; }
    }
    static void send(OkHttpClient http, String base, String reply, String reason) throws IOException {
        RequestBody body;
        try { body = RequestBody.create(new JSONObject().put("reply", cut(reply, 20_000)).put("reason", cut(reason.trim(), 2_000)).toString(), MediaType.get("application/json")); }
        catch (JSONException e) { throw new IOException(FAILED, e); }
        Request request = new Request.Builder().url(base + "/v1/report").post(body).build();
        try (Response answer = http.newBuilder().callTimeout(15, TimeUnit.SECONDS).build().newCall(request).execute()) {
            if (answer.code() == 429) throw new IOException("That is a lot of reports at once. Try again later.");
            if (!answer.isSuccessful()) throw new IOException(FAILED);
        } catch (IOException e) { throw e.getMessage() != null && e.getMessage().startsWith("That is") ? e : new IOException(FAILED, e); }
    }
    private static final String FAILED = "The report could not be sent. Check the internet connection, or write to hello@nurb.app.";
    private static String cut(String text, int most) { return text.length() <= most ? text : text.substring(0, most); }
}
