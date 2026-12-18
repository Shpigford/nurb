# How a phone talks to a computer

Version 1. Three programs follow this: the relay here, the computer in `desktop/src-tauri/src/phone/`, and the phone in `ios/`. Change it in all three, or add to it in a way the others ignore. A browser looking at one part by invitation follows "Looking at a part together" and nothing else here.

`b64` is base64url without padding. `H` is SHA-256. Integers are big-endian. Text is UTF-8.

## Who is who

```
hostToken = b64(random 32)            room = H(hostToken)
hostKey   = X25519 key pair           phoneKey = X25519 key pair, new for each pairing
code      = 6 of ABCDEFGHJKMNPQRSTWXYZ23456789, for one pairing: 5 minutes, one use
secret    = H("nurb-code-1" || code)
find      = hex(H("nurb-find-1" || code))
joinToken = b64(H("nurb-join-1" || secret))
pairProof = b64(H("nurb-pair-1" || secret))
```

The computer keeps `hostToken` and `hostKey`. Holding the token is what proves a computer owns its room, so the relay needs no accounts. The relay learns `room` and the hash of each `joinToken`, and nothing that opens a frame.

The computer shows the code two ways. The squares hold a link, so the camera app can open it too, and a browser never sends what follows the `#`:

```
https://nurb.app/pair#1.<b64 room>.<b64 hostKey.public>.<b64 secret>
```

Under the squares are the six letters, for another computer or a phone that cannot scan. A device that has them asks the relay for the rest, then pairs the same way:

```
GET /v1/code     X-Nurb-Code: <find>      200 {"room":"<hex room>","key":"<b64 hostKey.public>"} | 400 | 404 | 429
```

The relay keeps a code's room and key only while the code is up. Six letters are guessable where 32 random bytes are not, so this rests on the code living five minutes, working once, and each address getting 30 tries a minute. Whoever runs the relay could work the secret out from `find` and pair while a code is up; the new device would then show in the computer's list.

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
computer -> relay   {"t":"phones","allow":[{"join":"<hex H(joinToken)>","ttl":300,"find":"<find>","key":"<b64 hostKey.public>"}]}
                    {"t":"drop","conn":N}
                    {"t":"push","id":N,"token":"<hex>","env":"production|sandbox","kind":"…","ref":"<32 hex>"}
relay -> computer   {"t":"phones","push":["production"]}   the list is in force
                    {"t":"open","conn":N,"join":"<hex>"}   {"t":"close","conn":N}
                    {"t":"pushed","id":N,"status":200}
