# Hardware Research

## Overview
First-class screws, heat-set inserts and nuts. A part places hardware with `fasten()`, the viewer draws it in metal, and the part and its project list what to buy.

## Problem Statement
People who print functional parts fasten them. The Rack project (a mini PC rack) hand-rolled teardrop insert pockets and kept insert sizes as per-project measurements, and its chats went back and forth on insert and screw sizes. Nothing in nurb knew a hole was for an M3 insert, so nothing could draw the insert, count it, or check that the screw fits it.

## User Stories / Use Cases
- I own a bag of M3 × 4 mm inserts. I save them once, and every part I design pockets them at their real size.
- I don't own inserts. The agent asks once, and designs with nuts or self-tapping holes instead. Where either works, the part gets a picker parameter, like `joint: Literal["Nut", "Heat-set insert"]`.
- I open a lid assembly and see the screws and inserts in place, then hide them from the View menu.
- Before printing, I read the part's hardware list (or the project total) and know what to buy.
- A screw that is longer than its insert pocket, or an insert too close to the edge, shows up as a check.

## Technical Research

### Approach Options
1. A hole helper that only cuts geometry. This is cheap, but nothing knows what the hole is for.
2. **A helper that cuts and records.** `fasten()` returns the cutter and records a spec in a contextvar, the same way gears record `TEETH`. The build attaches the record to the shape. Everything downstream (GLB, bill, checks, PDF, phone) reads that one record.
3. Hardware as separate parts in an assembly. This is heavy: the person would manage dozens of screw parts.

### Recommended Approach
Option 2. One call carries the geometry and the meaning together, so they cannot drift. Hardware placement is stored relative to the shape's location, so it follows `moved()` into assemblies.

### Required Technologies
build123d (already a dependency). No new dependencies.

### Data Requirements
- Per build: `stats["hardware"]`, rows of `{kind, size, length, od, head, name, count}`.
- Per machine: one `hardware = [...]` inline-table line in `~/.config/nurb/hardware.toml`, beside config.toml. Each entry has kind, size, length, od, hole and head. The name is generated, never typed.

## Platforms
- Workbench (desktop + browser): **build**. The metal in the viewer, a View toggle, the rail list and the project overview total.
- Desktop shell: **build**. A Hardware section in Settings.
- iOS: **adapt**. The metal is painted in RealityKit, and the list sits in the checks panel. It is read-only, with no saved-hardware editor on the phone.
- Share page (nurb.app/s): **build**. Hardware nodes render in metal.
- Marketing: **skip** for now. The changelog entry comes with the release.

## UI/UX Considerations
- Mobbin references: the quantity columns in Loop and Programa's inventory lists. These set the list's name-left, × count-right rhythm.
- Paper: file "nurb — product design", page "59 · Screws and inserts".
- The "Not in your hardware" mark appears only when the person has saved hardware. Without that, every row would carry the mark.
- Hardware hides while a part is pulled apart, because floating screws read as a bug.

## Integration Points
`holes.py`, `builder.py` (GLB nodes `hardware-brass` and `hardware-steel`), `engine_run.py`, `checks.py`, `workshop.py`, `serve.py`, `mcp_server.py` and `tools.json`, `document.py`, `raster.py`, `packages/ui` viewer, the workbench `PartView` and `FolderOverview`, the desktop `Settings`, `desktop/src-tauri/src/phone/ops.rs`, `relay/PROTOCOL.md`, and iOS `Part.swift`, `PartModel.swift` and `PartScreen.swift`.

## Risks and Challenges
- Every GLB reader must know the hardware node names. Covered: the viewer, the share page, the rasterizer and iOS.
- config.toml is read as check settings, and an older engine refuses any key it does not know. So the hardware lives in its own hardware.toml, where an older engine never looks.
- Saving hardware does not rebuild existing parts, so their pockets keep the old size until the next build.

## Decisions Made
- Entries are structured and names are generated, so no AI cleanup pass is needed. The agent adds entries from chat through `save_hardware`.
- Ask before designing around inserts. Offer a picker parameter where either joint works.
- Metal is on by default, with a View menu toggle.

## Unconfirmed
- The insert table (length and outside diameter per thread) follows common CNC Kitchen-style sizes from memory. It was not checked against a datasheet. A saved entry overrides it.
- The wall around an insert, `max(1.5, thread / 2)` mm, is my own number with no source.

## Open Questions
- Should saving hardware rebuild the parts that use that thread?

## References
- Rack project chats (the user's local library).
- Mobbin: Loop and Programa inventory screens.
