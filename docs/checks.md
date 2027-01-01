# What nurb checks

Every version is checked, and a problem shows up on the spot it’s about. Nothing is blocked: the checks are there so your AI can fix a problem while it’s still on the screen.

A clean result means no problem was found. `min_wall` checks sample points, so it can miss a pinch between them.

## Parts you print

The limits follow the printer you chose, its nozzle and its bed.

| Check | What a finding means |
| :--- | :--- |
| `solids` | The part came apart, or never came together. The other checks wait, because they would only describe one of the pieces. |
| `sealed_cavity` | A hollow with no way out. That’s fine when something is meant to be inside, such as a magnet put in while the print is paused. |
| `object` | The part cuts into the thing it’s built to hold. |
| `text` | Letters too small for their strokes to print. The finding says how large they have to be. |
| `mesh` | The surface doesn’t close, as your slicer would see it. |
| `overhang` | Faces that lean out past 45 degrees with nothing under them, or gaps too wide to bridge. |
| `floating` | A region whose first layer would be laid on air. |
| `hole_ceiling` | A flat ceiling inside a blind hole, with a smaller hole going on through it, such as the seat for a screw head. |
| `min_wall` | A wall thinner than your nozzle can print. |
| `sliver` | Faces too small to print as anything but a smear. |
| `concave_cosmetic` | An edge finish laid into an inside corner, where it prints as a thin wedge. |
| `bed_bevel` | An edge finish on the edges that meet the bed. |
| `warp_risk` | A large first layer with corners that are likely to lift as they cool. |
| `pin` | A free-standing pin too thin to be more than its outline. |
| `stability` | The part tips over while it prints. |
| `projection_ratio` | The part reaches too far off a wall for its height. |
| `build_volume` | The part doesn’t fit your printer. |

## Things that move

`motion` swings each joint through its range and names the position where something hits.

## Pieces that stand in one place

`pieces_overlap` names two pieces of an assembly that cut into each other, how deep and where. What goes together on purpose stays quiet: screws, press fits, snaps, threads, glued pieces, plugs, and pieces that print in place.

`not_printed` names a printed part that an assembly mirrored, scaled, made again or joined to another part. It is shown, but nurb can't tell how it prints, so it isn't on the plate. Everything else an assembly does to a part, like a cut, prints in its changed shape. It also names a solid that an assembly draws itself beside other pieces, by its own name and the assembly it is from, because nothing says whether that is printed or only there. An assembly whose only piece is such a solid prints it, and so does one that returns its pieces through `print_in_place()`.

`not_shown` names something `show_with()` was asked for in an assembly that only a part can do: showing a scan or a mesh, or checking `insert`, `access` and `spans`. The design builds without it. Draw the object there in a few plain solids, and keep the scan and its checks in the part that holds it.

## Pieces you cut or order

nurb compares every cutting file with the design before you get it. If the two don’t match, you get the reason instead of the file.

What your AI is told about each way of making a piece is in this repository: [choosing between them](../engine/src/nurb/topics/ways-to-make.md), [a laser](../engine/src/nurb/topics/laser-cutting.md), [a CNC router](../engine/src/nurb/topics/cnc-router.md) and [a Cricut](../engine/src/nurb/topics/cutting-machine.md).
