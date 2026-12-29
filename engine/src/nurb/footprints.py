"""Where each pin of a ready-made module sits on a circuit board it goes onto, for a board of the person's own.

Every footprint is seen from above the finished board, with x to the right and y up, as the files a manufacturer reads have
it. A module lies on it with its chips up, its USB plug at the top and its lower left corner at 0, 0.

The pictures in known_parts.py are something else: a Pico is drawn there from below, because its names are printed there. A
board made from that picture comes out mirrored and fits nothing, so nothing here is taken from it.
"""

from dataclasses import dataclass

APART = 2.54  # from one pin to the next
GRID = APART / 10  # every pin on a board lies on this, so a trace can meet it exactly
HOLE = 1.02  # the finished hole, right for the tail of a socket and for a 0.64 mm square pin
RING = 1.6  # the copper round it, as on the Pico itself. A trace of 0.3 fits between two of them with 0.3 to spare on each side
SOCKET = 8.5  # how high a row of sockets stands on the board
SPACER = 2.5  # the plastic of the pins that are on a module already

ROWS = [
    ("Sockets: the hole for one, and how high they are", "https://drawings-pdf.s3.amazonaws.com/10492.pdf"),
    ("Pins: the hole for one, and their plastic", "https://drawings-pdf.s3.amazonaws.com/11636.pdf"),
]


@dataclass(frozen=True)
class Pad:
    pin: str  # what circuit.py calls it
    at: tuple  # its middle
    name: str  # what its maker calls it
    quiet: bool = False  # a ground for measuring, which no motor's current may use


@dataclass(frozen=True)
class Footprint:
    size: tuple  # what lies on the board, from 0, 0
    pads: tuple  # in the order of their numbers, from 1
    sources: tuple
    no_copper: tuple = ()  # (x, y, wide, high) that has to stay free on both sides, like under an antenna


# By number, read off the pinout in the data sheet. 33 is a ground of its own for the pins that measure.
PICO = (
    "GP0 GP1 GND GP2 GP3 GP4 GP5 GND GP6 GP7 GP8 GP9 GND GP10 GP11 GP12 GP13 GND GP14 GP15 "
    "GP16 GP17 GND GP18 GP19 GP20 GP21 GND GP22 RUN GP26 GP27 AGND GP28 VREF 3V3 EN GND VSYS VBUS"
).split()


def _pico(sheet, radio=False):
    """51 x 21 mm. 1 to 20 go down the left side and 21 to 40 up the right one."""
    left, right, top = 1.61, 1.61 + 17.78, 51 - 1.37
    pads = []
    for n, name in enumerate(PICO):
        at = (left, top - n * APART) if n < 20 else (right, top - (39 - n) * APART)
        pads.append(Pad("GND" if name == "AGND" else name, (round(at[0], 2), round(at[1], 2)), name, quiet=name == "AGND"))
    link = f"https://datasheets.raspberrypi.com/{sheet}.pdf"
    return Footprint(
        (21.0, 51.0), tuple(pads),
        (("Its size and its pins from above, in the mechanical specification", link), *([("Under its antenna, 14 x 9 mm", link)] if radio else [])),
        no_copper=((3.5, 0.0, 14.0, 9.0),) if radio else (),
    )


# By the id a design runs its program on.
MODULES = {
    "raspberry_pi_pico": _pico("pico/pico-datasheet"),
    "raspberry_pi_pico2": _pico("pico/pico-2-datasheet"),
    "raspberry_pi_pico_w": _pico("picow/pico-w-datasheet", radio=True),
    "raspberry_pi_pico2_w": _pico("picow/pico-2-w-datasheet", radio=True),
}

# The parts whose sockets sit in one block, so their order is fixed. By the whole name, because a copy can have another one.
# The end that goes on the board counts, not the one at the part. The soil sensor's was seen at both, on its maker's own
# photos, black, red, blue, and the data sheet of its shield DFR0502 says that signal, VCC, GND is the order of its cables.
# Somebody pays for the board before the plug is on it, so each order has two sources that don't quote each other, or the part keeps its wires.
BLOCKS = {
    "Capacitive soil sensor with its cable, DFRobot SEN0193": (("GND", "VCC", "AOUT"), "https://dfimg.dfrobot.com/wiki/17627/SEN0193_capacitive-soil-moisture-sensor_schematics_1.0.pdf", "https://media.digikey.com/pdf/Data%20Sheets/DFRobot%20PDFs/DFR0502_Web.pdf"),
    "Micro servo, TowerPro SG92R (169)": (("brown", "red", "orange"), "https://protosupplies.com/product/servo-motor-micro-sg92r/", "https://learn.sparkfun.com/tutorials/hobby-servo-tutorial/all"),
}
# The wires of a block that aren't named after their color, as its maker's own photos show them.
COLORS = {"Capacitive soil sensor with its cable, DFRobot SEN0193": {"GND": "black", "VCC": "red", "AOUT": "blue"}}
# The cables that end in single sockets, each with a color of its own. Their colors were read at the maker's cable and at the part they go into.
CABLES = ("Cable for the motor driver, JST PH 3-pin to female sockets (3894)",)


# What to ask for in a shop. The height is on it because a short kind of 5 mm looks alike, and with that the Pico sits
# too low for the opening of its plug.
SOCKETS = f"Female header, 1 × 20, 2.54 mm, {SOCKET:g} mm tall"
STRIP = 40
PINS = f"Pin header, 1 × {STRIP}, 2.54 mm, to snap apart"


def bought(rows):
    """{what to buy: how many} for a board with rows of so many pins each, beside the Pico's two rows of sockets. The rows are
    snapped off strips, the longest first, each from the first strip that still has as many."""
    left = []
    for many in sorted(rows, reverse=True):
        n = next((n for n, rest in enumerate(left) if rest >= many), None)
        if n is None:
            left.append(STRIP - many)
        else:
            left[n] -= many
    return {SOCKETS: 2, **({PINS: len(left)} if left else {})}


def row(pins, *sources):
    """A straight row of holes, the first pin at the left."""
    return Footprint(
        (round(len(pins) * APART, 2), APART),
        tuple(Pad(pin, (round((n + 0.5) * APART, 2), APART / 2), pin) for n, pin in enumerate(pins)),
        (*ROWS, *(("The order of its wires", source) for source in sources)),
    )


def block(name):
    """The row a part's block of sockets goes on, or None when nobody checked its order."""
    return row(*BLOCKS[name]) if name in BLOCKS else None
