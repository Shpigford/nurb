# Show the Work Progress

## Status: Phase 4 - Not Started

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
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- [x] The part opens in its own tab as soon as the library's agent starts it. The library's turn goes on beside it: the part's chat shows what the agent is doing, with Stop.
- [x] A question asked before the first design is in the part's chat, and the answer given there reaches the agent with what was said in the library.
- [x] `library_story.py` copies the request and what the agent says into the part's chat, marked "From library chat".
- [x] `next_steps.py` picks up to three steps from the build. The desktop, iPhone, iPad and Android draw them.
- [x] Steps go when the person types or picks one, and stay gone.
- [x] History rows are named by what changed, with the revision number, smaller, under the name.
- [x] The part's spoken name in tabs, the library, history, the composer, the empty stage and the build notices.
- [x] Phones show the copied messages and the steps a phone can do.

#### Evidence
- Real Claude, "Make a tiny box, 30 mm wide, with a lid on a hinge that prints in place": the tab opened 5 s after sending, long before the first build. The part's chat ended with the answer, "Get the print file" and "Test the hinge", and its history row reads "Tiny box and lid with a print-in-place hinge".
- With another part open, the new part's tab joined the others and the person stayed where they were.
- After quitting and opening the app again, each message was there once.
- "Get the print file" opened the download choices. A part in two loose pieces offered "Fix this" first ([screenshot](screenshots/phase-2-fix-first.jpg)). The gearbox offered "Pull it apart" and "See it move", and both did it ([screenshot](screenshots/phase-2-assembly.jpg)).
- Width dragged from 40 to 52 and saved: the history row reads "Width 40 to 52" ([screenshot](screenshots/phase-2-history.jpg)).
- A message written in the part while the library's agent was still making it waited, then went out once that turn ended.
- iPhone and Android, paired with the same desktop, show "make a cable clip" marked "From library chat", and hand over the 3MF from the step ([screenshot](screenshots/phase-2-phones.jpg)). [iPad](screenshots/phase-2-ipad.jpg).

- A second agent with no context checked seven criteria with its own scripts and a rendered page, and all passed. It found that a request for a second part was copied to the first part as well. A third reviewed the change and found six bugs. All seven are fixed, with tests: history that would not open after a size changed from text to a number, a size card filed in another part's chat, an unrelated library reply showing in a part, a new part's request landing after its first version, words the part's agent never heard, and a resend that did not wait for the library.
- The Mac's screen locked before the last fixes could be seen in the app's own window. They were checked in Chrome, running the app's real page against the real engine with a scripted bridge: a queued library question stays out of the part, a turn that breaks off says why, and the chat follows its end.

