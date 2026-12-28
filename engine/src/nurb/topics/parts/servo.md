place: 18
covers: an arm that turns to a place: a flag, a lid, a pointer

## Something that turns

`known("servo")`, micro servo SG92R (Adafruit 169), $5.95, with three arms and their screws. It moves a flag, a pointer, a light lid. It isn't made to hold weight or to run all day.

**It needs 5 V, so only with a Pico in the screw board.** It has a cable of its own, 19 cm long, with a black plug at its end, and no socket. That plug goes into `known("servo_cable")` (Adafruit 5515), $0.95, brown to black, red to red, orange to white, and the three single pins at its other end go into screws:

`plug(servo_cable, servo, {"black plug": "brown", "red plug": "red", "white plug": "orange"})`, then `wire((servo_cable, "red"), (screws, "VSYS screw"), "red")`, `wire((servo_cable, "black"), (screws, "GND screw"), "black")`, `wire((servo_cable, "white"), (screws, "GP16 screw"), "white", signal="servo")`.

`save_code(name="servo", source="ready")`: `servo.turn(90)` from 0 to 180 degrees, in 0.6 seconds or as long as you say, `servo.turn(0, seconds=2)`. `servo.rest()` afterwards: it goes quiet and draws almost nothing, and a light arm stays where it is.

nurb notes that it may ask for more for a moment as it starts. That is true and fine with a charger of 2.4 A.

Its body is 23 x 11 x 29 mm with two ears that make it 32 mm long. Its shaft sits 6 mm from one end and not in the middle, so draw what it turns there. That piece takes one of the black arms from its bag along, and never sits straight on the fine teeth.

**Say how it goes on, or nobody can build it:** `servo_arm(servo, lid, at=145, to=25)`, before the `return`. `at` is the angle your program gives `servo.turn()` for the lid as it is drawn, `to` the other end of its way. The servo needs its `front` in `device()`, and `top` the way its shaft points. Assemble then has the servo turned to `at` first, with a button, and shows the arm, the lid and the screw going on. For the arm with two sides cut a groove 5.6 mm wide, 34 mm long and 2 mm deep into the piece, with a hole of 8 mm in its middle: in its far side, with `over=True`, so that the arm holds it down, or in the side towards the servo, where a small clamp or a drop of glue keeps the arm in it.
