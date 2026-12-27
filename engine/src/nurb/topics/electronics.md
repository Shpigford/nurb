functions: component, supply, need, ground, io, out, back, switch, pad, select, device, wire, plug, runs, water
covers: things with a board, a motor, a sensor or lights in them: what to buy, how it is wired, and nurb's checks on the wiring

## Electronics in a design

The wires are part of the assembly's source, and nurb checks them after every build, in `circuit`. What it finds says how to fix it. This page has the rest.

A new wish starts with `read_guide(topic="electronics-start")`: what to say first, and which parts to choose.

**Say no, and name what to use instead:** mains wiring (a finished USB charger, a smart plug), loose lithium cells and homemade packs (a power bank, a holder for AA or AAA), and anything somebody's safety hangs on. Start from USB power.

```python
# parts_used.py, a shared file: what each bought thing is
from nurb.electronics import *

CLUE = component("Adafruit CLUE (4500)", pins={
    "USB": need(5.0, low=4.35, high=5.5),
    "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7)),
    "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7)),
    "GND": ground(at=(47.4, 7)),
}, runs="clue_nrf52840_express",
   sources=[("Its regulator gives 3.3 V", "https://www.diodes.com/assets/Datasheets/AP2112.pdf", "fixed output voltage of 1.2V, 1.8V, 2.5V, 2.6V, or 3.3V")],
   unsure=["What the 3V pad may give. nurb plans with 250 mA", "How far USB may be from 5 V. nurb plans with 4.35 to 5.5 V"])

# in the assembly's own file, which imports nurb.electronics too
    clue = device(CLUE, at * board, called="clue", front="-Y")      # which way its printed side looks
    charger = device(CHARGER, called="charger")      # nothing to draw, still on the list to buy
    plug(charger, clue, {"USB": "USB", "GND": "GND"}, how="Plug it in last")
    wire((sensor, "AOUT"), (clue, "1"), "yellow", signal="soil", how="under the screw", through=back)
    runs(clue, "thirsty")
    room(clue, "above", 30, "For the USB plug and its bend")
    return [clue, sensor, back]
```

### What a thing is

- **Look up every number and link where you read it:** the maker's page or datasheet, never memory. What you can't find, leave out and name in `unsure`: a guessed limit makes a wrong check pass. **When you can't look anything up, or a number is missing, take a part from `read_guide(topic="electronics-parts")`.** They have theirs. Of two numbers for one thing, write the worse one.
- **Quote the words with the number in them, copied letter by letter,** as the third part of the source. nurb opens the link and looks for them. `source_closed`: take the maker's datasheet instead. What is printed on the thing has no link: `("5 V, 2.5 A", "printed on the charger")`.
- A pin's name is the one printed on the thing, `"3V"`. `code=` is what code calls it, and `label=` what is printed when the name differs. `face` is its picture: `read_guide(topic="part-faces")`.
- A buck or boost is `converter=True`. A board's 3V pin gives well under its regulator's maximum. `io(3.3, high=5.5)` gives 3.3 V and survives 5.5. For I2C and serial add `bus="i2c.sda"`, `"i2c.scl"`, `"uart.tx"` or `"uart.rx"`, and the component's `address`.
- **5 V on a pin of a 3.3 V board breaks it.** A sensor fed with 5 V often gives 5 V on its signal, and most I2C boards pull their wires up to whatever feeds them. Write what comes out at the voltage you feed it, say where its pull-ups go, `pulls_up=10000, pulls_to="VIN"`, and feed it from 3.3 V when it can live on that.
- **Say how each pin is held:** `end="pin"`, `"socket"`, `"block"` (several sockets in one housing, as many sensor cables have, which take a jumper wire each), `"hole"` (to be soldered), `"screw"`, `"clamp"`, `"bare"`, or a plug's kind like `"usb-c"`. A breadboard's holes are `"socket"`. Choose parts nobody has to solder. A cable with two different ends is a thing of its own, all `pad()`. `count=8` when a board has eight of a pin.
- A motor, pump or lamp is `need` and `back`, with `motor=True` for a coil and `always=True` for a fan that may just run. A driver's output is `switch(200, by="2")`, where `by` is the pin that turns it on, and `diode=True` when it has one. `reads=` on that pin is the lowest voltage it notices. Few makers say what a motor draws as it starts: take the driver its maker sells for it, `proven=[(the motor's name, link)]`.
- A button a board reads is `{"A": out(0), "B": ground()}`. One that switches a motor by itself is two `pad()`, joined by `same`, and the motor is `always=True`. An LED with its resistor is one thing, `need` and `back`.

### What is joined

- `wire()` and `plug()` go in the order the hands do them: boards first, power last. One wire is one call.
- `signal` is the word the code uses for that pin. A motor behind a `switch` goes by its `called`.
- A screen that sits on the pins takes many: `plug(..., signals={"DC": "screen_dc"})`. Also those the program never uses.
- A thing inside a smaller assembly is named through it: `wire((leg, "knee.SIG"), (driver, "S3"), "yellow")`. Placed four times, they are `leg_1_knee` to `leg_4_knee`, or "front left knee" with `leg.label = "front left"`.
- `color` is the wire the person has. When theirs differs, change that word.
- A pump: refuse a design where more water can come out than something catches, and say both: `water(pump, holds=("glass", glass_ml), catches=("saucer", saucer_ml))`.

**The case around it:** `read_guide(topic="electronics-case")`, for `front`, the room a plug needs and the look inside.

### The program on the board

- `write_code` writes it and `edit_code` changes it, in CircuitPython. Pins come from `wiring`, which nurb writes: `wiring.SOIL` for `signal="soil"`. A button on the board itself is `board.BUTTON_A`.
- **Use only what is built into CircuitPython.** There are no libraries, so no `adafruit_clue` or `neopixel`. Draw with `displayio`, `vectorio` and `terminalio`. Read I2C through `board.I2C()`, with the datasheet's registers.
- **Print one line every 10 seconds: `print("nurb soil=1.42 state=happy")`.** Lowercase names with values. It is all the person sees live.
- **A program can't write files.** What has to survive a power cut goes in `microcontroller.nvm`, only when it changes.
- A dictionary doesn't keep its order: use a tuple of pairs. Catch `OSError`: there is no `FileNotFoundError`. Text has no `zfill`, `ljust` or `title`. Write `deque((), 3)`. Under a second, use `time.monotonic_ns()`: `monotonic()` gets coarse after days.
- **No Wi-Fi yet.** nurb refuses networks and passwords. Say so before you design for one, and never ask for a password.
- **A program that switches a motor says how much is allowed:** `runs(board, "name", most={"pump": (3, 7)})`, 3 seconds at a time and 7 times in 24 hours. nurb then runs it through a pretend week: topic `live-board`.
- Switch every motor off before anything else can fail. Keep its limit while a button is held and after a power cut.
- A watchdog is `RAISE` on a CLUE, and on a Pico `RESET` with at most 8 seconds.

### What nurb found

- `fail`: take another wire or part, and build again until none is left. Never change a limit to make it pass, and never end with one: `ways_out` says how. `warn`: say what it means for them.
- **Never ask the person to measure or test something for you.** When a number isn't published, choose a part or a design where it doesn't matter.
- nurb doesn't check resistor values, which way code sets a pin, or a loose wire.

**When it doesn't work on their desk,** look before you change code: `read_guide(topic="live-board")`.
