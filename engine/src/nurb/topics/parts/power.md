place: 3
covers: a charger, or batteries where no cable goes

## Power

`known("charger")`: any USB charger of 2.4 A or more, with a micro USB data cable. Best wherever a cable can go. `plug(charger, pico, {"USB": "USB", "GND": "USB GND"})`, the last plug of all.

**Batteries, only where no cable goes.** What is small and carried takes `known("lithium")`, charged by USB in the gadget: page `lithium`. Outdoors, for a small child, or with a Pico or a CLUE, a finished holder for AA. Loose 18650 cells: page `cell_box`.

- **With a CLUE:** `known("batteries")`, 3 AA in a box with a switch and a plug. `plug(batteries, clue, {"red": "BAT", "black": "BAT GND"})`.
- **With a Pico, only through a diode:** USB reaches `VSYS` too and would charge the batteries. `known("pico_on_batteries", soldered=True)`, `known("batteries_with_wires")`, a waterproof box with a switch, and `known("diode")`. It hangs in the red wire, so `device(DIODE, called="diode")` has no shape and isn't returned. Without soldering, take a CLUE.

```python
    wire((diode, "striped leg"), (pico, "VSYS"), "gray")
    wire((batteries, "red"), (diode, "plain leg"), "red", solder=True)
    wire((batteries, "black"), (pico, "GND"), "black")
```

**Say how long they last, before anybody orders.** A Pico draws roughly 25 mA and a CLUE with its screen on 50. A set of AA lasts four days on a Pico and two on a CLUE. For weeks it needs a way to a socket: a flat cable under a door, or the board inside and only the sensor outside. **On a wall far from one,** put the switch where a finger finds it from the front or a side, and it is on only for a look. Its front or a lid comes off **while it hangs**, for new batteries: no screw head at the wall.

Sizes: `batteries` 48.3 x 77.6 x 18 mm. `batteries_with_wires` 63 x 77 x 20 mm. Both need their switch within reach and a way to open them:

- `batteries`: its switch is **in the narrow side where its wire comes out**, left of the wire, so the case has an opening there. Its lid is the side with the names, and slides off away from the wire.
- `batteries_with_wires`: a rubber button on the side with the name, near the wires. Four small screws open it. On a wall that side looks into the room or to an edge, never at the wall.

Draw the holder with `true_shape()` and nothing else. nurb lists the batteries and the USB cable for the code, draws the wire (leave it a way of 5 mm, and 15 mm over its plug), and has the steps for the batteries. **That USB cable is a tool: never draw it into a gadget on batteries.**
