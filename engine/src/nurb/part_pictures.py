"""nurb's own drawings of the things a project takes, each as it looks in a drawer or in a shop.

They are in millimeters of a real one: a data sheet's or a standard's where there is one, and otherwise those of one common
product. `c` is the canvas and `p` how many mm a pixel is, so an edge is as thin on a resistor as on a soldering iron. What
tells a thing from the one beside it is what has to be right: the plugs of a cable, the stripes of a resistor, the third leg.
No maker's logo and no artwork. Anything without a drawing here, a recipe of its looks or a photo has no picture, and a box
with its name on it is none. docs/makers/PARTS.md says where the sizes are from.
"""

import contextlib
import functools
import math
import re

from . import circuit, part_face
from . import thing_names
from .canvas import Canvas, bend, box, mix, poly, ring, spin
from .canvas import wide as how_long

METAL, EDGE, GOLD, COPPER, GLASS_EDGE = "#c3c9d0", "#7d868f", "#c9a45c", "#d9975a", "#8fa3b5"
BLACK, BLACK_EDGE = "#2b3036", "#59616a"
DULL = "#8f98a3"


def oval(x, y, rx, ry):
    return [(what, tuple(v * (rx if i % 2 == 0 else ry) + (x if i % 2 == 0 else y) for i, v in enumerate(at))) for what, at in ring(0, 0, 1)]


def body(c, path, color, p, edge=None, wide=1.1, holes=()):
    """`holes` are really open, so whatever the page is behind it shows."""
    c.fill([*path, *(part for hole in holes for part in hole)], color, holes=bool(holes))
    for hole in holes:
        c.line(hole, edge or mix(color, "#000000", 0.32), wide * p)
    c.line(path, edge or mix(color, "#000000", 0.32), wide * p)


def dark_body(c, path, p, dark, color=BLACK):
    """A black thing needs a lighter edge on a dark page, or nobody sees where it ends."""
    body(c, path, color, p, "#7c8798" if dark else "#0c0e11")


def legs(c, xs, top, ends, p, wide=0.6):
    for x, end in zip(xs, ends):
        c.line(poly([(x, top), (x, end)], False), EDGE, max(wide, 2.6 * p), flat=True)
        c.line(poly([(x, top), (x, end)], False), METAL, max(wide, 2.6 * p) - 1.1 * p, flat=True)


def shine(c, x, y, w, h, much=0.3):
    c.fill(box(x, y, w, h, min(w, h) / 2), "#ffffff", much)


def leads(c, y, x0, x1, p):
    c.line(poly([(x0, y), (x1, y)], False), EDGE, max(0.6, 2.8 * p), flat=True)
    c.line(poly([(x0, y), (x1, y)], False), METAL, max(0.6, 2.8 * p) - 1.1 * p, flat=True)


# ---- small parts with legs


def resistor(c, dark, p, colors=()):
    """1/4 W: 6.3 mm long and 2.4 thick, on its wires, which are cut short here."""
    leads(c, 2.2, 0, 14, p)
    shape = [("m", (3.9, 1.3)), ("c", (3.9, 0.5, 5.2, 0.6, 5.7, 0.9)), ("l", (8.3, 0.9)), ("c", (8.8, 0.6, 10.1, 0.5, 10.1, 1.3)), ("l", (10.1, 3.1)), ("c", (10.1, 3.9, 8.8, 3.8, 8.3, 3.5)), ("l", (5.7, 3.5)), ("c", (5.2, 3.8, 3.9, 3.9, 3.9, 3.1)), ("h", ())]
    c.fill(shape, "#dcc59a")
    with c.inside(shape):
        for x, color in zip((4.65, 5.85, 6.95), colors):
            c.fill(box(x, 0, 0.7, 5), color)
        if colors:
            c.fill(box(8.85, 0, 0.7, 5), "#b98a2c")
        c.fill(box(3, 3, 8, 1), "#000000", 0.1)
    c.line(shape, "#a88f5f", 1.1 * p)


def electrolytic(c, dark, p):
    """A can of 8 x 12 mm with the stripe at its minus leg, which is the short one."""
    legs(c, (2.4, 5.9), 12, (22, 19), p)
    can = box(0.2, 0.3, 8, 12, 0.9)
    c.fill(can, "#27406f")
    with c.inside(can):
        c.fill(box(5.6, 0, 2.6, 13), "#cdd6e4")
        for y in (3.6, 6.3, 9):
            c.fill(box(6.25, y, 1.3, 0.5), "#27406f")
        c.fill(box(0, 0, 9, 1.1), "#8f98a3")
        shine(c, 1.1, 1.9, 0.8, 8.6, 0.28)
    c.line(can, "#8ea3c9" if dark else "#14233f", 1.1 * p)


def ceramic(c, dark, p):
    """A flat disc with its value on it, 104 for 100 nF, and its legs 5 mm apart."""
    for x, way in ((2.2, -1), (4.8, 1)):
        for ink, wide in ((EDGE, max(0.5, 2.6 * p)), (METAL, max(0.5, 2.6 * p) - 1.1 * p)):
            c.line([("m", (x, 5.6)), ("l", (x, 7)), ("l", (3.5 + way * 2.5, 9)), ("l", (3.5 + way * 2.5, 15))], ink, wide, flat=True)
    body(c, ring(3.5, 3.4, 3.2), "#d9852f", p)
    c.text(3.5, 4.2, "104", 2.3, "#5b2f08")


def diode(c, dark, p):
    leads(c, 1.9, 0, 13, p)
    dark_body(c, box(3.9, 0.6, 5.2, 2.6, 0.35), p, dark)
    c.fill(box(7.5, 0.75, 0.8, 2.3), "#dfe4ea")


def printed(c, x, y, wide, high, says):
    """The number that is printed on the real one, from the thing's own name: all that tells a switch from a regulator."""
    size = min(high, wide / how_long(says, 1))
    c.text(x, y + size * 0.36, says, size, "#dfe4ea")


def to92(c, dark, p, says=""):
    """The small black one with a flat face and three legs."""
    legs(c, (1.33, 2.6, 3.87), 5, (15, 15, 15), p, 0.45)
    shape = box(0.2, 0.3, 4.8, 5, 0.5)
    dark_body(c, shape, p, dark)
    c.fill(box(0.75, 1.15, 3.7, 3.4, 0.2), "#3d444d")
    if len(says) > 4:
        printed(c, 2.6, 2.15, 3.5, 1.5, says[:-4])
        printed(c, 2.6, 3.6, 3.5, 1.5, says[-4:])


def to220(c, dark, p, says=""):
    legs(c, (2.5, 5.1, 7.7), 15, (25, 25, 25), p, 0.85)
    tab = box(0.2, 0.2, 9.8, 7.5, 0.4)
    body(c, tab, METAL, p, EDGE, holes=[ring(5.1, 3.1, 1.85)])
    dark_body(c, box(0.2, 6.3, 9.8, 9, 0.4), p, dark)
    if says:
        printed(c, 5.1, 10.8, 8.6, 3.4, says)


LED = {"red": ("#e0382b", "#c42d22"), "green": ("#35b56a", "#24834b"), "blue": ("#3f83e6", "#2a5fb0"), "yellow": ("#f2c230", "#bf9212"), "white": ("#eef3f8", "#b6c0ca"), "orange": ("#f08a24", "#b9630f"), "pink": ("#f28bb0", "#c05d83"), "purple": ("#8d5bd1", "#64399f"), "clear": ("#eef3f8", "#b6c0ca")}


def led(c, dark, p, color="red", ends=(20.5, 18)):
    """5 mm across, its long leg is plus."""
    main, base = LED.get(color, LED["clear"])
    spread = (1.9, 4.5) if len(ends) == 2 else (1.3, 2.5, 3.9, 5.1)
    legs(c, spread, 8.4, ends, p, 0.5)
    dome = [("m", (0.7, 8)), ("l", (0.7, 3.2)), ("c", (0.7, -0.6, 5.7, -0.6, 5.7, 3.2)), ("l", (5.7, 8)), ("h", ())]
    c.fill(dome, main, 0.9)
    if len(ends) == 4:
        for x, light in ((2.1, "#e0382b"), (3.2, "#35b56a"), (4.3, "#3f83e6")):
            c.fill(ring(x, 4.7, 0.62), light)
    if color in ("white", "clear"):
        c.line(dome, "#97a3b1", 1.1 * p)
    shine(c, 1.4, 2, 0.7, 4, 0.5)
    c.fill(box(0.1, 7.7, 6.2, 1.1, 0.25), base)


def photoresistor(c, dark, p):
    """5.1 mm across, and 4.3 over its two flat sides."""
    legs(c, (1.3, 4.7), 5, (15, 15), p, 0.5)
    face = [(3 + max(-2.15, min(2.15, 2.55 * math.cos(n * math.pi / 32))), 3 + 2.55 * math.sin(n * math.pi / 32)) for n in range(64)]
    body(c, poly(face), "#dba79a", p, "#9d6a5d")
    c.line(poly([(1.6, 1.8), (4.4, 1.8), (4.4, 2.6), (1.6, 2.6), (1.6, 3.4), (4.4, 3.4), (4.4, 4.2), (1.6, 4.2)], False), "#8a2c20", 0.42)


def potentiometer(c, dark, p):
    """16 mm, with its shaft up and three lugs down."""
    for x in (4, 9, 14):
        body(c, box(x - 1, 22, 2, 7, 0.5), GOLD, p)
        c.fill(ring(x, 27.2, 0.5), "#3a2c10")
    body(c, box(6, 0.3, 6, 11, 0.6), METAL, p, EDGE)
    c.fill(box(8.6, 0.3, 0.8, 5.5), EDGE)
    body(c, box(5, 7.5, 8, 3.5, 0.3), "#a9b1ba", p, EDGE)
    for y in (8.5, 9.7):
        c.line(poly([(5, y), (13, y)], False), EDGE, p)
    body(c, [("m", (1, 23)), ("l", (1, 16)), ("c", (1, 8.5, 17, 8.5, 17, 16)), ("l", (17, 23)), ("h", ())], "#9aa3ad", p, "#59616a")
    c.fill(box(1.6, 21, 14.8, 2.6, 0.2), "#7a4a21")


# ---- buttons and switches


