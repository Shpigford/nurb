functions: compartments, compartment_bins, Layout
covers: sorting trays, drawer organizers, divided boxes, sets of bins for a tool organizer case with removable bins, bento-style layouts

## Compartments

**Write the layout as one `Layout` parameter.** A layout is text: rows of letters from the back of the tray to the front, joined by "/". Cells with the same letter are one compartment, and each compartment must be a rectangle. `"AAB/CDB"` is a long pocket across the back left, a tall one down the right, and two small ones in front. Declare it as the part's keyword default, `layout: Annotated[Layout, Main] = "AAB/CDB"`, and the card beside the part draws it as a plan of the tray that the person drags across to join compartments, splits back into cells, and grows a row or column at a time. Never add a list of dividers beside it: the string is the one declaration, and the agent edits it the same way the person does.

**Cells are equal.** To make one compartment wider than its neighbours, give the layout more columns and let it span several: on a 5-column grid, a 3-wide and a 2-wide compartment split 60/40. Up to 12 cells each way.

**A tray is `compartments(layout, width, depth, height)`.** One piece, standing on the bed, centred on the origin, with `wall` outside, `divider` between compartments and `floor` under them. `scoop` curves each floor up into its walls so small screws slide out on a fingertip; 6 to 10mm is what sorting trays use, 0 leaves square corners for things that stand up.

**Size a tray from the space it goes in.** A person knows the inside of their drawer, not the tray's outside, so take `space_width`, `space_depth` and a `clearance` on each side, and pass `space_width - 2 * clearance` as the width. 1mm a side drops in and lifts out; 0.5 is snug. The `sorting_tray` starter is exactly this. The panel prints each compartment's inside size on the plan, measured by the build, so the person sees what fits in each pocket without asking.

**A set of removable bins is `compartment_bins(layout, cell_x, cell_y, height)`.** Each compartment becomes its own open bin, a whole number of cells less `clearance`, standing where it goes in the case. They print as separate pieces: tinted apart in the viewer, judged one at a time, laid out apart on a download. Use it for a case whose floor takes loose bins, and for a drawer that should be emptied one bin at a time.

**The cell of an organizer case is a measurement.** For bins that drop into a bought organizer, the cell, the height under the lid and the clearance are fit-critical, so write them with `measured()` and never from memory. When the person cannot measure, a published number from a community model is acceptable written as provisional with its source, and the fit test is one 1x1 bin printed and dropped into the case before printing a set.

**Pockets for one tool are cut into the tray.** For a shadow-board insert, build a solid block (`compartments` with a single compartment and `floor` near the full height, or a plain box) and cut the tool's outline into it: from a photo traced with `artwork(...)` extruded down, or from a scan with `load_mesh` when the tool is round in section. Add a finger notch beside each pocket.

### Fits a brand organizer

Say "fits a Milwaukee PACKOUT organizer" or "fits DeWalt TSTAK" when describing a part; never name a part or a project after the brand or copy its logos.
