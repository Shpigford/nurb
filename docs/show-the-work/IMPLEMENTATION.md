# Show the Work Implementation Plan

## Overview
Stop hiding good designs, show a rough shape first, answer size changes at once, calm the page, then add depth. Reasons, measurements and the full item list are in RESEARCH.md.

## Prerequisites
- `docs/show-the-work/battery_box.py`, the design nurb refused, for repeating the measurements.
- A scratch library for every run: `NURB_DESKTOP_DATA`, `NURB_HOME` and `XDG_CONFIG_HOME` in a scratch folder.
- The design skill, with a mockup, before any new or reworked screen.

## Phase Summary
1. **Good designs show up right away.** Fast overlap rule, timeouts don't block, working sibling cache, no stray test designs.
2. **A part keeps its story.** Opens at once, holds the request and the answer, says what to do next.
3. **A sketch first.** A rough shape on the stage while the agent plans.
4. **Sizes answer at once.** Preview under the finger, remembered builds.
5. **A calmer part page.** Panels that fold, tools that fit, actions beside the click.
6. **A better look at the part.** Light, section, see-through, body colors, named views.
7. **Motion and measuring.** Hinges on the model, gaps, room to open.
8. **The agent shows its checks.** It points, says and moves the view, and you can stop it.
9. **One print view.** From finished part to slicer in one place.
10. **Hand edits.** Round an edge or add a hole. Only if the trial after Phase 4 passes.
11. **Try it.** Left out for now. The plan ends at Phase 10.

Checkpoints: the hand edit trial after Phase 4, and the Try it decision after Phase 7. Both are decided.

---

## Phase 1: Good designs show up right away

### Objective
A design that builds and passes the plan is on screen as soon as it builds.

### Rationale
Small, measured fixes. They would have cut the first model from 6:23 to about 2:50 on the battery box, more than any new feature.

### Tasks
- [x] `interference`: ask manifold3d whether part and object overlap, and measure depth only on objects that do. Open scan meshes keep today's path.
- [x] `guard_sources`: on a timeout, save the revision and mark its size check unfinished. A failed check still refuses.
- [x] Do the same for the shared checks in `family.py` that say "ran out of time. Try again."
- [x] Show "Still checking sizes" on a part with an unfinished check, and finish it in the background.
- [x] `assembly._stamp`: stamp the contents of the project's files, not their times.
- [x] Hide a design choice card once the agent has saved the part itself in the same turn.
- [x] Tell the agent in `topics/design-choices.md` that `compare_designs` is for a choice the person will make.
- [x] Look through crash reports for earlier size-check timeouts and note how common they are.

### Success Criteria
- `objects.interference` on `battery_box.py` returns in under 1 second.
- `objects.interference` on `battery_box.py` returns no findings.
- A holder that cuts 0.6 mm into its object still gets a "fail" finding with the depth.
- `write_part_source` with `battery_box.py` and a plan of "two bodies, no overhang" saves on the first call.
- A size check forced to time out saves the revision.
- A size check that fails its plan still refuses the save.
- A part with an unfinished size check shows "Still checking sizes" in the app.
- Changing the gearbox example's `turn` slider in the app builds the assembly without rebuilding its four parts.
- Saving an edit to a project's shared module rebuilds every sibling that uses it.
- A chat where the agent compared two designs and then saved the part itself shows no design choice card.
- A chat where the agent offered two designs and stopped still shows both, with their buttons.

### Files Likely Affected
`engine/src/nurb/objects.py`, `trials.py`, `family.py`, `mcp_server.py`, `assembly.py`, `topics/design-choices.md`, `packages/workbench/src/PartView.tsx`, `api.ts`, `desktop/src/Chat.tsx`, `engine/tests/test_objects.py`, `test_trials.py`, `test_family.py`, `test_assembly.py`, `test_designs.py`

### Platforms
Engine changes reach every platform. The "Still checking sizes" line is on the workbench page. Phones: skip, they show findings only.

---

## Phase 2: A part keeps its story

### Objective
Everything about a part is in the part, from the first word to the next step.

