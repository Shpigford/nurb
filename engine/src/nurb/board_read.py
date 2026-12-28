"""Opens a finished ZIP of a circuit board and holds it against the design: `faults(zip, record)` is every way it is wrong.

It knows nothing of how the board was laid out. It never sees `own_board`, `board_traces` or `board_files`, and has its own
reading of the files and its own geometry. What it holds them against is what the person has: the wires as the design wrote
them, the picture of the board with its pins, the picture of the Pico from above, and what each part drinks. A checker with
the same table as the maker agrees with every mistake, so a new number here comes from somewhere else than there.
"""

import io
import math
import re
import zipfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from . import circuit, letterhead

FILES = {"GTL", "GBL", "GTS", "GBS", "GTO", "GBO", "GKO"}
SIDES = ("GTL", "GBL")
NEAR = 0.02  # mm: the same place
PIN = 0.95, 1.10  # a hole for a pin
VIA = 0.3, 0.5
SCREW = 2.6, 2.9
GAP = 0.25  # the least between two pieces of copper
RIM = 0.4
RING = 0.25, 0.2  # the copper round the hole of a pin, and of a way to the other side
HEAD = 2.75  # half of what a screw covers
CLEAR = 0.5  # the hole in the solder mask is not larger round the copper than this
FINE = 0.05  # mm of a pixel, for the print
ALIKE = 0.72  # how much of a word has to lie where it should


class Unread(ValueError):
    """Something in a file that nurb never writes."""


# ---- reading


def _gerber(text):
    """([(x1, y1, x2, y2, how wide)], [an area as points]). A dot is a line without a length."""
    lines, areas, area, tools, tool, at, scale, unit = [], [], None, {}, None, (0, 0), None, False
    text = text.replace("\n", "").replace("\r", "")
    for block, word in re.findall(r"%([^%]*)%|([^%*]*)\*", text):
        if block:
            for one in filter(None, block.split("*")):
                if one.startswith(("TF.", "TA.", "TO.", "TD")) or one == "LPD":
                    continue
                if one == "MOMM":
                    unit = True
                elif found := re.fullmatch(r"FSLAX(\d)(\d)Y\1\2", one):
                    scale = 10 ** -int(found[2])
                elif found := re.fullmatch(r"ADD(\d+)C,([\d.]+)", one):
                    tools[found[1]] = float(found[2])
                else:
                    raise Unread(one)
            continue
        if word in ("G01", "M02", "") or word.startswith("G04"):
            continue
        if word == "G36":
            area = []
        elif word == "G37":
            if len(area) < 4 or area[0] != area[-1]:
                raise Unread("an area that isn't closed")
            areas.append(area[:-1])
            area = None
        elif found := re.fullmatch(r"D([1-9]\d+)", word):
            tool = tools[found[1]]
        elif found := re.fullmatch(r"X(-?\d+)Y(-?\d+)D0([123])", word):
            if scale is None or not unit:
                raise Unread("no unit")
            to = int(found[1]) * scale, int(found[2]) * scale
            if area is not None:
                area.append(to)
            elif found[3] == "1":
                lines.append((*at, *to, tool))
            elif found[3] == "3":
                lines.append((*to, *to, tool))
            at = to
        else:
            raise Unread(word[:40])
    if not text.endswith("M02*"):
        raise Unread("the end is missing")
    return lines, areas


def _drills(text):
    """[(x, y, how wide)]."""
    rows = [row.strip() for row in text.splitlines() if row.strip()]
    if rows[0] != "M48" or rows[-1] != "M30" or "METRIC" not in rows:
        raise Unread("no list of holes in mm")
    tools, tool, out = {}, None, []
    for row in rows[1:-1]:
        if row.startswith(";") or row in ("FMAT,2", "METRIC", "%", "G90", "G05"):
            continue
        if found := re.fullmatch(r"(T\d+)C(\d+\.\d+)", row):
            tools[found[1]] = float(found[2])
        elif row in tools:
            tool = tools[row]
        elif found := re.fullmatch(r"X(-?\d+\.\d+)Y(-?\d+\.\d+)", row):
            out.append((float(found[1]), float(found[2]), tool))
        else:
            raise Unread(row[:40])
    return out


# ---- geometry


