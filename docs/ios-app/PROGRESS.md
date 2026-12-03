# nurb iOS app: progress

## Status: Phase 2 done, Phase 3 next

Resume with `/build phase N ios-app`.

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
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

### Phase 4: Number cards
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

### Phase 5: Ready alerts and the handoff
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

### Phase 6: Ship it
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

## Raise again when every phase is done
- Apple App ID (`dev.nurb.ios`, Push enabled) and an APNs key. Needed by Phase 5; raise it again in the final report, with the rest of the App Store setup.

## Session log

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