### Rationale
Today a part started in the library chat opens only when the whole reply ends, and its own chat has neither the request nor the answer.

### Tasks
- [x] Open the part in its own tab when the library chat creates it, with the chat still running beside it.
- [x] If the agent asks a question before the first design, show that question in the part's chat.
- [x] Copy the person's request and the final answer into the part's chat, marked "From library chat".
- [x] Show two or three next steps after each finished reply, picked from the build, not by the agent. For example: findings give "Fix this", an assembly gives "Pull it apart", a hinge gives "Test the hinge", a clean part gives "Get the print file".
- [x] Next steps go away when the person types or picks one.
- [x] Name each history row after what changed: "Wall 2.4 to 3", "Added a hole", or the agent's note. Keep the revision number, smaller.
- [x] Use the part's real title in the tab, the library, the history and the composer. No underscores.
- [x] Phones: show the copied messages and the next steps that a phone can do.

### Success Criteria
- Sending a new part request in the library chat opens a tab for that part before its first build finishes.
- A person who has already opened another part is not moved away from it.
- The part's chat shows the original request.
- The part's chat shows the final answer.
- Neither message appears twice after reopening the app.
- A finished reply on a part with no findings offers "Get the print file".
- Choosing "Get the print file" opens the download choices.
- A finished reply on a part with a blocking problem offers a fix as its first step.
- Changing one size and saving it adds a history row that names the size, the old value and the new value.
- The tab for `aa_battery_box` reads "Aa battery box" or the part's title.
- On iPhone, a part started in the desktop library chat shows its request.
- On Android, a part started in the desktop library chat shows its request.

### Files Likely Affected
`desktop/src/LibraryChat.tsx`, `App.tsx`, `Chat.tsx`, `chatItems.ts`, `HeaderTabs.tsx`, `parts.ts`, `desktop/src-tauri/src/turns.rs`, `phone/ops.rs`, `packages/workbench/src/History.tsx`, `Transcript.tsx`, `engine/src/nurb/db.py`, `serve.py`, `relay/PROTOCOL.md`, `ios/`, `android/`

### Platforms
Workbench and desktop: build. iPhone, iPad, Android: adapt, as above.

---

## Phase 3: A sketch first

### Objective
A rough shape of the actual part is on the stage while the agent is still planning.

### Rationale
All three audits put this at or near the top. The kernel can't help here, because the wait is the agent thinking.

### Tasks
- [x] A `sketch_part` tool that takes up to about 40 simple shapes (box, cylinder, ball, plate, tube) with labels, repeats, and one optional hinge or slide.
- [x] Check the shapes for size and count, and refuse a bad list with a message the agent can act on.
- [x] Keep the sketch in memory and send it over `/ws`. Never store it as a revision.
- [x] Draw it in the viewer as see-through shapes with outlines. The person can turn it at once.
- [x] Replace the waiting screen in `DesignWait.tsx` with this stage. Before the sketch arrives, show an empty bed and what the agent is doing.
- [x] Tell the agent to sketch in its first reply, before reading topics, and to update the sketch when the plan changes.
- [x] Fade from the sketch to the first real build without moving the camera.
- [x] Remove the sketch when the turn stops or fails, and say what happened.
- [x] Show who is working on the stage: "Claude is working" with Stop, then "Finished" for a moment.
- [x] Use the same outline to mark what is about to change on an existing part.
- [x] Phones: show the sketch as the part's picture while it is being designed.

### Success Criteria
- A new part request puts a sketch on the stage before the first build, in a real agent run.
- The time from send to sketch is recorded in PROGRESS.md for three real runs.
- A sketch with eight repeated cells draws eight cells.
- The part's history has no row for a sketch.
- Download is not offered while only a sketch exists.
- Measure is not offered while only a sketch exists.
- When the first build lands, the sketch is gone.
- When the first build lands, the camera has not moved.
- Stopping the turn removes the sketch.
- A sketch list with 500 shapes is refused with a message that names the limit.
- With reduced motion on, the sketch and the working frame don't animate.
- On iPhone, a part being designed shows its sketch.
- On iPad, a part being designed shows its sketch.
- On Android, a part being designed shows its sketch.

