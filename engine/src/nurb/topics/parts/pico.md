place: 1
[closed]covers: the board to buy when they have none, and how one or more parts join it
[open]covers: the board to buy when they have none, and `pico_w`, the one with Wi-Fi, and how one or more parts join it

## A Raspberry Pi Pico

[closed]`known("pico")`: a Pico with its pins already on, a "Pico H". Say in the shop's words "Pico H" or "Pico WH", which has a radio nurb doesn't use yet and does the same. A plain Pico has bare holes: `known("pico", soldered=True)`, only for somebody who can solder.
[open]`known("pico")`: a Pico with its pins already on, a "Pico H". **For anything that goes online take `known("pico_w")`,** a "Pico WH" with Wi-Fi (Adafruit 5544), $7.00: the same in everything on this page, and only its program may go online. A plain Pico has bare holes: `known("pico", soldered=True)`, only for somebody who can solder.

[open]`known("pico_2_w")` is the Pico 2 WH (Adafruit 6315), $8.00, with Wi-Fi too.
`known("pico_2")` is the Pico 2 H, or a Pico 2 WH: the same in everything on this page, for somebody who has one already. A button on it goes between its pin and GND, with `Pull.UP`: some of them can't hold a pin at 0 V themselves, and nurb refuses `Pull.DOWN`.

**It has one `3V3` pin and takes one wire on it.** So:

- **Only parts with the small plug** (`air`, `button`, `lights` and so on): `chain(pico, air, screen)`. It takes `known("cable_to_sockets")` to the first and `known("cable")` from each to the next. Both on the list.
- **Anything with wires of its own, or a mix:** the screw board, `known("screws")`. The Pico is pushed into it, and each of its pins then has a screw, and it has the small plug too. `chain(pico, screws)` puts the two together, or `chain(pico, screws, air)` with what is on the cable, and then `wire((door, "A"), (screws, "GP14 screw"), "white", signal="door")`. A screw holds two thin wires.

In the case: the Pico is 21 x 51 mm and its USB port looks out at one short end, **on the side with the chips, never on the one with the names and pins.** By itself it lies on its chips, `front="+Z"`, because its pins and names are on the other side: it needs 25 mm over it for the sockets, 3.5 mm free under it, and the middle of the opening for the plug is 1.3 mm below the underside of its shape. In the screw board it sits the other way, port up: `device(SCREWS, at * true_shape(SCREWS), called="screws", front="+Z", top="+Y")`, and the Pico 10.1 mm above it, `device(PICO, at * Pos(0, 0, 10.1) * Box(21, 51, 1.6), called="pico", front="+Z", top="+Y")`. The board is 43.2 x 52.1 mm with its four ears, whose holes are 38.2 x 47 mm apart, and with the Pico in it about 16 mm high. The ears may be snapped off, and the board is then 33 mm wide. The names of the screws are printed on its lower side, so the picture in Assemble is what leads there.

Free pins: `GP0` to `GP22` for anything on or off, `GP26` to `GP28` for what gives a voltage. `GP4` and `GP5` belong to the small plug. `3V3` gives 300 mA for all sensors together, and `VSYS` 5 V for a motor or a servo.

Prices on December 27, 2026: Pico H $5.00, screw board $12.50 (Adafruit 5907), cable to sockets $1.95 (SparkFun CAB-17261), small cable of 300 mm $1.25 (Adafruit 5384). The Pico H was sold out at Adafruit, and PiShop.us had it.
