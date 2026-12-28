functions:
covers: electronics for somebody who can solder: when a soldered joint is better than a plug, how a design says it, and the room it takes

## Soldered joints

**Only for somebody who can.** `ask_tools` says so in `soldering`, from their tools or from their own words. When they say it here, "I can solder", keep it with `save_tools`, name "Soldering iron". Nobody else is asked, and their design plugs in as always. **Their word wins:** after "no soldering, please" this project gets none, and the iron stays among their tools.

**A plug stays the first choice where it costs nothing.** Solder where it makes the thing better, and say why in one sentence in your answer: "I soldered the wires, so the box is half as high."

- **Smaller:** a wire in a hole needs 5 mm over the board and 3 mm behind it, a socket on a pin 25 mm. A soldered wire is as short as its way, and a cable with plugs is 150 mm or more.
- **Cheaper:** a board without its pins, two bare wires joined without a clamp or an adapter cable.
- **Sturdier:** something that is carried, shaken or driven around.

Not for what comes off again: a battery holder that gets replaced, a sensor in the soil, the USB plug. Never solder a battery itself.

### In the design

```python
    wire((board, "D4"), (screen, "SDA"), "blue", signal="sda")                         # both pins have end="hole"
    wire((pump, "red"), (batteries, "red"), "red", solder=True)                        # two bare ends
```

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
- The USB port still needs its opening, and the board its seat.