relay -> phone      {"t":"host","up":true}
```

`phones` replaces the whole list and closes sockets that are no longer on it, so a phone removed while the computer was offline is gone on the next connect. `ttl` is seconds, at most 600, and `null` for a paired phone. `find` and `key` come only with a code, and let `GET /v1/code` answer until `ttl` runs out. A code is shown only after the relay has answered the list that carries it.

`push` in the answer says which kinds of app this relay can send an alert to, and is empty when it has no key from Apple. Alerts have a section of their own below.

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

The pieces of one JSON message are never mixed with another message going the same way. A `0x02` frame goes to the phone as an answer to `blob.get`, and to the computer right after a `photo.put`, `scan.put` or `file.put`. Joined, a message is at most 1 MiB to the computer and 8 MiB to the phone. Any frame that does not open, any unknown kind, and any request without an id ends the connection. That is what makes a replayed, altered, missing or reordered frame visible.

## Requests

```
request    {"id":7,"op":"part.get","args":{"part":"…"}}
response   {"id":7,"ok":{…}}    or    {"id":7,"err":{"code":"…","message":"…"}}
event      {"ev":"library","seq":412,"working":[…]}    {"ev":"chat","data":{…}}
```

Responses come in any order. `message` is a sentence a person can read. Unknown fields are ignored, so additions are safe.

| Operation | Arguments | Answer |
|---|---|---|
| `pair` | `proof`, `name`, and `kind` set to `computer` when another computer pairs | `name` of the computer, and `computer: true` when accepted as a computer. Uses up the code |
| `hello` | `proto`, `min`, `app`, `epoch`, `after` | `proto`, `min`, `app`, `name`, `epoch`, `seq`, `reset`, `ops`, `agent`, `working`, and in `alerts` the kinds of app an alert can reach |
| `printers.list` | none | `printers`, each with `id`, `name` and nullable `status` containing `state`, `percent` and `minutes_left`. Read again on library changes. Never cached offline. |
| `library.list` | none | `parts`, each with `id`, `name`, `slug`, `project`, `assembly`, `state`, `verdict`, `checks`, `size_mm`, `built_at`, `revision`, the blobs `glb`, `picture`, `picture_dark`, and `link` with the `url` of its public page and whether that is `current`, or null |
| `part.get` | `part` | the same fields, `findings` with `severity`, `label`, `message`, `hardware` with `kind`, `name`, `count` and, for an embedded magnet, a `note` saying where to pause the print, for the hardware to buy, `print_settings`, the lines saying what the part asks of the slicer, and `slicer`, the app it opens in on the computer, or null |
| `part.open` | `part` | `app`. Saves the 3MF to Downloads on the computer and opens it in that slicer |
| `part.file` | `part` | `blob` and `name`, the same 3MF, to read with `blob.get` soon after |
| `part.review` | `part` | Local `summary` of inputs, dependencies and engine, plus a `digest` for the next link request. No upload or hosted execution |
| `part.link` | `part`, optional `digest` from `part.review` (reject a changed snapshot) | `url`. Puts the part at its public page on nurb.app, which it gets if it has none |
| `part.unlink` | `part` | empty, once the page is gone |
| `blob.get` | `blob`, `offset` | one `0x02` piece |
| `alerts.set` | `token`, `env` | empty. Where alerts for this phone go, or nowhere without a token |
| `unpair` | none | empty, then the computer forgets the phone |
| `chat.open` | `chat` | the conversation now, and a `chat` event each time it moves on, until another is opened |
| `chat.close` | none | empty |
| `chat.history` | `chat`, `after`, `sent` | `rows` of the transcript past that number, `last`, `sizes`, `planned`, `asks`, and `lost` |
| `chat.send` | `chat`, `msg`, `text`, `photos`, `scans`, `files`, `agent`, `new`, `part` | empty, once the message is in the computer's hands |
| `chat.stop` | `chat` | empty |
| `chat.answer` | `chat`, `question`, `option` | empty |
| `chat.unsend` | `chat`, `msg` | `taken`, true when it will not run, also when it never arrived |
| `chat.retry` | `chat` | empty. Asks the last message again, after signing in |
| `chat.size` | `chat`, `ask`, `msg`, `agent`, `size`, `unit`, `how`, `skip`, `part` | `say`, the message that went to the agent, or null while other sizes are missing |
| `photo.begin` | `photo`, `size`, `sha256` | `offset`, how much of it is here already |
| `photo.put` | `photo`, `offset`, then one `0x02` piece with the same request id | `offset`, how much is here now |
| `scan.begin` | `scan`, `size`, `sha256` | `offset`, how much of it is here already |
| `scan.put` | `scan`, `offset`, then one `0x02` piece with the same request id | `offset`, how much is here now |
| `file.begin` | `file`, `name`, `size`, `sha256` | `offset`, how much of it is here already |
| `file.put` | `file`, `offset`, then one `0x02` piece with the same request id | `offset`, how much is here now |

`state` is `draft`, `unbuilt`, `building`, `built` or `failed`. `verdict` is `none`, `pass`, `warn` or `fail`. After a failed build the blobs are still those of the last one that worked. A stale preview or a missed or unchecked request gives a fail verdict so older phones never call it ready. Findings distinguish a missed target from a request the engine could not check.

A blob's name is opaque to the phone and never means different bytes later, so the phone keeps what it has read. A piece shorter than 65,000 bytes is the last one, and an offset past the end gets an empty piece. A phone has at most 8 pieces on the way at once, and the computer drops one that has more than 24 requests running.

`seq` counts `library` events since the computer's app started, and `epoch` names that start. A phone sends the last pair it saw, and `reset: true` means it missed something and should read again. A phone also says `hello` every 20 seconds while it is in front, which is how it notices a computer that went to sleep without closing its socket.

## Conversations

A conversation is a project's, and both sides of it are in the project's transcript. `chat`, `msg` and `photo` are 32 hexadecimal digits. The phone makes `msg` and `photo`, and with `new` it makes `chat` too, so it can show the part it asked for before the computer has heard of it, and so anything sent twice is one thing. `part` names the part on the screen when the project has several.

`agent` is the one the person agreed to send to. When another one answers, the computer refuses with `agent_changed` and sends nothing on. `hello` says who answers a new part, and `chat.open` who answers that conversation: an `id`, a `label`, and the `maker` the words go to.

```
{"chat":"…","agent":{…},"phase":"working","doing":"building the part","quiet_s":4,
 "current":{"id":"…","text":"…","photos":1,"mine":true},"queue":[…],"returned":["…"],
 "questions":[{"id":3,"title":"…","options":[{"optionId":"…","name":"…","kind":"…"}]}],
 "trouble":null,"retry":false,"said":[{"id":"…","text":"…"}],"text":"…","notes":[]}
