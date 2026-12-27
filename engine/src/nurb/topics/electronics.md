functions: component, supply, need, ground, io, out, back, switch, pad, select, device, wire, plug, runs, room
covers: things with a board, a motor, a sensor or lights in them: what to buy, how it is wired, and nurb's checks on the wiring

## Electronics in a design

The wires are part of the assembly's source, beside the shapes. nurb checks them after every build and answers with `circuit`. It says nothing about the print, and a wiring fault never stops one.

A new wish starts with `read_guide(topic="electronics-start")`: what to say first, and which parts to choose.

**Say no, in one sentence, and name what to use instead:** mains wiring (a finished USB charger or power supply, or a smart plug), loose lithium cells and homemade battery packs (a USB power bank, or a holder for AA or AAA batteries), and anything somebody's safety hangs on. Start from USB power unless they ask for batteries.

```python
# parts_used.py, a shared file: what each bought thing is
from nurb.electronics import *

CLUE = component("Adafruit CLUE (4500)", pins={
    "USB": need(5.0, low=4.35, high=5.5), "BAT": need(4.5, low=3.0, high=6.0),
    "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7)),
    "2": io(3.3, code="board.P2", at=(25.9, 7)),
    "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7)),
    "GND": ground(at=(47.4, 7)),
}, one_of=[("USB", "BAT")], runs="clue_nrf52840_express",
   sources=[("Pins and their names in code", "https://learn.adafruit.com/adafruit-clue/pinouts")],
   unsure=["What the 3V pad may give: the regulator does 600 mA for the board and the wires together"])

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

- **Look up every number and link where you read it:** the maker's page, datasheet or board file, never memory. **What you can't find, leave out** and put in `unsure`. A guessed limit makes a wrong check pass. Better: take a part whose maker says it.
- **When a source gives two numbers for one thing, write the worse one:** the higher voltage or current that comes out, the lower one that it survives.
- A pin's name is the one printed on the thing, `"3V"`, because that is what the person looks for. What code calls it is `code=`.
- `need` takes power, and every one has to get it, unless it is `optional` or `one_of` several. `supply` gives it, and `fed` says which needs it comes in by. A buck or boost is `converter=True`. For what a board's 3V pin gives, stay well under its regulator's maximum.
- `io` is a pin code sets or reads: `io(3.3, high=5.5)` gives 3.3 V and survives 5.5. `out` always drives its wire, like a sensor's signal. For I2C and serial, say `bus="i2c.sda"`, `"i2c.scl"`, `"uart.tx"` or `"uart.rx"`, and the component's `address`.
- `pad` is bare metal joined to another pin by `same`, like the plus pins of a servo board. `select` is a pin tied to plus or ground on purpose.
- A motor, pump or lamp is `need` and `back`, with `motor=True` for a coil and `always=True` for a fan that may run whenever there is power. A driver's output is a `switch(200, by="2")` for the lead it joins to ground, where `by` is the pin that turns it on, and `diode=True` when it has one.
- Few makers publish what a motor draws as it starts. Take a driver for five times its running current, or the one its maker sells for it, and say so with `proven=[(the motor's name, link)]`.
- A button is `{"A": out(0), "B": ground()}`. An LED with its resistor is one thing, with `need` and `back`, and a pin can feed it up to 10 mA.
- A charger, a battery holder and a cable are things too. The current has to start somewhere, and go back there.

- `face` is what it looks like in the wiring picture, which leads the person through every wire in Assemble: `read_guide(topic="part-faces")`. When the name in `pins` isn't the printed one, say what is: `pad(label="3V MOTOR")`.

### What is joined

- `wire()` and `plug()` take the pieces, and go in the order the hands do them. Boards first, power last.
- Every thing needs power and a way back, and everything that shares a signal shares a ground.
- `signal` is the word the code uses for that pin. A motor behind a `switch` needs none: it goes by its `called`.
- For a thing inside a smaller assembly, name it through that one: `wire((leg, "knee.SIG"), (driver, "S3"), "yellow")`. Placed four times, they become `leg_1_knee` to `leg_4_knee`.
- **`color` is the color of the wire the person has.** Assemble names it and draws it. When theirs is another one, change that one word. The place stays what it was.
- `through` is the printed piece a cable runs through. Assemble has it pushed through before the first wire is fastened, because what hangs on a cable is often thicker than its hole.
- **Leave room for what sticks out, and say so:** a plug and its bend, a stack of wires behind a board, a finger at a button. `room(board, side, mm, why)` has nurb measure what there really is after every build, and warn with `no_room` when it is less. A straight USB plug with its bend takes about 30 mm, an angled one 15. One or two are enough: the ones that decide the size of the case.
- Give each leg or arm a label of its own, `leg.label = "front left"`, and its servos are "front left knee" in the steps.
- One wire is one call. In a long loop of the same plugs, use a `for`.

### The look inside

`show_inside` makes the case see-through on their screen, with the faces, the cables and the measured distances in it. Call it when they ask whether it all fits, and once when the case is done. It needs `front` on each device in the case, and the shape as big as the `size` of its face: a plain box that size will do. Something drawn on the screen of a board, eyes or a word in another color, shows there too. What the case is wired to is only seen when it is drawn, so draw the USB plug with its bend, `obstacle(add_color(plug, "#15181c"), "The USB cable")`, or leave it out.

Answer from what it measured, in a sentence or two: "Yes. The boards, the plug and all five wires have room." Never say that something fits which nobody measured.

### The program on the board

- Write it with `write_code` and change it with `edit_code`, in CircuitPython, under the name `runs(board, "name")` says. nurb checks its text against the wires at once and never runs it. Read one with `get_project` and `part_name`.
- **Take every wired pin from `wiring`:** `import wiring`, then `wiring.SOIL` for the wire with `signal="soil"`. nurb writes that file from the wires, so never write a pin's number. A button or screen on the board itself is still `board.BUTTON_A`.
- **A board's Python is a smaller one.** nurb finds what it can't read. It doesn't find these: a dictionary doesn't keep its order, and gives no error, so use a tuple of pairs. There is no `FileNotFoundError` or `PermissionError`, so catch `OSError`. Text has no `zfill`, `ljust`, `rjust`, `title` or `capitalize`, so use an f-string. A tuple takes no slice with a step. Write `deque((), 3)`, not `deque(maxlen=3)`. Leave out `dataclasses`, `enum`, `typing`, `functools`, `itertools`, `datetime`, `logging` and `threading`. For time, use `time.monotonic()`.
- Switch every motor off before anything else in the program can fail. Limit how long and how often it runs, also while a button is held and after a power cut.
- Put what can be tested without a board, like when to water, in a second program that the first one imports.

### What nurb found

`circuit.findings` in the answer to a build and in `get_project`. Fix what it names in the source and build again.

- `fail`: it won't work, or something breaks. Never explain one away, and never change a limit to make it pass. Change the wire or take another part.
- `warn`: say what it means for them. `peak` is fine when not everything starts at once.
- **Never ask the person to measure or test something for you.** When a number isn't published, choose a part or a design where it doesn't matter.
- nurb doesn't check: resistor values, pull-ups, signal levels too low to be read, which way code sets a pin, or how hot a regulator gets. Say so when it matters.

Tell the person what to buy, what goes where, and what is still unsure. Don't list pins in the chat.
