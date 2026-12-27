functions: component, supply, need, ground, io, out, back, switch, pad, select, device, wire, plug, runs, water
covers: things with a board, a motor, a sensor or lights in them: what to buy, how it is wired, and nurb's checks on the wiring

## Electronics in a design

The wires are part of the assembly's source, beside the shapes. nurb checks them after every build and answers with `circuit`. It says nothing about the print, and a wiring fault never stops one.

**Say no, in one sentence, and name what to use instead:** mains wiring (a finished USB charger or power supply, or a smart plug), loose lithium cells and homemade battery packs (a USB power bank, or a holder for AA or AAA batteries), and anything somebody's safety hangs on. Start from USB power unless they ask for batteries.

```python
# parts_used.py, a shared file: what each bought thing is
from nurb.electronics import *

CLUE = component("Adafruit CLUE (4500)", pins={
    "USB": need(5.0, low=4.35, high=5.5), "BAT": need(low=3.0, high=6.0),
    "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7)),
    "2": io(3.3, code="board.P2", at=(25.9, 7)),
    "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7)),
    "GND": ground(at=(47.4, 7)),
}, one_of=[("USB", "BAT")], runs="clue_nrf52840_express",
   sources=[("Power from 3 to 6 V", "https://learn.adafruit.com/adafruit-clue/pinouts", "Power the CLUE from any 3V-6V power source"),
            ("Its regulator gives 3.3 V", "https://www.diodes.com/assets/Datasheets/AP2112.pdf", "fixed output voltage of 1.2V, 1.8V, 2.5V, 2.6V, or 3.3V")],
   unsure=["What the 3V pad may give. nurb plans with 250 mA", "How far USB may be from 5 V. nurb plans with 4.35 to 5.5 V"])

# in the assembly's own file, which imports nurb.electronics too
    clue = device(CLUE, at * board, called="clue")
    charger = device(CHARGER, called="charger")      # nothing to draw, still on the list to buy
    plug(charger, clue, {"USB": "USB", "GND": "GND"}, how="Plug it in last")
    wire((sensor, "AOUT"), (clue, "1"), "yellow", signal="soil", how="under the screw", through=back)
    runs(clue, "thirsty")
    return [clue, sensor, back]
```

### What a thing is

- **Look up every number and link where you read it:** the maker's page, datasheet or board file, never memory. **What you can't find, leave out** and put in `unsure`. A guessed limit makes a wrong check pass. Better: take a part whose maker says it.
- **Quote the words with the number in them, copied letter by letter,** as the third part of the source. After a build nurb opens the link and looks for them, so words from memory fail. `not_in_source`: read the page again and copy the line, or correct the number. `source_closed`: take the maker's page or datasheet instead of a shop's. `no_quote`: a number nobody quotes. Quote it, or name the pin in `unsure` and say what you plan with.
- What is printed on the thing itself has no link: `("5 V, 2.5 A", "printed on the charger")`.
- **When a source gives two numbers for one thing, write the worse one:** the higher voltage or current that comes out, the lower one that it survives.
- A pin's name is the one printed on the thing, `"3V"`, because that is what the person looks for. What code calls it is `code=`.
- `need` takes power, and every one has to get it, unless it is `optional` or `one_of` several. `supply` gives it, and `fed` says which needs it comes in by. A buck or boost is `converter=True`. For what a board's 3V pin gives, stay well under its regulator's maximum.
- `io` is a pin code sets or reads: `io(3.3, high=5.5)` gives 3.3 V and survives 5.5. `out` always drives its wire, like a sensor's signal. For I2C and serial, say `bus="i2c.sda"`, `"i2c.scl"`, `"uart.tx"` or `"uart.rx"`, and the component's `address`.
- **Say how each pin is held:** `end="pin"`, `"socket"`, `"hole"`, `"screw"`, `"clamp"` or `"bare"` for a loose wire's end, and for a plug its kind, like `"usb-c"` or `"qt"`. nurb then finds what doesn't fit and what has to be soldered, and puts the right jumper wires on the list. One pin holds one wire: `count=8` when a board has eight of it.
- Choose parts nobody has to solder: "with its pins already on", plugs, clamps and screws. A cable with different ends is a thing of its own, all `pad()`.
- **Say where a sensor's pull-up resistors go:** `pulls_up=10000, pulls_to="VIN"`. Most I2C boards pull their wires up to whatever feeds them, so one on 5 V puts 5 V on a 3.3 V board's pins. Feed it from 3.3 V.
- `pad` is bare metal that only passes a wire on, to the pins `same` names: the plus pins of a servo board, a cable's two ends, a pin that a board on top doesn't use. `select` is a pin tied to plus or ground on purpose.
- A motor, pump or lamp is `need` and `back`, with `motor=True` for a coil and `always=True` for a fan that may run whenever there is power. A driver's output is a `switch(200, by="2")` for the lead it joins to ground, where `by` is the pin that turns it on, and `diode=True` when it has one. `peak=` is what it carries for a moment, and `reads=` on the pin `by` is the lowest voltage it notices.
- Few makers publish what a motor draws as it starts. Take a driver for five times its running current, or the one its maker sells for it, and say so with `proven=[(the motor's name, link)]`.
- A button is `{"A": out(0), "B": ground()}`. An LED with its resistor is one thing, with `need` and `back`, and a pin can feed it up to 10 mA.
- A charger, a battery holder and a cable are things too. The current has to start somewhere, and go back there.