### Files Likely Affected
`engine/src/nurb/tools.json`, `mcp_server.py`, `serve.py`, `guide.py`, `doctrine.md`, `packages/workbench/src/DesignWait.tsx`, `PartView.tsx`, `live.ts`, `api.ts`, `packages/ui/src/viewer/ViewerIsland.tsx`, `scene.ts`, `desktop/src-tauri/src/turns.rs`, `phone/ops.rs`, `relay/PROTOCOL.md`, `ios/`, `android/`

### Platforms
Workbench and desktop: build. iPhone, iPad, Android: adapt to a still picture. Marketing site: update the "how it works" steps when this ships.

---

## Phase 4: Sizes answer at once

### Objective
Dragging a size shows the change under the finger, and going back to a size is instant.

### Rationale
The preview hides the rebuild. The caches make the rebuild shorter. Neither needs the other.

### Tasks
- [x] While dragging, draw the moving side, hole rim or outline as a see-through preview with the live number. Rebuild on release.
- [x] Where nurb can't tell which side a size moves, show only the number. Never guess.
- [x] Reuse a stored build when the revision, values, printer and project contents all match.
- [x] Keep hinge clearances in a bounded store in the worker, with a key that covers the exact outline, gap, travel, direction and bed.
- [x] Send the geometry as soon as it exists, then the checks. Mark the checks as running until they arrive.
- [x] Load the new geometry without waiting for the project to be read again.
- [x] Turn size handles on by default.
- [x] Record the time from release to new geometry on the battery box, the gridfinity shelf and the hinged box.

### Success Criteria
- Dragging the wall slider moves a preview before the rebuild finishes.
- The preview disappears when the new geometry lands.
- Returning the battery box to a value built earlier shows it in under 300 ms.
- Editing a shared module makes the next build of the same values run again.
- Changing the printer makes the next build of the same values run again.
- Changing snap catch on the battery box rebuilds in under 600 ms once the hinge is stored.
- A cached hinge build has the same volume as an uncached one.
- A cached hinge build has the same findings as an uncached one.
- Two hinges with different outlines never share a stored clearance.
- New geometry appears before its checks on a part with slow checks.
- An answer from an older drag never replaces a newer one.

### Files Likely Affected
`engine/src/nurb/engine_run.py`, `serve.py`, `hinges.py`, `packages/workbench/src/useParamBuild.ts`, `useProject.ts`, `PartView.tsx`, `sizeHandles.ts`, `packages/ui/src/viewer/ViewerIsland.tsx`, `packages/ui/src/panels/ParamsPanel.tsx`, `engine/tests/test_engine_run.py`, `test_hinges.py`

### Platforms
Workbench: build. Phones get the faster rebuilds for free. The drag preview is skipped there because phones set sizes with a picker.

---

## Checkpoint: the hand edit trial

Run this after Phase 4. It builds no interface. It answers one question: does an edit written into a part's Python still work after a size changes?

### Tasks
- [x] Pick 20 real parts from `engine/examples/`, simple to complex, with at least 5 that use `polish()` and 3 assemblies.
- [x] On each, write a line that rounds one outside edge and a line that adds one hole, from a clicked point only.
- [x] Change two sizes on each part, one small and one large, and build again.
- [x] Count an edit as working when the part builds, the edit is on the same edge or face, and no new check fails.
- [x] Record every failure and its cause in PROGRESS.md.

### Decision
- 16 or more of 20 parts work for both edits: build Phase 10.
- Fewer than 16: drop Phase 10, and say why in RESEARCH.md.

---

## Phase 5: A calmer part page

### Objective
The model gets most of the window, and the page shows only what this part can use.

### Rationale
At 1280 x 800 the model has 36% of the window. The number of controls is not the problem. Fixed columns and tools that don't fit are.

