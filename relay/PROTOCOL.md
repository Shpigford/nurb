# How a phone talks to a computer

Version 1. Three programs follow this: the relay here, the computer in `desktop/src-tauri/src/phone/`, and the phone in `ios/`. Change it in all three, or add to it in a way the others ignore.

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

400 bad room | 401 no token | 403 not allowed here | 404 nothing known of that room | 426 not a WebSocket
429 too fast, or the room used its day | 503 the relay is off. Both can carry Retry-After.
```

Tokens travel in headers and never in a URL.

A phone deletes the parts it saved only when its computer removed it: after close code 4003, or a 403 at the door. The relay's 403 has no body, so one with a page comes from something on the way and means nothing. The relay forgets a computer that hasn't connected for 180 days and then answers 404 until it is back. Every other ending keeps the parts.

Text frames are between one side and the relay. They never carry anything between the phone and the computer.

```
computer -> relay   {"t":"phones","allow":[{"join":"<hex H(joinToken)>","ttl":300,"find":"<find>","key":"<b64 hostKey.public>"}]}
                    {"t":"drop","conn":N}
                    {"t":"push","id":N,"token":"<hex>","env":"production|sandbox|android","kind":"…","ref":"<32 hex>"}
                    {"t":"senders","id":N,"things":[…]}      only when `phones` said `things`, see below
                    {"t":"test","id":N,"thing":"<32 hex>"}
relay -> computer   {"t":"phones","push":["production"]}   the list is in force
                    {"t":"open","conn":N,"join":"<hex>"}   {"t":"close","conn":N}
                    {"t":"pushed","id":N,"status":200}   {"t":"senders","id":N,"status":200}
                    {"t":"tested","id":N,"status":200,"phones":1}
relay -> phone      {"t":"host","up":true}
```

`phones` replaces the whole list and closes sockets that are no longer on it, so a phone removed while the computer was offline is gone on the next connect. `ttl` is seconds, at most 600, and `null` for a paired phone. `find` and `key` come only with a code, and let `GET /v1/code` answer until `ttl` runs out. A code is shown only after the relay has answered the list that carries it.

`push` in the answer says which kinds of app this relay can send an alert to, and is empty when it has no key from Apple. `android: true` beside it says the same for Android and Google's key. It is not in the list, because an older computer hands the list on to a phone and then refuses an Android token. Only then may a `push` have `env` `android`. Alerts have a section of their own below.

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
event      {"ev":"library","seq":412,"working":[…]}    {"ev":"chat","data":{…}}    {"ev":"place","part":"…","place":{…}}
```

Responses come in any order. `message` is a sentence a person can read. Unknown fields are ignored, so additions are safe.

