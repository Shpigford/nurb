place: 40
covers: a board for what drives, with motor drivers

## The robot board

`known("robot_board")`, Cytron MOTION 2350 Pro (Adafruit 6080), $31.25. A board and a driver for four motors in one, with eight places for servos, the small plug, screws for the batteries and its own switch. Nothing is soldered.

- **A motor** goes with its two wires into the two screws of one number: `wire((left, "red"), (robot, "M1A"), "red")`, `wire((left, "white"), (robot, "M1B"), "white")`. Never one wire to `M1A` and the other to `M2B`, to plus or to ground.
- **In the program** it has two names, by its `called`: `wiring.LEFT_A` and `wiring.LEFT_B`. One of them on turns it one way, the other one the other way, both off lets it roll out. Which way is forward nobody knows before it has run once.
- **Batteries:** `wire((cells, "red"), (robot, "VIN"), "red")`, `wire((cells, "black"), (robot, "VIN GND"), "black")`, with `known("batteries_4")`.
- **Servos** plug right on, without a cable: `plug(head, robot, {"orange": "GP0", "red": "5V", "brown": "SERVO GND"}, signals={"orange": "head"})`, on `GP0` to `GP7`.
- **The small plug:** `chain(robot, distance, screen)`. Everything on it and on `3V3` gets 200 mA together.
- **It has two buttons of its own,** `GP20` and `GP21`, a buzzer on `GP22` and two lights on `GP23`.

**With the USB cable in, its motors run from the computer.** So a program lets them stand still while there is a computer. Its eight small white buttons beside the screws turn a motor at full speed, whatever the program does, so the case covers them.

**Its program,** which nurb tries for ten minutes in a pretend room:

- It drives only after a press, like on `GP20`, and waits for a new one after each start, because weak batteries restart the board.
- No motor turns longer than 3 seconds without 1 second of rest. Nothing on it notices a stuck wheel.
- It stands still while `supervisor.runtime.usb_connected`, and when a sensor it steers by says `None`.
- `distance.cm()` takes a fifth of a second. A clap is over in half of that, so it only listens while it stands.

Call the motors `left` and `right`, or `left_front`: so the room knows their sides.

Every motor counts as stuck at the same time, because a robot against a wall is. That is a fail and no warning: `too_weak_to_drive`.

Board 95.2 x 57.2 mm, four holes of 4.8 mm, 72 x 48 mm apart.
