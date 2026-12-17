# Better prints research

## Overview

Someone who wants a replacement clip should be able to send a photo, correct one measurement, see the clip flex and print a small fit test. The amount of engineering behind that conversation can grow. The number of things the person needs to learn should shrink.

This is a proposed rollout. The 22 ideas keep their original numbers in the [plan](IMPLEMENTATION.md) so that a change in release order never loses an idea. [Progress](PROGRESS.md) records what actually works.

## Problem statement

A printable shape can still be the wrong part. A mirrored latch, a slot that disappeared during a resize and a tight bore can all make it through different stages of a successful build. Rechecking an assumption against the same assumption is particularly dangerous. Preserve what the person asked for, measure what was built and keep what was learned from plastic separate.

## User stories

- “Copy this clip, but make the opening wider.” The opening stays on the photographed side. The person can change the gap by touching it.
- “Move the holes in 4 mm.” The outer size stays fixed. History shows which holes moved. A later resize preserves the requested spacing.
- “The lid sticks halfway.” Move the lid to the first observed clash. A print issue with no modeled clash still deserves a fit test.
- “The small one fit on my printer.” Learn from that combination of machine, material and fit. A friend downloading it gets the design without inheriting that conclusion.
- “Make this use less plastic.” Compare only options that still meet the brief. Show a choice only if it changes something the person cares about.

## Technical research

### Approach options

| Decision | Alternatives and costs | Recommendation |
| --- | --- | --- |
| Read a reference | One big prompt is cheap but lets the proposed solution bias the reading. Another provider exposes inputs to a new party. | A separate read with the selected agent and only the needed source material. |
| Check intent | Free text covers anything but is hard to repeat. A general expression interpreter adds execution risk. | An allowlist of measured predicates alongside the original words. Leave unsupported requirements visibly unresolved when consequential. |
| Remember a feature | A triangle number is cheap but changes with tessellation. A full operation timeline would require rebuilding the part authoring model. | Give supported features a stable role in the part. Recheck the match against the current solid. |
| Test variations | Normal builds already exist but update the visible run. Full Cartesian sweeps explode with each slider. | Bounded trials off the live path, prioritizing coupled dimensions, endpoints and previous failures. |
| Understand a download | Faceting preserves triangles but loses curved intent. Full reconstruction can invent features. | Recover a limited set of editable features, compare both directions and keep the original. |
| Learn from a print | One global correction is simple but confuses different fits. Requiring calibration before use adds friction. | Reuse comparable outcomes from normal fit tests. Treat a predicted correction as provisional. |
| Share work | Public Python execution would need a separate trust boundary. Sync merges on files cannot arbitrate competing live edits. | Run isolated hosted rebuilds for published inputs. Keep private collaboration on an invited owner's session. |

### Recommended approach

Keep the existing Python part, keyword defaults, build worker and embedded workbench. First separate observation, requirement and measured result. Use the same checks for a chat revision, a drag, a reconstructed part, an optimization and a proposed shared edit. Keep the ordinary one-part path fast. Expensive background work yields to a person editing the part. A timeout or unavailable agent leaves an ordinary usable part with a truthful account of missing evidence.

Start collecting comparable fit outcomes early. Make physical validation a condition of any quantitative performance claim. An experiment that fails its validation stays out of release. Unrelated phases can run separately using the dependency table.

### Required technologies

- Current locks include build123d 0.11.1, trimesh 4.12.2 and three.js 0.185.1. Use the exact solid for supported measurements, a mesh for display and scan comparison, SQLite for durable local records and the current agent adapters for interpretation. No kernel change.
- Use the existing Tauri runner for turn ownership. A closed chat panel must never cancel an accepted turn or own verification. The external MCP path can consume or provide evidence but cannot promise the desktop ran a separate pass.
- Keep the current relay and client boundary. New phone operations must be explicit, capability-negotiated and addressed by IDs. Paired-computer engine access is far broader than a guest needs.
- No new production dependency selected. Check current documentation, license, maintenance, platform builds and package cost before choosing any new solver, document reader or browser runtime.

### Data requirements

