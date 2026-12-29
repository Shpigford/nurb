"""The steps after the mail, for a circuit board of the person's own: the Pico into its sockets, its two rows, the rows of
pins, and everything plugged in. After the drawings somebody made for them.

The board in each picture comes from its finished file (`board_picture`), in the color its company makes it, so it looks like
the one in somebody's hand. Everything is in mm from its upper left corner, and `s` is how many points one of them has.
"""

import math

from . import board_files, board_picture, footprints, own_board, solder_picture, step_tools
from .canvas import Canvas, box, poly, ring, spin, wide
from .part_face import GOLD, color_in, wire_colors
from .wiring_picture import DARK, LIGHT, _hull, flattened
from .wiring_words import _big, _listed, number

APART = footprints.APART
PICO, PICO_EDGE, METAL, METAL_EDGE, CHIP = "#3aa56c", "#1f6b43", "#cdd3d9", "#8d96a0", "#15181c"
PIN, PIN_EDGE, PIN_SHADE = "#e0bf5c", "#7a5a12", "#a67e2c"
TAPE, TAPE_EDGE, PLASTIC = "#f0d48f", "#a87c30", "#14171c"


class Picture:
    """One of these pictures. Without `painted` the board is green and has only its number on it."""

    def __init__(self, draw, record):
        self.draw, self.record, self.look = draw, record, ("green", "", 1)

    def painted(self, color, title, number):
        out = Picture(self.draw, self.record)
        out.look = color, title, number
        return out

    def pixels(self, width, height, dark=False, scale=2.0):
        c = Canvas(width, height)
        try:
            board = Board(self.record, *self.look, dark)
        except own_board.Refused:  # the step in which it's ordered says why there is none
            return c.pixels(scale)
        self.draw(c, board, width, height)
        return c.pixels(scale)


class Board:
    def __init__(self, record, color, title, number, dark):
        self.record, self.dark, self.look, self.color, self.paper = record, dark, DARK if dark else LIGHT, color, color == "paper"
        self.ink = "#15181c" if self.paper else "#ffffff"  # of what is printed on it
        made = own_board.made(record)
        self.laid, self.hub, self.rows = made.laid, made.module, [row for row in record["own_board"]["rows"] if "solder" not in row]
        self.w, self.h = self.laid.size
        self.data = board_files.packed(board_files.write(made, title, number))
        self.name = board_files.name_of(self.laid, title, number)
        self.paint = board_picture.COLORS[color]
        self.long, self.across = [(hole.at[0], self.h - hole.at[1]) for hole in self.laid.holes if hole.part == self.hub], self.laid.module

    def pins(self, row):
        return [(hole.at[0], self.h - hole.at[1]) for hole in self.laid.holes if hole.part == row["called"]]

    def draw(self, c, x, y, s, back=False):
        with c.moved(1, 0, 0, 1, x, y):
            board_picture.drawn(self.data, s, self.color, back, self.look["ground"], page=c)

    def pico(self, c, x, y, s):
        left, low, long, deep = self.across
        top = self.h - low - deep
        with c.moved(s, 0, 0, s, x, y):
            c.fill(box(left, top, long, deep, 0.6), "#eceff4" if self.paper else PICO)
            c.line(box(left, top, long, deep, 0.6), "#59616b" if self.paper else PICO_EDGE, 0.3)
            for a, b in self.long:
                c.fill(ring(a, b, 0.8), "#e3c27a")
                c.fill(ring(a, b, 0.42), "#8a6a22")
            for shape, color, edge in ((box(left - 1.3, top + deep / 2 - 4, 6.2, 8, 0.5), METAL, METAL_EDGE), (box(left + 10.4, top + 5.4, 3, 3.8, 0.4), "#f1f2f0", METAL_EDGE), (box(left + 19, top + 7, 7, 7, 0.3), CHIP, CHIP)):
                c.fill(shape, color)
                c.line(shape, edge, 0.25)

    def lens(self, c, at, R, draw, color=None):
        with c.inside(ring(*at, R)):
            c.fill(ring(*at, R), color or (self.look["lens"] if self.paper else self.paint[0]))
            with c.moved(1, 0, 0, 1, *at):
                draw()
        c.line(ring(*at, R), "#7c8798" if self.dark else self.look["ink"], 2)

    def cone(self, c, spot, r, to, R):
        c.fill(poly(_hull([*flattened(ring(*spot, r)), *flattened(ring(*to, R))])), self.look["ink"], self.look["cone"])

    def said(self, c, words, x, y, room):
        size = min(13.0, room / wide(words, 13) * 13)
        c.text(x, y, words, size, self.look["ink"])