def tactile(c, dark, p):
    for x in (-0.6, 9.9):
        for y in (2.4, 8.2):
            c.fill(box(x, y, 2.7, 1.3, 0.2), METAL)
            c.line(box(x, y, 2.7, 1.3, 0.2), EDGE, p)
    dark_body(c, box(0, 0, 12, 12, 0.8), p, dark)
    for x in (1.5, 10.5):
        for y in (1.5, 10.5):
            c.fill(ring(x, y, 0.55), "#59616a")
    body(c, ring(6, 6, 3.6), "#d8472f", p)
    c.line(ring(6, 6, 2.7), "#ffffff", 1.2 * p, 0.35)


def panel_button(c, dark, p):
    """From the side: cap, collar, thread, nut, two lugs."""
    for x in (5.4, 11):
        body(c, box(x, 25, 1.8, 5, 0.3), GOLD, p)
    body(c, box(4.2, 0.3, 9.8, 4, 1.4), "#d8472f", p)
    dark_body(c, box(0.2, 3.6, 17.8, 3, 0.8), p, dark)
    dark_body(c, box(2.2, 6.6, 13.8, 19, 0.4), p, dark)
    for y in range(8, 19, 2):
        c.line(poly([(2.2, y), (16, y + 0.5)], False), BLACK_EDGE, 1.1 * p)
    body(c, box(0.9, 11, 16.4, 4, 0.4), "#9aa3ad", p, EDGE)


def slide_switch(c, dark, p):
    for x in (3.4, 5.9, 8.4):
        body(c, box(x - 0.45, 9, 0.9, 4.6, 0.1), METAL, p, EDGE)
    dark_body(c, box(2.6, 0.3, 3.2, 4.6, 0.3), p, dark, "#3d444d")
    for x in (3.5, 4.2, 4.9):
        c.line(poly([(x, 1), (x, 3.6)], False), "#aab4be", p)
    body(c, box(0.2, 4, 11.4, 5.6, 0.3), METAL, p, EDGE)
    c.fill(box(2, 4, 7.8, 0.9), EDGE)
    shine(c, 0.9, 6.5, 10, 0.5, 0.6)


def toggle(c, dark, p):
    for x in (3, 6.6, 10.2):
        body(c, box(x - 0.9, 24, 1.8, 5.5, 0.3), GOLD, p)
    body(c, poly([(5.7, 11), (8.6, 0.9), (11, 1.6), (7.7, 11)]), METAL, p, EDGE)
    body(c, ring(9.8, 1.9, 1.6), METAL, p, EDGE)
    body(c, box(3.9, 7.4, 5.4, 7, 0.3), "#aab1b9", p, EDGE)
    for y in (8.6, 9.8):
        c.line(poly([(3.9, y), (9.3, y + 0.3)], False), EDGE, p)
    body(c, box(2.2, 10.9, 8.8, 2.3, 0.4), "#dfe4ea", p, EDGE)
    body(c, box(0.3, 14, 12.6, 10.4, 0.5), "#2b62b8", p)
    c.fill(box(0.3, 13.6, 12.6, 1.9, 0.3), METAL)


def rocker(c, dark, p):
    """From the front: a frame and a key with I and O on it."""
    dark_body(c, box(0.3, 0.3, 21, 15, 1.3), p, dark)
    c.fill(box(2.2, 2.2, 17.2, 11.2, 0.6), "#0f1215")
    c.fill(box(2.6, 2.6, 8.2, 10.4, 0.4), "#d8472f")
    c.fill(box(10.8, 2.6, 8.2, 10.4, 0.4), "#b5351f")
    c.line(poly([(6.7, 5.4), (6.7, 10.2)], False), "#ffffff", 0.9, flat=True)
    c.line(ring(14.9, 7.8, 2.1), "#ffffff", 0.9)


# ---- sound


def piezo(c, dark, p):
    """A black can of 12 mm with a hole, its plus, and two legs."""
    legs(c, (3.4, 9), 9.5, (15, 13.5), p, 0.7)
    shape = [("m", (0.3, 3)), ("l", (0.3, 9)), ("c", (0.3, 11.6, 12.1, 11.6, 12.1, 9)), ("l", (12.1, 3)), ("h", ())]
    dark_body(c, shape, p, dark)
    dark_body(c, oval(6.2, 3, 5.9, 2.6), p, dark, "#3d444d")
    c.fill(oval(6.2, 3, 1.4, 0.65), "#090b0d")
    c.text(2.9, 3.9, "+", 2.6, "#dfe4ea")


def speaker(c, dark, p):
    dark_body(c, ring(20, 20, 19.6), p, dark)
    for n in range(4):
        a = math.pi / 4 + n * math.pi / 2
        c.fill(ring(20 + 17.9 * math.cos(a), 20 + 17.9 * math.sin(a), 0.9), "#aab4be")
    c.fill(ring(20, 20, 16), "#15181c")
    c.fill(ring(20, 20, 14.3), "#4a5057")
    c.line(ring(20, 20, 11.5), "#3a4047", 1.6 * p)
    c.fill(ring(20, 20, 6.4), "#7c8590")
    c.fill(oval(17.8, 17.4, 2.2, 1.5), "#ffffff", 0.35)


# ---- power


def coin(c, dark, p, says=""):
    """20 mm, its plus side up, which has the words on it."""
    body(c, ring(10, 10, 9.8), METAL, p, EDGE)
    c.fill(ring(10, 10, 8.6), "#dde1e6")
    c.line(ring(10, 10, 8.6), "#a3abb4", p)
    c.text(10, 8, "+", 6.2, "#59616a")
    c.text(10, 13.4, says, 2.9, "#59616a")


def coin_holder(c, dark, p):
    """The cell is half in, so it is seen to be what holds one: a low black cup of 28.6 x 16 mm, its two contacts, and the clip over the cell."""
    for x in (-1.5, 27.1):
        body(c, box(x, 19.4, 3, 4, 0.3), GOLD, p)
    dark_body(c, box(0, 12.3, 28.6, 16, 2), p, dark)
    body(c, ring(14.3, 10.3, 10), METAL, p, EDGE)
    c.fill(ring(14.3, 10.3, 8.8), "#dde1e6")
    c.line(ring(14.3, 10.3, 8.8), "#a3abb4", p)
    c.text(14.3, 10, "+", 6.2, "#59616a")
    dark_body(c, [("m", (0, 16.5)), ("l", (3.6, 16.5)), ("c", (7, 23.6, 21.6, 23.6, 25, 16.5)), ("l", (28.6, 16.5)), ("l", (28.6, 26.3)), ("c", (28.6, 27.4, 27.7, 28.3, 26.6, 28.3)), ("l", (2, 28.3)), ("c", (0.9, 28.3, 0, 27.4, 0, 26.3)), ("h", ())], p, dark, "#3d444d")
    body(c, box(11.5, 16, 5.6, 10, 0.9), GOLD, p)
    c.fill(ring(14.3, 18.2, 0.9), "#8a6420")


CELLS = {"aa": (50.5, 14.5), "aaa": (44.5, 10.5)}  # mm long and thick


def _cell(c, p, x, y, long, thick, flip=False):
    shape = box(x, y, long, thick, 1.3)
    c.fill(shape, "#2f8f55")
    with c.inside(shape):
        c.fill(box(x + (0 if flip else long * 0.76), y, long * 0.24, thick), GOLD)
        c.fill(box(x, y + thick * 0.14, long, thick * 0.16), "#ffffff", 0.3)
    c.line(shape, "#1c5a35", 1.1 * p)
    c.text(x + long * (0.12 if flip else 0.88), y + thick * 0.72, "+", thick * 0.72, "#4b3710")


def cells(c, dark, p, cell="aa", many=1):
    long, thick = CELLS[cell]
    for n in range(many):
        y = n * (thick + 1.6)
        body(c, box(long - 1.6, y + thick * 0.32, 1.6, thick * 0.36, 0.4), METAL, p, EDGE)
        _cell(c, p, 0, y, long - 1.2, thick)


def cell_box(c, dark, p, cell="aa", many=2):
    """An open black tray with its cells in it, every other one the other way round, and two bare wires."""
    long, thick = CELLS[cell]
    wide, tall = long + 7, many * (thick + 0.9) + 1.4
    for y, color in ((tall * 0.36, "#e0382b"), (tall * 0.64, "#59626d" if dark else "#16191d")):
        c.line([("m", (wide, y)), ("c", (wide + 6, y, wide + 4, y + 5, wide + 10, y + 5))], color, 1.5)
        c.line(poly([(wide + 10, y + 5), (wide + 13, y + 5)], False), COPPER, 0.9, flat=True)
    dark_body(c, box(0, 0, wide, tall, 1.6), p, dark)
    for n in range(many):
        y, flip = 1.2 + n * (thick + 0.9), n % 2
        for k in range(3):
            x = 1.2 + k * 0.9 if not flip else wide - 1.2 - k * 0.9
            c.line(poly([(x, y + 1.4), (x + (0.5 if not flip else -0.5), y + thick - 1.4)], False), METAL, 1.6 * p)
        _cell(c, p, 3.6, y, long - 0.4, thick, flip)


def pouch(c, dark, p):
    """A flat lithium battery in its silver bag, with two wires to a small white plug."""
    for y, color, edge in ((10.5, "#e0382b", "#8f1d14"), (14.5, "#59626d" if dark else "#23282f", "#97a3b1" if dark else "#050608")):
        way = [("m", (36, y)), ("c", (43, y, 41, y + 5, 48, y + 1.5))]
        c.line(way, edge, 1.5)
        c.line(way, color, 1.0)
    body(c, box(0.3, 0.3, 36, 24.4, 1.2), "#cdd3d9", p, "#7f8993")
    c.fill(box(32.6, 0.9, 3.1, 23.2, 0.4), "#e2a33c")
    shine(c, 2.4, 2.6, 27, 1.8, 0.5)
    c.text(17, 15.4, "3.7 V", 6.2, "#2b3138")
    body(c, box(48, 9.4, 6.4, 7.8, 0.5), "#f4f1e8", p, "#a4adb6")
    for y in (10.9, 14.1):
        c.fill(box(51, y, 2.4, 1.3, 0.1), "#8b949e")


