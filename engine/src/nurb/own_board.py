"""A circuit board of the person's own, in place of the loose wires: `own_board(pico, soil, cable, size=(60, 45))`.

The wires of a design stay as they are written. This word says which of them become traces, and from then on the record has
the board as a thing like a screw board that somebody bought: the Pico sits in it, each plug goes on its row of pins, and
its traces are pins that are one piece of metal inside. So every check of the wires, every step and every picture works as
it is, and `circuit.py` finds a trace that would be wrong the way it finds a wire.

Here is where everything lies on it, worked out from the size and the wires alone, so the same design always gives the same
board. All of it is seen from above, x to the right and y up, with the USB plug at the left. No kernel is needed for that.

OPEN is the one switch for all of it.
"""

import math
from dataclasses import dataclass

from . import canvas, footprints

OPEN = False  # until the files pass every check and one real board waters a plant
NOT_YET = "nurb can't make a circuit board of your own yet"

THICK = 1.6
CORNER = 2.0
SCREW, INSET, HOLE = "M2.5", 3.5, 2.7  # one in each corner
HEAD = 3.2  # from the middle of a screw to where something else may begin
OVER = footprints.SOCKET + footprints.SPACER  # from the board to the underside of the Pico
LEFT, BELOW = 1.0, INSET + HEAD  # where the Pico begins: its plug at the edge, and room for the screws below it
MOST = 150.0
EDGE, GAP, BETWEEN = 1.0, 0.8, 2.0
NAMES = 2.2  # the names of pins, turned, because lying they would have to be half as large
TITLES = (4.0, 3.5, 3.0, 2.6, 2.2)  # the largest that fits
CAPITAL, BELOW_LINE = 0.73, 0.21  # of the size of a letter


@dataclass(frozen=True)
class Hole:
    part: str  # which thing goes in it
    pin: str
    name: str
    at: tuple
    quiet: bool = False


@dataclass(frozen=True)
class Word:
    says: str
    at: tuple  # its middle
    size: float
    turned: bool = False  # it reads upward


@dataclass(frozen=True)
class Laid:
    size: tuple
    holes: tuple  # for pins, with copper
    screws: tuple
    words: tuple
    no_copper: tuple
    module: tuple  # (x, y, wide, high) of the Pico over it


def size_ok(size):
    if not (isinstance(size, (tuple, list)) and len(size) == 2 and all(type(v) in (int, float) and math.isfinite(v) and 0 < v <= MOST for v in size)):
        raise ValueError(f"own_board(): size is how long and how wide it is in mm, {MOST:g} at most, like size=(60, 45). The USB plug is at the left of the long side")
    return tuple(round(float(v), 2) for v in size)


def screws(size):
    w, h = size
    return tuple((x, y) for y in (INSET, h - INSET) for x in (INSET, w - INSET))