### Tasks
- [x] Mock up the page in Paper for a plain part, an assembly and an empty part. Get a yes before writing code.
- [x] Float the sizes panel over the stage. It starts folded and remembers being opened. Its sliders became number boxes in the follow-up below.
- [x] Let the chat fold the same way.
- [x] Center the model in the free space when a panel opens or closes.
- [x] Show stage tools when they apply: measure once there is a model, pull apart and motion for assemblies, "Hang on a board" only for parts that mount on a wall.
- [x] Turning on a tool swaps the bottom bar for that tool's controls, with Done.
- [x] Clicking a piece shows its name and actions beside it: change, hide, isolate.
- [x] A hidden piece leaves a "1 hidden, show all" button.
- [x] Right-click opens the same actions.
- [x] Unsaved sizes use a calm style, not a red box.
- [x] Sentence case for labels, buttons and menus. Keep capitals only where they earn their place.
- [x] Move "Compare a print" and "Print several copies" out of the download menu.

### Success Criteria
- At 1280 x 800 with the chat open, the model gets at least half of the window.
- The sizes panel starts folded for someone who never opened it.
- Opening or folding the sizes panel is remembered after restarting the app.
- The battery box shows no "Hang on a board" tool.
- A pegboard hook still shows "Hang on a board".
- A new empty part shows no measure tool.
- Turning on the section cut replaces the bottom bar.
- Pressing Escape in a tool returns the normal bar.
- Clicking a piece of an assembly shows its name beside it.
- Hiding a piece shows a control that brings it back.
- Changing one size shows no red panel.
- Every tool can be reached with the keyboard.
- Every icon button has a visible label or a tooltip.
- The page works at the app's smallest window without overlap.

### Files Likely Affected
`packages/workbench/src/PartView.tsx`, `StageTools.tsx`, `AssemblyStrip.tsx`, `app.css`, `packages/ui/src/panels/ParamsPanel.tsx`, `ExportMenu.tsx`, `packages/ui/tokens.css`, `desktop/src/App.tsx`, `Chat.tsx`

### Platforms
Workbench and desktop: build. Phones: skip, they have their own layout.

### Follow-up: chat first
The user chose design A on 2026-12-22, with size tags hidden until the sizes are opened.
- [x] A small card shows only the real choices: counts, options, on and off, words, colors and anything tagged `Main`.
- [x] The rest is behind one row, such as "10 sizes", as number boxes. A part with no choices shows only a small sizes button.
- [x] Choices come from what the part declares. `_x` and `_y` counts share a row. A whole-number width, height, depth or wall is a size.
- [x] Size tags and their drag handles show only while the sizes are open. Hovering, clicking or selecting something on the model never brings one up.
- [x] Unsaved changes show with the sizes closed.

### Follow-up: the card folds away
The user never uses the settings and asks in the chat, so on 2026-12-22 the whole card got the fold that only the sizes had. This replaces the first two points above.
- [x] "Part settings" is one button until it is opened, on every part. Opening it is remembered. "Settings" alone is the app's own, one row higher.
- [x] Folded, it still shows changes that are not saved, with Undo and Save.
- [x] A numbered run, such as `tag_01` to `tag_05`, is one row. A name leaves its unit to the box.
- [x] "Suggest colors" is a next step in the chat, on every part that built.
- [x] "Measurements" is "Fit gaps", in the same place, and says what it is for.

---

## Phase 6: A better look at the part

### Objective
You can see the shape, look inside it, and tell its pieces apart.

### Rationale
Today there is one hard light, no shadows, a flat purple cut, and one orange for every body.

### Tasks
- [x] Soft room light with `RoomEnvironment`, a gentle tone curve, and a soft shadow on the bed. Use `PCFShadowMap`.
- [x] Keep a chosen filament color true to its swatch under the new light.
- [x] Crisp edge lines on high-density screens.
- [x] Section cut: hatching in the part's color, a ghost of the removed half, the position in mm, flip, and an arrow to drag on the model.
- [x] A see-through view.
- [x] Give each body of an assembly or print-in-place part its own color when the person has not chosen any.
- [x] Show the thing a part holds in its own muted color.
- [x] Let the agent save up to three named views with a part, such as "Latch". Show them in the camera menu.
- [x] Let the person save a view too.
- [x] Profile a large assembly and a dense scan in the app. Lower the picture quality while moving only if frames are missed.
- [x] Share page: the same light and body colors.

