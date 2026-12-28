place: 22
covers: how heavy something is, up to 1, 5, 10 or 20 kg

## A scale

`known("scale")`, Adafruit NAU7802 (4538), $5.95, on the small plug, with `known("load_cell", kg=5)`, $3.95. Load cells come for 1, 5, 10 and 20 kg: take the smallest that carries everything on it, also a hand that leans on it.

Four thin wires go into the board's clamps by their color: `wire((cell, "red"), (scale, "E+"), "red")`, `wire((cell, "black"), (scale, "E-"), "black")`, `wire((cell, "white"), (scale, "A-"), "white")`, `wire((cell, "green"), (scale, "A+"), "green")`.

**The load cell has to bend, or it weighs nothing.** It is a bar of 75 x 12.7 x 12.7 mm. One end is screwed to the bottom, the other carries the plate, with a spacer of 3 mm at each so its middle hangs free. The arrow on its end points down. The 1 and 5 kg ones take two M4 screws at one end and two M5 at the other, 15 and 40 mm apart at most: leave slots, because makers differ.

`save_code(name="scale", source="ready")`: `scale.empty()` when nothing is on it. `scale.teach(500)` once, with a full half-liter bottle or something else whose weight is printed on it, gives a number: keep it in `microcontroller.nvm` and hand it back with `scale.per_gram(number)` at the next start. Then `scale.grams()`. None is a loose plug. It drifts by a few grams over hours, so it is good for "how full is it" and not for a recipe.

For its states in `runs()`: `says={"check_scale_plug": "The scale doesn't answer. Its plug may be loose."}, numbers={"grams": ("Weight", "g")}`

Board 25.4 x 22.9 mm, four holes of 2.5 mm, 20.3 x 17.8 mm apart.
