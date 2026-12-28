place: 3
covers: a charger, or batteries where no cable goes

## Power

`known("charger")`: any USB charger of 2.4 A or more, with a micro USB cable that also carries data. It is the best choice wherever a cable can go: it never runs empty. `plug(charger, pico, {"USB": "USB", "GND": "USB GND"})`, the last plug of all.

**Batteries, only where no cable goes,** and always a finished holder, never loose lithium cells:

- **With a CLUE:** `known("batteries")`, 3 AA in a box with a switch and a plug. `plug(batteries, clue, {"red": "BAT", "black": "BAT GND"})`.
- **With a Pico:** `known("pico_on_batteries")` in the screw board, and `known("batteries_with_wires")`, a waterproof box with a switch: `wire((batteries, "red"), (screws, "VSYS screw"), "red")`, `wire((batteries, "black"), (screws, "GND screw"), "black")`. Switch the box off before the USB cable goes in for a new program, and say that.

**Say how long they last, before anybody orders.** A Pico draws roughly 25 mA and a CLUE with its screen on roughly 50, all the time. That is four days on a set of AA for a Pico and two for a CLUE, not months. So for something that has to run for weeks, look for a way to a socket: a flat cable under a door, a sensor outside and the board inside.

Sizes: `batteries` 48.3 x 77.6 x 18 mm, $2.95 (Adafruit 4779). `batteries_with_wires` 63 x 77 x 20 mm, $3.95 (Adafruit 771). Both need their switch within reach and a way to open them.
