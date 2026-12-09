functions: zip_tie_slot, zip_tie_anchor, cable_clip
covers: tying cables down with zip-tie slots and anchors, and cable clips

## Zip ties and cable clips

**Tie a cable down with `zip_tie_slot` or `zip_tie_anchor`, and hold one with `cable_clip`.** A zip tie's size is its width as sold: 2.5mm for small ties, 3.6 for the common ones, 4.8 for thicker bundles, 7.6 for heavy duty. Default to 3.6 and make it a choice on the part, `tie: Literal["2.5", "3.6", "4.8"] = "3.6"`. Each feature counts one tie in the part's hardware list.

- `body - zip_tie_slot(at, depth, width=3.6, cable=8)` cuts a pair of through-slots either side of a cable running along the slot's y, so one tie goes down, under and up again. Leave out `cable` for a single slot a tie loops through around an edge or a rib. `at` works as in `fasten`. Slots through a flat plate print as they are, and through a wall the ceiling is short enough to bridge. Keep half the tie's width of plastic around a slot, 1.5mm at least, or pulling the tie tight tears it out; the zip_tie_wall check says where.
- `body + zip_tie_anchor(at, width=3.6)` adds a bridge on a face that a tie threads under, along the anchor's x. Use it where there is no room under the face for a slot. It prints on a face that points up, or on a side wall with its x pointing up, because its ends slope at 45 degrees. Never on a face that points down.
- `cable_clip(cable, base="screw")` is a whole part: a ring that snaps over a cable `cable` mm across, its opening three quarters of that. It is built lying on its side, which is how it prints, so the ring flexes along its layers and does not split. `base="screw"` adds a tab with a clearance hole and counts the screw; `base="adhesive"` is a wider pad for double-sided foam tape. Suggest a screw where the surface takes one and tape on furniture the person does not want to drill.
