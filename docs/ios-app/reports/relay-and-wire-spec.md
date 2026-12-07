# nurb relay design

**Verdict:** one small Cloudflare Worker at `relay.nurb.app`, one Durable Object (DO) per computer, Noise IK end to end. `snow` on the Mac, about 75 lines of CryptoKit on the phone.

I ran a throwaway version: Rust host, local `wrangler dev` Worker, Swift client (run on macOS).
- **Worked:** handshake, pairing proof, and a 3 MB pull in 65 KB chunks (0.43 s on loopback). A wrong join token got 403. A replayed frame dropped the connection. `wrangler deploy --dry-run` accepted the config.
- **Not tested:** a deployed Worker, forced hibernation, APNs, revocation, caps, sleep/wake, a real iPhone.

**Settle these first:**
1. **APNs from a deployed Worker.** Evidence is good but not clean (section 5). Send one real push before building on it.
2. **Rust TLS panic.** The desktop build enables both `ring` and `aws-lc-rs` in rustls, with no `install_default` in `src`. With both features on, `tokio-tungstenite` panicked in my test. Calling `rustls::crypto::aws_lc_rs::default_provider().install_default()` at startup fixed it.
3. **Chat events have no log.** They go from Rust straight to one webview through `Channel<ChatEvent>` (`desktop/src-tauri/src/acp.rs`). The phone needs a tee and a journal there. This is the largest desktop change.

## 1. Cloudflare