### Success Criteria
- The battery box draws its two halves in different colors.
- The batteries are drawn in a third color.
- A part with a chosen color matches its swatch in a side-by-side screenshot.
- The section cut shows its position in mm.
- The section cut shows a ghost of the removed half.
- Flip shows the other half.
- The see-through view shows the inside of a closed box.
- A view named by the agent appears in the camera menu.
- Choosing a named view moves the camera to it.
- Turning a large assembly stays smooth in the app, with the frame times recorded.
- A shared part page shows separate body colors.
- Exported 3MF colors are the same as before this phase.

### Files Likely Affected
`packages/ui/src/viewer/scene.ts`, `ViewerIsland.tsx`, `ViewCube.tsx`, `packages/workbench/src/StageTools.tsx`, `PartView.tsx`, `engine/src/nurb/color.py`, `tools.json`, `mcp_server.py`, `functions/s/[id]/index.js`

### Platforms
Workbench and desktop: build. Share page: adapt. Phones: skip, they use their own renderer. Marketing site: new screenshots after this phase.

---

## Phase 7: Motion and measuring

### Objective
Swing the lid with your hand, and get the number that decides whether a print fits.

### Rationale
Motion works for assemblies only, and measuring is between two loose points.

### Tasks
- [x] `add_hinge` records its axis and travel, and `print_in_place` turns them into a motion track.
- [x] A curved handle on the hinge, and a straight one on a slide, with the angle or distance beside it. No need to open a menu first.
- [x] Mark the positions where pieces touch. Keep a snap latch's planned overlap apart from a real jam.
- [x] Measure snaps to faces, edges and holes. A hole gives its diameter. Two faces give the smallest gap.
- [x] Keep measuring available while the part is cut or pulled apart. Say so when a distance crosses moved pieces.
- [x] Show the size of an assembly at its current position, and the room it needs to swing through.
- [x] Selecting a feature gives the chat its context, so the person can say what to change, and highlights every matching feature. No size control appears on the model.

### Success Criteria
- The battery box shows a hinge handle.
- Dragging the handle closes the lid.
- The angle is shown while dragging.
- A door that hits its frame marks where it hits.
- Clicking a hole in measure shows its diameter.
- Clicking two facing walls shows the gap between them, within 0.05 mm of the engine's own measure.
- Measuring works while the section cut is on.
- Pulling an assembly apart does not change its stated size.
- A hinged box states the height it needs to open.
- That height is within 0.2 mm of a check over the full swing.
- Clicking a battery cradle puts it in the chat box as context for the next message.
- Clicking a battery cradle shows no size control on the model.

### Files Likely Affected
`engine/src/nurb/hinges.py`, `inplace.py`, `motion.py`, `features.py`, `dimensions.py`, `probe.py`, `serve.py`, `packages/ui/src/viewer/assemblyMotion.ts`, `ViewerIsland.tsx`, `holeRims.ts`, `packages/workbench/src/MotionBar.tsx`, `PartView.tsx`, `spot.ts`

### Platforms
Workbench and desktop: build. Phones: skip for now, because their viewer has no motion.

---

## Checkpoint: is Try it still worth it?

Decided on 2026-12-22: left out for now. The reasons are in the Phase 11 section. What follows is how to ask again, if people bring it up after a release.

Ask this after Phase 7 has been in a release. Bring what people said about swinging the lid, seeing where it hits and the room it needs. If they ask for more, build Phase 11. If they don't, leave it.

---

## Phase 8: The agent shows its checks

### Objective
While the agent checks its work, you see what it is looking at.

### Rationale
Needs the section, motion and named views from Phases 6 and 7.

### Tasks
- [x] A `show` tool: a short sentence, plus a spot, a piece, a section position, a motion position or a camera view.
- [x] Play it on the stage with a labelled pointer and a smooth camera move.
- [x] "Following Claude" with Stop. Any drag by the person stops it for the turn.
- [x] Tell the agent to use it with its real checks, never as decoration.
- [x] Use the same tool to answer "where" and "how does it work" questions.
- [x] Put the view back where the person had it when the turn ends.

