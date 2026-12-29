functions:
rules:
covers: flat pieces for somebody with a Shaper Origin, the handheld router that finds its place on the wood: joints, inlays, pockets in large panels, repeated parts

## Pieces for a Shaper Origin

It is on their list as a tool. Mark the pieces `made(piece, "cnc", name, material=...)` and read the topic `cnc-router` for how to draw them. This is what differs.

- **What suits it:** wood, plywood and MDF. Joints that fit (box joints, tabs in slots, mortises), inlays, recesses for hinges and hardware, cutouts in a big panel or a finished tabletop, the same piece several times. The piece can be larger than any machine's bed, because the tool moves over the wood.
- **What doesn't:** 3D carving, long straight rips that a saw does faster, and wide deep pockets, which somebody clears by hand pass after pass. Keep pockets shallow and few, and cut right through where that does the job.
- **No sheet to fill.** They cut one piece after another from any board, so never plan a layout. Each different piece is one file. Give the same piece the same name and draw both alike, so one file does for all of them.
- **Pockets may have different depths,** each its own, also a deeper one inside a shallower one. All from one face, each with 1.5 mm or more left under it.
- **Bits:** a 1/4 in one comes to mind first, and 1/8 in for small holes and tight corners. The rule of 1.1 times the bit for every slot and hole stays. nurb opens the corners of joints for the bit.
- **Depth:** 43 mm (1.7 in) at most, and a bit's own cutting length is often less: Shaper's 1/4 in bit cuts 3/4 in. So prefer sheet up to 18 or 19 mm. For something thicker, stack two layers.
- **Passes:** Shaper says 1/4 in at most for each pass in wood with a 1/4 in bit, and never deeper than the bit is wide. The person sets that on the tool. Give no speeds.
- **Small pieces** come loose at the end of the cut. Pieces under 60 mm or so are better made as one longer strip and cut apart, or printed.

Their files carry the kind and the depth of every cut. The person saves them in Make with Send to Shaper Origin, on a USB stick or for their Shaper account. nurb can't send to the tool itself, so never say that it did, and tell them to try a new joint in scrap first.