| Operation | Arguments | Answer |
|---|---|---|
| `pair` | `proof`, `name`, and `kind` set to `computer` when another computer pairs | `name` of the computer, and `computer: true` when accepted as a computer. Uses up the code |
| `hello` | `proto`, `min`, `app`, `epoch`, `after` | `proto`, `min`, `app`, `name`, `epoch`, `seq`, `reset`, `ops`, `agent`, `working`, one `{chat, agent, part}` for each project an agent is at work in, and in `alerts` the kinds of app an alert can reach, `production`, `sandbox` and `android` |
| `printers.list` | none | `printers`, each with `id`, `name` and nullable `status` containing `state`, `percent` and `minutes_left`. Read again on library changes. Never cached offline. |
| `library.list` | none | `parts`, each with `id`, `name`, `slug`, `project`, `assembly`, `state`, `verdict`, `checks`, `size_mm`, `built_at`, `revision`, `mixed`, true when some of it is cut, ordered or bought instead of printed, so it is ready to make and not ready to print, `assembles`, true when it has something to put together and so has steps, `steps`, true when `steps.get` answers for the shape on screen, also while a check fails or the last change doesn't build, false while a size isn't saved, and missing from an older computer, `place`, where somebody is who is building it, the blobs `glb`, `picture`, `picture_dark`, and `link` with the `url` of its public page and whether that is `current`, or null, and `needs`, the sentence saying what a part of a system can't be used without, or null. Also `projects`, one for each that holds several parts, see below. An older computer sends neither `needs` nor `projects` |
| `part.get` | `part` | the same fields, `findings` with `severity`, `label`, `message`, `hardware` with `kind`, `name`, `count` and, for an embedded magnet, a `note` saying where to pause the print, for the hardware to buy, and in the same list each piece that isn't printed, with `kind` `sheet`, `ordered`, `bought` or `loose` and a `note` saying what it is cut from or ordered in and its size (a panel to cut has one only when nurb has a checked cut plan), `print_settings`, the lines saying what the part asks of the slicer, `next_steps`, up to three things to do next with an `id`, a `label` and, for a request to send to the chat, the words in `say` (a part with pieces that aren't printed has no print file when neither `print_file` nor `fix` is among them), and `slicer`, the app it opens in on the computer, or null |
| `part.open` | `part` | `app`. Saves the 3MF to Downloads on the computer and opens it in that slicer |
| `part.file` | `part` | `blob` and `name`, the same 3MF, to read with `blob.get` soon after |
| `part.review` | `part` | Local `summary` of inputs, dependencies and engine, plus a `digest` for the next link request. No upload or hosted execution |
| `part.link` | `part`, optional `digest` from `part.review` (reject a changed snapshot) | `url`. Puts the part at its public page on nurb.app, which it gets if it has none |
| `part.unlink` | `part` | empty, once the page is gone |
| `blob.get` | `blob`, `offset` | one `0x02` piece |
| `steps.get` | `part` | the steps of putting it together, see below. Refused with a sentence when there are none for now, like a size that isn't saved |
| `steps.place` | `part`, and to move also `step`, `n`, `of`, `end`, `computer`, `ago` | `place` as it is now, or null for a part nobody began |
| `alerts.set` | `token`, `env` | empty. Where alerts for this phone go, or nowhere without a token |
| `things.list` | none | `things`, each with `thing`, `list`, `name`, `called` and `says`, see below. Read again on library changes |
| `things.answer` | `thing`, `list`, `yes` | empty. What the person said, once the relay has it |
| `unpair` | none | empty, then the computer forgets the phone |
| `chat.open` | `chat`, `part`, `own` | the conversation now, and a `chat` event each time it moves on, until another is opened. One replaced before its answer is refused with `closed` |
| `chat.close` | none | empty |
| `chat.history` | `chat`, `after`, `sent`, `part` | `rows` of the transcript past that number, `last`, `sizes`, `planned`, `asks`, and `lost` |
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

`state` is `draft`, `unbuilt`, `building`, `built` or `failed`. `verdict` is `none`, `pass` or `fail`; `warn` is kept in the list only so a newer phone still reads an older computer. After a failed build the blobs are still those of the last one that worked. While a part is being designed and has no `glb` yet, `picture` and `picture_dark` can be the agent's rough sketch of it. A new sketch has a new name, and both go back to null when the turn stops or fails. `findings` and `checks` carry only the failed checks, the things a person has to fix before printing. Warnings, a request the engine could not check among them, are the agent's to act on and never reach the phone. A stale preview gives a fail verdict so a phone never calls it ready.

In `projects`, `new` is `yes` when a phone can start a part in that project, and `trust` while the code in it is somebody else's and waits for a yes on the computer, which a phone can't give. It is missing from an older computer, and then a phone says to update nurb there. A phone keeps it with the library, so it knows it with no computer in reach. `id` is the project's, and `main` names the parts its card shows, one to four, the main thing first. A system also has `system` with `members`, the parts that count as its parts (a test print and a scene do not, and a part that only such a scene holds does), and the blobs `picture` and `picture_dark` of all of it in place, null while nothing in it is built.

A part's `glb` keeps the design's own coordinates. `asset.extras.stands` in it says how it is shown in use, when that differs from how it is drawn: `turn`, nine numbers row by row that stand it up, `from`, the side to look from once it stands, `clear`, when what it holds covers it, and `patch`, a bit of wall or desk with `points`, `faces`, `color` and `share`, how much of it is seen. A phone that doesn't know `stands` shows the part as it is drawn.

A blob's name is opaque to the phone and never means different bytes later, so the phone keeps what it has read. A piece shorter than 65,000 bytes is the last one, and an offset past the end gets an empty piece. A phone has at most 8 pieces on the way at once, and the computer drops one that has more than 24 requests running.

`seq` counts `library` events since the computer's app started, and `epoch` names that start. A phone sends the last pair it saw, and `reset: true` means it missed something and should read again. A phone also says `hello` every 20 seconds while it is in front, which is how it notices a computer that went to sleep without closing its socket.

## Conversations