def nine_volt(c, dark, p):
    body(c, ring(8, 2.2, 2.9), METAL, p, EDGE)
    c.fill(box(4.7, 2.4, 6.6, 3), METAL)
    for x in (16.2, 18.9, 21.6):
        body(c, box(x, 0.4, 2.7, 4, 0.6), METAL, p, EDGE)
    shape = box(0.3, 4, 26, 45, 1.8)
    c.fill(shape, "#2f8f55")
    with c.inside(shape):
        c.fill(box(0, 4, 27, 12), GOLD)
        shine(c, 2.2, 6, 2, 40, 0.28)
    c.line(shape, "#1c5a35", 1.1 * p)
    c.text(13.4, 34.5, "9 V", 8.2, "#ffffff")
    c.text(8, 12.8, "+", 7, "#4b3710")
    c.text(18.9, 12.4, "−", 7, "#4b3710")


def nine_volt_clip(c, dark, p):
    """29 x 13.5 mm, its two snaps 12.9 apart, and two bare wires."""
    for y, color in ((5.4, "#e0382b"), (8.4, "#59626d" if dark else "#16191d")):
        c.line([("m", (28, y)), ("c", (41, y, 37, y + 8, 50, y + 8))], color, 1.5)
        c.line(poly([(50, y + 8), (54, y + 8)], False), COPPER, 0.9, flat=True)
    dark_body(c, box(0, 0, 29, 13.5, 4), p, dark)
    body(c, ring(7.4, 6.75, 4), METAL, p, EDGE)
    c.fill(ring(7.4, 6.75, 2.2), "#3d444d")
    body(c, poly([(20.3 + 4.4 * math.cos(math.pi / 6 + n * math.pi / 3), 6.75 + 4.4 * math.sin(math.pi / 6 + n * math.pi / 3)) for n in range(6)]), METAL, p, EDGE)
    c.fill(ring(20.3, 6.75, 2.5), "#3d444d")


def usb_cable(c, dark, p, ends=("a", "c")):
    """Its two plugs are how somebody finds it in a drawer, so they are the big thing."""
    ink, sleeve = ("#6b7582", "#59626d") if dark else ("#2b3036", "#16191d")
    c.line([("m", (30, 9)), ("c", (52, 9, 46, 36, 30, 33)), ("c", (12, 29, 30, 19, 50, 25)), ("c", (64, 29, 60, 9, 76, 9))], ink, 3.4)
    for end, x, way in ((ends[0], 30, -1), (ends[1], 76, 1)):
        at = lambda a, w, h: box(x + way * a - (w if way < 0 else 0), 9 - h / 2, w, h, 0.6)  # noqa: E731
        long, tall = {"a": (12.5, 12), "c": (7.5, 8.4), "micro": (6, 6.9), "mini": (7.5, 7.5)}[end]
        plug = at(16, long, tall)
        if end == "c":
            plug = box(x + way * 16 - (long if way < 0 else 0), 9 - 2.6, long, 5.2, 1.6)
        body(c, plug, METAL, p, EDGE)
        if end == "a":
            for y in (5.6, 10.4):
                c.fill(box(x + way * (16 + 5.5) - (2.6 if way < 0 else 0), y, 2.6, 2, 0.2), "#3d444d")
        elif end == "micro":
            c.fill(poly([(x + way * 16, 9 + 3.45), (x + way * 22, 9 + 3.45), (x + way * 22, 9 + 1.9)]), "#8f98a3")
        c.fill(at(0, 16, max(tall + 2, 9)), sleeve)
        c.line(at(0, 16, max(tall + 2, 9)), "#97a3b1" if dark else "#000000", p)
        c.fill(box(x + way * 3 - (10 if way < 0 else 0), 9 - max(tall + 2, 9) / 2 + 1.3, 10, 1.4, 0.7), "#ffffff", 0.18)


def barrel_jack(c, dark, p):
    for x in (3, 9.5):
        body(c, box(x, 10.5, 1.8, 4.5, 0.2), METAL, p, EDGE)
    dark_body(c, box(0.3, 1.8, 11, 9.2, 0.5), p, dark)
    dark_body(c, box(10.4, 0.3, 3.9, 10.8, 0.8), p, dark)
    c.fill(box(12.6, 2.2, 1.9, 7, 0.5), "#0b0d10")
    c.line(poly([(12.3, 5.7), (15.4, 5.7)], False), METAL, 1.9)
    shine(c, 1.5, 3, 7.5, 0.9, 0.2)


# ---- connectors


def screw_terminal(c, dark, p, many=2, mm=5.08):
    w = many * mm
    for n in range(many):
        body(c, box((n + 0.5) * mm - 0.5, 9.5, 1, 4.6, 0.2), METAL, p, EDGE)
    body(c, box(0.2, 0.3, w, 10, 0.4), "#2f9e57", p)
    c.fill(box(0.2, 5.5, w, 0.4), "#000000", 0.18)
    for n in range(many):
        x = (n + 0.5) * mm + 0.2
        body(c, ring(x, 2.95, 1.75), METAL, p, EDGE)
        c.line(poly([(x - 1.15, 3.9), (x + 1.15, 2)], False), "#59616a", 0.55, flat=True)
        c.fill(box(x - 1.65, 6.4, 3.3, 3, 0.2), "#14301f")
        c.fill(box(x - 1.2, 8, 2.4, 0.7), METAL)


def jst(c, dark, p, many=2):
    """The plug with its wires and the socket it goes into."""
    w = 2 * many + 1.9
    for n in range(many):
        x = 1.95 + 2 * n
        for color, wide in ((("#8f1d14", 1.4), ("#e0382b", 1)) if n == 0 else (("#97a3b1" if dark else "#050608", 1.4), ("#23282f", 1))):
            c.line(poly([(x, -9), (x, 0)], False), color, wide, flat=True)
    body(c, box(0.3, -1, w, 6.6, 0.4), "#f4f1e8", p, "#a4adb6")
    for n in range(many):
        c.fill(box(1.5 + 2 * n, 1, 0.9, 2.4, 0.1), "#8b949e")
    left = w + 3.4
    for n in range(many):
        c.line(poly([(left + 1.95 + 2 * n, 5), (left + 1.95 + 2 * n, 9)], False), EDGE, 0.7, flat=True)
    body(c, box(left + 0.3, -1, w, 6.6, 0.3), "#f4f1e8", p, "#a4adb6")
    c.fill(box(left + 1, -1, w - 1.4, 4.4), "#c9c4b4")
    for n in range(many):
        c.line(poly([(left + 1.95 + 2 * n, -0.4), (left + 1.95 + 2 * n, 3.4)], False), GOLD, 0.6, flat=True)


def pin_header(c, dark, p, many=12):
    """A strip that breaks at each notch. Only its first dozen, with a broken end."""
    for n in range(many):
        x = 1.5 + 2.54 * n
        c.line(poly([(x, 0.3), (x, 11.8)], False), "#8a6420", 0.64 + 1.1 * p, flat=True)
        c.line(poly([(x, 0.3), (x, 11.8)], False), "#dcb768", 0.64, flat=True)
    for n in range(many):
        x = 0.35 + 2.54 * n
        dark_body(c, poly([(x + 0.3, 6), (x + 2, 6), (x + 2.3, 6.5), (x + 2.3, 8), (x + 2, 8.5), (x + 0.3, 8.5), (x, 8), (x, 6.5)]), p, dark)


def female_header(c, dark, p, many=12):
    for n in range(many):
        c.line(poly([(1.5 + 2.54 * n, 8), (1.5 + 2.54 * n, 12)], False), METAL, 0.64, flat=True)
    dark_body(c, box(0.2, 0.3, 2.54 * many, 8.5, 0.2), p, dark)
    for n in range(many):
        c.fill(box(0.95 + 2.54 * n, 1.1, 1.1, 2.8, 0.1), "#aab4be")
        c.fill(box(1.15 + 2.54 * n, 1.3, 0.7, 2.4), "#07090b")


def jumper_wires(c, dark, p, many=4, ends=("pin", "pin")):
    for n, color in enumerate(("red", "yellow", "green", "blue")[:many]):
        core, edge = part_face.wire_colors(color)
        y = 3 + n * 6.4
        path = [("m", (18, y)), ("c", (34, y - 5, 46, y + 6, 62, y))]
        c.line(path, edge, 2.4)
        c.line(path, core, 2.4 - 2.2 * p)
        for (x, way), end in zip(((18, -1), (62, 1)), ends):
            if end == "pin":
                c.line(poly([(x + way * 12, y), (x + way * 18, y)], False), "#8a6420", 0.8 + p, flat=True)
                c.line(poly([(x + way * 12, y), (x + way * 18, y)], False), "#dcb768", 0.8, flat=True)
            dark_body(c, box(min(x, x + way * 13), y - 1.5, 13, 3, 0.3), p, dark)


def small_cable(c, dark, p):
    for n, color in enumerate(("black", "red", "blue", "yellow")):
        core, edge = part_face.wire_colors(color)
        edge = "#97a3b1" if dark and color == "black" else edge
        y = 4 + n * 1.25
        path = [("m", (5, y)), ("c", (16, y, 18, y + 11, 29, y + 11)), ("c", (40, y + 11, 42, y, 53, y))]
        c.line(path, edge, 1.25)
        c.line(path, core, 1.25 - 1.3 * p)
    for x, way in ((5, -1), (53, 1)):
        body(c, box(min(x, x + way * 4.6), 2.5, 4.6, 6.8, 0.4), "#f4f1e8", p, "#8b949e")
        c.fill(box(x + way * 4.6 - (1 if way > 0 else 0), 3.5, 1, 4.8, 0.2), "#8b949e")


def perfboard(c, dark, p):
    body(c, box(0.3, 0.3, 70, 50, 1.4), "#2b8a58", p, holes=[ring(x, y, 1.6) for x in (3.4, 67.2) for y in (3.4, 47.2)])
    for i in range(20):
        for j in range(14):
            x, y = 11.2 + 2.54 * i, 8.7 + 2.54 * j
            c.fill(ring(x, y, 0.98), "#d9b25c")
            c.fill(ring(x, y, 0.45), "#123524")


# ---- wire, solder and what goes with it