def _tape(c, x, y, w, h, paper=False):
    c.fill(box(x, y, w, h, 0.3), "#ffffff" if paper else TAPE, 1 if paper else 0.93)
    c.line(box(x, y, w, h, 0.3), "#15181c" if paper else TAPE_EDGE, 0.3 if paper else 0.25, dash=(1, 0.8) if paper else None)


# ---------------------------------------------------------------- the Pico, its sockets and the board, one over the other


def _at(x, y, z=0.0):
    return (x - y) * 0.866, (x + y) * 0.5 - z


def _shade(color, much):
    to = 255 if much > 0 else 0
    return "#" + "".join(f"{round(v + (to - v) * abs(much)):02x}" for v in (int(color[i:i + 2], 16) for i in (1, 3, 5)))


def _block(c, x0, x1, y0, y1, z0, z1, color):
    for corners, much in (([(x1, y0), (x1, y1)], -0.10), ([(x0, y1), (x1, y1)], -0.30)):
        a, b = corners
        c.fill(poly([_at(*a, z0), _at(*b, z0), _at(*b, z1), _at(*a, z1)]), _shade(color, much))
    c.fill(poly([_at(x0, y0, z1), _at(x1, y0, z1), _at(x1, y1, z1), _at(x0, y1, z1)]), _shade(color, 0.12))


def _flat(c, x, y, z, r, color):
    a, b = _at(x, y, z)
    c.fill(solder_picture._oval(a, b, r * 1.22, r * 0.71), color)


