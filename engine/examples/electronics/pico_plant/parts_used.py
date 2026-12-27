"""What each bought thing is: its pins, how each is held, its limits, and who says so. Nothing here has to be soldered."""
from nurb.electronics import *

PICO_SHEET = "https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf"
LCD = "https://www.waveshare.com/wiki/Pico-LCD-1.3"
SOIL_GUIDE = "https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts"
DRIVER_SHOP = "https://www.adafruit.com/product/5648"
GP = tuple(f"GP{n}" for n in (*range(23), 26, 27, 28))
POWER = ("VBUS", "VSYS", "3V3", "GND")

# Where each pin sits on the expander, in mm from its lower left corner with the USB sign up, by its maker's drawing
LEFT = ("VBUS", "VSYS", "GND", "EN", "3V3", "VREF", "GP28", "GND", "GP27", "GP26", "RUN", "GP22", "GND", "GP21", "GP20", "GP19", "GP18", "GND", "GP17", "GP16")
OTHERS = ("EN", "VREF", "RUN")       # printed there too, and nothing here uses them
RIGHT = ("GP0", "GP1", "GND", "GP2", "GP3", "GP4", "GP5", "GND", "GP6", "GP7", "GP8", "GP9", "GND", "GP10", "GP11", "GP12", "GP13", "GND", "GP14", "GP15")


def spot(pin, left, right):
    side, x = (LEFT, left) if pin in LEFT else (RIGHT, right)
    return (x, round(59.0 - 5.37 - 2.54 * side.index(pin), 2))


def column(names, x, row, names_go, header=True):
    """One row of the expander's pins, for its drawing."""
    own = {(LEFT, 12): "GND by GP22", (RIGHT, 7): "GND by GP5"} if row == " b" else {}
    mine = [own.get((names, n), f"{name}{row}") for n, name in enumerate(names)]
    return {"piece": "pins", "names": list(names), "pins": mine, "from": [x, 5.37], "to": [x, 53.63], "header": header, "names_go": names_go}


