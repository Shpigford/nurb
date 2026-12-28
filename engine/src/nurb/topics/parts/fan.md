place: 19
covers: moves a little air: a case, a small box, a desk

## A small fan

`known("fan")`, 5 V, 30 x 30 x 8 mm (Adafruit 3368), $3.50, with four screws and nuts. It moves air through a box or over a hand's width. For a fan somebody wants to feel across a desk, a USB fan from the shop does more.

**It needs 5 V and a driver, so it takes a Pico:** `known("driver")` with `known("driver_cable")`, see the page `driver`. `known("fan", soldered=True)` has its little plug cut off, and its bare wires go into the driver's clamps.

`device(FAN, ..., called="fan")`, and `runs(pico, "cool", most={"fan": (3600, 24)})` for an hour at a time. `save_code(name="fan", source="ready")`: `fan.on()`, `fan.off()`, `fan.runs()`. It knows no speeds.

Four holes of 3 mm, 24 mm apart, and an opening of 28 mm across with a grille, because fingers fit.