def lay(size, module, rows):
    """Where everything is. `module` is (what it is called, the id it runs a program as), and `rows` are
    {"called", "title", "pins": [[pin, label, the pin of the module it goes to or None]]}. ValueError says which size would do."""
    w, h = size_ok(size)
    called, kind = module
    under = footprints.MODULES[kind]
    deep, long = under.size
    # A quarter to the left: what is at the top in the footprint comes to the left.
    turned = lambda x, y: (round(LEFT + long - y, 3), round(BELOW + x, 3))  # noqa: E731
    holes = [Hole(called, pad.pin, pad.name, turned(*pad.at), pad.quiet) for pad in under.pads]
    free = BELOW + deep  # nothing else below this
    left, right = INSET + HEAD, w - INSET - HEAD
    wide = {n: len(row["pins"]) * footprints.APART for n, row in enumerate(rows)}
    names = max((canvas.wide(label, NAMES) for row in rows for _, label, _ in row["pins"]), default=0)

    def needs(title):
        across = sum(max(wide[n], canvas.wide(row["title"], title)) + BETWEEN for n, row in enumerate(rows)) - BETWEEN
        up = free + GAP + names + GAP + footprints.APART + GAP + (CAPITAL + BELOW_LINE) * title + EDGE + footprints.GRID
        return max(across + w - (right - left), LEFT + long + 0.5), up

    title = next((one for one in TITLES if all(a <= b + 1e-6 for a, b in zip(needs(one), (w, h)))), None)
    if title is None:
        least = [math.ceil(max(a, b)) for a, b in zip(needs(TITLES[-1]), (w, h))]
        raise ValueError(f"a board of {w:g} x {h:g} mm is too small for these parts. Take size=({least[0]}, {least[1]}), and make the case fit it")

    grid = footprints.GRID
    on = lambda v, start: round(start + math.floor((v - start) / grid + 1e-6) * grid, 3)  # noqa: E731
    line = on(h - EDGE - (CAPITAL + BELOW_LINE) * title - GAP - footprints.APART / 2, holes[0].at[1])
    first = {hole.name: hole.at[0] for hole in reversed(holes)}
    wants = {n: [first[to] for _, _, to in row["pins"] if to in first] for n, row in enumerate(rows)}
    wants = {n: sum(at) / len(at) if at else w / 2 for n, at in wants.items()}
    order, at, room = sorted(wants, key=lambda n: (wants[n], n)), {}, {n: max(wide[n], canvas.wide(rows[n]["title"], title)) for n in wide}
    x = left
    for n in order:  # each as near its pins as the one before it lets it
        at[n] = max(x, wants[n] - room[n] / 2)
        x = at[n] + room[n] + BETWEEN
    x = right
    for n in reversed(order):
        at[n] = min(at[n], x - room[n])
        x = at[n] - BETWEEN
    words = [
        Word("< USB", (LEFT + 9, BELOW + deep / 2), 3.0), Word(_short(kind), (LEFT + long / 2, BELOW + deep / 2), 4.0),
    ]
    for n, row in enumerate(rows):
        middle = at[n] + room[n] / 2
        for pad, (pin, label, _) in zip(footprints.row([pin for pin, _, _ in row["pins"]]).pads, row["pins"]):
            x = on(middle - wide[n] / 2 + pad.at[0] + grid / 2, holes[0].at[0])
            holes.append(Hole(row["called"], pin, label, (x, line)))
            words.append(Word(label, (x, line - footprints.APART / 2 - GAP - canvas.wide(label, NAMES) / 2), NAMES, turned=True))
        words.append(Word(row["title"], (middle, line + footprints.APART / 2 + GAP + (BELOW_LINE + CAPITAL / 2) * title), title))
    no_copper = []
    for x, y, a, b in under.no_copper:
        (x1, y1), (x0, y0) = turned(x + a, y), turned(x, y + b)
        no_copper.append((x0, y0, round(x1 - x0, 3), round(y1 - y0, 3)))
    return Laid((w, h), tuple(holes), screws((w, h)), tuple(words), tuple(no_copper), (LEFT, BELOW, long, deep))


def _short(kind):
    return "Pico" + (" 2" if "pico2" in kind else "") + (" W" if kind.endswith("_w") else "")


def face(laid, module):
    """The picture of it from above, for the steps and the look inside: `part_face` counts down from the upper edge."""
    from .known_parts import USED

    w, h = laid.size
    down = lambda at: [at[0], round(h - at[1], 3)]  # noqa: E731
    lines = {}
    for hole in laid.holes:
        lines.setdefault((hole.part, hole.at[1]), []).append(hole)
    pieces = [{"piece": "hole", "at": [down(at) for at in laid.screws], "across": HOLE}]
    for (part, _), line in lines.items():
        line = sorted(line, key=lambda hole: hole.at[0])
        mine = part == module
        pieces.append({
            "piece": "pins", "names": ["" if mine else hole.name for hole in line], "pins": [(hole.pin if hole.pin in USED else "") if mine else pin_of(part, hole.pin) for hole in line],
            "from": down(line[0].at), "to": down(line[-1].at), "header": True, **({} if mine else {"names_go": "below"}),
        })
    pieces += [{"piece": "word", "at": down((word.at[0], word.at[1] - CAPITAL / 2 * word.size)), "says": word.says, "high": word.size * CAPITAL} for word in laid.words if not word.turned]
    return {"name": "Circuit board", "size": [w, h], "color": "green", "corner": CORNER, "thick": THICK, "pieces": pieces}