**It must be a separate Worker.** "You cannot create and deploy a Durable Object within a Pages project" ([docs](https://developers.cloudflare.com/pages/functions/bindings/)). Put it in `relay/` and leave `site/` and `functions/` alone.

**Config.** [`exports` replaces `migrations`](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/) for new classes:

```jsonc
{ "name": "nurb-relay", "main": "src/index.ts", "compatibility_date": "2026-11-30",
  "workers_dev": false,
  "routes": [{ "pattern": "relay.nurb.app", "custom_domain": true }],
  "durable_objects": { "bindings": [
    { "name": "ROOM", "class_name": "Room" }, { "name": "PUSH", "class_name": "Push" }] },
  "exports": { "Room": { "type": "durable-object", "storage": "sqlite" },
               "Push": { "type": "durable-object", "storage": "sqlite" } },
  "ratelimits": [{ "name": "CONNECTS", "namespace_id": "7301", "simple": { "limit": 30, "period": 60 } }],
  "vars": { "RELAY": "on" },
  "observability": { "enabled": true, "logs": { "invocation_logs": false } } }
```

**[Hibernation API](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)**
- Use `ctx.acceptWebSocket(ws, tags)`, `getWebSockets(tag)`, `webSocketMessage` and `webSocketClose`.
- Attachments hold up to 16,384 bytes and survive hibernation. Store role, connection number and join hash there.
- Protocol pings are answered without waking the object, so skip `setWebSocketAutoResponse`.
- Received messages may be [32 MiB](https://developers.cloudflare.com/durable-objects/platform/limits/). We cap at 64 KB.
- **No `await` before forwarding.** That keeps frames in order.

**Deploy.**
- The site has no wrangler file or deploy workflow. The `Cloudflare Pages` check on main points to the Pages Git integration.
- Use Workers Builds the same way: root `relay/`, watch path `relay/*`. GitHub then holds no deploy secret.
- APNs keys are Worker runtime secrets.
- I found no doc on how Workers Builds treats fork PRs, so turn off non-production builds.
- `relay.nurb.app` had no DNS record when I checked.

**Tests.** Use [`@cloudflare/vitest-plugin`](https://developers.cloudflare.com/workers/testing/vitest-integration/write-your-first-test/), which current docs use instead of `vitest-pool-workers`. `evictDurableObject()` tests hibernation directly.

**Abuse.** Anyone can create a room. With public source and no accounts, you can't prevent that, so make it a poor free pipe:

| Limit | Value |
|---|---|
| Connects per IP | 30/min ([approximate, per location](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)) |
| Sockets | 1 host, 5 phones, 1 pairing slot |
| Frame | 65,535 bytes, plus 4 on the host side |
| Daily per room | 1 GB, 500,000 frames |
| Pushes | 100 per room per day, plus a global cap |
| Stored messages | none; no peer means the frame is dropped |
| Idle room | deleted after 180 days |

The numbers are my picks. If abuse appears, App Attest on the phone is the next step.

## 2. Crypto

**`Noise_IK_25519_ChaChaPoly_SHA256`.**

- **Rust:** `snow` had a [Trail of Bits audit](https://github.com/mcginty/snow#readme). **Pin `>=0.10.3`**: [RUSTSEC-2026-0626](https://github.com/rustsec/advisory-db/blob/main/crates/snow/RUSTSEC-2026-0626.md) was published two days ago. Never retry a failed handshake object.
- **Swift:** no Noise library I found is widely used (10 stars at most). Write the initiator over CryptoKit and test it against snow's published vectors.
- **Why not HPKE:** it is one-shot. You would still add a responder ephemeral, ordering and mutual auth yourself.
- **Why not a custom X25519 + HKDF scheme:** it ends up as Noise without the spec or vectors.
- **Prior art:**
  - Paseo's old NaCl `box` scheme [had no replay protection](https://github.com/getpaseo/paseo/blob/main/docs/relay-endpoint-security.md), so it moved to Noise NK. IK also authenticates the phone's key.
  - Happy encrypts stored blobs for a server database. That is a different problem.

| Need | Answer |
|---|---|
| Mutual auth | Phone pins the computer's key from the QR. Computer pins the phone's key at pairing. |
| Forward secrecy | Fresh ephemerals per connection. Rehandshake after 24 h. |
| Replay and order | Implicit counters. Any bad frame ends the connection. A replayed message 1 yields no session, so act only after the first valid transport frame. |
| Revocation | Delete the phone's key locally first, then send the relay the new allow list. |
| Many phones | One key and one session each, 5 at most. |
| Mac keys | Login Keychain via `security-framework` (already in the lockfile). Not a file: the chat agent runs as the same user. |
| iPhone keys | Keychain, `AfterFirstUnlockThisDeviceOnly`, not synced, new key per pairing. Keychain items can outlive the app, so wipe them on first launch. |

**Stops:** the relay, Cloudflare or a network attacker reading, forging, replaying or reordering content, or impersonating either side.

**Does not stop:**
- The relay seeing IPs, timing, sizes, which phone slot connects, push tokens and push kind.
- The relay dropping traffic.
- A compromised phone or Mac.
- Someone who scans the live QR first. They appear in the Mac's device list, and the real phone fails.
- Someone who keeps an old QR photo. They can knock that phone offline, but can't read or send anything.
- A future quantum attack on recorded traffic.

## 3. Room auth

**Use a hash preimage, not a signature.** The host token is 32 random bytes and the room is its SHA-256. Presenting the token proves ownership, with no clocks or challenges. It matches how `functions/_shares.js` already checks share tokens. A leaked token allows disruption and junk pushes, never decryption.

Phones present a join token, and the DO stores only its hash. The host sends the **whole** allow list on every connect, so a removal made offline applies on reconnect. Tokens travel in headers, never URLs.

## 4. App protocol

- **Operations** are a Rust enum with no path or URL argument: `pair`, `hello`, `library.list`, `part.get`, `chat.open`, `chat.send`, `chat.stop`, `chat.answer`, `blob.get`, `photo.begin`, `photo.put`, `push.register`, `unpair`. Rust maps each one to a fixed local call.
- **Events** use one sequence per computer plus an `epoch` that is random per app launch. Keep the last 2,000 events or 4 MB in memory. Batch text deltas every 100 ms.
- **Resume:** iOS suspends sockets, so always reconnect on foreground. `hello` carries `{epoch, after}`. The host replays, or answers `reset` and the phone refetches.
- **Sends:** the phone mints a UUID per message. The host saves it **before** starting the turn and keeps the last 500. A repeat returns the first answer.
- **Blobs are pulled by offset,** at most 8 requests in flight. [DO sends give no backpressure](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) that I found, so this window protects relay memory. It also makes transfers resumable.
- **GLBs** are cached by build run id, which `serve.py` already puts in the URL.
- **Photos:** resize to 2048 px JPEG and strip metadata before upload.
- **Version skew:** `hello` exchanges `proto`, `min` and the host's `ops` list. Changes are additive, unknown fields are ignored, and the phone hides missing ops. The desktop supports each `proto` for 12 months. Otherwise the message is "Update nurb on your computer" or "Update the app".

## 5. Push

**Does `fetch()` reach APNs?** In production, probably yes.
- APNs requires HTTP/2. My unauthenticated probe got 403 over HTTP/2 and a dropped connection over HTTP/1.1.
- A workerd maintainer says workerd has no HTTP/2, but production goes through Cloudflare's proxy, which "(apparently) upgrades to HTTP/2" ([workerd#4841](https://github.com/cloudflare/workerd/issues/4841)).
- T3 Code's relay is a Worker that posts to `api.push.apple.com` (`infra/relay/src/agentActivity/ApnsClient.ts`). [Pushy](https://codakuma.com/pushy/) describes the same setup.
- **Against:** a comment on that issue dated 2026-12-01 reports a deployed Worker's plain `GET` to APNs being rejected.
- Local dev can't send, so mock it there.

**Design**
- **Tokens live on the computer** and go to the relay with each push. The relay stores none. On 410, the host deletes the token.
- **One `Push` object signs for everyone.** Apple allows a new JWT [at most every 20 minutes and at least every 60](https://developer.apple.com/documentation/usernotifications/establishing-a-token-based-connection-to-apns). Refresh at 45. WebCrypto's ECDSA output is already the raw form JWTs need.
- **Two APNs keys.** New team keys are limited to Sandbox or Production. Debug builds use sandbox; TestFlight and App Store use production. The phone reports which.
- **Generic text only.** The host sends `ready`, `question` or `failed`, and the relay owns the sentence. A random `ref` opens the right part after connecting. Part names can come later through a Notification Service Extension.
- **Skip Live Activities in v1.** They work (T3 ships them), but add per-activity tokens, an [hourly update budget](https://developer.apple.com/documentation/activitykit/starting-and-updating-live-activities-with-activitykit-push-notifications) and a widget target.

iOS 18 is fine. Nothing here needs newer.

## 6. Rust client

**Already present:** `tokio`, `sha2`, `base64`, `uuid`, `serde_json`. **Add:** `snow`, `tokio-tungstenite` 0.30 (`rustls-tls-native-roots`), `futures-util`, a QR crate, direct `security-framework` and `objc2-foundation`, and tokio's `net` feature if it isn't already on.

- **One task, one socket,** open only while at least one phone is paired or a QR is showing.
- **Liveness:** ping every 30 s, reconnect if no pong in 10 s.
- **Backoff:** 1 s to 60 s with jitter. Honor `Retry-After`. On 4001 (replaced), stop and show it.
- **Wake:** Rust's `Instant` uses `CLOCK_UPTIME_RAW` on macOS, which pauses in sleep. Compare it with `SystemTime` every 5 s; a gap over 10 s means reconnect now.
- **Keep awake, macOS:** `ProcessInfo.beginActivity`. Use `userInitiated` during a turn. Use `userInitiatedAllowingIdleSystemSleep` while paired, to avoid App Nap.
- **Keep awake, Windows:** `SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED)` on a dedicated thread. The current bundle targets are only `app` and `dmg`, so don't build this yet.
- **Limits to tell people:** closing the lid can still sleep the Mac, and nurb must be running. At pairing, offer "Keep this Mac awake while plugged in", off by default.

## 7. Cost and operations

**About $6 a month at 1,000 daily users.** This is my estimate, assuming 3,000 incoming frames per user per day:
- 90M frames bill as 4.5M requests at the [20:1 ratio](https://developers.cloudflare.com/durable-objects/platform/pricing/). That is about $0.60 over the $5 plan.
- Outgoing messages and pings are free.
- At 2 ms per frame, duration stays inside the included amount.

**Kill switch:** set `RELAY` to `off` and deploy with `--durable-objects-code-update-mode immediate`. New connects get 503. The [default](https://developers.cloudflare.com/durable-objects/deployments/durable-objects-code-updates/) can leave active rooms on old code for 5 minutes. Also set a [spending limit](https://developers.cloudflare.com/durable-objects/platform/spend-management/), but it does not stop messages on open sockets.

**Never log** headers, room ids, join hashes, IPs, push tokens, refs or control messages. Log only counts and error codes.

## 8. LAN fast path

**Defer it.** It adds an iOS [local network prompt](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy), discovery, a listening port on the Mac and a second path to test. Typical GLBs are 10-300 KB. The same Noise frames would run over a LAN socket later.

---

# Wire spec v1

`b64` is base64url without padding. `H` is SHA-256. Integers are big-endian.

**Identities**
```
hostToken = b64(random 32)            room = H(ascii(hostToken))
hostKey   = X25519 static             phoneKey = X25519 static, new per pairing
secret    = random 32, one QR, valid 5 minutes, single use
joinToken = b64(H("nurb-join-1" || secret))
pairProof = b64(H("nurb-pair-1" || secret))
```

**QR** (about 160 characters)
```
https://nurb.app/pair#1.<b64 room>.<b64 hostKey.public>.<b64 secret>
```
Browsers do not send the fragment to the server. `/pair` must be static, with no scripts. It needs an `apple-app-site-association` file, which the site lacks today.

**Connect**
```
GET wss://relay.nurb.app/v1/host     Authorization: Bearer <hostToken>
GET wss://relay.nurb.app/v1/phone    Authorization: Bearer <joinToken>
                                     X-Nurb-Room: <hex room>
401 no token | 403 join not allowed | 429 rate | 503 off
```

**Relay control: text frames, never end-to-end data**
```
host -> relay  {"t":"phones","allow":[{"join":"<hex H(joinToken)>","ttl":300|null}]}
               {"t":"drop","conn":N}
               {"t":"push","id","token","env":"production|sandbox","kind":"ready|question|failed","ref":"<32 hex>"}
relay -> host  {"t":"phones"}  {"t":"open","conn":N,"join":"<hex>"}  {"t":"close","conn":N}
               {"t":"pushed","id","status":200}
relay -> phone {"t":"host","up":true|false}
```
`phones` replaces the whole list and closes sockets no longer on it. Show the QR only after the relay acknowledges it. `ttl` null means paired.

**Data: binary frames**
```
phone <-> relay   noise                     (1..65535 bytes)
host  <-> relay   u32 conn || noise
```
The relay picks a random `conn` per phone socket, adds or strips it, and does nothing else.

**Handshake: phone starts, payloads empty**
```
Noise_IK_25519_ChaChaPoly_SHA256, prologue = "nurb-relay-1" || room (32 raw bytes)
1  phone -> host   e, es, s, ss    96 bytes
2  host  -> phone  e, ee, se       48 bytes
```
- After message 1, the host looks up the phone's key. Unknown key and no open QR: drop.
- Unknown key with an open QR: `pair` is the only op allowed.
- Timeout is 8 s. Any error discards all state and reconnects.

**Pairing**
```
phone -> {"id":1,"op":"pair","args":{"proof":"<pairProof>","name":"iPhone"}}
host:  constant-time compare; burn the secret; save phoneKey and join hash;
       resend "phones" with ttl null
host  -> {"id":1,"ok":{"name":"<computer name>"}}
```

**Transport plaintext: one Noise message per frame, at most 65,519 bytes**
```
0x00 || JSON bytes              last or only piece
0x01 || JSON bytes              more pieces follow
0x02 || u32 id || bytes         blob chunk, at most 65,000 bytes
```
- Nonces are implicit Noise counters from 0.
- JSON pieces are contiguous per direction, 1 MiB at most once joined. Unknown type: close.
- `id` in a chunk is the id of its `blob.get` or `photo.put` request.

**Messages**
```
request   {"id":7,"op":"chat.send","args":{"msg":"<uuid>","chat":"…","text":"…","photos":["<id>"]}}
response  {"id":7,"ok":{…}}  or  {"id":7,"err":{"code":"…","message":"…"}}
event     {"ev":"chat","seq":412,"chat":"…","data":{…}}

hello ->  {"proto":1,"min":1,"app":"1.0.0","epoch":"…","after":411}
hello <-  {"proto":1,"min":1,"app":"1.17.0","epoch":"…","seq":415,"reset":false,"ops":[…]}

blob.get    {"blob":"<id>","offset":0}                  -> one 0x02 chunk
photo.begin {"photo":"<uuid>","size":N,"sha256":"…"}    -> {"offset":K}   resume point
photo.put   {"photo":"<uuid>","offset":K} then one 0x02 chunk -> {"offset":K2}
```
Photos are 10 MB at most. The host checks the hash and JPEG header, and picks the file name itself.

**Close codes:** 4001 replaced, 4002 dropped by host, 4003 removed, 4008 daily limit, 1009 too big.