def _between(a, b):
    """How far two round-ended lines are from each other, less than nothing where they overlap."""
    p, q, r, s = (np.array(v, dtype=float) for v in (a[:2], a[2:4], b[:2], b[2:4]))
    cross = lambda u, v: u[0] * v[1] - u[1] * v[0]  # noqa: E731

    def to(point, one, other):
        long = (other - one) @ (other - one)
        t = np.clip((point - one) @ (other - one) / long, 0, 1) if long else 0
        return float(np.linalg.norm(point - one - t * (other - one)))

    d1, d2 = cross(q - p, r - p) * cross(q - p, s - p), cross(s - r, p - r) * cross(s - r, q - r)
    middle = 0.0 if d1 < 0 and d2 < 0 else min(to(p, r, s), to(q, r, s), to(r, p, q), to(s, p, q))
    return middle - a[4] / 2 - b[4] / 2


def _dot(x, y, across=0.0):
    return x, y, x, y, across


class _Metal:
    """What is one piece of copper, through the holes too."""

    def __init__(self, copper, holes):
        self.parts = [(side, line) for side in SIDES for line in copper[side]]
        self.up = list(range(len(self.parts)))
        for i, (side, line) in enumerate(self.parts):
            for j in range(i):
                if self.parts[j][0] == side and _between(line, self.parts[j][1]) < -1e-4:
                    self._join(i, j)
        for x, y, _ in holes:
            here = self._at(x, y)
            for i in here[1:]:
                self._join(here[0], i)

    def top(self, i):
        while self.up[i] != i:
            i = self.up[i]
        return i

    def _join(self, i, j):
        self.up[self.top(i)] = self.top(j)

    def _at(self, x, y):
        return [i for i, (_, line) in enumerate(self.parts) if _between(line, _dot(x, y)) <= 0]

    def of(self, x, y):
        """The piece of copper at a place, or None."""
        return next((self.top(i) for i in self._at(x, y)), None)


# ---- what the design says


def _pins(record):
    """({(part, pin): [its places]} for every hole the board has to have, where the screws go, its size)."""
    module, face = record["own_board"]["module"], record["devices"]["board"]["face"]
    (w, h), out, screws, sockets = face["size"], {}, [], []
    for piece in face["pieces"]:
        if piece["piece"] == "hole":
            screws += [(x, h - y) for x, y in piece["at"]]
        elif piece["piece"] == "pins":
            (x0, y0), (x1, y1), many = piece["from"], piece["to"], len(piece["pins"])
            line = [(x0 + (x1 - x0) * n / (many - 1), h - y0 - (y1 - y0) * n / (many - 1)) for n in range(many)]
            if many == 20:
                sockets += line
                continue
            for at, pin in zip(line, piece["pins"]):
                part = next(row["called"] for row in record["own_board"]["rows"] if pin.startswith(f"{row['called']} ") and pin[len(row["called"]) + 1:] in {p for p, _, _ in row["pins"]})
                out.setdefault((part, pin[len(part) + 1:]), []).append(at)
    # The Pico by its own picture from above. It says where its plug is, so it can't lie the wrong way round or on its face.
    pico = record["devices"][module]["face"]
    deep, mine = pico["size"][1], []
    for piece in pico["pieces"]:
        if piece["piece"] == "pins":
            (x0, y0), (x1, y1) = piece["from"], piece["to"]
            mine += [((x0 + (x1 - x0) * n / 19, deep - y0 - (y1 - y0) * n / 19), pin) for n, pin in enumerate(piece["pins"])]
    left = min(x for x, _ in sockets) - min(x for (x, _), _ in mine), min(y for _, y in sockets) - min(y for (_, y), _ in mine)
    for (x, y), pin in mine:
        out.setdefault((module, pin or "nothing"), []).append((x + left[0], y + left[1]))
    antenna = (left[0] + 42, left[1] + 3.5, 14 - 5, 14) if record["devices"][module]["runs"].endswith("_w") else None
    return out, screws, (w, h), antenna


def _metals(record):
    """[{(part, pin)}]: what the wires of the design make one piece of metal, on this board."""
    own, groups = record["own_board"], {}
    for (a, p), (b, q) in own["wires"]:
        part, pico = ((a, p), q) if b == own["module"] else ((b, q), p)
        groups.setdefault(pico, {(own["module"], pico)}).add(part)
    return list(groups.values())


