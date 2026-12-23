# Show the Work Progress

## Status: Completed. Every planned phase is built and the list at the end of IMPLEMENTATION.md is done, except the release itself. See The end list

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
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- [x] A held size draws where it is going: the part's outline, the inside walls or the hole, see-through and in blue, with the number. The build waits for the release.
- [x] Where nothing proves what a size moves, the stage shows the number and "Let go to see the new shape".
- [x] A stored run is used again when everything the build reads matches, across restarts too.
- [x] Hinge clearances are kept in the build worker, at most 64, keyed by the numbers the outline is drawn from.
- [x] `polish()` remembers which edges landed for a body that is the same to the byte. Without it snap catch took 0.68 s.
- [x] A `shape` event carries the geometry before the checks. The page says "Checking for problems" until they arrive, and judges nothing before that.
- [x] The page loads that geometry without reading the project again.
- [x] Size handles are on by default, and stay whole at the edge of the stage.

#### Evidence
| From letting go to new geometry, engine | Before | After | Same value again |
|---|---|---|---|
| Battery box, snap catch | 2,271 to 2,398 ms | 485 to 499 ms | 3 ms, 14 ms with its checks |
| Battery box, wall | 1,970 to 2,398 ms | 692 to 715 ms | 2 ms, 3 ms with its checks |
| Gridfinity shelf | 602 to 640 ms | 380 to 389 ms | 3 ms, 4 ms with its checks |
| Hinged box | 2,193 to 2,323 ms | 1,827 to 1,863 ms | 1 ms, 2 ms with its checks |

- The Mac was busy, more so for the "before" runs (load 22, then 5, on 16 cores), so part of the gain on new values is the quieter machine. The uncached battery box build alone went from 1.7 to 1.3 s between the two.
- The hinged box gains little, because its sliders change the hinge itself.
- Gearbox `turn`, on the page: the new shape at 413 ms and its motion check at 4.2 s. Before, nothing showed for about 4.5 s.
- In the app, from letting go to the shape on the stage: snap catch 555 to 579 ms, a value built before 48 to 54 ms, gearbox `turn` 436 to 512 ms, a plain tray 34 to 86 ms. The first build after opening the app has no hinge stored yet and took 1.6 s.
- [The outline in the app](screenshots/phase-4-preview.jpg), [the walls](screenshots/phase-4-wall.jpg), [the number alone](screenshots/phase-4-number.jpg), [checks still running](screenshots/phase-4-checking.jpg).
- A second agent with no context checked all eleven criteria with its own scripts and a real browser, and all passed. It also found an outline drawn for a `rib_width` that only happened to equal the part's width, and that a hinge's second build listed its points in another order than its first, which could have made "use less filament" refuse a save. Both are fixed, with tests. Snap catch was under 600 ms in 34 of its 35 runs, with one at 645 ms.
- The full check passed: 2,709 engine tests, 302 Rust tests, 393 for the UI package and 286 for the workbench. The Mac's screen locked before the last two fixes, so those were seen in Chrome on the real engine and not in the app's own window.
- A third agent reviewed the change and found five bugs, all fixed with tests: a slider let go on its old value after another build landed, a tag that left the part while it was held, stored builds that ignored fonts and files outside the project, `polish()` refusing a list of solids, and a printer change that brought the old shape back during checks.

