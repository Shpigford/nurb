place: 4
covers: the breadboard and the screw board, only for who asks for them or won't solder

## Without solder

The parts then come without `soldered=True`, and the board is `known("pico")`, a "Pico H" with its pins on, $5.00.

**A breadboard,** when they ask for one or want to try something out: `known("breadboard")` (Adafruit 64), $4.95. The Pico is pushed in over its middle, its USB port at row 1, and each pin then has two free holes beside it:

```python
bread = device(BREAD, at * true_shape(BREAD), called="breadboard", front="+Z", top="+Y")
pico = device(PICO, at * Pos(0, 12.7, 11.8) * Box(21, 51, 1.6), called="pico", front="+Z", top="+Y")
chain(pico, bread, motion, lights)     # the first on known("cable_to_pins"), the next on known("cable")
wire((servo_cable, "red"), (bread, "VSYS row"), "red")
```

Jumper wires with a pin go in. The thin stranded wires of a door switch or a battery box fall out: take the screw board for those. It is 55 x 82.6 x 9.3 mm, sticks on by its back, and needs 25 mm over it. A flat tray that holds it and the parts is enough.

**The screw board,** for something that stays: `known("screws")` (Adafruit 5907), $12.50. The Pico is pushed into it, and each pin has a screw that holds two thin wires: `chain(pico, screws)`, or `chain(pico, screws, air)`, and `wire((door, "A"), (screws, "GP14 screw"), "white", signal="door")`. Other pages' holes are `"GP14 screw"` here. `device(SCREWS, at * true_shape(SCREWS), called="screws", front="+Z", top="+Y")`, and the Pico 10.1 mm above it, port up: `at * Pos(0, 0, 10.1) * Box(21, 51, 1.6)`. 43.2 x 52.1 mm with its four ears, whose holes are 38.2 x 47 mm apart, and 16 mm high with the Pico.

**A module that sits on a Pico's pins, like a screen, and wires beside it:** `known("expander")` (Waveshare 19343), $7.99, 103.5 x 59 mm: the Pico 10.1 mm above its middle, the module on the pins `"GP5 a"`, wires on `"GP5 b"`.

**Just a Pico H and parts on the small plug:** `chain(pico, air, screen)` takes `known("cable_to_sockets")` to the first. It lies on its chips, with 25 mm over it for the sockets.

**With an Uno:** `known("breadboard_alone")` ($4.95). Its half rows are `"1 left"` to `"30 left"` (holes a to e) and `"1 right"` to `"30 right"` (f to j), and the parts come without `soldered=True`. An LED and its resistor stand in it with their own legs, each a `component` of its own with `"long leg"` and `"short leg"`, `"one leg"` and `"other leg"`, `end="pin"`. Wire each leg to the very row it stands in, and never move it to another one in `how`: the steps and pictures go by the wire.
