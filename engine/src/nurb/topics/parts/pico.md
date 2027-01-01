place: 1
[closed]covers: the board to buy when they have none, and how one or more parts join it
[open]covers: the board to buy when they have none, and `pico_w`, the one with Wi-Fi, and how one or more parts join it

## A Raspberry Pi Pico

`known("pico", soldered=True)`: a plain Pico (4864), $4.00, with a hole for each pin, on the first list `"known": "pico_bare"`. With pins on it is `known("pico")`, a "Pico H", for somebody who has one or doesn't solder: page `no_solder`.
[open]**For anything that goes online take `known("pico_w", soldered=True)`,** the Pico W with Wi-Fi (5526), $6.00, `pico_w_bare` on the list: the same in everything on this page, and only its program may go online.

[open]`known("pico_2_w")` is the Pico 2 W, with Wi-Fi too.
`known("pico_2")` is the Pico 2: the same in everything on this page, for somebody who has one already. A button on it goes between its pin and GND, with `Pull.UP`: some of them can't hold a pin at 0 V themselves, and nurb refuses `Pull.DOWN`.

**It has one `3V3` and one `VSYS` hole.** So:

- **Parts with the small plug** (`air`, `button`, `lights` and so on): `chain(pico, air, button)`. Four short wires go to the first, `known("air", soldered=True)`, and `known("cable")` from each to the next.
- **Anything with wires of its own:** straight into the holes, `wire((door, "A"), (pico, "GP14"), "white", signal="door")`.
- **Several things that need `VSYS` or `3V3`:** a wire from each to that hole, up to four. nurb joins them on the way.

In the case: 21 x 51 mm, its USB port at one short end, **on the side with the chips.** It lies on them, `front="+Z"`, its names up: 5 mm free over it for the wires, 3.5 mm under it, and the middle of the plug's opening 1.3 mm below its shape. `true_shape(PICO)` has all of it. `hold_board()` in the box and in its lid holds it, topic `holding`.

Free pins: `GP0` to `GP22` for anything on or off, `GP26` to `GP28` for what gives a voltage. `GP4` and `GP5` belong to the small plug. `3V3` gives 300 mA for all sensors together, and `VSYS` 5 V for a motor or a servo.
