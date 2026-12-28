place: 41
covers: the motor behind a wheel

## The gear motor

`known("gear_motor")`, a small one of metal (Adafruit 4639), $12.50, with `known("wheel")`. For 4.5 to 6 V, about 100 turns a minute at 6 V, which is a walk of 30 cm a second. It draws 350 mA at most when it is stuck. **The cheap yellow ones draw 1500,** and then two of them and a servo are more than nurb trusts a battery holder with. When somebody has yellow ones, describe them with component() and see what nurb says.

Two of its six wires turn it: `wire((left, "red"), (robot, "M1A"), "red")` and `wire((left, "white"), (robot, "M1B"), "white")`. **Not the black one.** Black, yellow, green and blue count its turns, and nurb doesn't use them yet: say in `how=` of the red one that each gets a piece of tape round its end and is tucked away, and return the tape, a thin `made(..., "bought", "Tape")` beside the motor.

`true_shape()` stands on its back with the shaft up. The motor is 12.2 x 10 x 31 mm and the shaft 3 mm thick and 10 mm long, flat on one side, in the middle of the 12.2 x 10. At its back a small board reaches 7.5 mm further, on the side its wires come out, so a seat for it is open there. Hold it round its body between two printed halves, with the shaft through a hole of 5 mm. The two holes in its front are for M1.6 screws, 9 mm apart, and hardly anybody has those.

Held still with the power on it burns out within a minute, so `wheels` lets it rest every 2 seconds. Two motors that stand face to face turn against each other when both go "forward". That is settled after the first try on the stand, and nobody changes a wire for it.