```

`phase` is `idle`, `restoring`, `starting`, `working` or `stopping`. `text` is what the agent is saying now. `said` holds finished blocks, each one once for every `chat.open`, under the id its row in the transcript will have. A phone keeps showing a block until that row is in `chat.history`. `chat.open` never waits for a build, and `chat.history` can.

A message the computer answered for is in its memory, and then in the transcript. Until the phone has seen the row, it names the message in `sent`, and the computer says in `lost` which of those it does not have and will not send: nurb was closed there, or somebody took the message off the line. The phone keeps a lost message for the person, and does not send it again by itself. A message with no answer yet is sent again under the same id.

A stop or a failure sends nothing that waited behind it. This phone's own are in `returned`, where they never run, until it takes them back with `chat.unsend`. A message that was taken back does nothing when a late copy of it arrives, so one that is sent again gets a new id.

`asks` are the sizes the agent needs from the person: open ones, and answered ones that wait for the others. Every `chat.history` gives all of them as they are now, because an answer adds no row. One has an `id`, `name`, `measure`, `why`, `unit`, `guess_mm`, `open`, `guessed` and `mm`. An open question about an outside scan dimension may include `diagram`, a base64 PNG marking the two contact points. It shares the history picture budget. The text still describes what to measure. `size` is what was typed, like `25.4` or `12 5/16`, and the computer reads it; without one the person does not know, and the guess is used, or with `skip` the question only goes away. `unit` is `mm` or `in`, and `how` is `calipers`, `ruler`, `camera`, `lookup` or nothing. A size from the camera is kept as provisional, because it is only good to about 2 mm.

The first answer wins, from the phone or the computer, and a later one is refused with `size`, which also says when what was typed is not a size. `msg` names the answer, so the same one sent again gets the same reply. The last answer sends every one of them to the agent as a message under that id, which the phone then treats as one it sent.

Nothing is recorded while a turn runs, because the agent may be about to ask for another size and the answers go back together.

A photo is a JPEG of at most 10 MB, and a message has at most three. Its last piece is refused with `photo_bad` when the whole does not match its hash. The computer keeps the last 12.

A scan is a 3D scan of the object a part is for, made on the phone: a binary STL in millimetres with Z up, of at most 40 MB, sent the same way under `scan.begin` and `scan.put`, and a message has at most one in `scans`. It is refused with `scan_bad` when it does not match its hash or its length does not match its triangle count. The computer hands it to the turn as a mesh file, and keeps it as the project's object. A phone offers scanning only when `scan.begin` is in `ops`.

A file is any document, drawing, or model chosen on the phone (such as a Markdown spec, PDF, SVG, STL, 3MF or STEP file), of at most 40 MB, sent under `file.begin` and `file.put` with a plain filename (never a path) in `name`. A message has at most five in `files`. Its last piece is refused with `file_bad` when the whole does not match its hash. The computer hands it to the turn like a file attached on the desktop, and enforces the active agent's own format and size checks. A phone offers attaching files only when `file.begin` is in `ops`.

`hello` carries `proto`, the version spoken, and `min`, the oldest still understood. A phone hides what is not in `ops`. Its answer's `how` lists the ways a size may be measured for `chat.size`, and a phone offers the camera only when `camera` is there.

## Another computer

A computer pairs with the same code a phone uses, with `kind` set to `computer`, and is then shown as a computer in the list. It uses this computer's engine for everything, so it may also ask for two operations a phone never may:

| op | sends | answer |
|---|---|---|
| `http` | `method`, `path`, `headers`, `size` | `status`, `headers`, `size`, with the body before it as blob pieces |
| `ws.open` | | nothing. Once the engine socket is connected, `ws.ready` arrives, followed by `ws` events carrying `data`, then `ws.end` when it closes |

`http` reaches the engine at the same path it has on this computer, which puts its own token on protected requests only after the calling app has authenticated the local caller. A body of `size` bytes, at most 256 MB, comes first as blob pieces with the request's `id`, and the answer's body comes back the same way. Only the headers a page needs pass in either direction. This is how a computer runs a whole part page, its chat agents' tools and its pictures off this one's engine. A paired computer is trusted with the whole engine, routes that take a path on this computer included. The client pauses its existing paired devices while using another computer. It sends attached files as bytes and hides actions that read or write a folder.

## Alerts

A phone is told how a turn ended when it wrote to that conversation, or looked at it while the turn ran, and is not looking now. Looking means it has the conversation open and said something in the last 30 seconds. An alert for a phone that seems to be looking is kept until it says something more, or has been quiet that long. Messages that wait in line are part of the same turn, so they end in one alert. A turn somebody stopped ends in none.

The computer keeps each phone's push token and hands it to the relay with the alert. The relay signs the request to Apple, forgets the token, and answers with Apple's status. 410 means the token is no use any more, and the computer forgets it too. 501 means the relay has no key for that kind of app, and 429 that the room sent 100 that day or all rooms together used up theirs.

The words are the relay's own, so neither it nor Apple learns anything about a part:

```
ready      a part was made or changed, and the checks did not fail it
question   the agent cannot go on without an answer, or a size is missing
reply      it answered, and there is no new part to look at
failed     the turn did not finish
print_finished   a print finished
print_stopped    a print failed or was cancelled
```

For a print, the host sends to every phone with alerts enabled, independent of chat activity. Only send these kinds after this connection's `phones` answer advertises `printAlerts: true`. The relay includes `kind` in the Apple payload for these two kinds so a tap opens the library. The push includes no printer or file details.

`ref` is the first 16 bytes of `H("nurb-alert-1" || id)`, in hex, where `id` is the part's id, the conversation's id or a fresh random id for each print. For a chat alert the phone works out the same for every id it knows, so a tap finds the part with no computer in reach. Ids are random, so the relay cannot go back from one. It does see when two alerts are about the same thing, which is also how a later alert takes the place of an earlier one.

## Looking at a part together

The owner of a part can invite people to look at it with them. An invitation is for one part, opens in a browser at nurb.app/look, and shares nothing with pairing or with public links: it has a room, a token and a secret of its own, which the computer keeps in memory and forgets when the invitation ends. The host is `desktop/src-tauri/src/phone/look.rs` and the guest is `packages/workbench/src/look/`.

```
hostToken = b64(random 32)            room = H(hostToken)
secret    = random 32
joinToken = b64(H("nurb-look-join-1" || secret))
psk       = H("nurb-look-key-1" || secret)

