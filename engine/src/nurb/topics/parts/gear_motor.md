place: 41
covers: the motor behind a wheel

## The gear motor

`known("gear_motor")`, the yellow one most small robots have (Adafruit 3777), $2.95, with `known("wheel")`. For 3 to 6 V, about 200 turns a minute at 6 V, and it goes on `known("robot_board")` with both wires. It draws 160 mA when it turns freely and 1500 mA when it is stuck.

It lies on its side with its shaft across. The shaft looks out 9 mm at both sides, and the shape has the front one: `true_shape()` ends at the back of the body, so leave 9 mm free there too or cut a hole of 7 mm for it. Two holes of 3 mm go right through, 17.6 mm apart, for two screws M3 x 25 and nuts. Don't screw into it.

Two motors that stand face to face turn against each other when both go "forward". The program settles that once and remembers it.
