"""What each bought thing is: its pins, its limits, and who says so."""
from nurb.electronics import *

GUIDE = "https://learn.adafruit.com/adafruit-clue/pinouts"
CLUE_BOARD = "https://github.com/adafruit/Adafruit-CLUE-PCB"
BUCK_BOARD = "https://github.com/adafruit/Adafruit-Bonsai-Buckaroo-PCB"

CLUE = component(
    "Adafruit CLUE (4500)",
    pins={
        "USB": need(5.0, low=4.35, high=5.5), "BAT": need(4.5, low=3.0, high=6.0),
        "0": io(3.3, code="board.P0", analog=True, at=(4.4, 7)),
        "1": io(3.3, code="board.P1", analog=True, at=(14.3, 7)),
        "2": io(3.3, code="board.P2", analog=True, at=(25.9, 7)),
        "3V": supply(3.3, gives=250, fed=["USB"], at=(37.4, 7)),
        "GND": ground(at=(47.4, 7)),
    },
    one_of=[("USB", "BAT")],
    runs="clue_nrf52840_express",
    sources=[("Pins and what they are called in code", GUIDE), ("Where the pins sit, the regulator, the resistors that hold pins 0 to 2 at 0 V", CLUE_BOARD)],
    unsure=["What the 3V pad may give. The regulator does 600 mA for the board and the wires together, and gets hot before that, so nurb plans with 250", "How much the board itself draws. nurb keeps 250 mA free for it"],
)
BUCKAROO = component(
    "Adafruit Bonsai Buckaroo (4534)",
    pins={
        "0": io(3.3, at=(4.4, 20.2)), "1": io(3.3, analog=True, at=(14.4, 20.2)), "2": io(3.3, at=(25.9, 20.2)),
        "3V": need(3.3, low=3.0, high=3.6, at=(37.4, 20.2)), "GND": ground(at=(47.4, 20.2)),
        "MOTOR+": pad(at=(43.4, 10)), "MOTOR-": switch(200, by="2", at=(43.4, 6)),
    },
    diode=True,
    same=[("3V", "MOTOR+")],
    proven=[("Submersible pump, 3 V (4546)", "https://www.adafruit.com/product/4534")],
    sources=[("The pump is switched by pin 2 through a BSS138, with a diode and a resistor that keeps it off", BUCK_BOARD), ("A BSS138 carries 200 mA", "https://www.diodes.com/assets/Datasheets/BSS138.pdf")],
)
PUMP = component(
    "Submersible pump, 3 V (4546)",
    pins={"red": need(3.0, takes=100), "black": back()},
    motor=True, either=[("red", "black")],
    sources=[("3 V and 100 mA", "https://www.adafruit.com/product/4546")],
    unsure=["How much it draws as it starts. The code starts it softly"],
)
SOIL = component(
    "Capacitive soil sensor",
    pins={"VCC": need(3.3, low=3.3, high=5.5, takes=5), "GND": ground(), "AOUT": out(3.0, analog=True)},
    sources=[("3.3 to 5.5 V, 5 mA, gives 0 to 3.0 V. Said of DFRobot's version", "https://wiki.dfrobot.com/sen0193/")],
    unsure=["Whether this copy works at 3.3 V"],
)
CHARGER = component("USB charger and a micro USB data cable", pins={"USB": supply(5.0, gives=1000), "GND": ground()}, sources=[("5 V, 1 A or more", "printed on the charger")])