def hookup(c, dark, p, color="red"):
    """On its little spool, with a stripped end."""
    core, edge = part_face.wire_colors(color)
    edge = "#97a3b1" if dark and color == "black" else edge
    flange, rim = "#dfe4ea", "#8b949e"
    body(c, box(0.3, 0.3, 5, 52, 2), flange, p, rim)
    body(c, box(33, 0.3, 5, 52, 2), flange, p, rim)
    c.fill(box(5.3, 5, 27.7, 42.6), core)
    for n in range(1, 17):
        c.line(poly([(5.3, 5 + n * 2.5), (33, 5 + n * 2.5 - 1)], False), edge, 1.1 * p)
    c.line(poly([(5.3, 5), (33, 5)], False), edge, 1.1 * p)
    c.line(poly([(5.3, 47.6), (33, 47.6)], False), edge, 1.1 * p)
    for ink, wide in ((edge, 2.6), (core, 2.6 - 2.2 * p)):
        c.line([("m", (30, 42)), ("c", (44, 44, 40, 24, 56, 25))], ink, wide)
    c.line(poly([(56.6, 25), (63, 25.4)], False), COPPER, 1.4, flat=True)


def solder(c, dark, p):
    """A roll of 100 g, 63 mm across and 65 wide: wound with thin bright wire, and its end standing out."""
    body(c, box(0, 0, 6, 63, 2.4), "#3b73c4", p)
    body(c, box(59, 0, 6, 63, 2.4), "#3b73c4", p)
    c.fill(box(6, 6, 53, 51), "#c6ccd3")
    for n in range(26):
        c.line(poly([(6, 7.4 + n * 1.96), (59, 6.6 + n * 1.96)], False), "#8d959e", 0.9 * p)
    c.fill(box(14, 6, 7, 51), "#ffffff", 0.3)
    for y in (6, 57):
        c.line(poly([(6, y), (59, y)], False), EDGE, p)
    end = [("m", (57, 50)), ("c", (76, 53, 68, 20, 80, 20)), ("c", (90, 20, 88, 34, 79, 33))]
    c.line(end, EDGE, 2.4)
    c.line(end, "#dfe4ea", 2.4 - 2.2 * p)


def solder_wick(c, dark, p):
    body(c, ring(17, 17, 16.6), "#eceff2", p, "#8b949e", holes=[ring(17, 17, 2.4)])
    c.line(ring(17, 17, 13.4), "#b8743a", 3.4)
    c.line(ring(17, 17, 12.5), COPPER, 1.2)
    body(c, ring(17, 17, 6.4), "#3b73c4", p, holes=[ring(17, 17, 2.4)])
    band = poly([(22, 30.8), (48, 30.8), (48, 33.6), (17, 33.6)])
    body(c, band, COPPER, p, "#8a5220")
    for n in range(10):
        x = 22 + n * 2.6
        c.line(poly([(x, 30.9), (x + 2.6, 33.5)], False), "#8a5220", 0.9 * p)
        c.line(poly([(x + 2.6, 30.9), (x, 33.5)], False), "#8a5220", 0.9 * p)


def flux_pen(c, dark, p):
    body(c, box(0.3, 2, 26, 11, 2), "#d8472f", p)
    c.fill(box(5, 0.6, 17, 2.2, 0.8), "#b5351f")
    body(c, box(26, 1, 76, 13, 2.4), "#f4f5f7", p, "#8b949e")
    c.fill(box(42, 1.6, 40, 11.8), "#e8b53c")
    c.text(62, 10.2, "FLUX", 7.2, "#3a2c10")
    shine(c, 28, 2.8, 71, 1.6, 0.7)


def shrink(c, dark, p):
    for n, (color, edge, tall) in enumerate((("#2b3036", "#7c8798" if dark else "#0c0e11", 8), ("#d8472f", "#8f1d14", 6), ("#3b73c4", "#1d4684", 4.4))):
        y = (5, 14.4, 22)[n]
        body(c, box(0.4, y - tall / 2, 46, tall, 0.5), color, p, edge)
        shine(c, 2.5, y - tall * 0.33, 41, tall * 0.16, 0.35)
        body(c, oval(46.4, y, tall * 0.24, tall / 2), mix(color, "#ffffff", 0.25), p, edge)
        c.fill(oval(46.4, y, tall * 0.14, tall * 0.34), "#0b0d10")


def foam_tape(c, dark, p):
    """White foam with a green liner that comes off: what tells it from sticky tape."""
    body(c, ring(24, 24, 23.6), "#4fae74", p, "#2b7248", holes=[ring(24, 24, 12)])
    c.fill([*ring(24, 24, 21.8), *ring(24, 24, 12)], "#f1f2f0", holes=True)
    for r in (20, 18, 16):
        c.line(ring(24, 24, r), "#4fae74", 1.2 * p)
    body(c, ring(24, 24, 13.6), "#c9a679", p, "#94703f", holes=[ring(24, 24, 11.6)])
    body(c, poly([(24, 44.4), (62, 44.4), (62, 47.6), (24, 47.6)]), "#f1f2f0", p, "#8b949e")
    c.fill(poly([(24, 46.5), (52, 46.5), (52, 47.7), (24, 47.7)]), "#4fae74")
    c.line([("m", (52, 47.2)), ("c", (57, 47.6, 60, 50, 61, 53.5))], "#4fae74", 1.3)


def tape(c, dark, p, color="#2b3036"):
    edge = "#7c8798" if dark and color == "#2b3036" else mix(color, "#000000", 0.35)
    body(c, ring(24, 24, 23.6), color, p, edge, holes=[ring(24, 24, 14)])
    for r in (21, 18.4):
        c.line(ring(24, 24, r), edge, p, 0.6)
    body(c, ring(24, 24, 15.4), "#c9a679", p, "#94703f", holes=[ring(24, 24, 13.4)])
    body(c, poly([(24, 44.6), (54, 44.6), (54, 47.6), (24, 47.6)]), color, p, edge)


def zip_ties(c, dark, p):
    """One open and one closed round a bundle."""
    ink, edge = ("#eceff2", "#8b949e") if dark else ("#f4f5f7", "#8b949e")
    c.line([("m", (8, 5)), ("c", (40, 1, 70, 9, 98, 4))], edge, 3 + 2 * p)
    c.line([("m", (8, 5)), ("c", (40, 1, 70, 9, 98, 4))], ink, 3)
    for n in range(14):
        x = 20 + n * 4
        y = 5 - 2.2 * math.sin((x - 8) / 90 * 2 * math.pi) * 0.55
        c.line(poly([(x, y - 1), (x, y + 1)], False), edge, 0.9 * p)
    body(c, box(1, 1.6, 8, 7, 1), ink, p, edge)
    c.fill(box(3.4, 3.6, 3, 3, 0.3), "#3d444d")
    c.line(ring(30, 26, 11), edge, 3 + 2 * p)
    c.line(ring(30, 26, 11), ink, 3)
    body(c, box(38, 20.4, 7.4, 8, 1), ink, p, edge)
    c.line([("m", (44, 23)), ("c", (56, 21, 64, 27, 80, 24))], edge, 3 + 2 * p)
    c.line([("m", (44, 23)), ("c", (56, 21, 64, 27, 80, 24))], ink, 3)


# ---- screws and what is pressed in


def screws(c, dark, p, many=4):
    """As many as there are, and of four the last one from above, where the tip of a screwdriver goes in."""
    for n in range(min(many, 3)):
        x = 2.5 + n * 6.6
        body(c, poly([(x - 1.25, 2), (x + 1.25, 2), (x + 1.25, 11.4), (x + 0.7, 12.2), (x - 0.7, 12.2), (x - 1.25, 11.4)]), "#aab1b9", p, EDGE)
        for k in range(8):
            c.line(poly([(x - 1.25, 4 + k), (x + 1.25, 3.5 + k)], False), EDGE, p)
        body(c, [("m", (x - 2.5, 2.3)), ("c", (x - 2.5, -0.5, x + 2.5, -0.5, x + 2.5, 2.3)), ("h", ())], METAL, p, EDGE)
    if many > 3:
        body(c, ring(22.9, 9.6, 2.5), METAL, p, EDGE)
        for a, b in (((21.55, 9.6), (24.25, 9.6)), ((22.9, 8.25), (22.9, 10.95))):
            c.line(poly([a, b], False), "#3d444d", 0.62, flat=True)


def inserts(c, dark, p):
    for x0 in (0.3, 6.6):
        for y, tall, wide in ((1.4, 1.9, 4.6), (3.3, 0.6, 3.7), (3.9, 1.9, 4.6)):
            shape = box(x0 + (4.6 - wide) / 2, y, wide, tall, 0.15)
            c.fill(shape, "#d9ae54" if wide > 4 else "#a67c2c")
            if wide > 4:
                with c.inside(shape):
                    for k in range(-2, 9):
                        c.line(poly([(x0 + k * 0.75, y), (x0 + k * 0.75 + 1, y + tall)], False), "#7d5a17", p)
                c.line(shape, "#7d5a17", p)
        c.fill(oval(x0 + 2.3, 1.4, 2.3, 0.75), "#ecc978")
        c.line(oval(x0 + 2.3, 1.4, 2.3, 0.75), "#7d5a17", p)
        c.fill(oval(x0 + 2.3, 1.4, 1.35, 0.42), "#3a2c10")


def nuts(c, dark, p):
    for x, y in ((3.3, 3.2), (9.9, 4.2)):
        shape = poly([(x + 3.15 * math.cos(n * math.pi / 3), y + 3.15 * math.sin(n * math.pi / 3)) for n in range(6)])
        body(c, shape, METAL, p, EDGE, holes=[ring(x, y, 1.5)])
        c.line(ring(x, y, 2.45), "#eef1f4", p)


def standoffs(c, dark, p):
    for x, tall in ((3, 12), (10.4, 12)):
        for k in range(1):
            c.fill(box(x - 1.25, tall, 2.5, 5.6, 0.3), "#b9893a")
            for n in range(5):
                c.line(poly([(x - 1.25, tall + 1 + n), (x + 1.25, tall + 0.6 + n)], False), "#7d5a17", p)
        body(c, box(x - 2.6, 0.9, 5.2, tall, 0.2), "#d9ae54", p, "#7d5a17")
        c.fill(box(x - 1.1, 0.9, 2.2, tall), "#ecc978")
        c.line(poly([(x - 1.1, 0.9), (x - 1.1, tall + 0.9)], False), "#a67c2c", p)
        c.line(poly([(x + 1.1, 0.9), (x + 1.1, tall + 0.9)], False), "#a67c2c", p)