A conversation is a project's, and both sides of it are in the project's transcript. `chat`, `msg` and `photo` are 32 hexadecimal digits. The phone makes `msg` and `photo`, and with `new` it makes `chat` too, so it can show the part it asked for before the computer has heard of it, and so anything sent twice is one thing. `part` names the part on the screen when the project has several.

With `new` and a `part`, the message starts a part in the project that `chat` names, the way New part does on the computer. The phone makes that `part` too, 32 hexadecimal digits, and it is the part's id from then on. What is said next to that part names it the same way, also while its first message still waits in line. It is refused with `trust` where nobody trusted the code yet and with `gone` where the project isn't there. An older computer refuses it with `gone` and makes nothing.

In a project, `chat.history` with `part` gives only that part's conversation, by the desktop's rule: the pieces of an assembly share the assembly's, and a part nobody wrote about yet shows the one it was made in. `last` counts on for the whole project all the same. Without `part` it gives everything that was said in the project, as it did for phones from before this. `chat.open` with `own` is the same for what goes on now. One turn runs in a project at a time, so when it is about another part, `elsewhere` is true, `phase` is `idle`, `queue` holds what waits for this part, and nothing of the other turn is in it. Without `own` a phone gets the turn that runs, whichever part it is about.

A project also has a conversation of its own, for what is about all of it: "Project chat" on the computer. It has the project's id in `part`, the same as in `chat`, in `chat.send`, `chat.size`, `chat.history` and `chat.open` with `own`. Nothing that is said there is in a part's conversation, so a phone that shows one part at a time has to show this one too. An alert about it has the project's id as its `ref`.

`working` names the part a turn is about in `part`, an assembly for all of its pieces. It is null for the project's own chat, a part on its own, and when nobody can tell.

`agent` is the one the person agreed to send to. When another one answers, the computer refuses with `agent_changed` and sends nothing on. `hello` says who answers a new part, and `chat.open` who answers that conversation: an `id`, a `label`, and the `maker` the words go to. In a project each part has its own conversation on the computer, with its own agent, so a phone names the part on its screen in `part` and opens again when another part's screen shows. Without `part`, the computer says who answers the conversation it has on its own screen.

```
{"chat":"…","agent":{…},"phase":"working","doing":"building the part","quiet_s":4,
 "current":{"id":"…","text":"…","photos":1,"mine":true},"queue":[…],"returned":["…"],
 "questions":[{"id":3,"title":"…","options":[{"optionId":"…","name":"…","kind":"…"}]}],
 "trouble":null,"retry":false,"said":[{"id":"…","text":"…"}],"text":"…","notes":[]}
```

`phase` is `idle`, `restoring`, `starting`, `working` or `stopping`. `text` is what the agent is saying now. `said` holds finished blocks, each one once for every `chat.open`, under the id its row in the transcript will have. A phone keeps showing a block until that row is in `chat.history`. A row with `from_library` was said in the desktop's library chat about this part, and is a copy of it. A row with `mine` false and `You` for its `agent` is something the person did to the part on the computer, such as a hole added by hand: nobody said it, so a phone shows it with no name. `chat.open` never waits for a build, and `chat.history` can.

A message the computer answered for is in its memory, and then in the transcript. Until the phone has seen the row, it names the message in `sent`, and the computer says in `lost` which of those it does not have and will not send: nurb was closed there, or somebody took the message off the line. The phone keeps a lost message for the person, and does not send it again by itself. A message with no answer yet is sent again under the same id.

A stop or a failure sends nothing that waited behind it. This phone's own are in `returned`, where they never run, until it takes them back with `chat.unsend`. A message that was taken back does nothing when a late copy of it arrives, so one that is sent again gets a new id.

`asks` are the sizes the agent needs from the person: open ones, and answered ones that wait for the others. Every `chat.history` gives all of them as they are now, because an answer adds no row. One has an `id`, `name`, `measure`, `why`, `unit`, `guess_mm`, `open`, `guessed` and `mm`. An open question about an outside scan dimension may include `diagram`, a base64 PNG marking the two contact points. It shares the history picture budget. The text still describes what to measure. `size` is what was typed, like `25.4` or `12 5/16`, and the computer reads it; without one the person does not know, and the guess is used, or with `skip` the question only goes away. `unit` is `mm` or `in`, and `how` is `calipers`, `ruler`, `camera`, `lookup` or nothing. A size from the camera is kept as provisional, because it is only good to about 2 mm.

The first answer wins, from the phone or the computer, and a later one is refused with `size`, which also says when what was typed is not a size. `msg` names the answer, so the same one sent again gets the same reply. The last answer sends every one of them to the agent as a message under that id, which the phone then treats as one it sent.

