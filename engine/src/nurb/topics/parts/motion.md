place: 5
covers: notices that somebody moves, up to 5 m away

## Somebody moves

`known("motion")`, SparkFun Qwiic PIR 170uA (SEN-17374), $9.00, on the small plug.

It sees a warm body that moves, in a cone of 90 degrees and up to 5 m. It doesn't see somebody who sits still, and nothing through glass or plastic: its black dome, 11 mm across and about 11 mm high, looks out of a hole of 12 mm. Not towards a heater or a window with sun.

`save_code(name="motion", source="ready")`: `motion.seen()` is True when somebody moved since you last asked, False if not and in its first 30 seconds, None when its plug is loose. So one second of sleep in your program misses nobody.

For its states in `runs()`: `says={"check_motion_plug": "The motion sensor doesn't answer. Its plug may be loose."}`

Board 25.4 x 25.4 mm, two holes of 3.3 mm at its upper corners, 20.3 mm apart.
