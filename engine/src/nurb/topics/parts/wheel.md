place: 42
covers: its wheel

## The wheel

`known("wheel")`, 65 mm across and 14 mm wide with a rubber tire (Adafruit 4205), $1.95. It has no wires: `device(WHEEL, at * true_shape(WHEEL), called="left_wheel")`, its middle on the motor's shaft and 2 mm away from the body. It comes with two hubs, and the one with the round hole goes on `known("gear_motor")`, pushed on without a screw. Two wheels and a printed round foot stand on three points, so nothing wobbles.

## Its program

Only the ready piece turns wheels: `save_code(name="wheels", source="ready")`. It finds the motors by their `called`, `left` and `right`: the robot's own left, looking the way it drives, and not yours when it looks at you. Never name `wiring.LEFT_A` yourself, and never use the watchdog: the piece needs it. Which way is forward the person says once, after the first try, and nurb keeps it.

- `wheels.go(left, right)` from -1 to 1, again and again in your loop, at least three times a second. `wheels.go(0.5, -0.5, seconds=0.4)` does it for that long. **False** says that it may not drive now, so do something else and ask again: it sleeps, it is on the cable, or it rests, because after 2 seconds of driving it stands still for 1.
- `wheels.awake()`: whether somebody woke it with the button, `GP20` on the robot board. Ask in every round of the loop, also while nothing moves. `wheels.sleep()` until the next press, `wheels.stop()` for now.
- **The first run of new code is slow, and over after 20 seconds.** Tell the person: that is how it should be, they start with freshly charged batteries, and the next press is for full speed.
- No speed but 0 gets less than 70 % of the power, because with nearly empty batteries the motor may only hum below that. So `wheels.go(0.1, 0.1)` is still quite fast: for a small move or a careful one, drive for a shorter time, `seconds=0.2`, and stop in between.
- **A head** on a servo whose signal is called `head`: `save_code(name="look", source="ready")`, `look.to(90)` straight ahead, 50 and 130 to the sides. The wheels stop for it, and it lets go when it is there, so head and wheels never pull at the batteries at once. Never turn that servo in another way.

nurb tries it for ten minutes in a pretend room. What is left for you: stop when a sensor that it steers by says `None`. `distance.cm()` takes a fifth of a second and a clap is over in half of that, so listen only while it stands. Nothing in the loop may take a second while it drives, or the watchdog restarts the board.
