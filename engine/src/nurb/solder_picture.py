"""The pictures of soldered wires, after the drawings somebody made for them: a joint from low above and how it is made,
the boards turned over like a page, and two loose wires joined under a tube.

A joint is drawn in mm with x to the right and y to the back, and everything round it is the plain board: nurb knows the
holes of a board, and mostly not what is on its back.
"""

import functools
import itertools
import math

from . import circuit, wiring_words
from .canvas import Canvas, box, poly, ring, spin, wide
from .part_face import BOARDS, GOLD, wire_colors
from .wiring_picture import ACROSS, COPPER, DARK, LEG, LIGHT, Scene, View, _arrow, _bounds, _caption, _faint_ends, _hull, _layout, _seen, _spot, flattened

PITCH = 2.54
TIN, TIN_SHADE, TIN_EDGE = "#c6ced8", "#8b97a6", "#66717f"
STEEL, STEEL_EDGE, GRIP, GRIP_EDGE = "#aab4bf", "#4e5966", "#59636f", "#39424d"
RIM, HOLE = "#8a6a22", "#0b0d10"
LOW, HIGH = 0.50, 0.87  # how much of what lies flat and of what stands up is seen from there


@functools.lru_cache(4096)
def shape(text):
    """The path an SVG would write like this."""
    from fontTools.pens.recordingPen import RecordingPen
    from fontTools.svgLib.path import parse_path

    pen, out, at = RecordingPen(), [], (0.0, 0.0)
    parse_path(text, pen)
    for what, pts in pen.value:
        if what == "qCurveTo":
            (qx, qy), end = pts
            out.append(("c", (at[0] + (qx - at[0]) * 2 / 3, at[1] + (qy - at[1]) * 2 / 3, end[0] + (qx - end[0]) * 2 / 3, end[1] + (qy - end[1]) * 2 / 3, *end)))
        elif what == "closePath":
            out.append(("h", ()))
        elif what != "endPath":
            out.append(({"moveTo": "m", "lineTo": "l", "curveTo": "c"}[what], tuple(v for p in pts for v in p)))
        at = pts[-1] if pts else at
    return tuple(out)


def _oval(x, y, rx, ry):
    return shape(f"M{x - rx} {y}A{rx} {ry} 0 1 0 {x + rx} {y}A{rx} {ry} 0 1 0 {x - rx} {y}Z")


# ---------------------------------------------------------------- a joint, one mm to a unit


class Joint:
    """Everything round one hole. Its middle is at x, y."""

    def __init__(self, c):
        self.c = c

    def _both(self, path, color, edge, width):
        self.c.fill(path, color)
        self.c.line(path, edge, width)

    def ring(self, x):
        self._both(_oval(x, 0, 0.95, 0.95 * LOW), GOLD, RIM, 0.05)
        self.c.fill(_oval(x, 0, 0.5, 0.5 * LOW), HOLE)

    def end(self, x, high=2.1, lean=0.35):
        """The bare end that comes through the hole."""
        r, top, tx = 0.33, -high * HIGH, x + lean
        self._both(shape(f"M{x - r} 0C{x - r} {top / 2} {tx - r * 1.2} {top + 0.5} {tx - r} {top}A{r} {r * 0.6} 0 0 1 {tx + r} {top}C{tx + r * 0.8} {top + 0.5} {x + r} {top / 2} {x + r} 0A{r} {r * LOW} 0 0 1 {x - r} 0Z"), COPPER[0], COPPER[1], 0.06)
        self.c.line(shape(f"M{x - 0.05} -0.2L{tx - 0.05} {top + 0.1}"), "#f0bf92", 0.1)

    def hill(self, x, h=1.75, b=1.02, tip=True):
        """The good one: its sides curve in, and its foot is as wide as the ring."""
        q = lambda a, z: f"{x + a} {-z * HIGH}"  # noqa: E731
        if tip:
            top = -(h + 0.28) * HIGH
            self._both(shape(f"M{q(-0.27, h - 0.1)}V{top}A0.27 {0.27 * LOW} 0 0 1 {q(0.27, h + 0.28)}V{-(h - 0.1) * HIGH}Z"), COPPER[0], COPPER[1], 0.05)
            self._both(_oval(x, top, 0.27, 0.27 * LOW), "#efb98a", COPPER[1], 0.05)
        foot = f"C{q(0.44, 0.55)} {q(0.62, 0.12)} {q(b, 0)}A{b} {b * LOW} 0 0 1"
        self._both(shape(f"M{q(-b, 0)}C{q(-0.62, 0.12)} {q(-0.44, 0.55)} {q(-0.36, h - 0.18)}C{q(-0.30, h + 0.05)} {q(0.30, h + 0.05)} {q(0.36, h - 0.18)}{foot} {q(-b, 0)}Z"), TIN, TIN_EDGE, 0.06)
        self.c.fill(shape(f"M{q(0.36, h - 0.18)}{foot} {x + 0.1} {b * LOW}C{q(0.22, 0.1)} {q(0.20, 0.7)} {q(0.16, h - 0.06)}Z"), TIN_SHADE, 0.6)
        self.c.line(shape(f"M{q(-0.66, -0.02)}C{q(-0.42, 0.2)} {q(-0.30, 0.62)} {q(-0.22, h - 0.3)}"), "#ffffff", 0.15)

    def ball(self, x):
        """The loose one: it holds the wire and never touched the ring."""
        self.ring(x)
        self.end(x, 1.2, 0)
        r, y = 0.92, -1.55 * HIGH
        self._both(ring(x, y, r), "#a3adb8", TIN_EDGE, 0.06)
        self.c.fill(shape(f"M{x + r * 0.2} {y + r * 0.95}A{r} {r} 0 0 0 {x + r * 0.9} {y - r * 0.35}A{r * 1.2} {r * 1.2} 0 0 1 {x + r * 0.2} {y + r * 0.95}Z"), "#6f7b88")
        self.c.line(shape(f"M{x - r * 0.5} {y - r * 0.2}Q{x - r * 0.38} {y - r * 0.5} {x - r * 0.08} {y - r * 0.54}"), "#d5dbe2", 0.13)

    def blob(self, a, b):
        """Too much: it runs over to the hole beside it."""
        e, t, ry, m = 1.12, -1.45 * HIGH, 0.52, (a + b) / 2
        self._both(shape(f"M{a - e} 0C{a - e} {t + 0.1} {a - 0.5} {t} {a} {t}C{a + 0.7} {t} {m - 0.3} {t + 0.42} {m} {t + 0.42}C{m + 0.3} {t + 0.42} {b - 0.7} {t} {b} {t}C{b + 0.5} {t} {b + e} {t + 0.1} {b + e} 0C{b + e} {ry * 1.2} {a - e} {ry * 1.2} {a - e} 0Z"), TIN, TIN_EDGE, 0.06)
        self.c.fill(shape(f"M{b + e} 0C{b + e} {ry * 1.2} {m} {ry * 1.05} {m} {ry * 0.87}C{b} {ry * 0.6} {b + 0.75} -0.1 {b + 0.62} {t + 0.3}C{b + e * 0.92} {t + 0.45} {b + e} -0.4 {b + e} 0Z"), TIN_SHADE, 0.6)
        self.c.line(shape(f"M{a - 0.7} -0.25C{a - 0.7} {t + 0.4} {a - 0.35} {t + 0.25} {a + 0.1} {t + 0.25}"), "#ffffff", 0.15)

    def iron(self, x, dy=0.0):
        """It touches the ring's right side and the wire at once."""
        with self.c.moved(*spin(38), x + 0.42, dy + 0.02):
            self._both(shape("M-0.16 -0.1Q0 0.12 0.16 -0.1L0.72 -3H-0.72Z"), STEEL, STEEL_EDGE, 0.07)
            self.c.line(shape("M-0.02 -0.5L-0.38 -2.8"), "#e6ebf0", 0.13)
            self._both(box(-0.95, -9, 1.9, 6.1, 0.2), GRIP, GRIP_EDGE, 0.07)

    def strand(self, x, dy=0.0):
        """The solder, from the other side."""
        x, y = x - 0.36, dy - 0.22
        way = shape(f"M{x} {y}C{x - 1.6} {y - 1.7} {x - 3} {y - 2.1} {x - 6} {y - 3}")
        self.c.line(way, TIN_EDGE, 0.46)
        self.c.line(way, TIN, 0.34)

    def snips(self, x):
        y = -2.05 * HIGH
        for v in (1, -1):
            self._both(shape(f"M{x - 0.35} {y + v * 0.06}L{x + 2.2} {y + v}L{x + 7} {y + v * 1.5}V{y + v * 0.35}L{x + 2} {y + v * 0.12}Z"), STEEL, STEEL_EDGE, 0.07)


