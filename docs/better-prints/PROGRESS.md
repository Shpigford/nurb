# Better prints progress

## Status: Phases 1, 2 and 4 verified, Phase 3 ready to start

## Quick reference

- [Research and decisions](RESEARCH.md)
- [Implementation, prerequisites and release checks](IMPLEMENTATION.md)
- Next up is `/build phase 3 better-prints` to review the result independently.
- **Verified: Yes** means every listed success criterion passed independent verification. Open [pre-release checks](#pre-release-checklist) block release only. Reopen a phase if a check disproves a success criterion.
- As each task lands, tick the corresponding plan checkbox and record the evidence below. Include command output, platform, adverse case, design references and screenshots where applicable. Keep the top status current.

## Pre-release checklist

Before shipping each phase, complete its [delivery route](IMPLEMENTATION.md#delivery-routes) and record results per platform under that phase. Add outstanding checks here as later phases land.

- [x] Phase 1 (Turn). Mirrored clips passed on Windows, Linux, a remote computer, iPhone, iPad and Android. Browser and MCP agreed on the opening in every case.
- [x] Phase 2 (Part). Windows, Linux, the remote workbench, paired Android and MCP reported the same 2 mm miss.
- [x] Phase 4 (Part). Windows, Linux, the remote workbench and all three paired mobile clients reproduced the coupled failure. See Phase 4 for the keyboard and older-engine fixes.
- [x] Paired paths. All seven Android connected smoke tests passed on Android 15. The iPhone 17 simulator completed the end-to-end script with a workspace-specific name and ports and a longer simulated build. The original 10-second stub missed the alert prompt. At 42 seconds the prompt, delivery, offline queue, restart, reconnect and removal checks passed. Local relay and push stand-in only. No installed slicer or optional code expiry test.
- [x] Accessibility checks. Tested keyboard-only web use, light and dark themes, reduced motion, iPad split view and keyboard, iPhone VoiceOver, Android touch and TalkBack. Verified screen reader focus and accessible text visually. Did not assess speech audio.
- [ ] Native iPad pointer. Mouse clicks in Device Hub opened and closed Checks. Simulating a native pointer restarted the simulator input service. The physical iPad was unavailable to devicectl. Verify hover and click with a mouse or trackpad on an iPad before release.
- [x] Older peers. The current workbench blocks default and variant saves until the host supports checked saves. The current engine also checks requests from the v1.38.3 workbench.

## Phase progress

### Phase 1: Read the reference before modeling
**Status:** Completed

Merged into main in #744.

**Verified:** Yes

#### Tasks completed
- Added a bounded, tool-free Claude photo read before the main prompt. The runner acknowledges a new design first. Other providers keep the original design request. Disable the pass with `NURB_DISABLE_REFERENCE_READ=1`.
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
- Use Claude safe mode with no tools, no session persistence, no custom settings and a fresh directory. ACP permission refusal alone cannot guarantee isolation. Count helper dispatches by process launch. An adapter may make its own network retries.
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
**Status:** Not Started

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. Turn route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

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

### Phase 6: Build from a dimensioned drawing
**Status:** Not Started

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. Turn route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

### Phase 7: Keep track of a named feature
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

### Phase 8: Keep everyday promises through edits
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

### Phase 9: Show what a dimension controls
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

### Phase 10: Resize a feature directly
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

### Phase 11: Compare revisions and keep selected changes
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

### Phase 12: Recover editable features from CAD and STL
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

### Phase 13: Recover a part from a noisy scan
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

### Phase 14: Move a mechanism to the catch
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

### Phase 15: Compare genuinely different designs
**Status:** Not Started

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. Turn route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

### Phase 16: Change matching parts together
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

### Phase 17: Compare a print with its design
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

### Phase 18: Estimate bending under a known load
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
**Status:** Not Started

**Verified:** No

#### Tasks completed
- None yet.

#### Evidence
- Pending. Invite route.

#### Decisions made
- None yet.

#### Blockers
- None recorded.

### Phase 24: Edit together without losing work
**Status:** Not Started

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

- Implemented Phase 4 independently of Phase 3. Review caught an in-flight preview canceling its own save, an unbounded wait for the worker, empty refusals, stale advice and checks against a preset’s old printer settings. Checked the successful and refused save paths on macOS. No public share or schema changes.

- On macOS at `eb579352`, `cargo test --locked --lib` passed 275 tests with three ignored. Ran `cargo test --locked --lib blinded_mirrored_clips -- --ignored --nocapture` separately with the engine interpreter. The assisted builds opened right and left, while both baseline builds opened right. `uv run pytest -q tests/test_spec.py` passed 32 tests, including the 2 mm miss and failed rebuild.
- Confirmed the sixth Phase 1 criterion after the OpenCode change. All six Phase 1 and four Phase 2 criteria passed. Moved outstanding platform and accessibility checks to release QA so dependent development can proceed.

### 2026-12-17

- Researched the current engine, desktop, browser, mobile clients and share service. Mapped 22 ideas to 25 proposed phases.
- Implemented the Phase 1 photo read. Independent checks caught a custom provider save before the active-turn check, an unguarded interval during sign-in replay and model changes inside OpenCode. The adversarial pass also caught credential recovery, hardware routing, punctuation, non-photo correction retention and draft naming regressions. Added regression coverage.
- Implemented phase 2 independently of phase 1. Verified the measured mismatch and invalidation behavior. Reviewed mesh shells, referenced parts, in-flight changes, print profiles and legacy clients.
- Run extra passes automatically when relevant with a strict shared cap on the same provider. Rebuild arbitrary published designs on an isolated host. Two additional calls per turn is the initial proposed limit.
- Before new sharing work, address unrelated project files in outgoing bundles. Phase 20 includes a regression gate that can be pulled forward independently.

## Files changed

- Phase 4 changes engine trials, worker scheduling, parameter typing and rewriting, requirement fingerprints, serve, MCP and its tool schema. The shared workbench changes cover PartView, API calls and control tests. New trial tests, plan, progress and screenshots record the behavior.

- Phase 1 touches the desktop turn runner and photo tests, hardware and ACP adapters, provider settings, phone host tests, clip fixture and chat. The engine changes cover photo readings, serve, MCP, the tool contract and serve tests. Shared UI message types and descriptions, compiled UI output, the workbench transcript, plan, progress and screenshots complete the change.
- Phase 2 touched the engine spec, tool schemas, requirement evaluator, mesh rules, build storage, serve and MCP readers, phone verdicts, relay documentation, test fixtures, screenshots and these trackers.

## Architectural decisions

- Size trials return disposable evidence to their caller. A new edit cancels remaining samples and discards the in-flight result. No trial rows, fit state, transcript events or sync records are created.

- Keep the local part function authoritative. Bind results to real builds. Isolate trials and all public execution.
- Keep everyday editing in the existing workbench. The desktop runner owns extra agent work. Developer tooling stays separate.

## Lessons learned

- A slider override and the rewritten defaults can differ. Check the resulting source, and check the requested preview separately when formatting or a skipped expression changes a value. A completed preview alone is not evidence of another edit.

- An agent ID alone cannot pin the provider. OpenCode and custom models can change providers without changing agent IDs. Check every in-app model update against queued, current and replayable attachments.
- Compare raw geometry before display rounding. The 48.101 mm override would otherwise appear within a 0.1 mm tolerance. Check the run against live inputs after the build returns from the worker.
