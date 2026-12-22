# Show the Work Progress

## Status: Phase 1 - Not Started

## Quick Reference
- Research: `docs/show-the-work/RESEARCH.md`
- Implementation: `docs/show-the-work/IMPLEMENTATION.md`
- Fixture: `docs/show-the-work/battery_box.py`, the design nurb refused

---

## Phase Progress

### Phase 1: Good designs show up right away
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- (none)

---

### Phase 2: A part keeps its story
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- (none)

---

### Phase 3: A sketch first
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- (none)

---

### Phase 4: Sizes answer at once
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- (none)

---

### Checkpoint: the hand edit trial
**Status:** Not Started, runs after Phase 4

#### Results
- (none yet)

---

### Phase 5: A calmer part page
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- The mockups need a yes before any code

---

### Phase 6: A better look at the part
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- (none)

---

### Phase 7: Motion and measuring
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- (none)

---

### Checkpoint: is Try it still worth it?
**Status:** Not Started, asked after Phase 7 is released

#### What people said
- (none yet)

---

### Phase 8: The agent shows its checks
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- Needs Phases 6 and 7

---

### Phase 9: One print view
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- (none)

---

### Phase 10: Hand edits
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- Needs the hand edit trial to pass, and Phase 5

---

### Phase 11: Try it
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- Needs a yes at the checkpoint after Phase 7

---

## Session Log

### 2026-12-22
- Audited 3D Builds with three models, checked the claims that disagreed, and audited the interface of both apps.
- Wrote RESEARCH.md, IMPLEMENTATION.md and this file. No nurb code changed yet.
- Stress tests left out for now, by the owner's decision.
- Hand edits cut to two actions behind a 20-part trial. Try it moved behind a checkpoint after Phase 7.
- For the next session: start with Phase 1. Save `battery_box.py` through `write_part_source` with a plan of two bodies and no overhang to see the refusal.

---

## Files Changed
(Updated as implementation progresses)

## Architectural Decisions
- The sibling cache compares file contents, not times, because `materialize` rewrites the folder on every build on purpose.
- A sketch is never a revision and never reaches the kernel.
- A timeout saves and says so. Only a real failure refuses.

## Lessons Learned
- **Test a speed idea before planning it.** Joining all hinge steps in one call looked obvious and was about 4 times slower.
- **Read past the first match.** One audit said nurb caches siblings and one said it doesn't. The code has a cache that never hits.
- **Measure the build and its checks apart.** The refused design built in 2.1 s. One rule took the other 60.
