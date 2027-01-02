# nurb iOS app: progress

## Status: 1.0.0 is on the App Store

Version 1.0.0 (build 202612041555, tag `ios-v1.0.0`) was approved and released in December 2026: https://apps.apple.com/app/id6842592369. Version 1.1.0 added scanning an object in 3D and is on the App Store. Version 1.2.0 adds starting a part from a shared photo or Visual Intelligence, the folding iPhone layout and a scan crash fix, and is on the App Store. Version 1.3.0 adds the hardware list and slicer settings to a part's checks, and hardware drawn in metal, and is on the App Store. Version 1.4.0 adds attaching files to a chat, pairing by a six-letter code and a lamp's bulb drawn in its shade, and is on the App Store. Version 1.5.0 adds printers with live status in the library and alerts when a print finishes or stops, and is on the App Store. Version 1.6.0 adds guided scanning with a size review, scan photos sent with the shape and pictures in measurement questions, and is on the App Store. Version 1.7.0 adds size, diameter and hole spacing estimates from a scan's photos, a warning for a missing tip and a list of what a public link includes, and is on the App Store. Its scan review has not been tried on a real phone. Version 1.7.1 went to App Review and was pulled before approval. Version 1.7.2 shows only what keeps a part from printing and sends a message from a part's screen to that part's own conversation, which needs nurb 1.43 on the computer, and is on the App Store. Version 1.8.0 is on the App Store: next-step buttons under the last reply, a rough sketch on the part's screen, what was said in the library chat, changes made by hand on the computer as a quiet line with no name, replies and the lines about the work signed nurb instead of the model (`Agent.speaker`; the model keeps its name when the app asks to send to it, when it starts, and for its sign-in, limits and errors), what to cut, order and buy under "What you'll need" for a part that isn't all printed, a demo with three parts GPT-6.3 Astra designed, new store pictures and a listing that says computer where Windows and Linux work too. It needs nurb 1.43 on the computer for the next steps, the sketch, the library chat and the changes by hand. Version 1.9.0 is on the App Store: the building steps, which need nurb 1.51.0 on the computer, and saved parts that stay when a firewall answers in the relay's place. Version 1.10.0 (build 202612292217) is on the App Store: messages from things somebody made (below), which need nurb 1.53.0 on the computer, and lighter edges on parts that are nearly black. Neither the messages nor the alert helper have been tried on a real iPhone. Version 1.11.0 (build 202701020303) is on the App Store: systems and parts shown the way the computer shows them, which need nurb 1.60.0 on the computer, a chat that stays when a system gets its name, and Assemble in one place.

### After 1.11.0: a part inside a project

Needs nurb 1.62 on the computer. Nothing of it is in a released app yet.

- The library's message box also stands in a project and a system (`ProjectScreen`), and its words say where the part goes. The new part is a card there from the first moment: what was asked, then its name and sketch. Two asked for one after the other are made in that order, and the second says what it starts after.
- This phone makes the part's id (`Outgoing.begins`), so the card, the chat and an alert find it before the computer has it.
- A part shows only its own conversation (`Talk`), and the pieces of an assembly the assembly's. The project's own one has a row above the grid, "Project chat", where somebody asks for a change to all parts. With an older computer every part shows the whole project, as before.
- Instead of the box: what to do on the computer, when nobody trusted somebody else's project there yet, or when its nurb is older. The phone keeps which it is, so it is right with no computer in reach.
- A message names a part by its id and no longer by its name, because a new part changes its name with its first version.
- `ios/bin/e2e` has all of it under "A part inside a project".

Until 1.11.0 is approved, a fix for it starts from the tag `ios-v1.11.0` and never goes through main.

### On the computer after 1.61: a part inside a project

The computer lets a phone start a part in a project or a system that is there, as New part does in its own window (`relay/PROTOCOL.md`, Conversations). The phone's side comes with the version after 1.11.0.

