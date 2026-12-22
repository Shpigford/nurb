# Show the Work Research

## Overview
Make nurb show useful work early, answer quickly, and keep the screen calm. This build collects every item worth doing from three separate audits of 3D Builds, a competing AI CAD tool, by Opus 5.6, GPT-6.3 Astra and Gemini 4 Neon, plus a UI audit of both apps on the same part.

## Problem Statement
All three audits agree: the other tool feels fast because people see something early, not because it finishes sooner. On one shared prompt (a hinged case for 8 AA batteries) nurb showed nothing about the part for 6 minutes 23 seconds. It had a good design at 2:45. A check that took 60 seconds and found nothing refused it three times, and the agent then made the design worse to get past the check.

After that, the finished part's chat was missing the request and the answer, two sets of test designs asked the person to choose between them, and nothing said what to do next.

## User Stories / Use Cases
- I ask for a battery case. Within the first minute or so I see a rough shape and can say "no, stand them up".
- The first design that builds shows up right away, marked as still being checked.
- I drag a wall size and see the change under my finger.
- I open the finished part and find my request, the answer and what to do next, in one place.
- I look inside the part, swing the lid, and see how much room it needs to open.
- I go from "looks good" to a file in my slicer without hunting for the button.

## Baseline
Measured December 22, 2026, one run per tool, on a shared and sometimes busy Mac. `battery_box.py` beside this file is the design nurb refused. Use it to repeat the measurements.

| Measure | nurb today | The other tool |
|---|---|---|
| First sketch of the part | none | 0:35 to 1:21 |
| First real model | 6:23 | 3:56 to 5:16 |
| Size change, new value | 1.5 to 1.9 s | 0.35 to 1.0 s |
| Size change, value already seen | 1.9 s | about 0.1 s |
| Window given to the model at 1280 x 800 | 36% | 58% |
| Labels in capitals on the part page | 48 of 80 | almost none |
| Next steps offered after a reply | none | four |

| Cause in nurb | Measured |
|---|---|
| `objects.interference` with 8 batteries shown | 60.7 s, no findings. All other rules together: 0.29 s |
| The same question asked with manifold3d | 9 ms, plus 76 ms to mesh |
| Hinge clearance, `hinges.py` `room()` | about 75% of the battery box build |
| Remembering hinge clearances | snap catch 1.2 s to 0.35 s, floor 1.5 s to 1.0 s, wall about 10% |
| Sibling cache in an assembly | never hits in the app. Gearbox: 0.63 s each time, about 0 s when the files are left alone |
| Checks as a share of a rebuild | gridfinity shelf 227 of 698 ms, hinged box 121 of 2,301 ms |

## Technical Research

### Approach Options
1. **Match the other tool feature by feature.** A new kernel, a new language, photo-real scenes. Rejected by all three audits. A warm rebuild of one bracket took 24 ms in nurb and 14 ms there, so the kernel is not the problem.
2. **Only fix speed.** Cheap, and it helps every part. But the wait before the first shape is mostly the agent thinking, so nurb would still look idle.
3. **Fix what hides good work, then show work earlier, then calm the page, then add depth.** Each step stands on its own.

### Recommended Approach
Option 3. Remove the blocks first, because they are small and measured. Then the sketch, which all three audits put at or near the top. Then faster sizes, the page layout, looks, motion and printing. The two large bets come last, and each has a checkpoint first: a 20-part trial for hand edits, and what people say about motion for Try it.

### How each fix works
- **The overlap rule.** Ask manifold3d whether the part and the object overlap. Only when they do, run today's depth measure on that object. Touching is not cutting: the battery box reads 0.009 mm³ of overlap per battery and must stay clean. Scans can be open meshes that manifold3d refuses, so those keep today's path.
- **Checks that run out of time.** `trials.guard_sources` raises `Refused` on a timeout. It should save instead, mark the check unfinished, and let the normal build report it. A real failure still refuses.
- **The sibling cache.** `materialize` deletes and rewrites the folder on every build on purpose, so `assembly._stamp` always sees new times. Stamp the contents of the project's files instead of their times. A slider changes no file, so siblings are reused. Any saved edit still rebuilds them all, which is safe.
- **Hinge clearances.** Keep a small, bounded store in the worker, keyed by everything the shape depends on: the knuckle outline, gap, travel, direction and bed. A key built only from vertices and edge lengths can confuse two different curves. Hand out copies, never the stored shape. Joining all steps in one call was tested and is about 4 times slower.
- **Whole builds.** `build_runs` already stores the GLB, findings and values for each run. Reuse a run when the revision, values, printer and project contents all match.
- **The sketch.** The agent sends a short list of simple shapes. They are drawn in the viewer, never built by the kernel, never saved as a revision, and gone when the first real build lands.
- **Design cards nobody needs.** The agent used `compare_designs` to time its own ideas. Hide a "Choose a design" card once the agent has saved the part itself in the same turn.
- **Print-in-place hinges.** `add_hinge` knows the axis and the travel, but `print_in_place` records no motion, so the battery box gets no preview. Record a track the way `motion.hinge_track` does for assemblies.

