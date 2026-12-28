functions:
covers: boards, a pump, a small motor, a motor driver and a soil sensor whose numbers were read at their makers and whose faces are drawn, to copy when you can't look a part up

## Parts with their numbers

Every number here was read where its source says, so a design with these passes the checks. Copy what the project uses into its shared file and leave the rest out.

- **The board:** nurb puts a program on a Pico, a Pico W and a CLUE, and on no other board yet. A Pico is the one to buy. Take it with its pins on, a "Pico H". The CLUE has a screen, buttons and sensors, and is often sold out: take it when they have one.
- **A Pico lies on its back:** its pins and their names are on its lower side, so in the case the pins point up, `front="+Z"`, and the sockets go on from above. Leave 25 mm over them with `room`. Its USB port still looks out at the end.
- **The pump:** `PUMP` goes with a Pico, on `VSYS`, and comes with its tube. That it "may ask for more for a moment" is true and no reason for a second power supply: take a charger of 2.4 A or more, and let the code bring it up to speed over half a second, `pwmio.PWMOut(wiring.PUMP, frequency=20000)` in 25 steps. `PUMP_3V` goes with a CLUE and the Buckaroo, and takes a tube of 6 mm inside. A pump always lies under water.
- **A small motor for a fan or a wheel** is made for 4.5 to 9 V, so its power comes from `VSYS` on a Pico or straight from the charger. Its maker says what it draws even when it's blocked, 500 mA. It has the size most toys use: 27.5 x 20 x 15 mm, with a 2 mm shaft.
- **What switches it:** the driver goes with any board, and with any motor that has a number of up to 300 mA, and with the small motor. A motor without a board hangs on a button that carries its current. The Buckaroo is screwed onto a CLUE and switches a pump from pin 2.
- **The soil sensor's cable** is black, red and blue, and blue is the signal. It ends in one block of three sockets, which never fits onto a Pico, because its pins aren't next to each other. On a Pico it takes three jumper wires with a pin at one end and a socket at the other, and on a CLUE three clip leads with a pin at one end. They belong on the first list too.
- **One pin holds one wire.** A Pico has a single `3V3`, so the sensor takes that and the driver takes `VSYS`. Its `GND` is there eight times.
- **How they go together:** `plug(cable, driver, {"red plug": "VIN", "black plug": "GND", "white plug": "SIG"})`, then `wire((cable, "red"), (pico, "VSYS"), "red")` and so on, and last `plug(charger, pico, {"USB": "USB", "GND": "USB GND"})`.

**When the person has another motor or pump, and nobody says what it draws:** ask what is printed on it, once. Don't wait for the answer: design with the pump or the motor from here, put it on the list, and say that theirs may do as soon as its number is known. A motor from a toy often has the size of the one here, so it fits the same place. The same goes for any part without a number. Never end with a design that fails a check because of one.