def _apart(c, board, width, height):
    ink, (left, low, long, deep) = board.look["ink"], board.across
    rows = sorted({y for _, y in board.long})
    ends = min(x for x, _ in board.long), max(x for x, _ in board.long)
    top = board.h - low - deep
    lift, tall = 17.0, footprints.SOCKET
    high = lift + tall + 13
    edge = 96 if width > 500 else 84  # for the words at the right
    x0, x1, y0, y1 = _at(0, board.h)[0], _at(board.w, 0)[0], _at(left, top, high + 4)[1] - 2, _at(board.w, board.h, -1.6)[1] + 2
    s = min((width - edge - 70) / (x1 - x0), (height - 16) / (y1 - y0), 7.5)
    ox, oy = (width - edge - 60 - (x1 - x0) * s) / 2 - x0 * s + 6, (height - (y1 - y0) * s) / 2 - y0 * s

    def down(x, y, a, b):
        px, py = _at(x, y, a)
        c.line(poly([(px, py), (px, _at(x, y, b)[1])], False), ink, 0.45, flat=True, dash=(1.3, 1.3))

    def tails(y, z, n):
        for x, at in board.long:
            if at == y:
                px, py = _at(x, y, z)
                c.line(poly([(px, py), (px, py + n)], False), "#c39a3a", 0.6)

    with c.moved(s, 0, 0, s, ox, oy):
        _block(c, 0, board.w, 0, board.h, -1.6, 0, "#dfe3ea" if board.paper else board.paint[0])
        for x, y in [(hole.at[0], board.h - hole.at[1]) for hole in board.laid.holes]:
            _flat(c, x, y, 0, 0.95, GOLD)
            _flat(c, x, y, 0, 0.5, CHIP)
        for x, y in board.laid.screws:
            _flat(c, x, board.h - y, 0, 2.05, GOLD)
            _flat(c, x, board.h - y, 0, own_board.HOLE / 2, board.look["ground"])
        for word in (*board.laid.words, board.name):
            if not word.turned and word.says != own_board._short(board.record["devices"][board.hub]["runs"]):  # that one lies under the Pico
                with c.moved(0.866, 0.5, -0.866, 0.5, *_at(word.at[0], board.h - word.at[1])):
                    c.text(0, 0.36 * word.size, word.says, word.size, board.ink)
        a, b, y = *own_board.ARROW, board.h - low - deep / 2
        c.line(poly([_at(b, y), _at(a, y)], False), board.ink, 0.5)
        c.line(poly([_at(a + 1.3, y - 1.2), _at(a, y), _at(a + 1.3, y + 1.2)], False), board.ink, 0.5)
        for y in rows:
            for x in ends:
                down(x, y, lift - 3, 0.4)
            tails(y, lift, 3)
            _block(c, ends[0] - 1.27, ends[1] + 1.27, y - 1.27, y + 1.27, lift, lift + tall, "#2a3038")
            for x, at in board.long:
                if at == y:
                    _flat(c, x, y, lift + tall, 0.55, "#aeb6be")
            for x in ends:
                down(x, y, high - 6, lift + tall + 0.2)
            tails(y, high, 6)
        _block(c, left, left + long, top, top + deep, high, high + 1, "#c3cad4" if board.paper else PICO)
        for x, y in board.long:
            _flat(c, x, y, high + 1, 0.8, "#e3c27a")
        middle = top + deep / 2
        _block(c, left - 1.3, left + 4.6, middle - 4, middle + 4, high + 1, high + 3.6, METAL)
        _block(c, left + 19, left + 26, middle - 3.5, middle + 3.5, high + 1, high + 1.8, "#23272e")
    for x, y, z, words in ((left + long, top + deep * 0.6, high + 0.5, "The Pico"), (ends[1] + 1.27, rows[0], lift + 4, "Its sockets"), (board.w, board.h * 0.35, -0.8, "Your board")):
        px, py = _at(x, y, z)
        px, py, to = ox + px * s + 4, oy + py * s, width - edge
        c.line(poly([(px, py), (to - 8, py)], False), ink, 1.3)
        c.fill(ring(px, py, 2.6), ink)
        c.text(to, py + 4.5, words, 14 if edge > 90 else 13, ink, anchor="left")


# ---------------------------------------------------------------- turned over like a page


def _joint(c, k, many):
    """The iron at work: one joint is done, one gets its solder, and the next ones wait."""
    with c.moved(k, 0, 0, k, -0.5 * APART * k, 1.45 * k):
        j = solder_picture.Joint(c)
        j.ring(-APART)
        _tail(c, -APART)
        j.hill(-APART, tip=False)
        for n in range(many):
            j.ring(n * APART)
        j.strand(0)
        for n in range(many):
            _tail(c, n * APART)
        j.iron(0)


def _hills(c, k):
    with c.moved(k, 0, 0, k, 0, 1.2 * k):
        j = solder_picture.Joint(c)
        for x in (-1.5, -0.5, 0.5, 1.5):
            _tail(c, x * APART)
            j.hill(x * APART, 1.55, tip=False)


def _tail(c, x, high=2.0):
    """The straight square end of a pin."""
    a, top = 0.27, -high * solder_picture.HIGH
    shape = poly([(x - a, 0), (x - a, top), (x, top - 0.16), (x + a, top), (x + a, 0)])
    c.fill(shape, PIN)
    c.fill(poly([(x + 0.06, 0), (x + 0.06, top - 0.1), (x + a, top), (x + a, 0)]), PIN_SHADE, 0.55)
    c.line(shape, PIN_EDGE, 0.05)