def magnets(c, dark, p):
    """Flat discs: a stack, and one by itself."""
    def disc(x, y, tall=3):
        shape = [("m", (x - 3, y)), ("l", (x - 3, y + tall)), ("c", (x - 3, y + tall + 1.5, x + 3, y + tall + 1.5, x + 3, y + tall)), ("l", (x + 3, y)), ("h", ())]
        body(c, shape, "#a5adb6", p, EDGE)
        shine(c, x - 2.4, y + 0.9, 0.7, tall - 0.4, 0.6)
        body(c, oval(x, y, 3, 1.1), "#e3e7eb", p, EDGE)
    for y in (7.4, 4.4, 1.4):
        disc(3.3, y)
    disc(11.4, 7.4)


# ---- motors and boards nobody describes


def dc_motor(c, dark, p):
    for y, color in ((7, "#e0382b"), (13.4, "#2f7fe0")):
        c.line([("m", (26, y)), ("c", (34, y, 34, y + 5, 42, y + 5))], color, 1.4)
    c.fill(box(-8.5, 9.2, 10, 2, 0.3), METAL)
    c.line(box(-8.5, 9.2, 10, 2, 0.3), EDGE, p)
    body(c, box(-1.4, 7, 3, 6.4, 0.5), METAL, p, EDGE)
    shape = box(0.9, 0.3, 21, 20, 2)
    body(c, shape, METAL, p, EDGE)
    c.fill(box(3, 2.4, 17, 3, 1.2), "#ffffff", 0.55)
    c.fill(box(3, 15, 17, 3.4, 1.2), "#000000", 0.12)
    body(c, box(21, 1, 5.4, 18.6, 1.2), "#f4f5f7", p, "#8b949e")


def stepper(c, dark, p):
    """28 mm, silver, with an ear at each side, its shaft off the middle and five colored wires out of a blue box."""
    for n, color in enumerate(("blue", "pink", "yellow", "orange", "red")):
        core, edge = part_face.wire_colors(color)
        x = 17.3 + n * 1.5
        c.line([("m", (x, 30)), ("c", (x, 36, x + 8, 36, x + 14, 36 + n * 1.5))], core, 1.3)
    body(c, box(13.4, 25, 14.6, 7, 0.7), "#3b73c4", p)
    body(c, box(0.3, 11.2, 41, 7.4, 3.5), "#b4bbc3", p, EDGE, holes=[ring(x, 14.9, 2.1) for x in (3.9, 37.7)])
    body(c, ring(20.8, 14.9, 14), METAL, p, EDGE)
    c.line(ring(20.8, 14.9, 11.8), "#a3abb4", p)
    body(c, ring(20.8, 7.2, 4.4), "#a9b1ba", p, EDGE)
    body(c, ring(20.8, 7.2, 2.5), GOLD, p)
    c.fill(box(18, 6.1, 1.1, 2.2), "#a9b1ba")
    c.fill(box(22.5, 6.1, 1.1, 2.2), "#a9b1ba")


def light_strip(c, dark, p):
    """A roll with its end lying out, and the lights on it."""
    edge = "#8b949e"
    for r in (25, 21.5, 18, 14.5):
        c.line(ring(25.5, 26, r), edge, 2.2 + 2 * p)
        c.line(ring(25.5, 26, r), "#f4f5f7", 2.2)
    for n in range(16):
        a = n * math.pi / 8
        c.fill(ring(25.5 + 25 * math.cos(a), 26 + 25 * math.sin(a), 1.2), "#f3c552")
    body(c, box(25, 46.4, 62, 9.6, 0.5), "#f4f5f7", p, edge)
    for n in range(4):
        x = 30 + n * 15
        body(c, box(x, 48.7, 5, 5, 0.5), "#dfe4ea", p, edge)
        c.fill(ring(x + 2.5, 51.2, 1.8), "#f3c552")
        for y in (47.9, 50.6, 53.3):
            c.fill(box(x + 8.4, y, 2.4, 1.5), "#c9853f")


def relay(c, dark, p):
    body(c, box(0.3, 0.3, 50, 26, 1), "#1f49a5", p, "#7f9be0" if dark else None, holes=[ring(x, y, 1.5) for x in (3, 47.5) for y in (3, 23.5)])
    body(c, box(16.5, 5.4, 19, 15.6, 0.6), "#2f7fe0", p)
    for y in (9, 11.5, 14):
        c.fill(box(20, y, 12, 0.9), "#ffffff", 0.75)
    with c.moved(0, -1, 1, 0, 38.4, 21.2):
        screw_terminal(c, dark, p, 3)
    for y in (10.5, 13, 15.5):
        c.fill(box(-3.4, y - 0.35, 6, 0.7), "#dcb768")
    dark_body(c, box(1.4, 9.2, 2.5, 7.7, 0.2), p, dark)
    c.fill(box(8, 6, 2.6, 1.6, 0.2), "#e0382b")
    c.fill(box(8, 19, 2.6, 1.6, 0.2), "#35b56a")
    c.fill(box(8.4, 10.8, 4.4, 4.6, 0.2), "#14171b")


# ---- tools


def iron(c, dark, p):
    c.line([("m", (6, 12)), ("c", (-14, 12, -10, 34, 12, 32)), ("c", (30, 30, 40, 34, 52, 33))], "#6b7582" if dark else "#2b3036", 4)
    body(c, box(4, 3, 62, 18, 8), "#3b73c4", p)
    shine(c, 11, 5.6, 46, 2.6, 0.35)
    dark_body(c, box(64, 1.4, 9, 21, 2), p, dark)
    body(c, box(73, 7.4, 62, 9.2, 1), METAL, p, EDGE)
    for x in (80, 86, 92):
        c.fill(ring(x, 12, 1.6), "#59616a")
    body(c, poly([(135, 8.6), (147, 8.6), (164, 11.3), (164, 12.7), (147, 15.4), (135, 15.4)]), "#b57a3c", p, "#6e4215")


def driver(c, dark, p, flat=False):
    body(c, box(70, 8.4, 66, 3.6, 0.3), METAL, p, EDGE)
    if flat:
        body(c, poly([(136, 7.6), (146, 7.2), (148, 9.4), (148, 11), (146, 13.2), (136, 12.8)]), "#aab1b9", p, EDGE)
    else:
        body(c, poly([(136, 8.4), (144, 8.4), (150, 9.9), (150, 10.5), (144, 12), (136, 12)]), "#aab1b9", p, EDGE)
        c.line(poly([(138, 10.2), (149, 10.2)], False), "#3d444d", p * 1.3)
    shape = [("m", (4, 1.4)), ("l", (48, 1.4)), ("c", (56, 1.4, 56, 4.4, 63, 4.4)), ("l", (70, 4.4)), ("l", (70, 16)), ("l", (63, 16)), ("c", (56, 16, 56, 19, 48, 19)), ("l", (4, 19)), ("c", (-1, 19, -1, 1.4, 4, 1.4)), ("h", ())]
    body(c, shape, "#d8472f", p)
    for y in (6, 10.2, 14.4):
        c.line(poly([(8, y), (46, y)], False), "#9d2c18", 1.6)


def multimeter(c, dark, p):
    for x, color in ((26, "#59626d" if dark else "#16191d"), (44, "#d8472f")):
        c.line([("m", (x, 128)), ("c", (x, 150, 92, 150, 92, 118)), ("l", (92 + (6 if x == 44 else 0), 70))] if x == 44 else [("m", (x, 128)), ("c", (x, 158, 104, 158, 104, 118)), ("l", (110, 70))], color, 3)
    for x, color, edge in ((98, "#d8472f", "#8f1d14"), (110, "#2b3036", "#7c8798" if dark else "#0c0e11")):
        body(c, box(x - 3.4, 32, 6.8, 44, 2.6), color, p, edge)
        body(c, poly([(x - 1, 32), (x + 1, 32), (x + 0.3, 14), (x - 0.3, 14)]), METAL, p, EDGE)
    body(c, box(0.4, 0.4, 70, 132, 8), "#e9b52f", p, "#8f6c0d")
    dark_body(c, box(5, 5, 61, 122, 5), p, False)
    body(c, box(11, 11, 49, 28, 2), "#b9c8b4", p, "#59616a")
    c.text(36, 32.6, "3.30", 20, "#2b3036")
    c.fill(ring(35.4, 74, 19), "#59616a")
    for n in range(10):
        a = math.pi * (0.75 + n / 6)
        c.fill(ring(35.4 + 24 * math.cos(a), 74 + 24 * math.sin(a), 1.3), "#dfe4ea")
    c.fill(ring(35.4, 74, 15), "#15181c")
    with c.moved(0.819, -0.574, 0.574, 0.819, 35.4, 74):
        c.fill(box(-3, -15, 6, 30, 2), "#8f98a3")
        c.fill(box(-0.9, -14, 1.8, 9, 0.6), "#ffffff")
    for x, color in ((16, "#dfe4ea"), (35.4, "#15181c"), (54.6, "#d8472f")):
        c.fill(ring(x, 115, 5), "#dfe4ea")
        c.fill(ring(x, 115, 3.9), "#15181c" if color == "#dfe4ea" else color)
        c.fill(ring(x, 115, 1.9), "#000000")


# ---- what nurb knows by name and drew as a box with a word


def fan(c, dark, p):
    dark_body(c, box(0.3, 0.3, 30, 30, 2.4), p, dark)
    c.fill(ring(15.3, 15.3, 13.6), "#0f1215")
    for n in range(7):
        with c.moved(*spin(n * 360 / 7), 15.3, 15.3):
            c.fill([("m", (1, -4)), ("c", (-3, -8, -1, -12, 2, -13)), ("c", (5, -12.6, 7, -11.4, 8, -10)), ("c", (5, -9, 4, -7, 4.4, -3)), ("h", ())], "#59626d")
    body(c, ring(15.3, 15.3, 5), "#3d444d", p, "#7c8798")
    for x in (3, 27.6):
        for y in (3, 27.6):
            c.fill(ring(x, y, 1.5), "#aab4be")
    for x, color in ((25, "#e0382b"), (27, "#59626d" if dark else "#16191d")):
        c.line([("m", (x, 30)), ("c", (x, 35, x + 5, 34, x + 9, 36))], color, 1.1)


