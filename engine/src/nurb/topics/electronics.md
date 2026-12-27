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
    "USB": need(5.0, low=4.35, high=5.5), "BAT": need(4.5, low=3.0, high=6.0),
    "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7)),
    "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7)),
    "GND": ground(at=(47.4, 7)),
}, one_of=[("USB", "BAT")], runs="clue_nrf52840_express",
   sources=[("Pins and their names in code", "https://learn.adafruit.com/adafruit-clue/pinouts")],
   unsure=["What the 3V pad may give. nurb plans with 250 mA"])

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
- A pin's name is the one printed on the thing, `"3V"`. `code=` is what code calls it, and `label=` what is printed when the name differs. `face` is its picture: `read_guide(topic="part-faces")`.
- `need` takes power, `supply` gives it, and `fed` says which needs it comes in by. A buck or boost is `converter=True`. A board's 3V pin gives well under its regulator's maximum.
- `io` is a pin code sets or reads: `io(3.3, high=5.5)` gives 3.3 V and survives 5.5. `out` always drives its wire. For I2C and serial add `bus="i2c.sda"`, `"i2c.scl"`, `"uart.tx"` or `"uart.rx"`, and the component's `address`.
- **5 V on a pin of a 3.3 V board breaks it.** A sensor fed with 5 V often gives 5 V on its signal, and most I2C boards pull their wires up to whatever feeds them. Write what comes out at the voltage you feed it, and feed it from 3.3 V when it can live on that.
- `pad` is bare metal joined to another pin by `same`. `select` is a pin tied to plus or ground on purpose.
- A motor, pump or lamp is `need` and `back`, with `motor=True` for a coil and `always=True` for a fan that may just run. A driver's output is `switch(200, by="2")`, where `by` is the pin that turns it on, and `diode=True` when it has one. Few makers say what a motor draws as it starts: take the driver its maker sells for it, `proven=[(the motor's name, link)]`.
- A button is `{"A": out(0), "B": ground()}`. An LED with its resistor is one thing, `need` and `back`. A charger and a cable are things too.

### What is joined

- `wire()` and `plug()` go in the order the hands do them: boards first, power last. One wire is one call.
- `signal` is the word the code uses for that pin. A motor behind a `switch` goes by its `called`.
- A thing inside a smaller assembly is named through it: `wire((leg, "knee.SIG"), (driver, "S3"), "yellow")`. Placed four times, they are `leg_1_knee` to `leg_4_knee`, or "front left knee" with `leg.label = "front left"`.
- `color` is the color of the wire the person has. Change that word when theirs is another one.
- `through` is the printed piece a cable runs through.
- A pump: refuse a design where more water can come out than something catches, and hand both numbers over with `water(pump, holds=("glass", glass_ml), catches=("saucer", saucer_ml))`.

**The case around it:** `read_guide(topic="electronics-case")`, for `front`, the room a plug needs and the look inside.

### The program on the board

- `write_code` writes it and `edit_code` changes it, in CircuitPython. Its pins come from `wiring`, a file nurb writes: `wiring.SOIL` for `signal="soil"`. A button on the board itself is `board.BUTTON_A`.
- **Use only what is built into CircuitPython.** nurb puts no libraries on a board, so `adafruit_clue`, `neopixel` and most others from a tutorial aren't there. Draw with `displayio`, `vectorio` and `terminalio`. Read a sensor on I2C through `board.I2C()`, with the registers from its datasheet.
- **Print one line every 10 seconds: `print("nurb soil=1.42 state=happy")`.** It starts with `nurb`, then lowercase names with their values. It is what the person sees live, and without it they see nothing. `read_guide(topic="live-board")` has more.
- **A program can't write files.** What it has to remember after a power cut goes in `microcontroller.nvm`, and only when it changes.
- What gives no error and still goes wrong: a dictionary doesn't keep its order, so use a tuple of pairs. Catch `OSError`, because there is no `FileNotFoundError`. Text has no `zfill`, `ljust` or `title`. Write `deque((), 3)`. `time.monotonic()` gets coarse after days, so under a second use `time.monotonic_ns()`.
- Switch every motor off before anything else can fail. Limit how long and how often it runs, also while a button is held and after a power cut.
- A watchdog is `RAISE` on a CLUE, and on a Pico `RESET` with at most 8 seconds.

### What nurb found

- `fail`: take another wire or part, and build again until none is left. Never change a limit to make it pass, and never end with one: `ways_out` says how. `warn`: say what it means for them.
- **Never ask the person to measure or test something for you.** When a number isn't published, choose a part or a design where it doesn't matter.
- nurb doesn't check resistor values, signals too weak to be read, which way code sets a pin, or a wire that is loose.

### When it doesn't work

"No water comes" is about the real thing on their desk, so look before you change code. `look_at_board` says what the board is doing, its last error and the number of every wire. Test the wire that fits with `try_on_board`, since most faults are a loose one. Change the program only when the wires passed. `load_board` puts it on, once a person has pressed the button for this board. "starting" isn't running yet.

Don't list pins in the chat.
