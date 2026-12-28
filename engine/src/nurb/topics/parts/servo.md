place: 16
covers: an arm that turns to a place: a flag, a lid, a pointer

## Something that turns

`known("servo")`, micro servo SG92R (Adafruit 169), $5.95, with three arms and their screws. It moves a flag, a pointer, a light lid. It isn't made to hold weight or to run all day.

**It needs 5 V, so only with a Pico in the screw board.** Its plug goes into `known("servo_cable")` (Adafruit 5515), $0.95, whose three single pins go under screws:

`plug(servo_cable, servo, {"black plug": "brown", "red plug": "red", "white plug": "yellow"})`, then `wire((servo_cable, "red"), (screws, "VSYS screw"), "red")`, `wire((servo_cable, "black"), (screws, "GND screw"), "black")`, `wire((servo_cable, "white"), (screws, "GP16 screw"), "white", signal="servo")`.

`write_code(name="servo", source="ready")`: `servo.turn(90)` from 0 to 180 degrees, in 0.6 seconds or as long as you say, `servo.turn(0, seconds=2)`. `servo.rest()` afterwards: it goes quiet and draws almost nothing, and a light arm stays where it is.

nurb notes that it may ask for more for a moment as it starts. That is true and fine with a charger of 2.4 A.

Its body is 23 x 11 x 29 mm with two ears that make it 32 mm long. Its shaft sits 6 mm from one end and not in the middle, so draw the arm there. The arm is printed around one of the white ones that come with it, never straight onto the fine teeth.