```python
from nurb.electronics import *

SHEET = "https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf"
LEFT = ("GP0", "GP1", "GND", "GP2", "GP3", "GP4", "GP5", "GND", "GP6", "GP7", "GP8", "GP9", "GND", "GP10", "GP11", "GP12", "GP13", "GND", "GP14", "GP15")
RIGHT = ("VBUS", "VSYS", "GND", "EN", "3V3", "VREF", "GP28", "GND", "GP27", "GP26", "RUN", "GP22", "GND", "GP21", "GP20", "GP19", "GP18", "GND", "GP17", "GP16")
GP = tuple(p for p in (*LEFT, *RIGHT) if p.startswith("GP"))
USED = (*GP, "VSYS", "3V3", "GND")
# "Pico WH" is the same with a radio, runs="raspberry_pi_pico_w"
PICO = component(
    "Raspberry Pi Pico H, with its pins already on",
    pins={
        "USB": need(5.0, low=1.8, high=5.5, end="usb-micro"), "USB GND": ground(end="usb-micro"), "VSYS": supply(5.0, gives=500, fed=["USB"], end="pin"),
        "3V3": supply(3.3, gives=300, fed=["USB"], converter=True, end="pin"), "GND": ground(end="pin", count=8),
        **{p: io(3.3, code=f"board.{p}", analog=p in ("GP26", "GP27", "GP28"), end="pin") for p in GP},
        "GP4": io(3.3, code="board.GP4", bus="i2c.sda", end="pin"), "GP5": io(3.3, code="board.GP5", bus="i2c.scl", end="pin"),
    },
    runs="raspberry_pi_pico",
    sources=[
        ("What 3V3 gives", SHEET, "3V3 is the main 3.3 V supply to RP2040 and its I/O"),
        ("How much of it", SHEET, "it is recommended to keep the load on this pin less than 300 mA"),
        ("What it runs from", SHEET, "VSYS is the main system input voltage, which can vary in the allowed range 1.8 V to 5.5 V"),
        ("The plug's 5 V", SHEET, "VBUS is the micro-USB input voltage, connected to micro-USB port pin 1. This is nominally 5 V"),
    ],
    unsure=["How much VSYS may give. nurb plans with 500 mA"],
    face={"name": "Pico", "size": [21, 51], "color": "green", "corner": 1, "pieces": [
        # Seen from below: there its pins stick out, and there their names are printed. So left and right are the other way round.
        {"piece": "pins", "names": list(RIGHT), "pins": [p if p in USED else "" for p in RIGHT], "from": [1.61, 1.37], "to": [1.61, 49.63], "header": True},
        {"piece": "pins", "names": list(LEFT), "pins": [p if p in USED else "" for p in LEFT], "from": [19.39, 1.37], "to": [19.39, 49.63], "header": True},
        {"piece": "usb", "at": [6.5, -1.3], "size": [8, 1.6], "side": "top"},
    ]},
)
MOTOR = component(
    "Small DC motor, 130 size (711)",
    pins={"red": need(low=4.5, high=9.0, takes=250, peak=500, end="bare"), "black": back(end="bare")},
    motor=True, either=[("red", "black")],
    sources=[("What it runs on", "https://www.adafruit.com/product/711", "from 4.5 to 9VDC instead of 1.5-4.5V"), ("What it draws, turning and blocked", "https://www.adafruit.com/product/711", "Loaded Current: 250 mA max"), ("Blocked", "https://www.adafruit.com/product/711", "Stall Current: 500mA max")],
    face={"name": "Motor", "size": [27.5, 20], "color": "silver", "corner": 2, "thick": 15, "pieces": [
        {"piece": "lead", "names": ["red", "black"], "at": [0, 10], "side": "left"}, {"piece": "word", "at": [15, 11.2], "says": "Motor", "high": 3.2}]},
)
DRIVER_PINS = "https://learn.adafruit.com/adafruit-mosfet-driver/pinouts"
DRIVER = component(
    "Motor driver, Adafruit MOSFET Driver (5648)",
    pins={"VIN": need(low=3.0, high=30, end="ph3"), "GND": ground(end="ph3"), "SIG": io(3.3, high=20, reads=2.5, end="ph3"), "OUT+": pad(end="clamp"), "OUT-": switch(1500, by="SIG", peak=3000, end="clamp")},
    same=[("VIN", "OUT+")], diode=True,
    sources=[("What it carries", "https://www.adafruit.com/product/5648", "1.5 Amps continuous draw, 3 Amp peak"), ("What it runs on", DRIVER_PINS, "It is rated for 3V to 30V"), ("What it takes as on", DRIVER_PINS, "The signal can be between 2.5V and 20V")],
    unsure=["SIG takes what the board gives, here 3.3 V"],
    face={"name": "Motor driver", "size": [25.4, 17.7], "color": "black", "corner": 2.5, "pieces": [
        {"piece": "plug", "at": [-1.2, 4.6], "size": [7, 8.5], "names": ["GND", "V+", "In"], "pins": ["GND", "VIN", "SIG"]},
        {"piece": "terminal", "at": [16.5, 3.6], "size": [8, 10.5], "wires_from": "right", "names": ["+", "-"], "pins": ["OUT+", "OUT-"], "kind": "screw", "color": "black"},
        {"piece": "chip", "at": [10, 7], "size": [3, 3]},
    ], "guessed": ["which clamp is + and where the plug sits"]},
)
DRIVER_CABLE = component(
    "Cable for the motor driver, JST PH 3-pin to female sockets (3894)",
    pins={**{f"{c} plug": pad(end="ph3") for c in ("red", "black", "white")}, **{c: pad(end="socket") for c in ("red", "black", "white")}},
    same=[(f"{c} plug", c) for c in ("red", "black", "white")],
    sources=[("A plug on one end, three sockets on the other, 200 mm", "https://www.adafruit.com/product/3894", "This cable will let you turn a JST PH 3-pin cable port into 3 individual wires")],
)
PUMP_PAGE = "https://www.dfrobot.com/product-2321.html"
PUMP = component(
    "Submersible pump with a meter of tube, DFRobot FIT0800",
    pins={"red": need(low=3.0, high=6.0, takes=370, end="bare"), "black": back(end="bare")},
    motor=True, pumps=25, either=[("red", "black")],
    sources=[("What it runs on", PUMP_PAGE, "Power Supply Voltage: DC 3-6V"), ("How much water it gives", PUMP_PAGE, "Flow: 80-100L/H"), ("What it draws", PUMP_PAGE, "Current: 150~370mA")],
    unsure=["How much it draws as it starts. The driver carries eight times what it draws while it runs, for a moment"],
    face={"name": "Pump", "size": [44, 23.5], "color": "cream", "corner": 2.4, "thick": 23.5, "pieces": [
        {"piece": "lead", "names": ["red", "black"], "at": [0, 11.8], "side": "left"}, {"piece": "word", "at": [20, 13], "says": "Pump", "high": 3.6}], "guessed": ["its size"]},
)
GUIDE = "https://learn.adafruit.com/adafruit-clue/pinouts"
CLUE_BOARD = "https://github.com/adafruit/Adafruit-CLUE-PCB"
BUCK_BOARD = "https://github.com/adafruit/Adafruit-Bonsai-Buckaroo-PCB"
PUMP_3V = component(
    "Submersible pump, 3 V (4546)",
    pins={"red": need(3.0, takes=100, end="bare"), "black": back(end="bare")},
    motor=True, pumps=20, either=[("red", "black")],
    sources=[("3 V and 100 mA", "https://www.adafruit.com/product/4546", "powered with 3V and draws 100mA")],
    unsure=["How much it draws as it starts. The code starts it softly", "How much water it gives. The pretend week takes 20 ml a second"],
    face={
        "name": "Pump",
        "size": [46, 23.5], "color": "cream", "corner": 2.4, "thick": 23.5,
        "pieces": [
            {"piece": "box", "at": [35, -9], "size": [8, 13], "color": "cream", "corner": 1.2, "high": 0.1},
            {"piece": "lead", "names": ["red", "black"], "at": [0, 11.8], "side": "left"},
            {"piece": "line", "from": [3.2, 0.3], "to": [3.2, 23.2], "thick": 0.2},
            {"piece": "line", "from": [32.2, 0.3], "to": [32.2, 23.2], "thick": 0.2},
            {"piece": "line", "from": [41.7, 0.3], "to": [41.7, 23.2], "thick": 0.2},
            {"piece": "word", "at": [17.5, 13], "says": "3 V pump", "high": 3.4},
        ],
    },
)
# Its cable comes with it and ends in one block of three sockets: each takes a jumper wire, and nurb puts those on the list
SOIL = component(
    "Capacitive soil sensor with its cable, DFRobot SEN0193",
    pins={"VCC": need(3.3, low=3.3, high=5.5, takes=5, end="block"), "GND": ground(end="block"), "AOUT": out(3.0, analog=True, end="block")},
    feels=("water", 2.6, 1.2),
    sources=[("3.3 to 5.5 V, 5 mA, gives 0 to 3.0 V. Said of DFRobot's version", "https://wiki.dfrobot.com/sen0193/", "Operating Voltage 3.3 ~ 5.5 VDC Output Voltage 0 ~ 3.0VDC Operating Current 5mA")],
    unsure=["Whether this copy works at 3.3 V", "What it gives in air and in water. The code learns it, and the pretend week takes 2.6 and 1.2 V"],
    face={
        "name": "Soil sensor",
        "size": [23, 98], "color": "black", "outline": [[0, 0], [23, 0], [23, 90], [11.5, 98], [0, 90]],
        "pieces": [
            {"piece": "box", "at": [2.6, 33], "size": [17.8, 55], "color": "black", "corner": 1, "high": 0.1},
            {"piece": "plug", "at": [5.2, -1.2], "size": [12.6, 7.4], "wires": 3, "names": ["GND", "VCC", "AOUT"]},
            {"piece": "chip", "at": [8, 13], "size": [4.4, 3.6]},
            {"piece": "small", "at": [[15.6, 13.7], [15.6, 16.5], [9.2, 21]]},
            {"piece": "line", "from": [0, 30.5], "to": [23, 30.5]},
            {"piece": "word", "at": [12.4, 60], "says": "Capacitive Soil Moisture Sensor", "high": 2.6, "turned": True},
        ],
    },
)
CLUE = component(
    "Adafruit CLUE (4500)",
    pins={
        "USB": need(5.0, low=4.35, high=5.5, end="usb-micro"), "USB GND": ground(end="usb-micro"), "BAT": need(low=3.0, high=6.0),
        "0": io(3.3, code="board.P0", analog=True, at=(4.4, 7), end="screw"),
        "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7), end="screw"),
        "2": io(3.3, code="board.P2", analog=True, at=(25.9, 7), end="screw"),
        "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7), end="screw"),
        "GND": ground(at=(47.4, 7), end="screw"),
    },
    one_of=[("USB", "BAT")],
    runs="clue_nrf52840_express",
    sources=[("Pins and what they are called in code. Power from 3 to 6 V", GUIDE, "Power the CLUE from any 3V-6V power source"), ("Its regulator gives 3.3 V", "https://www.diodes.com/assets/Datasheets/AP2112.pdf", "fixed output voltage of 1.2V, 1.8V, 2.5V, 2.6V, or 3.3V"), ("Where the pins sit, the regulator, the resistors that hold pins 0 to 2 at 0 V", CLUE_BOARD)],
    unsure=["What the 3V pad may give. The regulator does 600 mA for the board and the wires together, and gets hot before that, so nurb plans with 250 mA", "How much the board itself draws. nurb keeps 250 mA free for it", "How far USB may be from 5 V. nurb plans with 4.35 to 5.5 V"],
    face={
        "name": "CLUE",
        "size": [51.4, 42], "color": "black", "corner": 2.6,
        "pieces": [
            {"piece": "edge", "names": ["0", "1", "2", "3V", "GND"], "x": [4.1, 14.1, 25.6, 37.2, 47.3], "y": 35, "across": 4, "deep": 5},
            {"piece": "screen", "at": [9.4, 4.2], "size": [29.4, 26.6], "ribbon": "left"},
            {"piece": "button", "at": [5.6, 21], "name": "A"},
            {"piece": "button", "at": [45.6, 21], "name": "B"},
            {"piece": "light", "at": [[18.9, 1.9], [32.3, 1.9]]},
            {"piece": "chip", "at": [23.6, 0.8], "size": [4, 2.4]},
            {"piece": "word", "says": "CLUE", "at": [45.3, 6.6], "high": 3},
        ],
    },
)
BUCKAROO = component(
    "Adafruit Bonsai Buckaroo (4534)",
    pins={
        "0": pad(at=(4.4, 20.2), end="pin"), "1": pad(at=(14.4, 20.2), end="pin"), "2": io(3.3, at=(25.9, 20.2), end="pin"),
        "3V": need(3.3, low=3.0, high=3.6, at=(37.4, 20.2), end="pin"), "GND": ground(at=(47.4, 20.2), end="pin"),
        "MOTOR+": pad(at=(43.4, 10), end="clamp", label="3V MOTOR"), "MOTOR-": switch(200, by="2", at=(43.4, 6), end="clamp", label="3V MOTOR"),
    },
    diode=True,
    same=[("3V", "MOTOR+")],
    proven=[("Submersible pump, 3 V (4546)", "https://www.adafruit.com/product/4534")],
    comes_with=[("screw", 5)],
    sources=[("The pump is switched by pin 2 through a BSS138, with a diode and a resistor that keeps it off", BUCK_BOARD), ("A BSS138 carries 200 mA", "https://www.diodes.com/assets/Datasheets/BSS138.pdf", "Continuous ID 200 mA"), ("Its five screws are in the package", "https://learn.adafruit.com/adafruit-bonsai-buckaroo/pinouts", "The Bonsai Buckaroo ships with screws for attaching to your micro:bit or CLUE")],
    unsure=["How far 3V may be from 3.3 V. nurb plans with 3.0 to 3.6 V"],
    face={
        "name": "Bonsai Buckaroo",
        "size": [51.4, 25.4], "color": "green", "corner": 2.6,
        "pieces": [
            {"piece": "posts", "names": ["0", "1", "2", "3V", "GND"], "x": [4.1, 14.1, 25.6, 37.2, 47.3], "y": 5.2},
            {"piece": "box", "at": [1.4, 13.4], "size": [7.9, 7.9], "color": "gray"},
            {"piece": "word", "says": "SPEAKER", "at": [6, 24], "high": 1.8},
            {"piece": "clips", "names": ["3V", "PIN #1", "GND"], "x": [17.6, 23.9, 30.3]},
            {"piece": "chip", "at": [11.2, 13.6], "size": [1.6, 2.8]},
            {"piece": "chip", "at": [32.6, 12.9], "size": [2.8, 1.6]},
            {"piece": "small", "at": [[14.4, 12.9], [36.4, 17.6]]},
            {"piece": "terminal", "at": [38.7, 13.2], "size": [11.9, 8.3], "kind": "spring", "color": "orange", "wires": 2, "wires_from": "right", "pins": ["MOTOR+", "MOTOR-"]},
            {"piece": "word", "says": "3V MOTOR", "at": [44.2, 24], "high": 1.8},
            {"piece": "word", "says": "Bonsai Buckaroo", "at": [24.1, 15.6], "high": 1.8},
        ],
    },
)
CHARGER = component("USB charger, 2.4 A or more, and a micro USB data cable", pins={"USB": supply(5.0, gives=2400, end="usb-micro"), "GND": ground(end="usb-micro")}, sources=[("5 V, 2.4 A or more", "printed on the charger")])
```