def _color(map_, called):
    return BOARDS[map_.places[called].face.recipe["color"]][0]


def board_color(map_, numbers):
    """The color of the board that the joints of these wires are on: the part's own, and not the one they all go to."""
    ends = [end for wire in _wires(map_, numbers) for end in (wire.tail, wire.head) if map_.soldered(end)]
    return _color(map_, next((d for d, _ in ends if d not in map_.clusters[map_.hub]), ends[0][0]))


# ---------------------------------------------------------------- wires on their way into their holes


def _wires(map_, numbers):
    return [wire for n in numbers for wire in map_.wires[n]]


def _places(map_, width, height):
    """Where the map and the two close-ups go: these under it, unless the room is as low as on a printed page."""
    if height < 0.55 * width:
        return _layout(map_, width, height)
    big = min(140.0, 0.2 * width, 0.25 * height)
    small, (x0, y0, x1, y1) = 0.8 * big, map_.bounds()
    high = height - 2 * big - 50
    k = min((width - 48) / (x1 - x0), high / (y1 - y0), 9.0)
    side = min(26.0, 0.05 * width)
    return View(k, ((x0 + x1) / 2, (y0 + y1) / 2), (width / 2, 4 + high / 2)), k, True, [(big + side, height - big - 34), (width - small - side, height - small - 34)], big, small