- `face` is what it looks like in Assemble's wiring picture: `read_guide(topic="part-faces")`. When the name in `pins` isn't the printed one, say what is: `pad(label="3V MOTOR")`.

### What is joined

- `wire()` and `plug()` take the pieces, and go in the order the hands do them. Boards first, power last.
- Every thing needs power and a way back, and everything that shares a signal shares a ground.
- `signal` is the word the code uses for that pin. A motor behind a `switch` needs none: it goes by its `called`. For a screen or a board that sits on the pins, `plug(..., signals={"DC": "screen_dc"})`.
- One pin of a board does one thing. A screen takes many, also ones the program never uses, like a joystick's. Write them all down, so nothing else gets them.
- For a thing inside a smaller assembly, name it through that one: `wire((leg, "knee.SIG"), (driver, "S3"), "yellow")`. Placed four times, they become `leg_1_knee` to `leg_4_knee`.
<<<<<<< HEAD
- **`color` is the color of the wire the person has.** Assemble names it and draws it. When theirs is another one, change that one word. The place stays what it was.
- `through` is the printed piece a cable runs through. Assemble has it pushed through before the first wire is fastened, because what hangs on a cable is often thicker than its hole.
- Give each leg or arm a label of its own, `leg.label = "front left"`, and its servos are "front left knee" in the steps.
- A pump: refuse a design where more water can come out than something catches, and hand both numbers over: `water(pump, holds=("glass", glass_ml), catches=("saucer", saucer_ml))`.
=======
- **`color` is the color of the wire the person has.** When theirs is another one, change that one word and nothing else.
- `through` is the printed piece a cable runs through.
- `leg.label = "front left"` makes its servo the "front left knee" in the steps.
>>>>>>> melbourne-v1/wiring-picture-assemble-steps
- One wire is one call. In a long loop of the same plugs, use a `for`.

### The program on the board

- Write it with `write_code` and change it with `edit_code`, in CircuitPython, under the name `runs(board, "name")` says. nurb checks its text against the wires at once and never runs it. Read one with `get_project` and `part_name`.
- **Take every wired pin from `wiring`:** `import wiring`, then `wiring.SOIL` for the wire with `signal="soil"`. nurb writes that file from the wires, so never write a pin's number. A button or screen on the board itself is still `board.BUTTON_A`.
- **Use only what is built into CircuitPython.** nurb puts no libraries on a board, so `adafruit_clue`, `neopixel` and most others from a tutorial aren't there. Draw with `displayio`, `vectorio` and `terminalio`. Read a sensor on I2C through `board.I2C()`, with the registers from its datasheet.
- **Print one line every 10 seconds: `print("nurb soil=1.42 state=happy")`.** It starts with `nurb`, then lowercase names with their values, and is all the person sees live in nurb.
- **A program can't write files,** because the drive belongs to the computer. What it has to remember after a power cut, like a limit on water, goes in `microcontroller.nvm`, and only when it changes.
- **A board's Python is a smaller one.** nurb finds what it can't read. It doesn't find these: a dictionary doesn't keep its order, and gives no error, so use a tuple of pairs. There is no `FileNotFoundError` or `PermissionError`, so catch `OSError`. Text has no `zfill`, `ljust`, `rjust`, `title` or `capitalize`, so use an f-string. A tuple takes no slice with a step. Write `deque((), 3)`, not `deque(maxlen=3)`. `collections` has no `Counter` or `defaultdict`.
- For minutes and hours use `time.monotonic()`. It gets coarse after days, so anything shorter than a second needs `time.monotonic_ns()`.
- Switch every motor off before anything else in the program can fail. Limit how long and how often it runs, also while a button is held and after a power cut.
- A watchdog restarts a program that hangs. On a CLUE use the mode `RAISE`, and on a Pico `RESET` with at most 8 seconds: neither board can use the other one safely.
- Put what can be tested without a board, like when to water, in a second program that the first one imports.

### What nurb found

`circuit.findings` in the answer to a build and in `get_project`. Fix what it names in the source and build again.

- `fail`: it won't work, or something breaks. Never explain one away, and never change a limit to make it pass. Change the wire or take another part.
- `warn`: say what it means for them. `peak` is fine when not everything starts at once.
- **Never ask the person to measure or test something for you.** When a number isn't published, choose a part or a design where it doesn't matter.
- nurb doesn't check: resistor values, signals too weak to be read when nobody says `reads`, too many things on one bus, which way code sets a pin, or a wire that is loose. Say so when it matters.

### When it doesn't work

"No water comes" is about the real thing, so look before you change code. `look_at_board` says what the board is doing, the last error with its lines, and the number of every wire. Then test the wire that fits with `try_on_board`. Most faults are a loose wire: name the one it found, and the person sees its picture. Change the program only when the wires passed. `load_board` puts it on, once a person has pressed the button for this board, and `look_at_board` says whether it runs. "starting" isn't running yet: the program hasn't said anything.

Tell the person what to buy, what goes where, and what is still unsure. Don't list pins in the chat.