def door(c, dark, p):
    """Two white halves of 34 x 14 mm: the switch with its two white wires, and the magnet for the door."""
    for y in (5.4, 8.8):
        way = [("m", (1, y)), ("c", (-6, y, -6, y + 6, -14, y + 6))]
        c.line(way, "#8b949e", 1.5)
        c.line(way, "#f4f5f7", 1.5 - 2 * p)
    for y in (0, 18):
        body(c, box(0, y, 34, 14, 1.5), "#f4f5f7", p, "#8b949e")
        c.fill(box(8, y + 1.6, 18, 10.8, 1), "#dfe4ea")
        for x in (4, 30):
            body(c, ring(x, y + 7, 2.3), METAL, p, EDGE)
            c.line(poly([(x - 1.2, y + 7), (x + 1.2, y + 7)], False), "#59616a", 0.6)
            c.line(poly([(x, y + 5.8), (x, y + 8.2)], False), "#59616a", 0.6)


def pump(c, dark, p):
    """A small one that lies in the water: the slits where it comes in, the spout where it goes out, and its two wires."""
    for y, color in ((9, "#e0382b"), (13.5, "#59626d" if dark else "#16191d")):
        c.line([("m", (1, y)), ("c", (-8, y, -8, y + 7, -18, y + 7))], color, 1.6)
    body(c, box(33, -9, 8, 12, 1.2), "#efe9d6", p, "#a49b7c")
    c.fill(oval(37, -8.4, 2.7, 0.9), "#59616a")
    body(c, box(0, 0, 46, 23.5, 3.6), "#efe9d6", p, "#a49b7c")
    c.fill(box(2, 2.6, 42, 2.4, 1.2), "#ffffff", 0.75)
    c.fill(box(1, 17, 44, 5, 2), "#000000", 0.06)
    c.line(poly([(29, 0.4), (29, 23.1)], False), "#a49b7c", p)
    for y in (7, 10, 13, 16):
        c.fill(box(32, y, 11, 1.3, 0.6), "#59616a")


def gear_motor(c, dark, p):
    """Its gears in brass, 12 mm wide, its motor in steel, and the shaft that the wheel goes onto."""
    for n, color in enumerate(("red", "black", "yellow", "green", "blue", "white")):
        core, edge = part_face.wire_colors(color)
        y = 2.2 + n * 1.5
        way = [("m", (28, y)), ("c", (34, y, 33, y + 3, 40, y + 3))]
        c.line(way, "#97a3b1" if dark and color == "black" else edge, 1.3)
        c.line(way, core, 1.3 - 1.4 * p)
    body(c, box(-10, 4.5, 11, 3, 0.4), METAL, p, EDGE)
    c.fill(box(-10, 4.5, 8, 1, 0.2), "#8f98a3")
    body(c, box(0, 0, 9, 12, 0.4), GOLD, p)
    for x in (2.4, 4.6, 6.8):
        c.fill(box(x - 0.7, 1.4, 1.4, 9.2, 0.2), "#8a6420")
    body(c, box(9, 0, 15, 12, 1), METAL, p, EDGE)
    c.fill(box(10.4, 1.5, 12.2, 2, 0.9), "#ffffff", 0.6)
    body(c, box(24, 0.5, 4.5, 11, 0.4), "#1f6b46", p)


def wheel(c, dark, p):
    """65 mm, with a rubber tire and a hole that is flat on one side."""
    dark_body(c, ring(32.5, 32.5, 32.3), p, dark)
    for n in range(36):
        a = n * math.pi / 18
        c.line(poly([(32.5 + r * math.cos(a), 32.5 + r * math.sin(a)) for r in (28.6, 31.4)], False), "#59616a", 1)
    body(c, ring(32.5, 32.5, 25), "#f4f5f7", p, "#8b949e")
    for n in range(5):
        a = math.pi * (0.4 * n - 0.5)
        body(c, ring(32.5 + 15 * math.cos(a), 32.5 + 15 * math.sin(a), 5.4), "#c8ced5", p, "#8b949e")
    body(c, ring(32.5, 32.5, 5), "#dfe4ea", p, "#8b949e")
    c.fill(ring(32.5, 32.5, 1.7), "#15181c")


def load_cell(c, dark, p):
    """A bar of aluminum, 75 mm long, with two screw holes at each end, the hole in its middle that lets it bend, and four thin wires."""
    for n, color in enumerate(("red", "black", "white", "green")):
        core, edge = part_face.wire_colors(color)
        y = 3.4 + n * 1.9
        way = [("m", (24, y)), ("c", (6, y, -4, y + 1, -14, y + 6))]
        c.line(way, "#97a3b1" if dark and color == "black" else edge, 1.4)
        c.line(way, core, 1.4 - 1.5 * p)
    body(c, box(0, 0, 75, 12.7, 0.6), METAL, p, EDGE, holes=[ring(x, 6.35, 1.9) for x in (5, 20, 55, 70)])
    c.fill(box(29, 3.2, 17, 6.3, 3.1), "#59616a")
    c.fill(box(27, -0.2, 21, 2.6, 0.5), "#f4f5f7")
    c.line(box(27, -0.2, 21, 2.6, 0.5), "#8b949e", p)


def servo(c, dark, p):
    """SG90 from the side: blue and see-through, its ears, a white arm on top and three wires."""
    for n, color in enumerate(("#7a4a21", "#e0382b", "#f08a24")):
        c.line([("m", (0.5, 24 + n * 1.5)), ("c", (-7, 24 + n * 1.5, -7, 31 + n * 1.5, -14, 31 + n * 1.5))], color, 1.5)
    body(c, box(-4.4, 12.2, 32.2, 2.7, 0.5), "#2f7fe0", p, "#1c4f94")
    body(c, box(0.3, 7.6, 22.8, 22.6, 0.9), "#3f8dea", p, "#1c4f94")
    body(c, box(0.3, 3.9, 14, 4.2, 1.2), "#2f7fe0", p, "#1c4f94")
    c.fill(box(1.6, 16.6, 20.2, 9, 0.5), "#dfe9f6", 0.9)
    shine(c, 1.6, 9, 20, 1.2, 0.35)
    body(c, box(5.1, 1.4, 3.2, 2.6, 0.2), "#f4f5f7", p, "#8b949e")
    body(c, box(3.2, -0.5, 20, 2.3, 1.1), "#f4f5f7", p, "#8b949e")


# ---- drawn in no certain size


def tube(c, dark, p):
    end = [("m", (4, 17)), ("c", (-2, 30, 14, 34, 30, 33))]
    for i in range(3):
        for color, width in ((GLASS_EDGE, 5.4), ("#e4edf4", 4.4)):
            c.line(oval(24, 20 - i * 3.2, 21, 9), color, width)
    for color, width in ((GLASS_EDGE, 5.4), ("#e4edf4", 4.4)):
        c.line(end, color, width)


def glass(c, dark, p):
    c.fill(poly([(4.2, 14), (37.8, 14), (35.6, 50), (6.4, 50)]), "#7cc4f2", 0.95)
    body = bend([(3.4, 4), (5.8, 52), (36.2, 52), (38.6, 4)], 3) + [("h", ())]
    c.fill(body, "#dfeaf3", 0.3)
    c.line(body, GLASS_EDGE, 1)


def saucer(c, dark, p):
    body = [("m", (2, 2)), ("l", (74, 2)), ("l", (69, 17)), ("c", (68.6, 18.2, 67.4, 19, 66, 19)), ("l", (10, 19)), ("c", (8.6, 19, 7.4, 18.2, 7, 17)), ("h", ())]
    c.fill(body, "#a9b7a2")
    c.fill(poly([(2, 2), (74, 2), (73, 5.2), (3, 5.2)]), "#bcc8b6")
    c.line(body, "#7f8e78", 0.8)


def charger(c, dark, p):
    for x in (8, 17.6):
        c.fill(box(x, 26, 2.4, 9, 0.4), "#aab4be")
    c.fill(box(1, 1, 26, 28, 4), "#eef1f4")
    c.line(box(1, 1, 26, 28, 4), "#a4adb6", 0.5)
    c.fill(box(8.5, 7.5, 11, 4.4, 0.6), "#59616a")


def power_bank(c, dark, p):
    c.fill(box(1, 1, 64, 34, 6), "#dfe4ea")
    c.line(box(1, 1, 64, 34, 6), "#a4adb6", 0.6)
    c.fill(box(58, 12, 3.4, 12, 0.7), "#59616a")
    for n in range(4):
        c.fill(ring(9 + n * 4, 28, 0.9), "#35b56a" if n < 3 else "#a4adb6")


def jar(c, dark, p):
    c.fill(box(3, 9, 36, 44, 5), "#dfeaf3", 0.35)
    c.line(box(3, 9, 36, 44, 5), GLASS_EDGE, 1)
    c.fill(box(5, 2, 32, 8, 1.5), "#b9c0c8")
    c.line(box(5, 2, 32, 8, 1.5), EDGE, 0.5)


def servo_arms(c, dark, p, many=3):
    """The three from the bag of a servo, black as in the steps: with one side, with two, and like a cross."""
    body, edge, hole = ("#59626d", "#97a3b1", "#23282e") if dark else ("#34393f", "#16191d", "#c3c9d0")
    for n, ends in enumerate(([(0, -19)], [(0, -15), (0, 15)], [(0, -15), (0, 15), (-9, 0), (9, 0)])[:many]):
        with c.moved(1, 0, 0, 1, (5, 18, 36)[n], 22):
            for color, more in ((edge, 0.5), (body, 0)):
                for x, y in ends:
                    c.line(poly([(0, 0), (x, y)], False), color, 4.2 + more)
                c.fill(ring(0, 0, 3.6 + more / 2), color)
            for x, y in ends:
                for k in (0.45, 0.65, 0.85):
                    c.fill(ring(x * k, y * k, 0.6), hole)
            c.fill(ring(0, 0, 1.3), hole)


