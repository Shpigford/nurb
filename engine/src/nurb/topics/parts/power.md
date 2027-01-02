place: 3
covers: a charger, or batteries where no cable goes

## Power

`known("charger")`: any USB charger of 2.4 A or more, with a micro USB data cable. Best wherever a cable can go. `plug(charger, pico, {"USB": "USB", "GND": "USB GND"})`, the last plug of all.

**Batteries, only where no cable goes,** and always a finished holder, never loose lithium cells:

- **With a CLUE:** `known("batteries")`, 3 AA in a box with a switch and a plug. `plug(batteries, clue, {"red": "BAT", "black": "BAT GND"})`.
- **With a Pico, only through a diode:** the USB cable's 5 V reaches `VSYS` too and would charge the batteries, so nurb refuses it without one. `known("pico_on_batteries", soldered=True)`, the same Pico, `known("batteries_with_wires")`, a waterproof box with a switch, and `known("diode")`, $0.30. It hangs in the red wire, so `device(DIODE, called="diode")` has no shape and isn't returned. Without soldering, take a CLUE.

```python
    wire((diode, "striped leg"), (pico, "VSYS"), "gray")
    wire((batteries, "red"), (diode, "plain leg"), "red", solder=True)
    wire((batteries, "black"), (pico, "GND"), "black")
```

**Say how long they last, before anybody orders.** A Pico draws roughly 25 mA and a CLUE with its screen on 50. A set of AA lasts four days on a Pico and two on a CLUE, not months. For weeks it needs a way to a socket: a flat cable under a door, or the board inside and only the sensor outside. **On a wall far from one,** put the switch where a finger finds it from the front or a side, and it is on only for a look. Its front or a lid comes off **while it hangs**, for new batteries: no screw head at the wall.

Sizes: `batteries` 48.3 x 77.6 x 18 mm, $2.95 (Adafruit 4779). `batteries_with_wires` 63 x 77 x 20 mm, $3.95 (Adafruit 771). Both need their switch within reach and a way to open them:

- `batteries`: its switch is **in the narrow side where its wire comes out**, left of the wire, so the case has an opening there. Its lid is the side with the names, and slides off away from the wire.
- `batteries_with_wires`: a rubber button on the side with the name, near the wires. Four small screws open it. On a wall that side looks into the room or to an edge, never at the wall.

Draw the holder with `true_shape()` and nothing else. nurb lists the AA batteries and the USB cable for the code by itself, draws the wire (leave it a way of 5 mm, and 15 mm over its plug), and has the steps for putting the batteries in and changing them. **That USB cable is a tool: never draw it into a gadget on batteries.**
