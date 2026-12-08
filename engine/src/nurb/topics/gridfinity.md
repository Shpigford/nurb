functions: gridfinity_bin, gridfinity_baseplate
covers: gridfinity bins and baseplates in the published size: tool holders, stacking lips, magnets

## Gridfinity

**Make a gridfinity bin or baseplate with the helpers, never by hand.** `gridfinity_bin(grid_x, grid_y, height_units)` and `gridfinity_baseplate(grid_x, grid_y)` carry the published profile from gridfinity-rebuilt-openscad: a 42mm cell, a bin 41.5mm per cell so neighbours clear, heights in 7mm units from the bed to the top of the wall, the stepped 45 degree foot, the 4.4mm stacking lip and the 5mm baseplate socket. A foot drawn from numbers that look about right rattles or jams in the baseplates people already own, so never redraw or tune them. Both stand on the bed centred on the origin; build the rest of the part around them where they are.

**A tool holder is a solid bin with a pocket.** `gridfinity_bin(..., hollow=False)` is solid from the floor up, so cut the tool's shape into its top. Keep pockets above the 7mm base, which is the foot and the bridge tying the feet together, and inside the lip's 2.6mm inset when the lip is on.

**Magnets are 6x2mm, four to a cell.** `magnets="press"` or `"embed"` puts one under each corner of every cell, 8mm in from the cell's sides, through `magnet()`, so they count in the part's hardware list. Bins and baseplates must agree on the magnets for them to pull; a baseplate with magnets gains a 3.6mm floor. Suggest press-fit for most people and embedded when they want no glue, saying why, the way `read_guide(topic="magnets")` describes. Make it the person's choice on the part, `magnets: Literal["None", "Press-fit", "Embedded"] = "None"`.

**The checks leave the spec alone.** The foot's 45 degree bands on the bed, the lip's narrow rim and the baseplate's knife-edge ridges are the standard, so the bed bevel, sliver and wall rules judge only the rest of the part. Move a bin after building it and the checks lose track of its foot, so build the part around the bin instead.
