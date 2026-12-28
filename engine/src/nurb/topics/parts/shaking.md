place: 10
covers: shaking, tilting and knocks: a machine that runs, a lid that is lifted

## Shaking and tilting

`known("shaking")`, Adafruit LIS3DH (2809), $4.95, on the small plug. The one for the washing machine: nobody has to touch its wires.

`save_code(name="shaking", source="ready")`: `shaking.strength()` takes a second and gives thousandths of gravity. Under 15 is a still table, over 30 a machine that runs. None is a loose plug.

For its states in `runs()`: `says={"check_shaking_plug": "The shake sensor doesn't answer. Its plug may be loose."}, numbers={"shaking": "Shaking"}`

**A washing machine stands still for minutes in the middle of its program.** So it is done only when it was still for 5 minutes in a row, after it had shaken for at least 5. The case has to sit tight on the machine: magnets on steel, 4 of 10 x 3 mm, or thick double-sided tape. It must not rattle by itself.

Board 17.8 x 25.4 mm, four holes of 2.5 mm, 12.7 x 20.3 mm apart. Its plugs are at the two short edges.