#### Design
- References: [Rive](https://mobbin.com/screens/f0aeaceb-5b04-4aa4-b8aa-cb0799099ef6) for a blue outline over an orange shape, and [Fibery](https://mobbin.com/screens/23014d15-193a-45ae-808e-e8ab2d584c32) for a see-through blue body with a firm edge.
- Paper, nurb product design, page "77 · Show the work, phase 4: sizes answer at once": [the four moments](screenshots/phase-4-mock.jpg).

#### Decisions Made
- A rebuilt part is centered on the bed again and stands on it, so an outline needs no guess about which side moves.
- A size gets an outline only when it is the part's length along one axis. A round part's diameter is two, so it shows the number. A plain name such as `width` is believed until a build says otherwise. `rib_width` gets an outline only after a build has shown it moves that axis and nothing else. So a part whose `width` is really something else, and exactly as long as the part, can show one wrong outline, once.
- The number has "mm" only when the size is proven to move something. Anything else can be an angle.
- The view no longer turns a notch after a size changes, because the point is to compare.
- A stored run is copied under a new id rather than shown again, so history stays as it happened.
- Failed builds are never reused. Neither is a build that read an installed font or a file outside the project, because nothing says when those change.
- Fast second drags still wait for the first one's checks. Only the shape comes early.

#### Blockers
- (none)

---

### Checkpoint: the hand edit trial
**Status:** Completed. Passed at 16 of 20, exactly the bar. Read the repeats below before starting Phase 10

#### Rules, written before the run
- **The parts.** `engine/examples/` has 74 parts. The 6 fit test coupons are left out, because the plan asks for real parts. The other 68 are ordered by the sha256 of `hand-edits-trial:<folder>/<part>`, and the first ones that fit are taken: both parts marked `@assembly` and the first print-in-place part (the examples have only two assemblies, so it stands in for the third), then 6 that call `polish()` with folders taken in turn, then 11 more from 11 other folders. A part that fails stays in.
- **The click.** Picked by a random draw seeded with the part's name. The edge is an outside corner at least 5 mm long that turns 30 degrees or more, is not on the bed and has open space in front of it. Longer edges are likelier. The hole is a point on a flat face with room for a 3 mm hole and 1 mm around it. Larger faces are likelier. On an assembly, the draw picks one of its parts, and the edit goes into that part's own source.
- **The lines.** `round_edge(made, near=..., facing=..., radius=1.0)` and `add_hole(made, near=..., facing=..., diameter=3.0)`, placed just before the part returns, so after any `polish()`. `near` is written from the click: each number the part can name is nudged once, the part is rebuilt, and the spot's movement becomes a sum such as `0.5 * width - 4.3`. `facing` is the way the clicked faces point. At build time the line takes the nearest edge or face that points the same way, and refuses when that is more than 0.5 mm off and not clearly the only candidate. The hole goes through the first wall it meets. If 1 mm will not round, 0.5 mm is tried once.
- **The size changes.** Every number is raised by 50% and ranked by how much the outside of the part changes. The first is the large change, at 50%. The second is the small one, at 10%. Counts go up by at least one. If the part without edits refuses a change or gains a failed check from it, the next of -33%, +25%, -20% is used. Each part is built four times with both edits: original, large, small, and both.
- **What counts.** A part passes only if all four builds work, both edits are in the right place in each, and no check fails that does not also fail without the edits.
- **The right place is measured without the lines.** The clicked edge and face are followed through the part without edits, in small steps of the size, so nothing jumps. The rounded edge must be cut away along its whole length. The hole must start on the followed face, go straight in, and sit between "same distance from one side" and "same distance from the other". A count has no small steps, so those are also judged by eye. Every part's pictures are looked at.
- **No tuning on the 20.** The method was built and tried only on the 48 parts that were not picked, and then frozen. The 20 were built once without edits, to see that they load.
- **A control.** The same clicks are run with a line that knows only the clicked coordinates and never refuses, to show that the judging catches a wrong place.

The parts: `gearbox/gearbox`, `chains/cable_chain_running`, `hinges/hinged_box`; `notch/bin_small_parts`, `bearings/bearing_block`, `enclosures/board_case`, `feet/desk_tray`, `notch/holder_needle_files`, `notch/holder_filament_spool`; `printing/weighted_base`, `cables/desk_clip`, `springs/centering_mount`, `lamps/table_lamp_base`, `seals/sealed_cap`, `tags/qr_sign`, `snaps/jar_lid`, `threads/jar_lid`, `grips/pull_plate`, `wall/wall_cleat`, `gridfinity/baseplate`.

#### Results
**16 of 20 parts kept both edits. That passes the agreed bar, only just. The user decided to build Phase 10, with limits.** No edit in the scored run landed in a wrong place.

"Moved" is how far the clicked edge and the clicked face went in the largest change, in mm.

| Part | Edited piece | Small change | Large change | Edge moved | Face moved | Result |
|---|---|---|---|---|---|---|
| `gearbox/gearbox` | carrier | pin 5 to 5.5 | tooth size 1.5 to 2.25 | 10.2 | 1.2 | kept |
| `chains/cable_chain_running` | cable_chain | links 12 to 13 | height 10 to 15 | 2.5 | 13.5 | kept |
| `hinges/hinged_box` | | diameter 6 to 6.6 | size 25.4 to 38.1 | 16.0 | 9.0 | kept, rounded at 0.5 mm |
| `notch/bin_small_parts` | | bin depth 65 to 71.5 | brackets 3 to 5 | 25.2 | 0 | kept, see below |
| `bearings/bearing_block` | | base 6 to 6.6 | wall 3 to 4.5 | 0.6 | 1.4 | kept |
| `enclosures/board_case` | | standoff 6 to 6.6 | wall 2 to 3 | 1.2 | 0 | kept |
| `feet/desk_tray` | | depth 80 to 88 | width 120 to 180 | 30.0 | 30.0 | kept |
| `notch/holder_needle_files` | | height 28 to 30.8 | brackets 2 to 3 | 12.9 | 25.2 | kept, see below |
| `notch/holder_filament_spool` | | length 120 to 132 | height 65 to 97.5 | 16.3 | 32.6 | kept |
| `printing/weighted_base` | | height 16 to 17.6 | diameter 90 to 135 | 3.0 | 3.0 | kept |
| `cables/desk_clip` | | width 8 to 8.8 | cable 6 to 9 | 1.6 | 0.4 | kept |
| `lamps/table_lamp_base` | | height 90 to 99 | diameter 120 to 180 | 9.0 | 9.0 | **failed** at the small change: both edits in the right place, but the hole now runs 34 mm down inside the sloped wall and "floating" fails |
| `seals/sealed_cap` | | thickness 6.5 to 7.15 | diameter 64 to 96 | 0.7 | 0.7 | kept |
| `tags/qr_sign` | | thickness 3 to 3.3 | width 50 to 75 | 8.0 | 0.3 | kept, rounded at 0.5 mm |
| `snaps/jar_lid` | | wall 2 to 2.2 | diameter 60 to 90 | 1.7 | 1.7 | kept |
| `threads/jar_lid` | | neck 16 to 17.6 | diameter 60 to 90 | 3.6 | 1.7 | kept, but the draw picked the thread itself |
| `wall/wall_cleat` | | depth 8 to 8.8 | length 100 to 150 | 0.8 | 1.4 | kept |
| `springs/centering_mount` | | | | | | **failed**: no flat face has room for a 3 mm hole |
| `gridfinity/baseplate` | | | | | | **failed**: no flat face has room for a 3 mm hole |
| `grips/pull_plate` | | | | | | **failed**: the part is a mesh, so it has no edges or flat faces |

#### How far to trust it
**The placing is solid. The score is lucky.** Three more sets of random clicks on the same 20 parts, with nothing else changed, scored 14, 12 and 12. They were added after the scored run because it landed exactly on the bar. They don't replace it, but an ordinary set of clicks is likelier to miss 16 than to reach it.

| All four sets, 80 tries | Count |
|---|---|
| Kept both edits | 54 |
| No place to click: a mesh, a gear, or no room for the hole | 14 |
| Failed at the original size: the edge would not round, or a check failed at once | 4 |
| Worked at first, then refused after a size change, with a message | 3 |
| Worked at first, then failed a new check after a size change | 4 |
| Worked at first, then landed in a wrong place without a word | 1 |

- Of the 62 tries that worked at the original size, 54 (87%) survived the size changes. Most lost parts were lost before any size changed.
- **The one wrong place:** `cable_chain`, fourth set, height 10 to 15. The hole was on the right face, 0.2 mm outside the allowed range, because the link length does not follow the height in a straight line. No edit in any set landed on a wrong edge or a wrong face.
- **The control:** a line that knows only the clicked coordinates scored 10 of 20 and put an edit in a wrong place on 4 parts. The judging caught all 4, so it can see this kind of mistake.
- **Two passes depend on how a count is read.** When brackets are added, the hole in `bin_small_parts` stays in the second channel, which was the middle one, and the hole in `holder_needle_files` stays in the last channel. Both keep their distance from one end, which the rules allow. A person could have meant the middle. If either is refused, the score drops below the bar.
- **One flaw in the judging was fixed.** It counted one hole as two when the hole grazed an opening. All sets were run again. The scored run was 16 both times, with the same lines and the same results. The third set went from 11 to 12.
- On the 48 parts used to build the method, 32 kept both edits. One of them, `springs/return_knob`, never finished and was stopped.
- Not covered: whether an edit survives the agent rewriting the part, and whether an edit makes sense. nurb's checks said nothing about a rounded jar thread or a hole through a sealed cap.

#### What Phase 10 should take from it
- **Write the spot as a sum of the part's own numbers.** This is what made the edits hold. It costs one rebuild for each number, about 1 second for most parts and 10 for the hinged box.
- **Put the line after `polish()`,** just before the return. All 6 polished parts kept both edits, and `polish()` does not search again.
- **Refuse instead of guessing.** 0.5 mm from the expected spot, and the same facing, was enough to keep every edit off the wrong edge and face. A refusal must name the edit and offer the agent.
- **Say no at the click.** Don't offer the edits on a mesh, on an edge that will not round, or where the hole has no room. That is where most tries were lost.
- **Test the edit before saving it.** Build the part once with a changed size and run the checks. That would have warned about the lamp base.
- **Ask about counts.** When a part repeats a feature, ask whether the edit belongs to this one, the last one or all of them.
- **Edits on an assembly go into the clicked part's own source.** That worked on both assemblies.
- Keep the person's edits out of threads and other fits, or warn.

The trial scripts are not in the repo.

---

### Phase 5: A calmer part page
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- [x] Mockups for a plain part, an assembly and an empty part, approved with the sizes on the right.
- [x] The 3D view fills the window and the panels float over it. The part is centered and framed in the space they leave, and moves over when one opens or closes, unless the person has moved the view.
- [x] The sizes start folded to a button that says how many there are, or how many are unsaved, in the accent color. Opening them is remembered. The chat starts open and folds to a button that counts new replies, which is remembered too.
- [x] Dimensions, slicing, copies and Download have a card of their own, which stays when the sizes fold and then also says what is wrong with the part.
- [x] A tool shows only when the part can use it. Its controls take the bar's place, and Done or Escape puts the part back.
- [x] Clicking or right-clicking a piece outlines it and opens its name with Change, Show only this, Hide and Open this part. A hidden piece leaves "1 piece hidden" with Show all.
- [x] Unsaved sizes are a plain row with Reset, Save as default and Save as variant.
- [x] Sentence case across the page, the library, settings and dialogs.
- [x] "Print several copies" is in the print card and "Compare a print" is in History.

#### Evidence
- At 1280 x 800 with both panels open on the battery box, panels cover 41.6% of the window and 58.4% is clear. The space between the chat and the sizes, under the header, is 700 x 732, which is 50.0% of the window. Before, the model had 36%.
- In the app: both panels open and folded, folds kept after a restart, a plain part, an assembly, an empty part, a pegboard part, every tool, light and dark, 1200 x 640, an old revision, the library and settings. Real Tab, Enter and Escape presses were checked in a browser, not in the app's window.
- The pieces strip and the working bar did share a spot. They are in one column now, seen with a real agent turn at 1200 x 640.
- With the sizes folded, seen in the app: an earlier install starts folded, a change from a size tag turns the button to "3 unsaved", Download writes the file, and opening the panel survives a restart. [As it opens](screenshots/phase-5-default.jpg), [with unsaved sizes](screenshots/phase-5-unsaved.jpg).
- UI package 396 tests, workbench 292, desktop 107, all passing.
- [Sizes open](screenshots/phase-5-plain.jpg), [a clicked piece](screenshots/phase-5-piece.jpg), [folded](screenshots/phase-5-folded.jpg), [section cut](screenshots/phase-5-section.jpg), [dark](screenshots/phase-5-dark.jpg), [empty part](screenshots/phase-5-empty.jpg), [smallest window](screenshots/phase-5-smallest.jpg), [an agent working](screenshots/phase-5-working.jpg).
- A second agent with no context checked the criteria in a browser. Two failed: Escape needed two presses after a click on a piece in a tool, and the bar went under the print card with only the sizes folded. Hang shows only where there is a chat to ask, which the browser page lacks, so it was seen in the app. A third agent reviewed the code. Every bug they found is fixed except the ones under Known gaps.

#### Design
- Paper, nurb product design, page "78 · Show the work, phase 5: a calmer part page": [four of the mockups](screenshots/phase-5-mock.jpg).

#### Decisions Made
- The sizes start folded, for new and existing users. The user asked for this after the mockups: they make changes in the chat, and ten sliders for a 1 mm change took a large part of the screen. The follow-up below replaced the sliders.
- Instructions for a part on its own moved to the print card, so folding the sizes does not hide it.
- One tool is on at a time, so starting Measure closes a section cut. Hang now needs a part with a board mount. Any other part can still ask in the chat.
- Clicking a piece no longer opens it, because it hid the assembly on a stray click.
- Marks, labels and screws hide while any piece is hidden, because nothing says which piece they sit on. Showing a problem brings every piece back.
- "Print several copies" stays on assemblies, as before. The mockup left it out.

#### Follow-up: chat first
- 2026-12-22: the user picked design A from the mockups on Paper page "79 · Chat-first part page", with size tags hidden until the sizes are opened. nurb records no usage data, so this rests on the user's own experience.
- The rule is `splitParams` in `packages/ui/src/panels/paramsState.ts`. A setting in a `Group` stays in its group unless it is also `Main`, so a part that groups 12 settings does not put them all in the card.
- Of 82 example and starter parts, 53 have at least one choice, and one wrote its dimensions as whole numbers.
- Number boxes have no stops, so a wall no longer marks whole lines for the nozzle, and a size no longer marks the project's measurements. Shared project settings and print copies kept their sliders then, and have number boxes now.
- A size's unit is mm unless its name says angle, ratio or similar.
- The agent's guide says choices, sizes and number boxes. The build result's `sliders` is now `settings`.
- Seen in the app: a Gridfinity bin, a ten-size part, a part with no choices, an assembly, a part with groups, changing and saving a choice, changing a size, a build that fails, a click on a hole, an old revision, dark, and 1200 x 640. A reviewer with no context found nine problems. Eight are fixed, and the ninth is website wording that waits for a release.
- Different from the mockups: a part with only choices has a "More" row, for its notes and Suggest colors. The card has its own column, because over the stage it covered the corner of a wide part.
- The user then dropped the one exception, a tag on a clicked hole: "changing the width isn't something that I think a user's going to do that often", because the size is settled in the chat. Size tags and drag handles come only from opening the sizes. With them open, a click on a hole or a face goes to its number box in the card.
- For Phase 7: a selected feature goes to the chat as context, and no size control appears on the model. `hole_controls` and `face_controls` in the build already say which setting drives a hole or a face, and `onFeature` on `ViewerIsland` reports the click. `SizeTag` is only for the sizes row.
- For Phase 10: a new edit's size written as a float lands behind the sizes row by itself.
- [The card](screenshots/chat-first-card.jpg), [ten sizes](screenshots/chat-first-closed.jpg), [opened](screenshots/chat-first-open.jpg), [no choices](screenshots/chat-first-none.jpg), [smallest window, dark](screenshots/chat-first-small.jpg).

#### Known gaps
- Hide and Show only this need a pointer. No key picks a piece.
- The window no longer drags by the ground between panels where the 3D view fills it. The header and the air around it drag it.
- The words the print card adds after a failed build are covered by a test and were not seen in the app.

#### Blockers
- (none)

---

### Phase 6: A better look at the part
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- [x] A soft room, one lamp overhead and a shadow on the bed, in `viewer/light.ts`. The tone curve is three's neutral one, which leaves a color alone until it is nearly white.
- [x] A chosen color is drawn as chosen. The old trick of dimming it to 40% is gone, because the light no longer burns it out.
- [x] Edges are 1.15 CSS pixels wide on every screen, in the body's own color, darker.
- [x] The section cut has hatching in each body's color, a ghost of the half it took, the position in mm to read or type, Flip, and an arrow on the cut to drag.
- [x] See-through, at the top of the View menu.
- [x] Each different piece of an assembly has its own color, and copies share one. The bodies of a print-in-place part do too. Any color somebody chose turns this off for the whole part.
- [x] What a part holds is sage, a color no body gets.
- [x] `save_view` and `delete_view` for the agent, up to three views a part. The person can save up to twelve in all. They are at the top of the camera menu.
- [x] Profiled an 84-piece assembly and a scan with 1.3 million triangles. No frames were missed, so nothing lowers the quality.
- [x] The share page has the same light, colors, edges and shadow.

#### Evidence
- [Before and after, light](screenshots/phase-6-before-after.jpg), [dark](screenshots/phase-6-before-after-dark.jpg), the same parts from the same view in the app.

| Turning the part, 2880 x 1800, full window | Before, drawing | After, drawing | Between frames, before | After |
|---|---|---|---|---|
| Battery box | 2 ms, 3 at worst | 4 ms, 5 at worst | 17 ms | 17 ms, 18 at worst |
| Gearbox | 2 ms, 3 | 3 ms, 3 | 17 ms | 17 ms, 17 |
| Rack, 84 pieces | 3 ms, 4 | 7 ms, 9 | 17 ms | 17 ms, 17 |
| Scan, 1.3 million triangles | 5 ms, 6 | 8 ms, 9 | 17 ms, 23 | 17 ms, 20 |

- "At worst" is the 95th percentile of 87 frames. The screen shows a frame every 17 ms, so nothing is missed. With the shadow drawn again on every frame, as a moving hinge does, the rack stays at 7 ms and 8 at worst, and the scan at 7 and 8.
- A chosen color against its swatch, on a face that looks up, in OKLab: green 0.023, yellow 0.003, black 0.004, white 0.030 ([side by side](screenshots/phase-6-swatch.jpg)).
- The 3MF of the battery box, a four-color block and the gearbox is the same as main's, byte for byte, apart from its random ids.
- A real ChatGPT turn, "Make the snap latch catch 0.7 mm deep instead of 0.6", saved a view named "Latch" and said so in its answer. Two earlier turns did not, with only the tool's description to go on, so a line in the connect text and a note on the build result now ask for it. That is one success after the change, so it may not happen every time.
- In the app: [section](screenshots/phase-6-section.jpg), [see-through](screenshots/phase-6-see-through.jpg), [saved views](screenshots/phase-6-views.jpg), [smallest window](screenshots/phase-6-smallest.jpg), [an agent's sketch over a see-through part](screenshots/phase-6-sketch.jpg). In a browser: [the share page](screenshots/phase-6-share.jpg), run from the real page code on a local server, and the outline of a dragged size in both themes.
- A second agent with no context checked eleven of the twelve criteria in a browser, and all passed. Smooth turning is the table above. A third reviewed the code and found four bugs, all fixed with tests: a view saved on one computer was lost when the part changed on another, the camera flew through the part on its way to a view behind it, a drag was ignored until that move ended, and going from Pull apart to Section measured the cut on the pulled-apart pieces.

#### Design
- References: [Bonsai](https://mobbin.com/screens/b8fbf6ce-2dc7-4034-bf4a-e6ea622a9bc7) for saving the current view from the same menu that lists the views, and [Dropbox](https://mobbin.com/screens/b19834bf-22c7-41a4-9aff-88b7d7498e17) for Flip as a plain word beside the other controls. Mobbin has nothing close to a section cut in 3D.
- Paper, nurb product design, page "80 · Show the work, phase 6: a better look at the part": the section bar, the camera menu, naming a view, the View menu and the colors ([mockup](screenshots/phase-6-mock.jpg)).

#### Decisions Made
- The light is set by measuring, not by eye. A face that looks up is within 0.04 of its swatch in OKLab for green, yellow, black and white. Nurb's own rule calls two filaments the same under 0.08.
- The first color stays the brand orange. The others are cream, teal, plum, slate and tan. None is the blue of a plan, or the red or amber of a problem.
- The engine names each print-in-place body in the model file, `body-<number>-<tint>`, because it knows which bodies are alike. The phones do not know the name and draw it in the part's own orange, as before.
- The shadow is drawn again only when something on the bed changes, never while the part is turned.
- The position is measured from the part's low end: up from the bottom, from the left, or from the front.
- What a part holds is cut open too, but not hatched, because a scan is often not a closed shape.
- See-through belongs to one part and is off again after a restart. It is a way to look, not a setting.
- A view is kept in the part's own mm: a spot, a direction and how many mm the picture spans. It means the same in any window.
- The how-to for saved views is part of the feature-labels guide. A guide of its own needs a line on nurb.app/can-do, and that would announce the feature before a release has it.
- An agent cannot change or remove a view the person saved.
- Views are rows in a table of their own, like labels. As a list on the part, the newer computer's copy wiped the other's.

#### Known gaps
- A print-in-place part built before this phase stays in one color until it is built again. Any size change does that.
- The small pictures in the library, the parts strip and the share page's first frame are still orange. They come from the engine's own drawing code.
- The phones do not list saved views.

#### Blockers
- (none)

---

### Phase 7: Motion and measuring
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- [x] `add_hinge` remembers its axis, travel and where its knuckles are. `print_in_place` finds whose knuckles they are from the geometry, because a body loses its attributes to the next cut. `motion.swing` checks the whole travel and makes the track.
- [x] A handle on what moves: curved arrows on a hinge, straight ones on a slide, with the angle or distance beside it. It follows the piece's own path. No tool has to be on first.
- [x] Where pieces meet is marked on the path, on the slider and on the part. An overlap that is shallow, short and clear again after is a `catch`. Anything else is a jam, and the handle stops there. In an assembly, only a snap made with `snap_arm` or `snap_ring` counts as a catch.
- [x] Measure takes the face, edge, corner or hole under the pointer and lights it before the click. A hole or a post says its diameter at once. Two of anything give the smallest gap, and two round ones their centers.
- [x] The ruler button in the Section, Pull apart and Move bars measures with the part like that. A gap between pieces that are not where they were built says so.
- [x] The print card shows the size at the current position and the room needed to move.
- [x] A click on a face lights it and every one like it, and puts a chip in the chat box. The chip goes with the next message.
- [x] A newer size calls off the motion check of the one before.
- [x] The choices card no longer cuts off the ring round a custom color.

#### Evidence
| Measure | Result |
|---|---|
| Battery box, whole swing | 266 positions checked in 0.31 s, in a build of 1.3 s |
| Its latch | found without being told: 0.67 mm deep at about 178.6 degrees. The design asks for 0.6 plus a little for the lid's arc |
| Its room | 110.2 x 166 x 93.5 mm, within 0.2 mm of the exact solids turned every 2 degrees |
| Page's gap against the kernel's own distance | 120 random pairs of faces on three parts, 0.0023 mm off at worst |
| Gearbox, second quick drag | waits 0.03 s, was 4.76 s |

- In the app, on scratch data: [swinging](screenshots/phase-7-swing.jpg), [a picked cradle, with the real ChatGPT turn above it](screenshots/phase-7-pick.jpg), [cut, swung and measured at 1200 x 640 in dark](screenshots/phase-7-section-dark.jpg), [a blocked hatch, pieces pulled apart, a hole and the latch](screenshots/phase-7-marks.jpg). The app was driven by scripted pointer events. The same drags were made with a real mouse in a browser.
- The turn was "Make these 0.5 mm wider" with a cradle picked. The answer began "I’ll widen all 16 grooves by 0.5 mm", and it did.
- Turning the lid at full speed holds 60 frames a second: 17.3 ms at the 95th percentile.
- A second agent with no context reviewed the code and found five faults, all fixed with tests: a snap built or left buried in its mate passed, a new size could cancel a share or a download, a late cancel could hit the newest size, a latch measured deeper when the hinge ran at an angle, and one open shape in an assembly cost it every check.
- Pulled apart, the drawer set still says 34 x 44 x 20 mm.

#### Design
- References: [Krea](https://mobbin.com/screens/1afb1366-7b6c-4538-8d3e-ced25ade4b66) for handles that stand on the object itself, and [Hootsuite](https://mobbin.com/screens/f328bc16-c6ad-44ab-b8f7-8af798e40521) for context as a chip inside the chat box. Mobbin has nothing close to a hinge handle on a 3D part.
- Paper, nurb product design, page "81 · Show the work, phase 7: motion and measuring" ([mockup](screenshots/phase-7-mock.jpg)). The mockup is why Measure is an icon in the other bars: the section bar has no room for a word.

#### Decisions Made
- The handle only goes to positions that were checked. Nothing between them is shown.
- A step moves the far edge 1 mm, so a latch's bump cannot be stepped over.
- A jam in a print-in-place part is a warning, not a failure. `through` is 180 degrees by default and many parts never need all of it, so a failure would turn working parts red after an update.
- Nurb says how deep a latch overlaps, and says that how hard it pushes is not worked out.
- Faces come from the model on the page. The kernel gives each face corners of its own, so triangles that share a corner share a face, and no call to the engine is needed.
- A gap to a curve says "about" when the flat pieces it is drawn with could be off by more than 0.02 mm.
- A picked feature replaces the one before it. One alone is never sent as a message.
- A cut stays where it stands while a lid swings through it.

#### Known gaps
- A print-in-place part built before this phase shows no motion until it is built again. Any size change does that.
- A living hinge bends and does not turn, so it has no motion. It still offers "Test the hinge".
- The swing is checked between the printed bodies. What the part is shown with, such as the batteries, is not in it.
- A body no hinge holds, such as a captive peg, is left out of the swing, and the build says so.
- Lettering added to the result of `print_in_place` drops the motion. Added to a body first, it does not.
- In an assembly a click opens the piece menu, so its features are picked on the part's own page.

#### Blockers
- (none)

---

### Checkpoint: is Try it still worth it?
**Status:** Decided on 2026-12-22, left out for now. See Phase 11.

---

### Phase 8: The agent shows its checks
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- [x] `show`: one sentence of up to 120 characters, plus a spot, a piece, a cut, a position of something that moves, or a camera view. `showing.py` holds it against the build on screen first.
- [x] A mark on the spot with the sentence beside it. The camera glides there, a hinge swings there through the positions that were checked, and a cut opens toward the camera.
- [x] "Following Claude" with Stop following takes the place of the tools. Beside it is what the build itself found there, such as "Pushes past 0.77 mm at 179.3°", so a wrong sentence can be seen to be wrong.
- [x] Turning the view stops it for the rest of the turn. What was cut or swung stays until the person presses Put it back or the turn ends.
- [x] The agent hears about it when it connects, in the tool, in the feature-labels guide and in the result of a build with something that moves.
- [x] The same tool answers "where" and "how does it work".
- [x] The person's own camera, cut, swing, pulled-apart and hidden pieces are never touched. What is shown stands in for them and is taken away.

#### Evidence
Real turns in the app, on scratch data, none of them told to point at anything:

| Asked | Agent | What it showed |
|---|---|---|
| "Where does the latch catch when I close the lid, and does the lid clear the batteries?" | ChatGPT | two pointers: the latch, cut open with the lid shut, then the 0.8 mm over a battery ([picture](screenshots/phase-8-question.jpg)) |
| "Make the latch catch 0.1 mm deeper" | Claude | after the build, the latch at 179.3 degrees: "pushing 0.77 mm. Before, it was 0.67 mm." The build found 0.77 ([picture](screenshots/phase-8-edit-and-drag.jpg)) |
| "How does this gearbox work? Where does the drive go in?" | ChatGPT | the hex socket in the sun gear ([picture](screenshots/phase-8-gearbox-dark.jpg)) |

- Before the first turn a section cut was on, and before the third the pieces were pulled apart. After each, the camera, the cut plane and the pieces were back at the same numbers.
- In the second the model was dragged mid-turn: the camera stayed where the drag left it and Claude worked on. In the third Stop following was pressed: the view went back and ChatGPT finished its answer.
- The camera passed 23 places on its way to a spot, and with reduced motion on it jumped in one.
- Light and dark, and [the smallest window](screenshots/phase-8-smallest.jpg).
- A second agent with no context checked the criteria in a browser, all but the real turn, and they passed. It found six faults, all fixed with tests: a hinge that swung again each time the project was read, cuts refused because of a spot nobody had named, the camera moving under a hand that took the hinge, a view lost when more was shown on the way back to it, "You turned the view" ending by itself for an agent outside the app, and spots judged against the part as built and not as swung. The first and third were then tried again in the app.

#### Design
- Reference: [Zoom's whiteboard](https://mobbin.com/screens/5002c537-d98e-4596-a6f5-cfa3ee5c3919), a frame round the canvas and one line that says who is followed, with Stop beside it. Nothing on Mobbin points at a spot on a 3D part.
- Paper, nurb product design, page "82 · Show the work, phase 8: the agent shows its checks" ([mockup](screenshots/phase-8-mock.jpg)).

#### Decisions Made
- nurb refuses a pointer it can't stand behind: a spot more than 3 mm off the surface, a swing position the check never reached, a build that failed or is not of the part as it is now.
- nurb does not judge the sentence. It gives the agent what the build found, and shows the person the same.
- Each pointer stays up long enough to read, about 2.5 s plus 55 ms a letter. The last one finishes its time even when the answer is already there, so "after the turn" can be a few seconds late. A turn that is stopped takes its pointers along at once.
- A person who is measuring, labeling or dragging a size is not interrupted. The pointer waits until they are done.
- A pointer is about one build. Another build takes it away.
- Nothing is stored. A page that opens later has missed it, and the answer in the chat says the same thing.
- The how-to is in the feature-labels guide, because a guide of its own needs a line on nurb.app/can-do and would announce the feature early.

#### Known gaps
- An agent outside the app never says that its turn is over, so its pointers go when they have been read.
- A sentence about something nurb did not measure is the agent's word. The bar then shows only where the cut is, or nothing.
- A pointer to something on the far side of a wall can be hidden behind it when the agent picks a bad direction. The mark is drawn over the part, so it is still seen.

#### Blockers
- (none)

---

### Phase 9: One print view
**Status:** Completed
**Verified:** Yes, except for the slicer's own window. See Known gaps.

#### Tasks Completed
- [x] A Design and Print switch in the header of every part. It holds from one part of a project to the next, and through a look at an old revision.
- [x] Print shows the part on the chosen printer's bed. The time and weight name the slicer they came from. Until then the weight says "about" and "Rough weight, worked out from the shape", and there is no time.
- [x] Three groups: Print this (or these), You'll also need, Put it together.
- [x] The steps one at a time in the app, from the same plan the PDF is drawn from.
- [x] Change side: click a flat side on the outside and it goes on the bed. The support note, the checks, the slicer's numbers and every print file follow.
- [x] One color per plate, for an assembly whose pieces are each in one color, with a file for each.
- [x] A short "How to print" after the file is out, in the words of that slicer.
- [x] Open in slicer is the main button when a slicer is installed. The file types are behind the arrow.
- [x] Copies are a stepper here. Slicing, copies, hardware, instructions and the download are gone from their old places, and "Fill with one part" on a project's print plate opens that part's Print view.
- [x] From Phase 7: the hinge's angle goes under the handle when there is no room over it.

#### Evidence
| Check | Result |
|---|---|
| 12 untouched example parts, 3MF and STL against main's | the same, but for random ids Bambu Studio writes into each 3MF |
| Battery box turned on its side, the 3MF read back | stands on z = 0, 110.2 mm tall, tree supports on, P1S named |
| The same file through Bambu Studio's command line | accepted, drawn in its new position, 3 h 19 min and 98 g. As designed: 1 h 56 min and 79 g |
| Two color box | on one plate 1 h 10 min and 35 g, one color per plate 45 min and 26 g, because nothing is purged |
| Rough weight against Bambu Studio, 13 parts | 7% under to 28% over. The small ones are the furthest off |
| Full check | 2,795 engine tests, 320 workbench, 449 UI, 302 desktop, all passing |
| Steps on the page against the PDF | the same pages, by a test and by an agent that read both |

- In the app, on a scratch library: [the bed](screenshots/phase-9-print.jpg), [on another side](screenshots/phase-9-side.jpg), [one color per plate](screenshots/phase-9-colors.jpg), [a step, dark](screenshots/phase-9-steps-dark.jpg), [two sets, dark](screenshots/phase-9-copies-dark.jpg), [a filled plate](screenshots/phase-9-fill.jpg), [the smallest window](screenshots/phase-9-smallest.jpg).
- A second agent with no context checked the criteria in a browser. Nine passed, and one passed on the files and failed on the screen: plate 2 of a color split showed plate 1's piece. "Open in slicer" was checked in code there, and pressed once in the app. Everything it found is fixed except choosing a side by keyboard.
- A third agent reviewed the code and found eight faults, two of them serious: no Print view for any mesh part, and no supports for a mesh part that was turned. All are fixed.

#### Design
- References: [Superhuman's order summary](https://mobbin.com/screens/011cc384-3592-4518-8ab5-9b9aedc36413) for a stepper among plain rows over one total, and [Webflow](https://mobbin.com/screens/4795be46-14b0-4557-a161-56cb91687a47) for a mode switch in the header. Mobbin has nothing close to a print bed.
- Paper, nurb product design, page "83 · Show the work, phase 9: one print view" ([mockup](screenshots/phase-9-mock.jpg)).

#### Decisions Made
- The side is `up` in the part's card, which the checks already read. So there is no new table, and it goes along with sync, folders and shared links. The design never turns, and STEP keeps it as drawn.
- A side the person chose can need supports, so that file turns on tree supports from the bed. The design then has a warning and not a problem to fix.
- Parts that were made to print one way say why and stay: pieces cut for the bed, vase mode, a pause for hardware, and `stand()` with its own flat.
- One copy is the part's own file, the same as before. Two or more go through the nested plate.
- The slicer still prices each build in the background, as it did from the old card.
- The gap between copies is a number box. It was the last slider about printing.
- What a part is shown with is listed by its label, and by its size when nobody named it. The guide now tells the agent to name it.

#### Follow-up: Assemble, a third view
The steps opened from a row at the bottom of the Print card. The user asked for a third button, because people design a part, print it, and then put it together.
- The switch reads Design, Print, Assemble. The third is there only when the build says there is something to put together (`stats.assembles`), which comes with the shape. The rule is the one the steps go by: several pieces, a joint, or hardware. So one piece on a desk no longer offers steps that would be refused.
- Assemble opens on the steps, with no title bar and no close button. The card beside them lists the pieces and what else is needed, and marks what the step on screen uses.
- It opens on the step the person left, also after a restart. The place is kept with that step's words, so a changed design starts from the beginning.
- Print lists pieces by the names the steps use. Print used to group by size and weight, which joined prints that differ, such as cord markers with other text on them.
- The steps say how far the search for the order is, as a count of pieces looked at.
- The switch sizes each segment to its word (`fit` on `SegmentedControl`), after the user found it too wide: 188 px, where three equal segments took 249.
- Going quickly through the steps calls off the pictures in between. One behind eight unwanted ones came after 27 s and now comes after 3. After the engine restarts, the steps are worked out again without a word, and a message shows only when that fails too.
- In the app, on a scratch library: [Design](screenshots/assemble-view-design.jpg), [Print](screenshots/assemble-view-print.jpg), [Assemble](screenshots/assemble-view-assemble.jpg), [dark](screenshots/assemble-view-assemble-dark.jpg).
- Paper, nurb product design, page "87 · Assemble: a third view". Reference: [Julienne](https://mobbin.com/screens/98649fbb-7de2-4bbf-b9a5-72e9bed2629d) for one step large with what it takes listed on the right.

#### Known gaps
- The slicer's window was never looked at. One press of the button in the app saved the file and launched the real Bambu Studio, which was then closed. After the last fixes the button is covered by component tests only.
- The button names in "How to print" were not checked against the slicers' own screens.
- A side is chosen with a pointer only.
- Restoring an old revision keeps the side the part has now, the same as its material.
- A part with one piece in two colors is not offered a plate per color.
- Agent pointers do not show in Print.

#### Blockers
- (none)

---

### Phase 10: Hand edits
**Status:** Completed
**Verified:** Yes. See Known gaps for what was not looked at in the app's own window.

#### Tasks Completed
- [x] A click on an outside edge offers "Round this edge", and one on a flat face "Add a hole here". One small action beside the click, no tool and no panel.
- [x] The size is a number box in the card on the right, in the place of the sizes while it is open. Clicking the edit later offers "Change its size", in the same card.
- [x] Each edit is one step at the end of the part's source, `hand_round` or `hand_hole`, with its size as a keyword default and a comment that a person made it. `near` is a sum of the part's own numbers.
- [x] The step is built and checked before it is saved: at the sizes on the page, at the saved sizes, at each variant, in each assembly that places the part, and with sizes well up and well down.
- [x] When a count repeats the clicked thing, the card asks which one to follow: "2nd from the front" or "2nd from the back".
- [x] A new problem shows at once with Undo beside it. Undo brings the source back to the letter. Each edit has a history row.
- [x] Where nurb is not sure, it says why and starts the message in the chat, with the spot described.
- [x] An agent's write that leaves a step out is refused, with the step in the message. Only `remove_hand_edits` takes one out. A build tells the agent when a step moved, changed size or is no longer on the finished part.
- [x] In the chat, what a person did is a quiet line that nobody signs: "You added a 4 mm hole on the top." The agent hears of it with the next message.

#### Must-pass criteria
**1. Hidden, or a clear reason and the agent: holds.** On a mesh nothing is offered. An edge that will not round, an edge on the print bed and a size that does not fit each say why, name a size that fits when there is one, and offer "Ask in the chat". A face with no room for a hole offers none, and a spot too near the edge says so. [A refusal, dark, smallest window](screenshots/phase-10-refused-dark.jpg).

**2. An edit survives an agent rewriting the part: holds.** Three real turns in the app. Measured on the finished solids, from the corner of the part:

| Asked | Agent | Hole | Rounded edge |
|---|---|---|---|
| Rewrite from scratch, new names for every size, another origin, two ribs. The edits were not mentioned | ChatGPT | same spot to 0.01 mm, 5 mm | same edge, 3 mm, same wall area |
| Rewrite completely as fresh code, 90 deep and not 65, thicker walls, a divider, shorter names. Not mentioned either | Claude | same spot to 0.01 mm, 4 mm | same edge, 1 mm, longer because the bin is deeper |
| 5 mm taller, walls 3 mm | ChatGPT | same height, still in front of the same spot of the board inside, 5 mm | same corner, 2 mm |

All three agents said in their answers that the edits were kept. [The third one](screenshots/phase-10-kept.jpg).

#### Evidence
Random clicks on all 74 example parts, 3 edges and 3 faces each, picked and judged by the old trial's code and not by nurb's:

| 444 clicks | Edges | Holes | All |
|---|---|---|---|
| Not offered: a mesh, or nothing there to click | 24 | 30 | 54 |
| Refused with a reason | 62 | 72 | 134 |
| Saved | 136 | 120 | 256 |
| Landed in a wrong place | 0 | 0 | **0** |

- 238 of the 256 saved edits were on parts with a size to change, and were built again at three other sets of sizes, up to 50% larger. All 238 were in the right place when saved. Of the 714 later builds, 700 kept the edit with nothing new wrong, 11 kept it and gained a problem that nurb's checks report, 1 refused to build with a message, 1 could not be judged, and 1 was flagged as wrong by the judge and is not: a channel behind the hole splits its wall in two, and the judge counted two holes. It is on the right face at the right distance.
- 4 edits caused a new problem at once. The card shows those with Undo.
- Most refusals: 58 where the place would be lost or move when a size changes, 22 with an uneven wall behind the spot, 12 on two parts that return in more than one place, 8 on a screw thread, 8 on parts too slow to build. Two came from a missing import, which is fixed since.
- Median 4.5 s to find the spot and 3.6 s to check and save, on a busy test machine. One in ten took over 26 s to find.

- In the app, on a scratch library: a plain part, two polished parts, a print-in-place box whose hinge still swings, an assembly, a repeated feature, a mesh, light and dark, and 1200 x 640. [The action](screenshots/phase-10-click.jpg), [the card](screenshots/phase-10-card.jpg), [a hole that stayed on its bracket when a fourth was added](screenshots/phase-10-repeated.jpg), [the chat](screenshots/phase-10-chat.jpg).
- A second agent with no context checked the 15 criteria in a browser. All passed as worded, and it found eleven faults. A third agent reviewed the code and found ten. All are fixed, except the gaps below.
- Full check: 2,850 engine tests, 455 UI, 334 workbench and 304 desktop Rust tests, all passing. CI passes on Linux and Windows too.

#### Design
- References: [FLORA](https://mobbin.com/screens/66143a86-b455-428a-8e78-a32f2dd84650) for actions beside the selected object with its facts in a card at the side, and [Figma](https://mobbin.com/screens/3e02bc72-8389-4060-8f65-60c7b26bd6f5) for a size that lives in the side panel. Nothing on Mobbin edits an edge of a 3D part.
- Paper, nurb product design, page "84 · Show the work, phase 10: hand edits" ([mockup](screenshots/phase-10-mock.jpg)).

#### Decisions Made
- The steps are called `hand_round` and `hand_hole`, so a glance at the source says whose they are, and a part's own `add_hole` helper can't take their place.
- The guard on agent writes looks for the step by its name string. Renaming its size is fine, and both agents did or could.
- A part whose function returns in more than one place is refused. That was 2 of the 74 example parts.
- An edge on the print bed is refused, because its underside would print in the air. The bed side is the part's `up`.
- A number that picks from a list, or a place that bends with a size, such as `max(width, 40)`, is refused. A sum can't follow it.
- While an agent is working on the part, nothing is offered.
- Holes go straight through the first wall. A blind hole needs the chat.

#### Known gaps
- Finding the spot takes a few seconds on most parts and up to half a minute on a slow one, because the part is built again for each of its numbers. The card says "Finding the spot…", and closing it stops the work.
- A curved edge that was rounded can't be clicked again for its size. The size is in the sizes row.
- On phones the line about an edit is signed "You". There is no way to make one there.
- An edit is picked with a pointer only.
- The last round of small fixes was checked in a browser, and again on the app's real page in The end list. The Mac's screen was locked both times, so the app's own window has not shown them.

#### Blockers
- (none)

---

### The end list
**Status:** Completed, except the release
**Verified:** Yes, but not in the app's own window. The Mac's screen was locked for the whole session. See Not checked.

#### The battery box, three times
The baseline's own prompt, "Make a hinged box that holds 8 AA batteries, with a snap latch. I'll print it on a Bambu P1S in PLA without supports.", with the baseline's agent, model and effort: Claude, Opus 5.6, medium. Sent through the app's own turn runner from the library chat, to an empty scratch library each time.

| | Baseline | Run 1 | Run 2 | Run 3 |
|---|---|---|---|---|
| First sketch | none | 10.7 s | 10.7 s | 11.8 s |
| First real shape | 6:23 | 2:31 | 2:13 | 2:42 |
| Finished part, its last change built | not recorded | 2:46 | 3:11 | 3:48 |
| The agent's turn ends | 7:23 | 3:29 | 3:57 | 4:29 |
| Is it right? | a worse design than the one refused at 2:45 | yes | yes | yes |

- "Right" was measured on the finished mesh with a script of its own, not with nurb's checks: two closed pieces that both stand on the bed, eight cells of 14.5 x 50.5 mm that cut into nothing by more than 0.24 mm³, and a lid that closes 180 degrees with no overlap with the box or the cells. All three close to about 19 mm and end with no findings. [The three boxes](screenshots/end-battery-boxes.jpg). Nobody has printed one.
- The first shape in run 3 had parts that start in the air, and was fixed by 3:48. That is the plan working: it was on the page while it was being fixed.
- The tool calls show that no run looked at an earlier one.
- The times come from the engine, because the window could not draw. The baseline's come from screenshots of the window. The page shows a shape well under a second after the engine has it.

#### The upgrade from schema 22 to 24
On a copy of a real library, made with a read-only SQLite backup and deleted afterwards: 1.17 GB, 35 projects, 148 parts, 651 revisions, 1,644 messages.
- Every row of every table that existed before is the same after, by a hash of each row. That is parts, chats, history, saved sizes, measurements, labels, attachments and shares. Two tables are new.
- The migration takes 4 ms. From starting the app to the full library list takes 2.6 s.
- All 148 parts were built again from the untouched copy. 146 built before and build now, with the same volume and the same size. The other two don't build in either version. One of them was built with 1.42's engine too, and it stops on the same missing file.
- 12 parts gain the `near_color` note from #807, which only the agent sees.
- A sample was looked at on the new page: colors, choices, variants, motion handles and the fit test card are as they should be.
- An older nurb says "Your library was saved by a newer nurb. Update nurb to open it." Two computers that sync stop merging until both are updated, and say so.

#### The UI audit
A plain part, an assembly, a print-in-place part, a mesh, an empty part and one with problems; Design and Print; library, project overview, print plate, settings and chat; light and dark; 1440 x 900, 1280 x 800 and 1200 x 640. It ran on the app's real page in Chrome, with a stand-in for the desktop shell.

| At 1280 x 800, battery box | Before the plan | Now |
|---|---|---|
| Window clear for the model, chat and sizes open | 36% | 50% |
| The same, sizes folded as they start | | about 65% |
| Labels in capitals | 48 of 80 | 6 of 84, all on the view cube |

Fixed:
- [x] Two changes made by hand shared one History row, "4 mm hole by hand · 2 edits · Message 1", so the second was hidden and a message got the credit. Each has its own row now.
- [x] With several tabs open at 1200 px, the Design and Print switch was squeezed until its words overlapped.
- [x] "2,5" worked in a hand edit but was ignored in the sizes, the size tags, Move and fit measurements. One reader, `typedNumber`, serves them all.
- [x] Shared settings had the last sliders for plain sizes, and names in capitals. They are the same number boxes as on the part page ([screenshot](screenshots/end-shared-settings.jpg)). The slider's own code is gone.
- [x] The plan card said "3 sliders to adjust".
- [x] The project's print plate said Export where a part says Download, and a download said "Exporting".
- [x] A picked edge said "pointing +X" in the chat box. It says "pointing right", and the agent still reads the axis.
- [x] Somebody new saw examples of other parts in the chat box of the part they had just made from the library chat.
- [x] Names in Settings were still in monospace. The app also had some British spellings, and said "All 2 parts".

Left, with a recommendation:
- **Pictures are still one orange** in the library, the pieces strip, the print plate and the assembly steps, while the stage gives each piece a color. It shows most in Print, where the steps open beside the colored pieces.
- **The View menu lists things the part does not have,** such as Hardware and Spot labels.
- **"Aa battery box".** A part's spoken name comes from its code name, so capitals are lost, also where the project says "AA battery box".
- The project's own Export button and dialog still say Export.

Fixed after the user chose them, and seen in the app's own window:
- [x] Point is gone from the bar. A click takes over what only Point did: a spot on a scan or a sculpted surface, a spot on the object beside the part, and several places in one message, with Shift. In an assembly, Change in a piece's menu sends the clicked place along.
- [x] A size that only drives a motion is left to Move. The motion check says which one it is: `drive` names it, and a `hinge` is tried again with the setting moved. The page gets it as `pose` on the setting. It shows while it stands anywhere but its default, because Move saves nothing and could not put it back.
- [x] "Print this part" is what every button that opens the Print view says. A phone still says "Get the print file", because there it hands over the file.
- [x] Words on orange are white, `--color-on-accent`, at 3.2:1, the same as the site's button. They were near-black at 5.5:1 for a day. The maintainer saw both and chose white because it is easier to read, so do not change it back for contrast. Hovered and pressed are a darker orange in both themes, at 3.8:1. A disabled orange button is gray with words at 4.8:1. Muted text is a shade darker and at least 4.5:1 on every tint. The iPhone app follows the same muted color, which a test checks. Android, the site and the share page have colors of their own and still have the old ones.

#### Phase 10's last fixes
Seen on the app's real page in Chrome: a size being tried (thickness 7.5) stayed after a hole was saved, the size tags went while the card was open and came back after, "2,5" made a 2.5 mm hole, and the History rows read "2.5 mm hole by hand" and "4 mm hole by hand". The same four were seen in the app's own window later that day.

#### Not checked
- The app's own window, for anything in this block.
- A press of Open in slicer, on purpose.

---

### Phase 11: Try it
**Status:** Left out for now
**Verified:** No, nothing was built

#### Decisions Made
- The user decided on 2026-12-22 to leave this phase out for now. The plan ends at Phase 10. The reasons:
  - Phase 7 already shows whether a lid closes, where it catches and the room it needs.
  - nurb can't honestly say whether a snap latch holds in a drop.
  - It adds a 13 MB physics engine.
- Revisit it only if people ask for it after a release, and consider a small latch and hinge test print first.

---

## Session Log

### 2026-12-22, part settings fold away
The user never uses the settings, and found "Suggest colors" under "7 sizes". The whole card is now one button, "Part settings", until it is opened ([Krea](https://mobbin.com/screens/1afb1366-7b6c-4538-8d3e-ced25ade4b66) for one name over a row of small boxes; Paper page "86 · Part settings fold away"). "Suggest colors" is a next step in the chat, also in a chat that has no reply yet, so a part made from a starter or imported has it. A numbered run is one row only when the names differ in one number at the end, the settings are of one kind and the numbers count up from 0 or 1 with none missing. "Measurements" held the gaps that parts fit with, which are sizes, so it stayed under the sizes and is now "Fit gaps". Seen in the app's own window, in light and dark, at 1440 x 900 and 1200 x 640, on an assembly with 22 settings, a gearbox, a part with nothing to set, one with four variants and a Gridfinity bin that a real Claude turn colored ([before and after](screenshots/part-settings.jpg), on a made-up part).

### 2026-12-22, the end list
- Ran the battery box three times, tested the upgrade on a copy of a real library, repeated the UI audit and fixed what was small. The release wording is a draft outside the repo.
- For the release: the lines on nurb.app that still say sliders, and `site/can-do.json`, which the app shows too, belong in the release PR.

### 2026-12-22, Phase 10
- Built and verified Phase 10, the last planned phase.
- Left on the plan's own list: the battery box prompt three times against the baseline, the UI audit again, and the changelog and site wording with the release.

### 2026-12-22, Phase 9
- Built and verified Phase 9.
- For Phase 10: the side a part prints on is a direction in the part's own axes. An edit that changes which side should be down has to look at `up` in the card.
- For Phase 10: `sideAt` in `viewer/sides.ts` finds the flat side under a click, joins faces level with it, and refuses one inside a pocket. `onSide` on `ViewerIsland` lights it first.
- For Phase 10: Escape leaves a mode from `PrintView` with its own listener, and `keys` in `PartView` stays out while Print is open. Hand edits belong to Design.
- For Phase 10: `part.side` says a part prints on another side. `POST /api/parts/{id}/side` makes a revision and builds at the sizes on the page.
- The post-implementation list at the end of the plan is still open: the battery box prompt three times, the UI audit, and site wording with the release.

### 2026-12-22, Try it decision
- The user left Try it out for now, so the plan ends at Phase 10. The reasons are in the Phase 11 block.

### 2026-12-22, Phase 8
- Built and verified Phase 8.
- For Phase 9: `show` in `useFollowing` ends when the stage is not the part's own page, so a Print view gets no pointers. Give `busy` the Print view, or teach `showing.resolve` about the plate, if an agent should point there.
- For Phase 9: `Section` takes `mm`, a place in the part's own coordinates, and `away`, the half to remove. Lay on this side can cut at a face with it.
- For Phase 10: `follow`, `onTurned` and `posedBy` on `ViewerIsland` put something else on the stage and give the person's own view back. A new edit can be shown to them the same way, before Undo.
- For Phase 10: the engine's `labels._nearest` finds the surface, its normal and the distance from a point, which is what `show` checks a spot with.
- For any test by hand: a person who stopped or dragged sees nothing more of that turn, and a turn is the last message the person sent. Post a new message before the next `show`.

### 2026-12-22, Phase 7
- Built and verified Phase 7.
- For Phase 8: `playback.seek(track, frame)` moves a piece, `track.marks` says where it meets something, and `setSection` and `look()` do the cut and the camera. `h.chosen` with `drawPicks` lights any list of features.
- For Phase 8: `usePlayback` forgets the position when neither Move nor Section is on, so an agent's `show` needs a way to hold one.
- For Phase 9: `track.room` is the space a part needs to open, and `track.sizes` its size at each position.
- For Phase 10: `featureAt` in `viewer/measure.ts` names the face, edge or hole under a click, with its mesh and triangles. An edge there is the kernel's own edge. Match it to the engine by its points.
- For Phase 11: the overlap a latch pushes past is in `marks`, with its depth. The force is not.

### 2026-12-22, Phase 6
- Built and verified Phase 6.
- For Phase 7: `SectionCut` in `viewer/section.ts` owns the plane, and `h.cut.on` says whether a cut is up. Ghosts, caps and stencil writers follow each mesh's own matrix, so a posed hinge is cut where it stands. `CutHandle.tsx` is a drag handle on the model that places itself from `handle()`, and a hinge handle can work the same way.
- For Phase 7: `h.render()` draws the shadow again and `h.render(true)` does not. Use the second when only the camera moved.
- For Phase 7: the battery box's halves are now separate meshes, `body-0-0` and `body-1-1`, but they have no `piece`, so nothing moves or picks them yet.
- For Phase 8: `look()` in `ViewerIsland.tsx` glides to a view, and `NamedView` says what one is. `glide` already jumps with reduced motion on.
- For Phase 9: lay-on-this-side changes where the part stands. A saved view is in the part's own mm, so it follows.
- Any new material that is not lit needs `toneMapped: false`, or the tone curve shifts it.

### 2026-12-22, chat first
- Built design A as a follow-up to Phase 5, on its own pull request beside Phase 6. See the follow-up in the Phase 5 block.

### 2026-12-22, Phase 10 decision
- The user said yes to hand edits, with two must-pass criteria. They are in the Phase 10 section of `IMPLEMENTATION.md`. Nothing is built yet.

### 2026-12-22, Phase 5
- Built and verified Phase 5.
- For Phase 6: the outline of a clicked piece is a mask and one full-screen pass in `viewer/outline.ts`, so new light and shadow must not draw into its mask. The canvas is the whole window now, so measure frame time at full size. `frameCamera` fits the part's box to the free space. The section cut's controls are in `StageTools.tsx`, with room for a position and flip, but the bar is nearly full at 1200 x 640.
- For Phase 10: `PieceMenu.tsx` is the menu beside a click, and `piece` on `ViewerIsland` places it. It knows pieces, not faces or edges.
- Anything placed beside the part must stay off the print card. `corner` on `ViewerIsland` does that for size tags and the piece menu.

### 2026-12-22, Phase 4
- For the hand edit trial: `polish()` keeps which edges landed for a body that is the same to the byte. A line that rounds an edge before `polish()` changes the body, so it is searched again.
- For Phase 5: the number pill, "Rebuilding" and "Checking for problems" share the top of the stage, and move under the parts strip or the working bar (`underTop`). Size tags show by default now, so tools that float over the stage meet them.
- For Phase 7: an assembly's shape comes at once and its motion check seconds later. A second drag waits for that check. `assembly.sweep` already takes a `stop`, and nothing passes it one.
- For Phase 8: `build.checking` on a part says its checks are still running.
- "Save as default" and saving a size still refuse when their check times out. Phase 4 did not cover it.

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

Phase 4: `engine/src/nurb/` `engine_run.py`, `materialize.py`, `hinges.py`, `polish.py`, `measurements.py`, `dimensions.py`, `assembly.py`, `text.py`, `serve.py`; `packages/ui/src/` `viewer/sizeChange.ts`, `viewer/ViewerIsland.tsx`, `viewer/sketch.ts`, `layout/StageBuilding.tsx`, `panels/ParamsPanel.tsx`; `packages/workbench/src/` `sizeChange.ts`, `useParamBuild.ts`, `useProject.ts`, `PartView.tsx`, `SizeTag.tsx`, `api.ts`, `live.ts`, `verdict.ts`.

Phase 5: `packages/ui/src/` `viewer/ViewerIsland.tsx`, `viewer/scene.ts`, `viewer/outline.ts`, `layout/ParamRail.tsx`, `ChatPanel.tsx`, `Stage.tsx`, `StageWorking.tsx`, `panels/ParamsPanel.tsx`, `ExportMenu.tsx`, `PanelStrip.tsx`, `Icon.tsx`, `tokens.css`; `packages/workbench/src/` `PartView.tsx`, `StageTools.tsx`, `PieceMenu.tsx`, `MotionBar.tsx`, `AssemblyStrip.tsx`, `History.tsx`, `App.tsx`; `desktop/src/` `App.tsx`, `Chat.tsx`, `Library.tsx`; the text styles, renamed in most other screens.

Phase 6: `packages/ui/src/viewer/` `light.ts`, `section.ts`, `views.ts`, `CutHandle.tsx`, `scene.ts`, `ViewerIsland.tsx`, `ViewCube.tsx`, `sketch.ts`, `sizeChange.ts`, `holeRims.ts`; `packages/workbench/src/` `StageTools.tsx`, `PartView.tsx`, `api.ts`; `engine/src/nurb/` `builder.py`, `db.py`, `mcp_server.py`, `serve.py`, `tools.json`, `topics/feature-labels.md`; `desktop/src-tauri/src/phone/chat.rs`, `functions/s/[id]/index.js`.

Phase 7: `engine/src/nurb/` `motion.py`, `inplace.py`, `hinges.py`, `assembly.py`, `checks.py`, `builder.py`, `engine_run.py`, `serve.py`, `topics/hinges.md`, `topics/assemblies.md`; `packages/ui/src/` `viewer/measure.ts`, `viewer/MotionHandle.tsx`, `viewer/assemblyMotion.ts`, `viewer/ViewerIsland.tsx`, `viewer/scene.ts`, `panels/ParamsPanel.tsx`; `packages/workbench/src/` `PartView.tsx`, `MotionBar.tsx`, `StageTools.tsx`, `spot.ts`, `useParamBuild.ts`, `api.ts`; `desktop/src/` `App.tsx`, `Chat.tsx`.

Phase 8: `engine/src/nurb/` `showing.py`, `mcp_server.py`, `serve.py`, `tools.json`, `topics/feature-labels.md`; `packages/workbench/src/` `following.tsx`, `PartView.tsx`, `StageTools.tsx`, `live.ts`, `useProject.ts`; `packages/ui/src/viewer/` `ViewerIsland.tsx`, `section.ts`, `views.ts`; `desktop/src/chatItems.ts`, `desktop/src-tauri/src/phone/chat.rs`.

Phase 9: `engine/src/nurb/` `orient.py`, `sides.py`, `builder.py`, `engine_run.py`, `checks.py`, `card.py`, `instructions.py`, `raster.py`, `mcp_server.py`, `serve.py`, `doctrine.md`, `topics/instructions.md`; `packages/ui/src/` `viewer/sides.ts`, `viewer/ViewerIsland.tsx`, `panels/ExportMenu.tsx`, `layout/HardwareList.tsx`, `Menu.tsx`; `packages/workbench/src/` `PrintView.tsx`, `AssemblySteps.tsx`, `Copies.tsx`, `Slice.tsx`, `PartView.tsx`, `PlateView.tsx`, `AssemblyStrip.tsx`, `api.ts`; `desktop/src/HeaderTabs.tsx`.

Phase 10: `engine/src/nurb/` `hand.py`, `hand_plan.py`, `edit.py`, `color.py`, `builder.py`, `engine_run.py`, `failures.py`, `db.py`, `serve.py`, `mcp_server.py`, `tools.json`, `topics/feature-labels.md`; `packages/ui/src/` `viewer/handEdit.ts`, `viewer/measure.ts`, `viewer/sketch.ts`, `viewer/ViewerIsland.tsx`, `layout/ParamRail.tsx`; `packages/workbench/src/` `HandEdit.tsx`, `PartView.tsx`, `PieceMenu.tsx`, `Transcript.tsx`, `api.ts`; `desktop/src/Chat.tsx`, `desktop/src-tauri/src/` `turns.rs`, `turns/photos.rs`, `phone/chat.rs`.

## Architectural Decisions
- What a person does to a part by hand is a line of its source, so a new size, an agent, sync and a shared link all carry it without knowing about it.
- An edit is planned by building the part, never by reading its code. The code only gets the answer.
- A stored build is keyed by contents, and by nurb's own source, so an update never shows what the last version built.
- A run has its id before it is built. The early shape and the finished build have one address, so the page loads the geometry once.
- The sibling cache compares file contents, not times, because `materialize` rewrites the folder on every build on purpose.
- A sketch is never a revision and never reaches the kernel.
- A timeout saves and says so. Only a real failure refuses.

## Lessons Learned
- **A script that starts nurb's build worker is run again by it.** The worker imports the main script, so a copy step at the top of the file replaced the library while it was in use. Put everything in `main()`.
- **Reset a flag before you wait for it.** The timer for run 2 read "no turn is running" left over from run 1.
- **Open six tabs.** Every header was fine with two.
- **Test a size going down as well as up.** The first version tried a larger size, stopped when it built, and missed every place that bends below the current one.
- **An edit has to fit everywhere the part is used.** The page's sizes, the saved ones, the variants and each assembly are different parts to the kernel.
- **Judge the judge.** Three "wrong" places were the trial ignoring which bracket the person had chosen.
- **Tell the agent at the moment it matters.** The refused write names the step it dropped. It never came to that in the real turns, because the comment in the source and one line at connect were enough.
- **Count memory before workers.** Ten CAD workers on an 11 GB test machine killed the desktop session on it.
- **A stand-in for a slicer has to be tried before it is trusted.** The desktop opens known slicers by name from /Applications, so a fake one in the test folder did not catch the press, and the real app opened.
- **Click the second tab.** The color plates looked right, because only the first one had been looked at.
- **Two requests for one layout are one layout.** The page asked for the plates and their price together, and the second answer threw away the first one's files.
- **Try a mesh part.** Everything about solids passed, and every downloaded model failed.
- **Stand in for the person's state, don't change it.** Phase 8 passes another cut, pose and camera to the viewer and leaves theirs alone, so there is nothing to put back wrong.
- **Compare by name, not by object, after a reload.** The page reads the project on every message, and each read brings new objects. A hinge that was only being held swung again each time.
- **Say what the build found next to what the agent says.** It costs one line, and it is the only check on a sentence.
- **Rebuild `packages/ui/dist` after every merge.** Git merges the built file as text without a conflict, and the app opened to a blank window. The build of the app does not rebuild it.
- **A box that reads "every corner" also reads the outline's.** three.js draws thick lines from a small template, and its corners counted as the part's. A test with exact numbers found it.
- **Read the pixel, not the picture.** The first light looked good and was 0.08 off the green swatch. A script that compared rendered pixels with the chosen color settled it in one run.
- **A see-through thing takes the color behind it.** Sage batteries over orange came out brown until both sides of them were drawn.
- **Tell an agent when it connects, not only in the tool.** A clear tool description was not enough for it to save a view.
- **Two debug apps can run at once.** Give each its own `NURB_TEST_HOOK_PORT`, and find an engine by its folder, because its port moves when 7373 is taken.
- **Quitting the debug app left its engine running.** The next app joined the old one. Check for it by its folder and stop it before testing engine changes.
- **Ask what is under the pointer, not only what is on screen.** A frame that nobody could see took every click while an agent worked. `elementFromPoint` found it, and no test in jsdom could.
- **Try one panel open and the other folded.** Both open and both folded were clean. The overlap was in between.
- **The kernel finds the same wall a hair apart each time.** The hinge store missed two builds in three until the measured support was rounded to a nanometer, before the outline is drawn from it.
- **A key that lists the project's files is not everything a part reads.** Fonts and files by their own path came from outside, and only a reviewer who tried them found it.
- **A handler taken at pointer down is old by pointer up.** A build can land in between, so read the newest one when the drag ends.
- **Look at an outline on the real part.** Lines that read well on the empty bed sank into dark orange. Only a screenshot of a real change showed it.
- **A real agent finds what a stand-in cannot.** Only Claude's long reply showed that the chat stopped following its own end, which left the next steps out of sight.
- **Copy a message under an id made from the original.** Every retry, restart and second write then finds the copy that is already there.
- **A cache that starts hitting needs every input in its key.** While it never hit, nobody noticed that saved hardware, the default nozzle and the plate's wall width also shape a sibling.
- **Measure the fix, not the idea.** Asking whether two solids overlap took 4 ms and still left 16 s, because touching parts do overlap by a hair.
- **Test a speed idea before planning it.** Joining all hinge steps in one call looked obvious and was about 4 times slower.
- **Read past the first match.** One audit said nurb caches siblings and one said it doesn't. The code has a cache that never hits.
- **Measure the build and its checks apart.** The refused design built in 2.1 s. One rule took the other 60.
