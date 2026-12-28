"""What each bought thing is: its pins, its limits, and who says so."""
from nurb.electronics import *

GUIDE = "https://learn.adafruit.com/adafruit-clue/pinouts"
CLUE_BOARD = "https://github.com/adafruit/Adafruit-CLUE-PCB"
BUCK_BOARD = "https://github.com/adafruit/Adafruit-Bonsai-Buckaroo-PCB"

CLUE = component(
    "Adafruit CLUE (4500)",
    pins={
        "USB": need(5.0, low=4.35, high=5.5), "BAT": need(low=3.0, high=6.0),
        "0": io(3.3, code="board.P0", analog=True, at=(4.4, 7)),
        "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7)),
        "2": io(3.3, code="board.P2", analog=True, at=(25.9, 7)),
        "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7)),
        "GND": ground(at=(47.4, 7)),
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
        "0": pad(at=(4.4, 20.2)), "1": pad(at=(14.4, 20.2)), "2": io(3.3, at=(25.9, 20.2)),
        "3V": need(3.3, low=3.0, high=3.6, at=(37.4, 20.2)), "GND": ground(at=(47.4, 20.2)),
        "MOTOR+": pad(at=(43.4, 10), label="3V MOTOR"), "MOTOR-": switch(200, by="2", at=(43.4, 6), label="3V MOTOR", rests_off=True),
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
PUMP = component(
    "Submersible pump, 3 V (4546)",
    pins={"red": need(3.0, takes=100), "black": back()},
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
SOIL = component(
    "Capacitive soil sensor",
    pins={"VCC": need(3.3, low=3.3, high=5.5, takes=5), "GND": ground(), "AOUT": out(3.0, analog=True)},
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
CHARGER = component("USB charger and a micro USB data cable", pins={"USB": supply(5.0, gives=1000), "GND": ground()}, sources=[("5 V, 1 A or more", "printed on the charger")])
