functions: rubber_feet
covers: feet that keep a box, stand or tray from sliding: stick-on bumpers or printed TPU pads

## Rubber feet

**Keep a part from sliding with `rubber_feet`.** A box, a stand or a tray that sits on a desk wants feet. `rubber_feet(body, "12.7x3.6")` puts four on the bottom at the corners of its footprint, 2mm in from the edge, or where `at=[(x, y), ...]` says. Call it last, after the polish pass and any `add_color`, and before `add_text`. A size is a stick-on bumper as sold, diameter by height: 3M Bumpon SJ5312 is `"12.7x3.6"`, SJ5076 `"8x2.8"`, SJ5302 `"7.9x2.2"` and SJ5303 `"11.2x5.1"`. Ask which bumpers the person has when get_project lists none, and save what they tell you with `save_hardware`. There are two kinds:

- `kind="bumper"`, the default: a recess 0.5mm wider than the bumper that holds 40% of its height, so it cannot be knocked off and the rest lifts the part onto rubber. The bumpers go in the part's hardware list.
- `kind="tpu"`: a 1.2mm pad of the same size filled level into the bottom in its own filament, for a multi-material printer loaded with TPU. It grips without anything to buy, but it does not lift the part. Declare `foot_color: FilamentColor = "#2b2b2b"` and pass it as `color`, and tell the person to load TPU in that slot.

It refuses a foot that hangs off the bottom face or leaves under 1mm of floor over it, and feet the part's center of mass is outside of, so on a round or odd footprint pass `at` yourself. Make the choice the person's, `feet: Literal["Stick-on bumpers", "Printed TPU", "None"] = "Stick-on bumpers"`.
