"""A plant on a Pico, with no soldering: what each bought thing is, how its pins are held, and who says so."""
from nurb.electronics import *

PICO_SHEET = "https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf"
LCD = "https://www.waveshare.com/wiki/Pico-LCD-1.3"
HOLDS = ("GP0", "GP1", "GP2", "GP3", "GP4", "GP5", "GP6", "GP7", "GP8", "GP9", "GP10", "GP11", "GP12", "GP13", "GP14", "GP15", "GP16", "GP17", "GP18", "GP19", "GP20", "GP21", "GP22", "GP26", "GP27", "GP28")

PICO = component(
    "Raspberry Pi Pico H, with its pins already on",
    pins={
        "USB": need(5.0, low=1.8, high=5.5, end="usb-micro"), "USB GND": ground(end="usb-micro"),
        "VBUS": pad(end="pin"), "VSYS": supply(5.0, gives=500, fed=["USB"], end="pin"),
        "3V3": supply(3.3, gives=300, fed=["USB"], converter=True, end="pin"), "GND": ground(end="pin"),
        **{p: io(3.3, code=f"board.{p}", analog=p in ("GP26", "GP27", "GP28"), end="pin") for p in HOLDS},
        "GP4": io(3.3, code="board.GP4", bus="i2c.sda", end="pin"), "GP5": io(3.3, code="board.GP5", bus="i2c.scl", end="pin"),
    },
    same=[("USB", "VBUS")],
    runs="raspberry_pi_pico",
    sources=[("Load on the 3V3 pin under 300 mA. VSYS takes 1.8 to 5.5 V", PICO_SHEET)],
    unsure=["How much VSYS may give. It is USB's 5 V behind a diode, and nurb plans with 500 mA"],
)
CARRIER = component(
    "Waveshare Pico-Dual-Expander",
    pins={**{p: pad(end="socket") for p in ("VBUS", "VSYS", "3V3", "GND", *HOLDS)}, **{f"{p} {row}": pad(end="pin", count=8 if p == "GND" else 1) for row in "ab" for p in ("VBUS", "VSYS", "3V3", "GND", *HOLDS)}},
    same=[(p, f"{p} a", f"{p} b") for p in ("VBUS", "VSYS", "3V3", "GND", *HOLDS)],
    sources=[("Sockets for a Pico in the middle, two sets of 2 x 20 pins beside it", "https://www.waveshare.com/pico-dual-expander.htm")],
)
SCREEN_PINS = {"DC": "GP8", "CS": "GP9", "CLK": "GP10", "DIN": "GP11", "RST": "GP12", "BL": "GP13", "A": "GP15", "B": "GP17", "X": "GP19", "Y": "GP21"}
STICK = {"UP": "GP2", "CTRL": "GP3", "LEFT": "GP16", "DOWN": "GP18", "RIGHT": "GP20"}
SCREEN = component(
    "Waveshare Pico-LCD-1.3",
    pins={"VSYS": need(5.0, low=2.6, high=5.5, takes=40, end="socket"), "GND": ground(end="socket"), **{p: io(3.3, bus={"CLK": "spi.clock", "DIN": "spi.data"}.get(p), end="socket") for p in SCREEN_PINS if p not in "ABXY"}, **{p: out(0, end="socket") for p in ("A", "B", "X", "Y", *STICK)}},
    sources=[("2.6 to 5.5 V, 40 mA, ST7789VW, 240 x 240, and which pin does what", LCD)],
)
SOIL = component(
    "Adafruit STEMMA Soil Sensor (4026)",
    pins={"red": need(3.3, low=3.0, high=5.0, takes=20, end="ph4"), "black": ground(end="ph4"), "white": io(3.3, high=5.0, bus="i2c.sda", pulls_up=10000, pulls_to="red", end="ph4"), "green": io(3.3, high=5.0, bus="i2c.scl", pulls_up=10000, pulls_to="red", end="ph4")},
    address=0x36,
    sources=[("3 to 5 V, 10K pull-ups to VIN, address 0x36", "https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor"), ("A plug with 4 pins and the resistors", "https://github.com/adafruit/Adafruit-STEMMA-Soil-Sensor-PCB")],
    unsure=["How much it draws. nurb plans with 20 mA"],
)
SOIL_CABLE = component("JST PH 4-pin to female socket cable (3950)", pins={**{f"{c} plug": pad(end="ph4") for c in ("red", "black", "white", "green")}, **{c: pad(end="socket") for c in ("red", "black", "white", "green")}}, same=[(f"{c} plug", c) for c in ("red", "black", "white", "green")], sources=[("4-pin JST PH to sockets", "https://www.adafruit.com/product/3950")])
DRIVER = component(
    "Adafruit MOSFET Driver (5648)",
    pins={"VIN": need(3.3, low=3.0, high=30, end="ph3"), "GND": ground(end="ph3"), "SIG": io(3.3, high=20, reads=2.5, end="ph3"), "OUT+": pad(end="clamp"), "OUT-": switch(1500, by="SIG", peak=3000)},
    same=[("VIN", "OUT+")], diode=True,
    sources=[("3 to 30 V, signal from 2.5 V, 1.5 A all the time, 3 A for a moment, a diode", "https://www.adafruit.com/product/5648"), ("A resistor holds it off while nothing drives it", "https://github.com/adafruit/Adafruit-MOSFET-Driver-STEMMA-PCB")],
)
DRIVER_CABLE = component("JST PH 3-pin to female socket cable (3894)", pins={**{f"{c} plug": pad(end="ph3") for c in ("red", "black", "white")}, **{c: pad(end="socket") for c in ("red", "black", "white")}}, same=[(f"{c} plug", c) for c in ("red", "black", "white")], sources=[("3-pin JST PH to sockets", "https://www.adafruit.com/product/3894")])
PUMP = component("DFRobot submersible pump (FIT0800)", pins={"red": need(5.0, low=3.0, high=6.0, takes=370, end="bare"), "black": back(end="bare")}, motor=True, either=[("red", "black")], sources=[("3 to 6 V, 150 to 370 mA", "https://www.dfrobot.com/product-2321.html")], unsure=["How much it draws as it starts. The driver carries eight times what it draws while it runs, for a moment"])
CHARGER = component("5 V, 2.5 A supply with a micro USB plug", pins={"USB": supply(5.0, gives=2500, end="usb-micro"), "GND": ground(end="usb-micro")}, sources=[("5 V, 2.5 A", "printed on the charger")])
