# Better prints progress

## Status: Phase 2 in verification. Phase 1 remains open.

## Quick reference

- [Research and decisions](RESEARCH.md)
- [Implementation, prerequisites and release checks](IMPLEMENTATION.md)
- Next run is `/build phase 1 better-prints`. For the full sequence use `/build phase all better-prints`. Resume at the first phase missing either completion or verification.
- As each task lands, tick the corresponding plan checkbox and record the evidence below. Include command output, platform, adverse case, design references and screenshots where applicable. Keep the top status current.

## Phase progress

### Phase 1: Read the reference before modeling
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

### Phase 2: Check the part against the request
**Status:** Implemented. Platform verification incomplete.

**Verified:** No

#### Tasks completed
- Typed predicates on pin and amend, stored run evidence, existing Checks and phone findings, notification readiness.

#### Evidence
- Baseline fixture, one bracket at 48 mm requested at 50 ± 0.1 mm. Print checks passed. Observed a 2 mm miss in the served workbench and MCP. See [Checks](screenshots/phase-2-miss.png). No population or physical fit claim.
- Focused spec, build and mesh runs on macOS, Linux and Windows passed 72 tests each. Desktop typecheck and 102 tests passed. Rust passed 264 with 2 ignored. Android unit tests, lint and debug build passed.
- Independent failed rebuild verification passed across eight failure modes, including stale geometry, bad slider values and a simulated worker crash.
- Independent checks passed for all four criteria. A write returned print success and a 2 mm request miss. At 49.9 and 50.1 mm the requirement passed, at 49.899 and 50.101 it failed. A target amendment cleared the result immediately, including during a running build. Four plain text checks remained unevaluated even when their text looked executable.
- Observed the same mismatch on [macOS desktop](screenshots/phase-2-desktop.png), [paired iPhone](screenshots/phase-2-iphone.png) and [paired iPad](screenshots/phase-2-ipad.png). The [previous result](screenshots/phase-2-unchecked.png) was unchecked on iPhone until the desktop rebuilt. iOS passed 79 tests, relay passed 19.
- An interrupted engine run passed 1,575 tests before stopping after three installed-slicer failures. All three reproduced on clean HEAD. After isolation, plate, export, slicing and spec tests passed 140 with four live integrations and one platform test skipped. The remaining engine batch passed 549 with five skips and exposed a lost build deadline error. Removed the redundant run lookup and reran tool boundaries, tools and specs successfully (110 passed). The slicing and spec batch also passed on Linux (106 passed, one skipped) and Windows (103 passed, four skipped).

#### Decisions made
- Reuse existing Checks, phone finding rows and chat cards. No new layout, markup or interactions. Keep print success separate from request evidence. Released phones treat warnings as printable, so missed and unevaluated requests block readiness and get distinct messages.
- Amend a typed check by id or retire it with remove_criteria. Keep prose inert. Build evidence lives in local run stats, outside sync and public shares. Changing a shared module, project file, measurement or printer conservatively invalidates evidence even for parts that do not read that input.

#### Blockers
- Android emulator discovery was restored by registering the existing JDK for the macOS user. The debug app launched and displayed the demo library on a dedicated Android 15 emulator. Live Android pairing and the request fixture remain unverified. No live remote computer or Linux and Windows desktop UI verification. Accessibility and split view checks remain open.
- The iOS end-to-end script passed pairing, library, rebuild and handoff, then missed the permission button before the simulated turn ended. Separate paired iPhone and iPad checks passed. The stub now declares a measurable width for its ready case.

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

### 2026-12-17
- Implemented phase 2 independently of phase 1. Verified the measured mismatch and invalidation behavior. Reviewed mesh shells, referenced parts, in-flight changes, print profiles and legacy clients.

### 2026-12-17

- Researched the current engine, desktop, browser, mobile clients and share service. Mapped 22 ideas to 25 proposed phases. No product phase has run.
- Run extra passes automatically when relevant with a strict shared cap on the same provider. Rebuild arbitrary published designs on an isolated host. Two additional calls per turn is the initial proposed limit.
- Begin with synthetic mirrored photo pairs and a fake runner. Measure the ordinary spacer workflow before adding any interface.
- Before new sharing work, address unrelated project files in outgoing bundles. Phase 20 includes a regression gate that can be pulled forward independently.

## Files changed

- Phase 2 touched the engine spec, tool schemas, requirement evaluator, mesh rules, build storage, serve and MCP readers, phone verdicts, relay documentation, test fixtures, screenshots and these trackers.

## Architectural decisions

- Keep the local part function authoritative. Bind results to real builds. Isolate trials and all public execution.
- Keep everyday editing in the existing workbench. The desktop runner owns extra agent work. Developer tooling stays separate.

## Lessons learned

- Compare raw geometry before display rounding. The 48.101 mm override would otherwise appear within a 0.1 mm tolerance. Check the run against live inputs after the build returns from the worker.
