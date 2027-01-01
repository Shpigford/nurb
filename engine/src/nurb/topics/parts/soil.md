place: 23
covers: how wet the soil of a plant is

## Soil

`known("soil")`, DFRobot SEN0193, $5.90, with its cable: black, red and blue, and blue is the signal. **The cable ends in one block of three sockets, which never fits onto a Pico.** `known("soil", soldered=True)` has it cut off, and its three wires are soldered in. On a CLUE it takes three clip leads with a pin at one end, and on a Pico H three jumper wires, pin to socket. They belong on the first list too.

`wire((soil, "VCC"), (pico, "3V3"), "red")`, `wire((soil, "GND"), (pico, "GND"), "black")`, `wire((soil, "AOUT"), (pico, "GP26"), "blue", signal="soil")`. It gives about 2.6 V in the air and 1.2 V in water, so less is wetter, and every one is a little different.

**What dry is, they find out themselves.** In code of your own, print the raw number under the signal's name, `soil=412`, and guess the limit for now. After the code step of Assemble one more has them hold the sensor in dry and in wet soil and send you both numbers: "In dry soil my sensor says 480, and in wet soil 300." Then set the limit a quarter of the way from the dry number to the wet one, let it go back only at half of the way, save the code, and say that they put it on once more. Never ask for the numbers before that step.