The desktop also asks once which tools the person has. On a phone that is a row of words in the history, with no card, and any message answers it.

Nothing is recorded while a turn runs, because the agent may be about to ask for another size and the answers go back together.

A photo is a JPEG of at most 10 MB, and a message has at most three. Its last piece is refused with `photo_bad` when the whole does not match its hash. The computer keeps the last 12.

A scan is a 3D scan of the object a part is for, made on the phone: a binary STL in millimetres with Z up, of at most 40 MB, sent the same way under `scan.begin` and `scan.put`, and a message has at most one in `scans`. It is refused with `scan_bad` when it does not match its hash or its length does not match its triangle count. The computer hands it to the turn as a mesh file, and keeps it as the project's object. A phone offers scanning only when `scan.begin` is in `ops`.

A file is any document, drawing, or model chosen on the phone (such as a Markdown spec, PDF, SVG, STL, 3MF or STEP file), of at most 40 MB, sent under `file.begin` and `file.put` with a plain filename (never a path) in `name`. A message has at most five in `files`. Its last piece is refused with `file_bad` when the whole does not match its hash. The computer hands it to the turn like a file attached on the desktop, and enforces the active agent's own format and size checks. A phone offers attaching files only when `file.begin` is in `ops`.

`hello` carries `proto`, the version spoken, and `min`, the oldest still understood. A phone hides what is not in `ops`. Its answer's `how` lists the ways a size may be measured for `chat.size`, and a phone offers the camera only when `camera` is there.

## Building it

`steps.get` gives `title`, `of`, how many steps have a number, `place`, and `steps`. All of it is for the phone to keep, pictures too, so that somebody can go on where there is no signal:

```
{"id":"wire-4","where":"here","n":10,"title":"Blue wire: Pico to clock.","say":"Push each end in …","use":"Wire cutter",
 "takes":[{"count":4,"name":"M3 × 8 mm screw"}],"joints":8,"notes":[{"title":"…","say":"…"}],
 "pictures":[{"light":"step.…","dark":"step_dark.…","size":[360,380],"label":"…"}],
 "compare":{"title":"…","say":"…","picture":{…}},"done":{"title":"…","say":"…","picture":{…}},
 "groups":[{"title":"Buy these","say":"…","picture":{…},"things":[{"count":2,"name":"…","picture":{…}}]}]}
```

`id` names a step and stays when others come before it. `n` is the number people read, and the first pages and the last one have none. `light` and `dark` are blobs: a picture that lies on any page, its name never means other bytes, and after a restart the computer has the same steps under the same names once somebody asks for them. A phone that is told `gone` for one asks for the steps again. `size` is in points. `joints` is how many are soldered in it, and `compare` a picture to hold a joint against that looks different.

`where` is `here` for a step at the bench. `code` is the one in which the code goes on the board: it is done at the computer, and `done` stands in its place once the code is on. `computer` is any other that only the computer can do, like testing a wire. A word a phone doesn't know means `computer` too: it shows the step and says to do this one at the computer.

A place is where somebody is, the same on the computer and on every phone: `step`, `n` and `of`, `end` with `first` or `last` on the first and the last page, `computer` when the step is done there, `coded` once the code went on the board while they were at its step, and `moved`, when that was by the computer's clock. In between `first` and `last` somebody is building it. Whoever moved last is right. A phone without a signal keeps its own place and says later with `ago` how many milliseconds that was before, so two clocks never have to agree, and the answer is the other place when somebody moved after it. The computer sends each move to every phone as a `place` event. A phone ignores one while it has a move of its own to tell, or one with a `moved` it knows. After each greeting it asks for the places it keeps, because an event is said only once. With `computer` the computer opens that step by itself.

A phone offers this only when `steps.get` is in `ops`. Without `steps` on the part it offers the steps only of a design that is built and has nothing to fix, because an older computer may refuse the others.

## Another computer

A computer pairs with the same code a phone uses, with `kind` set to `computer`, and is then shown as a computer in the list. It uses this computer's engine for everything, so it may also ask for two operations a phone never may:

| op | sends | answer |
|---|---|---|
| `http` | `method`, `path`, `headers`, `size` | `status`, `headers`, `size`, with the body before it as blob pieces |
| `ws.open` | | nothing. Once the engine socket is connected, `ws.ready` arrives, followed by `ws` events carrying `data`, then `ws.end` when it closes |