# The Pico and the screen draw no pin names: what a person reads is printed on the expander beside them
PICO = component(
    "Raspberry Pi Pico H, with its pins already on",
    pins={
        "USB": need(5.0, low=1.8, high=5.5, end="usb-micro"), "USB GND": ground(end="usb-micro"),
        "VBUS": pad(end="pin"), "VSYS": supply(5.0, gives=500, fed=["USB"], end="pin"),
        "3V3": supply(3.3, gives=300, fed=["USB"], converter=True, end="pin"), "GND": ground(end="pin"),
        **{p: io(3.3, code=f"board.{p}", analog=p in ("GP26", "GP27", "GP28"), end="pin") for p in GP},
        "GP4": io(3.3, code="board.GP4", bus="i2c.sda", end="pin"), "GP5": io(3.3, code="board.GP5", bus="i2c.scl", end="pin"),
    },
    same=[("USB", "VBUS")],
    face={
        "name": "Pico", "size": [21, 51], "color": "green", "corner": 1, "pieces": [
            {"piece": "pins", "names": [""] * 20, "pins": [n if n in (*POWER, *GP) else "" for n in RIGHT], "from": [1.61, 1.37], "to": [1.61, 49.63]},
            {"piece": "pins", "names": [""] * 20, "pins": [n if n in (*POWER, *GP) else "" for n in LEFT], "from": [19.39, 1.37], "to": [19.39, 49.63]},
            {"piece": "usb", "at": [6.5, -1.3], "size": [8, 5.6], "side": "top"}, {"piece": "chip", "at": [7, 22], "size": [7, 7]}, {"piece": "button", "at": [6.2, 11.5], "size": 3, "name": "BOOTSEL"},
        ],
    },
    runs="raspberry_pi_pico",
    sources=[
        ("What 3V3 may give", PICO_SHEET, "3V3 is the main 3.3 V supply to RP2040 and its I/O"),
        ("How much of it", PICO_SHEET, "it is recommended to keep the load on this pin less than 300 mA"),
        ("What it runs from", PICO_SHEET, "VSYS is the main system input voltage, which can vary in the allowed range 1.8 V to 5.5 V"),
        ("VBUS is the plug's 5 V", PICO_SHEET, "VBUS is the micro-USB input voltage, connected to micro-USB port pin 1. This is nominally 5 V"),
    ],
    unsure=["How much VSYS may give. It is the plug's 5 V behind a diode, and nurb plans with 500 mA"],
)
CARRIER = component(
    "Pico expander, Waveshare Pico-Dual-Expander",
    pins={
        **{p: pad(end="socket", at=spot(p, 60.64, 42.86)) for p in (*POWER, *GP, *OTHERS)},
        # a: the pins the screen sits on. b: the free ones, for the wires
        **{f"{p} a": pad(end="pin", count=8 if p == "GND" else 1, at=spot(p, 76.24, 94.0), label=p) for p in (*POWER, *GP, *OTHERS)},
        **{f"{p} b": pad(end="pin", count=6 if p == "GND" else 1, at=spot(p, 9.5, 27.26), label=p) for p in (*POWER, *GP, *OTHERS)},
        # one wire fits on one pin, so the two that go to ground have a name of their own
        "GND by GP5": pad(end="pin", at=(27.26, round(59.0 - 5.37 - 2.54 * 7, 2)), label="GND"), "GND by GP22": pad(end="pin", at=(9.5, round(59.0 - 5.37 - 2.54 * 12, 2)), label="GND"),
    },
    same=[(p, f"{p} a", f"{p} b", *(("GND by GP5", "GND by GP22") if p == "GND" else ())) for p in (*POWER, *GP, *OTHERS)],
    face={
        "name": "Pico expander", "size": [103.5, 59.0], "color": "black", "corner": 2, "pieces": [
            column(LEFT, 9.5, " b", "left"), column(RIGHT, 27.26, " b", "right"),
            column(RIGHT, 42.86, "", "left"), column(LEFT, 60.64, "", "right"),
            column(LEFT, 76.24, " a", "left"), column(RIGHT, 94.0, " a", "right"),
            {"piece": "word", "says": "USB", "at": [51.75, 6], "high": 2.2}, {"piece": "word", "says": "MCU", "at": [51.75, 30], "high": 2.6},
            {"piece": "word", "says": "Pico-Dual-Expander", "at": [18.4, 29.5], "high": 2.4, "turned": True},
        ],
    },
    sources=[("Sockets for a Pico in the middle, and the same pins twice beside it", "https://www.waveshare.com/pico-dual-expander.htm", "Two sets of 2x20 male header, allows connecting more Raspberry Pi Pico expansion modules")],
)
SCREEN_PINS = {"DC": "GP8", "CS": "GP9", "CLK": "GP10", "DIN": "GP11", "RST": "GP12", "BL": "GP13"}
KEYS = {"A": "GP15", "B": "GP17", "X": "GP19", "Y": "GP21", "UP": "GP2", "DOWN": "GP18", "LEFT": "GP16", "RIGHT": "GP20", "CTRL": "GP3"}
SCREEN = component(
    "Screen with a stick and four buttons, Waveshare Pico-LCD-1.3",
    pins={
        "VSYS": need(low=2.6, high=5.5, takes=40, end="socket"), "GND": ground(end="socket"),
        **{p: io(3.3, bus={"CLK": "spi.clock", "DIN": "spi.data"}.get(p), end="socket") for p in SCREEN_PINS}, **{p: out(0, end="socket") for p in KEYS},
    },
    sources=[("What it runs on", LCD, "Supply voltage 2.6V ~ 5.5V Operating current 40mA"), ("Its picture", LCD, "240(H)RGB x 240(V) Pixels")],
    face={
        "name": "Screen", "size": [26.5, 52], "color": "blue", "corner": 1, "pieces": [
            {"piece": "pins", "names": [""] * 20, "pins": ["", "", "", "UP", "CTRL", "", "", "", "", "", "DC", "CS", "", "CLK", "DIN", "RST", "BL", "", "", "A"], "from": [22.14, 1.87], "to": [22.14, 50.13]},
            {"piece": "pins", "names": [""] * 20, "pins": ["", "VSYS", "GND", "", "", "", "", "", "", "", "", "", "", "Y", "RIGHT", "X", "DOWN", "", "B", "LEFT"], "from": [4.36, 1.87], "to": [4.36, 50.13]},
            {"piece": "screen", "at": [5.6, 14.3], "size": [15.3, 23.4]},
            {"piece": "round", "at": [13.2, 6.1], "across": 7.4, "kind": "plain"},
            *({"piece": "button", "at": [x, 48.2], "size": 2.6} for x in (19.6, 15.3, 11.1, 6.8)),
        ],
    },
    unsure=["What voltage its signal pins want: DC, CS, CLK, DIN, RST and BL. Its maker sells it for a Pico, which gives 3.3 V"],
)
SOIL = component(
    "Soil sensor, Adafruit STEMMA (4026)",
    pins={
        "red": need(low=3.0, high=5.0, takes=20, end="ph4"), "black": ground(end="ph4"),
        "white": io(3.3, high=5.0, bus="i2c.sda", pulls_up=10000, pulls_to="red", end="ph4"), "green": io(3.3, high=5.0, bus="i2c.scl", pulls_up=10000, pulls_to="red", end="ph4"),
    },
    address=0x36, feels=("water", 200, 2000),
    face={
        "name": "Soil sensor", "size": [14, 76.2], "color": "black", "outline": [[0, 0], [14, 0], [14, 70], [7, 76.2], [0, 70]], "pieces": [
            {"piece": "plug", "at": [0.6, -1.2], "size": [12.8, 7], "names": ["", "", "", ""], "pins": ["black", "red", "white", "green"]},
            {"piece": "chip", "at": [4.5, 11], "size": [5, 5]}, {"piece": "line", "from": [0, 24], "to": [14, 24]},
        ],
    },
    sources=[("What it runs on, and its signals too", SOIL_GUIDE, "VIN - 3-5V DC (use the same power voltage as you would for I2C logic)"), ("The resistors on its signals", SOIL_GUIDE, "I2C SDA - there's a 10K pullup to VIN"),
             ("What it says in dry air and in water", "https://www.adafruit.com/product/4026", "a reading ranging from about 200 (very dry) to 2000 (very wet)")],
    unsure=["How much it draws on red. nurb plans with 20 mA", "On white and green it gives what it is fed, here 3.3 V"],
)
SOIL_CABLE = component(
    "Sensor cable, JST PH 4-pin to female sockets (3950)",
    pins={**{f"{c} plug": pad(end="ph4") for c in ("red", "black", "white", "green")}, **{c: pad(end="socket") for c in ("red", "black", "white", "green")}},
    same=[(f"{c} plug", c) for c in ("red", "black", "white", "green")],
    face={"name": "Sensor cable", "size": [26, 11], "color": "gray", "corner": 3, "thick": 4, "pieces": [
        {"piece": "lead", "names": ["black", "red", "white", "green"], "at": [0, 5.5], "side": "left"},
        {"piece": "pins", "names": ["", "", "", ""], "pins": ["black plug", "red plug", "white plug", "green plug"], "from": [23, 2.5], "to": [23, 8.5]}, {"piece": "word", "at": [10, 6.4], "says": "Sensor cable", "high": 2.3}]},
    sources=[("A plug on one end, four sockets on the other, 200 mm", "https://www.adafruit.com/product/3950", "This cable will let you turn a JST PH 4-pin cable port into 4 individual wires")],
)
DRIVER = component(
    "Pump driver, Adafruit MOSFET Driver (5648)",
    pins={
        "VIN": need(low=3.0, high=30, end="ph3"), "GND": ground(end="ph3"), "SIG": io(3.3, high=20, reads=2.5, end="ph3"),
        "OUT+": pad(end="clamp"), "OUT-": switch(1500, by="SIG", peak=3000, end="clamp"),
    },
    same=[("VIN", "OUT+")], diode=True,
    face={
        "name": "Pump driver", "size": [25.4, 17.7], "color": "black", "corner": 2.5, "pieces": [
            {"piece": "plug", "at": [-1.2, 4.6], "size": [7, 8.5], "names": ["GND", "V+", "In"], "pins": ["GND", "VIN", "SIG"]},
            {"piece": "terminal", "at": [16.5, 3.6], "size": [8, 10.5], "wires_from": "right", "names": ["+", "-"], "pins": ["OUT+", "OUT-"], "kind": "screw", "color": "black"},
            {"piece": "chip", "at": [10, 7], "size": [3, 3]},
        ], "guessed": ["which clamp is + and where the plug sits"],
    },
    sources=[
        ("What it carries", DRIVER_SHOP, "1.5 Amps continuous draw, 3 Amp peak"),
        ("What it runs on", "https://learn.adafruit.com/adafruit-mosfet-driver/pinouts", "It is rated for 3V to 30V"),
        ("What it takes as on", "https://learn.adafruit.com/adafruit-mosfet-driver/pinouts", "The signal can be between 2.5V and 20V"),
        ("A resistor holds it off while nothing drives it", "https://github.com/adafruit/Adafruit-MOSFET-Driver-STEMMA-PCB"),
    ],
    unsure=["SIG takes what the board gives, here 3.3 V"],
)
DRIVER_CABLE = component(
    "Pump cable, JST PH 3-pin to female sockets (3894)",
    pins={**{f"{c} plug": pad(end="ph3") for c in ("red", "black", "white")}, **{c: pad(end="socket") for c in ("red", "black", "white")}},
    same=[(f"{c} plug", c) for c in ("red", "black", "white")],
    face={"name": "Pump cable", "size": [26, 11], "color": "gray", "corner": 3, "thick": 4, "pieces": [
        {"piece": "lead", "names": ["black", "red", "white"], "at": [0, 5.5], "side": "left"},
        {"piece": "pins", "names": ["", "", ""], "pins": ["black plug", "red plug", "white plug"], "from": [23, 3.5], "to": [23, 7.5]}, {"piece": "word", "at": [10, 6.4], "says": "Pump cable", "high": 2.3}]},
    sources=[("A plug on one end, three sockets on the other, 200 mm", "https://www.adafruit.com/product/3894", "This cable will let you turn a JST PH 3-pin cable port into 3 individual wires")],
)
PUMP = component(
    "Submersible pump with a meter of tube, DFRobot FIT0800",
    pins={"red": need(low=3.0, high=6.0, takes=370, end="bare"), "black": back(end="bare")},
    motor=True, pumps=25, either=[("red", "black")],
    face={"name": "Pump", "size": [44, 23.5], "color": "cream", "corner": 2.4, "thick": 23.5, "pieces": [
        {"piece": "lead", "names": ["red", "black"], "at": [0, 11.8], "side": "left"}, {"piece": "word", "at": [20, 13], "says": "Pump", "high": 3.6}], "guessed": ["its size"]},
    sources=[("What it runs on", "https://www.dfrobot.com/product-2321.html", "Power Supply Voltage: DC 3-6V"), ("How much water it gives", "https://www.dfrobot.com/product-2321.html", "Flow: 80-100L/H"), ("What it draws", "https://www.dfrobot.com/product-2321.html", "Current: 150~370mA")],
    unsure=["How much it draws as it starts. The driver carries eight times what it draws while it runs, for a moment", "How long its wires are. So its driver sits right above it"],
)
CHARGER = component(
    "USB power supply, 5 V and 2.5 A, with a micro USB plug",
    pins={"USB": supply(5.0, gives=2500, end="usb-micro"), "GND": ground(end="usb-micro")},
    sources=[("5 V, 2.5 A", "printed on the supply")],
)
