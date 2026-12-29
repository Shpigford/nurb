functions:
covers: the code that reads a sensor, draws on a screen or lights up LEDs, for hundreds of chips, ready from CircuitPython's maker

## Drivers

CircuitPython's maker has a driver for some 400 chips and boards: sensors, screens, lights, buttons, motors. **Import it, and nurb puts it on the board** with the program, with whatever it needs itself. Never copy one into the project and never write one that is there.

- `read_guide(topic="electronics-drivers/bme280")` finds it by the name of the chip, which stands on the sensor's board or in its shop's text. It gives the exact name.
- `read_guide(topic="electronics-drivers/adafruit_bme280")` has that one with its maker's example. Read it before you write the program: names and arguments differ from chip to chip.
- **A part that `known()` has comes with a ready piece.** Take that and no driver.
- Take the bus from the board: `board.I2C()` or `board.STEMMA_I2C()`, and other pins from `wiring`. A sensor that doesn't answer raises `ValueError` or `OSError` as it starts. Catch that, print it as a state, like `wire_loose`, and try again.
- A driver takes room and time: a small board (SAMD21) has memory for one or two. Import only what you need of a big one, like `from adafruit_display_text import label`.
- nurb can't pretend to be most of these chips, so the program isn't tried in a pretend week then. Say that, and be careful with anything that has a motor.
[closed]- `adafruit_hid` types on the person's computer, and one that goes online isn't allowed yet. nurb looks into the driver for both.
[open]- `adafruit_hid` types on the person's computer, and that needs their yes. One that goes online by itself is refused: only nurb's own piece does that, topic `electronics-online`. nurb looks into the driver for both.
