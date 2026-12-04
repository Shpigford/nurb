# nurb iOS app: implementation plan

## Phase summary
1. **Turns that outlive the window (desktop).** Every chat turn runs in the Rust core. Queue and replies survive closing a tab, and every agent's chat is kept.
2. **Pair a phone and see your parts.** Relay, encrypted channel, desktop pairing, iPhone and iPad app with library and 3D part.
3. **Make a part from the phone.** Chat, photos, live progress, stop, unsent messages, AI consent, keep awake, stay running.
4. **Number cards.** The agent asks for a size and you answer on a card, phone or desktop.
5. **Ready alerts and the handoff.** Push, open in the slicer on the computer, share, point at a spot.
6. **Ship it.** Demo, site, privacy, App Store setup, release script, pairing on in release builds.
7. **Measure with the camera.** On a LiDAR iPhone, a number card can be answered from one photo: tap both ends, get millimetres.

Every phase is one PR to main.

## Prerequisites
Phases 1 to 4 need no Apple account: simulator and local relay only. Phase 5 needs an APNs key and App ID. Phase 6 needs the App Store Connect record. All three exist (`app.nurb.ios`). Deploying the relay to `relay.nurb.app` is the maintainer's call.

---

## Phase 1: Turns that outlive the window

### Objective
One runner per project in `desktop/src-tauri/src/turns.rs` owns a turn from send to finish. The chat column becomes a client.

### Rationale
A phone cannot join a turn that lives in a React component. It also fixes real desktop problems: a queue lost with its tab, Codex replies missing after an agent switch, and a usage limit firing every queued message.

### Tasks
- [x] Serve: `POST /api/projects/{id}/messages` takes a client `id` (repeat returns the stored row) and `agent`, and `_message` returns `agent`
- [x] Rust: replace `Channel<ChatEvent>` in `acp.rs`, `claude.rs`, `events.rs` with an event sink; split `start_chat` and `send_prompt` into plain functions; outcome is `Completed | Stopped | Failed(trouble)`
- [x] Rust: ACP prose gathered into blocks and stored for every agent; replay suppressed for stored sessions; old ACP chats imported once
- [x] Rust: `turns.rs` with send, queue, unqueue, stop, retry, answer, fresh, watch, list; the runner keeps invariants 1-11 from `reports/turn-runner.md`
- [x] Rust: the runner, not the column, ends sessions (fresh, agent switch, delete, idle, exit)
- [x] Fix: usage limit pauses the queue; session map removal compares identity; failed pipe write clears the turn
- [x] React: `Chat.tsx` subscribes and sends; delete its session, queue and transcript ownership; `App.tsx` busy state from the runner
- [x] Rust tests with a fake agent and a fake serve for the invariants

### Success criteria
- A turn started in a project finishes and its reply is stored after that project's tab is closed mid-turn.
- A message queued during a turn is sent after its project's tab is closed.
- Reopening a project mid-turn shows the running turn, including text streamed while it was closed.
- A usage-limit failure leaves queued messages unsent and visible.
- Stopping a turn returns queued messages to the composer in order and starts none of them.
- A Codex (ACP) reply is a row in `messages`, and is still shown after switching to another agent.
- An ACP chat from before this change appears exactly once after two app launches.
- Sending the same message id twice stores one row.
- A signed-out agent stores no user row and creates no draft part.
- `cargo test`, `npm run typecheck` and `npm test` in `desktop/`, and the engine suite pass.

### Files likely affected
`desktop/src-tauri/src/{turns,acp,claude,sessions,prefs,lib,naming}.rs`, `desktop/src-tauri/src/acp/{events,mcp}.rs`, `desktop/src/{Chat,App}.tsx`, `desktop/src/{chatItems,chatColumns,chatDraft}.ts`, `engine/src/nurb/serve.py`, `packages/workbench/src/api.ts`, tests.

---

## Phase 2: Pair a phone and see your parts

### Objective
Scan a code in the desktop app and browse your real library on iPhone or iPad, with parts you can turn around.

### Rationale
Proves the whole chain (relay, encryption, protocol, native 3D) with a useful read-only result before anything can write.

### Tasks
- [x] `.gitignore` for signing files, keys and `.dev.vars` first
- [x] `relay/`: Worker, `Room` object, caps, kill switch, `PROTOCOL.md`, tests, `relay.yml`
- [x] Desktop: `phone/` module with relay client, Noise, operation allowlist (`pair`, `hello`, `library.list`, `part.get`, `blob.get`, `unpair`), keys in the Keychain, install one rustls provider, relay URL override
- [x] Desktop UI through `/design`: Settings, Phones (code, connected phones, remove), hidden in release builds
- [x] `ios/`: project, config files, theme from `tokens.css`, CryptoKit Noise against published vectors, protocol client, cache
- [x] iOS UI through `/design`: welcome, scan and typed-code fallback, library, part view, can't-reach state; iPad layout
- [x] RealityKit part view with edges, colors, orbit; golden GLB shared with an engine test
- [x] `site/`: static `/pair` page and app-association file
- [x] `ios/bin/e2e` against a local relay and debug bundle; `ios.yml`

### Success criteria
- Scanning or entering a code pairs a simulator with a debug bundle through a local relay.
- A second use of the same code is refused.
- A code older than five minutes is refused.
- The library on the phone matches `GET /api/parts` for the same home.
- A part rebuilt on the computer changes on the phone without a manual refresh.
- Removing a phone on the computer disconnects it, and it cannot reconnect.
- The bytes the relay forwards contain neither a part name nor a GLB header.
- A replayed or altered frame closes the connection.
- With the relay stopped, the phone still shows its saved library and says the computer can't be reached.
- The Swift Noise code passes the published vectors.
- A release build shows no pairing UI.
- A clean clone builds for the simulator with no signing team.
- iPhone and iPad screenshots match the Paper mockups.