| Record | Identity and lifetime | Rules |
| --- | --- | --- |
| Observation | Part, original attachment digest, page or view, location, direction, units, reader version | Preserve uncertainty, contradictions and explicit user corrections. A new attachment cannot inherit the old reading. Keep private inputs local except for the selected agent's existing processing. |
| Requirement | Stable part ID, spec revision, criterion ID, source, target, tolerance and unit | Support additions, amendments and retirement. A renamed part retains its identity. Legacy text remains readable. No parallel parameter catalogue. |
| Result | Run, spec revision, feature role, actual inputs and evaluator version | Match the displayed geometry, overrides, dependencies and applicable machine settings. A result may pass, fail or remain unevaluated. A model check never certifies a physical fit. |
| Trial | Parent revision and dependency fingerprint, purpose, bounded inputs and disposable output | No live history, chat, sync, latest build, inventory or export changes. Recheck approval and current parent before applying a chosen result. |
| Fit observation | Exported coupon and revision, machine identity, nozzle, material, fit family, direction and reported outcome | Deduplicate a repeated report. Keep measurement, predicted compensation and observed fit distinct. Never promote a shared part's fit to local evidence. |
| Published choice or invited edit | Immutable public generation and choice, or private session grant and base revision | Separate public and private paths. No guest receives owner credentials. A revoked invite cannot issue edits. |

Extend existing rows and payloads where possible. For any new persisted field, test upgrades, restart, library sync, folder export/import, restore and public sharing. Specify which private data stays behind. Delete derived evidence with its parent. Recompute cheap results instead of syncing caches.

## Platforms

| Surface | Decision | Delivery and evidence |
| --- | --- | --- |
| Desktop on macOS, Windows and Linux | Build | Primary workflow. Reuse the part view and existing conversation. Exercise the actual app on each OS, including the Windows and Linux test machines. |
| Local browser workbench | Build | Share the part controls, readouts and history. The browser has no desktop agent runner. Exercise the same engine results with the shell absent. |
| External MCP | Adapt | Expose measurements, limits and supported actions through the existing guide and tools. No requirement to launch a desktop chat. |
| iPhone | Adapt | Paired computer computes. Use the existing conversation, part sheet, camera and touch viewer. Check interrupted pairing and VoiceOver. |
| iPad | Adapt | Same functions in split view with pointer, keyboard and touch. Test narrow and wide layouts on an iPad simulator. |
| Android | Adapt | Same outcomes through the paired host, Compose, the native viewer and system file picker. Test TalkBack and reconnection. |
| Remote computer and relay | Adapt | Preserve existing computer access. Add narrow operations for phone or guest use only where required. Verify mixed versions. |
| Public share pages and embeds | Build | Responsive visitor experience only for explicitly published data. Test phones and desktop browsers without the app or an account. |
| Marketing and help | Adapt | Update copy, examples, screenshots and changelog in the release that changes the claim. No promotion of planned capabilities. |
| Study, benchmarks and release video | Skip | Separate research or release outputs. Private evaluation material stays outside the public repository. |
| Developer tools | Build | A separate local SDK and documentation for developers. No additional consumer interface. |

## UI/UX considerations

A successful background check adds zero required actions. A person sees the existing part and can open evidence where they already look. A material ambiguity asks one physical question, such as “Does the slot open toward the wall?” A confident correction stays within the brief and remains undoable. Never quietly trade away a requested dimension, strength, appearance or privacy.

Keep the camera still. Show one relevant adjustment on selection. Put comparisons in History, alternatives in the conversation and publishing in Share. Avoid permanent modes, crowded toolbars, calibration wizards and engineering terminology. A drag needs a tap alternative and keyboard access. A highlight needs a text equivalent. Keep reduced motion, screen reader labels and touch targets in scope.

Use a baseline task on every phase. Make an ordinary spacer, change its width and export it. Count required decisions and always-visible controls before and after. Reject an increase. Separately test the new use case for discoverability, recovery and cancellation. An invisible improvement needs an observable outcome in the existing workflow.

## Integration points