### Required Technologies
- manifold3d and build123d: already dependencies.
- three.js 0.185: already bundled. `RoomEnvironment` with `PMREMGenerator.fromScene` gives soft light with no download. `PCFSoftShadowMap` is deprecated from r186, so use `PCFShadowMap`.
- `@mujoco/mujoco` (official, Apache-2.0, 4.2.0, 13 MB unpacked): Phase 11 only.

### Data Requirements
- A sketch per project, in memory only, sent over the existing `/ws` bus.
- A content digest per build, stored with the run.
- A flag on a run whose checks did not finish.
- Named views saved by the agent, per part.
- No new tables expected.

## Platforms
| Platform | Decision |
|---|---|
| Workbench page, in the app and the browser | **build**, every phase |
| Desktop shell | **build**: chat, tabs, library and next steps |
| iPhone and iPad | **adapt**: the sketch, the copied messages and next steps. The rest of the page layout is desktop only |
| Android | **adapt**: the same set as iPhone |
| Share page (nurb.app/s) | **adapt**: the new light and body colors in Phase 6 |
| Marketing site | **build** after Phases 3 and 6, because the product's look and first minute change. Changelog with each release |

## UI/UX Considerations
How the other tool stays calm, and what to take from it:
- Tools appear when they can be used. An empty design has none.
- Actions sit beside the thing that was clicked.
- A tool replaces the bar instead of adding a second one.
- A colored frame says who is working: the agent, or you.
- Reset exists only when there is something to reset.

What to keep from nurb, because it is better: the choices about a part in plain sight, view menu items with words, one clear download button, and problems marked on the part.

The audit also said to keep sliders in plain sight. That was one auditor's opinion, and there is no usage data behind it. The user decided against it on 2026-12-22: they make changes in the chat, and a row of sliders took a large part of the screen for a rare edit. 3D Builds has no sliders for sizes either, only number boxes. So counts, options and on or off stay in view, and plain sizes are number boxes behind one row.

What not to copy: icon buttons with no labels, one word used for two things, and a history that mixes scene saves with shape changes.

