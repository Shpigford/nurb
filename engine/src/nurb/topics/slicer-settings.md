functions: print_settings
covers: slicer settings carried in the 3MF: stronger regions with more walls or infill, and vase mode

## Slicer settings

**`print_settings` asks the slicer for what geometry cannot say.** `print_settings(region, walls=6, infill=40)` strengthens a region, placed in the returned part's frame, or the whole part with no region. `print_settings(vase=True)` prints one spiraling wall with no top or infill: model it solid, one outline per layer, which the `vase` rule checks. Bambu Studio and OrcaSlicer read both, PrusaSlicer only the pauses. Split pieces carry them, and vase mode stays off on a plate where not every part asks for it.
