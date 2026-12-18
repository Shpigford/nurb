# Better prints progress

## Status: Phases 1 through 4, 6 through 17 and 20 verified, Phases 5 and 18 awaiting physical trials, Phase 23 parked on its branch, Phase 24 on hold

## Quick reference

- [Research and decisions](RESEARCH.md)
- [Implementation, prerequisites and release checks](IMPLEMENTATION.md)
- Phase 5 needs blinded repeat prints to evaluate the learned clearances.
- **Verified: Yes** means every listed success criterion passed independent verification. Open [pre-release checks](#pre-release-checklist) block release only. Reopen a phase if a check disproves a success criterion.
- As each task lands, tick the corresponding plan checkbox and record the evidence below. Include command output, platform, adverse case, design references and screenshots where applicable. Keep the top status current.

## Pre-release checklist

Before shipping each phase, complete its [delivery route](IMPLEMENTATION.md#delivery-routes) and record results per platform under that phase. Add outstanding checks here as later phases land.

- [x] Phase 1 (Turn). Mirrored clips passed on Windows, Linux, a remote computer, iPhone, iPad and Android. Browser and MCP agreed on the opening in every case.
- [x] Phase 2 (Part). Windows, Linux, the remote workbench, paired Android and MCP reported the same 2 mm miss.
- [ ] Phases 1 and 3. Repeat with each installed adapter and a supported image model. Verify model identity, restricted access and the unsupported-model path, including Cursor and custom endpoints.
- [ ] Phase 3 (Turn). Repeat the omitted-slot check from Linux, Windows, a remote desktop and paired iPhone, iPad and Android. Compare the stored reply and build evidence with the host and MCP. Check older engines without review keys.
- [x] Phase 4 (Part). Windows, Linux, the remote workbench and all three paired mobile clients reproduced the coupled failure. See Phase 4 for the keyboard and older-engine fixes.
- [ ] Phase 5 (Part). Run the replay through the native desktop on each OS, remote computer, paired iPhone, iPad and Android. Check older engine and client combinations, keyboard, VoiceOver, TalkBack, both themes and narrow layouts. Paired chat uses the host agent and existing measurement tools. There is no new phone operation.
- [ ] Phase 6 (Turn). Exercise supported image models on each adapter, desktop OS, remote computer and paired phone or tablet. Repeat with an older engine, native accessibility tools and both themes. Paired images use the same host runner. Mobile has no new PDF picker or phone operation. Check packaging of PDFium on each OS.
- [x] Paired paths. All seven Android connected smoke tests passed on Android 15. The iPhone 17 simulator completed the end-to-end script with a workspace-specific name and ports and a longer simulated build. The original 10-second stub missed the alert prompt. At 42 seconds the prompt, delivery, offline queue, restart, reconnect and removal checks passed. Local relay and push stand-in only. No installed slicer or optional code expiry test.
- [x] Accessibility checks for Phases 1, 2 and 4. Tested keyboard-only web use, light and dark themes, reduced motion, iPad split view and keyboard, iPhone VoiceOver, Android touch and TalkBack. Verified screen reader focus and accessible text visually. Did not assess speech audio.
- [ ] Physical iPad pointer. The Phase 7 simulator passed native hover and click through XCUITest. The physical iPad was unavailable to devicectl. Confirm on hardware with a mouse or trackpad before release.
- [x] Older peers for Phases 1, 2 and 4. The current workbench blocks default and variant saves until the host supports checked saves. The current engine also checks requests from the v1.38.3 workbench.
- [ ] Phase 3 accessibility. Check iPad split view, keyboard and pointer, iOS VoiceOver, Android touch and TalkBack, keyboard-only web use, reduced motion and both themes.
- [x] Phase 7 (Part). Windows, Linux, Linux paired to macOS, iPhone, iPad and Android retained the label after the same 26 mm move. Checked both directions against the previous workbench and engine. See Phase 7 for accessibility coverage and limitations.
- [ ] Phase 8 (Part). Repeat the resize and refusal in native desktop builds on each OS, remote computer and paired mobile clients. Check live agent interpretation, older peers, themes and accessibility before release.
- [ ] Phase 9 (Part). Before release, repeat the plate on Windows, Linux, a paired computer and the existing iPhone, iPad and Android chat route. Compare old peers, native accessibility and tablet input. The phone clients have no local parameters panel. Paired chat can use the same host build evidence.
- [ ] Phase 10 (Part). Before release, repeat the bore comparison on Windows, Linux and the remote workbench. Verify paired chat on iPhone, iPad and Android, older peers, accessibility, alternate theme and reduced motion.
- [ ] Phase 11 (Part). Repeat the comparison on Windows, Linux, remote desktop and through paired chat on iPhone, iPad and Android. Check older peers, screen readers and tablet input before release.
- [ ] Phase 12 (Part). Repeat the STEP hole edit in native desktop chat on each OS, remote desktop, iPhone, iPad and Android. Check older engines, provider tool discovery, keyboard and accessibility with the existing controls.
- [ ] Phase 13 (Part). Exercise actual captures, native desktop adapters on all three systems, remote desktop and paired mobile chat. Check older peers, pointer and keyboard, accessibility and both themes. Validate scan thresholds against real objects before making any accuracy claim.
- [ ] Phase 14 (Part). Repeat the gesture on Windows, Linux and a remote desktop. Verify the findings through paired iPhone, iPad and Android chat, older peers, keyboard and pointer, native accessibility and both themes.
- [ ] Phase 15 (Turn). Repeat no drilling in native desktop chat on each OS, with chat closed mid-turn, on remote desktop and paired iPhone, iPad and Android. Compare the persisted answer and build evidence in the workbench and MCP. Check live agent adapters, older peers, installed slicers and the platform accessibility checklist.
- [ ] Phase 16 (Part). Repeat Notch on Windows, Linux, a remote computer and paired iPhone, iPad and Android. Check agent confirmation, older peers, light mode, accessibility, tablet input and reconnect.
- [ ] Phase 17 (Part). Repeat with physical prints and scans, native desktop on each OS, remote desktop, paired iPhone, iPad and Android chat. Check older hosts, screen readers, tablet input, light theme and reduced motion. Phase 5 physical validation is still open.
- [ ] Phase 18 (Part). After physical validation, repeat approved cases on the desktop OS matrix, browser, remote computer and paired iPhone, iPad and Android. Check mixed versions, assistive technology, both themes, tablet controls and reconnect.
- [ ] Phase 20 (Publish). Before release, exercise native desktop owners on macOS, Windows and Linux, remote computer, paired iPhone, iPad and Android, actual mobile browsers, old peers, accessibility and both themes. Review hardware isolation, native image provenance, cost, abuse controls, rights and retention before using any customer content.
- [ ] Phase 23 (Invite). Before release, repeat an invitation with macOS, Windows and Linux as the owner's computer. Join, point, leave and end from a desktop browser, a real iPhone, iPad and Android phone with touch. Test an owner who works through a remote computer, four guests on a narrow window, and quitting the app with guests present. Deploy the relay before the site, then test against nurb.app.

## Phase progress

### Phase 1: Read the reference before modeling
**Status:** Completed

Merged into main in #744.

**Verified:** Yes

#### Tasks completed
- Added a separate photo read using the active chat model before the main prompt. The runner acknowledges a new design first. If the adapter cannot confirm the model or restrict access, the original request still reaches the main session. Disable the pass with `NURB_DISABLE_REFERENCE_READ=1`.
- Kept observation metadata on the user message. Desktop and served photo descriptions use the original direction. MCP separates subsequent user corrections from the reading.
- Capped Nurb helper dispatches per accepted message. Sign-in reuses the prior result. A partial hardware import says so and all attachments continue to the main prompt.

#### Evidence
- Baseline before implementation. A text spacer, width change and export require zero extra decisions or permanent controls. Reject any increase. Existing photo turns check inventory only. Compare two synthetic mirrored images against the same deterministic builder without the reading. Require both first solids to open on the photographed side, zero invented dimensions and zero cross-turn leaks. No population accuracy claim.
- Follow-up with the synthetic pair on Windows 11, Ubuntu, Linux paired to macOS, iPhone 17 and iPad Pro 11-inch simulators and the Android 15 emulator. Used the desktop runner with a deterministic image reader and modeling stand-in. Selected photos in the mobile clients. For each of the 12 revision-one builds, the browser image description and MCP photo reading matched the opening checked by rebuilding the saved source and testing points on both sides. No live provider calls.
- The runner tests started at 50 passing on macOS. The final `cargo test --locked --lib turns::` run passed 60. Closing the chat during the read preserved the acknowledgment and the main prompt. Stopping canceled the reader before a second part using the same agent could receive anything. The fake counts both naming and scans, and a text rename counted zero. Five photos, malformed output, a simulated review and sign-in replay counted two. The inventory note identified the incomplete import.
- `uv run pytest -q tests/test_photos.py tests/test_serve.py -k photo` passed 8. An answer containing "left, 12 mm" was discarded. The API refused extra fields, invalid indexes, non-photo targets and cross-project writes. MCP showed no measurements. A correction survived a STEP and PDF attachment, a rename and a restart. A replacement image with the same name cleared the earlier reading. The previous engine returned 404 for the optional route and accepted the subsequent build.
- `cargo test --locked --lib blinded_mirrored_clips -- --ignored --nocapture` with NURB_TEST_PYTHON set to the engine interpreter. Four first builds in 5.07 s on the initial macOS run. Synthetic pair with randomized file names, deterministic pixel reader and builder, real OCCT solids. The ordinary path missed the left opening, scoring 1/2. The assisted path scored 2/2. Zero paid model calls. The ordinary run used the Codex branch of the fake runner, the assisted run the Claude branch. This tests the transfer of evidence, not model accuracy.
- Native library suites passed on Linux (276 passed, 3 ignored) and Windows (240 passed, 4 ignored). The separate mirrored test passed on macOS, Linux and Windows with opening directions right/right/right/left in baseline/assisted order per image. The macOS debug build passed. Focused macOS ACP, custom model and hardware suites passed 40, 7 and 2 tests respectively.
- On macOS a stand-in reader slept for 75 seconds. The desktop killed it at the 30-second deadline and passed the original image without a reading to the main session. Stopping another such turn killed its reader immediately. The stopped transcript contained the request and acknowledgment only.
- Tested model switching in the macOS app with a local fake OpenCode adapter advertising two providers. The adapter started on the first. The picker selected the second, then the runner refused a switch during the photo turn. Both the inventory helper and main prompt received one photo on the second provider. The queued, active and sign-in replay cases also passed in the runner.
- macOS debug desktop with a local stand-in for Claude. Sent both images through the real runner and built through MCP. Repeated from a second desktop instance paired over a local relay. Host HTTP, host MCP and paired MCP agreed on both readings and empty measurements. The rebuilt 1,000 mm³ solids had opposite openings. A spacer exported as watertight 20 × 10 × 3 and 25 × 10 × 3 mm STL files with no new controls.
- Desktop and workbench type checks passed, with 102 desktop and 205 workbench tests passing. The shared UI suite passed 366 tests and a new focused description test passed separately. The desktop and served transcript use the existing photo title and alternative text. Copy only, so no Paper artboard. Rendered in agent-browser at [1440 × 900](screenshots/phase-1-left.png) and [1100 × 760](screenshots/phase-1-right.png). The native debug hook confirmed the title and chat copy. Native window capture failed.
- `cargo test --locked --lib phone::host` passed 32 on macOS. The encrypted phone upload reached the selected agent with its bytes intact. The reading carried the original message ID and SHA-256. Android unit tests and debug build passed. The iOS simulator app built.
- `uv run pytest -n6 -q` reported 2,212 passed, 7 skipped and 4 failures in slicing and export. All four also failed on the untouched base in a scratch checkout. The Bambu slicer exited with -11 or left expected print settings missing.
- The final provider-switch recheck on macOS at `eb579352` passed. `cargo test --locked --lib turns::` passed 60 tests with the mirrored fixture excluded. The fake runner returned a photo sent during an OpenCode switch, blocked switches while queued, active or awaiting sign-in, replayed the original files and allowed switching after completion. Saved-provider and custom-model tests passed too. No live provider accuracy test.

#### Decisions made
- Use a fresh directory and the model from the running chat. Claude runs in safe mode with no tools, session persistence or custom settings. ACP readers open new sessions without Nurb tools, decline permission requests and reject results with tool activity. Require image support and the selected model. Use Codex read-only mode, Cursor ask mode, Antigravity sandbox and plan mode, OpenCode plan mode with all permissions denied for both OpenCode and custom models, and Grok launch flags for plan mode with no built-in tools, web search or memory. Never try a different provider. Count Nurb helper dispatches by process launch. Adapters can make internal requests, including retries and automatic titles.
- Keep a provider change and admission of an attachment mutually exclusive. Hold the guard through the live model update. A corrected key for the same custom provider, endpoint and model can resume a failed turn. An OpenCode inventory scan must confirm the active chat model before sending the photo.
- Use the original attachment digest and zero-based file index. Read one view per call for at most 30 seconds total. Store only image-relative direction or uncertainty. A later photo starts fresh. Explicit corrections such as “It opens to the right” take priority.
- Detect design requests from words in the message and attachment names. Bare photos and hardware requests retain the existing label import. Mixed messages share the two calls. This heuristic can miss ambiguous requests.

#### Blockers
- None for development. See the [pre-release checklist](#pre-release-checklist).

### Phase 2: Check the part against the request
**Status:** Completed

Merged into main in #747.

**Verified:** Yes

#### Tasks completed
- Typed predicates on pin and amend, stored run evidence, existing Checks and phone findings, notification readiness.

#### Evidence
- Baseline fixture, one bracket at 48 mm requested at 50 ± 0.1 mm. Print checks passed. Observed a 2 mm miss in the served workbench and MCP. See [Checks](screenshots/phase-2-miss.png). No population or physical fit claim.
- Windows 11 and Ubuntu debug apps, a Linux workbench paired to macOS and the Android 15 emulator all showed 48 mm against 50 ± 0.1 mm, off by 2 mm. MCP returned actual 48, difference 2 and a failed requirement on all three hosts. Android used a scratch build with the relay URL and cleartext setting changed for local testing. The connected smoke tests ran against the unchanged client.
- Focused spec, build and mesh runs on macOS, Linux and Windows passed 72 tests each. Desktop typecheck and 102 tests passed. Rust passed 264 with 2 ignored. Android unit tests, lint and debug build passed.
- Independent failed rebuild verification passed across eight failure modes, including stale geometry, bad slider values and a simulated worker crash.
- Independent checks passed for all four criteria. A write returned print success and a 2 mm request miss. At 49.9 and 50.1 mm the requirement passed, at 49.899 and 50.101 it failed. A target amendment cleared the result immediately, including during a running build. Four plain text checks remained unevaluated even when their text looked executable.
- Observed the same mismatch on [macOS desktop](screenshots/phase-2-desktop.png), [paired iPhone](screenshots/phase-2-iphone.png) and [paired iPad](screenshots/phase-2-ipad.png). The [previous result](screenshots/phase-2-unchecked.png) was unchecked on iPhone until the desktop rebuilt. iOS passed 79 tests, relay passed 19.
- An interrupted engine run passed 1,575 tests before stopping after three installed-slicer failures. All three reproduced on clean HEAD. After isolation, plate, export, slicing and spec tests passed 140 with four live integrations and one platform test skipped. The remaining engine batch passed 549 with five skips and exposed a lost build deadline error. Removed the redundant run lookup and reran tool boundaries, tools and specs successfully (110 passed). The slicing and spec batch also passed on Linux (106 passed, one skipped) and Windows (103 passed, four skipped).
- The iOS end-to-end run passed pairing, library, rebuild and handoff. The stub now declares a measurable width for its ready case. Android discovery recovered after registering the existing JDK and the debug app opened the demo library on Android 15.

#### Decisions made
- Reuse existing Checks, phone finding rows and chat cards. No new layout, markup or interactions. Keep print success separate from request evidence. Released phones treat warnings as printable, so missed and unevaluated requests block readiness and get distinct messages.
- Amend a typed check by id or retire it with remove_criteria. Keep prose inert. Build evidence lives in local run stats, outside sync and public shares. Changing a shared module, project file, measurement or printer conservatively invalidates evidence even for parts that do not read that input.

#### Blockers
- None for development. See the [pre-release checklist](#pre-release-checklist).

### Phase 3: Review the result independently
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- The desktop holds the closing words after a single-part write, sends the original brief, observations, fresh views and measurements to a fresh reader on the active chat model, then includes any caveat in the same reply. The desktop runner also serves paired senders. The engine checks the answering agent on every request. An unavailable reader leaves the part alone and the reply says the check was incomplete.
- A write captured from a working folder can be reviewed when the engine returns the matching key. Leave corrections to the user in this case because an automatic edit would leave the working copy out of date.
- A confirmed overall size miss can consume the remaining slot. The engine checks a disposable build, then rechecks the exact write, approval, locks and inputs before rewriting one literal default and rebuilding. History can undo the change. Visual doubts never authorize an edit.

#### Evidence
- Baseline and threshold before editing. Blind the reviewer to build order and builder prose. Compare a solid plate missing a requested through slot with a correctly slotted plate. The ordinary print checks alone miss the omission. Require one detection, zero false alarms and zero unwanted edits. Separately require an explicit 50 mm width request to move a 48 mm body into tolerance, with no repair on a newer edit, a locked dimension or an exhausted budget. No new decisions or controls for an ordinary spacer.
- Live macOS run of `cargo test --locked --lib blinded_slot_reviews_on_photo_turns -- --ignored --nocapture` with the engine interpreter. Two shuffled OCCT builds, two real Claude photo reads and two real isolated reviews with a simulated builder and host. Both parts passed ordinary print checks. The reviewer identified the missing slot in the 6,000 mm³ plate and accepted the 5,232 mm³ control. One omission caught, zero false alarms, zero edits, two calls per message, 22.88 s total. No dollar cost measured or population claim.
- On macOS, sent a photo turn through the debug desktop, OpenCode 2.4.5 and a local scripted model endpoint. The photo read and review each sent one image to the selected server model with zero tools. The main session had 56 tools and wrote the plate through MCP. The native conversation showed OpenCode, the acknowledgment and a single closing reply with the missing-slot warning. The engine stored `opencode-v1` on the photo and reported `missing_slot` through HTTP and MCP. OpenCode also requested a text title for each session from the same endpoint. The two-dispatch limit does not cap provider billing.
- Live capability checks without prompts confirmed Codex switched from agent to read-only and Antigravity from default to plan while retaining the selected model. Grok accepted the restricted launch flags and advertised images. The runner tests cover all seven agent IDs using simulated replies. These checks do not measure model accuracy.
- The provider follow-up passed 284 Rust library tests with four opt-in checks ignored, then nine focused tests after expanding the adapter coverage. The simulated ACP peer checked all six ACP adapters and withheld images on unsupported image input, configured MCP servers, refused modes, model mismatch and model resets. Tool activity and truncated responses invalidated the result. The mirrored clip fixture passed separately. The focused engine run passed 16 tests.
- The opt-in slot benchmark now requires `NURB_BENCH_AGENT` and `NURB_BENCH_MODEL` alongside `NURB_TEST_PYTHON`. Repeated it through OpenCode with a local scripted endpoint using the supplied volumes to verify routing and both transcript outcomes. This run measured transport only.
- Independent verifiers confirmed all five criteria by running focused tests, checking the live provider log and inspecting the implementation. The fake runner recorded no repair request after one photo and review or two photo reads. Closing chat kept one outcome. Stopping a blocked read dropped it.
- Engine regression tests covered a measured 48 to 50 mm correction and rejection after a newer 62 mm edit, change of approval, spec, user, preview or invalid ticket. The served browser and MCP read_findings agreed on the warning and the corrected size in a scratch HTTP probe with scripted verdicts.
- On macOS, built and launched the debug bundle against a scratch library with a stand-in Claude CLI. Invoked turn_send through the debug hook and verified each outcome in the native chat, the [served plate conversation](screenshots/phase-3-slot.png), the [served width conversation](screenshots/phase-3-width.png) and read_findings. The tool results carried the engine’s actual review keys. The warning and the repair each shared the closing message with the builder’s words. The only unsuccessful browser request was the missing favicon. Exported watertight spacer STLs at 20 × 10 × 3 and 25 × 10 × 3 mm.
- The root check passed 367 UI, 205 workbench, 103 desktop and four staging tests. Rust passed 277 tests and exposed a STEP-only draft naming regression. Restored naming for non-photo attachments. Reran the turn tests with 63 passing, two ignored and four macOS dialog checks passing. After adding a stop-during-commit test, the final focused runner suite passed 64 tests with two opt-in tests ignored. Stopping the read leaves the idle agent alone. Stopping during a commit drains the accepted write and records its outcome. Ran the remaining engine stage separately with `uv run pytest -q -n 2 --dist loadfile`. 2,238 passed, 11 skipped, two Starlette deprecation warnings.

#### Decisions made
- No new controls, screens or interaction changes. Existing conversation copy only, so no design or Paper work. Disable the pass with NURB_DISABLE_REVIEW=1. Keep both slots available for reference photos or a text-only design review and repair. Drafts with non-photo attachments retain automatic naming.
- Limit automatic changes to an unambiguous request in millimeters for width, depth or height matching a failed user-requested measurement and an unlocked float default. Never accept source or dimensions from the reviewer. A supported correction uses a budget slot even though it needs no second model call.

#### Blockers
- None for development. See the [pre-release checklist](#pre-release-checklist).

### Phase 4: Try difficult sizes before the user does
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Added full-quality disposable builds through the approved engine, optional `run_build(trial_values=...)` for agents and paired chat, validation before Apply and named preset saves, and recovery text in the existing parameter status region. No new controls or steps on success.

#### Evidence
- Baseline before edits. Save as default writes before it builds. Compare a 20 mm spacer at two hole counts, first changing each control alone, then together. Require detection of the seeded coupled failure and a frozen solid count, no rejection of the two single changes, no new visible controls, no live writes from trials, and an independent check for an off-grid size. No claim about physical fit or unsampled intervals.
- Independent scratch probes passed. Width 18 and count 3 each passed alone. Together they failed with the seeded wall error. Requesting two solids from a one-box variant returned 1 versus 2 and refused both saves. Explicit cancellation and a concurrent revision returned 409 with the same visible run and GLB. After the precision fix the independent probe refused 21.37, 21.38001 and 21.391234567890123 before writing, then saved 21.38002 exactly.
- On macOS an authenticated MCP call checked 10 points in 0.32 s on the warm spacer fixture, with one expected failure, zero unexpected failures and no change to the run ID or chat count. Zero model calls. No printed samples.
- In agent-browser the [failed size](screenshots/phase-4-size.png) stayed editable, the existing live region suggested count 2 and the [corrected size](screenshots/phase-4-saved.png) saved as revision 2. The downloaded STL measured 18 × 10 × 4 mm and was watertight. The workbench passed 206 tests including the failed save and retry state. UI passed 367, desktop passed 103 plus four build tests, Rust passed 275 with three ignored.
- The macOS debug bundle reproduced the refusal and count suggestion through the actual slider and save controls. Correcting the count saved width 18 as revision 2. No desktop shell changes needed. Linux and Windows each passed 69 tests with `uv run --frozen pytest -q tests/test_trials.py tests/test_edit.py tests/test_variants.py tests/test_spec.py` in isolated engine copies. These were engine checks, with native UI checks tracked separately.
- Windows 11 and Ubuntu debug apps refused width 18 with count 3 and suggested count 2. Repeated over the local relay from the Linux desktop using the Mac engine. MCP on each host returned one failure in 10 and left the current run unchanged. A slider preview can still produce a failed run before a save is attempted.
- Sent a trial request from paired Android, iPhone and iPad chat over a local relay. A stand-in for Claude called the real MCP tool and formatted its output. Each client showed 10 trials, one failure at width 18 and count 3, the wall error and the suggestion to try count 2. iPhone VoiceOver and Android TalkBack focused the full reply. On iPad, typed the request using simulated hardware keys and checked that the reply remained readable beside Settings in split view.
- Keyboard-only Chromium with reduced motion, light and dark themes. Initially a refusal dropped focus and a fast retry left an old preview error on screen. After the fix, focus stayed on Try again and moved to the status after count 2 saved revision 2. The earlier error cleared. The macOS debug app also cleared it after rebuilding. In a short window the variant form scrolled its update message into view.
- Compatibility with v1.38.3. Android opened the spacer and exchanged a message with the older Linux host. iPhone opened the part and showed that conversation. On iPad, dismissed the software keyboard before pressing Connect with a typed code. The iPad showed the failed revision and the conversation. The old workbench on the new engine refused the invalid save at revision 1. Before the fix, the browser and paired macOS app on the older engine both saved the invalid combination as revision 2, which failed to build. Older MCP rejected the unknown `trial_values` argument. After the fix, the current browser refused both default and variant saves on a v1.38.3 engine and showed how to update. Revision 1 and the empty variant list were unchanged. Even valid saves require the updated host. The paired desktop was not retested against the old host after this change.
- Full macOS `npm run check` passed. Engine reported 2,228 passed, 11 skipped. After final review edits, reran the 69 focused engine tests on macOS, workbench typecheck with all 37 control tests, and desktop typecheck with all 103 tests. All passed. No installed slicer runs. After the keyboard and compatibility fixes, 26 engine, 46 UI, 43 workbench, 103 desktop and four desktop build tests passed on macOS.

#### Decisions made
- Try the exact point first, then up to two unlocked numeric controls with changed ones first, stepping counts by one and continuous dimensions by 10% with a 0.1 minimum. Check four corners and return to defaults. Use the shared worker and a 30-second budget. On ordinary successful saves only the selected point needs a preflight.
- A failed design can still keep named values for repair if its defaults also fail to build. This carries a warning. Never accept them as defaults. The size panel reuses its existing copy slot and retry button. Paired clients use existing chat. No phone operation or relay changes.

#### Blockers
- None for development. See the [pre-release checklist](#pre-release-checklist).

### Phase 5: Learn from fit tests
**Status:** Passive learning and provisional tuning implemented. Physical validation pending.

**Verified:** No

#### Tasks completed
- Recorded one local observation per confirmed download with revision, print setup and selected step. Explicit clearance family and print axis travel with the measurement in library sync. Older offers remain available for unclassified measurements and do not count toward the new rule.
- New provisional clearances can start at the learned value. The collapsed Measurements section in the workbench, the desktop project panel and MCP show the reason. Existing designs keep their values unless edited. Editing the number supersedes the suggestion. Changing setup restores the original provisional start. Private fit notes are stripped from shared parts and portable measurement files.
- Added an offline scorer. Direct user reports in a part chat count only for a current STL or 3MF at the saved values with one clearly identified provisional clearance. Skip questions, drafts, attachments, stale builds and ambiguous fits. A stepped test still needs an explicit step choice. No new prompts or requests for calibration.

#### Evidence
- Baseline before edits. An ordinary spacer, width edit and STL export require zero fit decisions. Preserve that count. Test a 0.2 mm snug X gap, a 0.3 mm selected step, a conflicting print, a nozzle swap and a separate caliper reading. The repository has no held-out repeat prints.
- Independent replays of real STL exports through the HTTP handler, including concurrent submissions, left one row per export. Independent setup probe measured a 10.2 mm solid, 10.3 mm after acceptance and 10.2 mm after the nozzle changed. The old offer returned 409. An explicit 0.2 mm caliper value had no offer, survived stale application and stayed unchanged on repeated reads.
- Scratch serve with Notch and a rod clip. Ran the desktop ProjectPanel in a browser harness at 960 × 720 against the live engine. [Offer](screenshots/phase-5-offer.png) and [accepted value](screenshots/phase-5-used.png). The PATCH returned 200, switching to a 0.6 mm nozzle restored the original 0.2 mm in the open row and the caliper reading stayed at 10 mm. Clean console and network on the final run. A separate keyboard edit to 0.25 mm persisted. Existing layout and actions, copy only, no Paper artboard. No native window verification.
- Spacer scratch build and export on macOS. Watertight 20 × 10 × 3 and 25 × 10 × 3 mm STL files. One cold build took 3.243 s and one warm edit took 0.014 s. No fit decision or extra agent call. No performance claim.
- macOS `npm run check` passed. UI 367, workbench 205, desktop 103 plus 4 build tests, Rust 275 with 3 ignored and engine 2,231 with 11 skipped. Final focused run passed 16 including sync, replay, per-part material, accepting a suggestion over MCP, editing the suggested number and choosing a different printed step. Seven focused engine tests passed on each of Linux and Windows in isolated copies before the final wording adjustment. The build skill's preferred Opus model was unavailable. Independent checks used fresh sessions with the available model.
- Passive follow-up. Replayed three separate ordinary parts with a tight report at 0.2 mm, a hand correction, a second STL and a successful report at 0.3 mm. The next build used 0.3 mm. A loose report stopped further adjustment. A [standalone rod clip](screenshots/phase-5-passive.png) showed its starting value in the existing workbench rail. Keyboard editing the gap to 0.25 mm rebuilt the clip from 15.3 to 15.25 mm wide, keeping the 10 mm rod intact. The desktop panel sent one request on a double-click. Browser checks used the live engine, dark workbench and light desktop panel harness. No native window or physical print.
- Workbench build and type checks passed, along with 11 focused workbench tests and 103 desktop tests. The final macOS engine selection passed 116 tests. Ten engine cases passed in isolated copies on each of Linux and Windows. The core guide measured 59,629 characters after trimming the fit guidance.
- Independent scorer check with synthetic inputs counted two baseline misses and one candidate miss, handled a tie and a regression, and rejected an empty holdout. This tests counting only. Zero physical trials.

#### Decisions made
- Product decision after the manual prototype. Apply only at creation, after at least three distinct downloads agree on printer, nozzle, material, family, print axis, starting clearance and successful value. A tight or loose result can rule a value out. It supplies no replacement. Reuse a correction after a new successful report for the same design and setup. Require strictly fewer misses on later blinded physical prints before claiming improvement.

#### Blockers
- Physical holdout pending. The original independent verification lacked physical evidence. Automatic starts are provisional and their effectiveness remains unverified.

#### Repeat print protocol
- Freeze a history of distinct exports from ordinary stepped tests before printing the evaluation set. Use the same printer, material, nozzle, fit family, direction and starting clearance. Print new coupons containing both starts and alternatives. Blind the step labels, test against the real object, then decode every step that fits. Include all misses. Never treat a favorite step as proof that every other step failed.
- Keep data outside Git. From `engine/` run `uv run python tests/evaluate_fits.py <private-file.json>`. Give the file two arrays, `history` and `holdout`. Every row needs a unique `export_id`, `printer`, `material`, `nozzle`, `family`, `axis` and numeric `start_mm`. Successful history adds `selected_mm`. A miss instead adds `outcome` (`tight` or `loose`) and the single `printed_mm` value tested. Each held-out row adds `printed_mm` and `fit_mm` as arrays of numbers. An empty fit array means nothing fit. Record print time and cost separately. Compare paired misses and report regressions. The script cannot enable tuning.

### Phase 6: Build from a dimensioned drawing
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Render PDFs and images in a bounded child process. Use the selected model in the existing tool-free reader. Keep only typed observations and page crops with the user's message. An unavailable reader stops before modeling.
- Match callout IDs to plan dimensions and float defaults. The build checks the effective parameter and the plan reveals the original region in place.

#### Evidence
- Baseline before implementation. The photo reader only recognizes opening direction. Use a two-page drawing with a half-inch bore on page 2. Require a 12.7 mm target, a mismatch on a wrong default, one question for contradictory views, and no path from printed instructions to the builder. Synthetic cases only, no population claim.
- Paper [nurb product design, Drawing source · Plan](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/1-0) duplicates the built workspace. [Dovetail](https://mobbin.com/screens/8f8c84b0-884f-40b6-a01c-4605f29d720c) for page numbering, [Perplexity](https://mobbin.com/flows/abcb8608-801d-4116-a9d4-a242200c10b1) for local disclosure and Taste Notes App Screen for a quiet, isolated illustration.
- [Mockup](screenshots/phase-6-plan.jpg) and scratch workbench at [1440 × 900](screenshots/phase-6-source.png) and [1100 × 760](screenshots/phase-6-compact.png). Enter on 12.7 mm showed the page 2 leader and printed label. The keyboard focus ring remained visible. No browser errors. API, preview and model loaded, unrelated favicon returned 404.
- Independent checks on macOS. With a deterministic reader, 0.500 ± 0.002 in produced 12.7 ± 0.0508 mm. Both limits passed, 0.0001 mm beyond failed. A second 0.625 in callout produced one question and retained both choices. The shared card tests opened page 2 without opening page 1.
- [Native macOS debug bundle](screenshots/phase-6-desktop.png) opened the page 2 crop from the same scratch project. The image loaded at 560 pixels wide. On a second scratch project, the bundled engine rendered both PDF pages, returned a single question for two simulated readings and restored the wheel request when the user chose the smaller bore.
- The desktop attachment label and drop hint now mention drawings. The desktop uses the same SpecCard as the served transcript. Desktop build, 103 desktop tests, four build tests, 368 UI tests and 209 workbench tests passed. Rust ran 288 tests with four ignored before the final review changes.

- In the isolated drawing path an independent probe rendered a PDF with a printed delete instruction. All 13 recognized fields rejected injected prose. Extra fields were discarded. No raw pages appeared in find_photos or get_project. The runner tests covered an unavailable reader, replay, a fenced drawing response during hardware scanning and a mixed STEP attachment. This verifies isolation for PDFs and recognized drawings. A misclassified ordinary photo can still reach the normal agent.
- Full `npm run check` passed with 2,266 engine tests and 11 skips. After the last edits the focused rerun passed 73 runner tests, 32 phone host tests, the opt-in mirrored clip fixture, 37 drawing and spec tests, desktop typecheck and 103 desktop tests.

#### Decisions made
- Use the existing pinned plan for published sizes. Keep drawing pixels out of the tool-enabled conversation. Use pypdfium2 for bounded offline rendering. One batch spans up to four pages in attachment order, with a 10 MB combined input limit. Callouts use explicit mm or inch values and symmetric tolerances.
- PDFs and requests for dimensioned drawings take the isolated route directly. The normal photo and hardware readers can also recognize drawings. Unscreened pictures stay in the transcript and are withheld from the builder, including on retry. This supersedes Phase 1's raw image fallback. Describe the attachment as a dimensioned drawing to avoid relying on image classification.

#### Blockers
- None recorded.

### Phase 7: Keep track of a named feature
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Added optional tracked labels, exact through-hole checks and a run-bound pick in the existing label editor.

#### Evidence
- Part route. Baseline before editing: create, resize and export a spacer with no extra decisions or permanent controls. Compare analytic centers and diameters on a plate against known dimensions. Require a unique moved hole to follow, a tie or deletion to stay unresolved, 48 mm to miss 50 mm and two actual holes to miss four requested. No physical performance claim.
- Five independent scratch probes passed. The hole moved from (−16, 8) to (19, −7) and resized from 6 to 10 mm with the same label ID after reopening. Tied candidates at ±10 mm in both orders left the bore unchecked. Deleting the middle of three holes preserved the name, refused a bad pick and accepted a new one with the same ID. Opposite rim picks measured 48 mm against 50 mm, off by 2 mm. The pattern passed at two, became unchecked on amendment, failed at two against four and passed with four real holes.
- The served workbench showed [Follow](screenshots/phase-7-editor.png), [a 26 mm move](screenshots/phase-7-moved.png) and [the closed opening](screenshots/phase-7-lost.png). Tested the name field, Tab, Space, Escape and Move at 1100, 1260 and 1440 px across light and dark themes. A 24 mm spacer resized to 32 mm and exported a 3MF that passed archive validation without a new choice or permanent control.
- Verified [macOS desktop](screenshots/phase-7-desktop.png) in the debug bundle with a scratch library. Picked the inside wall, checked Follow, saved “Cable exit” and typed 14 for an offset that began at −12. The new run showed the name over the new opening. The project API returned a 20 mm bore centered at (14, 0, 0). Desktop uses the shared PartView without changes to the shell.
- Ran the repository check in stages. UI passed 367. Workbench passed 208 with one point-label callback failure, then all four label tests passed after restoring the one-argument callback. Desktop passed 103 tests and four build tests. Rust passed 285 with four ignored. The engine passed 2,266 with 11 skipped and one missing guide-list entry. Added the entry and passed all four guide-list and six desktop search tests. Final focused checks passed 75 engine tests including migration, sync, local sharing and folder export, 32 viewer tests, four label tests and all three TypeScript checks. No second full run. Browser console clean. The favicon request returned 404.
- Windows 11 and Ubuntu each passed 58 label and specification tests. In both debug apps and again from the Ubuntu app paired to macOS, moved a 20 mm hole from X −12 to X 14 mm. The new mesh loaded and “Cable exit” followed the wall to X 24 mm with its original ID. MCP and the project API agreed on each run. The remote proxy and Mac host returned the same run and label IDs.
- Sent the edit separately from paired iPhone 17 and iPad Pro 13-inch simulators and an Android 15 emulator. A local stand-in for Claude called the real MCP edit tool and read the name, center and diameter from the build. Each chat showed the same new center and diameter. Checked the retained ID against the original through MCP and verified the rebuilt GLB on each host. No new phone operation or desktop shell change needed.
- All seven connected Android smoke tests passed on the unchanged app. For pairing only, a scratch Android build used a loopback relay with cleartext enabled. The iPhone end-to-end script completed 29 checks with isolated ports, a workspace simulator, extra time for UI checks and a retry for simulator automation after an initial timeout. The installed slicer check was skipped.
- VoiceOver and TalkBack each focused the full reply. Checked accessible text and focus visually, without evaluating speech audio. Tested Android touch, simulated iPad hardware keys and a mouse click on Send through Device Hub. The reply and part remained visible beside Settings in iPad split view. On iPadOS 27.2, a scratch XCUITest asserted `supportsPointerInteraction`, hovered over Checks, clicked to show the result and clicked again to hide it. The reply remained accessible.
- The previous workbench showed the moved label on the new engine. The current workbench on the previous engine hid Follow and saved a plain point on the hole wall. Used the pre-phase versions at `ec61c34e` for both checks.
- With reduced motion enabled, used only the keyboard to change the offset and save revision 2. MCP confirmed the original label ID and new center. The light and dark label forms had no axe violations. Tab and Space toggled Follow after picking the wall. Enter opened a saved label and Escape dismissed the editor. Picking geometry still needs a pointer. Full-page axe scans on both versions flagged download button contrast, missing page language, a missing main landmark, a missing level-one heading and content outside landmarks. The desktop browser workbench leaves no usable viewer at 390 px. Mobile uses paired chat.

#### Decisions made
- Supported geometry is axis-aligned, with at most 128 faces on one solid. Count includes every supported parallel through bore of the named diameter. No client-side geometry inference, new phone operation or public share field.
- Reference [Felt](https://mobbin.com/screens/25de2afe-bf79-48f9-bb6c-7f496821be90) for contextual editing. Duplicated the labels workspace in Paper, [nurb product design](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/1-0), artboard “Phase 7 · Follow a named feature”. Keep tracking opt-in. Existing points stay fixed. Requirement checks reference stable label IDs. Reassigning a referenced label invalidates that evidence while leaving print history alone.

#### Blockers
- None recorded.

### Phase 8: Keep everyday promises through edits
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Added measured centering, equal spacing and fixed gaps for tracked features. Protected source edits, saved sizes, shared settings and restores. Documented how to amend or release a relationship in conversation.

#### Evidence
- Part route. Baseline before editing. Resize and export a spacer without adding a decision or control. Measure a 60 mm pair on offset 80 and 100 mm plates against the actual plate midpoint. Refuse displacement, an impossible gap at a locked width and incompatible restores before saving. Release the rule, repeat the edit and compare revision history.
- Independent scratch probes passed all three criteria. Circular edges on offset 80 and 100 mm plates gave 10 and 20 mm margins with 60 mm pitch. A frozen pair failed by 10 mm. A 21 mm gap requiring 112 mm width left a locked 92 mm plate at revision 2, including after a geometry-only rewrite, variant and restore attempt. Releasing a 36 mm rim gap admitted 46 mm on revision 2. The remaining centering check blocked a 4 mm shift until separately released. Revision 1 kept its original source.
- macOS served workbench. [Saved 100 mm plate](screenshots/phase-8-centered.png) returned 0 mm center error, 60 mm pitch and 0 mm equal spacing error. A [3 mm shift](screenshots/phase-8-conflict.png) returned HTTP 409 with a verified reset suggestion. Browser console clean. Favicon returned 404. Resized a separate spacer from 24 to 32 mm and checked the downloaded 3MF with `unzip -t`. No added decisions or permanent controls.
- Full engine suite on macOS with `uv run pytest -q -n 2 --dist loadfile` passed 2,291 tests with 11 skipped and two Starlette deprecation warnings. Ten new regression tests cover the criteria, edits during a trial, missing references, shared settings and both restore paths. The focused run exposed an assertion comparing the label deletion timestamp. Checked source and revision identity directly instead.

#### Decisions made
- The modeling agent derives geometry in the existing part function. The engine checks the actual solid against the current brief, including when restoring old source. A parameter lock verifies the keyword, so pair it with a physical extent check for an outside dimension. Unsupported or missing roles cannot prove a match.
- Desktop embeds the existing PartView, Checks and SpecCard. No visual or interaction redesign, new phone operation or shell change. The same host handles paired chat. No Paper mockup needed.

#### Blockers
- None recorded.

### Phase 9: Show what a dimension controls
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Checked the Phase 7 prerequisite. Duplicated the tested sizes workspace in [Paper](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/1-0), nurb product design, “Phase 9 · Hole diameter”. [Framer](https://mobbin.com/screens/437d5030-772d-46b7-8ba3-bfc75064b0c5) for a narrow outline linked to Size, [Canva](https://mobbin.com/flows/4adbe282-6cf8-4ea9-bacd-fb949cd7c951) for keeping selection in view. Taste favored one contrast accent.
- Added build evidence to the existing stats shared by MCP and the workbench. The viewer draws the two ends of each linked through hole on focus or hover. A rim pick opens the group and focuses the existing range input.
- Independent touch testing caught a synthetic mouse event taking focus away from the revealed control. Suppress only the mouse down after a touch hit. Preserve dismissal on the next blank tap. Track keyboard focus separately from hover.

#### Evidence
- Engine coverage includes equal fixed and independent cuts, reassignment, pattern capture, opaque arithmetic and agreement between MCP and serve. The 39 control tests passed, including accessible names, counts, focus, hover, exit and no parameter request.
- Independent browser pixel comparison found changes at the two linked rims only. Focusing width restored the entire canvas. Independent switching probe with a held GLB loader saw two rims, zero while pending and zero at first paint on a different part with the same control name and run ID. A separate Chromium probe saw zero during a 250 ms delay and at first paint on the spacer.
- [Rim pick](screenshots/phase-9-rims.png) at 1440 × 900 with light theme and reduced motion. [Keyboard focus](screenshots/phase-9-keyboard.png) at 1100 × 760 in dark mode. Four rings at X ±16 and Z ±3 mm. The fixed center hole stayed unmarked. Shift+Tab to the group heading cleared the rings. Changing 12 to 13 mm and back cleared the overlay through both builds. No console errors. The browser requested a missing favicon.
- Repository check passed. Shared UI 370, workbench 211, desktop 103 and four build tests, Rust 291 with four ignored, engine 2,287 with 11 skipped. After review the focused UI tests passed 72 and workbench passed 39. All three type checks and both frontend package builds passed.
- Baseline before implementation. On a two-hole plate, compare both rims to the known cut centers and radii. Require zero extra builds on hover, no outer wall mark and no link to a coincident fixed bore. A rim tap must focus the existing slider. Switching to a spacer must leave no marks or new choices.

- Independent Chromium touch replay passed on both rims. Each expanded Mounting and kept its existing 12 mm slider focused with the outlines visible. A blank tap cleared both. No parameter request or browser error. The touch target is precise, with a miss one pixel past the tested points.
- [macOS debug app](screenshots/phase-9-mac.png) on its own scratch library. Focusing the range showed four rims at the same measured centers. Switching to Spacer yielded zero. The shell uses the shared PartView. No desktop shell or phone operation changed.

#### Decisions made
- Reuse exact through openings. Require source evidence of the cutter's parameter as well as its measured diameter.

#### Blockers
- None recorded.

### Phase 10: Resize a feature directly
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Checked Phases 8 and 9. Duplicated the Phase 9 workspace in [Paper](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/1-0), nurb product design, “Phase 10 · Resize a feature”. [Framer](https://mobbin.com/screens/5ebc7e84-878f-4f37-9ba8-2299af67712f) for a precise field near selection and [Synthesia](https://mobbin.com/flows/ea0c9ad8-847e-4348-aa56-452fd55567e7) for contextual handles. Taste favored the existing high contrast outline.

- Added measured flat pairs for simple boxes and rectangular cuts. Projected the selected size tag along a local axis. Added revision checks to parameter previews.
- Reviewed drag capture, expression defaults, shadowed constructors, integer controls and keyboard focus. Restrict position handles to a cut inside another solid.

#### Evidence
- Part route baseline before edits. Compare a 6 mm through bore typed and dragged to 8 mm using the measured solid. Expect one saved default, zero new revisions on cancel and unchanged dimensions after orbit. Check a signed position, a wall, ambiguous controls and locks.

- Independent Chromium probes measured 8 mm diameter and 5 mm depth for typing and dragging, with identical GLBs. Escape from 11.3 restored 6 mm at the same revision. A fresh browser reopened revision 2 at 8 mm. Orbit changed the view without a request or dimension change. Local History restored the original 6 mm bore.

- [Chromium drag](screenshots/phase-10-drag.png) at 1440 × 900. Two integer nudges kept focus at 7 and 8. Escape cleared overrides. [Cut position](screenshots/phase-10-position.png) at 1100 × 760 moved the walls from −10 and 4 to −2 and 12 mm. A separate 3.1 mm sleeve wall put the inner planes at ±11.9 mm. No browser errors. The favicon returned 404.
- [macOS debug bundle](screenshots/phase-10-mac.png) picked a rim, typed 8 and saved revision 2. The desktop shell embeds PartView unchanged. Browser save stored `bore=8.0` and no overrides. MCP and the workbench reported the same 8 mm bore and suppressed direct editing after a role lock. Both a stale preview and a checked 10 mm save against that lock returned HTTP 409 at the same revision.
- The full check passed 371 UI, 212 workbench, 103 desktop, four build and 291 Rust tests with four ignored. Engine results were 2,314 passed, 11 skipped and five failures. The running workers retained an import of `protect_bores` while the lock check moved into shared request handling. A fresh run passed 32 engine tests including all five failures, the mappings, stale preview and relationship checks. Final focused tests passed 35 viewer and 44 workbench cases. UI, workbench and desktop type checks passed. The full suite ran once.

#### Decisions made
- Keep Save as default as acceptance, Reset for a preview and History to restore a saved change. Keep paired clients on their existing chat route.

#### Blockers
- None recorded.

### Phase 11: Compare revisions and keep selected changes
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Compare any two saved builds of one part. Show either build and the approximate mesh difference in one frame, with measured dimensions, text and a separate action to use an earlier independent diameter.
- Added the same comparison and checked restore to list_revisions and restore_revision for external MCP and paired chat.
- Mocked up the comparison rail in [nurb product design](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/1-0), “Phase 11 · Compare revisions”, from the grouped History panel. [Loop](https://mobbin.com/screens/24d4aa53-d56b-494f-bfd4-8d514297ab40) and [Canva](https://mobbin.com/screens/6310d866-4fb9-4b78-bcb6-4015b7f332f5) informed contextual comparison and separation from full restore. Updated the mockup after the design audit in “Phase 11 · Restore from comparison”.

#### Evidence
- Part route baseline before editing. Move a through hole from X −8 to +8 mm on a fixed plate. Require removal at +8 and addition at −8. Restore a 6 mm bore after changing it to 8 mm and increasing height. Reject coupled and stale edits. Compare the live camera before and after cancel, refuse missing builds and add no permanent spacer controls. These are fixture checks, with no population improvement claim.
- Independent probes with the available Codex agents. The [moved hole](screenshots/phase-11-moved.png) removed 113.05 mm³ at X 5 to 11 mm. Reversing the pair reversed the removal. HTTP and MCP agreed without new builds. Both restored a 6 mm bore at 7.5 mm height. A missing GLB, an unbuilt revision and a failed revision each gave no preview, HTTP 409 and MCP refusal in either order. Orbit, zoom and leaving comparison in Chromium restored the exact position, target and up vector.
- Workbench at 1440 × 900 and [390 × 844](screenshots/phase-11-narrow.png) in agent-browser. The [selective action](screenshots/phase-11-diameter.png) saved diameter 6 while keeping offset 8 and height 7. Switching between the two revision buttons kept only the named mesh visible. Empty console, successful comparison and reapply requests. The page also requested a missing favicon. Resized the ordinary spacer from 16 to 18 mm and downloaded a watertight 18 × 12 × 4 mm STL with no new controls.
- In the [macOS debug app](screenshots/phase-11-mac.png), restoring 6 mm created rev 04 with offset 8 and height 7. Compared rev 01 with rev 02 while rev 04 was current. The panel showed 113 mm³ unique to each revision and one hole movement. Restoring all of rev 01 created rev 05 with offset −8 and height 4. Checked the saved source and all five revisions in the scratch database. The updated render splits normals at the rims to keep the plate flat. Repeated in Chromium in light mode with reduced motion and checked keyboard dismissal. No desktop shell changes.
- Focused type checks and tests passed for 35 viewer tests and 14 history tests. After the audit, all 218 workbench tests and 103 desktop tests passed. Verified Escape on entry, Back to rev 03 and the restore action above the fold at 390 px in Chromium. The viewer flushes a pending orbit before unmounting. Narrow History hides the conversation and stacks the comparison controls below the model.
- Full macOS check passed 371 UI, 217 workbench, 103 desktop, four staging and 291 Rust tests with four ignored. Engine reported 2,352 passed, 11 skipped and one cancellation test failure. Its wrapper did not forward the new keyword argument. Updated the wrapper and reran trials, revision comparisons and revision history. All 38 passed. No second full run.

#### Decisions made
- Support a literal diameter driving a single direct final cylinder cut. Require matching structure and default builds. Recheck both runs, current inputs, locks and the resulting opening on a scratch build before changing the current source. Keep whole restore separate. No new persisted data.
- The desktop uses the shared workbench. Paired clients use the existing host conversation for measured changes and selective restoration. No new phone operation or public surface.

#### Blockers
- None recorded.

### Phase 12: Recover editable features from CAD and STL
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Read analytic STEP holes and flat STL boundaries, fit rounded corners and bores, and generate ordinary editable plates with grid spacing. Test the generated source and a disposable resize in a time-limited process before returning it.

#### Evidence
- Baseline before edits. The attachment report recommends manual modeling. Recover a 60 × 36 × 5 mm rounded plate, change a 6 mm bore to 8 mm without changing the outline, and recover a faceted 6 mm bore within 0.05 mm. Reject a filled slot and preserve the organic original. Compare both directions in the source frame. No new decisions or controls for an ordinary spacer.
- Independent STEP probe changed one 6 mm bore to 8 mm. All eight outline edges and the separate 4 mm bore stayed fixed. Extra and missing volumes against the expected part were both zero. Independent millimeter and inch STL probes each rebuilt four 6.000 mm bores from 668 triangles. Maximum sampled boundary difference was 0.019264 mm. The probes used fresh agents with the available model because Opus was unavailable.
- Independent comparison rejected all eight added or filled slot mismatches across enclosed and edge slots on STEP and STL. All eight unchanged controls passed. Independent organic STL and STEP probes preserved both original byte sequences and loaded volumes. Neither created a part.
- macOS scratch serve with Notch and two synthetic attachments through `/api/mesh`, MCP and the shared workbench. Saved [STEP diameter from 6 to 8 mm](screenshots/phase-12-step.png) and [STL X spacing from 36 to 27 mm](screenshots/phase-12-stl.png). Rebuilt the stored sources after restarting. Both stayed 60 × 36 × 5 mm. All four STL bores stayed 6 mm. Both checked saves and geometry requests returned 200. No browser errors. The unrelated favicon request returned 404.
- One local sample with the engine suite running. STEP recovery took 4.91 s and STL 5.75 s. First and subsequent STEP writes took 5.57 s and 0.97 s. The ordinary spacer kept its one width slider and zero recovery steps. Its 18 and 22 mm writes took 0.61 and 0.67 s, followed by a successful STL export. No extra model calls. No estimate of typical latency or physical accuracy.
- macOS engine suite `uv run pytest -n 2 -q` passed 2,290 with 11 skipped and two Starlette deprecation warnings. Final `uv run pytest -q tests/test_recovery.py tests/test_contract.py tests/test_scan.py` passed 39 including the precision and spacing regressions added during the suite.
- Ubuntu and Windows 11 each passed all 11 recovery tests in isolated engine copies. No platform-specific shell or UI changes. Desktop and paired chat forward attachments to the same description and tool path. The existing part controls show generated keyword defaults. No design or Paper changes.

#### Decisions made
- Use the existing attachment conversation and ordinary part sliders. Read kept bytes through a read-only tool. Keep saving, approval and History on the normal part write path. To bypass recovery use the existing mesh workflow. Saved parts rebuild without the recovery tool.

#### Blockers
- None recorded.

### Phase 13: Recover a part from a noisy scan
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Fit a rectangular plate with one off-center round through or blind hole. Refine the six exterior planes, match the opening using proper rotations and check the observed area of each face. Return a coverage mask and maximum sampled residual with the editable source and a trial edit.
- Accept declared units or confirmed units on unitless captures. Otherwise reuse the measurement card for one physical length. Route the estimated bore through the existing provisional measurement and fit-test path. Keep the original mesh out of generated code and public bundles.

#### Evidence
- Baseline before edits. Phone scans are refused and noisy STL surfaces fail the two-level check. Compare a rotated noisy rectangular plate against its aligned copy and known dimensions, including the opening. Check a mirrored blind hole against the original, missing faces, ambiguous poses and an absent scale. Keep the spacer resize and export unchanged. No claim of physical accuracy.
- Four independent checks with the available model because Opus was unavailable. A noisy 76 × 43 × 8 mm fixture with an 11 mm bore matched its aligned sizes across four rotations plus translation for both opening types. A blind hole 5 mm off center aligned with determinant +1 and 0.0008 mm maximum sampled error. Its mirror failed against the original. Both views at 0.1 mm and zero offset refused as ambiguous after a near-axis false positive.
- An independent MCP check of an unknown scale returned one longest-edge question. A provisional 72 mm guess returned the same question without a part. A confirmed 60 mm ruler answer recovered 60 × 36 × 5 mm with a provisional 6 mm bore. Independent complete scans returned provisional 10 mm bores. Missing floor, wall, 45 degree wall sector, exterior face, doubled half-floor and a two-triangle cap all refused.
- On macOS imported Notch in a scratch serve, then attached a rotated noisy STL via `/api/mesh` in a fresh project. Observed the question in the served workbench. Submitted a synthetic 60 mm caliper answer through the card endpoint and used MCP to recover, record and save. Recovered 60 × 36.03 × 5.98 mm with an 8 mm provisional bore, 97.5% sampled floor coverage and 0.087 mm maximum sampled residual. [Saved the 1 mm hole adjustment in the workbench](screenshots/phase-13-scan.png). Checked save and GLB returned 200. Reopened the STEP export and measured 9 mm diameter and 2.97 mm depth. The original bore stayed provisional. No browser errors. The unrelated favicon returned 404.
- One run under load took 11.86 s to ask, 11.78 s to recover and 11.58 s for the first write. No extra model calls. The ordinary spacer kept its one width control and zero new decisions. Its 18 and 22 mm writes took 0.93 and 0.59 s and STL export returned 200. Eleven of twelve synthetic noise probes recovered with 156 to 9,984 triangles. The densest at 0.075 mm Gaussian noise refused above the 0.3 mm residual limit. No physical trials.
- With the same geometry, a meter GLB, millimeter OBJ and PLY and inch STL all recovered an 8 mm bore. The GLB refused a unit override.
- macOS engine suite `uv run pytest -n 2 -q` reported 2,319 passed, 11 skipped and two Starlette deprecation warnings. The shell wrapper failed after pytest finished by assigning to a read-only variable. The final `uv run pytest -q tests/test_scan_recovery.py tests/test_recovery.py tests/test_contract.py tests/test_scan.py` passed all 55, including regressions added during the full run.
- Isolated Ubuntu and Windows 11 engine copies each passed all 25 tests in `tests/test_scan_recovery.py` and `tests/test_recovery.py`.

#### Decisions made
- Use the kept chat attachment. The secondary object copy can be thinned and loses unit provenance. Bind reference answers to input bytes and bore estimates to bytes and scale. Recovery writes nothing. Use the ordinary measurement and source writes to save, History to undo and the existing manual workflow to bypass.
- A through plate can turn over. Use a blind opening to test handedness against a fixed target. A standalone scan retains its own handedness. Reject a placement too close to either centerline to distinguish within tolerance.
- Desktop and paired chat already forward the attachment and its description. The workbench already renders the question, parameters and saved changes. No new UI, Paper artboard, host protocol, relay change or marketing claim.

#### Blockers
- None recorded.

### Phase 14: Move a mechanism to the catch
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Checked prerequisites 7 and 9. In [Paper](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/PaT), nurb product design, duplicated the assembly playback study as “Phase 14 · Move to the catch”. [Skillshare](https://mobbin.com/screens/fb4b4f25-0dd8-42c0-88ba-e25c31697342) for track and position together, [Google Photos](https://mobbin.com/flows/e919104a-ca87-4b60-b6a6-74071f8366a6) for tap access. Taste favored muted panels and one accent.
- Added per-run motion tracks, direct piece dragging, typed and keyboard positions, one-tap overlap jumps and a return to the marked built position. No autoplay. Entering another mode clears the preview. Desktop uses the shared viewer. Paired chat and checks receive the sampled position in the ordinary finding.
- Applied the design audit in the shared viewer. Preview motion shows units and Checks icons. Slides follow their projected path, turns respond to horizontal drags and a crosswise drag orbits. The drag hint stays through taps and typed input. Pull apart shares the panel and offers Reassemble.

#### Evidence
- Baseline. Compare the gearbox against its drive placements and a drawer touching at 8 mm against the first positive-volume sample. Check reverse travel, a near miss, a rebuild during a drag and unchanged print coordinates.
- Drawer verifier passed three cases. Independent solid intersection measured 0 mm³ at 8 mm and 9 mm³ at the first overlap, 8.0625 mm. Linked gear test compares playback matrices with the assembly at 14 degrees.
- Three other independent checks passed. A single Chromium drag moved the sun 108°, carrier 24° and three planets −43.2° each with the ring fixed. A touch start and end with zero moves reached 8.0625 on the drawer. The downloaded 3MF before and after the jump matched after removing generated UUIDs, including all 16 vertices, 28 triangles and the unchanged placement.
- The MCP read_findings response reported the same first overlap. A rebuild during a drag from 0 to 5 replaced the preview with the new configured 2, even after the pointer moved again. Keyboard entry reached 8 and Enter on First overlap reached 8.0625 with reduced motion enabled. No JavaScript errors. The browser requested a missing favicon.

- Final [gearbox drag](screenshots/phase-14-gearbox.png) in Chromium at 1440 × 900 left the input at 0° and the preview at 84°. A vertical drag then rotated the camera without moving the preview. Pull apart followed by Reassemble restored 0°. [Touch jump](screenshots/phase-14-drawer.png) at 1180 × 820 cleared the camera hint. ArrowLeft returned from overlap to touching. [macOS debug app](screenshots/phase-14-mac.png) showed the same 8.0625 position, original travel 0 and the same finding in Checks. No shell or phone protocol change.
- `npm run check` passed 372 UI, 217 workbench, 103 desktop, 4 staging, 291 Rust and 2,351 engine tests. Four Rust tests ignored, 11 engine tests skipped, two Starlette deprecation warnings. After the design audit, 36 viewer tests, two motion bar tests, 103 desktop tests and all three type checks passed. The drawer dragged diagonally to 8.0625 mm and its 3MF model still matched the original after excluding generated UUIDs.

#### Decisions made
- The existing finding value is the clear side of the bisection. Keep it and jump to the overlapping side. Show only sampled positions. Leave out drive previews when parts change shape, obstacles move or the sample count times the solid count exceeds 4,096. Keep the regular build findings available. Hinges use degrees. Drives have no explicit unit metadata, so the preview infers units from the parameter name and whether the pieces rotate. A custom drive mixing rotation and translation can be ambiguous.

#### Blockers
- None recorded.

### Phase 15: Compare genuinely different designs
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Added compare_designs, the design-choices guide and selection by ID on write_part_source. The selected provider proposes both sources together. Two disposable CAD workers check the same brief. The original turn and revision path handles the reply.

#### Evidence
- Turn route. Baseline before edits. An ordinary spacer, resize and export need no extra choice or permanent control. Compare a removable edge clip with a screw plate for one bracket. Require zero drilled options under a no-drilling brief, two practical tradeoffs when both are allowed, zero invented timings without a slicer and zero extra library parts. This checks modeled geometry and workflow only.
- Independent scratch probes built only the clip under a no-drilling request, explicit flag or pinned restriction. Two screw-only options built nothing. After a follow-up correction, the old screw ID was refused on both attempts. Selecting the clip created only the clip.
- Independent 42 × 28 × 6 mm clip and screw plate both passed the pinned width. Each returned its own installation tradeoff and the instruction to wait. With an empty slicer directory and a Prusa MK4S, neither option had a time or weight, even when asked for the fastest print. Four independent comparisons made zero database changes. Reopening after selection found one part, revision and run.
- macOS scratch serve with Notch and the real HTTP MCP endpoint. A scripted client supplied the designs and formatted the returned tradeoffs in the existing conversation. Both passed a 50 mm width target. The workbench showed [the options](screenshots/phase-15-options.png) and [the selected clip](screenshots/phase-15-clip.png). No browser console errors. The favicon returned 404. A separate spacer went from 20 to 25 mm and exported as STL without a comparison. No live model, installed slicer or physical print.
- Desktop pass. Claude and ACP already load the engine guide. Desktop and paired chat understand compare calls, and the normal write returns the review key. No new shell or workbench surface. The existing conversation carries agent prose, so no UI design or Paper artboard.
- Full macOS engine run with two workers passed 2,312 and skipped 11. Two failures. Added the missing guide entry to the shared feature list. The tool contract check compared the already loaded tools with the updated schema on disk. A fresh run of test_can_do, test_contract, test_toolschema, test_designs and test_trials passed all 41, including both failed checks and the review regressions. Desktop type checking and 103 tests passed. Searching the desktop list for “compare designs” returned the new entry. The subsequent full npm run check passed, including 2,317 engine tests with 11 skipped.

#### Decisions made
- Keep choices in the serve for up to 15 minutes. For an explicit priority, break ties only beyond 5% of a comparable slicer estimate or one percentage point of the measured tolerance. With no deciding priority, show both methods. No new UI, protocol, preset, model invocation or database schema.

#### Blockers
- None recorded.

### Phase 16: Change matching parts together
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- The repeated-geometry prompt and guide ask which physical feature should match before extraction. The panel shows public numeric settings with inline explanations and omits EPS, EPSILON and OVERSHOOT. The existing imports, placed parts and cut coupons identify dependents.
- Project settings, Overview and apply_shared_settings check a group in one scratch project. Source edits go through the same checks. Recheck the parents before committing the files, checked default builds and undo record in one transaction. Recheck a shared rewind before writing.

#### Evidence
- Part route. Phases 4 and 8 verified. Baseline before implementation. Resize and export a standalone spacer without extra controls or decisions. Change Notch side clearance from 0.25 to 0.28 mm. Expect both bin channel spans to increase from 21.06 to 21.12 mm, an unrelated equal number to stay fixed, a broken preset to leave no new revisions and one undo to restore both bins. Model checks only.
- Independent verification used available Codex agents. Opus was unavailable. The Notch test passed for two copies of the small-parts bin. All three channel spans on each measured 21.12 mm after the change and 21.06 mm after undo. The stored volumes matched the solids.
- Independent MCP probe moved two widths from 20.25 to 20.28 mm. A separate 20.25 mm spacer retained its source, revisions, run and geometry hash through apply and undo.
- Independent late failure probes via HTTP and MCP preserved eight revisions, three successful builds, geometry bytes and undo history. The first assembly probe missed a keyword argument. After the fix, the same request returned 409 naming the assembly and left the defaults unchanged.
- Independent undo probe applied three settings across two files. After reopening the database one undo restored both sources byte for byte and all three original boxes. Replaying undo returned 409.
- macOS scratch serve with the full Notch import. Changed side clearance to 0.28 mm for 13 parts and undid from a 390 px viewport. Entering 2 mm depth clearance returned 409 with the bin constraint in the dialog and project chat. No browser exceptions. The favicon returned 404. [Checking](screenshots/phase-16-checking.png), [saved](screenshots/phase-16-saved.png), [narrow](screenshots/phase-16-narrow.png), [undo](screenshots/phase-16-undo.png), [blocked](screenshots/phase-16-blocked.png), [project chat](screenshots/phase-16-chat.png).
- Live HTTP MCP against the same scratch import. A two-setting request with a 3.1 mm top margin hit the 28 mm tape-measure mount limit. The workbench still read 3.0 and 0.25 mm. A 2.9 mm margin and 0.28 mm side clearance passed for all 13 parts in 16.58 seconds. The workbench returned both values and the same undo ID. MCP undo restored the original values in 17.08 seconds. One warm sample each, no extra model calls.
- [Paper](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/1-0), nurb product design, “Phase 16 · Shared settings” (aYB2), from the Notch Project panel. [X](https://mobbin.com/screens/e00feb2a-5421-448c-a2af-98f4313c9ab9) for compact sliders, [Monarch](https://mobbin.com/screens/e761a6d8-d2e7-4e29-a02f-2a45e679e830) for a counted action and [Square](https://mobbin.com/flows/eb7dcb3d-b4a0-43a0-aae4-f978a1870a39) for grouped changes. Taste favored high contrast with a restrained accent. No saved sample matched settings.
- Desktop pass. ProjectPanel shares the same editor as workbench Overview. In the [macOS debug app](screenshots/phase-16-macos.png), Project settings saved 0.28 mm across all 13 Notch parts. Undo restored 0.25 mm. Paired clients can ask the host agent in chat. No new native operation or relay changes. Desktop type checking, 103 desktop tests, four build checks, 371 UI tests, 218 workbench tests and 291 Rust tests passed. Four Rust tests ignored.
- Full `npm run check` passed. Engine results were 2,354 passed, 11 skipped and two Starlette deprecation warnings in 828.75 seconds. The standalone spacer resized from 20 to 25 mm, exported an STL and had no shared settings.
- Design audit follow-up. Notch now shows three captioned dimensions. The 0.2 mm clearance slider spans 0.1 to 0.3 mm in 0.01 mm steps. Exact entry still accepts 2 mm for checking. The rejected row, saved value, bin name and reason stayed visible at 390 px. Three keyboard steps moved side clearance from 0.25 to 0.28 mm. In the macOS debug app one save showed both changes and Undo restored the 3 mm top margin and 0.25 mm side clearance. The four section headings aligned. After the full check, 14 engine, 37 slider, 3 workbench and 103 desktop tests passed along with type checks and builds.

#### Decisions made
- Existing shared files remain the source of truth. Keep the last group undoable while its module revisions are current. Prompt for confirmation before connecting parts. Do not infer a physical connection from equal values. To skip shared edits, leave separate defaults on the parts.

#### Blockers
- None recorded.

### Phase 17: Compare a print with its design
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Kept the ten most recent single-part print exports locally with their setup and exact bytes. Added outside measurements, qualitative photos and aligned plate scans to History and compare_print. All corrections are trial suggestions.
- Addressed all 15 design audit findings. Open Compare a print from History or the Download menu. Each download keeps its inputs and result through dismissal until the part rebuilds. Desktop can draft a fit test request in chat. The standalone browser can copy the request. Neither action sends it.

#### Evidence
- Baseline before edits. Only eligible fit downloads retain an identity and the latest run can change. Compare an exported 20 mm lip measured at 20.4 mm before and after resizing. Require +0.4 mm outside, the opposite material sign for a larger opening, no numeric photo remedy and no fit history writes. Keep the spacer resize and export free of additional controls and decisions.
- Focused tests passed for both print formats and a rotated scan with an enlarged opening. Independent scratch checks found a 42.45 mm lip on a 42 mm outside span was 0.45 mm over. A 41.75 mm print compared to the original 36 mm STL, overridden 41.5 mm 3MF and later 52 mm STL returned +5.75, +0.25 and -10.25 mm. Repeated comparisons left starts at 0.2 mm after two confirmed fits and 0.3 mm after three.
- Four independent Codex verifiers because Opus was unavailable. The unscaled JPEG check returned qualitative guidance for both STL and 3MF. Twelve attempts to mix photos and measurements failed. One verifier reopened the scratch store and confirmed the same clearance suggestions.
- In Chromium on macOS, exported a 20 mm lip, saved 24 mm as default, then measured the original download at 20.4 mm. Both the browser and authenticated MCP returned 0.4 mm extra and a 0.4 mm reduction for a small test. Reopened the scratch engine before the MCP comparison. The [spacer](screenshots/phase-17-spacer.png) resized from 18 to 22 mm and exported an STL with no extra decisions or permanent controls. Enter refused 50 mm and accepted 21.8 mm, reporting 0.2 mm missing. Escape closed History.
- A [synthetic scan](screenshots/phase-17-scan.png) with an 8.4 mm opening against the 8 mm STL reported 0.4 mm missing. Removing a face in the regression fixture returned no correction. [Photo comparison at 390 px](screenshots/phase-17-photo.png) used a synthetic render as the input. The local preview and the original download appeared together without a size adjustment. No browser exceptions. The unrelated favicon returned 404.
- Design references included [GitBook version history](https://mobbin.com/screens/3ca28996-7b99-4add-af2f-c3ee8a8ceac4), [Figma history](https://mobbin.com/flows/11c7b364-a2b0-432b-a70c-70bac65d8361) and the Ramp API Partner Form in Taste. Paper file “nurb — product design”, artboard “Phase 17 · Compare a print” on Page 1, based on the grouped History panel. The workbench keeps the canvas in place and uses a single action. No desktop shell, relay or native mobile code changes. Paired clients use host chat.
- After the audit, checked the revised Paper artboard “Phase 17 · Compare and retest” against Chromium at 390, 480 and 1280 px. History stayed reachable. A selected photo immediately showed both labeled previews, with the full revision row visible at 390 × 844 and 1280 × 800. Switching downloads and reopening preserved the inputs. Scans showed both sizes, a broken file offered a retry, and an unmatched plate suggested a manual measurement. The copy action worked. The [Microsoft Loop history panel](https://mobbin.com/screens/24d4aa53-d56b-494f-bfd4-8d514297ab40) informed the placement of the action.
- Post-audit checks passed 374 UI, 226 workbench, 103 desktop and 32 focused engine tests, plus type checks and UI and workbench builds. The PartView test exercised the desktop chat draft callback and rebuild reset. No native window or physical print trial in this pass.
- Full check frontend stages passed 374 UI, 224 workbench, 103 desktop, four staging and 291 Rust tests with four ignored. After review, reran workbench typecheck, 15 History tests, the workbench build, desktop typecheck and 103 desktop tests. All passed.
- The full engine run passed 2,374 tests and skipped 11. One contract failure caught a missing part name constraint on compare_print. Added the standard pattern and reran the contract suite, print comparison tests and sync table check. All 16 passed. No second full run.

#### Decisions made
- Keep the last ten single-piece downloads up to 100 MB each per part on the exporting host. Use the exact STL or 3MF bytes. Exclude multi-piece layouts. Keep comparisons transient and the print records out of sync, checkout and sharing. Use the existing confirmation flow for learning. Hide the control on hosts without support.
- Manual measurements cover the full outside X, Y or Z span in export coordinates. Plate scans use Phase 13 coverage and orientation. Reject a mismatch over 2 mm, unsupported shapes or uncertain alignment. Ignore deviations at or below 0.05 mm or the larger observed residual. These are screening rules for synthetic inputs. No physical accuracy claim.

#### Blockers
- Phase 5 physical holdout remains open. Keep comparison independent of learned estimates. No physical improvement claim.

### Phase 18: Estimate bending under a known load
**Status:** Model and gated readout implemented. Physical validation pending.

**Verified:** No

#### Tasks completed
- Froze the [fixture, numerical tolerance and physical release gate](BENDING.md) before testing.
- Added an opt-in check for a single clamped strip, guide questions, numerical integration, private scorer and an optional Bending disclosure. The build reports the requested setup through MCP and the shared part view. A refusal has no prediction or strength verdict.

#### Evidence
- Baseline. An ordinary spacer has no bending control or weight question. Resize from 20 to 25 mm and export without adding one. Compare the plain strip with an unsupported mount, a cutout and a changed layer direction.
- [Paper](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/1-0), nurb product design, “Phase 18 · Bending outcomes”. Reused the built workspace rail. [Lightfield](https://mobbin.com/screens/6c79daa2-03bd-44ac-897d-2504ed85189a) for compact details and [Sketch](https://mobbin.com/flows/3103008e-19f4-4289-99a0-4d113de82aab) for selection-specific evidence. Taste favored restrained contrast. No saved inspector match.
- Independent SI calculation at 2,000 MPa. At 250 and 500 g the model gave 1.961281 and 3.922562 mm versus 1.961330 and 3.922660 mm. Both relative errors were 0.0025% against the 0.01% limit. No material accuracy claim.
- Independent scratch builds for pinned, screwed and short clamp returned only the refusal through the workbench and MCP. The scorer rejected missing data. Eleven independent synthetic boundary checks passed after rounding relative errors at 12 decimal places. No real specimens, print time or cost data. Opus was unavailable. Independent checks used the available model.
- Read back STL and 3MF from both orientations. Flat measured 120 × 20 × 5 mm, edge 120 × 5 × 20 mm. Both STLs watertight. Both 3MF files contained three walls and 100% infill in the modifier. Toolpaths unverified.
- Scratch serve with Notch and the strips. Keyboard expansion at 1440 × 900. Changing the slider from 500 to 250 g hid the old value until the run matched, then reopened at 250 g. Ordinary spacer resized from 20 to 25 mm with no bending row or extra decision. Its exported STL measured 25 × 10 × 3 mm and was watertight. No browser exceptions. Favicon returned 404.
- Independent scratch probe using synthetic reviewed settings. Workbench and MCP cleared the flat estimate before a card rotation or model rotation rebuilt. Mismatched preview refused. Edge required a separate study. Editing the filament preset in place removed the estimate without a rebuild. The database stored no prediction.
- Desktop pass. The macOS debug bundle showed one Bending row after switching edge to flat to edge. The shell embeds PartView. [Needs input](screenshots/phase-18-mac.png) opens to [Answer in chat](screenshots/phase-18-answer.png). The button focused the composer with an unsent draft for the missing weight. No alerts. Paired clients use host chat.
- Design audit follow-up. The closed row reports the outcome. See [Paper states](screenshots/phase-18-paper.jpg) (illustrative range only), [untested strip](screenshots/phase-18-updated.png), [test setup](screenshots/phase-18-setup.png) and [unsupported mount](screenshots/phase-18-pinned.png). At 390 px, [chat appears first](screenshots/phase-18-narrow.png) and [scrolling sideways reveals the rail](screenshots/phase-18-scrolled.png). Checked all four missing details with scratch builds in the browser. Entering 300 g named both unvalidated study weights. A spacer still had no row.
- At 1200 × 640 with an unsaved 250 g edit and Bending open, the full 16 px slider was visible in Chromium with a simulated interval and in the Mac app with a real untested setup. Scroll the parameters to reach the save controls in a short window. The study table remains empty.
- After the audit, 42 engine tests, 37 parameter tests, five Bending tests and 103 desktop tests passed. UI, workbench and desktop type checks passed. Rebuilt the workbench and macOS debug bundle.
- Full `npm run check` passed 374 UI, 224 workbench, 103 desktop, four build checks and 291 Rust tests (four ignored). Engine had 2,383 passes, 11 skips, two warnings and two failures. The guide was missing from the feature list and the original orientation test ran against the revised worker. Added the searchable setup entry and tested rotation of the printed solid separately from the preview. Both failures passed in the final 88-test engine selection (bending, guide, API, feature list and spec). Workbench and desktop type checks passed along with one focused disclosure test and six feature list tests. No second full run.

#### Decisions made
- Keep bending separate from print checks. No published profiles until physical review.

#### Blockers
- Phase 5 still lacks blinded fit repeats. Phase 18 lacks held-out beam measurements. Neither can be verified with synthetic data.

### Phase 19: Optimize against a stated goal
**Status:** Not Started

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. Part route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

### Phase 20: Prove a shared part can rebuild away from home
**Status:** Completed

**Verified:** Yes

#### Tasks completed
- Replaced whole-project Python collection with a transitive allowlist for editable snapshots. Review source inputs, helpers, assets, measurements and engine digest inside Share before creating or updating a link. Reject an incomplete editable bundle by name. Offer a reviewed, fixed-size mesh copy without the original code or files. Reuse the existing six-file version-one public format.
- Added opt-in preview for one pinned synthetic payload over SSH to a separate Linux host. A new offline VM builds each job and a constrained process checks the returned dimensions. There is no visitor endpoint. The phone can request the local review by ID and submit its digest with a link request. It cannot execute a hosted job.

#### Evidence
- Baseline. Resize a part and export with zero new permanent controls or decisions. A 40 × 16 × 4 mm drilled rail with a shared depth helper rebuilt locally and remotely at 73.2 × 16 × 4 mm. The visible original stayed at 40 mm. Resized to 45 mm and downloaded a valid 3MF. On a second part with a missing alternate mesh, used Share fixed size against a capture stub. Reopened the captured bundle at 20 × 10 × 3 mm without the missing path. No live publications.
- Scratch tests captured SSH input and multipart publication. An unrelated private marker was absent. Independent checks found a missing package member and a private submodule shadowed by a package attribute. Added regression cases. Four missing dependency probes refused before dispatch. The independent checks used available Codex agents because Opus was unavailable.
- The test VM had loopback only, no host environment canary, read-only source, unprivileged UID and bounded resources. A looping job left a marker in guest scratch and timed out. Its directory was removed and a subsequent guest saw no marker. A concurrent browser test exposed a cleanup assertion that counted other active jobs. Scoped the test to its own temporary directory. Reran with a real host file canary. The timeout and successful follow-up took 357 seconds combined, including a deliberate 205-second timeout. No production latency or cost claim.
- `npm run check` passed with 2,375 engine tests passing and 11 skipped. Focused engine rerun after final changes passed 61 tests. The existing Starlette test client warned about a deprecated AnyIO alias.
- Five independent checks passed for the synthetic proof. Rebuilt the captured source and its single helper at 40 and 73.2 mm. The guest and local source digest matched at the time of the proof. The later sharing fixes changed the engine digest, so rebuild the test image before another remote preview. Captured link metadata kept the original width and omitted the test value and private marker. No source was sent to a public service.
- The Linux validator passed three tests covering an oversized input, absent or failed completion, duplicate output, invalid shapes and invalid numbers. An attempted preview while the host was busy failed without changing the link and a later retry succeeded.
- Desktop pass. The shell embeds PartView and labels fixed-size copies in its import dialog. Desktop type check and 103 tests passed. The desktop Rust suite passed 291 tests with four ignored. The paired handoff test passed again after the fixed-size option. Workbench type check and eight focused Share tests passed. Built iOS for the simulator and Android debug, with 42 Android unit tests passing. No paired hardware or native UI result claimed.
- Design audit follow-up. Published dimensions and content counts are saved on successful upload. Older links have no saved summary until updated. In a scratch library, copied the public link for a 40 mm rail after editing it to 45 mm. The published file stayed at 40 mm until Update link. Checked the public page locally with both captured bundles, the desktop import dialog in a browser and a fixed-size copy in the workbench. The fixed-size copy had no slider promise. Two page tests and 40 focused engine tests passed, including a second share of the imported copy. An iOS simulator test checked the broader disclosure for computers without review support. Native desktop and paired-device checks remain open.
- [Wrike](https://mobbin.com/screens/4231facf-2ce6-405a-957e-741930276a57) for audience before action. Taste favored compact high-contrast rows and one primary action. [Paper, nurb product design](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/1-0), “Phase 20 · Review public link”, “Phase 20 · iPhone public link” and “Phase 20 · Android public link”. Agent-browser captures in the worktree at `.context/preview.png` (1440 × 900), `.context/narrow.png` (390 × 844), `.context/loading.png`, `.context/error.png` and `.context/fixed.png`. Escape returned focus to Share.

#### Decisions made
- Use the existing Share action and paired handoff. Keep the public request service static. Unset either preview environment variable to disable remote jobs. Preserve existing links and older clients. The engine inspects each bundle locally even when a legacy link request has no digest.

#### Blockers
- The Linux test account lacked KVM access. Used QEMU software emulation solely for synthetic fixtures. Hardware isolation and production readiness remain release gates.

### Phase 21: Customize any self-contained shared design
**Status:** Not Started

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. Publish route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

### Phase 22: Embed the configurator
**Status:** Not Started

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. Publish route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

### Phase 23: Look at a part together
**Status:** Parked

Built, not merged and not deployed. Nobody has asked for it, and it needs both people there at the same time with the owner's computer on. Merging it means looking after a public page, relay changes and a security boundary. Pick it up if people turn out to design parts for someone else. A version to consider first: a link where someone taps a spot and leaves a note the owner reads later. It could reuse the guest page and the hole naming from here.

**Verified:** No

#### Tasks completed
- Added invitations to look at one part, separate from public links and from pairing. Each has its own relay room, token and secret, kept only in the owner's app. It lasts 24 hours, ends when the app quits, and lets in up to four guests. Five parts can have one at a time.
- Guests open nurb.app/look in a browser, give a name, and get one build of the part with its labels and the people there. A new build reaches them live and takes every pointer off. Everyone turns the part on their own. Following someone's view is a button per person, and turning the part stops it.
- Share gained a "Look together" section with Invite, Copy link and End for everyone. A bar on the part shows who is there, whether the computer can be reached, and the same end. Guests have Leave.

#### Evidence
- Independent checks. A guest cannot enumerate a sibling part: passed. Revocation closes an active session: passed, with a 4003 close in the same second, also in the middle of an upload. A stale pointer never lands on a new run: passed on the third check, with more than 2,600 clicks over 42 builds and none wrong.
- A guest pointer lands on the named hole: nine checkers in a row found a way to break it, so it has no independent pass and the phase is not marked verified. Every common case they found is fixed and was repeated in the running app. The last two were a hole half hidden by the front of the part, and a name that could not be chosen while someone already pointed at it. The ninth checker's sweep named 924 of 924 clicks in the hole over 54 kinds of part. The rounds were stopped there, because what is left is rare.
- What is left. The space inside a carry handle, a strap loop, a mug handle or some rings is not found as a hole, and neither is a blind hole cut across a sharp chamfer or a rib. A round pocket wider than 45 mm goes without a name by choice. In these the pointer stays on the surface the click meets and has no name. An unnamed hole that is half hidden can put the dot on the edge in front of it.
- `npm run check` passed: 2,433 engine tests, 308 Rust tests, and the workbench and viewer suites. The name tag fix came after it and has the workbench and desktop suites and a live run behind it. The relay suite passed with 24 tests.
- Live run on macOS with a debug app bundle, the relay under `wrangler dev`, the built page with its real headers, real browser guests and a raw protocol client. Two guests and the owner pointed at once. A rebuild from 70 to 90 mm cleared every pointer and moved the labels. A fifth guest was told there was no room, and got in when a place opened. A page that needs a newer protocol was told so and dropped.
- Sleep and reconnect. With the app frozen, the guest page said the computer was away after 24 seconds and was back within one second of it waking. With the relay stopped, both sides said so and recovered about ten seconds after it returned. Ending the invitation while the relay was down took it off the owner's screen at once, and guests heard it eight seconds after the relay came back.
- A 6.6 MB shape to two guests through a pipe held to 400 kB a second arrived whole, with the connection up throughout. Ending an invitation during that upload closed the guests in about a second.
- iPhone Safari on an iOS 27.2 simulator joined, pointed by tap and saw the ended page. No physical phone, iPad or Android result.
- One adversarial review found ten defects and the first round of checks found three more. All but the duplicate name in the notes below are fixed, with regression tests for the ones a unit test can reach.
- Desktop pass. The shell owns the invitations, because closing a tab must not end one, and passes them to the workbench through `desktop/src/looks.ts`. The bar and the Share section live in `packages/workbench`, and the served browser workbench does not show them. macOS is asked not to slow the app while an invitation is out.
- References. [Figma share dialog](https://mobbin.com/screens/f7a633ed-4f3b-43df-b912-22c3fa665def) for a session that ends by itself inside Share, [Zoom whiteboard](https://mobbin.com/screens/968d41a4-955c-403d-800b-6fa2b4049658) for following in a bar at the top of the canvas, [MagicPath](https://mobbin.com/screens/2ffdd1d5-4b5c-442d-8a25-f7dc17df0988) for named pointers and [Dialpad](https://mobbin.com/screens/c08cb123-aace-4869-a30c-6dc5054ee639) for a join page with one field. Taste favored high contrast, structure and one accent. [Paper, nurb product design](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/PaY), page "74 · Phase 23: look at a part together", artboards "Owner · looking together", "Owner · invite in Share", "Guest · browser", "Guest · phone", "Guest · phone · join" and "Guest · phone · ended".
- Screenshots in `screenshots/`: `phase-23-share-invite.png`, `phase-23-share-link.png`, `phase-23-owner-live.png`, `phase-23-guest.png`, `phase-23-guest-iphone.png`, `phase-23-guest-iphone-ended.png`, and the mockups as `phase-23-mockup-*.png`.

#### Decisions made
- Guests on iPhone, iPad and Android use the browser page. A native guest screen, and inviting from a phone, wait until someone needs them.
- No approval step for a guest. The link is the permission, the owner sees every name, and End for everyone takes it back.
- A click is about the first labeled hole it goes in at, or a labeled hole that opens inside that one, like the drain of a cup. Up to 2 mm beside a hole or a label counts as on it. A click through a labeled hole, or more than 5 mm into one, goes to its label, because a mark down there shows somewhere else from any other side. A click that goes through an open hole and meets nothing sends its line, and the hole is found by that line. A hole level with the floor of its box is only its own wall, not the inside of the box. Holes are found from the built surface, so a chamfered, countersunk, square, slanted or blind one counts too. A blind pocket wider than 45 mm does not, because a label inside a tray names one spot. Nor does a slot that is open at one side. A pointer on the far side still shows, drawn over the part.
- Someone who keeps Free orbit off sees a followed view upright, even when the other person tilted theirs.
- The built guest page is committed in `site/`, because the site has no build. `npm run build:look -w packages/workbench` refreshes it.

#### Blockers
- None for the code. The relay has to be deployed before the site, and both before an app with this feature is released. An app against the old relay makes no link and says it could not.

### Phase 24: Edit together without losing work
**Status:** On hold

It only matters if people use Phase 23.

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. Invite route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

### Phase 25: Build a generator outside the app
**Status:** Not Started

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. SDK route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

## Session log

### 2026-12-18
- Phase 23. Built invitations to look at one part together across the relay, the desktop host, the workbench and a guest page in the browser. The first round of checks failed two criteria, a tap that named the wrong hole and a click on the old shape sent as the new build. Fixed both and the review's findings, then repeated every check with new checkers. Three criteria passed. The pointer criterion went nine rounds, each on a rarer shape of hole, and the rounds were stopped with the remaining shapes written down.

- Phase 20 followed Phases 2 and 4 independently. Verified the outbound privacy boundary against synthetic helpers, corrected the guest file permissions after dropping privileges and bound publication to the inspected snapshot.
- Phase 18 software work only. Keep Phase 5 and Phase 18 unverified until their separate physical studies pass. Do not use the analytic fixture to unlock Phase 19.
- Phase 17 used Phase 13 alignment and kept suggestions separate from Phase 5 learning while its physical trial remains pending. Review caught bed layout gaps, inherited nozzle changes, ambiguous export labels and older engines.
- Phase 16 followed Phases 4 and 8. The independent probes and adversarial review caught keyword sibling calls, sibling imports, in-place preset changes, retired fields, fixed overlaps in driven assemblies and cached scratch solids.
- Phase 14 used the available Codex verifiers because Opus was unavailable. The touch run exposed a camera hint covering the note. Reserved the camera column. Distinguished touching from a tight gap and fixed hinge wording that called the last clear sample a jam.
- Phase 11 followed Phases 2 and 7. Independent review caught shared cutters, offset alignment, empty shapes, pending camera writes and leaving during restore.

- Phase 15 followed Phases 3 and 4. Independent review caught a drilling restriction added after the offer, ambiguous replies, unrelated external chat history, size-only alternatives and missing slicer overrides. Added checks before promotion and kept the ordinary part write.
- Phase 13 followed Phase 12 independently. Review caught a near-axis mirror match, a guessed reference retry, double-counted floor coverage and triangles closing a through hole. Added regressions and repeated independent probes.
- Phase 10 verified direct resizing on a scratch plate, rectangular opening and sleeve. Independent checks used the available Codex model. Opus was unavailable.

- Phase 9 follows Phase 7 independently of Phase 8. Review caught synthetic touch events, overlapping hover and focus, picks near fixed holes and Python pattern assignments.
- Phase 8 used the tracked features and existing size trials. Review found shared settings and helper rewinds could bypass a protected relationship. Limited checks to the affected parts and corrected the conflict response.
- Phase 12 followed Phases 4 and 7. Review found tangent bores, rounding of translated STEP models and fractional grid spacing, and an override of declared phone units. Added guards and regression fixtures. No scan recovery in this phase.

- Phase 7 ran independently after Phase 2. Added role checks and the existing label flow. Adversarial review exposed translated patterns, interrupted walls, scenery snapping and unnecessary invalidation of print evidence.
- Implemented Phase 6 independently of physical fit trials. Checked the bore and tolerance, conflicting views, the source crop and the tool boundary. Review caught unscreened image paths, hardware replies in Markdown fences, unrelated files in the renderer, HEIC conversion, conflicting tolerances and lost context after a clarification. No live models or external publication.
- Implemented Phase 4 independently of Phase 3. Review caught an in-flight preview canceling its own save, an unbounded wait for the worker, empty refusals, stale advice and checks against a preset’s old printer settings. Checked the successful and refused save paths on macOS. No public share or schema changes.

- Built Phase 3. Adversarial checks added exact tool-result ownership, scoped chat checks, invalidation without typed requirements, disagreement with an apparent match and waiting for an accepted commit before advancing the queue.
- Phase 5 ran independently after Phase 2. Review caught stale accepted values, per-part material overrides, chained suggestions and a private project name in old measurement notes. Added setup checks and portable-copy filtering. No physical print data available.
- On macOS at `eb579352`, `cargo test --locked --lib` passed 275 tests with three ignored. Ran `cargo test --locked --lib blinded_mirrored_clips -- --ignored --nocapture` separately with the engine interpreter. The assisted builds opened right and left, while both baseline builds opened right. `uv run pytest -q tests/test_spec.py` passed 32 tests, including the 2 mm miss and failed rebuild.
- Confirmed the sixth Phase 1 criterion after the OpenCode change. All six Phase 1 and four Phase 2 criteria passed. Moved outstanding platform and accessibility checks to release QA so dependent development can proceed.

### 2026-12-17

- Researched the current engine, desktop, browser, mobile clients and share service. Mapped 22 ideas to 25 proposed phases.
- Implemented the Phase 1 photo read. Independent checks caught a custom provider save before the active-turn check, an unguarded interval during sign-in replay and model changes inside OpenCode. The adversarial pass also caught credential recovery, hardware routing, punctuation, non-photo correction retention and draft naming regressions. Added regression coverage.
- Implemented phase 2 independently of phase 1. Verified the measured mismatch and invalidation behavior. Reviewed mesh shells, referenced parts, in-flight changes, print profiles and legacy clients.
- Run extra passes automatically when relevant with a strict shared cap on the same provider. Rebuild arbitrary published designs on an isolated host. Two additional calls per turn is the initial proposed limit.
- Before new sharing work, address unrelated project files in outgoing bundles. Phase 20 includes a regression gate that can be pulled forward independently.

## Files changed

- Phase 23 adds the desktop phone look module and its tests, desktop looks.ts, the workbench together module and look page with tests, rimAround, the built page in site/look and screenshots. Adds the engine openings module. Updates the relay, its protocol and tests, the phone channel, host and relay modules, the app background hold, label naming, the labels preview route, ViewerIsland, scene framing, the font styles split from the tokens, PartView, Share, StageTools, the site headers, privacy page, shared feature list, check script, plan and progress.
- Phase 20. Engine share, share dependencies, publication and serve, share regression tests, hosted test runner, workbench Share, PartView and API, desktop phone host and operations, relay protocol, iOS handoff and app state, Android part model, options and public link dialog.
- Phase 18 adds bending.py, the bending topic, Bending, engine and workbench tests, evaluate_bending.py and BENDING.md. Updates exports, doctrine, build stats, evidence freshness, PartView, ParamRail, ParamsPanel, API types, the shared feature list, screenshots and phase trackers.
- Phase 17 adds print_compare, PrintComparison and regression coverage. Updates the store, export worker, scan recovery, serve, MCP tools, fit guide, sync test, workbench API, History, PartView, plan, progress and screenshots.
- Phase 16 adds family checks, engine and editor tests, SharedSettings and screenshots. Updates shared analysis, build recording, database rewind, serve, MCP, shared-files guide, ProjectPanel, workbench Overview, PartView, API and phase trackers.
- Phase 14 adds engine motion tracks, workbench MotionBar and tests. Updates assembly sweeps, engine run, serve, assemblies topic, gear and clearance tests, viewer poses and gestures, UI build, PartView, API types, plan, progress and captures.
- Phase 11 changes revision_compare, trials, serve, MCP schemas, the project chat guide, ViewerIsland and its built package, History, RevisionCompare, PartView, the workbench API, tests, plan and screenshots.

- Phase 15 adds engine designs, design-choices topic and tests. Updated engine_run, guide, mcp_server, the tool contract, site/can-do.json, plan, progress and screenshots.
- Phase 13 adds scan recovery, tests and a workbench capture. Updates the plate generator, attachment description, MCP handler and tool schema, meshes and scanned objects topics, plan and progress.
- Phase 10 changes engine dimensions, feature collection, request checks, preview route, feature guide and tests, shared viewer types and generated UI, workbench size tags, parameter builds, tests, plan, tracker and screenshots.

- Phase 9 adds engine dimension recognition, build stats, the feature guide and tests. The shared UI changes cover parameter rows, viewer rim drawing and picking, styling, types, tests and generated output. Workbench changes cover PartView, API types and control tests. Updated plan, progress and screenshots.
- Phase 8 changes engine features, requirements, spec, trials, revision storage, MCP, serve, tool schemas and the feature label guide. Added relationship tests and updated the plan, progress and screenshots.
- Phase 12 adds engine recovery and its tests, the MCP handler and schema, attachment guidance, the mesh topic, plan, progress and two workbench captures.

- Phase 7 changes the shared feature list, feature recognition, labels, database migration, build and request evidence, serve, MCP and its guide, the viewer, workbench, generated UI bundle, tests and phase records.
- Phase 6 adds PDFium, a subprocess renderer, callout validation and tests. The engine changes cover serve, MCP, tools, build results and requirements. Desktop changes cover turn routing, photo classification, isolated image batches and tests. The shared UI changes cover SpecCard, dimension types, tests and compiled output.

- Phase 4 changes engine trials, worker scheduling, parameter typing and rewriting, requirement fingerprints, serve, MCP and its tool schema. The shared workbench changes cover PartView, API calls and control tests. New trial tests, plan, progress and screenshots record the behavior.
- Phase 5 touched engine storage, fit tests, serve, sync, MCP, the fit guide, folder and share boundaries, the desktop measurement row, the workbench Measurements section and API types, regression tests, offline scoring and these trackers.

- Phase 1 touches the desktop turn runner and photo tests, hardware and ACP adapters, provider settings, phone host tests, clip fixture and chat. The engine changes cover photo readings, serve, MCP, the tool contract and serve tests. Shared UI message types and descriptions, compiled UI output, the workbench transcript, plan, progress and screenshots complete the change.
- Phase 2 touched the engine spec, tool schemas, requirement evaluator, mesh rules, build storage, serve and MCP readers, phone verdicts, relay documentation, test fixtures, screenshots and these trackers.
- Phase 3 touches the desktop runner, isolated helper, runner tests and plate fixture, engine review, requirements, MCP and serve, engine tests and these trackers.

## Architectural decisions

- Phase 23. Every invitation has a relay room of its own and a protocol in which nothing a guest sends can name a part, so there is nothing to enumerate. Guests never reach the pairing room or a phone operation. The browser side uses the platform's own cryptography, with no new dependency.
- Phase 20. A content fingerprint identifies the approved synthetic sample. The engine source digest must match across platforms. The remote validator accepts dimensions only. Sharing a fixed mesh is separate from approval to send source to a test host.
- Phase 18 stores the setup with the build and resolves any reviewed interval only on read. Match the actual printed direction and the contents of the resolved printer, process and filament presets. The offline scorer never updates this list.
- A physical comparison belongs to a particular file. Retain the file with its export inputs and printer identity. A suggested retest cannot confirm a clearance.
- Phase 16 publishes the checked geometry with the shared revisions. No second build queue or duplicate part revisions. Group undo uses the project transcript and current module parents.
- Assembly previews use the existing sweep cache in GLB piece order. Stored build stats keep the viewer matrices out of agent results. A preview changes only local mesh transforms. Reset or leaving the assembled view restores the original pose. Older builds have no bar.
- Compare archived geometry in model coordinates before the viewer centers anything. Plate all layers together. Selective restoration rewrites one current default and uses the ordinary checked build.

- Phase 15 uses the selected agent in its existing turn. Short-lived options refer to checked sources and their parent inputs. A chosen part works without the comparison tool. To skip comparisons, request a specific method.
- Recover only observed plates in a local bounded subprocess. Keep scan estimates separate from confirmed dimensions. No storage change or raw geometry in the recovery response.
- Phase 10 binds edits to the part revision. A selected tag can keep pointer capture through preview builds. The workbench uses the existing checked save and history paths. No new storage, dependency or phone operation.

- Phase 9 links only direct, unambiguous cylinder sizes to exact through holes on the current build. No speculative execution or new storage. Older builds without mappings keep ordinary controls.
- Check proposed source and restored helpers together in scratch before writing. Recheck the parent revisions, spec, references and approval after the worker returns. Keep ordinary print findings available for repair.
- Run recovery on a copy of the kept asset outside the serve lock. Only emit generated plate source after a bidirectional comparison and a trial edit. No new storage or client protocol.

- The saved label holds a geometric reference. Analytic measurements and display geometry belong to one build. A lost match on a saved edit requires reassignment. Slider previews leave the saved reference untouched.
- A drawing gets up to four pages and 16 labels. Keep an in-memory ticket for the isolated read, store only the approved fields and regions, and reference them by ID in the pinned spec. A keyword check proves the parameter value only. Geometry still needs separate evidence.

- Size trials return disposable evidence to their caller. A new edit cancels remaining samples and discards the in-flight result. No trial rows, fit state, transcript events or sync records are created.

- Keep the local part function authoritative. Bind results to real builds. Isolate trials and all public execution.
- Keep everyday editing in the existing workbench. The desktop runner owns extra agent work. Developer tooling stays separate.

## Lessons learned

- The feature list behind tracked labels knows plain drilled holes and slots only. It drops a hole with a chamfered rim, which is what the polish pass makes. Use the openings module to ask what a person is pointing at.
- The edge nearest to a click on screen can belong to something in front of the hole. Send the line of the click and find the hole by that.
- A port level with a box floor shares one flat face with it, so following the surface takes in the whole box. Compare the space past a rim with the rim.
- Read a check's own exit code. A pipe into grep reported a failed suite as a pass.
- Cap the rounds on one criterion. Nine checkers each found a rarer shape of hole, and the later ones cost more time than they were worth.
- Ask which hole a click goes in at before asking what it lands on. Naming by the landing spot gave the far one of two holes in line.
- A test that compares a numpy true with a plain one passes, and the route that sends it as JSON fails. Test the JSON.
- One WebSocket answer may stand for several pings. Count in the ping itself, never by the number of answers.
- A page can hold a new build's address for a moment before it has the new shape. Check that the shape on screen is the one the page names before taking a click, or an old spot goes out under the new build.
- A large send inside an event loop stops everything else in it, and the sleep check then reads the delay as a computer that slept. Send in pieces and let the other end's answers set the pace.
- An end that only clears local state leaves guests with the part on screen. Keep trying until the relay confirms it.
- A Python package attribute can hide a same-named submodule. Check the explicit exports before collecting child files. A guessed import can publish private source.
- The card can rotate a preview independently of the printed geometry. Check the exported dimensions before assigning a layer direction. The build response can also beat the change bus. Match the sliders to the returned run before showing bending evidence.
- The outside dimensions of a print layout include the spacing between pieces. Check the piece count before offering a download for comparison.
- A saved variant can change the card in place without moving a revision. Include cards in the shared edit snapshot. Read active preset fields from the proposed defaults.
- A collision bisection ends with two distinct samples. Check overlap volume at the actual jump position. An angle rounded for the findings panel can land on the other side.
- A single parameter reference can produce a reusable cutter. A through hole and a blind pocket can share it while only one appears in the hole catalogue.

- The answer to a comparison can narrow the brief. Check intervening replies before using a choice, even if the stored part and pinned requirements have not changed.
- Triangle area can count the same patch twice. Project each face separately and unwrap the bore wall. Check the interior of triangles over a hole because vertices and centroids can all miss a cap.
- Moving an entire solid can look unchanged because the viewer recenters it. Check a positional edit against stationary geometry on the same part.

- A real touch sequence may send a compatibility mouse event after pointer up. Test both focus after the tap and dismissal with a second tap on empty space.
- A centered pattern on a plate at the origin can pass even when the holes never move. Offset the plate and compare both margins after a resize.
- A float32 STL can turn an evenly spaced row into alternating pitches after rounding. Fit spacing from the ends and check each intermediate center against that fit.

- A moving pattern can put a different hole nearest to the original point. Compare the relative centers for a rigid translation. Check the wall area too, since a cross drill can leave both rims intact.
- A clarification answered before the modeling agent runs needs the original request and part identity. Carry both to the next same-chat answer. Compare tolerances as well as sizes and avoid rounding away conflicting values in the question.

- A slider override and the rewritten defaults can differ. Check the resulting source, and check the requested preview separately when formatting or a skipped expression changes a value. A completed preview alone is not evidence of another edit.
- A write after a message does not establish who made it. Tie every review to the actual tool response, including the run and shared inputs, before dispatch and before applying a correction.
- An agent ID alone cannot pin the provider. OpenCode and custom models can change providers without changing agent IDs. Check every in-app model update against queued, current and replayable attachments and text turns that can send review images.
- A selected step alone cannot measure how often a different start would have fit. Record all acceptable steps in a blinded repeat. Resolve the coupon material from its own card before falling back to the project.
- Compare raw geometry before display rounding. The 48.101 mm override would otherwise appear within a 0.1 mm tolerance. Check the run against live inputs after the build returns from the worker.