https://nurb.app/look#1.<b64 room>.<b64 secret>
```

The computer connects to `/v1/host` with this room's token and says who may come in:

```
computer -> relay   {"t":"guests","join":"<hex H(joinToken)>","ttl":86400,"most":4}     {"t":"guests","join":null} ends it
relay -> computer   {"t":"guests","on":true}
relay -> guest      {"t":"host","up":true}
```

`ttl` is seconds, at most a day, and `most` is at most 8. A link is shown only after `on` comes back, so a relay from before this section makes no links. `null` closes every guest's socket with 4003 and lets nobody else in, and so does the end of `ttl`. It is answered with `on` false. A computer that was offline when its owner ended the invitation keeps connecting until it has had that answer or the time is up.

A browser cannot set headers on a WebSocket, so a guest sends its room and token as a subprotocol, which keeps them out of the address:

```
GET /v1/guest    Sec-WebSocket-Protocol: nurb.guest.1, <hex room>.<joinToken>
```

A guest who may not come in is let in and closed at once, because a browser is told nothing about a refused socket: 4003 the invitation ended or never was, 4005 it is full, 4008 the room used its day. A guest who was in and hears 4005 tries again, because its own old connection may still hold the place. After `{"t":"host","up":true}`, the first one or a later one, a guest greets from the start.

The channel is `Noise_NNpsk0_25519_AESGCM_SHA256`, prologue `"nurb-look-1" || room`, empty payloads, 48 bytes each way: `psk, e`, then `e, ee`. Frames after that are as above. A guest's message is at most 4,096 bytes, and one that sends more than 40 in a second is dropped.

```
guest -> computer   {"op":"join","proto":1,"min":1,"name":"Sam"}                          first, within 8 seconds
                    {"op":"point","run":"…","at":[x,y,z],"from":[x,y,z],"to":[x,y,z]}   {"op":"point","run":"…","label":"…"}   {"op":"point","at":null}
                    {"op":"camera","camera":{"position":[…],"target":[…],"up":[…]}}
                    {"op":"here"}                                                          every 20 seconds

