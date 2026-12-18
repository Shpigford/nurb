# Better prints progress

## Status: Phases 1 and 2 verified, Phase 5 awaiting physical trials, Phase 3 ready to start

## Quick reference

- [Research and decisions](RESEARCH.md)
- [Implementation, prerequisites and release checks](IMPLEMENTATION.md)
- Next up is `/build phase 3 better-prints` to review the result independently.
- **Verified: Yes** means every listed success criterion passed independent verification. Open [pre-release checks](#pre-release-checklist) block release only. Reopen a phase if a check disproves a success criterion.
- As each task lands, tick the corresponding plan checkbox and record the evidence below. Include command output, platform, adverse case, design references and screenshots where applicable. Keep the top status current.

## Pre-release checklist

Before shipping each phase, complete its [delivery route](IMPLEMENTATION.md#delivery-routes) and record results per platform under that phase. Add outstanding checks here as later phases land.

- [ ] Phase 1 (Turn). Send the mirrored clip photos from Windows and Linux desktop apps and paired iPhone, iPad and Android clients. Confirm opposite openings on the first builds and matching observations in the browser and MCP. On iPad, dismiss the keyboard covering Connect before pairing.
- [ ] Phase 2 (Part). Check the 48 mm body against 50 ± 0.1 mm on Windows and Linux desktop apps, a remote computer and paired Android. Confirm the same 2 mm miss through MCP. Android reached the demo library only.
- [ ] Phase 5 (Part). Run the replay through the native desktop on each OS, remote computer, paired iPhone, iPad and Android. Check older engine and client combinations, keyboard, VoiceOver, TalkBack, both themes and narrow layouts. Paired chat uses the host agent and existing measurement tools. There is no new phone operation.
- [ ] Paired paths. Run the Android connected smoke test and finish `ios/bin/e2e`. The Phase 2 iOS run missed the permission button before the simulated turn ended.
- [ ] Both phases. Check iPad split view, keyboard and pointer, iOS VoiceOver, Android touch and TalkBack, keyboard-only web use, reduced motion and both themes.
- [ ] Check each affected client against an older peer and record any remaining compatibility gaps.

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

- Phase 5 touched engine storage, fit tests, serve, sync, MCP, the fit guide, folder and share boundaries, the desktop measurement row, workbench API types, regression tests, offline scoring and these trackers.

- Phase 1 touches the desktop turn runner and photo tests, hardware and ACP adapters, provider settings, phone host tests, clip fixture and chat. The engine changes cover photo readings, serve, MCP, the tool contract and serve tests. Shared UI message types and descriptions, compiled UI output, the workbench transcript, plan, progress and screenshots complete the change.
- Phase 2 touched the engine spec, tool schemas, requirement evaluator, mesh rules, build storage, serve and MCP readers, phone verdicts, relay documentation, test fixtures, screenshots and these trackers.

## Architectural decisions

- Keep the local part function authoritative. Bind results to real builds. Isolate trials and all public execution.
- Keep everyday editing in the existing workbench. The desktop runner owns extra agent work. Developer tooling stays separate.

## Lessons learned

- A selected step alone cannot measure how often a different start would have fit. Record all acceptable steps in a blinded repeat. Resolve the coupon material from its own card before falling back to the project.

- An agent ID alone cannot pin the provider. OpenCode and custom models can change providers without changing agent IDs. Check every in-app model update against queued, current and replayable attachments.
- Compare raw geometry before display rounding. The 48.101 mm override would otherwise appear within a 0.1 mm tolerance. Check the run against live inputs after the build returns from the worker.
