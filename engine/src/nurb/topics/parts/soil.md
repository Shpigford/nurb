place: 21
covers: how wet the soil of a plant is

## Soil

`known("soil")`, DFRobot SEN0193, $5.90, with its cable: black, red and blue, and blue is the signal. **The cable ends in one block of three sockets, which never fits onto a Pico,** because its pins aren't next to each other. On a Pico it takes three jumper wires with a pin at one end and a socket at the other, and on a CLUE three clip leads with a pin at one end. They belong on the first list too.

`wire((soil, "VCC"), (pico, "3V3"), "red")`, `wire((soil, "GND"), (pico, "GND"), "black")`, `wire((soil, "AOUT"), (pico, "GP26"), "blue", signal="soil")`. It gives about 2.6 V in the air and 1.2 V in water, so less is wetter, and every one is a little different.