| Existing behavior | Where to start | Delta |
| --- | --- | --- |
| The turn runner serializes edits and already has a hardware-photo path. Claude recognizes PDF attachments separately. | `desktop/src-tauri/src/turns.rs`, `acp.rs`, `claude.rs` | Isolate observation from inventory writes and provider-specific permissions. Preserve initial acknowledgment, stop and retry semantics. |
| Specs merge acceptance entries by their text check. Print rules and numeric probes have their own outputs. | `engine/src/nurb/spec.py`, `tools.json`, `checks.py`, `probe.py` | Bind executable predicates to the correct part and run. Keep existing print findings separate. |
| The desktop verdict uses build status and findings. Phone summaries also derive readiness from findings. The last good mesh can remain onscreen. | `packages/workbench/src/verdict.ts`, `desktop/src-tauri/src/phone/ops.rs`, `phone/chat.rs` | Add optional evidence and test old payloads, notifications, failed rebuilds and stale results. |
| The viewer picks local points. Labels test distance to the latest mesh. Outer size handles use a name and a matching extent. | `packages/ui/src/viewer/ViewerIsland.tsx`, `engine/src/nurb/labels.py`, `packages/workbench/src/sizeHandles.ts` | Add validated feature roles before allowing edits inside a part. |
| A drive can already move several bodies and sample interference. Variants store values on one part. | `assembly.py`, `checks.py`, `variants.py` in the engine | Add direct scrubbing to the collision and compare different constructions separately from size presets. |
| Flat STL import, mesh editing, scan measurement and bidirectional comparison exist. Comparison currently centers bounds without solving rotation. | `mesh.py`, `meshpart.py`, `scan.py`, `compare.py` | Verify units and rigid alignment before attributing residuals to print error. |
| A previous stepped fit can already be offered for the same starting value and printer setup. Springs estimate strain. | `fit_tests.py`, `springs.py`, `snaps.py` | Learn comparable fit types and validate load estimates against real prints. |
| Shared settings come from numeric constants. Public format 1 has a six-file allowlist. Library sync merges per-device snapshots. | `shared.py`, `share.py`, `sync.py`, `functions/_shares.js` | Verify all affected parts before a shared edit. Version new public payloads. Keep invite authority separate from library sync. |

### Hosted rebuilds

A visitor should be able to type 73.2 mm on an arbitrary self-contained shared design, even if the owner never saved that size. A catalogue of previews cannot deliver this. Run the same pinned engine on the published bundle in an isolated disposable job. The visitor supplies values for declared parameters only. The sharer's Python is itself untrusted. Never route a visitor to the author's computer.

The current `share.py:bundle` includes every non-part module and every Python project file. It can include unrelated source and referenced data. Before remote preview, restrict new bundles to required dependencies and test outbound bytes with an unrelated marker. Existing public copies need a separate owner review.

Keep old links as snapshots. For a new interactive publication, preview the exact public inputs and disclose remote processing before publication. Resolve transitive helper files, required measurements, meshes, artwork and redistribution rights. Omit chats, reference photos, account details, private printer history and unrelated project files. If an indispensable asset cannot be published, explain which one and keep static sharing available. No app-wide cloud migration.

Separate a trusted request service, a durable queue, a disposable execution environment and an artifact validator. Workers handling public requests must never evaluate part code. A clean microVM per build is the preferred isolation boundary. A managed sandbox is viable only after proving native dependency support and equivalent isolation. Neither the desktop sandbox nor an ordinary shared process qualifies. No network or metadata access from the build, no credentials, no cross-job disk, immutable engine image, read-only inputs and bounded scratch, CPU, memory, processes, output and time. Validate untrusted outputs outside the job with resource limits before serving. Rate-limit admission and cap total spending before enabling public compute.

The current deep link identifies only a share. Preserve the selected configuration on import with a generation-bound choice ID, even when two visitors choose different values. Key work to an immutable share generation, canonical typed values, dependency digests, export settings and engine version. Coalesce identical jobs. Publish a matched preview and files together. Protect against retries, out-of-order completion and revocation while work runs. Never silently offer the old download for a new value. Keep the original snapshot available on timeout. Measure cold and warm completion, queue delay, cost and cleanup on representative files before public rollout.

## Risks and challenges

- Observing the same ambiguous image twice can reinforce a mistake. Test with mirrored pairs and a known answer unavailable to the reader. Record omissions as well as wrong answers.
- Added agent calls spend real quota. Budget the entire turn across all helpers. The current hardware path batches four photos at a time and can retry a malformed reply. Reserve before each call under the original message ID across batches, retries and sign-in replay. Stop background work when the parent stops. Do not switch providers to fill a gap.
- A successful slider sample cannot establish a safe interval. Test observed values and check the chosen value at apply time. Avoid extrapolation.
- Geometry estimates cannot establish print strength. Check material, print orientation and the tested range. Decline unsupported loads and critical safety claims. Keep the raw test protocol and anonymized aggregate evidence separate from personal data.
- Public compute and guest editing introduce separate trust boundaries. Validate isolation, authorization, retention, revocation and abuse controls before launch. Never equate possession of a public link with edit permission.