def _wide(ma):
    """How wide a trace on the outside of a board has to be for this current, at 10 degrees warmer: IPC-2221, copper of 35 µm, with half as much again."""
    return max(0.25, (ma * 1.5 / 1000 / (0.048 * 10**0.44)) ** (1 / 0.725) / 1.378 * 0.0254)


# ---- the print


def _ink(areas, lines, box):
    """The print inside (x0, y0, x1, y1) as a picture, y up."""
    x0, y0, x1, y1 = box
    out = Image.new("1", (max(1, round((x1 - x0) / FINE)), max(1, round((y1 - y0) / FINE))))
    draw = ImageDraw.Draw(out)
    for area in areas:
        draw.polygon([((x - x0) / FINE, (y1 - y) / FINE) for x, y in area], fill=1)
    for a, b, c, d, wide in lines:
        draw.line([((a - x0) / FINE, (y1 - b) / FINE), ((c - x0) / FINE, (y1 - d) / FINE)], fill=1, width=max(1, round(wide / FINE)))
    return np.asarray(out)


def _says(ink, word):
    """How much of this print is this word: 1 for all of it, and its whole height and length have to be used."""
    ys, xs = np.nonzero(ink)
    if not len(ys):
        return 0.0
    ink = ink[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1]
    font, x = Image.new("L", (4000, 260)), 20.0
    draw = ImageDraw.Draw(font)
    for path, part in letterhead.runs(word, letterhead.BOLD):
        with_ = ImageFont.truetype(str(path), 150)
        draw.text((x, 30), part, font=with_, fill=255)
        x += with_.getlength(part)
    want = np.asarray(font) > 127
    ys, xs = np.nonzero(want)
    want = want[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1]
    if not 0.8 < (ink.shape[1] / ink.shape[0]) / (want.shape[1] / want.shape[0]) < 1.25:
        return 0.0
    same = np.asarray(Image.fromarray(want).resize(ink.shape[::-1]))
    return float((same & ink).sum() / max(1, (same | ink).sum()))


# ---- all of it


