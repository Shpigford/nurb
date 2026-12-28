place: 20
covers: switches a pump, a motor or a fan that a pin can't carry

## The driver

`known("driver")`, Adafruit MOSFET Driver (5648), $3.95, with `known("driver_cable")` (3894), $1.25. It switches any motor, pump or fan of 3 to 5 V from here, and any other with a number of up to 300 mA.

`plug(cable, driver, {"red plug": "VIN", "black plug": "GND", "white plug": "SIG"})`. At its other end the sockets are cut off, `known("driver_cable", soldered=True)`, and the wires soldered to the Pico: `wire((cable, "red"), (pico, "VSYS"), "red")`, `wire((cable, "black"), (pico, "GND"), "black")`, `wire((cable, "white"), (pico, "GP15"), "white")`. What it switches goes into its two clamps: `wire((pump, "red"), (driver, "OUT+"), "red")`, `wire((pump, "black"), (driver, "OUT-"), "black")`.

In the program it goes by the `called` of what it switches: `wiring.PUMP`. Bring a motor up to speed over half a second, `pwmio.PWMOut(wiring.PUMP, frequency=20000)` in 25 steps. Then "may ask for more for a moment" is true and no reason for a second power supply.

Board 25.4 x 17.7 mm.
