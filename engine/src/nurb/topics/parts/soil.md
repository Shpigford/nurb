place: 23
covers: how wet the soil of a plant is

## Soil

`known("soil")`, DFRobot SEN0193, $5.90, with its cable: black, red and blue, and blue is the signal. **The cable ends in one block of three sockets, which never fits onto a Pico.** `known("soil", soldered=True)` has it cut off, and its three wires are soldered in. On a CLUE it takes three clip leads with a pin at one end, and on a Pico H three jumper wires, pin to socket. They belong on the first list too.

`wire((soil, "VCC"), (pico, "3V3"), "red")`, `wire((soil, "GND"), (pico, "GND"), "black")`, `wire((soil, "AOUT"), (pico, "GP26"), "blue", signal="soil")`. It gives about 2.6 V in the air and 1.2 V in water, so less is wetter, and every one is a little different.