### Files likely affected
`relay/**`, `ios/**`, `desktop/src-tauri/src/phone/**`, `desktop/src-tauri/Cargo.toml`, `desktop/src/Settings.tsx`, `site/`, `.github/workflows/`, `.gitignore`, `CLAUDE.md`, `CONTRIBUTING.md`.

---

## Phase 3: Make a part from the phone

### Objective
Describe or photograph something on the phone and get a built part, with the computer doing the work.

### Tasks
- [x] The default agent known to Rust, so a phone's first message has one without the window
- [x] Operations: `chat.open`, `chat.send`, `chat.stop`, `chat.answer`, `photo.begin`, `photo.put`, resume after a lost connection (opening a conversation again gives all of it, so there is no event journal)
- [x] iOS UI through `/design`: composer on the library, camera with up to three photos, part above and docked conversation with three resting positions, wait steps, plan card, trouble states
- [x] Unsent messages held visibly on the phone, editable and deletable
- [x] AI consent naming the provider, before the first send and when the provider changes
- [x] Desktop: keep awake during turns; closing the window hides it when a phone is paired, with a menu bar item and Quit
- [x] iPad: conversation left, part right; narrow window uses the iPhone layout

### Success criteria
- A text message from the phone creates a part that appears in the desktop library.
- A photo sent from the phone reaches the agent and shows in the desktop transcript.
- A turn started on the phone streams in the desktop chat, and the reverse.
- Killing the phone app mid-turn does not stop the turn, and reopening shows its current state.
- A message sent twice by a retry starts one turn.
- A message written while the computer is unreachable is sent once, after it returns.
- Stop on the phone stops the agent on the computer.
- With the desktop window closed and a phone paired, a phone message still builds a part.
- With no phone paired, closing the window quits the app.
- A sleep assertion exists during a turn and not after.
- Nothing is sent to an agent before consent.
- iPhone and iPad screenshots match the Paper mockups.

---

## Phase 4: Number cards

### Tasks
- [x] Engine: `ask_measurement` tool (name, what to measure, why, unit, default guess), stored as a message, answered through a route that records the measurement with how it was measured; doctrine teaches when to use it
- [x] Card on desktop and phone through `/design`: keypad, mm/in, Use this size, I don't know (recorded as a guess), Send a photo instead
- [x] Answering continues the conversation; the first answer from either device wins

### Success criteria
- An agent calling the tool puts a card on both devices.
- Answering on one device closes the card on the other.
- An answer in inches is stored in millimeters.
- "I don't know" records a guess, and the engine reports it as unmeasured.
- The agent receives the answer and continues without another message.

---

## Phase 5: Ready alerts and the handoff

### Tasks
- [x] Prove a deployed Worker reaches Apple first; if it fails, fall back before building the rest
- [x] Relay `Push` object; generic text only; tokens kept on the computer
- [x] Permission asked from the first wait card, never at launch; tapping opens the part
- [x] Open in the slicer on the computer; copy link; share 3MF
- [x] Point at a spot (touch and hold, and a visible button) into the composer

### Success criteria
- A finished turn sends one push when the phone is in the background.
- No push is sent while the phone is showing that part.
- The push payload has no part name or chat text.
- Tapping the alert opens the right part.
- "Open in slicer" opens the part's current build in the slicer on the computer.
- The shared 3MF has the same shape as the desktop's export. (It said byte-identical, and no two exports are: each writes new random ids and its own order.)
- A spot picked on the phone resolves to the same place the desktop would name.

---

## Phase 6: Ship it

### Tasks
- [x] Demo with bundled parts and one recorded conversation; never fakes replies
- [x] Privacy policy, product page, README and changelog; privacy manifest (the README and changelog wait for the App Store, by decision)
- [x] Contributor grant in `CONTRIBUTING.md` (the maintainer approves the wording)
- [x] `ios/bin/testflight`, `/release-ios` skill, store listing and screenshots
- [x] Pairing on in release builds, after TestFlight works

### Success criteria
- The app opens, demos and explains itself with no computer.
- A TestFlight build pairs with a release desktop build through `relay.nurb.app`.
- The privacy policy matches what the relay stores and logs.
- An iOS release leaves `/releases/latest/download/nurb.dmg` working.

---

## Phase 7: Measure with the camera

### Objective
On a LiDAR iPhone, a number card can be answered from one photo. The person looks straight down at the thing, taps both ends, and the photo's depth turns that into millimetres. The agent is told the size came from the camera and is good to about 2 mm.

### Rationale
A full 3D scan takes a walk around the object and a flip, which is more work than photos. Sending depth photos to the agent was tested and rejected: a photo is accurate only when taken square-on, and an agent cannot pick exact points in a picture. The person can, and the number card is already where a size is asked for.

### Tasks
- [x] Accuracy test on an iPhone 18 Pro with calipers (below)
- [x] `MeasureScreen`: the LiDAR photo, pinch to zoom, both ends, and a warning when an end is at another distance
- [x] "Measure with the camera" on the card on LiDAR phones, and "From the camera, ±2 mm" once used
- [x] Engine: `how = camera`, kept provisional, said to the agent with its error

### Success criteria
- Square-on readings within about 2 mm of calipers. Measured: 7 readings, the 4 square-on ones within 1.5 mm (box 168.3 to 167.2, box 87.9 to 86.6, tube 52.0 to 51.2, USB stick 39.9 to 38.4). The 3 at an angle or standing were 5 to 15% off, and each had an end more than 14% from the middle's depth, which is what the warning checks (at 8%).
- A phone without LiDAR shows the card exactly as before.
- The agent gets the size with where it came from.
