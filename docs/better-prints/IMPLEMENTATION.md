# Better prints implementation plan

## Overview

Make the first print more likely to work while keeping the familiar part, conversation and export flow. See [research](RESEARCH.md) for evidence and decisions. Start each run from [progress](PROGRESS.md). Idea numbers identify the original capabilities. Phase numbers give the recommended build order.

## Prerequisites

- Read the repository guide. Use scratch data for every test, including the viewer and phone host. Keep private evaluation data out of Git. Favor existing fixtures and synthetic pairs with known measurements.
- Start a phase when every phase in its Requires column has **Verified: Yes** in [progress](PROGRESS.md). This means each listed success criterion passed independent verification. Independent rows can run in separate worktrees with agreement on shared files.
- Record the baseline task, expected physical outcome, adverse case and comparison method before editing. For a claim about improvement, set the release threshold before seeing results. Record sample count, misses, false positives, time and cost. A demo alone establishes no population-wide gain.
- Run the design workflow before a changed interaction. Record references, Paper file and artboard when available, rendered screenshots and accessibility checks. No new always-visible controls or required decisions for the ordinary spacer task.
- Record outstanding platform, compatibility and accessibility checks in the [pre-release checklist](PROGRESS.md#pre-release-checklist). They block release only. If a check exposes a failed success criterion, reopen that phase and block dependent work until the criterion passes again.

## Delivery routes

Implement the assigned route in each phase. Before release, complete its platform checks and provide an undo or disable path that leaves existing parts and static links usable.

| Route | Implementation tasks included in each assigned phase | Required evidence before release |
| --- | --- | --- |
| Part | Use the engine and shared workbench first. Update affected MCP outputs and paired client operations. Use native sheets, touch controls or existing chat for the equivalent task. | Run the first criterion separately on macOS, Windows, Linux, served browser, remote computer, iPhone, iPad and Android. Compare underlying results through MCP. |
| Turn | Use the desktop runner and selected provider. Send from desktop and each paired client. Expose resulting evidence in the served workbench and external tools without inventing a second runner. | Repeat the first criterion per desktop OS, remote session and mobile client. Confirm identical persisted evidence via browser and MCP. Close the chat during one turn. |
| Publish | Build owner actions into Share and adapt phone sharing. Keep public code in the website and isolated service. No arbitrary rebuild through private phone operations. | Exercise owner flow on each Part client. Repeat visitor or preview criterion on desktop, iPhone, iPad and Android browsers. Test a static link on an older client. |
| Invite | Use the desktop host, browser guest and native deep links. Extend the relay contract for scoped grants. Never offer guest capabilities through ordinary public links. | Repeat the invitation scenario with each desktop OS as host. Exercise joining, leaving and revocation from browser, iPhone, iPad and Android. Test a remote owner session. |
| SDK | Use the local engine on all three desktop systems. No mobile runtime, public website, relay or app navigation change because this is a developer client. | Run the example on each desktop OS. Compare with a served workbench build and external MCP. |

Before each release, check affected clients against older peers. Exercise iPad split view, pointer and keyboard separately from iPhone. Test Android touch and TalkBack, iOS VoiceOver, keyboard-only web use, reduced motion and both themes. Run `ios/bin/e2e` and the Android connected smoke test for paired paths.

Keep new fields optional and hide unavailable actions. Phone changes include `desktop/src-tauri/src/phone/`, `relay/PROTOCOL.md`, `ios/nurb/` and `android/app/src/main/java/app/nurb/android/`. Update product copy only for verified claims. Unpublished local work must remain offline-capable apart from its existing agent needs.

## Phase summary

Phases 1 and 2 meet the prerequisites for Phase 3. Track [release QA](PROGRESS.md#pre-release-checklist) separately.

| Phase | Idea | Release | Requires | Route |
| --- | --- | --- | --- | --- |
| 1 | 1 | [Read the reference before modeling](#phase-1-read-the-reference-before-modeling) | None | Turn |
| 2 | 2 | [Check the part against the request](#phase-2-check-the-part-against-the-request) | None | Part |
| 3 | 3 | [Review the result independently](#phase-3-review-the-result-independently) | 1, 2 | Turn |
| 4 | 5 | [Try difficult sizes before the user does](#phase-4-try-difficult-sizes-before-the-user-does) | 2 | Part |
| 5 | 16 | [Learn from fit tests](#phase-5-learn-from-fit-tests) | 2 | Part |
| 6 | 6 | [Build from a dimensioned drawing](#phase-6-build-from-a-dimensioned-drawing) | 1, 2 | Turn |
| 7 | 8 | [Keep track of a named feature](#phase-7-keep-track-of-a-named-feature) | 2 | Part |
| 8 | 11 | [Keep everyday promises through edits](#phase-8-keep-everyday-promises-through-edits) | 2, 7 | Part |
| 9 | 9 | [Show what a dimension controls](#phase-9-show-what-a-dimension-controls) | 7 | Part |
| 10 | 7 | [Resize a feature directly](#phase-10-resize-a-feature-directly) | 8, 9 | Part |
| 11 | 10 | [Compare revisions and keep selected changes](#phase-11-compare-revisions-and-keep-selected-changes) | 2, 7 | Part |
| 12 | 12 | [Recover editable features from CAD and STL](#phase-12-recover-editable-features-from-cad-and-stl) | 4, 7 | Part |
| 13 | 12 | [Recover a part from a noisy scan](#phase-13-recover-a-part-from-a-noisy-scan) | 12 | Part |
| 14 | 13 | [Move a mechanism to the catch](#phase-14-move-a-mechanism-to-the-catch) | 7, 9 | Part |
| 15 | 4 | [Compare genuinely different designs](#phase-15-compare-genuinely-different-designs) | 3, 4 | Turn |
| 16 | 20 | [Change matching parts together](#phase-16-change-matching-parts-together) | 4, 8 | Part |
| 17 | 17 | [Compare a print with its design](#phase-17-compare-a-print-with-its-design) | 5, 13 | Part |
| 18 | 14 | [Estimate bending under a known load](#phase-18-estimate-bending-under-a-known-load) | 2, 5 | Part |
| 19 | 15 | [Optimize against a stated goal](#phase-19-optimize-against-a-stated-goal) | 4, 15, 18 | Part |
| 20 | 18 | [Prove a shared part can rebuild away from home](#phase-20-prove-a-shared-part-can-rebuild-away-from-home) | 2, 4 | Publish |
| 21 | 18 | [Customize any self-contained shared design](#phase-21-customize-any-self-contained-shared-design) | 20 | Publish |
| 22 | 19 | [Embed the configurator](#phase-22-embed-the-configurator) | 21 | Publish |
| 23 | 21 | [Look at a part together](#phase-23-look-at-a-part-together) | 7 | Invite |
| 24 | 21 | [Edit together without losing work](#phase-24-edit-together-without-losing-work) | 11, 23 | Invite |
| 25 | 22 | [Build a generator outside the app](#phase-25-build-a-generator-outside-the-app) | 2, 4 | SDK |

## Phase 1: Read the reference before modeling

**Status:** Complete (#744). Success criteria verified.

**Objective** Keep the opening of a photographed clip on the correct side. **Rationale** A second look after building can repeat the builder's first mistake.

### Tasks
- [x] Route relevant reference photos to an isolated, read-only session before design. Supply the image and physical question only. Preserve the initial acknowledgment. Exclude receipts, inventory scans and unrelated attachments.
- [x] Reserve immediately before each auxiliary dispatch under the original message ID. Start with a two-call ceiling across hardware batches, format retries, sign-in replay, review, repair and alternatives. Preserve unprocessed attachments and report incomplete inventory scans. Pin provider, enforce cancellation, deadline and output bounds, and skip if isolation cannot be enforced.
- [x] Keep attributed observations separate from generated geometry. Preserve corrections across follow-ups. Surface only consequential uncertainty through chat. Compare first builds with the ordinary path on paired mirrored fixtures.

### Success criteria
- A blinded mirrored-clip pair produces opposite opening directions in the built solids.
- A photo without scale contributes no measured millimeters.
- The fake runner records zero auxiliary calls for a text-only rename.
- A five-photo turn with a malformed reply, simulated review and sign-in replay dispatches at most two extra calls.
- A provider switch cannot redirect pending reference material.
- Stopping a turn prevents a delayed observation from reaching the next part.

**Files likely affected** `desktop/src-tauri/src/turns.rs`, `desktop/src-tauri/src/turns_tests.rs`, `desktop/src-tauri/src/hardware.rs`, `desktop/src-tauri/src/acp.rs`, `desktop/src-tauri/src/claude.rs`, `engine/src/nurb/mcp_server.py`, `engine/src/nurb/tools.json`, `engine/tests/test_photos.py`

## Phase 2: Check the part against the request

**Status:** Complete (#747). Success criteria verified.

**Objective** Show when a printable part misses a requested dimension. **Rationale** Checks need an independent target before any automatic repair is trustworthy.

### Tasks
- [x] Add optional typed predicates for extents, solid count, volume and named print findings. Validate units, tolerance, source and criterion ID on pin or amend. Keep prose inert.
- [x] Evaluate against the built object on all build paths. Persist actual and target with provenance. Invalidate on changed spec, shared input, override or failed build. Keep ordinary print verdicts distinct.
- [x] Show mismatches in existing checks and agent results. Distinguish missing proof from success in phone replies, notification readiness and last-good previews. Exercise legacy payloads.

### Success criteria
- A 48 mm body requested at 50 ± 0.1 mm exposes a 2 mm miss even with passing print checks.
- Amending the target invalidates the old result before another build finishes.
- An unsupported legacy criterion remains unevaluated.
- A failed rebuild cannot show a previous requirement as satisfied.

**Files likely affected** `engine/src/nurb/tools.json`, `engine/src/nurb/spec.py`, `engine/src/nurb/db.py`, `engine/src/nurb/engine_run.py`, `engine/src/nurb/probe.py`, `engine/src/nurb/serve.py`, `packages/workbench/src/api.ts`, `packages/workbench/src/verdict.ts`, `desktop/src-tauri/src/phone/ops.rs`, `engine/tests/test_spec.py`

## Phase 3: Review the result independently

**Status:** Complete. Success criteria verified.

**Objective** Catch a design mistake before the final reply. **Rationale** Geometric checks alone can miss a reversed slot or an omitted feature.

### Tasks
- [x] Trigger a read-only review for ambiguous or consequential changes. Give it the original brief, observations, fresh views and measured evidence without the builder's explanation. Reserve budget before starting.
- [x] Route supported discrepancies back through the authorized edit path once. Include any extra repair invocation in the cap. Rebuild and rerun checks. Preserve user intent, locks and approvals.
- [x] End on disagreement, exhausted budget or stale revision with a specific caveat in the existing reply. Keep one conversation entry for the outcome. Compare missed defects and unwanted edits on a blinded set.

### Success criteria
- An omitted slot seeded in a test build is flagged independently.
- An in-budget repair produces a measured passing revision.
- An exhausted turn performs no additional repair call.
- A real reviewer on a photo turn stays within the shared two-call ceiling.
- A review returning after a newer user edit cannot overwrite that edit.

**Files likely affected** `desktop/src-tauri/src/turns.rs`, `desktop/src-tauri/src/turns_tests.rs`, `desktop/src-tauri/src/acp.rs`, `engine/src/nurb/mcp_server.py`, `engine/src/nurb/guide.py`, `engine/src/nurb/render.py`

## Phase 4: Try difficult sizes before the user does

**Status:** Complete. Success criteria verified.

**Objective** Catch a disappearing wall or frozen hole pattern before recommending a size. **Rationale** Disposable builds also make later comparisons safe.

### Tasks
- [x] Build in approved, bounded scratch trials. Sample both directions, count transitions, neighboring coupled values and return to baseline. Use draft only to shortlist.
- [x] Recheck suspects at full quality. Cancel on edit. Record exact failing inputs, rule and corrective guidance. Keep samples out of the live run, history, fit state and sync.
- [x] Prevent known invalid previews from being saved as defaults. Give the nearest tested working value in the existing size control. Validate unsampled input on use without claiming the whole interval is safe.

### Success criteria
- A coupled failure missed by either single slider is reproduced in the trial fixture.
- A requested two-solid variant that still produces one solid fails its count check.
- Canceling a trial leaves the visible run ID unchanged.
- An unsampled value receives its own check before acceptance.

**Files likely affected** `engine/src/nurb/engine_run.py`, `engine/src/nurb/variants.py`, `engine/src/nurb/checks.py`, `packages/workbench/src/useParamBuild.ts`, `packages/ui/src/panels/ParamsPanel.tsx`, `engine/tests/test_variants.py`

## Phase 5: Learn from fit tests

**Objective** Start a familiar fit closer to what worked on this printer. **Rationale** Comparable observations take time to collect even when software work is fast.

### Tasks
- [x] Capture the exported coupon identity, fit family, axis, starting clearance and print setup with each outcome. Retain legacy offers without silently upgrading their provenance.
- [x] Learn from a direct report in the part chat when the last saved STL or 3MF identifies one provisional clearance. Count each download once.
- [x] Automatically adjust new provisional clearances after three or more unanimous matches. Keep the table start when outcomes conflict or evidence is sparse. Leave the existing optional long-print suggestion alone.
- [ ] Measure the rule against held-out repeat prints before claiming better fit.
- [x] Show why a provisional number changed in the existing measurement detail. Allow correction. Invalidate on setup change and keep personal evidence out of exports to other people.

### Success criteria
- Two reports for one exported coupon count as one observation.
- Changing the nozzle disqualifies its previous correction.
- An explicit caliper dimension survives automatic tuning unchanged.
- Held-out coupon results show fewer missed fits than the unchanged table start before claiming a physical improvement.

**Files likely affected** `engine/src/nurb/fit_tests.py`, `engine/src/nurb/measurements.py`, `engine/src/nurb/machines.py`, `engine/src/nurb/db.py`, `packages/workbench/src/FitTest.tsx`, `engine/src/nurb/share.py`

## Phase 6: Build from a dimensioned drawing

**Objective** Turn a drawing or datasheet into a part whose critical sizes can be traced back to the page. **Rationale** Callouts provide independent targets for the same measurement checks.

### Tasks
- [x] Use the existing attachment path for PDFs and images. Preserve page, view, leader, label, units and tolerance. Treat document contents as data. Bound page count and rendering work.
- [x] Resolve diameter, radius, repeated features, hidden edges and conflicting views. Ask about only an essential unresolved dimension. Never infer absolute size from image pixels.
- [x] Map the chosen callouts to keyword defaults and checks. Link measurement detail to the source region. Keep unsupported provider behavior explicit.

### Success criteria
- An inch drawing with a half-inch bore yields a 12.7 mm target.
- Two conflicting callouts for one critical dimension produce one focused question.
- Selecting a derived size reveals the correct page of a multipage fixture.
- An instruction printed in a drawing cannot authorize a tool action.

**Files likely affected** `desktop/src-tauri/src/claude.rs`, `desktop/src-tauri/src/acp.rs`, `engine/src/nurb/tools.json`, `engine/src/nurb/spec.py`, `engine/src/nurb/measurements.py`, `packages/ui/src/MeasurementCard.tsx`

## Phase 7: Keep track of a named feature

**Objective** Keep 'cable exit' attached to the same opening after a resize. **Rationale** A trustworthy match is a prerequisite for local edits.

### Tasks
- [x] Attach optional part-scoped roles to supported holes, planar faces and slots. Resolve each against geometry and its neighbors. Store mesh mapping only for the exact run.
- [x] Reconcile a role after a rebuild. Treat ambiguous, deleted or split matches as unresolved. Preserve existing point labels without guessing a migration.
- [x] Use the existing point and label actions for confirmation or reassignment. Extend checks to bore diameter, count and center spacing using verified roles.

### Success criteria
- A relocated labeled hole retains its name after remeshing.
- Two equally plausible holes produce no automatic match.
- Deleting the opening leaves the label available for reassignment.
- A 48 mm spacing on a 50 mm target reports the measured mismatch.
- Growing a pattern from two holes to four without changing the actual count fails its check.

**Files likely affected** `engine/src/nurb/labels.py`, `engine/src/nurb/builder.py`, `engine/src/nurb/probe.py`, `packages/ui/src/viewer/ViewerIsland.tsx`, `packages/workbench/src/Labels.tsx`, `engine/tests/test_labels.py`

## Phase 8: Keep everyday promises through edits

**Objective** Honor 'keep the holes centered' when the plate grows. **Rationale** Stable feature roles make relationships measurable without a sketch editor.

### Tasks
- [x] Translate plain requests into a small set of relationships such as center, equal spacing and fixed gap. Keep derived math in the part function and expected relations in the brief.
- [x] Apply the same rules to chat, slider, saved variant and restored geometry. Resolve conflicts against measured or explicitly locked dimensions before writing.
- [x] Use the existing conversational explanation for contradictory requests. Let a person amend a rule in words. Keep prior revisions reproducible.

### Success criteria
- A 60 mm pattern remains centered on plates of 80 and 100 mm.
- A conflicting locked width survives an impossible gap request.
- An explicitly released relationship stops constraining the next revision.

**Files likely affected** `engine/src/nurb/spec.py`, `engine/src/nurb/tools.json`, `engine/src/nurb/registry.py`, `engine/src/nurb/edit.py`, `engine/src/nurb/probe.py`, `packages/workbench/src/PartView.tsx`

## Phase 9: Show what a dimension controls

**Objective** Point to a size and see the affected geometry. **Rationale** Showing the verified relationship is useful even before it can be dragged.

### Tasks
- [x] Expose verified parameter-to-role mappings from the build. Hide ambiguous mappings. Avoid a speculative rebuild on hover.
- [x] Use focus, hover or tap to highlight only the relevant regions. Name the affected feature for assistive technology. Provide the reverse lookup from a selected region.
- [x] Clear transient highlights on exit, new build, history preview or part switch. Preserve orbit and selection.

### Success criteria
- Focusing hole diameter highlights the rims without highlighting the outer wall.
- Tapping a mapped rim reveals its existing size control.
- Switching parts while focused clears the highlight before the next mesh paints.

**Files likely affected** `packages/workbench/src/sizeHandles.ts`, `packages/workbench/src/PartView.tsx`, `packages/ui/src/panels/ParamsPanel.tsx`, `packages/ui/src/viewer/ViewerIsland.tsx`

## Phase 10: Resize a feature directly

**Objective** Widen a bore or move a mapped wall by touching the part. **Rationale** Reuse preview and apply so a drag is an ordinary reversible size change.

### Tasks
- [x] Extend outer handles to verified bores, wall offsets and planar positions. Project gestures onto a known axis. Suppress handles for locked or ambiguous geometry.
- [x] Preview through the same parameter path. Reject stale responses and constraint violations. Preserve camera and provide tap-to-type, keyboard, cancel and undo.
- [x] Apply one checked default change per accepted gesture. Reopen the part and verify the source and model agree.

### Success criteria
- A typed 8 mm bore matches the measured result of dragging to 8 mm.
- Canceling a drag creates zero revisions.
- Reopening an accepted resize shows the new diameter.
- Orbiting an unselected face changes no dimension.

**Files likely affected** `packages/workbench/src/PartView.tsx`, `packages/workbench/src/SizeTag.tsx`, `packages/workbench/src/useParamBuild.ts`, `packages/ui/src/viewer/ViewerIsland.tsx`, `engine/src/nurb/edit.py`

## Phase 11: Compare revisions and keep selected changes

**Objective** See what changed and restore just one supported dimension. **Rationale** Selective restoration is safe where feature identity and input independence are known.

### Tasks
- [x] Compare any two available built revisions in the same coordinate frame. Keep read-only history independent of current labels and export.
- [x] Show additions, removals and measured differences with a tap toggle and text. Label render-only differences as approximate. Handle a revision without geometry.
- [x] Offer selective reapplication for independent mapped values only. Recheck current dependencies and base revision. Preserve full restore for coupled edits.

### Success criteria
- A moved hole shows material removed at its new location.
- Reapplying the prior diameter preserves an unrelated height edit.
- Canceling comparison returns to the original camera.
- A missing historic build never substitutes current geometry.

**Files likely affected** `packages/workbench/src/History.tsx`, `packages/workbench/src/PartView.tsx`, `engine/src/nurb/serve.py`, `engine/src/nurb/edit.py`, `packages/workbench/src/History.test.tsx`

## Phase 12: Recover editable features from CAD and STL

**Objective** Change the bolt pattern in a downloaded bracket without redrawing it. **Rationale** Clean solids and designed meshes give a controlled baseline before noisy captures.

### Tasks
- [x] Keep originals and units. Read analytic STEP features first. Group flat faces and fit round features in STL with explicit error bounds. Start with plates, holes, fillets and repeated patterns.
- [x] Generate an ordinary editable part with only supported dimensions. Keep unexplained geometry intact or return the existing mesh workflow with a specific reason.
- [x] Compare the reconstructed base with the original in both directions. Flex one recovered dimension and check untouched features. Present the result in the normal viewer.

### Success criteria
- Changing a recovered STEP hole leaves the plate outline unchanged.
- A faceted STL bore is recovered within the fixture's declared tolerance.
- An unsupported organic input remains available unchanged.
- A reconstruction with a filled-in slot is rejected by the comparison.

**Files likely affected** `engine/src/nurb/mesh.py`, `engine/src/nurb/meshpart.py`, `engine/src/nurb/objects.py`, `engine/src/nurb/compare.py`, `engine/src/nurb/probe.py`, `engine/tests/test_mesh.py`

## Phase 13: Recover a part from a noisy scan

**Objective** Turn a scan into an adjustable replacement while keeping uncertain fit dimensions provisional. **Rationale** Real captures add missing surfaces, unknown scale and ambiguous pose.

### Tasks
- [x] Require known units or a reference length. Identify reliable overlap and candidate poses. Refine rigidly without scale or reflection. Reject low coverage and ambiguous alignment.
- [x] Reuse supported feature recovery on observed regions. Preserve a coverage mask and residuals. Never reconstruct a hidden fit face as measured fact.
- [x] Use the existing scan import or native capture, measurement question and fit-test flow. Keep raw capture private.

### Success criteria
- A rotated asymmetric scan yields the same supported sizes as its aligned counterpart.
- A mirrored scan cannot pass as a proper rigid alignment.
- A scan lacking scale asks for one known distance.
- An occluded fit face remains unconfirmed.

**Files likely affected** `engine/src/nurb/scan.py`, `engine/src/nurb/objects.py`, `engine/src/nurb/object_fit.py`, `engine/src/nurb/compare.py`, `engine/tests/test_scan.py`, `engine/tests/test_compare.py`

## Phase 14: Move a mechanism to the catch

**Objective** Drag the moving piece itself and see the first sampled interference. **Rationale** The engine already sweeps coupled motion. Make that result directly explorable.

### Tasks
- [x] Map a moving role to the existing hinge or drive range. Reuse assembly poses and clearance findings. Add a drawer and linked gear fixture.
- [x] Scrub by dragging the moving piece or entering a position. Distinguish intended contact, near clearance and overlap. Explain the sampled limit without implying continuous proof.
- [x] Keep playback transient. Stop on rebuild, support reduced motion and leave print orientation unchanged.

### Success criteria
- The gearbox example moves its driven members from one gesture.
- The drawer fixture identifies the same first sampled collision as the engine.
- Touch input reaches the collision without dragging.
- Export after scrubbing retains the configured print pose.

**Files likely affected** `engine/src/nurb/assembly.py`, `engine/src/nurb/checks.py`, `packages/workbench/src/PartView.tsx`, `packages/ui/src/viewer/ViewerIsland.tsx`, `engine/tests/test_motion_clearance.py`

## Phase 15: Compare genuinely different designs

**Status:** Complete. Success criteria verified.

**Objective** Choose between a clip and a screw mount when the tradeoff matters. **Rationale** Comparable evidence makes alternatives useful without adding a mandatory chooser.

### Tasks
- [x] Generate distinct constructions together within the turn budget. Use parallel isolated trials only for relevant open choices. Normalize the brief, material and slicing settings.
- [x] Discard failed candidates. Rank by requested priorities, measured fit and available estimates. Present up to two meaningful options in chat. Keep a single clear winner in the normal flow.
- [x] Promote only the selected construction through ordinary approval and revision handling. Expire unchosen work. Do not store different mechanisms as parameter presets.

### Success criteria
- A no-drilling request excludes a screw-only candidate.
- Two distinct feasible mounting methods show their practical tradeoff.
- No slicer produces no invented print-time comparison.
- A discarded option creates no library part.

**Files likely affected** `desktop/src-tauri/src/turns.rs`, `engine/src/nurb/engine_run.py`, `engine/src/nurb/slicing.py`, `engine/src/nurb/variants.py`, `desktop/src/Chat.tsx`

## Phase 16: Change matching parts together

**Objective** Adjust the rail once without breaking any of the bins that use it. **Rationale** Sharing a number is valuable only when all affected parts still work.

### Tasks
- [x] Use existing duplication and use-site analysis on finished parts. Confirm physical meaning before connecting settings. Ignore unrelated equal numbers and derived expressions.
- [x] Trial all dependent parts, saved variants, mating checks and assemblies against one dependency snapshot. Report the specific blocker in project chat.
- [x] Commit the selected change atomically after validating all parent revisions. Preserve grouped undo, invalidate affected results and handle concurrent edits.

### Success criteria
- The Notch fixture rebuilds each dependent bin after changing its rail interface.
- An unrelated part with the same numeric value stays untouched.
- A single failing dependent leaves all saved defaults unchanged.
- Undo restores the entire accepted set.

**Files likely affected** `engine/src/nurb/shared.py`, `engine/src/nurb/extract.py`, `engine/src/nurb/engine_run.py`, `engine/src/nurb/db.py`, `packages/workbench/src/FolderOverview.tsx`, `engine/tests/test_notch_fit.py`

## Phase 17: Compare a print with its design

**Objective** Explain why the physical lid sticks even though the model clears. **Rationale** A print can now be compared in the right frame with the right printer history.

### Tasks
- [x] Associate a photo, measured distance or scan with the exact printed revision, overrides and machine. Warn when the current design differs.
- [x] Reuse rigid alignment and coverage. Separate extra material, missing material and unseen regions. Keep ordinary photographs qualitative. Ask for one measurement only if it changes the remedy.
- [x] Propose a reversible correction with a small retest. Require confirmed evidence before feeding a printer-specific outcome back into learning.

### Success criteria
- A known oversize lip is reported in the correct direction.
- A single unscaled photo never produces a numerical correction.
- An older print compares to its exported geometry after a resize.
- An unconfirmed suggestion cannot change future clearance estimates.

**Files likely affected** `engine/src/nurb/compare.py`, `engine/src/nurb/scan.py`, `engine/src/nurb/fit_tests.py`, `engine/src/nurb/measurements.py`, `packages/workbench/src/FitTest.tsx`, `engine/tests/test_compare.py`

## Phase 18: Estimate bending under a known load

**Status:** Software implemented. [Physical release gate](BENDING.md) pending. No approved profile.

**Objective** Explain likely flex and suggest a sturdier geometry for a supported household bracket. **Rationale** Measured cases must constrain any automated strength tradeoff.

### Tasks
- [x] Start with a rectangular cantilever, known support and static end load. Ask for weight or location in ordinary language. Record material, section, print orientation, walls and infill. Reject missing or unsupported conditions.
- [ ] Compare a numerical model with an analytic beam solution and held-out printed specimens in multiple orientations. Predeclare the error tolerance, repeat count and applicability range before testing.
- [ ] Give a bounded estimate of deflection, likely failure region and one actionable change only in validated cases. Keep the result separate from printability. Never rate a safety-critical part or infer a certified load.

### Success criteria
- A known beam fixture falls within its predeclared analytic error bound.
- Held-out physical measurements meet the recorded prediction interval release gate.
- Changing layer orientation invalidates the prior estimate.
- An unsupported mounting condition produces no load rating.

**Files likely affected** `engine/src/nurb/springs.py`, `engine/src/nurb/snaps.py`, `engine/src/nurb/checks.py`, `engine/src/nurb/orient.py`, `engine/src/nurb/probe.py`

## Phase 19: Optimize against a stated goal

**Objective** Use less filament while preserving the fit and validated performance of the part. **Rationale** A lighter part is a regression if it loses a required wall or becomes too flexible.

### Tasks
- [x] Translate the request into one objective and protected constraints. Bound the parameter search. Preserve physical measurements, supports and appearance requirements.
- [x] Rebuild finalists at full quality. Compare actual slicer estimates using identical profiles. Recheck all requirements including validated load estimates where relevant.
- [x] Explain the measured improvement or the limiting constraint in chat. Apply only an authorized change. Keep the baseline accessible through History.

### Success criteria
- A requested 20% reduction is reported only when the matched slicer outputs support it.
- A lighter candidate outside the flex limit is discarded.
- An unavailable slicer leaves the mass improvement unverified.
- An infeasible target preserves the original geometry.

**Files likely affected** `engine/src/nurb/engine_run.py`, `engine/src/nurb/slicing.py`, `engine/src/nurb/checks.py`, `engine/src/nurb/spec.py`, `packages/workbench/src/Slice.tsx`

## Phase 20: Prove a shared part can rebuild away from home

**Objective** Preview a genuinely new size from a self-contained publication before exposing it to visitors. **Rationale** Packaging and isolation need an end-to-end proof before public requests arrive.

### Tasks
- [x] First replace broad project bundling with a transitive dependency allowlist for all new shares. Inspect the manifest locally before any upload. Add an owner preview through Share with explicit public inputs, required helpers, assets and engine digest. Keep static links working. Reject incomplete bundles with the missing item named.
- [x] Run arbitrary published part functions in a disposable offline environment on a separate test host. Use synthetic parts until isolation, cost and retention review. Validate every output in a separate constrained step.
- [x] Compare local and remote results for unseen values. Exercise dependency failures, resource limits and cleanup. Keep untrusted jobs outside the author machine and the request handler.

### Success criteria
- A non-template part importing a shared helper rebuilds at an unpublished size with local-equivalent measurements.
- An unpublishable dependency prevents interactive publication.
- An unrelated helper containing a unique private marker is absent from captured outbound preview and publication bytes.
- Isolation tests show no job access to network, host secrets or other jobs.
- After timeout the next job sees a clean workspace.

**Files likely affected** `engine/src/nurb/share.py`, `packages/workbench/src/Share.tsx`, `functions/_shares.js`, `engine/tests/test_share_regressions.py`, `hosted/`

## Phase 21: Customize any self-contained shared design

**Objective** Let a visitor adjust the part and download its real print files without installing Nurb. **Rationale** Now the same isolated build can serve a public visitor while the owner is offline.

### Tasks
- [ ] Publish a versioned manifest with validated editable inputs from the actual part. Disclose data use before sharing. Accept values only. Enforce quotas, concurrency, cost ceiling, cancellation and failure recovery.
- [ ] Queue builds with deduplication and bounded retries. Gate publication on the active generation. Revoke before cleanup. Check every page, polling response and file route even with warm caches.
- [ ] Keep the model visible while rebuilding. Switch preview, checks, import and downloads together. Bind the open-in-app link and fetch to an immutable generation and choice ID. For old clients offer the selected print files or an explicitly labeled original. Provide plain failure recovery and the original snapshot. Exercise mobile browsers, visitor privacy and stale local clients.

### Success criteria
- A visitor obtains a 73.2 mm 3MF from an arbitrary published design with its author offline.
- A late earlier job cannot replace the latest requested preview.
- A deleted link cannot serve a cached generated download.
- A duplicate queue delivery publishes one matched set of files.
- An old static link still opens without creating a job.
- Two visitors opening different sizes in the app each import their own selection.

**Files likely affected** `engine/src/nurb/share.py`, `packages/workbench/src/Share.tsx`, `desktop/src/SharedPartDialog.tsx`, `desktop/src-tauri/src/lib.rs`, `functions/api/shares/`, `functions/s/`, `functions/_shares.js`, `hosted/`

## Phase 22: Embed the configurator

**Objective** Put the same customizable part on a maker's own site. **Rationale** One visitor experience avoids a second editor or compute service.

### Tasks
- [ ] Offer embed code only for eligible public designs inside Share. Serve a minimal responsive view on an isolated origin. Exclude library, owner, guest and private session privileges.
- [ ] Reuse the public job controls and revocation checks. Restrict frame capabilities. Avoid a parent messaging channel unless needed, then validate sender, origin and schema.
- [ ] Test in a real cross-origin page at narrow and wide widths. Provide keyboard operation and a direct link if the host blocks framing or downloads.

### Success criteria
- An embedded custom size downloads the same geometry as the standalone page.
- An unrelated parent cannot issue owner actions.
- Revocation disables the embedded copy.
- A blocked frame leaves an accessible route to the shared page.

**Files likely affected** `packages/workbench/src/Share.tsx`, `functions/s/`, `site/_headers`, `hosted/`

## Phase 23: Look at a part together

**Objective** Invite another person to point at a feature live without sharing the whole library. **Rationale** A read-only invitation establishes the narrowest useful collaboration boundary.

### Tasks
- [ ] Create expiring, revocable, single-part invitations separate from public links and computer pairing. Share an authorized model snapshot with transient presence only.
- [ ] Send live build updates and run-scoped pointers. Let each participant keep their own camera. Offer follow only on demand. Drop obsolete marks after a rebuild.
- [ ] Provide visible leave and revoke actions in sharing. Test disconnect, host sleep, reconnect, guest limits and mixed versions.

### Success criteria
- A guest pointer lands on the named hole in the owner's view.
- A guest cannot enumerate a sibling part.
- Revocation closes an active session.
- A stale pointer never lands on a new run.

**Files likely affected** `relay/PROTOCOL.md`, `desktop/src-tauri/src/phone/ops.rs`, `desktop/src-tauri/src/phone/host.rs`, `packages/workbench/src/live.ts`, `packages/workbench/src/PartView.tsx`

## Phase 24: Edit together without losing work

**Objective** Let invited people and their agents propose scoped edits while the owner keeps control. **Rationale** Live presence is useful before write access. Geometry changes need one authoritative order.

### Tasks
- [ ] Distinguish viewing, proposing and owner-granted editing. Bind a change to participant, operation ID, base revision, part and granted actions. Guest agents get the same bounds as their person.
- [ ] Serialize accepted proposals through the owner. Check current authorization at commit. Revalidate stale work explicitly. Show affected geometry before resolving a conflict. Never merge generated source by last write.
- [ ] Broadcast the accepted revision with attribution and undo. Reject stale replays on reconnect. Never share credentials or silently spend another person's agent quota.

### Success criteria
- Simultaneous changes to one width cannot silently replace each other.
- Replaying an acknowledged proposal creates no duplicate revision.
- An agent loses edit access immediately when its guest grant is revoked.
- The owner can undo an accepted guest edit from History.

**Files likely affected** `relay/PROTOCOL.md`, `desktop/src-tauri/src/phone/ops.rs`, `desktop/src-tauri/src/turns.rs`, `engine/src/nurb/db.py`, `packages/workbench/src/live.ts`, `packages/workbench/src/History.tsx`

## Phase 25: Build a generator outside the app

**Objective** Let a developer build a small custom generator using Nurb's real checks and exports. **Rationale** A narrow tested contract can serve specialized applications without adding consumer controls.

### Tasks
- [ ] Create a separately documented, versioned client for an explicitly authorized local engine. Start with discovery, typed values, build, evidence, preview and export. Keep internal storage private.
- [ ] Ship a runnable adapter generator example with unit-aware errors, cancellation and version negotiation. Respect build approval and sandbox limits. No direct database access.
- [ ] Run fixture parity against the app and external MCP. Audit packaging and licenses independently of private UI assets. Keep the developer entry point outside consumer navigation.

### Success criteria
- A clean sample project generates a printable adapter using only the published client contract.
- The SDK reports the same failed dimension as the workbench for identical inputs.
- A denied build yields no export.
- An unsupported protocol version reports the required upgrade.

**Files likely affected** `engine/src/nurb/tools.json`, `engine/src/nurb/mcp_server.py`, `engine/src/nurb/engine_run.py`, `engine/src/nurb/api.py`, `sdk/`

## Per-phase checks

- [ ] Run the relevant full suites once per phase after setup completes. For later changes rerun affected tests. Record commands, outcomes, one adversarial review and independent criterion verdicts. Keep physical trials separate from simulation.
- [ ] Engine work runs the tests of the changed files in `engine/` against a scratch home, and the whole suite on GitHub with the label `full-round`. Exercise the changed path through the real serve with a scratch import of `examples/notch` plus the phase fixture. Test migrations, invalidation, undo and data boundaries where touched.
- [ ] Run `npm run typecheck` and `npm test` inside each affected package and in `desktop/` for workbench or desktop work. Build the workbench. Run `cargo test` in `desktop/src-tauri/` for Rust changes. Verify transport in a debug bundle. Use GitHub's machines for the Linux and Windows builds.
- [ ] Run the iOS tests for paired paths. In Android run `./gradlew testDebugUnitTest lintDebug assembleDebug`. Run `npm test` in `relay/` for protocol changes. Track paired end-to-end runs in the pre-release checklist.
- [ ] Compare cold and warm build times, time to first visible result, foreground editing during background work and total auxiliary calls with baseline. Record hosted cost per successful build and post-revocation behavior where applicable.
- [ ] Update affected guides, examples, screenshots and claims. Document how to disable a failing capability. Public deployment, publishing a package and release actions require separate authorization.

## Notes

The lists of files are starting points. `hosted/` and `sdk/` are proposed directories. Use the existing part surface for every consumer feature. For invisible work, the observed change is a better part, a more precise question or a more useful existing check. Keep results available without adding a dashboard.
