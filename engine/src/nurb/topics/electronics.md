functions: component, supply, need, ground, io, out, back, switch, pad, select, device, wire, plug, runs, water
covers: things with a board, a motor, a sensor or lights in them: what to buy, how it is wired, and nurb's checks on the wiring

## Electronics in a design

The wires are part of the assembly's source, and nurb checks them after every build, in `circuit`.

A new wish starts with `read_guide(topic="electronics-start")`: what to say first, and which parts to choose.

**Parts nurb knows come first,** by name, with cables and tried programs: `known("motion")`, `chain(pico, motion, lights)`. `read_guide(topic="electronics-parts")` lists them. For the rest: `electronics-new`.

**Say no, and name what to use instead:** mains wiring (a finished USB charger, a smart plug), loose lithium cells and homemade packs (a power bank, a holder for AA or AAA), and anything somebody's safety hangs on. Start from USB power.

```python
# only for a part nurb doesn't know, in parts_used.py, a shared file
from nurb.electronics import *

BOARD = component("Some board (1234)", pins={
    "USB": need(5.0, low=4.35, high=5.5),
    "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7)),
    "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7)),
    "GND": ground(at=(47.4, 7)),
}, runs="clue_nrf52840_express",
   sources=[("Its regulator gives 3.3 V", "https://www.diodes.com/assets/Datasheets/AP2112.pdf", "fixed output voltage of 1.2V, 1.8V, 2.5V, 2.6V, or 3.3V")],
   unsure=["What the 3V pad may give. nurb plans with 250 mA", "How far USB may be from 5 V. nurb plans with 4.35 to 5.5 V"])

# in the assembly's own file, with the same import
CLUE = known("clue")
    clue = device(CLUE, at * true_shape(CLUE), called="clue", front="-Y")      # which way its printed side looks
    charger = device(CHARGER, called="charger")      # not drawn, still bought
    plug(charger, clue, {"USB": "USB", "GND": "GND"}, how="Plug it in last")
    wire((sensor, "AOUT"), (clue, "1"), "yellow", signal="soil", how="under the screw", through=back)
    runs(clue, "thirsty")
    return [clue, sensor, back, power_cable(charger, clue, via=[(0, 24, 40)])]
```

### What a thing is