`http` reaches the engine at the same path it has on this computer, which puts its own token on protected requests only after the calling app has authenticated the local caller. A body of `size` bytes, at most 256 MB, comes first as blob pieces with the request's `id`, and the answer's body comes back the same way. Only the headers a page needs pass in either direction. This is how a computer runs a whole part page, its chat agents' tools and its pictures off this one's engine. A paired computer is trusted with the whole engine, routes that take a path on this computer included. The client pauses its existing paired devices while using another computer. It sends attached files as bytes and hides actions that read or write a folder.

## Alerts

A phone is told how a turn ended when it wrote to that conversation, or looked at it while the turn ran, and is not looking now. Looking means it has the conversation open and said something in the last 30 seconds. A phone that opened one part with `own` isn't looking at the project's other parts. An alert for a phone that seems to be looking is kept until it says something more, or has been quiet that long. Messages that wait in line are part of the same turn, so they end in one alert. A turn somebody stopped ends in none.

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

`ref` is the first 16 bytes of `H("nurb-alert-1" || id)`, in hex, where `id` is the part's id, the conversation's id or a fresh random id for each print. In a project it is the part's, for a question too, and the conversation's only when no part is meant. For a chat alert the phone works out the same for every id it knows, so a tap finds the part with no computer in reach. Ids are random, so the relay cannot go back from one. It does see when two alerts are about the same thing, which is also how a later alert takes the place of an earlier one.

## Things somebody made

A thing is something a person built with nurb that is on their Wi-Fi, like an alarm for a freezer. It can tell their phone one of its sentences, also when the computer is off. The board sends a number and which list it is from, the phone has the sentences, and neither the relay nor Apple learns them.

```
thingKey  = b64(random 32), for one board      stopKey = b64(random 32), for one yes
thing     = 32 hex, random                     list    = 32 hex, a new one whenever a sentence, its number or the thing's name changes
```

The relay offers this only when its answer to `phones` carries `things: true`. A computer sends nothing of it to another relay, and a phone doesn't offer it there.

**The computer** tells the relay which things it has, after `phones`, on each connection and each change:

```
{"t":"senders","id":N,"things":[{"thing":"<32 hex>","key":"<hex H(thingKey)>","list":"<32 hex>","most":20}]}
```

This replaces the whole list. A thing that is no longer on it is gone, with every phone's yes to it and the watch over its silence. So when somebody takes their Wi-Fi off a thing, the computer takes it off this list in the same step, and when the relay can't be reached just then, as soon as it can. Otherwise the phone would warn of a thing that was switched off on purpose. The phone's own no ends the warning for that phone. A computer that has none left says so with an empty list. `most` is how many sentences the thing may send in a day, 20 at most and without the field. A computer has at most 10 things with 20 sentences each, numbered from 1. The answer has `status` 200 once the list is in force, 502 when it isn't and should be sent again, and 503 when this is off, where things can only go.

A test message goes out when the computer asks with `test`. It comes only when the relay heard from that thing in the last 10 minutes, so one that arrives shows that the thing, the relay and the phone all work. `tested` says how many phones Apple took it for: 200, 404 no such thing, 409 not heard from lately, 429 after 20 a day, 502 Apple took none, or 503 when this is off. It isn't tried again and counts toward no other limit.

`list` here is the one phones are asked about. The program on the board carries its own, so in the time between a new program, the relay and a new yes, a phone never reads a number off the wrong one.

**The phone** gets the thing's name and all its sentences from the computer, encrypted as everything else:

```
things.list     {"things":[{"thing":"<32 hex>","list":"<32 hex>","name":"Freezer alarm","called":"the freezer alarm",
                            "says":["The freezer is getting warm.","The freezer is cold again."]}]}
```

`says` is in the order of the numbers, so number 1 is the first. `name` stands alone, as over an alert, and `called` stands inside a sentence of the phone's, like "May the freezer alarm send you messages?". They come from the project, which can be somebody else's: a phone shows all of it as plain text, cuts a name at 40 characters and a sentence at 120, and makes no link of anything in it. The computer lists a thing only when the relay answered 200 for exactly that `list`.

A phone asks about each `list` it has no answer for, once, and shows every sentence before it asks. "Not now" is an answer. It keeps what it said yes to, with the name and the sentences as they were shown, because an alert is read from that with no computer in reach. A yes goes to the relay first, from the phone itself, and then to the computer with `things.answer`, which can only wait for it and never give it:

```
PUT /v1/follow      Authorization: Bearer <joinToken>    X-Nurb-Room: <hex room>
                    {"thing":"…","list":"…","token":"<hex>","env":"production|sandbox","stop":"<b64 stopKey>"}
                    204 | 400 | 403 not a paired phone | 404 no such thing | 409 other sentences by now
                    413 | 429 | 501 no key for that kind of app | 503
DELETE /v1/follow   Authorization: Bearer <stopKey>      X-Nurb-Room: <hex room>
                    204, also when there was nothing to end
```

A phone makes a `stopKey` for each yes and keeps it, because it is what ends that yes when the computer is gone. It sends the same yes again, with the same `stopKey`, when Apple gives it a new token, which works without the computer too. When a phone disconnects from a computer it ends its yeses there first. A phone the computer removes loses them by itself.

**The board** says it is there every `every` seconds, and one of its sentences when it has something to say:

```
POST /v1/thing      Authorization: Bearer <thingKey>     X-Nurb-Room: <hex room>
                    {}   or   {"say":2,"list":"<32 hex>"}
                    200 {"every":3600,"phones":1} | 400 | 401 | 413 | 429 | 503
```

It says that it is there only when its sensors gave sensible values. The body needs a `Content-Length`. `200` means the relay has it and tries Apple by itself for as long as the sentence is of use, so a board never sends one twice. `phones` is how many said yes. `429` and `503` carry `Retry-After` in seconds. The same sentence goes out once an hour, a thing sends `most` a day, all things of a computer together make 100 alerts a day, and an address gets 30 requests a minute for `/v1/thing` and `/v1/follow` together. These are counted apart from everything above, so a thing never uses up the alerts for parts and prints.

**What the phone receives:**

```
{"aps":{"alert":{…},"sound":"default","mutable-content":1},"kind":"thing_says","thing":"…","list":"…","say":2,"at":1798459200}
{"aps":{…},"kind":"thing_quiet","thing":"…","at":1798448400}

thing_says    a sentence, `say`. Of use for an hour
thing_quiet   nothing was heard from the thing for 3 hours or more
thing_back    it was silent and is heard again
thing_test    a test the person asked for on the computer
```

`at` is when it happened, in seconds since 1970: when the sentence was said, or for silence when the thing was last heard from, to within 5 minutes. The phone says it in its own time, like "since 3 o'clock".

The relay's own words are plain and true for any thing: "Something you made has news". The phone puts the thing's name and its sentence there when it said yes to exactly that `list`, and leaves the plain words when it didn't. The words for silence are the phone's own and never the project's. It says "hasn't been heard from" and never "is off", because it can be the Wi-Fi as well.

Silence is watched from the first time a thing speaks. The relay keeps what each phone was last told and tells it until that is what is true, so this word survives a day without Apple, a new token and a yes that came late. A phone can therefore hear the same thing twice, and the later alert takes the place of the earlier one. A thing that comes and goes counts as silent at most twice a day, and all things of a computer make 100 alerts about silence a day. Sentences can't use these up, and what is over comes the next day. A list of a thing's latest messages is the phone's own, from the alerts that reached it. The relay has none to give. No alert is certain to arrive.

For this the relay keeps, for each room and apart from it: the things with the hash of each key, when each was last heard, what it sent that day and when each number last went out, and for each yes what the phone was last told, its push token, the hash of its `joinToken` and the hash of its `stopKey`. A yes goes when the phone ends it, the computer removes the phone or the thing, Apple says the token is no use any more, or the thing hasn't been heard from for 180 days.

## On Android

Alerts for Android go through Google, as data and with no words: `kind` and `ref` for parts and prints, and `kind`, `thing`, `list`, `say` and `at` for things, all as text. The app writes the words itself, the same as above. `token` is what Google calls the installed app, and `env` is `android`. The relay speaks of it only when it has a key from Google, with `android: true` in its answer to `phones`, and a `push` or a `/v1/follow` with `env` `android` is refused before that.

## What this does not do

The relay sees addresses, times, sizes and which phone slot is connecting, and for an alert the push token and the kind. For a thing it also sees when it speaks and the number it says. It can drop traffic. A computer that is broken into can send its own phones alerts, because it has their push tokens. Somebody who holds a board can send its sentences to the phones that said yes to it, or say that it is there when it isn't, until the thing is taken off. Someone who photographs a live code before its owner uses it can pair with it, and then shows up in the computer's list of phones. A phone or computer that is itself broken into is outside this.