### Success Criteria
- A real agent run on a hinged part shows at least one pointed check.
- The pointer's label is the sentence the agent sent.
- Dragging the model stops the camera from following.
- Stop ends following without stopping the agent.
- After the turn, the section cut is as the person left it.
- After the turn, the pieces are where the person left them.
- With reduced motion on, the camera jumps instead of gliding.
- A sentence over the limit is refused with the limit in the message.

### Files Likely Affected
`engine/src/nurb/tools.json`, `mcp_server.py`, `serve.py`, `guide.py`, `packages/workbench/src/live.ts`, `PartView.tsx`, `packages/ui/src/viewer/ViewerIsland.tsx`, `desktop/src/Chat.tsx`

### Platforms
Workbench and desktop: build. Phones: skip.

---

## Phase 9: One print view

### Objective
One place answers "how do I make this?"

### Rationale
nurb has the parts already, and does more than the other tool: real slicing, print time, nesting, instructions. They sit in five different places.

### Tasks
- [x] A Design and Print switch on every part, not only in projects.
- [x] Print shows the part on the person's own bed, with print time and filament from the slicer, and a rough weight until it answers. Say which one is shown.
- [x] Group what's needed: print these, you'll also need these, put it together.
- [x] Show the assembly steps in the app, from the same source as the PDF. They have since moved from Print to a view of their own, Assemble.
- [x] "Lay on this side": click a flat face to put it on the bed, with the support check beside it.
- [x] One color per plate, for parts with several colors.
- [x] A short "How to print" for the person's slicer after a download.
- [x] Keep Open in slicer as the main button when a slicer is installed.
- [x] Bring copies, slice, hardware and instructions here, and remove their old places.

### Success Criteria
- A single part has a Print view.
- The battery box's Print view leaves the batteries off the bed.
- The batteries are listed under what else you need.
- A rough weight is labelled as an estimate.
- Laying a part on another side changes the exported 3MF.
- Laying a part on another side updates the support note.
- A two-color assembly can be split into one plate per color.
- Assembly steps shown in the app match the PDF's steps.
- With a slicer installed, Open in slicer is the main button.
- Without a slicer, the download still works.
- No feature moved here is also left in its old place.

### Files Likely Affected
`packages/workbench/src/PartView.tsx`, `PlateView.tsx`, `Slice.tsx`, `Copies.tsx`, `InstructionsRow.tsx`, `ExportSetup.tsx`, `engine/src/nurb/instructions.py`, `slicing.py`, `orient.py`, `serve.py`, `desktop/src/downloads.ts`

### Platforms
Workbench and desktop: build. Phones: skip.

---

## Phase 10: Hand edits

### Objective
Round an edge or add a hole without asking the agent.

### Rationale
Small changes take an agent turn today. nurb parts are Python, so an edit has to become clear source that survives a size change. It needs the actions beside the click from Phase 5.

The user decided on 2026-12-22 to build this phase, with limits. The trial after Phase 4 was a thin pass: 16 of 20 parts, exactly the bar, and three repeats with other clicks scored 14, 12 and 12. So the two must-pass criteria below decide whether the phase is done. If either one fails, the phase does not ship.

### Tasks
- [x] Clicking an outside edge offers "Round this edge", with a size.
- [x] Clicking a flat face offers "Add a hole here", with a diameter.
- [x] Each edit adds one named step to the part's source, with a comment that a person added it. Its size is a number box in the card at the side, never beside the click.
- [x] Tell the agent to keep hand-added steps when it rewrites a part, and to say so if it can't.
- [x] Run the normal checks after each edit, and show a new problem right away with Undo beside it.
- [x] Undo, and a history row for each edit.
- [x] When an edit can't be written safely, offer to ask the agent, with the spot already described.

### Must-pass criteria
1. nurb hides an edit where it can't work, or says clearly why and offers the agent instead.
   - On a mesh, neither edit is offered, or the reason is shown with the agent as the way forward.
   - On an edge that will not round, the same.
   - On a face with no room for a hole, the same.