computer -> guest   {"ev":"part","proto":1,"run":"…","title":"…","size":[x,y,z],"labels":[{"name":"…","point":[x,y,z]}],"bytes":N}
                    {"ev":"people","you":1,"people":[{"id":0,"name":"Owner","owner":true,"point":{"run":"…","at":[x,y,z],"label":"…"},"camera":{…}}]}
                    {"ev":"here"}   {"ev":"end"}   {"ev":"old"}
```

That is all a guest can say. Nothing in it names a part, a project or a file, so there is nothing to ask for but the part the invitation is for. The shape is a GLB, sent as blob pieces with id 0 after the `part` that gives its `bytes`. Other messages can come between the pieces, and a newer `part` with `bytes` means the rest of the last one is not coming. `bytes` is null when only the words changed, which can be while that build's shape is still on its way. The names an assembly gives its pieces are taken out first, because they are the names of other parts, and so are `extras`.

`from` is where the guest looks from. A click in a hole meets whatever is behind it, so a spot seen through a labelled hole, or deep inside one, is moved to its label. `to` is there only for a click through an open hole that met nothing: a spot on its line far past the part. `at` is then the edge nearest on screen, which can be in front of the hole, so the computer finds the hole by the line.

`people` is everyone there, sent whole each time something changes. A spot belongs to one `run`. The computer drops a point that names any other run, takes every point away before a new build is shown, and a page draws a point only on the run it names. `old` means the page needs a newer nurb than the computer has.

The relay sees how many guests there are, when they come and go, and how much they send. Anyone who has the link can come in while the invitation lasts, and someone who was in has seen the part.

## What this does not do

The relay sees addresses, times, sizes and which phone slot is connecting, and for an alert the push token and the kind. It can drop traffic. Someone who photographs a live code before its owner uses it can pair with it, and then shows up in the computer's list of phones. A phone or computer that is itself broken into is outside this.