## Decisions made

- The audience is a person making something at home. Keep all 22 capabilities in scope. Favor automation, direct interaction and contextual choices. Keep developer tooling separate.
- Run automatic extra passes when relevant, with one strict per-turn cap and the same provider. Proposed initial ceiling is two additional model invocations per user turn across observation, review and alternatives combined. Prioritize observation and consequential review. Generate alternatives in the main request when no slot remains. Enforce a separate deadline and output limit. Revisit the ceiling only with measured cost and quality evidence.
- Use hosted rebuilds for arbitrary shared designs. Preserve local modeling for unpublished work. Support genuine custom values across designs, including parts with helpers, without requiring a curated template or precomputed choices.
- The order in the plan is a recommendation. It front-loads correctness, starts gathering real fit evidence early and isolates public infrastructure from everyday editing.

## Unconfirmed

- Agent adapters differ in attachment support and execution permissions. The existing photo and PDF paths do not prove every provider can enforce a read-only independent session or expose a reliable usage meter. Verify per adapter and skip an unsupported pass.
- No local outcome data establishes accuracy gains, load limits, registration tolerances or a universal compensation threshold. Set thresholds against repeatable fixtures and held-out physical results before claiming improvement.
- The share service stores static files today. No production hosting vendor, native image, latency, operating budget, retention interval or dependency redistribution policy is approved by this plan.

## Open questions

- Before remote execution, which deployment meets the isolation tests and cost ceiling? Benchmark with synthetic bundles and review the data policy before using customer content.
- Before publishing structural estimates, which material, orientation and load cases pass independent physical validation? Publish only those cases.
- Before opening live invites, what guest participation limits meet the measured host and relay capacity? Keep editing scoped to one invited part.

## References

- [OCCT naming](https://dev.opencascade.org/doc/overview/html/occt_user_guides__ocaf.html), [build123d shape identity](https://github.com/gumyr/build123d/blob/v0.11.1/src/build123d/topology/shape_core.py#L1565) and [three.js picking](https://github.com/mrdoob/three.js/blob/r185/src/objects/Mesh.js#L311) explain why an index into a rendered mesh cannot identify a feature after a rebuild.
- [Mesh face groups](https://help.autodesk.com/cloudhelp/ENU/Fusion-Mesh/files/MESH-GENERATE-FACE-GROUPS.htm) and [trimesh registration](https://github.com/mikedh/trimesh/blob/4.12.2/trimesh/registration.py#L319) inform reconstruction. For print comparison, disable scale and reflection explicitly. Otherwise alignment can erase the error being measured.
- [NIST material extrusion measurements](https://www.nist.gov/publications/amb2018-03-benchmark-physical-property-measurements-material-extrusion-additive) document direction-dependent mechanical performance and the effect of bonding.
- [Canva history](https://mobbin.com/screens/5c2fbcfc-a27f-4502-ae1c-879104aa2c42), [Google Photos adjustments](https://mobbin.com/flows/349dc76e-ca1d-48f7-b314-b70e7f89b145) and [graphical revision comparison](https://cad.onshape.com/help/Content/Document/compare.htm) inform contextual controls. [WCAG 2.2 dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements) requires a single-pointer alternative for ordinary dragging interactions.
- [Material variants](https://modelviewer.dev/examples/scenegraph/) share geometry. A dimension change requires a real rebuild. [Firecracker isolation](https://firecracker-microvm.github.io/) and [managed sandbox boundaries](https://docs.cloud.google.com/run/docs/code-execution) inform the hosting evaluation.
- [Iframe capabilities](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) and [concurrent property conflicts](https://automerge.org/docs/reference/documents/conflicts/) inform embed isolation and explicit edit arbitration.
- [Queue delivery](https://developers.cloudflare.com/queues/reference/delivery-guarantees/), [conditional publication](https://developers.cloudflare.com/r2/api/s3/conditional-operations/) and [object consistency](https://developers.cloudflare.com/r2/reference/consistency/) require duplicate-safe completion and an active generation check even when artifact bytes are cached.
