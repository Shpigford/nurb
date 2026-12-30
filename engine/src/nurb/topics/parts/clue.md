place: 2
covers: a board they may own that has a screen, speaker, buttons and seven senses already

## An Adafruit CLUE

`known("clue")`. **Take it when they have one, and use what it has on board before anything is bought:** a color screen, a small speaker, two buttons, two white lights, a microphone, and sensors for light, a hand that comes near, shaking, warmth and damp. Sold out in December 2026, so never put it on a list to buy.

`save_code(name="clue_own", source="ready")` is all of that for your program, tried in the board's own language:

- `clue_own.show("Get up!", "Walk a bit")`: one to four lines, as big as they fit. Plain letters only, no accents.
- `clue_own.a()` and `b()`: is that button down? `clue_own.beep(880, 0.2)`: quiet, for the same room. `clue_own.lamp(True)`: the white lights.
- `clue_own.shaking()`: takes a second. Under 15 is a still table, over 30 a machine that runs.
- `clue_own.loud()`: a quiet room is under 100, talking beside it a few hundred, a clap thousands.
- `clue_own.light()`: 0 to 65535, not lux, so compare it with what it says in the dark. `clue_own.near()`: 0 to 255 as a hand comes closer than about 20 cm, and nothing beyond.
- `clue_own.air()`: degrees Celsius and percent. The board warms its own sensor by a few degrees, so for a real temperature take `air` on a cable.

More parts: `chain(clue, motion, lights)` with `known("cable")`. Its small plug is on its back, at the upper edge, right of the USB port as you look at the screen, and the battery plug far left. At its lower edge five big holes take a wire each under an M3 screw with a nut: `0`, `1`, `2`, `3V` and `GND`. It has no 5 V, so no servo and no fan.

In the case: 51.4 x 42 mm, the USB port on its back at the upper edge. The screen looks out of a window of 30 x 27 mm. A face or a number on it: `true_shape(CLUE, screen=[(Pos(-6, 2) * Circle(4), "#ffffff")])`.