#### Design
- References: [Etsy](https://mobbin.com/screens/df6afabd-a4dc-4dca-ace4-16e2e5d182de) for short answers under the last reply, [Zapier](https://mobbin.com/screens/42123c6a-683e-4108-9067-85f3055bc051) for steps that sit just above the box you type in, [GitBook](https://mobbin.com/screens/3ca28996-7b99-4add-af2f-c3ee8a8ceac4) for history rows that say what was done. No pill shapes: the buttons match the chat's own "Try one" buttons.
- Paper, nurb product design, page "75 · Show the work, phase 2: a part keeps its story": [chat](screenshots/phase-2-mock-chat.jpg), [history](screenshots/phase-2-mock-history.jpg), [phone](screenshots/phase-2-mock-phone.jpg).

#### Decisions Made
- Everything the agent says in the turn is copied, not only its last words. The person can watch the part being made in its own chat, and a turn that breaks off still leaves its story.
- A later library turn that changes the part is copied too.
- The engine picks the steps, so every client agrees. `say` is a request for the chat, and a step without it is something the client does. A client leaves out the ids it does not know.
- "Test the hinge" asks for a small test print, because a hinge printed in place has no motion preview until Phase 7. An assembly that records motion gets "See it move".
- A row with several edits is named by what its first edit was for. The later ones mostly correct it.
- A check that failed after a shared change is said in that part's own chat as well as on the project's Overview. "Still checking 1." stays on the Overview, and the part's page has its own line.
- The browser page shows the copied messages without next steps, because nobody can answer in its chat.

#### Blockers
- (none)

---

### Phase 3: A sketch first
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- [x] `sketch_part`: up to 40 shapes (box, plate, cylinder, ball, tube) with labels, repeats, and one hinge or slide. What moves is outlined once more where it ends up.
- [x] A bad list is refused in words the agent can act on: too many shapes, a missing size, a label nothing has, a size over 2 m.
- [x] `sketch.py` holds sketches in memory. `/ws` says a part has a new one, and the part carries it. It is never a revision.
- [x] The viewer draws it see-through with outlines and names, on the bed, where it can be turned at once.
- [x] `DesignWait.tsx` is gone. The stage is an empty bed, then the sketch, then the part, in one viewer. The bar says what the agent is doing.
- [x] The agent is told to sketch first: in the app's instructions, in what `create_project` answers, in the connect text and in the guide.
- [x] The first build fades in where the sketch was. The camera stays.
- [x] Stop or a failure takes the sketch away, and the stage says which it was.
- [x] A frame and a bar on the stage: "Claude is working" with Stop, then "Finished" for three seconds.
- [x] The same outline marks what is about to change on a part that has a design.
- [x] iPhone, iPad and Android show the sketch as the part's picture, in the library and on the part.
- [x] nurb.app: one line under "How it works".

#### Evidence
| Real Claude run, sent from the library chat | Sketch | First real shape |
|---|---|---|
| "A case for 8 AA batteries with a hinged lid that snaps shut" | 13.3 s | 161 s |
| "A wall hook for my headphones" | 5.6 s | 71 s |
| "A phone stand for my desk that folds flat" | 21.9 s | 134 s |
| "A soap dish with a drip tray that slides out" | 7.0 s | stopped on purpose |

- The battery box showed nothing for 6:23 before this plan. The same request in an earlier run of this phase had its sketch at 23.1 s.
- In that run Claude changed its plan from stacked to flat and sent a new sketch without being asked, at 117 s.
- The sketch was turned by a drag before the build in the battery run and the phone stand run. In the battery run the camera read the same to three decimals before and after, and again in two scripted runs in the app, one of them with a first build that failed. In the phone stand run it differed. The point the camera looks at had moved by 0.3 mm, which only a scroll over the window does, so somebody most likely touched it.
- Stop on the stage, 7 s into a real run: the sketch went, the stage said "Stopped before the first version", and the history is empty ([sketch](screenshots/phase-3-sketch.jpg), [stopped](screenshots/phase-3-stopped.jpg)).
- "Add a small shelf for earbuds" on the finished hook: the shelf was outlined on the part before the change landed, and went when it did ([screenshot](screenshots/phase-3-change.jpg)).
- [Built](screenshots/phase-3-built.jpg), [finished](screenshots/phase-3-finished.jpg), [iPhone and Android](screenshots/phase-3-phones.jpg), [iPad](screenshots/phase-3-ipad.jpg), all from the same runs.
- A second agent with no context checked ten criteria with its own scripts, a real browser and the compiled phone code. Nine passed. The tenth, Measure, failed on the M key because its browser tool kept the key pressed until after the build. One real press does nothing while there is only a sketch, in a browser and in a test. It also found that a slide of 1e300 mm broke the phone's picture, which is now refused.
- Not fixed: renaming a part drops the outline on it, because a rename makes a new version.
- A third agent reviewed the change and found six bugs, all fixed: a failed first build stayed hidden behind its sketch, a part opened with a sketch up lost the view the person had left, an old "stopped" hid a later sketch, one chat's stop took another part's sketch, an outline by an agent outside the app could stay for good, and an infinite number passed the size check.

#### Design
- References: [Rive](https://mobbin.com/screens/a21ef588-6033-4665-b4dc-c734fdac0220) for a frame that says the canvas is in a mode, with one button to leave it, and [Lindy](https://mobbin.com/screens/9f4affd5-f387-4149-860e-95c83f9bbba5) for saying the current step on an empty stage, without its jokes.
- Blue is what is planned and orange is what is made, on every platform.
- Paper, nurb product design, page "76 · Show the work, phase 3: a sketch first": [the four states](screenshots/phase-3-mock.jpg).

#### Decisions Made
- `/ws` carries a nudge, not the shapes. The page reads the part again, so a page opened later sees the sketch too.
- A sketch belongs to the message its agent is answering. The app names that message when the turn ends, and only that turn's sketches go.
- A turn that finishes with only a sketch has asked something, so the sketch stays for the answer.
- While there is no shape there is no sizes panel and no Download, also when the first write is in but has not built.
- An outline on a finished part goes after 15 minutes if no turn is known to end, because an agent outside the app never says that it gave up.
- The moving nozzle and the jokes on the old waiting screen are gone. The stage shows the part instead.
- The website line is live before the release that has the feature.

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

### 2026-12-22, Phase 3
- Built and verified Phase 3.
- For Phase 4: `drawSketch` in `ViewerIsland.tsx` draws see-through shapes over a part in its own coordinates, and `sketchGroup(sketch, true)` has colors that read on orange. A drag preview can use both.
- For Phase 5: the bar that says who is working sits top center on the stage. "Rebuilding" and the notices move below it while it is up (`low`).
- For Phase 7 and 8: `StageWorking` takes `doing`, the words beside the agent's name. Phase 8 can say what is being checked there.
- A hidden or covered app window pauses drawing. Uncover it before a screenshot.

### 2026-12-22, Phase 2
- Built and verified Phase 2.
- For Phase 3: a part exists as a draft from the moment the library's agent calls `create_project`, so a sketch has a tab and a stage to land on. `designer` in `App.tsx` already names the library's agent there, and the library's running turn reaches the part's chat through `librarySide` in `turns.ts`. Stop there stops the library's turn.
- For Phase 7: give `print_in_place` a motion track and `next_steps.py` offers "See it move" by itself, in place of "Test the hinge".
- For Phase 9: "Get the print file" opens the download menu through `ExportMenu`'s `open` handle.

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

Phase 2: `engine/src/nurb/` `library_story.py`, `next_steps.py`, `serve.py`, `mcp_server.py`, `db.py`, `edit.py`, `family.py`; `desktop/src-tauri/src/` `turns.rs`, `turns/photos.rs`, `acp.rs`, `phone/ops.rs`, `phone/chat.rs`; `desktop/src/` `App.tsx`, `Chat.tsx`, `LibraryChat.tsx`, `turns.ts`, `tabs.ts`; `packages/workbench/src/` `nextSteps.tsx`, `History.tsx`, `MotionBar.tsx`, `PartView.tsx`; `packages/ui/src/panels/ExportMenu.tsx`; `ios/`, `android/`, `relay/PROTOCOL.md`.

Phase 3: `engine/src/nurb/` `sketch.py`, `mcp_server.py`, `serve.py`, `tools.json`, `guide.py`, `library_story.py`; `packages/ui/src/` `viewer/sketch.ts`, `viewer/ViewerIsland.tsx`, `layout/StageWorking.tsx`, `StageBuilding.tsx`, `BuildFailed.tsx`; `packages/workbench/src/` `PartView.tsx`, `api.ts`, `live.ts`, `DesignWait.tsx` (removed); `desktop/src/` `App.tsx`, `turns.ts`, `chatItems.ts`; `desktop/src-tauri/src/` `turns.rs`, `acp.rs`, `phone/ops.rs`; `ios/`, `android/`, `relay/PROTOCOL.md`, `site/index.html`.

## Architectural Decisions
- The sibling cache compares file contents, not times, because `materialize` rewrites the folder on every build on purpose.
- A sketch is never a revision and never reaches the kernel.
- A timeout saves and says so. Only a real failure refuses.

## Lessons Learned
- **Look at an outline on the real part.** Lines that read well on the empty bed sank into dark orange. Only a screenshot of a real change showed it.
- **A real agent finds what a stand-in cannot.** Only Claude's long reply showed that the chat stopped following its own end, which left the next steps out of sight.
- **Copy a message under an id made from the original.** Every retry, restart and second write then finds the copy that is already there.
- **A cache that starts hitting needs every input in its key.** While it never hit, nobody noticed that saved hardware, the default nozzle and the plate's wall width also shape a sibling.
- **Measure the fix, not the idea.** Asking whether two solids overlap took 4 ms and still left 16 s, because touching parts do overlap by a hair.
- **Test a speed idea before planning it.** Joining all hinge steps in one call looked obvious and was about 4 times slower.
- **Read past the first match.** One audit said nurb caches siblings and one said it doesn't. The code has a cache that never hits.
- **Measure the build and its checks apart.** The refused design built in 2.1 s. One rule took the other 60.