- **Look up every number and link where you read it:** the maker's page or datasheet, never memory. What you can't find goes into `unsure`. Of two, write the worse.
- **Quote the words with the number in them, copied letter by letter,** as the third part of the source. nurb opens the link and looks for them. `source_closed`: take the maker's datasheet instead. What stands only in a drawing gets its page after the words, `("Pin 12 is VCC", "https://...", "12 VCC, 13 GND", 6)`, once you looked at it twice with `read_page`: topic `electronics-new`. What is printed on it has no link: `("5 V, 2.5 A", "printed on the charger")`.
- A pin's name is the one printed on the thing, `"3V"`. `code=` is what code calls it, and `label=` what is printed when the name differs. `face` is its picture: `read_guide(topic="part-faces")`.
- A buck or boost is `converter=True`. A board's 3V pin gives well under its regulator's maximum. `io(3.3, high=5.5)` gives 3.3 V and survives 5.5. For I2C and serial add `bus="i2c.sda"`, `"i2c.scl"`, `"uart.tx"` or `"uart.rx"`, and the component's `address`.
- **5 V on a pin of a 3.3 V board breaks it.** A sensor fed with 5 V often gives 5 V on its signal, and I2C boards pull up to what feeds them. Write what comes out at that voltage, say where its pull-ups go, `pulls_up=10000, pulls_to="VIN"`, and feed it from 3.3 V when it can live on that.
- **Say how each pin is held:** `end="pin"`, `"socket"`, `"block"` (sockets in one housing, each takes a jumper wire), `"hole"` (soldered), `"screw"`, `"clamp"`, `"bare"`, or a plug's kind like `"usb-c"`. Soldered as a rule: topic `soldering`. A cable with two different ends is a thing of `pad()`s. `count=8` when a board has eight of a pin.
- A motor, pump or lamp is `need` and `back`, with `motor=True` for a coil and `always=True` for a fan that may just run. A driver's output is `switch(200, by="2")`, `by` the pin that turns it on, and `diode=True` when it has one. `rests_off=True` when a resistor holds it off: most boards need it. `reads=` on that pin is the lowest voltage it notices. `proven=[(the motor's name, link)]` is a driver its maker sells for that motor.
- A button a board reads is `{"A": out(0), "B": ground()}`. One that switches a motor itself is two `pad()`, joined by `same`, and the motor `always=True`. An LED with its resistor is one `need` and `back`.

### What is joined

- `wire()` and `plug()` go in the order the hands do them: boards first, power last. One wire is one call.
- `signal` is the word the code uses for that pin. A motor behind a `switch` goes by its `called`.
- A screen that sits on the pins takes many: `plug(..., signals={"DC": "screen_dc"})`. Also those the program never uses.
- A thing inside a smaller assembly is named through it: `wire((leg, "knee.SIG"), (driver, "S3"), "yellow")`. Placed four times, they are `leg_1_knee` to `leg_4_knee`.
- A pump: refuse a design where more water can come out than something catches, and say both: `water(pump, holds=("glass", glass_ml), catches=("saucer", saucer_ml))`.

**The case around it:** `read_guide(topic="electronics-case")`, for `front`, the room a plug needs and the look inside.

### The program on the board

- **Boards that talk to each other:** topic `electronics-radio`. One design runs one board.
- CircuitPython, with `save_code`. One that waters is ready: topic `electronics-plant`. Pins come from `wiring`, which nurb writes: `wiring.SOIL` for `signal="soil"`. Its own button is `board.BUTTON_A`.
- **For a sensor, screen or light, take CircuitPython's driver:** `read_guide(topic="electronics-drivers/bme280")`, by its chip. nurb puts it on. Draw with `displayio`, `vectorio` and `terminalio`.
- **Print one line every 10 seconds: `print("nurb soil=1.42 state=happy")`.** Names in lowercase.
- **Give every state a sentence for people:** `runs(board, "mail", says={"open_or_wire_loose": "The mailbox is open. If it's closed, a wire came loose."})`. And how somebody tries it, `tries=`. Topic `live-board`.
- **A program can't write files.** What has to survive a power cut goes in `microcontroller.nvm`, only when it changes.
- A dictionary keeps no order: use a tuple of pairs. Catch `OSError`: there is no `FileNotFoundError`. Text has no `zfill`, `ljust` or `title`. Write `deque((), 3)`. Under a second, use `time.monotonic_ns()`.
[closed]- **No Wi-Fi yet:** nurb refuses it. Say so before you design, and never ask for a password.
[open]- **Wi-Fi, a message on their phone, the weather:** topic `electronics-online`, before you design. It takes a board with Wi-Fi. Never ask for a password in the chat.
- **A program that switches a motor says how much is allowed:** `most={"pump": (3, 7)}` in `runs()`, 3 seconds, 7 times a day.
- Switch every motor off before anything else can fail. Keep its limit while a button is held and after a power cut.
- A watchdog is `RAISE` on a CLUE, and on a Pico `RESET` with at most 8 seconds.

### What nurb found

- `not_ready` is what is still open, after every build. **It isn't designed while a line is in it:** fix it and build again, the pretend week too. A plant that dries out there is a program to fix, never a warning to pass on.
- `fail`: take another wire or part. Never change a limit to make it pass: `ways_out` says how. A `warn` that stays gets one sentence.
- **Never ask the person to measure or test something for you.** When a number isn't published, choose a part or a design where it doesn't matter.

**When it doesn't work on their desk,** look before you change code: `read_guide(topic="live-board")`.
