place: 12
covers: a knob to turn and press, for choosing a time or how bright

## A knob

`known("knob")`, Adafruit I2C QT Rotary Encoder with encoder (5880), $7.95, on the small plug. Without its cap: print one, or Adafruit 2055, 35 mm. Its shaft is 6 mm with one flat side, and sticks out of a hole of 7.5 mm. No nut comes with it, so hold the board by its four holes.

`save_code(name="knob", source="ready")`: `knob.clicks()` counts from its start, more to the right and less to the left, 20 to a turn. `knob.pressed()` is True once for each press: ask ten times a second. None is a loose plug.

For its states in `runs()`: `says={"check_knob_plug": "The knob doesn't answer. Its plug may be loose."}, numbers={"clicks": "Knob"}`

**It has no end and no mark,** so something has to show the value: the screen, or how many of the ten lights are on.

Board 25.4 x 25.4 mm, four holes of 2.5 mm, 20.3 mm apart, the shaft in the middle.
