place: 11
covers: a button with a light in it

## A button

`known("button")`, SparkFun Qwiic Button with a red light (BOB-15932), $5.50, on the small plug. With a green light it is BOB-16842, $4.95, and the same.

`save_code(name="button", source="ready")`: `button.pressed()` is True once for each press, also for one that came while the program slept. `button.held()`: is a finger on it? `button.glow(0 to 255)`: its light, good for "I heard you". None is a loose plug.

For its states in `runs()`: `says={"check_button_plug": "The button doesn't answer. Its plug may be loose."}`

Its round cap is 7 mm across, stands about 11 mm over the board, and moves by a fraction of a millimeter. For something to hit with a hand, print a big cap over it: a lid that hangs on a flexible tongue, 0.4 mm above the cap.

Board 25.4 x 25.4 mm, two holes of 3.3 mm at its upper corners, 20.3 mm apart, and the cap 7.6 mm below its upper edge, in the middle.
