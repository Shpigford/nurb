# How a phone talks to a computer

Version 1. Three programs follow this: the relay here, the computer in `desktop/src-tauri/src/phone/`, and the phone in `ios/`. Change it in all three, or add to it in a way the others ignore.

`b64` is base64url without padding. `H` is SHA-256. Integers are big-endian. Text is UTF-8.

## Who is who

```
hostToken = b64(random 32)            room = H(hostToken)
hostKey   = X25519 key pair           phoneKey = X25519 key pair, new for each pairing
secret    = random 32, for one code: 5 minutes, one use
joinToken = b64(H("nurb-join-1" || secret))
pairProof = b64(H("nurb-pair-1" || secret))
```

The computer keeps `hostToken` and `hostKey`. Holding the token is what proves a computer owns its room, so the relay needs no accounts. The relay learns `room` and the hash of each `joinToken`, and nothing that opens a frame.

The code is a link, so the camera app can open it too. A browser never sends what follows the `#`.

```
https://nurb.app/pair#1.<b64 room>.<b64 hostKey.public>.<b64 secret>
```

## Connecting to the relay

```
GET /v1/host     Authorization: Bearer <hostToken>
GET /v1/phone    Authorization: Bearer <joinToken>     X-Nurb-Room: <hex room>

400 bad room | 401 no token | 403 not allowed here | 404 | 426 not a WebSocket
429 too fast, or the room used its day | 503 the relay is off. Both can carry Retry-After.
```

Tokens travel in headers and never in a URL.

Text frames are between one side and the relay. They never carry anything between the phone and the computer.

```
computer -> relay   {"t":"phones","allow":[{"join":"<hex H(joinToken)>","ttl":300}]}
                    {"t":"drop","conn":N}
relay -> computer   {"t":"phones"}                         the list is in force
                    {"t":"open","conn":N,"join":"<hex>"}   {"t":"close","conn":N}
relay -> phone      {"t":"host","up":true}
```

`phones` replaces the whole list and closes sockets that are no longer on it, so a phone removed while the computer was offline is gone on the next connect. `ttl` is seconds, at most 600, and `null` for a paired phone. A code is shown only after the relay has answered the list that carries it.

Binary frames are encrypted, and the relay only adds or removes the number it gave the phone's connection.

```
phone <-> relay      noise                 1 to 65,535 bytes
computer <-> relay   u32 conn || noise
```

A frame for someone who is not there is dropped. Close codes: 4001 replaced by a newer connection, 4002 dropped by the computer, 4003 removed, 4008 the room used its day, 1009 too big, 1008 not allowed, 1013 the relay is off.

## The encrypted channel

`Noise_IK_25519_ChaChaPoly_SHA256`, prologue `"nurb-relay-1" || room`, empty payloads. The phone starts and already knows `hostKey` from the code.

```
1  phone -> computer   e, es, s, ss    96 bytes
2  computer -> phone   e, ee, se       48 bytes
```

The computer looks up the key the phone proved. An unknown key gets no answer unless a code is up, and then `pair` is the only thing it may ask. Both sides give the greeting 8 seconds. The computer ends a session after 24 hours.

After that each frame is one Noise message with nonces counted from 0, at most 65,519 bytes of plaintext:

```
0x00 || JSON bytes              the last piece, or the only one
0x01 || JSON bytes              more pieces follow
0x02 || u32 id || bytes         a piece of a blob, at most 65,000 bytes, for request `id`
```

The pieces of one JSON message are never mixed with another message going the same way. Joined, a message is at most 1 MiB to the computer and 8 MiB to the phone. Any frame that does not open, any unknown kind, and any request without an id ends the connection. That is what makes a replayed, altered, missing or reordered frame visible.

## Requests

```
request    {"id":7,"op":"part.get","args":{"part":"…"}}
response   {"id":7,"ok":{…}}    or    {"id":7,"err":{"code":"…","message":"…"}}
event      {"ev":"library","seq":412}
```

Responses come in any order. `message` is a sentence a person can read. Unknown fields are ignored, so additions are safe.

| Operation | Arguments | Answer |
|---|---|---|
| `pair` | `proof`, `name` | `name` of the computer. Uses up the code |
| `hello` | `proto`, `min`, `app`, `epoch`, `after` | `proto`, `min`, `app`, `name`, `epoch`, `seq`, `reset`, `ops` |
| `library.list` | none | `parts`, each with `id`, `name`, `slug`, `project`, `assembly`, `state`, `verdict`, `checks`, `size_mm`, `built_at`, `revision`, and the blobs `glb`, `picture`, `picture_dark` |
| `part.get` | `part` | the same fields, and `findings` with `severity`, `label`, `message` |
| `blob.get` | `blob`, `offset` | one `0x02` piece |
| `unpair` | none | empty, then the computer forgets the phone |

`state` is `draft`, `unbuilt`, `building`, `built` or `failed`. `verdict` is `none`, `pass`, `warn` or `fail`. After a failed build the blobs are still those of the last one that worked.

A blob's name is opaque to the phone and never means different bytes later, so the phone keeps what it has read. A piece shorter than 65,000 bytes is the last one, and an offset past the end gets an empty piece. A phone has at most 8 pieces on the way at once, and the computer drops one that has more than 24 requests running.

`seq` counts events since the computer's app started, and `epoch` names that start. A phone sends the last pair it saw, and `reset: true` means it missed something and should read again. A phone also says `hello` every 20 seconds while it is in front, which is how it notices a computer that went to sleep without closing its socket.

`hello` carries `proto`, the version spoken, and `min`, the oldest still understood. A phone hides what is not in `ops`.

## What this does not do

The relay sees addresses, times, sizes and which phone slot is connecting, and it can drop traffic. Someone who photographs a live code before its owner uses it can pair with it, and then shows up in the computer's list of phones. A phone or computer that is itself broken into is outside this.
