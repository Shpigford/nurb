place: 12
covers: ten small colored lights in a row, for a night light or a sign

## Colored lights

`known("lights")`, SparkFun Qwiic LED Stick (COM-18354), $12.50, on the small plug. Ten lights in a row, 55 mm long. No converter, no resistor and no second power supply.

`write_code(name="lights", source="ready")`: `lights.color(255, 120, 20)` for all, with `share=0.2` for a fifth as bright. `lights.one(3, 0, 255, 0)` for one of them, from 1 to 10. `lights.off()`. The program holds them at a sixth of what they could do: then they draw about 100 mA, don't get warm, and are bright enough for a bedside, a shelf or a sign. They don't light a room. Say that when somebody wants a lamp.

**A light looks good through something:** white PLA, 0.8 to 1.2 mm thick, 15 mm or more in front of the lights, shows an even glow and no dots.

Colors to start with: warm white 255, 120, 30. Amber 255, 70, 0. Red 255, 0, 0 is what wakes nobody. Green 0, 255, 40 for "all is well".

Board 91.4 x 25.4 mm, eight holes of 3.3 mm, at 2.5, 22.9, 68.6 and 88.9 mm from its left end and 20.3 mm apart. The lights are from 25 to 86 mm, and the plugs at its left end.
