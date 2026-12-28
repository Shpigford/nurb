place: 12
covers: whether a door, a lid or a drawer is open

## Open or closed

`known("door")`, SparkFun magnetic door switch (COM-13247), $4.50, with four screws. Two white blocks of 34 x 14 mm: the one with the wires stays where the board is, the magnet goes on what moves. They count as closed when they are less than 20 mm apart, side by side.

Its two bare wires go under screws, either way round. On a Pico that takes the screw board: `wire((door, "A"), (screws, "GP14 screw"), "white", signal="door")` and `wire((door, "B"), (screws, "GND screw"), "white")`. On a CLUE under the screws of `0` and `GND`.

`save_code(name="door", source="ready")`: `door.closed()`. A wire that came off looks like an open door, so say that in the program's words: "Open, or a wire is loose".

For its states in `runs()`: `says={"closed": "The door is closed.", "open_or_wire_loose": "The door is open. If it's closed, a wire came loose."}`

Nobody says how long its wires are, and in its photo they are short, so keep the board within 20 cm. A magnet works through wood and plastic, but not through a steel wall: on a steel cabinet both blocks go on the same side. In the drawing both halves stand on their parts, one on the frame and one on the lid, and both of those are shown: `obstacle(add_color(jar, "#9cc3dc", clear=True), "Your cookie jar")`, and the magnet as `obstacle(at * true_shape(known("door")), "Magnet of the door switch")`. What holds each half is drawn too, tape that touches it and what it sticks to. Then Assemble says and shows where each goes.