def stripper(c, dark, p):
    for y, way in ((8, 1), (16, -1)):
        c.line([("m", (30, 12)), ("c", (22, y + way, 14, y - 3 * way, 3, y - 4 * way))], "#e0482b", 5)
        c.fill(poly([(29, 12 - 3.4 * way), (55, 12 - 2.6 * way), (57, 12 - 0.4 * way), (29, 12 - 0.2 * way)]), METAL)
        c.line(poly([(29, 12 - 3.4 * way), (55, 12 - 2.6 * way), (57, 12 - 0.4 * way), (29, 12 - 0.2 * way)]), EDGE, 0.3)
    for x in (38, 43, 48):
        c.fill(ring(x, 12, 1.1), "#2b3036")
    c.fill(ring(30, 12, 2.4), EDGE)


def cutter(c, dark, p):
    """Short jaws that meet in a flat edge, and no holes in them."""
    for way in (1, -1):
        c.line([("m", (30, 12)), ("c", (22, 12 + 5 * way, 14, 12 + 1 * way, 3, 12 + 9 * way))], "#434f60" if not dark else "#627187", 5)
        jaw = poly([(29, 12 - 5 * way), (37, 12 - 5 * way), (46, 12 - 0.3 * way), (29, 12 - 0.3 * way)])
        c.fill(jaw, METAL)
        c.line(jaw, EDGE, 0.5)
    c.fill(ring(30, 12, 2.4), EDGE)


def hex_key(c, dark, p):
    c.line([("m", (4, 24)), ("l", (4, 9)), ("c", (4, 5.5, 6.5, 4, 9, 4)), ("l", (58, 4))], EDGE, 4.4, flat=True)
    c.line([("m", (4, 24)), ("l", (4, 9)), ("c", (4, 5.5, 6.5, 4, 9, 4)), ("l", (58, 4))], METAL, 3.2, flat=True)
    c.line([("m", (9, 3.4)), ("l", (58, 3.4))], "#eef1f4", 0.7, flat=True)


def drill_bit(c, dark, p):
    c.fill(box(2, 6, 20, 4), METAL)
    c.fill(poly([(22, 5.4), (58, 5.4), (63, 8), (58, 10.6), (22, 10.6)]), EDGE)
    for x in range(24, 56, 7):
        c.line(poly([(x, 10.2), (x + 5, 5.8)], False), "#eef1f4", 1.2)


def wrench(c, dark, p):
    """Open at one end and a ring at the other."""
    body(c, box(20, 8, 66, 8, 1), METAL, p, EDGE)
    body(c, ring(94, 12, 11), METAL, p, EDGE, holes=[poly([(94 + 6.4 * math.cos(n * math.pi / 3), 12 + 6.4 * math.sin(n * math.pi / 3)) for n in range(6)])])
    body(c, [("m", (1, 2)), ("c", (8, -3, 22, -1, 24, 8)), ("l", (24, 16)), ("c", (22, 25, 8, 27, 1, 22)), ("l", (3, 17.4)), ("l", (12, 17.4)), ("l", (14.6, 12)), ("l", (12, 6.6)), ("l", (3, 6.6)), ("h", ())], METAL, p, EDGE)
    c.fill(box(26, 9.6, 56, 1.4, 0.7), "#ffffff", 0.5)


def own_board(c, dark, p):
    c.fill(box(0.5, 0.5, 60, 46, 2), "#2b8a58")
    c.line(box(0.5, 0.5, 60, 46, 2), "#1b5a39", 0.4)
    c.line(box(1.5, 18.5, 51, 21, 1), "#ffffff", 0.3)
    for x, y in ((3.4, 3.4), (57.6, 3.4), (3.4, 43.6), (57.6, 43.6)):
        c.fill(ring(x, y, 2.05), "#d9a441")
        c.fill(ring(x, y, 1.35), "#161b22" if dark else "#e8f0fa")
    for x, y in [(2.9 + 2.54 * n, y) for y in (20.1, 37.9) for n in range(20)] + [(x + 2.54 * n, 7.4) for x in (15, 26.4) for n in range(3)]:
        c.fill(ring(x, y, 0.8), "#d9a441")
        c.fill(ring(x, y, 0.45), "#0b0d10")
    for x in (13, 24.4):
        c.line(box(x, 1.8, 9.2, 14, 1), "#ffffff", 0.3)


def strands(c, dark, colors, left, right):
    """Wires between two ends, each drawn by its own function at the height of its wire."""
    for n, color in enumerate(colors):
        core, edge = part_face.wire_colors(color)
        if dark and color == "black":
            edge = "#97a3b1"
        y = 5 + n * 7
        close = 12 + (n - 1) * 3.4 if left == "box" else 11 + (n - (len(colors) - 1) / 2) * 3 + (len(colors) - 3) * 3.5  # wires of one plug start side by side
        ends = [close if end in ("plug", "box") else y for end in (left, right)]
        path = [("m", (12, ends[0])), ("c", (28, ends[0] - 4, 44, ends[1] + 4, 60, ends[1]))]
        c.line(path, edge, 2.6)
        c.line(path, core, 2)
        for end, x, out, at in ((left, 12, -1, ends[0]), (right, 60, 1, ends[1])):
            if end not in ("plug", "box"):
                c.fill(box(min(x, x + out * 10), at - 1.9, 10, 3.8, 0.4), "#2b3036" if not dark else "#59626d")
            if end == "pin":
                c.line(poly([(x + out * 10, at), (x + out * 15, at)], False), "#c9a45c", 1.1, flat=True)
    tall = len(colors) * 3 + 3
    if left == "box":
        c.fill(box(-3, 5.4, 15, 13.2, 0.6), "#2b3036" if not dark else "#59626d")
        for y in (8.6, 12, 15.4):
            c.fill(box(-3, y - 1.2, 9, 2.4, 0.2), "#0f1215")
            c.line(poly([(-1.6, y), (6, y)], False), "#c9a45c", 0.9, flat=True)
    for end, x in ((left, 3), (right, 60)):
        if end == "plug":
            c.fill(box(x, 11 + (len(colors) - 3) * 3.5 - tall / 2, 9, tall, 0.8), "#f4f1e8")
            c.line(box(x, 11 + (len(colors) - 3) * 3.5 - tall / 2, 9, tall, 0.8), "#a4adb6", 0.4)


def plug_to_sockets(c, dark, p):
    strands(c, dark, ("black", "red", "white"), "plug", "socket")


def plug_to_four_sockets(c, dark, p):
    strands(c, dark, ("black", "red", "blue", "yellow"), "plug", "socket")


def plug_to_pins(c, dark, p):
    strands(c, dark, ("black", "red", "blue", "yellow"), "plug", "pin")


def servo_adapter(c, dark, p):
    """A black box with three pins in it, for the plug of a servo, and three single pins."""
    strands(c, dark, ("black", "red", "white"), "box", "pin")


# ---------------------------------------------------------------- what each looks like

STRIPES = ("#1b1b1b", "#7a4a21", "#d23a2a", "#ee8a1d", "#f0cf2f", "#3c9a4e", "#2f6fd0", "#8a4fb5", "#8d949c", "#f4f4f0")  # 0 to 9, black to white


def stripes(name):
    """The three colors that say how many ohms a resistor has, 330 as orange, orange, brown, or none when its name doesn't tell."""
    return tuple(STRIPES[n] for n in circuit.stripes(name))


