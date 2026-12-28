functions:
covers: electronics for somebody who can solder: when a soldered joint is better than a plug, how a design says it, and the room it takes

## Soldered joints

**Only for somebody who can.** `ask_tools` says so in `soldering`, from their tools or from their own words. When they say it here, "I can solder", keep it with `save_tools`, name "Soldering iron". Nobody else is asked, and their design plugs in as always. **Their word wins:** after "no soldering, please" this project gets none, and the iron stays among their tools.

**A plug stays the first choice where it costs nothing.** Solder where it makes the thing better, and say why in one sentence in your answer: "I soldered the wires, so the box is half as high."

- **Smaller:** a wire in a hole needs 5 mm over the board and 3 mm behind it, a socket on a pin 25 mm. A soldered wire is as short as its way, and a cable with plugs is 150 mm or more.
- **Cheaper:** a board without its pins, two bare wires joined without a clamp or an adapter cable.
- **Sturdier:** something that is carried, shaken or driven around.

**Decide how flat it gets before you say what it will look like.** A soldered thing as big as one with plugs has gained nothing. So before the first answer and the first sketch, add up its depth:

- Every board lies flat against the back, side by side, its face to the front. The deepest one decides: 2 mm of wall, 3 mm behind the board, its own height, 5 mm for the wires, 2 mm of front. That is 14 mm for a Pico, and 18 mm with a motion sensor whose dome looks out of the front.
- **A row of lights lies flat too and shines through the front:** 25 mm in all, with the 15 mm its glow needs. Stood on its edge to shine down it makes the whole case over 40 mm deep, so do that only when they ask for light on the floor.
- Parts that are joined sit next to each other, hole beside hole, so the outline gets small as well. A cable with plugs needs room for its loops.
- Neither smaller, cheaper nor sturdier in the end? Then take plugs.

Not for what comes off again: a battery holder that gets replaced, a sensor in the soil, the USB plug. Never solder a battery itself.

### In the design

```python
    wire((board, "D4"), (screen, "SDA"), "blue", signal="sda")                         # both pins have end="hole"
    wire((pump, "red"), (batteries, "red"), "red", solder=True)                        # two bare ends
```

**Parts nurb knows:** `known("pico", soldered=True)` is a Pico without its pins, $4.00. With `soldered=True` these have holes at their edge, beside their plugs: `air`, `clock`, `co2`, `daylight`, `shaking`, `scale`, `knob`, `motion`, `button`, `beeper`, `lights`. `soil` and `fan` come with bare wires, because their plug is cut off. Whatever has bare wires already, like `pump` or `door`, stays as it is. The program is the same.

```python
PICO, MOTION, LIGHTS = known("pico", soldered=True), known("motion", soldered=True), known("lights")
    chain(pico, motion, lights)      # four wires from hole to hole, and the small cable from there on
    wire((pump, "red"), (pico, "VSYS"), "red")
```

- **One part goes straight onto the board, the next ones onto its plug:** a Pico has one `3V3` hole, and a hole takes one wire. Put the part first whose place in the case is nearest to the board.
- `chain(pico, screen)` with a part without holes takes the cable with its sockets cut off, soldered at the Pico. A screen stays on its plug, because wires in front of it would keep it from its window.
- On the first list a Pico without pins is `"known": "pico_bare"`. The others keep their names.
- A pin with `end="hole"` is always soldered. Two bare ends, or a bare end and a metal pin, need `solder=True`: twisted together without solder they come apart, and nurb refuses them.
- Only a `"hole"`, a `"bare"` end and a `"pin"` take solder. A socket or a spring terminal would melt.
- One hole takes one wire. Several to GND go to several GND holes.
- Everything else is checked as always: the volts, the current, shorts, a motor's driver. A wire from the roll is 22 AWG and carries 3000 mA.
- **Put the wires in the order hands can do them:** first the board that lies deepest or has the least room, power last. Every joint has to be made before the board is screwed down, or its lower side is out of reach.

### What to buy

nurb puts these on the list itself: the wire by color with its length, measured in the case, the solder, and heat-shrink tube where a joint lies in the open. On the first list, for `show_things_needed`, name them yourself: "Hookup wire, 22 AWG, six colors", "Solder, 0.8 mm, with a rosin core", and "Heat-shrink tube, 3 mm" for joints in the open. The iron, a wire cutter and a wire stripper come by themselves.

### In the case

- Each wire goes in from the side with the printed names and is soldered on the other. The solder points stand 2 mm out there: leave 3 mm free, with posts or a ledge under its corners or its edges, and nothing under its holes.
- On the side with the names a wire leaves its hole upright and bends over: 5 mm.
- `true_shape()` of a soldered part has its solder points, 2 mm under Z 0, so nothing may be in their place. nurb warns with `no_room` when less than 5 mm is free over a hole with a wire in it.
- **A Pico lies with its chips down,** `front="+Z"`, as its names are below. Its USB port and chips are then below, with the solder points: leave 3.5 mm there. The middle of the port is at Z -1.3 of its shape, 24 mm from the middle of the board, and that is where the wall needs its opening.
- The USB port still needs its opening, and the board its seat.
