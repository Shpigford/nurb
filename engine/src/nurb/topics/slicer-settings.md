functions: print_settings, pause_at
covers: slicer settings carried in the 3MF: hardware pauses, stronger regions with more walls or infill, and vase mode

## Slicer settings

**`print_settings` asks the slicer for what geometry cannot say.** `print_settings(region, walls=6, infill=40)` strengthens a region, placed in the returned part's frame, or the whole part with no region. `print_settings(vase=True)` prints one spiraling wall with no top or infill: model it solid, one outline per layer, which the `vase` rule checks. Bambu Studio and OrcaSlicer read both, PrusaSlicer only the pauses. Split pieces carry them, and vase mode stays off on a plate where not every part asks for it.

**For a hand-cut pocket, call `pause_at(7.45)` inside the part** if the pocket closes 7.45 mm above the bed. Derive the height from the pocket dimensions so it follows edits. The 3MF requests a pause before the first layer above that height. PrusaSlicer reads it from a plain 3MF. Bambu Studio needs a project with print settings. Export one plate at a time and verify the pause in the slicer preview before printing. If missing, add it there. STL carries no pauses.

## Export a project

Use `propose_export` with only project_id to see the workshop's printers. For a project-wide request, use the same tool with a short summary, settings and any part overrides. Match the actual machine IDs and nozzle sizes. Respect each design's supports, material, pauses and local reinforcement. Give the person the reason for any exceptions. They can review the proposal in Overview under Export before choosing a destination. In a project that also has pieces that aren't printed, it is under Print settings there. This leaves designs, printer defaults and print plates untouched.

Advanced export settings include `brim` (none, outer, inner, both), `seam` (nearest, aligned, back, random), `wall_generator` (classic, arachne) and `support_regions` (critical or all, with `supports: true`). Omit these to keep automatic brim checks and preset values. Use `"preset"` on one part to clear a shared choice. Choosing no brim overrides even a brim recommended for warping or stability.

## Split a project across printers

Call `list_printers` for machine ids, then `read_plate` for the current rows. In one `set_plate` call pass `parts` such as `[{"part_name":"base","machine_id":"…"},{"part_name":"lid","machine_id":"…"}]` with the actual ids. Name a variant to move just that row. Use null for the project printer. Check each row for `left_off` and the names in `fits`. Ask before splitting overflow or reducing counts. When asked for files, `export_plate` writes one 3MF per occupied plate, named by printer in a multi-printer workshop. To work on one printer, pass its `machine_id` to both read and export so the plate numbers match. Check the returned print settings before claiming the slicer embedded them.
