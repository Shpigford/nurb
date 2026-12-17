# Better prints progress

## Status: Phase 1 - Not Started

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

- Researched the current engine, desktop, browser, mobile clients and share service. Mapped 22 ideas to 25 proposed phases. No product phase has run.
- Run extra passes automatically when relevant with a strict shared cap on the same provider. Rebuild arbitrary published designs on an isolated host. Two additional calls per turn is the initial proposed limit.
- Begin with synthetic mirrored photo pairs and a fake runner. Measure the ordinary spacer workflow before adding any interface.
- Before new sharing work, address unrelated project files in outgoing bundles. Phase 20 includes a regression gate that can be pulled forward independently.

## Files changed

- Planning only. `RESEARCH.md`, `IMPLEMENTATION.md` and `PROGRESS.md` in this directory.

## Architectural decisions

- Keep the local part function authoritative. Bind results to real builds. Isolate trials and all public execution.
- Keep everyday editing in the existing workbench. The desktop runner owns extra agent work. Developer tooling stays separate.

## Lessons learned

- Add one entry per confirmed implementation lesson, with evidence and the reason it matters.