2. An edit survives the agent rewriting the part. After a real agent turn that rewrites the part's source, the rounded edge and the hole are both still there, in the same place and at the same size.

### Success Criteria
- Rounding an edge adds one step to the source.
- Adding a hole adds one step to the source.
- The new step's size can be changed in a number box in the card at the side.
- The same size is in the part's sizes row.
- The rounded edge survives a change to the part's width.
- The hole survives a change to the part's width.
- Undo restores the exact source.
- An edit that breaks the build is not saved.
- An edit that causes a new blocking problem shows that problem with Undo.

### Files Likely Affected
`engine/src/nurb/edit.py`, `features.py`, `dimensions.py`, `polish.py`, `serve.py`, `guide.py`, `packages/ui/src/viewer/ViewerIsland.tsx`, `packages/workbench/src/PartView.tsx`, `sizeHandles.ts`

### Platforms
Workbench and desktop: build. Phones: skip.

### Not in this phase
Sketching, pulling a side out, bevels and copying an edit to matching edges. Each one moves nurb toward being a CAD program.

---

## Phase 11: Try it (left out for now)

The user decided on 2026-12-22 to leave this phase out for now. The plan ends at Phase 10. The reasons:
- Phase 7 already shows whether a lid closes, where it catches and the room it needs.
- nurb can't honestly say whether a snap latch holds in a drop.
- It adds a 13 MB physics engine.

Revisit it only if people ask for it after a release, and consider a small latch and hinge test print first.

### Objective
Drop a loaded box and see whether it stays shut.

### Rationale
In one test of the other tool, a drop showed the battery latch bursting open. That is worth having. But it suits boxes and hinges far more than hooks or trays, and Phase 7 may already cover most of the need. It starts only after the checkpoint says yes.

### Tasks
- [ ] Load `@mujoco/mujoco` in a worker, only when Try it opens. Bundle it, so nothing comes from the network.
- [ ] Drop it, for boxes with a lid and the objects they hold: a floor, a height, and which side lands first.
- [ ] Work out how to treat a snap latch, which holds by bending. If it can't be modelled honestly, say the latch was not tested.
- [ ] Weights come from the print settings and the held objects.
- [ ] Label every result as an estimate, and say what is not tested, such as cracking.
- [ ] End on the fit test print, which the other tool doesn't have.
- [ ] Stop after Drop it. Add Open it and Shake it only if people use this one.

### Success Criteria
- Drop it plays from the chosen height.
- Drop it plays with the chosen side landing first.
- The batteries leave the box when the lid opens in a drop.
- A result says "Estimate".
- A result says whether the latch was modelled.
- No result says a part is safe or will hold.
- A part with no lid is not offered Drop it.
- Opening a part without Try it loads no physics file.
- Drop it plays with the network off.

### Files Likely Affected
`packages/ui/src/viewer/` (new physics worker), `packages/workbench/package.json`, `PartView.tsx`, `engine/src/nurb/motion.py`, `serve.py`, `engine/pyproject.toml` for the bundled file

### Platforms
Workbench and desktop: build. Phones: skip.

---

## Post-Implementation
- [x] Repeat the battery box prompt three times and compare with the baseline in RESEARCH.md.
- [x] Repeat the UI audit: model share at 1280 x 800, controls at rest, what appears when.
- [ ] Changelog entry with each release, and site updates after Phases 3 and 6.
- [x] Update CLAUDE.md where the tool list, the layout or the module list changed.

## Notes
- Stress tests are left out for now. See Decisions Made in RESEARCH.md.
- Phases 1 to 4 can ship on their own, one release each.
- Phase 8 depends on 6 and 7. Phase 10 depends on 5, and goes ahead with limits after the trial. Phase 11 is left out for now. Every other phase can move.
- Every new tool also needs its line in `tools.json`, and its how-to in a topic file, not in `doctrine.md`. The one exception is the instruction to sketch first, because every part needs it.
- Real agent runs cost usage. Use one or two per phase, and ask before more.
