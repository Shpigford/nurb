"""What a thing on a list is, by its name alone."""

import pytest

from nurb import thing_names


@pytest.mark.parametrize("name, what", [
    ("Solder, 0.8 mm, with a rosin core", "solder"), ("Lead-free solder wire, 1 mm", "solder"), ("330R resistors, pack of 10", "resistor"), ("Resistor kit, 1/4 W, assorted", "resistor"), ("WS2812B LED strip, 60 LEDs/m, 1 m", "light_strip"),
    ("M3 x 8 mm Phillips pan-head self-tapping screw", "screws"), ("#8 × 2-1/2 in washer head screw", "screws"), ("M3 × 10 mm flat-head screw, with a hex socket", "screws"), ("Small screws that came with the servo", "screws"), ("Servo arms that came with the servo", "servo_arms"),
    ("Tube, cut from the meter that comes with the pump", "tube"), ("Magnet, comes with the door switch", "magnets"), ("10 rows of 20 sockets", "sockets"), ("Female header, 1 × 20", "sockets"), ("1 strip of 40 pins", "pin_header"), ("Pin header, 1 × 40, 2.54 mm", "pin_header"),
    ("Circuit board, 60 × 47 mm", "own_board"), ("9V alkaline battery", "nine_volt"), ("Lithium battery, 500 mAh, with a plug (1578)", "lithium_battery"), ("LiPo battery 3.7V", "lithium_battery"), ("3xAA battery box with switch", "battery_box"), ("Holder for 4 AA batteries with a lid and a switch, Pololu 1159", "battery_box"), ("0.1uF capacitors (pack of 5)", "ceramic_capacitor"), ("Capacitor, 470 µF", "electrolytic_capacitor"),
    ("USB charger, 2.4 A or more, and a micro USB data cable", "charger"), ("USB-A to Micro USB data cable, 1 m", "usb_cable"), ("Drill bit a bit thinner than the screw", "drill_bit"), ("2.5 mm hex key", "hex_key"), ("CR2032 holder, low profile", "coin_holder"), ("CR2032 coin cell", "coin_cell"), ("Breadboard jumper wires", "jumper_wires"),
])
def test_what_a_thing_is_stands_at_the_end_of_its_first_phrase(name, what):
    assert (thing_names.kind(name) or [None])[0] == what


@pytest.mark.parametrize("name", [
    "Tape measure", "Solder sucker", "Solder mask, UV curing", "Soldering iron tip, chisel", "Soldering iron stand", "Battery tester", "Battery charger for AA NiMH", "Battery strap, hook and loop", "LED holder, 5 mm", "LED strip connector, 3 pins", "Magnet wire, 0.2 mm enameled",
    "Magnetic screwdriver tray", "Resistor color code card", "Screw hooks, brass", "PG7 cable gland", "Breadboard power supply, MB102", "Servo extension cable, 30 cm", "Wire nuts, yellow", "Pump tube clamp", "Relay socket, 8 pins", "Raspberry Pi Pico case", "Outdoor two-wire cable, 30 m",
    "NEMA 17 stepper motor", "Servo tester", "Button cap, red, for 12 mm button", "Glass fuse, 5 x 20 mm", "Screw terminal board", "Vibration motor", "Widerstand, 220 Ohm", "...", "",
])
def test_another_thing_with_the_same_word_in_its_name_is_not_that_thing(name):
    assert thing_names.kind(name) is None


def test_a_name_says_more_than_what_it_is():
    says = lambda name: thing_names.kind(name)[1]  # noqa: E731
    assert says("Green LED, 5 mm") == {"color": "green"} and says("LED") == {"color": "red"} and says("Hook-up wire, grey") == {"color": "gray"}
    assert says("AAA alkaline batteries, 4-pack") == {"cell": "aaa", "many": 4} and says("3xAA battery box with switch") == {"cell": "aa", "many": 3}
    assert says("USB-C cable") == {"ends": ["a", "c"]} and says("USB-C to USB-C cable") == {"ends": ["c", "c"]} and says("Micro USB cable") == {"ends": ["a", "micro"]}
    assert says("MOSFET, IRLZ44N") == {"says": "IRLZ44N"} and says("Voltage regulator, 7805") == {"says": "7805"}
