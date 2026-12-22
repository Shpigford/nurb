# Show the Work Progress

## Status: Phase 2 - Not Started

## Quick Reference
- Research: `docs/show-the-work/RESEARCH.md`
- Implementation: `docs/show-the-work/IMPLEMENTATION.md`
- Fixture: `docs/show-the-work/battery_box.py`, the design nurb refused

---

## Phase Progress

### Phase 1: Good designs show up right away
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- [x] `objects.interference` asks manifold3d where the part and the object overlap, and measures depth only at points there. Scans that do not close keep the old path.
- [x] `compare.depths` gives the same distances as `compare.nearest` without splitting the whole mesh first. The overlap answer alone was not enough: a battery touches its cradle by 0.009 mm³, so the depth step still ran and still took 2.3 s each.
- [x] `trials.guard_sources` saves on a timeout and returns the parts it could not check. A miss still refuses.
- [x] The same for shared edits, restores and going back to a message.
- [x] `unfinished_checks`, a small local table, holds what a save still owes. The background builder works through it, once per save. A saved size that fails afterwards is said in the chat.
- [x] "Still checking sizes" on the part page, from `checking_sizes` on the part.
- [x] `assembly._stamp` reads file contents, plus the hardware saved in Settings, which feeds insert pockets from outside the project.
- [x] A comparison the agent settled itself is hidden in the app's chat and in the browser's transcript.
- [x] `design-choices.md` and the tool's description say `compare_designs` is for a choice the person will make.
- [x] Looked for earlier timeouts. See Evidence.

#### Evidence
| Measure, `battery_box.py` | Before | After |
|---|---|---|
| `objects.interference`, 8 batteries | 62.7 s, no findings | 0.36 s, no findings |
| `write_part_source` with a plan of two bodies and no overhang | refused at 30.0 s | saved and checked in 7.2 s, cold start included |

| Measure, gearbox example, `turn` moved | Before | After |
|---|---|---|
| Building the shape | 1,071 to 1,268 ms, all four siblings rebuilt | 3 to 4 ms, no sibling rebuilt |
| Findings, stats and inspect report | | identical to before |

- In the app: a slider move on the gearbox took 638 ms to build the shape before reuse and 4 ms after. The whole round trip still takes about 4.5 s, down from 6.1, because the motion sweep is nearly all of it.
- In the app: a part made to build for 38 s saved after the 30 s check gave up, showed "Still checking sizes" over the last shape, and dropped the line when the build landed.
- In the app: a chat where the agent compared two designs and then saved one shows no card. A real Claude turn that offered two designs and stopped shows both, with their buttons.
- A second agent with no context checked the engine criteria with its own scripts, and all seven passed. A third reviewed the change and found four bugs, all fixed with tests: sibling reuse ignored the printer's nozzle, a refused write hid the choice card, a locked database could leave the line on, and going back in the chat could blame a shared change that never happened.
- Overlap answers match the old path on 12 shapes: touching, 0.3, 0.6 and 2 mm cuts, a corner, a thin plate, an object fully inside, two bodies and an open scan.
- Crash reports hold no size-check timeouts in 90 days, because a refusal is never sent as one. The owner's own library holds one stored refusal, on saving a size preset, among 111 plans. So how common this is for other people stays unknown.

#### Decisions Made
- A timed-out build while a check is owed does not replace the last good shape on the page. The page shows that shape and says it is still checking.
- The check is retried once in the background with the full build limit. If that also runs out, the part shows the ordinary build error.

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

### 2026-12-22, Phase 1
- Built and verified Phase 1.
- For Phase 2: `family.finish` and the "Still checking" count write to the project's chat, so they are messages the part's story has to place.
- For Phase 4: the gearbox's motion sweep is now what a slider waits on, about 4 s a move. An object the part truly cuts still costs about 2 s to measure, 15.5 s when all eight batteries cut.
- For Phase 4: `trials.check`, behind Save as default and saved sizes, still refuses on a timeout. It was not in this phase's tasks, and the one stored refusal found was there.

### 2026-12-22
- Audited 3D Builds with three models, checked the claims that disagreed, and audited the interface of both apps.
- Wrote RESEARCH.md, IMPLEMENTATION.md and this file. No nurb code changed yet.
- Stress tests left out for now, by the owner's decision.
- Hand edits cut to two actions behind a 20-part trial. Try it moved behind a checkpoint after Phase 7.
- For the next session: start with Phase 1. Save `battery_box.py` through `write_part_source` with a plan of two bodies and no overhang to see the refusal.

---

## Files Changed
Phase 1: `engine/src/nurb/` `objects.py`, `compare.py`, `trials.py`, `family.py`, `mcp_server.py`, `serve.py`, `engine_run.py`, `assembly.py`, `db.py`, `tools.json`, `topics/design-choices.md`; `packages/ui/src/` `DesignsCard.tsx`, `layout/StageBuilding.tsx`; `packages/workbench/src/` `PartView.tsx`, `Transcript.tsx`; `desktop/src/Chat.tsx`.

## Architectural Decisions
- The sibling cache compares file contents, not times, because `materialize` rewrites the folder on every build on purpose.
- A sketch is never a revision and never reaches the kernel.
- A timeout saves and says so. Only a real failure refuses.

## Lessons Learned
- **A cache that starts hitting needs every input in its key.** While it never hit, nobody noticed that saved hardware, the default nozzle and the plate's wall width also shape a sibling.
- **Measure the fix, not the idea.** Asking whether two solids overlap took 4 ms and still left 16 s, because touching parts do overlap by a hair.
- **Test a speed idea before planning it.** Joining all hinge steps in one call looked obvious and was about 4 times slower.
- **Read past the first match.** One audit said nurb caches siblings and one said it doesn't. The code has a cache that never hits.
- **Measure the build and its checks apart.** The refused design built in 2.1 s. One rule took the other 60.
