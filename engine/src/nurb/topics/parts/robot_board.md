place: 40
covers: a board for what drives, with motor drivers

## The robot board

`known("robot_board")`, Cytron MOTION 2350 Pro (Adafruit 6080), $31.25. A board and a driver for four motors in one, with eight places for servos, the small plug, screws for the batteries and its own switch. Nothing is soldered.

- **A motor** goes with its two wires into the two screws of one number: `wire((left, "red"), (robot, "M1A"), "red")`, `wire((left, "white"), (robot, "M1B"), "white")`. Never one wire to `M1A` and the other to `M2B`, to plus or to ground.
- **In the program** only the ready piece turns the wheels: `save_code(name="wheels", source="ready")`. It finds the motors by their `called`, so call them `left` and `right`. One on each side is what nurb helps with. Never name `wiring.LEFT_A` yourself, and never use the watchdog: the piece needs it. Which way is forward the person says once, after the first try on the stand, and nurb keeps it.
  - `wheels.go(left, right)` from -1 to 1, again and again in your loop, at least three times a second. `wheels.go(0.5, -0.5, seconds=0.4)` does it for that long. **False** says that it may not drive now, so do something else and ask again: it sleeps, it is on the cable, or it rests, because after 2 seconds of driving it stands still for 1.
  - `wheels.stop()`. `wheels.awake()`: whether somebody woke it with the button, `GP20` on this board. Ask it in every round of the loop, also while nothing moves. `wheels.sleep()` puts it to sleep until the next press.
  - The first run of new code is slow and over after 20 seconds, by itself. Tell the person: that is how it should be, and the next press is for full speed. `wheels.first_run()` says whether it is that one.
- **A head** on a servo with `signal` or `signals` called `head`: `save_code(name="look", source="ready")`, `look.to(90)` is straight ahead, `look.to(50)` and `look.to(130)` the two sides, `look.rest()` lets go. The wheels stop for it.
- **Batteries:** `wire((cells, "red"), (robot, "VIN"), "red")`, `wire((cells, "black"), (robot, "VIN GND"), "black")`, with `known("batteries_4")`.
- **Servos** plug right on, without a cable: `plug(head, robot, {"orange": "GP0", "red": "5V", "brown": "SERVO GND"}, signals={"orange": "head"})`, on `GP0` to `GP7`.
- **The small plug:** `chain(robot, distance, screen)`. Everything on it and on `3V3` gets 200 mA together.
- **It has two buttons of its own,** `GP20` and `GP21`, a buzzer on `GP22` and two lights on `GP23`.

**With the USB cable in, its motors run from the computer.** So `wheels` lets them stand still while there is a computer. Its eight small white buttons beside the screws turn a motor at full speed, whatever the program does, so the case covers them.

**Its program,** which nurb tries for ten minutes in a pretend room:

- It drives only after a press, like on `GP20`, and waits for a new one after each start, because weak batteries restart the board.
- No motor turns longer than 3 seconds without 1 second of rest. Nothing on it notices a stuck wheel.
- It stands still while `supervisor.runtime.usb_connected`, and when a sensor it steers by says `None`.
- `distance.cm()` takes a fifth of a second. A clap is over in half of that, so it only listens while it stands.

Call the motors `left` and `right`, or `left_front`: so the room knows their sides.

Every motor counts as stuck at the same time, because a robot against a wall is. That is a fail and no warning: `too_weak_to_drive`.

Board 95.2 x 57.2 mm, four holes of 4.8 mm, 72 x 48 mm apart.