- A released phone notices nothing. `chat.send` without a part, `chat.history` without `part` and `chat.open` without `own` answer as before, and `phones_from_before_parts_in_projects_get_what_they_always_got` holds that: it passes on the code from before this too. So people with 1.11 still see the messages of the whole project on each of its parts.
- A phone that asks for one part's conversation gets it by the desktop's rule (`projectChat.ts`), so every piece of an assembly shows the assembly's.
- The project's own chat, "Project chat" on the computer, is one of them too, by the project's id. A phone that shows one part at a time must show it, or nobody there can answer what nurb asks in it.
- One thing is better for released phones too: an alert about a question in a project names the part that asked, so a tap opens that part and not the project's first one.
- Whether a part can be started is on each project in `library.list` and not in `ops`, because it depends on the project (somebody else's code waits for a yes on the computer) and because a phone keeps the library, and so knows it offline.

### New in 1.11.0: shown as on the computer

- Naming a system takes away the empty part that the first message started. A phone that had that part open said "This part is gone". It now keeps the chat, which is the whole system's from then on, and what is written there goes to that chat and not to one part (`named` in `PartScreen`, and in Android's `NurbModel`).
- A project's card shows its main thing, and a system's card all of it in place, as on the computer (`projects` in `library.list`; `main_things.py` has the page's rule). A system counts its members, without the test print.
- A part stands the way it is used, on its bit of wall or desk, with what it holds in gray. The computer writes that into the shape as `stands` (`in_use.for_app`) and leaves the coordinates alone, so the app turns the part itself and a spot still names the design's own place.
- A part of a system says what it can't be used without, in the computer's words (`needs`).
- All of it needs nurb 1.60.0 on the computer. With an older one the cards show the newest part and the part lies as it is drawn, as before.

### New in 1.10.0: messages from things somebody made

An alarm for a freezer can tell a phone "The freezer is getting warm.", also when the computer is off (`relay/PROTOCOL.md`, "Things somebody made"). The phone's side is done, and so is what the computer keeps and tells the relay and the phones (`desktop/src-tauri/src/phone/things.rs`). The step that puts the code on a board asks the phones and opens the window for somebody's Wi-Fi, and the board's card opens it again (`useBoard` in `packages/workbench/src/board.ts`, `desktop/src/wifiDoor.ts`, `private_window.rs`). Both switches are on, `going_online.OPEN` since nurb 1.53.1 and the relay's `THINGS`. `ios/bin/e2e --things` runs all of it on one Mac, with a stand-in for the board.

- The question comes over the library, with every sentence. A yes goes from the phone to the relay and then to the computer (`ThingBook`). Each thing with a yes has a row at the top of Parts with its last message, which opens all of them (`ThingRow`). The way to those without a yes is a row in the computer's sheet. Stopping works with no computer.
- `Notify/` puts the name and the sentence into the alert before iOS shows it, from the yeses the app keeps in the shared folder. For a list or a number the person never said yes to it leaves the relay's plain words. It also writes each message down, and the ten latest stay on the phone.
- A yes is written down as over before the relay hears of it, so one whose answer got lost is ended later. The relay hears each yes again once a day. When it says there is none, the phone stops claiming one, and the computer's list brings the question back.
- A thing missing from `things.list` isn't gone, because the computer leaves one out while its sentences change. The relay's 404 is what ends it.
- The board may have the program from before, so the phone keeps the last three lists it said yes to.
- `NURB_THINGS` in `ios/Configs/Base.xcconfig` is the switch for the app. It was empty in 1.9.0 and is on for 1.10.0. Empty, neither the screens nor `Notify/` are in a release. CI and `ios/bin/e2e --things` build with it on. The App Group for `app.nurb.ios.notify`, Device ID in `PrivacyInfo.xcprivacy` and in App Store Connect's privacy answers, and the privacy page are all in place.

### New in 1.9.0: the building steps

Somebody at the workbench follows Assemble on the phone (`StepScreen`), one step at a time. `relay/PROTOCOL.md`, "Building it", has what the two say to each other, and `phone_steps.py` and `places.py` in the engine make it.

- `Bench` keeps the steps and every picture in a folder of their own until the thing is done. The library's pictures are dropped to make room, and these never are. It starts to fetch them as soon as somebody begins, here or at the computer.
- The phone moves first and tells the computer after. A move made without a signal is kept with its time, also when the app is closed meanwhile, and goes out as "that long ago".
- A step this app doesn't know is shown with "Do this one at your computer". So a new kind of step needs no new app.
- An older computer has no `steps.get`, and then nothing about building shows. An older app reads past `place`, `assembles` and the `place` event.
- After 1.10.0 the way there is one button, Assemble (`Assembling` and `AssembleButton`), always first under a part's name and size, and its second line says how things stand. A piece leads to what it belongs to, and a card in the library has it too. It can be read while a check fails, while nurb is working and after a change that doesn't build, because the computer now gives a phone the steps of the shape it shows. It is gray only when the steps can't come: the computer is away and they aren't on the phone, or a size isn't saved there.
- `steps` on each part in `library.list` says that the computer does this. Without it, from an older one, the phone offers only the steps of a design that is built and has nothing to fix.
- Not there: a page for the wire tests and the first try, hearing "next", and following without a computer of one's own. When all steps were followed on the phone with nurb's window closed, the computer doesn't ask "Publish it?", because only its own page counts how long somebody stayed on a step.

### Phase 1: Turns that outlive the window
**Status:** Completed (#444)
**Verified:** Yes. Debug bundle with stub agents for failures, and with real Claude (Sonnet) and real Codex: build, edit, queued question after the tab closed, and Codex resumed after a relaunch with no duplicates

#### Evidence
- 902 engine, 125 Rust (32 for the runner), 50 desktop, 392 packages tests pass.
- Bundle: tab closed mid-turn, the turn finished, the part built, the queued message went out; reopening mid-turn showed the missed text; stop returned two queued messages in order; a limit held the queue; signed out left no message or part; a Grok reply survived a switch to Claude; an old ACP chat came over once across two launches.

#### Decisions
- One runner per project, because the app only ever mounted project conversations. Per-part chat plumbing removed from the desktop.
- The default agent stays in the window for now and rides on each message. Phase 3 needs Rust to know it.
- The queue is in memory. Phase 3 must decide what an acknowledged phone message survives.
- What was on screen is captured when a message is written, not when its turn comes.
- An unwatched idle agent is let go after 10 minutes.
- One adversarial review found seven bugs, all fixed. The four confirmed in the runner have tests.

#### Blockers

### Phase 2: Pair a phone and see your parts
**Status:** Completed
**Verified:** Yes, by `ios/bin/e2e` on the final code, the suites below, and one independent review. There was no separate check per criterion

#### Tasks completed
- `relay/`: the Worker, the `Room` object, caps, kill switch, `PROTOCOL.md`, 13 tests, `relay.yml`. Not deployed: that is the maintainer's call.
- `desktop/src-tauri/src/phone/`: `channel.rs` (Noise), `ops.rs` (the allowlist), `book.rs` (phones and keys), `host.rs` (who may do what), `relay.rs` (the socket), `mod.rs` (the app around it).
- Settings, Phones, in debug builds only.
- `ios/`: the app, its tests, `ios.yml`, `ios/bin/e2e`.
- `engine/tests/golden/part.glb`, tested from both sides.
- `site/pair.html`, `site/_headers` and the app-association file.

#### Evidence
- `ios/bin/e2e`, with a real relay, a real debug bundle and a simulator. It covers pairing by code and by pasted link, a used code, a code older than five minutes, the library against `GET /api/parts`, a rebuild reaching the open part, the bytes the relay sent on, the relay going away and coming back, and a removed phone both online and offline.
- A clean clone builds and passes the iOS tests with `CODE_SIGNING_ALLOWED=NO`.
- A release bundle, run from a scratch home, shows no Phones section, opens no socket and makes no Keychain item.
- The QR code drawn by the desktop decodes to the link it stands for.
- The color of each face on the phone matches the desktop's own light formula to within one step.
- Suites: 903 engine, 147 Rust, 52 desktop, 22 iOS, 13 relay.

#### Design
Paper, the nurb product design file, page "44 · iPhone and iPad, and Settings Phones": Settings Phones, iPhone Welcome, Scan, Library, Library when the computer can't be reached, Part, iPad Library, iPad Part, and nurb.app/pair. References: [Brave](https://mobbin.com/screens/f78f212b-8641-4431-835b-314ec4dae5f4) for the scan screen and its way out without a camera, [Givingli](https://mobbin.com/screens/34010ba8-dada-4dff-8133-0847ae6a3b28) for quiet tiles with words under them, [Apple Store](https://mobbin.com/screens/4f6a44a6-123f-4deb-a7cf-6831f34a9130) for the object first, and [Kraken](https://mobbin.com/screens/fbbfc3b8-8ae7-46cc-946b-fd6ce2dca710) for the list of devices.

#### Decisions
- The fallback for no camera is the pairing link, copied on the computer and pasted on the phone. A code short enough to type would need its own exchange that the relay cannot guess its way into, and the link needs nothing new.
- Debug builds keep the computer's key in the scratch folder, because a rebuilt debug app is a new program to the Keychain and would stop every run on a permission dialog. Release builds use the Keychain, and an ignored test covers that path: `cargo test the_keychain -- --ignored`.
- `hello` is also the phone's heartbeat, every 20 seconds. The relay cannot tell a sleeping Mac from a quiet one.
- A refused phone deletes its saved library. It keeps its pairing, because a relay that lost its list looks the same until the computer connects again.
- The phone does not light the part. RealityKit's tone curve turns the brand's red orange, so the desktop's light formula is baked into a small texture.
- A removal made offline is remembered until the relay has heard it, even with no phones left.
- No search on the phone yet. The bottom of the library is where the composer goes in Phase 3.

#### Not checked
- A physical iPhone: the camera scanner, the Keychain across a restart, background and foreground on a real network.
- Opening a `nurb.app/pair` link in the app, which needs a signed build and the deployed association file.
- A deployed relay. Everything ran against `wrangler dev`.

#### Blockers

### Phase 3: Make a part from the phone
**Status:** Completed
**Verified:** Yes, by `ios/bin/e2e`, the suites below, real turns with Claude and Codex, and one independent review. There was no separate check per criterion

#### Tasks completed
- Engine: a project can be asked for under an id the asker made, and a message sent twice says it was.
- `turns.rs`: a message knows which phone wrote it. A stopped or failed turn gives unsent messages back to whoever wrote them, and a phone's message never reaches an agent other than the one its sender agreed to.
- `phone/chat.rs` and nine chat and photo operations (`relay/PROTOCOL.md`, Conversations). `prefs.rs` knows the default agent, and the window tells it.
- `background.rs`: keeps the Mac awake during a turn. While a phone is paired, closing the window only hides it, with a menu bar item and Quit.
- iOS: `nurb/Talk/` (outbox, conversation, photos, Markdown), the composer, camera, consent sheet, and `PartScreen` as the part with its conversation.
- `ios/bin/e2e` checks every criterion with `ios/bin/stub-claude` in place of Claude. `--pair` stops after pairing, to try things by hand.

#### Evidence
- `ios/bin/e2e` covers: consent and Not now, a part made from text, a sleep assertion during the turn and none after, streaming both ways, the phone app killed mid-turn, a queued message, Stop, Send again, a failed turn in its own words, two photos in the agent's prompt and in the transcript, a message written with the relay down and the app killed sent once, a part made with the window closed, the app quitting when no phone is paired, and no word of any of it readable at the relay.
- It also closes nurb with a message in line, and checks that the message waits for the person instead of running after the restart.
- Suites: 904 engine, 158 Rust, 52 desktop, 392 packages, 13 relay, 27 iOS.
- Real agents, from the simulator: Claude made a coat hook and then changed its width. Codex asked for its own consent and described a photo.
- The Dock icon brings a closed window back, and Quit ends the app and its engine.
- Screens checked on iPhone and on iPad in both directions, in dark mode, and with large text.

#### Design
Paper, the nurb product design file, page "45 · iPhone and iPad, making a part": iPhone Library, Agree before the first send, Camera, and Part being designed, split, look, talk and waiting to send, then iPad Library and Part. References: [XChat](https://mobbin.com/screens/eb350ffe-1168-4786-a60f-ff9f082e592b) for photos inside the composer, [Thumbtack](https://mobbin.com/screens/b48c2bd2-deb9-4a22-bc58-9c9c7e305d98) for the camera's three places, and [Structured](https://mobbin.com/screens/fd506bc7-2c02-4ba0-ab7c-85f42d286c8e) for saying exactly what is sent.

#### Decisions
- No event journal. Opening a conversation gives everything that is not a row yet, so a phone that lost its connection opens it again. `seq` counts library events only.
- The computer acknowledges a message when it has it in memory. The phone keeps its copy until the row is in the transcript, and asks the computer about it until then. One the computer no longer has waits for the person to send it again, so nothing runs by surprise after a restart and nothing is written to disk for it.
- The phone makes the id of the part it starts, so it can open that conversation before the computer has heard of it.
- What waited behind a stopped or failed turn leaves the queue for a list that never runs, until whoever wrote it takes it back.
- Consent is kept on the phone for each agent, and each message names the agent it was written for. The computer refuses a mismatch when the message arrives, and the runner checks again when its turn comes.
- The default agent stays a choice in the window, which tells Rust.
- The menu bar item is there only while the window is closed.
- While a phone is paired, ⌘Q puts nurb away like closing the window. The Dock, a logout and the menu bar item's Quit still quit.
- Pairing the first phone turns on opening nurb at login (macOS `SMAppService`), and Settings > Phones has the switch. Windows and Linux have no switch yet.
- The composer is on the library and under a part. A project's own page has none yet: ask for another part in the conversation of one of its parts.

#### Not checked
- A physical iPhone: taking a photo, and a real network.
- The two menu bar items by a real click. Nothing can press them without taking over the mouse.
- Pasting the pairing link on the last run: the simulator's clipboard had stopped working, so the script skipped it. It passed in the runs before, and that screen did not change.
- Sleep with the lid closed, which macOS does regardless.
- nurb closing between a message's row and its prompt leaves the message in the transcript with no answer, as it did before this phase. Ask again.

#### Blockers

### Phase 4: Number cards
**Status:** Completed
**Verified:** Yes, by `ios/bin/e2e`, the suites below, real turns with Claude and Codex, and one independent review. There was no separate check per criterion

#### Tasks completed
- Engine: the `ask_measurement` tool, its card as a row of the transcript, `POST /api/projects/{id}/asks/{ask}` for the answer, and the guide's words on when to ask. A build now lists the provisional sizes it read as `unmeasured`, which the guide had already promised.
- `turns.rs`: `answer_size` records an answer and sends all of them to the agent with the last one. `phone/`: the operation `chat.size`, and `asks` in `chat.history` (`relay/PROTOCOL.md`, Conversations).
- Desktop: `SizeCard` in `packages/ui`, at the end of the conversation. The served page shows the question only.
- iOS: `Screens/SizeCard.swift`, and "Claude needs a size" above the conversation.
- `ios/bin/e2e` has a section for it, and `ios/bin/stub-claude` asks for two sizes.

#### Evidence
- `ios/bin/e2e` covers: one question on both devices, words refused as a size, `1 1/4` in stored as 31.75 mm, an answer on the phone closing the question on the computer and the reverse, "I don't know" stored as a provisional guess, nothing told to the agent until the last answer, one message with both, and the part built from them.
- Real agents, from the simulator and not told about the card: Claude asked for four sizes, went on alone after two sizes and two guesses, and named both guesses when it reported. Codex asked for one, answered on the desktop, and went on.
- Suites: 931 engine, 160 Rust, 52 desktop, 293 shared UI, 106 workbench, 29 iOS.
- Screens checked on iPhone and on iPad in both directions, over the keyboard, in dark mode and with large text. The desktop card was checked in the app and in the gallery.

#### Design
Paper, the nurb product design file, page "46 · Number cards": iPhone with the card, iPhone over the keyboard, iPad, and the desktop workspace. References: [HBX](https://mobbin.com/screens/ad216623-7949-482b-8a59-a06f95444623) for the unit switch beside its own field, [Claude](https://mobbin.com/screens/465d155d-404f-40b5-8fc5-ba686cec318b) and [ChatGPT](https://mobbin.com/screens/50742fd6-21ec-4669-87e3-9c17c9f41d21) for one question at a time with a count. Skip was added after the mockups.

#### Decisions
- The tool does not wait for the answer. The person may need an hour to find the calipers, and no agent keeps a call open that long. The agent ends its turn, and the answers are its next message.
- Several sizes go back together, with the last answer. Until the turn that asked has ended, no card can be answered, because another may be coming.
- The computer reads what was typed, so fractions work the same on both. A unit typed beside the number wins over the switch. `1,250` and a bare fraction in mm are asked about again.
- "Send a photo" writes the start of an ordinary message. The card stays until the agent records the size or asks again.
- A card closes by itself when the agent records that size, asks for it again, or writes the part after the person said something else, unless the source still reads a size nobody gave. Skip closes it without telling the agent, and a new conversation closes them all.
- Not knowing never replaces a size somebody measured.
- With the computer out of reach a card cannot be answered, and says so. A size written as a message waits and goes, as before.

#### Not checked
- A physical iPhone and its keyboards.
- "Send a photo" to the end: the button and the message it starts were not driven by a script.
- If the phone never hears the reply to the last answer, and the turn then cannot start, the sizes are recorded and the agent does not go on. Ask it to.
- A card asked for by an agent outside the app is answered to the app's own agent, because the tools cannot tell who called.
- The library does not mark a part that waits for a size. Phase 5's alerts are where that belongs.

#### Blockers

### Phase 5: Ready alerts and the handoff
**Status:** Completed
**Verified:** Yes, by `ios/bin/e2e`, the suites below, a real alert from Apple, real turns with Claude and Codex, the real Bambu Studio, and one independent review. There was no separate check per criterion

#### Tasks completed
- Relay: the `Push` object signs for every room and has the only words an alert can carry. Caps, and tests with a made-up key (`relay/PROTOCOL.md`, Alerts).
- Computer: `turns.rs` says how a turn ended, and `phone/host.rs` decides which phones hear about it. Push tokens are in its list of phones. `part.open`, `part.file`, `part.link` and `part.unlink` hand a part over.
- iOS: `App/Alerts.swift`, `Part/Spot.swift` and `Screens/Handoff.swift`. The part screen has the slicer button, a share menu and "Point at a spot", and a wait offers "Tell me when it's ready".
- `ios/bin/e2e` has three new sections, and `ios/bin/outside` stands in for Apple and nurb.app.
- The app's id is `app.nurb.ios`. The App ID, the App Store Connect record named "nurb" and two push keys limited to that id exist.

#### Evidence
- A throwaway Worker, since deleted, got Apple's own answers on both push servers, from the Worker and from a Durable Object.
- Apple took one alert, with the relay's payload and headers and the real sandbox key, and delivered it to the simulator. It was sent from the Mac, not from a Worker.
- `ios/bin/e2e` covers: permission asked from the first wait, no alert while the part is on the screen, one alert for one turn, no name or id in it, and a tap that opens the part from the background, from another part and from a closed app. Also the slicer getting the build on the screen, the shared file, a link made after a question and turned off, and two spots checked against the engine's own surface.
- Real agents, from the simulator: Claude said which face a spot was on and how thick it was there, and changed the part. Codex made a spacer, its alert said it was ready, and Bambu Studio opened it on the Mac.
- `engine/tests/golden/spots.json` holds lines through a part and the sentence for each. The desktop and the phone are both tested against it.
- Suites: 931 engine, 171 Rust, 52 desktop, 107 workbench, 17 relay, 35 iOS.
- Screens checked on iPhone and iPad, in dark mode and with large text.

#### Design
Paper, the nurb product design file, page "47 · Ready alerts and the handoff": iPhone Part ready, Wait with the alert offer, Share menu, A spot in the composer, Opened on the computer, and iPad Part ready. References: [Apple Store](https://mobbin.com/screens/e3e050cb-11eb-40c4-8359-bcb945bae9e7) for sharing at the top right of an object, and [Cursor](https://mobbin.com/screens/98ccb3f5-a86d-4d61-b958-f4d4a34215fb) and [Linktree](https://mobbin.com/screens/ac445336-eb82-43b4-acff-bca8222d9727) for numbered marks tied to words.

#### Decisions
- A phone hears about a turn it wrote to, or looked at while it ran. Somebody working at the computer does not make their phone ring.
- "Ready" only when something was built and the checks did not fail it. An answer in words says there is a reply, and a missing size or a question says so.
- What was built is read from the transcript, because Codex does not say which part a tool call wrote.
- An alert names its part by a hash of the part's id, which the phone works out for itself. So a tap works with the computer asleep.
- The offer is there only when the relay has a key for that kind of app and iOS gave the app a token.
- A link made on the phone can be turned off on the phone.
- The bundle id follows the site's domain. The Mac app keeps `dev.nurb.desktop`, because it has shipped.

#### Not checked
- An alert all the way through a deployed relay. The two halves ran separately, because the relay is not deployed.
- The production key, which needs a TestFlight build.
- A physical iPhone.
- A real link on nurb.app from the phone. The script uses a stand-in, and the engine's side of it is what the desktop already ships.
- OrcaSlicer and PrusaSlicer opening a part from the phone. The choice between them is tested.
- Pointing with VoiceOver, which has no way to say where on the part.

#### Blockers

### Phase 6: Ship it
**Status:** Completed
**Verified:** Yes. Three criteria each by an independent check, and the fourth by the maintainer: the TestFlight build on a real iPhone paired with a release build of the Mac app through `relay.nurb.app`, and the alert came with the phone locked

#### Tasks completed
- Relay: live at `relay.nurb.app`, with the sandbox and production push keys.
- iOS: "Try a demo" on Welcome opens `Demo.bundle` through an `AppState` of its own. Three parts, each with the conversation in which Claude made it. `ios/bin/demo` copies them out of a simulator. Also a privacy manifest, and links to the privacy page from Welcome and from the computer's sheet.
- Desktop: pairing is on in release builds, and Settings, Phones says where to get the phone app. Crash reports no longer say that the app was opened, and send nothing at all when they are off.
- Site: `/ios`, which is also the support page, and `/privacy`.
- Release: `ios/bin/testflight`, `ios/bin/appstore` with `ios/AppStore/`, and the `/release-ios` skill.
- `CONTRIBUTING.md` has the contributor grant, in words the maintainer approved.

#### Evidence
- A release Mac app and a Release build of the iOS app paired through `relay.nurb.app`, and an imported project showed up on the phone. An alert went from that Mac app through the deployed relay and Apple to the simulator's lock screen.
- Build 1.0.0 (202612032052) is in TestFlight, valid, with the internal group "Team". The listing, seven pictures, the age rating and the review notes are in App Store Connect as a draft.
- The privacy page was checked sentence by sentence against the relay's code and against the deployed Worker.
- `ios/bin/e2e` passes from start to end, with a new section for the demo.
- Suites: 931 engine, 171 Rust, 52 desktop, 293 shared UI, 107 workbench, 17 relay, 36 iOS. One engine test failed once in the parallel run, on a Mac busy with simulators, and passed three times alone. Nothing in the engine changed.
- Screens checked on iPhone and iPad, in dark mode and with large text. The site was checked at 1440 and 390 wide.

#### Design
Paper, the nurb product design file, page "48 · The demo, nurb.app/ios and nurb.app/privacy". References: [Philips Hue](https://mobbin.com/screens/9382e176-132d-42eb-a941-a5028f130d0e) for a demo one tap from the first screen, and [Height](https://mobbin.com/sites/sections/3c42cbf3-c5ee-4e34-98f0-35e7b1458501) for the claim beside a real phone.

#### Decisions
- The demo has no composer. Nobody is there to answer, and an answer made up for it would show something nurb did not do.
- A conversation in the demo opens at its beginning, because the reader was not there.
- `/ios` and `/privacy` are live and not linked from the home page, the README or the changelog until the app can be downloaded. `/release-ios` has the list of what to change then.
- Nothing in the repository can submit the app for review. A person presses that button.
- The privacy answer is one item: a part somebody makes a public link for.

#### Not checked
- Opening a `nurb.app/pair` link in the app on a real phone.
- Whether Apple accepts the demo in place of a working account. The review notes explain both ways to test.

#### Blockers

### Phase 7: Measure with the camera
**Status:** Completed
**Verified:** Partly. The accuracy test ran on a real iPhone 18 Pro. The finished screen ran in the simulator with a real LiDAR photo standing in for the camera, through `ios/bin/e2e` to the agent's prompt. The finished screen's live camera on a phone is not checked yet

#### Evidence
- The simulator, paired with a debug desktop app, measured the box photo at 86.6 mm, the same as the test screen on the phone, and the stand-in agent got "Rail width: 86.6 mm, measured with the phone's camera, so give or take 2 mm."
- Suites: 936 engine, 36 iOS, the Rust agents tests.

#### Design
Paper, the nurb product design file, page "50 · Measure with the camera": the card with the button, Aim, Tap both ends, This one may be off, and the card filled from the camera. References: [Apple Store](https://mobbin.com/screens/4adb6dcc-b91b-4ef0-b296-092fb82a8b5f) and [Binance](https://mobbin.com/screens/662c60aa-e93a-401a-bc3c-14bb0bef1707) for one line of coaching over the camera, and [Redfin](https://mobbin.com/screens/27208efe-2b6f-4315-9f17-892cb418ac05) for the size on the line between the points.

#### Decisions
- The person taps the ends, not the agent, and the photo is not sent: only the number is.
- Both ends are placed at the depth read between them, because the depth at an edge mixes in what is behind it.
- A camera size is provisional, like a guess, so builds list it and a long print gets a fit test.
- No full scan. It can come back for curved shapes if people ask.
- The phone offers the camera only when the computer's `hello` lists `camera` in `how`. An older nurb on the computer refuses the answer, which the first try on a real phone against nurb 1.18 showed.

#### Not checked
- The finished screen with the live camera on a phone.
- iPad Pro with LiDAR.

### Phase 8: Scan an object
**Status:** Built
**Verified:** Yes. On an iPhone 18 Pro, a computer mouse scanned on the phone reached the desktop as a 114.6 x 79.4 x 49.4 mm object, 4,736 triangles, standing on its flat underside, and the agent built a case around it. The simulator hides the button, since Object Capture needs a LiDAR phone.

#### Evidence
- iOS: `ScanTests` turns an Object Capture style OBJ in metres with Y up into an STL in mm with Z up; `TalkTests` keeps a scan with its message through a restart and still reads messages saved before scans. 39 iOS tests pass.
- Desktop: `a_scan_rides_with_a_message_and_reaches_the_agent_as_a_mesh_file` sends one through `scan.begin` and `scan.put`, refuses a torn STL and one over 40 MB, and checks the agent gets `scan.stl`. The turn then keeps it as the project's object, as for a scan attached on the computer.
- Not run: `ios/bin/e2e`, which needs the desktop debug bundle.

#### Decisions
- The phone builds the shape itself at Apple's reduced detail and sends only that, a few megabytes as an STL in mm. A hundred photos through the relay to build on the Mac would take minutes and a protocol for it.
- The model is turned from the OBJ's Y up to Z up on the phone, so the object stands on the bed the way it stood on the table.
- One scan a message. It arrives named `scan`; a second one in the same project becomes `scan_2` beside it.
- The phone offers it only when the computer's `hello` lists `scan.begin`, and only on a phone where `ObjectCaptureSession.isSupported`.

#### Not checked
- How long the build takes on older LiDAR phones.
- A large object, near the 40 MB limit, through the relay.

### Guided object scans (in development)

**Status:** Implemented locally. Real phone scans replayed. The phone keeps measurements separate from the scan. The scanner can suggest box dimensions from the camera views. Verification on the latest phone build is pending.

- During framing, sample a central patch of camera brightness on the phone. Three consecutive low-detail samples suggest scattered pieces of painter’s tape. Three detailed samples clear the suggestion. The tip is optional. The camera preview saves no frames. Find the object stops that preview before starting Object Capture. One tap carries through camera startup. If detection declines while the table is coming into view, retry every quarter second for up to five seconds. Stop on acceptance or cancellation. If the table is still missing, show framing advice and Try again. If preview setup fails, use the original Object Capture framing flow. Limited tracking due to insufficient features can also show the tip while adjusting the box.
- Frame the object, adjust the box and follow one suggestion at a time. Finish scan is available after the first photo. The framing corners flash and a light tap marks each shot. A missed automatic detection prompts manual box adjustment only while choosing the box. During capture, an out-of-view warning keeps the tilt guide visible and pauses extra requests. Low light is optional advice. A dot follows the phone’s tilt and the green band moves to the suggested angle. The corners give a framing reference. Only the camera’s distance feedback triggers instructions to move closer or farther away.
- The phone samples direction and tilt when the photo count increases. The small dome tracks lower (0° to 22°), side (23° to 49°), upper (50° to 69°) and overhead (70° or steeper) views in any order. Each of the first three rows needs its own sweep, with directions at least 8° apart and no remaining gap greater than 65° including across the start. Require at least 12 side directions, eight each for lower and upper, and one overhead shot. Restarting motion clears partial sweeps because the horizontal reference can change. If a missing angle stays in range for 1.2 seconds without an automatic photo, request a shot when the camera allows it. Only an actual capture counts.
- The green Angles covered cue describes camera directions. The dots on the capture dial are a rough point cloud preview. The scan may still have missing surfaces. Without motion data the camera’s completed lap suffices. The capture limit always allows finishing.
- After reconstruction, project the mesh into calibrated views and check wide gaps in the silhouette against the photo edges. Skip cropped, small and low-contrast views, repeated directions and meshes above 200,000 triangles. Flag a possible missing surface if unsupported gaps exceed 6% of the projected span area in at least three directions and a quarter of usable views. This heuristic can miss defects hidden by another surface or mistake a real opening against a similar background for a defect.
- For upright round rims, also inspect 23 horizontal cuts from 30% to 85% of the height. Look for a gap at least 12° wide that persists through three adjacent cuts in a mostly circular wall. This can catch a missing near wall when the far wall hides it in the silhouette. Show the strongest such opening in review with the actual cross-section and a dashed estimate from neighbouring radii. A real slot can look the same. Trigger a retry for this check only when the gap blends into the surrounding surface in at least two distinct front views. A replacement must have no detected wall gap and more intact slices if the original showed a gap. Never include the estimated arc in the STL.
- Retry a processing failure, empty model, invalid shape or photo-supported gap once from the original images with higher feature sensitivity and fresh output. For a usable first model, only switch to a second model with at least six checked views, at most two fewer than before, no suspect views and less than 10% change on each span. Keep the original if the retry fails. Never fill holes automatically. If the chosen model is flagged, show a warning with Scan again and Use scan. Carry the caution into the outgoing message. Keep the images until both sessions have stopped. Debug builds log the latest attempt stages, skipped samples, error codes and gap counts in the app cache.
- Before measuring or exporting, rotate an upright round rim with a single narrow protrusion to measure width along the protrusion. Otherwise use the smallest enclosing rectangle in plan, keeping the orientation closest to the original. Skip rectangle alignment if it saves at most 0.5% of footprint area. Height and surface geometry stay unchanged.
- The size check shows one estimate per span in mm. A measured value takes priority for that span. Otherwise use a photo estimate that passed the checks below, falling back to the aligned mesh. Resize each measured axis of the aligned mesh independently about the reconstruction origin and recompute normals. Blank fields leave the mesh unchanged on those axes, even if there is a photo estimate. The preview reflects the same resize. When the shape changes and the computer supports files, include the unscaled aligned STL as a separate original-scan attachment for reference. That uses one more file slot. The primary scan is the resized object even without file support. The phone includes preferred dimensions and sources in the conversation when there are measurements or a photo estimate. Removing the scan also removes its original, photos and measurements. The draft keeps these separate from typed text. Measurements must be between half and twice the estimated span. The longest exported side must be at least 10 mm for older computers. New scans mark the STL header with `nurb scan units=mm`.
- The scanner requests camera poses even if the computer does not accept photos. It fits an upright box on the phone when the mesh has broad flat surfaces and at least nine calibrated views with sufficient separation. If the mesh bounds fail, retry from the area-weighted positions of opposing broad faces. This keeps stray triangles from setting the starting width. Each of three fits omits a different third of the views. Every fold must agree with the full fit within 1 mm per dimension and have a median held-out edge error below 2 pixels that worsens by less than half a pixel. Require at least four matches per view on average in each fold and six overall. Across the pooled held-out matches the median must improve by at least 20% and the 80th percentile must stay below 3 pixels. These are screening thresholds. The estimate describes the box body and can omit a protrusion. The preview line measures the exported scan instead.
- For a plain box the review suggests measuring the longest estimated side. If the person enters just that dimension within 5% of the photo estimate, use its ratio to refine the other two photo estimates. Show the adjusted numbers in review and mark them as estimates in the conversation. A shorter reference, multiple measurements or a large correction leaves photo estimates independent. Only explicitly measured axes change the STL. See [scan replay results](../../ios/scan-bench/README.md).
- For straight round bodies, review shows an estimated outside diameter halfway up. Use opposing sides of the mesh at three heights to check roundness and taper. Refine the middle section with paired photo edges when at least six distinct views agree. The estimate travels as text alongside the full scan. Suppress it for suspected gaps or a horizontal resize. It never changes the mesh. Replayed public scans and checked the review and report in the simulator. Physical fit remains unverified.
- When the diameter is supported by photos, look for both the rim and the base in at least four distinct side views. Show the agreed photo height separately from the exported mesh span. A single measured height can calibrate the diameter estimate if it differs from the photo height by more than 1 mm and 1%, up to 5%. Only the height changes in the STL. Verified in the simulator with the YCB mug. The conversation receives the physical height and the adjusted diameter marked as an estimate. See [height checks](../../ios/scan-bench/README.md#height-and-diameter).
- Look for thin tips extending beyond the scan. If the shared views show a possible tip without enough agreement, check up to eight unused side views locally. Keep the original photo sheet and highlight a point visible on that sheet. When three different angles support the same endpoint and show a continuous path back to the scan bounds, circle the tip in review and offer a rescan. Keep the estimated extension and face relative to the original scan in the report and photo metadata, even after resizing. This warning does not resize the scan, add geometry or trigger a reconstruction retry. See [missing tips](../../ios/scan-bench/README.md#missing-tips).
- Check photos for four dark centers in a rectangle near an aligned face. The size review circles the matched marks in the source photo and shows the two center distances. The conversation receives a photo estimate with a warning to verify the marks. The mesh stays intact and a manual resize clears the estimate. Simulator replay on T-LESS 21 showed the four centers, sent the expected report to a local callback and preserved the STL byte for byte. See [spacing replays and limits](../../ios/scan-bench/README.md#rectangular-center-spacing).
- If no rectangle qualifies, the same review can circle two isolated marks and estimate their center spacing. A second view must confirm both positions and a third direction must support at least one. Skip crowded or ambiguous matches. Simulator replay on T-LESS 17 showed 69.3 mm against a 69.5 mm CAD reference and preserved the STL. Across 360 groups of industrial photos, 30 pair estimates differed from CAD by 0.92 mm on average in absolute value. Treat them as rough measurements. See [two-center results](../../ios/scan-bench/README.md#two-centers).
- When every mark in a regular grid is supported by another photo, show the count along each axis and average spacing between neighbors alongside the outer span. Both the preview and report put the longer outside span first. Keep just the outer measurement if the grid is uncertain. Replayed the YCB nine-hole board in the simulator and checked the report and aligned export. See [neighbor spacing](../../ios/scan-bench/README.md#neighbor-spacing).
- View mark positions opens a face view with numbered centers and a table of estimated offsets from the scan bounds. The report and photo manifest keep the original aligned axes used by desktop `access_box`. Verified on T-LESS 21 and 25 by placing six access volumes on the simulator exports after translation and rotation in the desktop engine. Incomplete scan bounds can differ substantially from physical edges. See [mark positions](../../ios/scan-bench/README.md#mark-positions).
- For a matched pair or rectangle, measure each visible mark across several directions on the estimated face. When all marks agree, show the approximate width under the photo and include it in the report. A shadow or screw head can hide the actual hole size. Resizing clears both width and spacing. Verified the simulator review and unchanged STL on T-LESS 17. See [visible mark size](../../ios/scan-bench/README.md#visible-mark-size).
- When the computer supports `file.begin` and camera views are available, sending a scan automatically includes a JPEG sheet of up to 12 views chosen for angular spread at 768 pixels per tile. It uses one of five file slots. The review explains that these photos can show the surroundings and go to the chosen AI tool and computer. The composer treats the scan and photos as one item. The desktop conversation opens the sheet at full size. Without usable camera views or file support the shape still works.
- The sheet's EXIF UserComment contains JSON. Version 5 records scannedMM, measuredMM and optional photoMM in width, depth, height order, with null for missing measurements. The optional photoScale multiplier applies only to unmeasured photo estimates. The optional possibleGaps flag carries the review warning. stlSHA256 identifies the exported scan and originalSHA256 identifies the optional unscaled attachment. Each view gives the upright tile rectangle in sheet pixels from top left, original pixel dimensions, EXIF orientation, RealityKit pose in the reconstruction coordinate system (translation in metres and quaternion in xyzw order), and camera intrinsics in columns when available. The pose estimate is preferred over the capture sample's calibration. Map (x, y, z) to (x, -z, y), rotate about the new vertical axis by yawRadians, then multiply by 1000. For the resized STL, also multiply each measured axis by measuredMM / scannedMM. Undo that last step before projecting onto the photos. Import centres the object and puts its base on the bed.
- Build 15 replay of the DYMO in the simulator produced an unchanged original and a 202.12 × 120.20 × 43.65 mm working scan. The desktop engine read those dimensions and built the holder outline from the working scan. The same export code also matched the supplied overall sizes on two saved mug scans and the reference block. This verifies the transform only. Single-axis correction, camera coordinates, missing walls, retries and offline drafts have regression tests.
- Offline experiment on saved camera sheets: find high-contrast edges near the projected outer contour, fit a smooth displacement with all three spans fixed, then score on one third of the views withheld in rotation. Median edge error fell on all three splits for the block and both mug scans. The DYMO worsened from 2.34 to 2.67 pixels on one split. Compared with the independent 84.66 mm mug depth, the median depth within 5 mm of the centre changed from 80.64 to 81.90 mm on the taped mug and from 80.31 to 81.68 mm without tape. The outer contour cannot directly observe the floor of the cup. The experimental deformation stays out of the app.
- Earlier two-mode phone check on one 69 × 69 × 34 mm box, one capture per mode. Replaying the same meshes through alignment without calibration changed Quick from 73.85 × 72.49 × 35.65 to 72.31 × 72.07 × 35.65 mm and Enhanced from 78.61 × 78.03 × 34.10 to 70.31 × 68.76 × 34.10 mm. Both meshes had gaps. Entering all three measurements in the simulator produced a closed box of the requested size in the desktop engine. Exclude that manual result from accuracy scores.
- Exploratory check on the 11 Enhanced photos. Projecting the uncalibrated plain box back into the source views gave a median distance of 2 pixels to the strongest nearby brightness change across 66 silhouette edges, with a worst case of 14 pixels in a 15-pixel search. The manually sized box also gave a median of 2 pixels. A nearby contrast edge can be a shadow. This check alone cannot justify changing the dimensions.

#### Enhanced repeat capture

The second Enhanced capture of the same box reached the desktop with 12 matching photos, a 14.46° rotation and a scale of 926.88 mm per metre. Undoing scale gives 70.42 × 63.96 × 36.68 mm. The sent shape was 65.27 × 59.28 × 34.00 mm. Uniform scaling corrected height while increasing the depth error from 5.04 to 9.72 mm. Before scaling, mean absolute error across the three dimensions rose from 0.55 mm on the first aligned capture to 3.05 mm on the second. Alignment alone does not make the scan repeatable.

An offline experiment fitted a box to the silhouette edges in each set of photos. Using only the known 69 mm width to set scale gave depths of 68.77 and 68.85 mm and heights of 30.28 and 30.69 mm. The lower edge has a recess. Check the height at the middle and at the feet before trusting an edge fit. Both cardboard replays failed the on-device algorithm’s checks and kept their scanned dimensions.

#### Rigid block experiment

A block marked 1 × 2 × 3 inches gave an aligned width, depth and height of 52.41 × 27.08 × 78.39 mm before scaling. Fitting a box to 12 views offline gave 50.76 × 25.18 × 76.38 mm. The mean absolute difference from the printed nominal dimensions was 0.15 mm on this one capture. No independent caliper readings for all three axes survived the old submission. This is not an accuracy guarantee.

In the earlier prototype, replaying that unscaled mesh in the simulator, entering the nominal values and selecting Plain box with photos off preserved the original mesh byte for byte alongside a closed 50.8 × 25.4 × 76.2 mm box in a scratch desktop library. The conversation and stand-in agent received all three differences.

The next phone submission retained an unscaled 51.69 × 28.03 × 80.98 mm mesh, 12 views and the entered 50.8 × 25.4 × 76.2 mm reference. Replaying the exported views in the iOS simulator produced a 50.31 × 24.84 × 75.80 mm estimate. The desktop engine read the original mesh and the optional estimated box separately. Mean absolute error on this replay fell from 2.77 to 0.48 mm. This used the saved JPEG, whereas a fresh capture uses the in-memory photos before JPEG encoding. A fresh scan and testing on different boxes are still needed.

The first submission with visual framing and automatic photos had an aligned mesh of 51.59 × 29.39 × 80.36 mm and a phone estimate of 52.50 × 25.68 × 78.81 mm. Against the previously supplied 50.8 × 25.4 × 76.2 mm reference, mean absolute error was 2.98 mm for the mesh and 1.53 mm for the estimate. The attached views spanned 31 to 38 degrees of elevation. The largest gap between horizontal camera directions was about 46 degrees. Replaying those directions in the simulator triggered Ready to finish with an incomplete ring. A screenshot from the next physical scan confirmed the green Ready to finish cue with gaps in the ring.

The next scan of the same block gave a closed mesh of 51.97 × 27.57 × 79.27 mm and a phone estimate of 49.50 × 24.36 × 74.29 mm. Mean absolute error was 2.14 mm for the mesh and 1.41 mm for the estimate. The largest gap between saved camera directions was again about 46 degrees. The preceding estimate was high on all axes and this one was low on all axes. In an offline check, using the known height to set a common scale for the photo estimates left mean absolute errors of 0.30 and 0.22 mm on width and depth for these two scans. This needs testing on other objects before changing the app.

Replaying three mug scans with the same real width of 115.56 mm changed their widths from 105.77, 102.99 and 107.55 mm to 112.29, 113.44 and 116.26 mm. The first scan had a visible handle opening and a shallow interior. The gap check flagged neither this scan nor three block controls. It flagged both mugs with large missing walls (9 of 12 and 5 of 10 usable views). The latest scan showed 82.09 mm depth at the center against 84.66 mm measured. These are development samples. Rebuilding the latest mug from the saved thumbnails alone failed. The simulator verified the warning and export, and synthetic models exercised retry selection. A subsequent phone scan triggered the sensitive retry. Suspect views dropped from four to two out of twelve. Both models still had suspect views, so the phone retained the first and warned about gaps. The submitted height was 103.71 mm against 116.92 mm measured. The previous guide advanced after just two lower or upper views separated by 35°. Verify the new sweeps on the same object before attributing any improvement to them.

The next untaped mug had large missing areas. With irregular tape patches the average angular coverage in cuts at 1 mm intervals from 45 to 95 mm above the base rose from 28% to 95%. The silhouette test alone flagged no views of the taped mug. The slice check found a gap at 78.2 mm. Two views supported retrying. In an offline experiment that withheld 24° sectors of intact wall on that same mesh, interpolated radii had median absolute deviation 0.30 mm, 95th percentile 1.47 mm and worst case 4.21 mm relative to the withheld mesh. This is a reconstruction check against scanned geometry, not a physical accuracy claim. Simulator replay verified the texture suggestion, warning and intact export. Live camera handoff, texture sensitivity and recovery need a physical scan.

#### Designing around scans

The shared MCP tool `profile_object` returns outside spans at several sections and an annotated view. Any agent can ask for an illustrated span via `ask_measurement.section`. The desktop and iOS cards display the same caliper marks. Older clients can still use the written instructions. The agent chooses the relevant contacts, reads confirmed dimensions with `measured()` and declares the insertion axis and operating spaces on `show_with`. The engine checks straight travel on a sampled grid, seated interference and the named spaces on rebuild. A placed scan can reserve finger or plug space with `.access_box()` in the original scan axes. The build and `read_findings` prompt the agent when access is missing, even after a successful insertion check. The workbench shows which checks ran and can draft a request to check access. A scan can still omit features. A clean result only covers the geometry supplied.

Scripted MCP replays used saved can, mug and label maker scans, the earlier label maker alignment and the supplied measurements. All three designs passed their modeled checks. The mug rest assumes the body fits within the rim projection. The simulated handle and control clearances still need physical testing. Verified the question in the desktop app and an iOS simulator fixture. Installed development build 16 on the test phone. Paired phone delivery of diagrams still needs a trial.

Development build 17 passed the one-tap start and angle guidance check on a small remote. The desktop holder passed at a pocket depth of 50 mm. At 80 mm the remote still slid in, but the front lips blocked the space reserved for fingers over the buttons. Button positions came from the photos and still need physical confirmation.

In a local text-only MCP replay with the original can scan and no saved sizes, Qwen asked for the body diameter and displayed the marked section, but excluded the bottom rim even with a reminder. A drop-in holder needs the widest section that must pass through its opening. Do not count a body measurement alone as confirmation of that fit.

On a straight slide with one scan or a CAD reference in a scan project, the engine samples opposing walls and checks the maximum diameter or both transverse sizes of a recognized pocket. A source write requests missing sizes through the existing measurement cards. A guess keeps the warning. A measured size as large as the sampled opening fails the check. The design must read the measurement to clear the warning. Bind previously confirmed maxima with `show_with(..., spans=...)`. Open cradles and irregular contacts still need individual checks.

Verified on the development desktop with the original unmeasured can scan and a separate holder using only the body diameter. Entering the widest diameter automatically caught a 74.0 mm opening that would not clear 74.2 mm. The 74.8 mm revision passed. The remote used the previously submitted width and thickness without new questions or a geometry change. These are geometric checks. Neither trial establishes physical fit.

For an open holder with one seated scan and a straight insertion direction, a source write can request a measurement at the top of a curved lip or the middle of a pair of short side guides. The engine maps the mark back onto the stored scan and skips ambiguous supports and oblique placements. The check applies only to that section. Moving the support retires the old question. A slider preview never posts a new question in chat.

Replayed the original mug and label maker scans on the development desktop in empty projects, with measurements withheld. The illustrated cards marked the mug 18.4 mm above its base and the label maker 49.2 mm from the keyboard end. Raising the mug lip to 23 mm retired the first card. The label maker reading at 50 mm does not confirm the size at 49.2 mm. This verifies question placement, not physical fit.

The desktop now estimates side play along the supported axis for a recognized pair of short guides or an open cylindrical lip. It samples the seated scan against both inside faces. A difference of more than 2 mm between the scan section and a recorded diameter or width suppresses the suggested adjustment. Closed pockets report extra room at the opening separately. The existing phone measurement cards need no changes.

On the saved label maker, a pair of low guides left an estimated 6.09 mm of total side play even with the correct recorded width. The desktop request gave local Qwen the proposed guide dimensions through the shared fit check. It raised the guides to 23.9 mm in one edit, preserved the 83.84 mm opening and reduced estimated play to 1.20 mm. Straight insertion and the reserved control spaces passed. An unguided request took four edits and changed the opening. These are simulated checks along a single axis. The scan can miss features, and controls were represented by estimated spaces.

An unmeasured housing exposed a problem with measuring short guides from above. A side pin appeared in the silhouette despite clearing the guides. When this happens the engine can mark a section at guide height if both ends agree with the sampled contact surfaces. It skips the alternate view if another feature hides either contact. The desktop replay marked a width of 51.47 mm at 15 mm above the base. A deliberately narrow 50 mm opening failed the insertion check and retained the same measurement location. The measured width was 50 mm, so the scan was 1.47 mm high. A 52 mm opening cleared insertion and the reserved access areas. The desktop distinguishes the 2 mm beyond that measured width from the 0.54 mm of side play predicted by the seated scan. Physical fit remains untested.

The same housing measured 63 mm front to back at 6 mm above the base. The scan gave 62.54 mm there. Scaling to match the 50 mm width would have reduced the depth estimate to 60.75 mm. The holder instead sizes the guides and end stops independently. When one central stop faces two separated tabs between short guides, both tab contacts must agree with the marked section before the engine requests the depth. On replay, the raw scan cleared a deliberately short 62.95 mm opening and the recorded depth blocked it. The 64.2 mm opening passed the simulated checks.

A battery tray printed on its end exposed ambiguous directions on the two maximum-size cards. The desktop and phone now use the same shaded view of the scan on both cards, with caliper marks and an arrow along the requested span. The illustration uses the extrema of the portion that enters the holder, including the cut at the opening. The short and long sides still use separate measurement keys in print coordinates. A CAD proxy or an unrelated wall cleat has no registered scan for these marks.

The battery replay also exposed an early submission when two automatic questions named the part and two agent questions had no part name. A standalone part now saves each answer immediately and waits for the last card in its conversation before sending the answers and requesting a rebuild. Separate chats within a project still finish independently. The four-card replay queued one rebuild after the last answer. A scan remains a rigid reference. The build explains how to adjust the holder when an agent tries to resize the scan.

#### Physical benchmark before claiming an improvement

Compare the previous single lap with adaptive visual guidance on the same LiDAR phone in the same light. Repeat each three times on a matte rectangular case, a cylinder and an object with a recess. Measure the real spans, diameter and recess with calipers. Keep one span for calibration and exclude it from scoring. Compare the remaining measurements in mm before and after correction. Record median and worst absolute error, missing features, time and failed scans.

### Phase 9: Pictures from other apps
**Status:** Built
**Verified:** The share extension, yes, in a simulator paired with a debug desktop bundle: a picture shared from Photos opened nurb on the library with the picture in the new part's message, with nurb in the background, closed, and open on a part. Sent with words, it reached the agent as one picture with the message. Visual Intelligence, partly: on an iPhone 18 Pro with iOS 27.2.1, a paired development build appears among Visual Intelligence's results. The simulator has no Visual Intelligence framework.

#### Evidence
- `nurb` appears in the share sheet for one to three images. The extension writes them to the app group's `Inbox` and opens `nurb://photos`; the app takes them when it becomes active or opens that link.
- `InboxTests`: pictures come back in the order they were shared, ten or more in one share included, and only once. 41 iOS tests pass.
- A Release build for a device has `Share.appex` embedded with `NurbAppGroup` set, and its App Intents metadata lists `PictureSearch` (the image query), `PictureForPart`, `OpenPictureForPart` and `PictureSearchInApp` on the `visualIntelligence.semanticContentSearch` schema.
- `ios/bin/e2e` stops at "the 3MF did not reach the phone" on this branch and on `origin/main` alike: the tap on "Share the 3MF file" does not land in the iOS 27.2 simulator. Every check before it passes.

#### Decisions
- Nothing is sent from the share sheet. The pictures go to the library's composer and the person says what they want there, because a picture alone is not a request and the extension would need its own copy of the connection to send.
- A share extension cannot open its app through any API meant for it, so it asks the `UIApplication` in its responder chain. If that ever stops working, the extension says to open nurb, and the pictures wait in the inbox until it is.
- Visual Intelligence gets one result for any picture, "Make a part for this", with the picture as its thumbnail, and only on a phone paired with a computer. Matching the picture against the library's parts is left until it is shown to work on real photos.
- The picture Visual Intelligence hands over stays in the app's caches until the next one; only the most recent is kept.
- Pictures shared before pairing wait in the inbox and land after pairing.

#### Not checked
- Visual Intelligence on a device beyond nurb showing up: the thumbnail, the tap into the composer, and "More results".
- Sharing on a real phone. A development build for a phone has no app group, so the first check is the TestFlight build, before App Review.
- Whether App Review accepts one result for every picture, against Apple's advice to return nothing when nothing matches.
- The first archive registers the extension's App ID and the app group under the team, through `-allowProvisioningUpdates`.

## Left for the App Store
- Nurb 1.18.0 for the Mac, the first release with Settings, Phones. App Review needs it, so it comes before the submission.
- The TestFlight build is with Apple's beta review, for the public link of the group "Beta".
- App Store Connect is filled in: privacy answers, price, countries, age rating and the review contact. Submitting is one button.
- The app goes live by itself when Apple approves it, so the pull request for the site, the README and the changelog has to be ready before that.

## Session log

### 2026-12-03, Phase 6
- Built in one run. An audit of everything that leaves a person's devices, made for the privacy page, found two places where the Mac app said less than it did. One adversarial review found four problems, all fixed. The worst were a missing privacy link in the app and a message to Sentry with crash reports turned off.

### 2026-12-03, Phase 5
- Built in one run. One adversarial review found eight problems, all fixed. The worst was an alert lost with a relay connection that had died. Trying it with real agents found two more: Codex's parts were announced as a reply, and the offer of an alert hid behind a keyboard that came back.

### 2026-12-03, Phase 4
- Built in one run. One adversarial review found nine problems and eight are fixed; the ninth is under Not checked. The worst was that `1 1/4"` typed with the switch on mm was saved as 1.25 mm, as measured.

### 2026-12-03, Phase 3
- Built in one run on one branch. One adversarial review found ten problems. Nine are fixed, and the tenth is under Not checked. The worst was that a phone's message left behind by a stopped turn ran ahead of the next message anyone sent.

### 2026-12-02, Phase 2
- Built in one run. One adversarial review found ten bugs and a second read found two more, all fixed. The worst was that removing the last phone while offline never reached the relay.

### 2026-12-02
- Research and plan written. Settled: chat only, stay running when paired, number cards, one PR per phase.

## Lessons learned
- Example parts' GLBs are 8 to 297 KB.
- A cold serve takes well over 15 s to publish `serve.json`; wait for the file.
- The encrypted relay and the native GLB view both ran as throwaway prototypes before the plan was written.
- Stub agents for the real app are run with HOME=<scratch> with `.local/bin/claude` and `.grok/bin/grok`, `NURB_DESKTOP_DATA`, `NURB_TEST_HOOK_PORT`. Move them into `desktop/tests/` when `ios/bin/e2e` needs them.
- A phone's live view must not wait on the project read: the store lock is held for a whole build.
- workerd refuses to start a Worker whose entry exports anything but handlers and classes. The tests and a dry-run deploy both pass anyway, so boot it with `wrangler dev` too.
- Running the relay's own `wrangler` for `pages dev` picks up `relay/wrangler.jsonc`, because the Pages shim lives in `relay/node_modules`. Use another copy for the site.
- Scenery in a GLB has no normals: `trimesh.util.concatenate` drops them.
- In accessibility tools a screen under a cover is still there, so a script has to wait for the cover to go, not for what is behind it to show.
- `UIPasteboard.general.string` stops on a system prompt and can come back empty. `PasteButton` does neither.
- `xcrun devicectl device orientation set --device <udid> landscapeRight` turns a simulator.
- Simulator screenshots show the computer's own name, so they stay out of the repository.
- `grep -q` at the end of a pipe hangs up early. Under `pipefail` a long accessibility tree then reads as "not found".
- `axe tap` can do nothing on a busy Mac. `--tap-style physical` holds the touch long enough.
- The agent's sandbox lets it write almost nowhere, so a stand-in writes its log in the folder it was started in.
- To show the simulator's keyboard with a hardware one attached: `defaults write com.apple.keyboard.preferences AutomaticMinimizationEnabled -bool NO` inside it.
- `ios/bin/e2e --things` is shaky on a busy Mac. In four runs on 2026-12-30 everything up to the library passed each time, and none got to the end. The question about messages took 34 seconds once, and it isn't known why. A tap on the way back from a thing's messages did nothing once, and once `axe` found two elements called `BackButton` there and tapped neither. What comes after that step (changed words, taken off without a connection) didn't run that day. iOS asks for permission only once per simulator, even when the app was removed in between.
- Piping `ios/bin/e2e --pair` into `tail` never ends, because what it leaves running holds the pipe. Send its output to a file.
- A keyboard that is already up keeps its kind when `keyboardType` changes. `reloadInputViews` sent to the first responder changes it.
- Three letters turn up by luck in megabytes of ciphertext. Look for something longer when checking that nothing can be read.
- A menu bar item may only be removed on the main thread. From another one the app dies with a trap.
- One signature has to do for every alert: Apple answers `TooManyProviderTokenUpdates` when new ones come quickly.
- Simulators on Apple silicon get real push tokens, given the `aps-environment` entitlement, and Apple's sandbox delivers to them.
- The async versions of the notification delegate's methods finish off the main thread, and UIKit ends the app for it.
- Apple lets a push key be limited to one app only when it is for sandbox or production, not both.
- Two exports of the same part are never the same bytes.
- A menu's rows in the simulator ignore `axe tap --tap-style physical`. The other kind works.
- A field that has the keyboard when a sheet comes up gets it back when the sheet goes, after whatever the sheet's button did.
- A stand-in agent that names the part it writes hides what Codex leaves out. Try both real ones.
- A stand-in that writes the same source twice makes no second build, and its alert is a reply.
- `ios/bin/e2e` keeps its library between runs. Delete `.context/e2e/data` after trying real agents in it.
- A release build keeps its key in the login keychain, so running one with a scratch `HOME` needs a keychain made there first. Without one macOS shows a dialog.
- The deployed site can carry what the repository does not: Cloudflare adds its visit counter to a page only for real browsers, so read it with a browser's user agent.
- `ViewThatFits` measures text on one line, so it stacks things that would have wrapped. Choose by type size instead.
- App Store Connect names every app's rounded icon `Placeholder.mill`. It is not a sign of a missing icon.
- The store's pictures come from a library made by a real agent. Delete `.context/e2e/data` only after taking them.