def _over(c, board, width, height, front, marks, done, spot, near, far, words):
    """Both sides of the board beside each other, and two close-ups under them. `marks` are the rows that get their joints now."""
    ink, ground = board.look["ink"], board.look["ground"]
    edge, gap = 8, 36
    room = (width - 2 * edge - gap) / 2
    s = min(room / board.w, (height - 100) * 0.42 / board.h)
    a, b, y = width / 2 - gap / 2 - board.w * s, width / 2 + gap / 2, 22
    low = y + board.h * s
    R = max(40.0, min(130.0, (height - low - 62) / 2, width * 0.21))
    one, two, r = (width * 0.29, height - R - 26), (width * 0.74, height - 0.8 * R - 26), 0.8 * R
    behind = lambda at: (b + (board.w - at[0]) * s, y + at[1] * s)  # noqa: E731
    board.cone(c, behind(spot), 3.5 * s, one, R)
    board.draw(c, a, y, s)
    front(a, y, s)
    board.draw(c, b, y, s, back=True)
    for at in done:
        c.fill(ring(*behind(at), 1.05 * s), solder_picture.TIN)
        c.line(ring(*behind(at), 1.05 * s), solder_picture.TIN_SHADE, 0.25 * s)
    for first, last in marks:
        (x0, y0), (x1, _) = sorted((behind(first), behind(last)))
        wait = 1.75 * s
        frame = box(x0 - wait, y0 - wait, x1 - x0 + 2 * wait, 2 * wait, wait)
        c.line(frame, ground, max(3.6, s))
        c.line(frame, ink, max(1.8, s / 2))
    m = width / 2
    c.line(poly([(m, 28), (m, low)], False), board.look["later"] if "later" in board.look else ink, 1.5, alpha=0.35, dash=(3, 5))
    way = [("m", (m - 34, 17)), ("c", (m - 24, 0, m + 24, 0, m + 34, 14))]
    head = poly([(m + 24, 10), (m + 34, 16), (m + 38, 4)], False)
    for color, wide_ in ((ground, 9), (ink, 4)):
        c.line(way, color, wide_)
        c.line(head, color, wide_)
    board.said(c, "The side with the words", a + board.w * s / 2, low + 20, room)
    board.said(c, "Turned over", b + board.w * s / 2, low + 20, room)
    board.lens(c, one, R, lambda: near(R))
    board.lens(c, two, r, lambda: far(r), words[2])
    board.said(c, words[0], one[0], height - 7, width * 0.5)
    board.said(c, words[1], two[0], height - 7, width * 0.44)


def _long_rows(c, board, width, height):
    left, low, long, deep = board.across
    top = board.h - low - deep

    def front(x, y, s):
        board.pico(c, x, y, s)
        with c.moved(s, 0, 0, s, x, y):
            for at in (left + 12.5, left + 38.5):
                _tape(c, at, top - 2.5, 4.6, deep + 5.5, board.paper)

    rows = [sorted(at for at in board.long if at[1] == y) for y in sorted({y for _, y in board.long})]
    _over(c, board, width, height, front, [(row[0], row[-1]) for row in rows], [], rows[1][8], lambda R: _joint(c, R / 4.6, 3), lambda r: _hills(c, r / 5.1),
          ("Iron on ring and tail, then the solder", "Done: a small shiny hill", None))