def faults(data, record, loud):
    """What is wrong with this ZIP for this design, in plain sentences. Nothing for one that is right. `loud` is how many mA each thing
    drinks that needs a ground of its own."""
    out = []
    say = lambda *words: out.append(" ".join(map(str, words)))  # noqa: E731
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as pack:
            texts = {name.split(".")[-1] if not name.endswith(".XLN") else name[len("board-"):-4]: pack.read(name).decode("ascii") for name in pack.namelist()}
        if set(texts) != FILES | {"PTH", "NPTH"}:
            return [f"the ZIP has {', '.join(sorted(texts))}"]
        read = {ending: _gerber(texts[ending]) for ending in FILES}
        plated, bare = _drills(texts["PTH"]), _drills(texts["NPTH"])
    except (Unread, ValueError, KeyError, TypeError, IndexError, zipfile.BadZipFile) as exc:
        return [f"a file can't be read: {exc}"]
    pins, screws, (w, h), antenna = _pins(record)
    copper = {side: read[side][0] for side in SIDES}
    if any(read[side][1] for side in (*SIDES, "GTS", "GBS", "GKO")):
        say("there is an area where only lines and dots belong")
    at = lambda one: f"at {one[0]:.1f}, {one[1]:.1f}"  # noqa: E731

    # The outline
    rim = read["GKO"][0]
    xs, ys = ([v for line in rim for v in (line[k], line[k + 2])] for k in (0, 1))
    if not rim or any(math.dist(a[2:4], b[:2]) > 1e-4 for a, b in zip(rim, [*rim[1:], rim[0]])):
        return [*out, "the outline isn't closed"]
    if max(abs(min(xs)), abs(min(ys)), abs(max(xs) - w), abs(max(ys) - h)) > NEAR:
        say(f"the board is {max(xs) - min(xs):.1f} x {max(ys) - min(ys):.1f} mm, and the design says {w:g} x {h:g}")

    # A board is a rectangle with round corners: it has all of its area, and turns only one way.
    area = sum(a * d - c * b for a, b, c, d, _ in rim) / 2
    turns = [(a[2] - a[0]) * (b[3] - b[1]) - (a[3] - a[1]) * (b[2] - b[0]) for a, b in zip(rim, [*rim[1:], rim[0]])]
    if not w * h - 8 <= abs(area) <= w * h + 1e-3 or min(turns) < -1e-6 < 1e-6 < max(turns):
        say("the outline isn't the board's")

    # The holes
    places = [one for all_ in pins.values() for one in all_]
    vias = []
    left = list(places)
    for x, y, wide in plated:
        near = next((one for one in left if math.dist(one, (x, y)) < NEAR), None)
        if near is not None:
            left.remove(near)
            if not PIN[0] <= wide <= PIN[1]:
                say(f"the hole {at((x, y))} is {wide:g} mm, and a pin needs 1")
        elif VIA[0] <= wide <= VIA[1]:
            vias.append((x, y, wide))
        else:
            say(f"a hole {at((x, y))} belongs to nothing")
    out += [f"the hole {at(one)} is missing" for one in left]
    left = list(screws)
    for x, y, wide in bare:
        near = next((one for one in left if math.dist(one, (x, y)) < NEAR), None)
        if near is None or not SCREW[0] <= wide <= SCREW[1]:
            say(f"the screw hole {at((x, y))} is wrong")
        else:
            left.remove(near)
    out += [f"the screw hole {at(one)} is missing" for one in left]
    holes = [_dot(*one) for one in (*plated, *bare)]
    if any(_between(a, b) < 0.3 for n, a in enumerate(holes) for b in holes[:n]):
        say("two holes are too close to each other")

    # What is joined, both ways. The wires as they were written have to be what the checks of the wires saw.
    nets = circuit._Wired(record).net_of
    if any(tuple(b) not in nets.get(tuple(a), ()) for a, b in record["own_board"]["wires"]):
        say("the wires are not the ones nurb checked")
    metal = _Metal(copper, plated)
    name = lambda one: f"{one[1]} of {one[0]}"  # noqa: E731
    owner = {}
    for pin, all_ in pins.items():
        for place in all_:
            if (piece := metal.of(*place)) is None:
                say(f"{name(pin)} has no copper")
            else:
                owner.setdefault(piece, set()).add(pin)
    same = _metals(record)
    for group in same:
        pico = next(one for one in group if one[0] == record["own_board"]["module"])
        for pin in group - {pico}:
            if not any({pin, pico} <= held for held in owner.values()):
                say(f"{name(pin)} doesn't get to {name(pico)}")
    for held in owner.values():
        if len(held) > 1 and not any(held <= group for group in same):
            say(f"{' and '.join(sorted(map(name, held)))} are joined and must not be")
    if lost := {metal.top(i) for i in range(len(metal.parts))} - set(owner):
        say(f"{len(lost)} pieces of copper belong to nothing")

    # A pump's current stays off a sensor's ground
    module = record["own_board"]["module"]
    grounds = {}
    for (a, p), (b, q) in record["own_board"]["wires"]:
        (part, pin), pico = ((a, p), q) if b == module else ((b, q), p)
        if record["devices"][module]["pins"][pico]["does"] == "ground" and (part, pin) in pins:
            grounds[part] = metal.of(*pins[part, pin][0])
    for part in loud:
        for other, piece in grounds.items():
            if other != part and part in grounds and piece == grounds[part]:
                say(f"the current of {part} runs over the ground of {other}")
    analog = ("GP26", "GP27", "GP28")
    measured = {a if b == module else b for (a, p), (b, q) in record["own_board"]["wires"] if (q if b == module else p) in analog}
    beside = pins[module, "GP28"][0]
    quiet = metal.of(*min(pins[module, "GND"], key=lambda one: math.dist(one, beside)))  # it lies beside GP28
    for part, piece in grounds.items():
        if part in loud and piece == quiet:
            say(f"the current of {part} runs over the quiet ground")
        elif part in measured and part not in loud and piece != quiet:
            say(f"{part} is measured and isn't on the quiet ground")

    # Wide enough: every line of a piece of copper for all that is wired to it
    for piece, held in owner.items():
        supply = any(part == module and pin != "nothing" and record["devices"][module]["pins"][pin]["does"] in ("supply", "need", "ground") for part, pin in held)
        need = _wide(sum(loud.get(part, 0) for part, _ in held if part != module)) if supply else 0.25
        thin = [line for i, (_, line) in enumerate(metal.parts) if metal.top(i) == piece and line[:2] != line[2:4] and line[4] < need - 1e-6]
        if len(held) > 1 and thin:
            say(f"the trace {at(thin[0])} is {thin[0][4]:g} mm wide and needs {need:.2f}")

    # Distances
    parts = [(metal.top(i), side, line) for i, (side, line) in enumerate(metal.parts)]
    for n, (a, side, line) in enumerate(parts):
        for b, other, more in parts[:n]:
            if a != b and side == other and (gap := _between(line, more)) < GAP:
                say(f"only {gap:.2f} mm between two traces {at(line)}")
        x0, x1, y0, y1 = min(line[0], line[2]), max(line[0], line[2]), min(line[1], line[3]), max(line[1], line[3])
        if min(x0, y0, w - x1, h - y1) - line[4] / 2 < RIM:
            say(f"copper is too close to the edge {at(line)}")
        if any(_between(line, _dot(*one, 2 * HEAD)) < 0 for one in screws):
            say(f"copper is under the head of a screw {at(line)}")
        if antenna and x1 + line[4] / 2 > antenna[0] and x0 - line[4] / 2 < antenna[0] + antenna[2] and y1 + line[4] / 2 > antenna[1] and y0 - line[4] / 2 < antenna[1] + antenna[3]:
            say(f"copper is under the antenna {at(line)}")
    for side in SIDES:
        for x, y, wide in plated:
            ring = max((line[4] for line in copper[side] if line[:2] == line[2:4] and math.dist(line[:2], (x, y)) < NEAR), default=0)
            if (ring - wide) / 2 < RING[(x, y, wide) in vias] - 1e-6:
                say(f"too little copper round the hole {at((x, y))}")

    # The solder mask: open at every pin on both sides, and nowhere else
    for ending, side in (("GTS", "GTL"), ("GBS", "GBL")):
        open_ = read[ending][0]
        for place in places:
            ring = max((line[4] for line in copper[side] if line[:2] == line[2:4] and math.dist(line[:2], place) < NEAR), default=0)
            hole = max((line[4] for line in open_ if math.dist(line[:2], place) < NEAR and line[:2] == line[2:4]), default=0)
            if not ring <= hole <= ring + CLEAR:
                say(f"the solder mask is wrong at the pin {at(place)}")
        for line in open_:
            if line[:2] != line[2:4] or not any(math.dist(line[:2], one) < NEAR for one in (*places, *screws)):
                say(f"the solder mask is open {at(line)}, and nothing is there")

    # The words, read off the finished print
    ink, frames = read["GTO"][1], read["GTO"][0]
    if any(x < -NEAR or y < -NEAR or x > w + NEAR or y > h + NEAR for area in (*ink, *read["GBO"][1]) for x, y in area):
        say("the print goes over the edge")
    for row in record["own_board"]["rows"]:
        spots = [pins[row["called"], pin][0] for pin, _, _ in row["pins"]]
        for (x, y), (_, label, _) in zip(spots, row["pins"]):
            if _says(np.rot90(_ink(ink, (), (x - 1.27, y - 11, x + 1.27, y - 1.6)), -1), label) < ALIKE:
                say(f"the print beside {row['title']} doesn't say {label}")
        # Inside its frame: the line round it is no letter.
        middle, half = (spots[0][0] + spots[-1][0]) / 2, _reach(ink, spots, h)
        if _says(_ink(ink, (), (middle - half, spots[0][1] + 1.6, middle + half, h)), row["title"]) < ALIKE:
            say(f"the print over the pins doesn't say {row['title']}")
    for x, y in places:
        if _ink(ink, frames, (x - 0.8, y - 0.8, x + 0.8, y + 0.8)).any():
            say(f"print lies on the pin {at((x, y))}")
    return list(dict.fromkeys(out))


def _reach(areas, spots, h):
    """Half as wide as the word over these pins is: what lies there, up to the first gap of more than 1.5 mm."""
    middle, low = (spots[0][0] + spots[-1][0]) / 2, spots[0][1] + 1.6
    spans = sorted((min(x for x, _ in area), max(x for x, _ in area)) for area in areas if min(y for _, y in area) > low)
    near = [min(spans, key=lambda s: abs((s[0] + s[1]) / 2 - middle), default=(middle, middle))]
    grown = True
    while grown:
        grown = False
        for span in spans:
            if span not in near and min(abs(span[0] - max(b for _, b in near)), abs(min(a for a, _ in near) - span[1])) < 1.5:
                near.append(span)
                grown = True
    return max(middle - min(a for a, _ in near), max(b for _, b in near) - middle) + 0.1