def pico_face():
    """The Pico from above as it lies on the board, with its USB plug at the left."""
    from .known_parts import FROM_ABOVE

    wide, high = FROM_ABOVE["size"]
    left = lambda x, y, a=0: [y, round(wide - x - a, 3)]  # noqa: E731
    pieces = []
    for it in FROM_ABOVE["pieces"]:
        if it["piece"] == "pins":
            it = {**it, "from": left(*it["from"]), "to": left(*it["to"])}
        elif isinstance(it.get("size"), list):
            it = {**it, "at": left(*it["at"], it["size"][0]), "size": it["size"][::-1], **({"side": "left"} if "side" in it else {})}
        else:
            it = {**it, "at": left(*it["at"])}
        pieces.append(it)
    return {**FROM_ABOVE, "size": [high, wide], "pieces": pieces}


def room_turned(one):
    """A room() beside the Pico, said as it looks with its plug up, on the picture where that lies to the left."""
    side = {"above": "left", "left": "below", "below": "right", "right": "above"}.get(one["side"], one["side"])
    at, wide = one.get("at"), footprints.MODULES["raspberry_pi_pico"].size[0]
    if at is not None:
        at = [at[1], wide - at[0]] if len(at) == 2 else [wide - at[0]] if one["side"] in ("above", "below") else at
    return {**one, "side": side, **({"at": at} if at is not None else {})}


def pin_of(part, pin):
    """What a pin of a row is called on the board, where every pin has a name of its own."""
    return f"{part} {pin}"


def solid(laid, module):
    """The board itself, its upper side at z = 0, with the sockets, the pins and the ends that are soldered below."""
    from build123d import Align, Box, Cylinder, Pos, RectangleRounded, extrude

    from .color import add_color

    w, h = laid.size
    plate = Pos(w / 2, h / 2, -THICK) * extrude(RectangleRounded(w, h, CORNER), THICK)
    for x, y in laid.screws:
        plate -= Pos(x, y, -THICK / 2) * Cylinder(HOLE / 2, 2 * THICK)
    up, down = (Align.CENTER, Align.CENTER, Align.MIN), (Align.CENTER, Align.CENTER, Align.MAX)
    black, metal, lines = [], [], {}
    for hole in laid.holes:
        lines.setdefault((hole.part, hole.at[1]), []).append(hole.at[0])
    for (part, y), xs in lines.items():
        middle, long = (min(xs) + max(xs)) / 2, len(xs) * footprints.APART
        black.append(Pos(middle, y, 0) * Box(long, footprints.APART, footprints.SOCKET if part == module else footprints.SPACER, align=up))
        metal.append(Pos(middle, y, -THICK) * Box(long - 1.5, 1.2, 1.6, align=down))
        if part != module:
            metal += [Pos(x, y, footprints.SPACER) * Box(0.64, 0.64, 5.84, align=up) for x in xs]
    out = add_color(plate + [*black, *metal], "#1f7a4d")
    for color, (body, *more) in (("#15181c", black), ("#c9ced4", metal)):
        out = add_color(out, color, body + more)
    return out


def under(pico, front, top):
    """The place of the board under this Pico as a Location: its lower left corner, x away from the USB plug and z towards the Pico."""
    from build123d import Location, Plane, Vector

    n, usb = Vector(*front), Vector(*top)
    x = -usb
    y = n.cross(x)
    flat = [f for f in pico.faces() if f.normal_at().dot(n) < -0.999]
    if not flat:
        raise ValueError("own_board() can't find the flat underside of the Pico. Draw it as Box(21, 51, 1) or true_shape(PICO)")
    found = max(flat, key=lambda f: f.area)
    corners = [v.center() for v in found.vertices()]
    along, across = ([c.dot(way) for c in corners] for way in (x, y))
    deep, long = footprints.MODULES["raspberry_pi_pico"].size
    if abs(max(along) - min(along) - long) > 1 or abs(max(across) - min(across) - deep) > 0.6:
        raise ValueError(f"own_board() needs the Pico in its real size, {deep:g} x {long:g} mm, with its USB plug towards top=. Here it is {max(across) - min(across):.1f} x {max(along) - min(along):.1f}")
    # The end with the plug is the one that has to be at its place.
    corner = x * (min(along) - LEFT) + y * (sum((min(across), max(across))) / 2 - deep / 2 - BELOW) + n * (corners[0].dot(n) - OVER)
    return Location(Plane(corner, x_dir=x, z_dir=n))