def _short_rows(c, board, width, height):
    pins = [board.pins(row) for row in board.rows]
    every = [at for row in pins for at in row]

    def front(x, y, s):
        board.pico(c, x, y, s)
        with c.moved(s, 0, 0, s, x, y):
            _tape(c, min(at[0] for at in every) - 5, every[0][1] - 2.1, max(at[0] for at in every) - min(at[0] for at in every) + 10, 4.2, board.paper)

    def side(r):
        """From the side: the short ends through the board, the long ones up, tape over them."""
        k = r / 7.2
        with c.moved(k, 0, 0, k, 0, 0):
            c.fill(box(-9, 1.5, 18, 1.6), "#aab2bd" if board.paper else board.paint[0])
            for i in (-1, 0, 1):
                c.fill(box(i * APART - 0.32, -5.2, 0.64, 10.2), PIN)
                c.line(box(i * APART - 0.32, -5.2, 0.64, 10.2), PIN_EDGE, 0.12)
            c.fill(box(-3.81, -1, 7.62, 2.5, 0.25), "#23282f")
            way = [("m", (-9, 1.35)), ("l", (-6, 1.35)), ("c", (-5, 1.35, -4.7, -5.5, -3.6, -5.5)), ("l", (3.6, -5.5)), ("c", (4.7, -5.5, 5, 1.35, 6, 1.35)), ("l", (9, 1.35))]
            c.line(way, TAPE_EDGE, 0.62)
            c.line(way, TAPE, 0.4)

    many = len(every)
    spot = pins[-1][len(pins[-1]) // 2]
    _over(c, board, width, height, front, [(row[0], row[-1]) for row in pins], board.long, spot, lambda R: _joint(c, R / 4.6, 2), side,
          (f"{_big(number(many))} joints, the same way", "Long ends up, tape over them", board.look["lens"]))


# ---------------------------------------------------------------- everything plugged in


def colors(record, row):
    """The color of each wire of this row, from the first pin to the last."""
    fixed = footprints.COLORS.get(record["devices"][row["called"]]["name"], {})
    return [fixed.get(pin) or color_in(pin) or "gray" for pin, _, _ in row["pins"]]


def whole(record, row):
    """Whether its sockets are one block."""
    return record["devices"][row["called"]]["name"] in footprints.BLOCKS


def _plugged(rows):
    def draw(c, board, width, height):
        R = max(40.0, min(118.0, width * 0.2, height * 0.19))
        s = min((width - 40) / board.w, (height - 2 * R - 62) / board.h)
        x, y = (width - board.w * s) / 2, 6
        put = sorted(rows, key=lambda row: board.pins(row)[0][0])
        middle = [(n + 0.5) / len(put) * width if len(put) > 1 else width / 2 for n in range(len(put))]
        spots = []
        for row, at in zip(put, middle):
            pins = board.pins(row)
            mx, my = sum(p[0] for p in pins) / len(pins), pins[0][1]
            to = at, height - R - 28
            board.cone(c, (x + mx * s, y + my * s), 4.6 * s, to, R)
            spots.append(to)
        board.draw(c, x, y, s)
        board.pico(c, x, y, s)

        def wire(way, color, thick):
            core, edge = wire_colors(color)
            c.line(way, board.look["wire"] if board.dark and color == "black" else edge, thick + max(1.0, 0.14 * thick))
            c.line(way, core, thick)

        def plastic(shape, thin):
            c.fill(shape, PLASTIC)
            c.line(shape, "#7c8798" if board.dark else "#59636f", thin)

        # One goes out to the left and the others to the right, so none lies over the names of another.
        for n, row in enumerate(put):
            pins, tints, left = board.pins(row), colors(board.record, row), n == 0 and len(put) > 1
            for i, (at, tint) in enumerate(zip(pins, tints)):
                level = y + (at[1] + ((len(pins) - 1) / 2 - i if left else i - (len(pins) - 1) / 2) * 1.05) * s
                wire(poly([(x + at[0] * s, level), (-20 if left else width + 20, level)], False), tint, 0.85 * s)
            with c.moved(s, 0, 0, s, x, y):
                if whole(board.record, row):
                    plastic(box(pins[0][0] - 1.35, pins[0][1] - 1.75, pins[-1][0] - pins[0][0] + 2.7, 3.5, 0.5), 0.25)
                else:
                    for at in pins:
                        plastic(box(at[0] - 1.1, at[1] - 1.75, 2.2, 3.5, 0.4), 0.2)
        for row, to in zip(put, spots):
            tints, many = colors(board.record, row), len(row["pins"])
            z = R / 6.2 * min(1.0, 3.4 / many)

            def close(row=row, tints=tints, many=many, z=z):
                with c.moved(1, 0, 0, 1, 0, -1.5 * z):
                    along = [(i - (many - 1) / 2) * APART * 1.25 * z for i in range(many)]
                    for at, tint in zip(along, tints):
                        wire(poly([(at, -1.6 * z), (at, -12 * z)], False), tint, 1.5 * z)
                    if whole(board.record, row):
                        plastic(box(along[0] - 1.6 * z, -1.9 * z, along[-1] - along[0] + 3.2 * z, 3.4 * z, 0.3 * z), 1)
                    for at, (_, label, _) in zip(along, row["pins"]):
                        if not whole(board.record, row):
                            plastic(box(at - 1.4 * z, -1.9 * z, 2.8 * z, 3.4 * z, 0.3 * z), 1)
                        with c.moved(*spin(-90), at + 0.55 * z, 2.1 * z):
                            c.text(0, 0, label, 1.35 * z, board.ink, anchor="right")

            board.lens(c, to, R, close)
            plugs = "one plug" if whole(board.record, row) else f"{many} plugs"
            grounds = [tint for tint, (_, label, _) in zip(tints, row["pins"]) if label == "GND"]
            board.said(c, f"{row['title']}: {plugs}" + (f", {grounds[0]} on GND" if grounds else ""), to[0], height - 7, width / len(put) - 16)

    return draw


# ---------------------------------------------------------------- the steps


def _step(record, draw, **said):
    return {**said, "pictures": [(Picture(draw, record), None, "")]}


def after_the_mail(record):
    """From the envelope to a board with everything soldered on, as steps for Assemble."""
    rows = sorted((row for row in record["own_board"]["rows"] if "solder" not in row), key=lambda row: min(hole.at[0] for hole in own_board.laid(record).holes if hole.part == row["called"]))
    many = sum(len(row["pins"]) for row in rows)
    compare = {"text": "Compare it with these.", "more": "Loose and too much can both be done again. Nothing has to come out."}
    tools = {"tools": [step_tools.IRON], "use": step_tools.said([step_tools.IRON, "Solder", "Tape"])}
    places = rows and _listed([f"{number(len(row['pins']))} at {row['title']}" for row in rows])
    steps = [
        _step(record, _apart, text="Push the Pico into its sockets, then set it on the board.", more="It goes on the side with the words, its USB plug to the end marked “USB here”. You see the Pico’s chips and those words at the same time. All 40 metal tails go through the holes.", says="The Pico over its two rows of sockets, over the board.", arrived=True),
        _step(record, _long_rows, text="Turn it over and solder the two long rows.", more="Tape the Pico to the board first, so nothing slips. Then 40 joints: the four ends first, look that everything lies flat, then the rest. Only the sockets get solder, so the Pico comes out again.", says="The iron on the ring and the tail, then the solder. Done is a small shiny hill.", joints=2 * 20, compare=compare, **tools),
        *([] if not rows else [_step(record, _short_rows, text=f"Put in the {number(many)} pins and solder them.", more=f"{_big(places)}, the short ends into the holes, from the side with the words. Tape holds them while you turn the board over.", says="The long ends stand up, and tape holds them.", joints=many, compare=compare, **tools)]),
    ]
    for step in steps[1:]:
        step["pictures"].append((_Compare(), None, ""))
        step["printed"] = step["pictures"][:1]
    steps[1]["printed"] = steps[1]["pictures"]
    return steps


class _Compare:
    def pixels(self, width, height, dark=False, scale=2.0):
        return solder_picture.compare(width, height, dark).pixels(scale)


def plug_in(record, rows, names, first):
    """The step in which these go onto their pins. `names` are what somebody calls them in a sentence."""
    each = " ".join(f"{row['title']}: {_listed([f'{tint} on {label}' for tint, (_, label, _) in zip(colors(record, row), row['pins'])])}." for row in rows)
    blocks = [f"the {name}" for name, row in zip(names, rows) if whole(record, row)]
    turned = f" Is red not in the middle of the plug of {_listed(blocks)}? Stop, and don’t plug it in." if blocks else ""
    return _step(record, _plugged(rows), text=f"Plug in {_listed([f'the {name}' for name in names])}.",
                 more=f"{'Take the tape off first. ' if first else ''}{'Each cable goes to its own word' if len(rows) > 1 else 'Its cable goes to its word'}, and each color to the name in the picture.{turned}",
                 says=each, on_paper=each)  # a printer with black ink says no colors
