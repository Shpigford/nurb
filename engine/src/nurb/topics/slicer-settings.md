functions: print_settings
covers: slicer settings carried in the 3MF: stronger regions with more walls or infill, and vase mode

## Slicer settings

**Ask the slicer for what geometry cannot say with `print_settings`.** Call it anywhere in the part, like `fasten`. `print_settings(Pos(0, 0, 5) * Box(20, 20, 10), walls=6, infill=40)` gives a region more walls and infill, for a boss a screw is tightened into or the root of a hook, and with no region the settings cover the whole part; place the region in the frame of the part you return. `print_settings(vase=True)` prints the part as one spiraling wall with no top and no infill, for a cup, a vase or a lamp shade: model it solid, with every layer one outline and no holes, which the `vase` rule checks. The export carries all of it, and the slice estimate prices it. Bambu Studio and OrcaSlicer read regions and vase mode; PrusaSlicer reads the pauses but neither of the others, and a 3MF without print settings asks the person to turn vase mode on. A part cut with `split_for_bed` carries them into each piece. Vase mode covers a whole plate, so it stays off when only some of the parts on it ask for it.