def way(map_, numbers, width, height):
    """The ways of these wires on the picture of the same size, for the page to draw them: see `wiring_picture.way`."""
    view, k, *_ = _places(map_, width, height)
    lines = []
    for wire in _wires(map_, numbers):
        core, edge = wire_colors(wire.colors[0])
        lines.append({"d": "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in (view.at(*p) for p in wire.way())), "color": core, "edge": edge})
    return {"lines": lines, "width": round(1.9 * k, 2)}


def _slanted(c, scene, near, place, ends, done, R, leg=False):
    """The close-up of holes with their wires coming in from the edge, so that they cover no name and no neighbor."""
    out = near.way(*place.leaves(ends[0][0]))
    long, s = math.hypot(*out), near.scale
    ux, uy = out[0] / long, out[1] / long
    rise = (0.0, -1.0) if abs(ux) > abs(uy) else (-1.0, 0.0)

    def at(pin, far, up):
        x, y = near.at(*place.pin(pin))
        return x + (ux * far + rise[0] * up) * s, y + (uy * far + rise[1] * up) * s

    def tube(points, color, faint=1.0):
        core, edge = wire_colors(color)
        edge = scene.look["wire"] if scene.dark and color == "black" else edge
        (a, b), *rest = points
        path = [("m", (a, b)), *(("c", tuple(v for p in rest[i:i + 3] for v in p)) for i in range(0, len(rest), 3))]
        with c.faded(faint):
            c.line(path, edge, 1.3 * s + max(0.7, 0.17 * s))
            c.line(path, core, 1.3 * s)

    for pin, color in done:
        tube([at(pin, 0, 0), at(pin, 0.4, 1.3), at(pin, 1.6, 1.5), at(pin, 10, 1.6)], color, 0.5)
    for pin, color in ends:
        if leg:  # stiff metal all the way
            way = [("m", at(pin, 0, 0)), ("c", (*at(pin, 2.5, 1.75), *at(pin, 4.6, 3.2), *at(pin, 11, 3.7)))]
            c.line(way, LEG[1], 0.84 * s)
            c.line(way, LEG[0], 0.62 * s)
            continue
        bare = poly([at(pin, 0, 0), at(pin, 2.5, 1.75)], False)
        c.line(bare, COPPER[1], 0.84 * s)
        c.line(bare, COPPER[0], 0.62 * s)
        a, b = at(pin, 2.6, 1.82), at(pin, 3.4, 2.38)
        tube([a, a, b, b, at(pin, 4.6, 3.2), at(pin, 6, 3.6), at(pin, 11, 3.7)], color)
    # One arrow for all of them, beside the last one, where no other wire is.
    last = max(ends, key=lambda end: -sum(a * b for a, b in zip(near.at(*place.pin(end[0])), rise)))[0]
    _arrow(c, [at(last, 3.9, 0.55), at(last, 1.95, -0.85)], scene.look, R * 1.9)


def wires_in(map_, numbers, others, width, height, dark=False, bare=False):
    """The picture of one step in which a wire or two go into their holes: the map, and from close up both ends. `others` are
    the wires that are in already and go to parts that aren't on this map."""
    c, scene = Canvas(width, height), Scene(map_, max(numbers), dark)
    wires, look = _wires(map_, numbers), scene.look
    scene.now, scene.done = [] if bare else wires, [w for w in scene.done if w.n not in numbers]
    view, k, tall, spots, big, small = _places(map_, width, height)
    if bare:
        scene.draw(c, view)
        _faint_ends(c, view, scene, others)
        return c
    said = wiring_words.captions_of(map_, numbers)
    middles = []
    legs = circuit.diode(map_.record, wires[0].tail[0])
    for ends in ([w.head for w in wires], [w.tail for w in wires]):
        where = [map_.places[wires[0].tail[0]].pin(p) for p in legs] if legs and ends[0] == wires[0].tail else [map_.places[d].pin(p) if map_.soldered((d, p)) else _spot(map_, wires[0], ends[0] == wires[0].head) for d, p in ends]
        middles.append(tuple(sum(v) / len(where) for v in zip(*where)))
    head, tail = (view.at(*spot) for spot in middles)
    if tall and head[0] > tail[0]:
        spots = [(width - spots[0][0], spots[0][1]), (width - spots[1][0], spots[1][1])]
    lens = [([w.head for w in wires], middles[0], head, spots[0], big, said[0]), ([w.tail for w in wires], middles[1], tail, spots[1], small, said[1])]
    for _, _, p, to, R, _ in lens:
        c.fill(poly(_hull([*flattened(ring(*p, max(7, 2.4 * k))), *flattened(ring(*to, R))])), look["ink"], look["cone"])
    scene.draw(c, view)
    _faint_ends(c, view, scene, others)
    for ends, spot, p, to, R, words in lens:
        place, pin = map_.places[ends[0][0]], ends[0][1]
        holes = map_.soldered(ends[0])
        if holes:
            mark(c, view, map_, ends, look)
        else:
            c.line(ring(*p, max(7, 2.9 * k)), look["ground"], 5)
            c.line(ring(*p, max(7, 2.9 * k)), look["ink"], 2.2)
        near = Scene(map_, max(numbers), dark)
        high, turn = _seen(place, pin)
        seen = View(R / ACROSS[place.kind(pin)], (*spot, place.height(pin) if high < 90 else 0), to, high, turn - place.turn)
        with c.inside(ring(*to, R)):
            c.fill(ring(*to, R), look["lens"])
            if holes:
                near.now, near.done, near.later, near.cords = [], [], [], []
            near.draw(c, seen, look["lens"])
            if holes:
                before = [(pin, w.colors[0]) for w in (*others, *scene.done) for d, pin in (w.tail, w.head) if d == place.called and pin in place.face.pins and map_.soldered((d, pin)) and place.leaves(pin) == place.leaves(ends[0][1])]
                _slanted(c, scene, seen, place, [(pin, w.colors[0]) for w, (_, pin) in zip(wires, ends)], before, R, leg=bool(legs))
        c.line(ring(*to, R), "#7c8798" if dark else look["ink"], 2)
        size = min(13.0, (width / 2 - 14) / wide(words, 13) * 13) if tall and sum(wide(one, 13) for one in said) + 40 > width else 13
        if size < 13:  # both on one line, each in its half
            half = wide(words, size) / 2
            c.text(min(max(to[0], (0 if to[0] < width / 2 else width / 2) + 7 + half), (width / 2 if to[0] < width / 2 else width) - 7 - half), to[1] + R + 21, words, size, look["ink"])
        else:
            _caption(c, look, words, to, R, width, 0 if tall or R == small else spots[1][0] + small + 10)
    return c


# ---------------------------------------------------------------- pictures beside each other


def _panels(width, height, words, dark, draw, ground, across=2):
    """Pictures in rows with their words underneath. `draw(c, n, k)` has the middle of each at 0, 0, `k` points to a unit."""
    c, look = Canvas(width, height), DARK if dark else LIGHT
    edge, gap, under = 24, 12, 26
    rows = math.ceil(len(words) / across)
    w = (width - 2 * edge - gap * (across - 1)) / across
    h = (height - 14 - gap * (rows - 1)) / rows - under
    size = min(13.0, *((w + gap - 8) / wide(said, 13) * 13 for said in words))
    for n, said in enumerate(words):
        x, y = edge + (n % across) * (w + gap), (n // across) * (h + under + gap)
        with c.inside(box(x, y, w, h, 6)):
            c.fill(box(x, y, w, h), ground)
            with c.moved(1, 0, 0, 1, x + w / 2, y):
                draw(c, n, w, h)
        if dark:
            c.line(box(x, y, w, h, 6), "#3a434f", 1)
        c.text(x + w / 2, y + h + 18, said, size, look["ink"])
    return c


def how(color, width, height, dark=False):
    """How one joint is made, on the board that comes next."""

    def draw(c, n, w, h):
        k = min(w / 7.4, h / 5.4)
        with c.moved(k, 0, 0, k, 0, h * 0.74):
            j = Joint(c)
            for x in (-PITCH, PITCH):
                j.ring(x)
            if n < 2:
                j.ring(0)
                j.end(0, 2.7, -0.05)
            if n == 1:
                j.hill(0, 0.75, 0.95, False)
                c.fill(poly([(-0.33, -0.5), (-0.33, -2.2), (0.27, -2.2), (0.27, -0.5)]), COPPER[0])
                for x in (-0.35, 0.29):
                    c.line(poly([(x, -0.5), (x, -2.25)], False), COPPER[1], 0.07)
                j.strand(-0.35, -0.05)
            if n < 2:
                j.iron(0)
            if n > 1:
                j.end(0, 2.9 if n == 2 else 3.1, 0)
                j.hill(0, tip=False)
            if n == 2:
                j.strand(-1.15, -0.75)
                j.iron(0.75, -0.75)
            if n == 3:
                j.snips(0)
        if n == 2:
            _arrow(c, [(-1.35 * k, h * 0.74 + 0.1 * k), (-2.15 * k, h * 0.74 - 0.35 * k)], LIGHT, k * 6.1)

    return _panels(width, height, ("1. Heat ring and wire, two seconds", "2. Touch the solder to both", "3. Solder away first, then the iron", "4. Let it cool, then snip above it"), dark, draw, color)


COMPARE = (
    ("Good", "A small shiny hill, all round the wire.", ""), ("Loose", "A ball that doesn’t touch the ring.", "Heat ring and wire until it flows down."),
    ("Too much", "It touches the hole next to it.", "Pull the hot iron through between them."),
)


def _broken(text, size, room, bold):
    """A sentence in lines that fit, all about as long, so no word stands alone in the last one."""

    def lines(room):
        out = [""]
        for word in text.split():
            more = f"{out[-1]} {word}".strip()
            out = [*out[:-1], more] if wide(more, size, bold) <= room or not out[-1] else [*out, word]
        return [line for line in out if line]

    best = lines(room)
    while len(tighter := lines(room := room - 6)) == len(best) and room > 40:
        best = tighter
    return best


def compare(width, height, dark=False):
    """A good joint, a loose one and too much, and what to do about each."""
    c, look, color = Canvas(width, height), DARK if dark else LIGHT, BOARDS["black"][0]
    edge, gap = 24, 10
    w = (width - 2 * edge - 2 * gap) / 3
    rows = [(_broken(a, 13, w - 6, False), _broken(b, 13, w - 6, True)) for _, a, b in COMPARE]
    words = 34 + max(17 * (len(a) + len(b)) for a, b in rows)
    h = max(60.0, min(height - words - 14, 250.0, w * 1.45))
    top, k = max(0.0, (height - h - words) / 2.6), w / 5.4
    for n, ((title, *_), (said, fix)) in enumerate(zip(COMPARE, rows)):
        x = edge + n * (w + gap)
        with c.inside(box(x, top, w, h, 6)):
            c.fill(box(x, top, w, h), color)
            with c.moved(k, 0, 0, k, x + w / 2, top + h * 0.62):
                j = Joint(c)
                for at in (-PITCH, PITCH) if n < 2 else (-PITCH * 1.5, PITCH * 1.5):
                    j.ring(at)
                [lambda: j.hill(0), lambda: j.ball(0), lambda: j.blob(-PITCH / 2, PITCH / 2)][n]()  # noqa: B023
        if dark:
            c.line(box(x, top, w, h, 6), "#56616f", 1)
        y = top + h + 25
        c.text(x + w / 2, y, title, 17, look["ink"])
        for i, line in enumerate(said):
            c.text(x + w / 2, y + 21 + 17 * i, line, 13, look["soft"], bold=False)
        for i, line in enumerate(fix):
            c.text(x + w / 2, y + 24 + 17 * (len(said) + i), line, 13, look["ink"])
    return c


# ---------------------------------------------------------------- two loose wires


def join(colors, width, height, dark=False, onto=None, pin=False, leg=False):
    """Two bare ends become one wire, for one pair of them or two: the tube goes on first. With `onto` all of them meet at one short wire of that color.
    With `pin` the wire they are joined to ends in the metal pin of a jumper wire, and with `leg` it is the leg of a diode."""
    look = DARK if dark else LIGHT
    tube, rim = "#23282f", "#97a3b1" if dark else "#000000"

    def draw(c, n, w, h):
        k, q = min(h / 150, w / 235) * 0.8, w / 2
        joint, e = q * (0.1 if pin else 0.42), 30 * k
        far_end = q - 44 * k if pin else q + 30

        def tip(high):
            if pin:
                c.fill(box(q - 24 * k, high - 3 * k, 20 * k, 6 * k, 1 * k), "#e6cf97")
                c.line(box(q - 24 * k, high - 3 * k, 20 * k, 6 * k, 1 * k), "#7c6a38", 1)
                c.fill(box(q - 56 * k, high - 11 * k, 32 * k, 22 * k, 2 * k), "#15181c")
                c.line(box(q - 56 * k, high - 11 * k, 32 * k, 22 * k, 2 * k), rim if dark else "#59626d", 1.2)

        def line(a, b, color, high):
            core, edge = wire_colors(color)
            edge = look["wire"] if dark and color == "black" else edge
            for ink, thick in ((edge, 15 * k + max(1.0, 1.9 * k)), (core, 15 * k)):
                c.line(poly([(a, high), (b, high)], False), ink, thick)

        def metal(a, high):
            """The plain leg of a diode, with its near end: the stripe is at the other one."""
            c.line(poly([(a, high), (q - 26 * k, high)], False), TIN_EDGE, 6.6 * k)
            c.line(poly([(a, high), (q - 26 * k, high)], False), TIN, 4.6 * k)
            c.fill(box(q - 30 * k, high - 15 * k, 80 * k, 30 * k, 3 * k), "#2b3036")
            c.line(box(q - 30 * k, high - 15 * k, 80 * k, 30 * k, 3 * k), rim if dark else "#0b0d10", 1.2)

        def bare(a, b, high, ink=COPPER):
            c.line(poly([(a, high), (b, high)], False), ink[1], 9 * k)
            c.line(poly([(a, high), (b, high)], False), ink[0], 6.6 * k)

        def twist(high, done):
            bare(joint - e, joint + e, high, (TIN, TIN_EDGE) if done else COPPER)
            for v in range(-26, 24, 8):
                c.line(poly([(joint + v * k, high + 3.2 * k), (joint + (v + 6.5) * k, high - 3.2 * k)], False), TIN_SHADE if done else COPPER[1], 1.6 * k)

        def sleeve(a, b, thick, high):
            c.fill(box(a, high - thick / 2, b - a, thick, 3 * k), tube)
            c.line(box(a, high - thick / 2, b - a, thick, 3 * k), rim, 1.5)
            c.line(poly([(a + 6 * k, high - thick * 0.24), (b - 6 * k, high - thick * 0.24)], False), "#6f7b88", 2.4 * k)

        if onto:
            joint, y = -q * 0.05, h / 2
            rows = [y + (i - (len(colors) - 1) / 2) * 30 * k for i in range(len(colors))]

            back = (joint + 52 * k, joint + 112 * k)
            line(joint + (44 * k if n == 0 else e if n < 3 else 0), far_end, onto, y)
            tip(y)
            if n == 0:
                bare(joint + 12 * k, joint + 46 * k, y)
            for i, high in enumerate(rows):
                core, edge = wire_colors(colors[i])
                edge = look["wire"] if dark and colors[i] == "black" else edge
                stop = joint - (62 if n == 0 else 30 if n < 3 else 10) * k
                for ink, thick in ((edge, 15 * k + max(1.0, 1.9 * k)), (core, 15 * k)):
                    c.line(shape(f"M{-q - 20} {high}L{stop - 60 * k} {high}C{stop - 25 * k} {high} {stop - 25 * k} {y + (high - y) * 0.35} {stop} {y + (high - y) * 0.35}"), ink, thick)
                if n == 0:
                    bare(stop, stop + 34 * k, y + (high - y) * 0.35)
            if n in (1, 2):
                twist(y, False)
            sleeve(*(back if n < 3 else (joint - 48 * k, joint + 48 * k)), (25 if n < 3 else 22) * k, y)
        far = -q + 14 * k, -q + 84 * k
        for i, color in enumerate(() if onto else colors):
            y = h / 2 + (i - (len(colors) - 1) / 2) * 60 * h / 150
            if n == 0:
                bare(joint - 46 * k, joint - 20 * k, y)
                line(-q - 20, joint - 44 * k, color, y)
                if leg:
                    metal(joint + 20 * k, y)
                else:
                    bare(joint + 20 * k, joint + 46 * k, y)
                    line(joint + 44 * k, far_end, color, y)
            elif n < 3:
                twist(y, n == 2 and i < len(colors) - 1)
                line(-q - 20, joint - e, color, y)
                metal(joint + e, y) if leg else line(joint + e, far_end, color, y)
            else:
                line(-q - 20, joint if leg else far_end, color, y)
                if leg:
                    metal(joint, y)
            tip(y)
            sleeve(*(far if n < 3 else (joint - 48 * k, joint + 48 * k)), (25 if n < 3 else 19) * k, y)
        if n == 2:
            y = h / 2 + (0 if onto else (len(colors) - 1) / 2 * 60 * h / 150)
            way = shape(f"M{joint + 6 * k} {y - 4 * k}C{joint + 14 * k} {y - 31 * k} {joint + 34 * k} {y - 57 * k} {joint + 40 * k} {min(-10, y - 147 * k)}")
            c.line(way, TIN_EDGE, 6.4 * k)
            c.line(way, TIN, 4.4 * k)
            with c.moved(*spin(200), joint - 8 * k, y + 9 * k):
                tip = shape(f"M{-3 * k} 0Q0 {4 * k} {3 * k} 0L{13 * k} {-52 * k}H{-13 * k}Z")
                c.fill(tip, STEEL)
                c.line(tip, STEEL_EDGE, 1.4 * k)
                c.fill(box(-17 * k, -190 * k, 34 * k, 140 * k, 4 * k), GRIP)

    many = len(colors) > 1 and not onto
    tubes, joints = ("Tubes", "joints") if many else ("Tube", "joint")
    return _panels(width, height, (f"1. Tube on the {'jumper' if pin else 'short'} wire first" if onto else f"1. {tubes} on first, far from the ends", "2. Twist all of them together" if onto else "2. Twist the ends together", "3. Solder", f"4. {tubes} over the {joints}, then heat"), dark, draw, look["lens"])


# ---------------------------------------------------------------- the wires on the table


def cut(wires, width, height, dark=False):
    """The wires from the roll under each other, as long as they are to each other: [(color, mm or None, how many)]."""
    c, look = Canvas(width, height), DARK if dark else LIGHT
    row, left = min(46.0, (height - 12) / len(wires)), 32
    words = [f"{f'{many} × ' if many > 1 else ''}{f'{mm / 10:g} cm' if mm else 'as long as its way'}" for _, mm, many in wires]
    size = min(15.0, row * 0.6)
    room = width - left - 58 - max(wide(said, size) for said in words)
    longest = max((mm for _, mm, _ in wires if mm), default=100)
    thick = min(9.0, row * 0.34)
    top = max(0.0, min(14.0, (height - row * len(wires)) / 2))
    for i, ((color, mm, _), said) in enumerate(zip(wires, words)):
        y, end = top + row * (i + 0.5), left + 14 + max(26.0, (mm or longest) / longest * room)
        c.line(poly([(left, y), (end + 14, y)], False), COPPER[1], thick * 0.6)
        c.line(poly([(left, y), (end + 14, y)], False), COPPER[0], thick * 0.44)
        core, edge = wire_colors(color)
        edge = look["wire"] if dark and color == "black" else edge
        c.line(poly([(left + 14, y), (end, y)], False), edge, thick + 1.4)
        c.line(poly([(left + 14, y), (end, y)], False), core, thick)
        c.text(end + 28, y + size * 0.36, said, size, look["ink"], anchor="left")
    return c


# ---------------------------------------------------------------- turned over like a page


class _Mirrored(View):
    """The same table seen from below, turned over from left to right: top stays top."""

    def __init__(self, scale, at, to):
        super().__init__(scale, at, to)
        self.m = -self.m[0], self.m[1], self.m[2], self.m[3]
        self.o = to[0] - self.m[0] * at[0], to[1] - self.m[3] * at[1]


def back(c, view, scene, soldered=(), waiting=()):
    """The boards from behind, over their wires. `soldered` and `waiting` are the ends in their holes, as (a part, a pin)."""
    map_, look = scene.map, scene.look
    places = [p for called, p in map_.places.items() if called not in map_.outside]
    for wire in (*scene.done, *scene.now):
        scene._tube(c, view, [(x, y, 0) for x, y in wire.way()], wire.colors[0], 1.5)
    for p in places:
        body = p.face.items[0]
        with c.moved(*view.matrix()), c.moved(*p.matrix()):
            for item in p.face.items:
                if item.kind == "port":  # what is on the other side looks over the edge
                    c.fill(item.path, "#cdd3d9")
                    c.line(item.path, "#8d96a0", 0.25)
            c.fill(body.path, p.face.color)
            if scene.dark and not p.face.light:
                c.line(body.path, "#56616f", 0.4)
            for piece in p.face.recipe["pieces"]:
                for x, y in piece["at"] if piece["piece"] == "hole" else ():
                    c.fill(ring(x, y, piece["across"] / 2 + 0.45), GOLD)
                    c.fill(ring(x, y, piece["across"] / 2), look["ground"])
            for pin, kind in p.face.ends.items():
                if kind in ("hole", "post"):
                    x, y = p.face.pins[pin]
                    c.fill(ring(x, y, 0.95), GOLD)
                    c.fill(ring(x, y, 0.5), HOLE)
            for spots, r, color, edge in ((waiting, 0.62, *COPPER), (soldered, 1.1, TIN, TIN_SHADE)):
                for called, pin in spots:
                    if called == p.called:
                        x, y = p.face.pins[pin]
                        c.fill(ring(x, y, r), color)
                        c.line(ring(x, y, r), edge, 0.22)


def groups(map_, ends):
    """These holes in groups of neighbors, each marked as one: [[(a part, a pin)]]."""
    out = []
    for end in ends:
        near = [group for group in out if any(one[0] == end[0] and math.dist(map_.places[one[0]].pin(one[1]), map_.places[end[0]].pin(end[1])) < PITCH * 1.2 for one in group)]
        out = [group for group in out if not any(group is one for one in near)] + [[*itertools.chain(*near), end]]
    return out


def mark(c, view, map_, ends, look):
    """One round frame about holes that lie beside each other. Returns (its middle, half its length) on the picture."""
    spots = [view.at(*map_.places[d].pin(p)) for d, p in ends]
    x0, y0, x1, y1 = _bounds(spots)
    r = max(6.0, 1.75 * view.scale)
    path = box(x0 - r, y0 - r, x1 - x0 + 2 * r, y1 - y0 + 2 * r, r)
    c.line(path, look["ground"], max(3.6, view.scale))
    c.line(path, look["ink"], max(1.8, view.scale / 2))
    return ((x0 + x1) / 2, (y0 + y1) / 2), max(x1 - x0, y1 - y0) / 2 + r


def _lens(c, look, at, R, color, draw, dark):
    with c.inside(ring(*at, R)):
        c.fill(ring(*at, R), color)
        draw()
    c.line(ring(*at, R), "#7c8798" if dark else look["ink"], 2)


def turn(map_, batch, before, width, height, dark=False, alone=False):
    """The boards from the side with the names, and beside them turned over with the ends that get a joint now. `batch` are
    the numbers of those wires in `map_`, and `before` the ends that are soldered already. `alone` leaves out the side with
    the names, so that a phone has the other one twice as large."""
    c, scene = Canvas(width, height), Scene(map_, max(batch), dark)
    every = list(itertools.chain(*map_.wires.values()))
    scene.now, scene.done, scene.later, scene.cords, scene.strength = [], [w for w in every if w.n <= max(batch)], [], [], 1.0
    look, sides = scene.look, wiring_words.sides(map_)
    ends = [end for w in every if w.n in batch for end in (w.tail, w.head) if map_.soldered(end)]
    x0, y0, x1, y1 = map_.bounds()
    R = min(136.0, width * 0.24, height * 0.235)
    small, narrow = R * 0.76, width < 440
    low = height - R - 34  # the middle of the big close-up
    gap, high = max(34.0, width * 0.05), height - 2 * R - 34 - 34
    page = (width - 32 - gap) / 2
    k = min(page / (x1 - x0), high / (y1 - y0), 8.0)
    page = min(page, max((x1 - x0) * k, 150.0))  # the two lie at the fold, however wide the room is
    away = (gap + page) / 2
    if alone:
        high = height - 2 * R - 34 - 12
        k, away = min((width - 24) / (x1 - x0), high / (y1 - y0), 8.0), 0
    middle, y = ((x0 + x1) / 2, (y0 + y1) / 2), 6 + high / 2  # in the middle of its room, which a narrow page has more of than it needs
    front, over = View(k, middle, (width / 2 - away, y)), _Mirrored(k, middle, (width / 2 + away, y))
    mine = groups(map_, ends)
    # The close-up belongs to the part and not to the board, whose joints look the same.
    shown = next((group for group in mine if group[0][0] not in map_.clusters[map_.hub]), mine[0])
    edge = 26 if not narrow else 14
    big, done = (max(R + edge, width / 2 - R - 60), low), (min(width - small - edge - 8, width / 2 + small + 60), height - small - 34)
    spots = [over.at(*map_.places[d].pin(p)) for d, p in shown]
    at = tuple(sum(v) / len(spots) for v in zip(*spots))
    c.fill(poly(_hull([*flattened(ring(*at, 4 * k)), *flattened(ring(*big, R))])), look["ink"], look["cone"])
    if not alone:
        scene.draw(c, front)
    back(c, over, scene, soldered=before, waiting=ends)
    for group in mine:
        mark(c, over, map_, group, look)
    if not alone:
        fold, below = width / 2, y + (y1 - y0) * k / 2
        lift = y - (y1 - y0) * k / 2 - 6
        c.line(poly([(fold, lift + 36), (fold, below)], False), look["soft"], 1.5, 0.35, dash=(3, 5))
        r = min(gap, 46.0)
        _arrow(c, [(fold + r * (2 * t - 1), lift + 28 - 20 * math.sin(math.pi * (0.12 + 0.76 * t))) for t in (i / 14 for i in range(15))], look, 112)
        for x, said in zip((width / 2 - away, width / 2 + away), sides):
            c.text(x, below + 20, said, min(13.0, page / wide(said, 13) * 13), look["ink"])
    color, many = _color(map_, shown[0][0]), min(4, len(shown))

    def busy():
        with c.moved(R / 4.6, 0, 0, R / 4.6, big[0] - (0.5 * PITCH * R / 4.6 if many > 1 else 0), big[1] + R * 0.32):
            j = Joint(c)
            if many > 1:
                j.hill(-PITCH)
            j.ring(0)
            j.strand(0)
            j.end(0, 2.0, -0.05)
            for n in range(1, many - 1):
                j.ring(n * PITCH)
                j.end(n * PITCH)
            j.iron(0)

    def row():
        with c.moved(small / 5.1, 0, 0, small / 5.1, done[0], done[1] + small * 0.24):
            for n in range(many):
                Joint(c).hill((n - (many - 1) / 2) * PITCH)

    _lens(c, look, big, R, color, busy, dark)
    _lens(c, look, done, small, color, row, dark)
    first, last = "Iron on the ring and the wire, then the solder", "Done: a small shiny hill"
    if wide(first, 13) + wide(last, 13) + 48 > width or narrow:
        first, last = "Ring and wire, then the solder", "Done: a shiny hill"
    _caption(c, look, first, big, R, width)
    _caption(c, look, last, done, small, width)
    return c


def loose(map_, numbers, width, height, dark=False):
    """Where the joints of a wire are that may be loose, on the back of the boards, and how a good and a loose one look."""
    c, scene = Canvas(width, height), Scene(map_, len(map_.record["joins"]), dark)
    every = list(itertools.chain(*map_.wires.values()))
    scene.now, scene.done, scene.later, scene.cords = [w for w in every if w.n in numbers], [w for w in every if w.n not in numbers], [], []
    look, ends = scene.look, [end for w in scene.now for end in (w.tail, w.head) if map_.soldered(end)]
    x0, y0, x1, y1 = map_.bounds()
    R = min(120.0, width * 0.21, height * 0.2)
    high = height - 2 * R - 58
    k = min((width - 48) / (x1 - x0), high / (y1 - y0), 8.0)
    view = _Mirrored(k, ((x0 + x1) / 2, (y0 + y1) / 2), (width / 2, 6 + (y1 - y0) * k / 2))
    good, bad = ((width / 2 + way * (R + 16), height - R - 34) for way in (-1, 1))
    first = view.at(*map_.places[ends[0][0]].pin(ends[0][1]))
    c.fill(poly(_hull([*flattened(ring(*first, 2.3 * k)), *flattened(ring(*bad, R))])), look["ink"], look["cone"])
    joined = [end for w in every for end in (w.tail, w.head) if map_.soldered(end)]
    back(c, view, scene, soldered=joined)
    for group in groups(map_, ends):
        mark(c, view, map_, group, look)
    for at, draw, said in ((good, lambda j: j.hill(0), "Good: a small shiny hill"), (bad, lambda j: j.ball(0), "Loose: a ball. Heat it again")):

        def inner(at=at, draw=draw):
            with c.moved(R / 3.9, 0, 0, R / 3.9, at[0], at[1] + R * 0.35):
                j = Joint(c)
                for x in (-PITCH, PITCH):
                    j.ring(x)
                draw(j)

        _lens(c, look, at, R, _color(map_, ends[0][0]), inner, dark)
        c.text(at[0], at[1] + R + 21, said, min(13.0, (2 * R + 24) / wide(said, 13) * 13), look["ink"])
    return c


def led(kind, legs, width, height, dark=False):
    """Which leg of an LED is which, and what goes on it: `legs` is [(the color of its wire, where that goes)] for the long
    one and the short one, and `kind` (the color it shines in, the name of its resistor or None)."""
    from . import part_pictures

    c, look = Canvas(width, height), DARK if dark else LIGHT
    shines, resistor = kind
    k = min(width / 330, height / 300)
    x0, y0 = width / 2, height / 2 - 150 * k
    long, short, at = x0 - 14 * k, x0 + 14 * k, y0 + 84 * k
    core = {"red": "#e0382b", "green": "#3c9a4e", "yellow": "#f0cf2f", "blue": "#2f6fd0", "orange": "#ee8a1d", "white": "#f4f4f0"}.get(shines, "#e0382b")
    lead, rim = "#8f98a3", look["ink"]
    c.fill(shape(f"M{x0 - 26 * k} {y0 + 70 * k}V{y0 + 34 * k}C{x0 - 26 * k} {y0} {x0 + 26 * k} {y0} {x0 + 26 * k} {y0 + 34 * k}V{y0 + 70 * k}Z"), core)
    c.fill(box(x0 - 32 * k, y0 + 68 * k, 58 * k, 14 * k, 2 * k), core)  # its rim is flat on the side of the short leg
    c.line(poly([(x0 + 26 * k, y0 + 66 * k), (x0 + 26 * k, y0 + 84 * k)], False), rim, 2.4)
    ends = at + (92 if resistor else 60) * k, at + 44 * k
    for x, end in zip((long, short), ends):
        c.line(poly([(x, at), (x, end)], False), lead, 4.4 * k)
    if resistor:
        a, b = at + 34 * k, at + 78 * k
        c.fill(box(long - 9 * k, a, 18 * k, b - a, 7 * k), "#dcc59a")
        c.line(box(long - 9 * k, a, 18 * k, b - a, 7 * k), "#a88f5f", 1)
        for n, color in enumerate((*part_pictures.stripes(resistor), "#c39a3a")):
            c.fill(box(long - 9 * k, a + (7 + 8 * n + 4 * (n == 3)) * k, 18 * k, 4 * k), color)
    foot = y0 + 262 * k
    for x, end, (color, _), out in zip((long, short), ends, legs, (-1, 1)):
        ink, edge = wire_colors(color)
        edge = look["wire"] if dark and color == "black" else edge
        way = shape(f"M{x} {end}C{x} {end + 40 * k} {x + out * 34 * k} {foot - 50 * k} {x + out * 34 * k} {foot}")
        c.line(way, edge, 11 * k)
        c.line(way, ink, 8.6 * k)
    size = max(11.0, min(14.0, 13 * k))
    for x, y, words, side in ((long - 18 * k, at + 14 * k, "Long leg: plus", "right"), (long - 18 * k, at + 60 * k, resistor and resistor[:1].upper() + resistor[1:], "right"), (short + 18 * k, at + 14 * k, "Short leg, at the flat side", "left"),
                              (long - 34 * k, foot + 20 * k, f"to {legs[0][1]}", "middle"), (short + 34 * k, foot + 20 * k, f"to {legs[1][1]}", "middle")):
        if words:
            c.text(x, y, words, size, look["ink"], anchor=side)
    return c


def diode(says, width, height, dark=False):
    """Which leg of a diode goes where: `says` is (what is at the plain leg, what is at the striped one). The stripe is at the left, as on the wiring picture."""
    c, look = Canvas(width, height), DARK if dark else LIGHT
    k = min(width / 330, height / 170)
    x, y, size = width / 2, height / 2, max(11.0, min(14.0, 13 * k))
    for way, words in zip((1, -1), says):
        c.line(poly([(x + way * 46 * k, y), (x + way * 130 * k, y)], False), TIN_EDGE, 6.4 * k)
        c.line(poly([(x + way * 46 * k, y), (x + way * 130 * k, y)], False), TIN, 4.6 * k)
        c.text(x + way * 100 * k, y + 34 * k, words, size, look["ink"], anchor="middle")
    body = box(x - 48 * k, y - 23 * k, 96 * k, 46 * k, 6 * k)
    c.fill(body, "#2b3036")
    c.fill(box(x - 34 * k, y - 23 * k, 12 * k, 46 * k), "#dfe4ea")
    c.line(body, "#97a3b1" if dark else "#0b0d10", 1.4)
    c.text(x - 28 * k, y - 34 * k, "Stripe", size, look["ink"], anchor="middle")
    return c
