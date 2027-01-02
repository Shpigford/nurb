place: 3
covers: a charger, or batteries where no cable goes

## Power

`known("charger")`: any USB charger of 2.4 A or more, with a micro USB cable that also carries data. It is the best choice wherever a cable can go: it never runs empty. `plug(charger, pico, {"USB": "USB", "GND": "USB GND"})`, the last plug of all.

**Batteries, only where no cable goes.** A small thing that is carried or used some hours a day takes `known("lithium")`, charged by USB in the gadget: `electronics-parts/lithium`. For what stays outdoors, for a small child, or with a Pico or a CLUE, a finished holder for AA. Never a loose lithium cell:

- **With a CLUE:** `known("batteries")`, 3 AA in a box with a switch and a plug. `plug(batteries, clue, {"red": "BAT", "black": "BAT GND"})`.
- **With a Pico:** `known("pico_on_batteries", soldered=True)`, the same Pico, and `known("batteries_with_wires")`, a waterproof box with a switch: `wire((batteries, "red"), (pico, "VSYS"), "red")`, `wire((batteries, "black"), (pico, "GND"), "black")`. Switch the box off before the USB cable goes in for a new program, and say that.

**Say how long they last, before anybody orders.** A Pico draws roughly 25 mA and a CLUE with its screen on roughly 50, all the time. That is four days on a set of AA for a Pico and two for a CLUE, not months. So for something that has to run for weeks, look for a way to a socket: a flat cable under a door, a sensor outside and the board inside. **On a wall far from one,** nobody changes batteries every four days: put the switch where a finger finds it from the front or a side, and it is on only for a look. Then a set lasts about 100 hours of looking. Its front or a lid comes off **while it hangs**, for new batteries: no screw head at the wall.

Sizes: `batteries` 48.3 x 77.6 x 18 mm, $2.95 (Adafruit 4779). `batteries_with_wires` 63 x 77 x 20 mm, $3.95 (Adafruit 771). Both need their switch within reach and a way to open them:

- `batteries`: its switch is **in the narrow side where its wire comes out**, left of the wire, so the case has an opening there. Its lid is the side with the names, and slides off away from the wire.
- `batteries_with_wires`: a rubber button on the side with the name, near the wires. Four small screws open it. On a wall that side looks into the room or to an edge, never at the wall.

Draw the holder with `true_shape()` and nothing else. nurb lists the AA batteries and the USB cable for the code by itself, draws the wire (leave it a way of 5 mm, and 15 mm over its plug), and has the steps for putting the batteries in and changing them. **That USB cable is a tool: never draw it into a gadget on batteries.**