# {what `thing_names.kind` calls it: (x, y, w and h of the drawing, how it is drawn)}, and how long the real one is when the
# drawing isn't in mm or shows only a part of it. tools.json lists the same names.
DRAWN = {
    "resistor": ((-0.3, 0.4, 14.6, 3.6), resistor), "electrolytic_capacitor": ((-0.2, 0, 8.8, 22.3), electrolytic), "ceramic_capacitor": ((0, 0, 7, 15.2), ceramic), "diode": ((-0.2, 0.3, 13.4, 3.2), diode),
    "transistor": ((0, 0, 5.3, 15.2), to92), "power_transistor": ((0, 0, 10.3, 25.3), to220), "led": ((0, -0.2, 6.4, 21), led), "rgb_led": ((0, -0.2, 6.4, 21.2), functools.partial(led, color="clear", ends=(18, 20.5, 18.6, 17.2))),
    "photoresistor": ((0.3, 0.2, 5.4, 15), photoresistor), "potentiometer": ((0.6, 0, 16.8, 29.4), potentiometer), "button": ((-0.8, -0.3, 13.6, 12.6), tactile), "panel_button": ((0, 0, 18.3, 30.3), panel_button),
    "slide_switch": ((0, 0, 11.9, 13.8), slide_switch), "toggle_switch": ((0, 0, 13.2, 29.8), toggle), "rocker_switch": ((0, 0, 21.6, 15.6), rocker), "buzzer": ((0, 0, 12.4, 15.2), piezo), "speaker": ((0, 0, 40, 40), speaker),
    "coin_cell": ((0, 0, 20, 20), coin), "coin_holder": ((-1.8, 0, 32.2, 28.6), coin_holder), "battery": ((-0.3, -0.2, 51.1, 14.9), cells), "battery_box": ((-0.3, -0.3, 71, 32.5), cell_box), "lithium_battery": ((0, 0, 54.8, 25), pouch), "nine_volt": ((0, -1, 26.6, 50.3), nine_volt), "nine_volt_clip": ((-0.3, -0.3, 54.8, 17.8), nine_volt_clip),
    "power_bank": ((0.5, 0.5, 65, 35), power_bank, 149), "usb_cable": ((1.3, 1.5, 99, 35), usb_cable), "charger": ((0.5, 0.5, 27, 35), charger, 46), "barrel_jack": ((0, 0, 16.5, 15.3), barrel_jack),
    "screw_terminal": ((0, 0, 10.6, 14.3), screw_terminal), "jst": ((0, -9.3, 15.6, 18.5), jst), "pin_header": ((0, 0, 31, 12), pin_header), "sockets": ((0, 0, 31, 12.2), female_header), "jumper_wires": ((-0.6, 0, 81.2, 25.2), jumper_wires),
    "plug_to_plug": ((0, 2, 58, 18.6), small_cable), "plug_to_sockets": ((2, 2, 69, 20), plug_to_sockets, 80), "plug_to_sockets_4": ((2, 1, 69, 28), plug_to_four_sockets, 80), "plug_to_pins": ((2, 1, 75, 28), plug_to_pins, 85),
    "servo_cable": ((-4, 2, 81, 20), servo_adapter, 90), "own_board": ((0, 0, 61, 47), own_board), "perfboard": ((0, 0, 70.6, 50.6), perfboard), "hookup_wire": ((0, 0, 63.4, 52.6), hookup), "solder": ((-0.3, -0.3, 87.2, 63.6), solder), "solder_wick": ((0, 0, 48.4, 34.3), solder_wick),
    "flux_pen": ((0, 0.3, 102.4, 14), flux_pen, 132), "heat_shrink": ((0, 0.6, 48.2, 24), shrink), "tape": ((0, 0, 62.4, 54), foam_tape), "electrical_tape": ((0, 0, 54.3, 48), tape), "zip_ties": ((0.4, 0.4, 98.6, 38.5), zip_ties),
    "screws": ((-0.2, 0, 25.8, 12.5), screws), "inserts": ((0, 0.4, 11.5, 5.7), inserts), "nuts": ((0, 0.2, 13.2, 7.2), nuts), "standoffs": ((0.2, 0.6, 13, 17.3), standoffs), "magnets": ((0, 0, 14.6, 12), magnets),
    "dc_motor": ((-8.7, 0, 51, 20.7), dc_motor), "gear_motor": ((-10.3, -0.3, 50.8, 13.6), gear_motor), "stepper": ((0, 0.6, 41.6, 42), stepper), "servo": ((-14.4, -0.9, 42.5, 36), servo), "servo_arms": ((0, 0.2, 48, 41.2), servo_arms, 45), "pump": ((-18.8, -9.3, 65.1, 33.1), pump), "wheel": ((0, 0, 65, 65), wheel), "load_cell": ((-14.8, -0.5, 90.1, 16.6), load_cell),
    "light_strip": ((-1, -0.8, 88.4, 57.3), light_strip), "relay": ((-3.6, 0, 57, 26.6), relay), "fan": ((0, 0, 36.6, 36.8), fan), "door_switch": ((-14.8, -0.3, 49.1, 32.6), door),
    "soldering_iron": ((-8, 1, 172.4, 35), iron, 233), "screwdriver": ((0, 1, 150.4, 18.4), driver), "multimeter": ((0, 0, 114, 153), multimeter, 176), "wire_stripper": ((0, 1, 59, 22), stripper, 181), "wire_cutter": ((0, 1, 48, 22), cutter, 138),
    "hex_key": ((0, 0, 60, 26), hex_key), "drill_bit": ((0, 3, 65, 10), drill_bit), "wrench": ((0.4, -0.5, 105, 25), wrench), "tube": ((-1, 0.5, 50, 36), tube, 90), "glass": ((2.5, 3, 37, 50), glass, 120), "saucer": ((1, 1, 74, 19), saucer, 140), "jar": ((2, 1.5, 38, 52), jar, 120),
}
# The parts nurb knows by name whose recipe is only a body and a word. The recipe stays what the wires are drawn on.
KNOWN = {"motor": "dc_motor", "gear_motor": "gear_motor", "wheel": "wheel", "fan": "fan", "door": "door_switch", "servo": "servo", "pump": "pump", "pump_3v": "pump", "load_cell": "load_cell",
         "batteries": ("battery_box", {"many": 3}), "batteries_with_wires": ("battery_box", {"many": 3}), "batteries_4": ("battery_box", {"many": 4}), "lithium": "lithium_battery"}  # with the lid off


# What a design has only as a block or as a short piece of it, so its own shape tells less than the drawing does.
RATHER = {"tube", *(one if isinstance(one, str) else one[0] for one in KNOWN.values())}


def _extent(kind, says):
    """A drawing of several is as big as they are."""
    x, y, w, h = DRAWN[kind][0]
    many = says.get("many")
    if kind == "battery":
        long, thick = CELLS[says.get("cell", "aa")]
        return x, y, long + 0.6, (many or 1) * (thick + 1.6) - 1.2
    if kind == "battery_box":
        long, thick = CELLS[says.get("cell", "aa")]
        return x, y, long + 20.4, (many or 2) * (thick + 0.9) + 2
    if many and kind == "screw_terminal":
        return x, y, many * 5.08 + 0.5, h
    if many and kind == "jst":
        return x, y, 2 * (2 * many + 1.9) + 4, h
    if many and kind == "screws":
        return x, y, w if many > 3 else many * 6.6 - 1.2, h
    return (x, y, w, h if not many or kind != "jumper_wires" else many * 6.4 - 0.4)


# ---------------------------------------------------------------- how big

WIDE, HIGH = 132, 88  # the room each picture has on the stage, in px


class Picture:
    """A drawing and how big it is. What is longer is never drawn smaller than another of its shape, and ten times as long is 1.6
    times as big: at one scale a nut is a dot beside a soldering iron, and at no scale a nut is as big as the iron."""

    def __init__(self, extent, draw, mm=None, kind=None):
        (self.x, self.y, self.w, self.h), self.draw, self.kind = extent, draw, kind
        long, short = max(self.w, self.h), min(self.w, self.h)
        big = 76 * ((mm or long) / 10) ** 0.21 * (1 - 0.3 * short / long)
        self.k = min(big / long, WIDE / self.w, HIGH / self.h)
        self.size = round(self.w * self.k) + 4, round(self.h * self.k) + 4

    def pixels(self, width, height, dark=False, scale=2.0, among=False):
        """In the middle of that room, and as big as it allows. `among` others it stays as big beside them as on the list, so a screw is no larger than a charger."""
        k = min((width - 4) / self.w, (height - 4) / self.h, self.k * height / (HIGH + 4) if among else math.inf)
        canvas = Canvas(width, height)
        with canvas.moved(k, 0, 0, k, width / 2 - (self.x + self.w / 2) * k, height / 2 - (self.y + self.h / 2) * k):
            self.draw(canvas, dark, 1 / k)
        return canvas.pixels(scale)


def drawn(kind, name="", says=None):
    """The picture of a kind, and None for one that has no drawing."""
    if kind not in DRAWN:
        return None
    says = dict(says or {})
    _, draw, *mm = DRAWN[kind]
    extent = _extent(kind, says)
    if kind == "resistor":
        says = {"colors": stripes(name)}
    if kind == "coin_cell" and "says" not in says:
        says = {"says": ""}
    return Picture(extent, functools.partial(draw, **says), *mm, kind=kind)


PIN, SOCKET = r"(?:pins?|male|m)", r"(?:sockets?|female|f)"


def _ends(text):
    """What is at the two ends of a jumper wire, as its name or the line below it says."""
    between = r"\b\s*(?:-|/|to|and)\s*\b"
    if re.search(rf"\b{SOCKET}{between}{SOCKET}\b", text, re.I):
        return "socket", "socket"
    return ("pin", "socket") if re.search(rf"\b(?:{PIN}{between}{SOCKET}|{SOCKET}{between}{PIN})\b", text, re.I) else ("pin", "pin")


def named(name, many=None, below=""):
    """The picture of what a name says it is, or None. The line `below` never decides which thing it is, only how the same one is drawn. `many` is how many of them a list counts: up to four are drawn."""
    kind, says = thing_names.kind(name) or (None, {})
    if many and kind in ("screws", "jumper_wires"):
        says = {"many": many if many <= 4 else 1}
    if kind == "jumper_wires":
        says = {**says, "ends": _ends(f"{name}, {below}")}
    elif many and kind == "battery" and says["many"] == 1:
        says = {**says, "many": many if many <= 4 else 1}
    return drawn(kind, name, says)


def known(part, name=""):
    """The picture of a part nurb knows by name whose recipe shows too little, or None."""
    kind, says = one if isinstance(one := KNOWN.get(part), tuple) else (one, {})
    return drawn(kind, name, says)


# ---------------------------------------------------------------- a board from its recipe

TELLS = {"hole", "usb", "pins", "edge", "posts", "clips", "plug", "terminal", "shield", "screen", "button", "chip", "antenna", "round", "light"}


def tells(face):
    """Whether somebody would know the thing by this recipe: two things on it that are really there and differ, or two rows of pins. A body with a word on it has none."""
    there = [piece["piece"] for piece in face["pieces"] if piece["piece"] in TELLS]
    return len(set(there)) > 1 or there.count("pins") > 1


def board(face, name=""):
    """A board as its recipe has it, lying when it is long, with the wires that come out of it."""
    made = part_face.of({"name": name, "pins": {}, "face": face})
    points = [q for item in made.items for q in item.points]
    wires = [piece for piece in face["pieces"] if piece["piece"] == "lead"]
    for piece in wires:
        (x, y), (dx, dy) = piece["at"], part_face.SIDES[piece["side"]]
        beside = (len(piece["names"]) - 1) * 1.65 + 1  # they spread a little
        points += [(x + dx * 16 + dy * beside * way, y + dy * 16 + dx * beside * way) for way in (-1, 1)]
    x, y = min(q[0] for q in points), min(q[1] for q in points)
    w, h = max(q[0] for q in points) - x, max(q[1] for q in points) - y
    side = h > 1.3 * w

    def paint(c, dark, p):
        with c.moved(0, -1, 1, 0, 0, 0) if side else contextlib.nullcontext():
            for piece in wires:
                _leads(c, dark, p, piece)
            for item in made.items:
                item.paint(c)
            if dark and not made.light:
                c.line(made.outline, "#6b7787", 1.1 * p)

    return Picture((y, -(x + w), h, w) if side else (x, y, w, h), paint)


def _leads(c, dark, p, piece):
    (x, y), (dx, dy) = piece["at"], part_face.SIDES[piece["side"]]
    many = len(piece["names"])
    for n, name in enumerate(piece["names"]):
        core, edge = part_face.wire_colors(name) if part_face.color_in(name) else part_face.WIRES["white" if piece.get("around") == "white" else "gray"]
        off = (n - (many - 1) / 2) * 2.2
        a, b = (x - dx * 2 + dy * off, y - dy * 2 + dx * off), (x + dx * 15, y + dy * 15)
        b = (b[0] + dy * off * 1.5, b[1] + dx * off * 1.5)
        way = [("m", a), ("c", (a[0] + dx * 8, a[1] + dy * 8, b[0] - dx * 7, b[1] - dy * 7, *b))]
        c.line(way, "#97a3b1" if dark and part_face.color_in(name) == "black" else edge, 1.7)
        c.line(way, core, max(0.4, 1.7 - 1.8 * p))