References: a floating canvas toolbar with a single object panel ([Krea](https://mobbin.com/screens/1afb1366-7b6c-4538-8d3e-ced25ade4b66)), and a blue frame with one Done button for a mode ([Rive](https://mobbin.com/screens/a21ef588-6033-4665-b4dc-c734fdac0220)). The Taste profile asks for clear hierarchy, generous spacing, medium sans-serif type and few dense blocks. Each phase still runs the design skill with its own references and mockups.

## Integration Points
| Area | Where |
|---|---|
| Overlap rule | `engine/src/nurb/objects.py` `interference` |
| Save gate | `engine/src/nurb/trials.py`, `mcp_server.py` `_guard_source` |
| Sibling cache | `engine/src/nurb/assembly.py` `_stamp`, `_build` |
| Stored builds | `engine/src/nurb/engine_run.py` `run_build`, `record_build` |
| Hinges and motion | `engine/src/nurb/hinges.py`, `inplace.py`, `motion.py` |
| Agent tools | `engine/src/nurb/tools.json`, `mcp_server.py` `HANDLERS`, `guide.py`, `doctrine.md`, `topics/` |
| Library chat to part | `desktop/src/LibraryChat.tsx`, `desktop/src-tauri/src/turns.rs` |
| Chat cards and buttons | `desktop/src/Chat.tsx`, `packages/workbench/src/Transcript.tsx` |
| Waiting screen | `packages/workbench/src/DesignWait.tsx`, `PartView.tsx` |
| Viewer | `packages/ui/src/viewer/scene.ts`, `ViewerIsland.tsx`, `assemblyMotion.ts` |
| Page tools and sizes | `packages/workbench/src/StageTools.tsx`, `sizeHandles.ts`, `packages/ui/src/panels/ParamsPanel.tsx` |
| Printing | `packages/workbench/src/PlateView.tsx`, `Slice.tsx`, `Copies.tsx`, `InstructionsRow.tsx`, `engine/src/nurb/instructions.py` |
| Phones | `desktop/src-tauri/src/phone/ops.rs`, `relay/PROTOCOL.md`, `ios/`, `android/` |

## Every item, and where it lands
| Item | Raised by | Phase |
|---|---|---|
| Fast overlap rule | Opus | 1 |
| A timeout never blocks a save | Opus | 1 |
| Working sibling cache | Astra and Neon disagreed, the check settled it | 1 |
| Hide the agent's own test designs | Opus | 1 |
| Open a new part at once | Opus | 2 |
| Request and answer in the part's chat | Opus | 2 |
| Next steps after a reply | Neon, Opus | 2 |
| History rows that say what changed | all three | 2 |
| Real part names in tabs | Opus | 2 |
| Rough sketch first | all three | 3 |
| Working and finished shown on the stage | Neon, Opus | 3 |
| Instant preview while dragging | Astra, Opus | 4 |
| Remember builds and hinge clearances | all three | 4 |
| Geometry before the checks | Neon, Opus | 4 |
| Panels that float and fold | Opus | 5 |
| Tools that fit the part | Opus | 5 |
| Actions beside what you clicked, hide and isolate | Neon, Astra | 5 |
| Sentence case, calm unsaved changes | Opus | 5 |
| Light, shadows, crisp edges | Neon | 6 |
| Hatched section, ghost, mm, flip | Neon, Astra | 6 |
| See-through, colors per body | Neon, Opus | 6 |
| Named views from the agent | Opus | 6 |
| Hinge handle, print-in-place motion | Neon, Opus | 7 |
| Gap between faces, hole diameters | Neon, Opus | 7 |
| Room needed to open | Astra | 7 |
| Measure while cut or pulled apart | Astra | 7 |
| Sizes beside the selected feature | Astra, Opus | 7 |
| The agent points at what it checks | Neon, Opus | 8 |
| One print view, bed options, how to print | Astra, Neon | 9 |
| Try it, starting with Drop it | all three | 11, after a checkpoint |
| Hand edits: round an edge, add a hole | Neon, Opus | 10, after a trial |
| Stress tests on real shapes | Neon | left out for now |

## Risks and Challenges
- **A sketch that misleads.** It must look unfinished, and nothing can be measured, exported or sliced from it.
- **Stale results.** Any cache can serve the wrong shape. Every key includes contents, and tests change one input at a time.
- **Skipping a check hides a real problem.** Only a timeout saves. The part says its check is unfinished until it finishes.
- **A calmer page hides features.** Every feature still needs a visible place. Move things, don't bury them.
- **Claims about strength.** The bending check has no reviewed materials today. Phase 11 must not say a part will hold.
- **Copying.** Take ideas only. No code, text, icons, models or scenes from the other tool.

## Decisions Made
- Keep Python, build123d and OCCT. No new kernel, language or browser build.
- Keep real slicing, fit tests, measurements and the print rules at the center.
- Hand edits are limited to rounding an edge and adding a hole, and only if at least 16 of 20 real parts keep both edits after a size change. The risk is known: issue #55 reports edge selection that became unreliable after cuts, even for the agent.
- Try it is decided after Phase 7. The one request near it, issue #650, asks to see an assembly move, which Phase 7 covers. If it goes ahead, it starts with Drop it for boxes.
- Stress tests are left out for now. If they come back: TetGen is AGPL, so nurb can't ship it, and Netgen and fTetWild need a license check. Results need checking against printed parts first (`docs/better-prints/BENDING.md`), because a wrong answer about strength can hurt someone.
- Left out, with the reason: draft mode while dragging (no gain on hinged parts), skipping the feature list (it takes 0 ms), joining hinge steps in one call (slower), photo-real hands and rooms (large, little use for printing), and mouse presets copied from professional CAD (nurb is for hobbyists).
- Lowering the picture quality on heavy scenes is not a task. Profile first, and add it only if frames are missed.

## Unconfirmed
- How long the first sketch will take in nurb. The other tool's runs took 35 to 81 seconds.
- How the page feels on touch. The UI audit used a mouse and scripted clicks.
- How often the overlap rule times out for real users. Check crash reports and any stored refusals in Phase 1.

## Open Questions
- Phase 5 changes the whole part page. The mockups need a yes before any code.
- Whether a snap latch, which holds by bending, can be modelled honestly in a drop (Phase 11).

## References
- [three.js RoomEnvironment](https://github.com/mrdoob/three.js/blob/dev/docs/pages/RoomEnvironment.html), [PMREMGenerator](https://github.com/mrdoob/three.js/blob/dev/docs/pages/PMREMGenerator.html)
- [MuJoCo JavaScript bindings](https://raw.githubusercontent.com/google-deepmind/mujoco/main/wasm/README.md)
- [TetGen for Python, with its license note](https://pypi.org/p/tetgen)
- Earlier work this builds on: `docs/better-prints/`, `docs/hardware/`
