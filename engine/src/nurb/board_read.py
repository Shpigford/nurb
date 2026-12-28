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
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from . import circuit, letterhead

FILES = {
    "GTL": ("Copper,L1,Top", "Positive"), "GBL": ("Copper,L2,Bot", "Positive"), "GTS": ("Soldermask,Top", "Negative"), "GBS": ("Soldermask,Bot", "Negative"),
    "GTO": ("Legend,Top", "Positive"), "GBO": ("Legend,Bot", "Positive"), "GKO": ("Profile,NP", "Positive"),
}
SIDES = ("GTL", "GBL")
NEAR = 0.02  # mm: the same place
PIN = 0.95, 1.10  # a hole for a pin
VIA = 0.3, 0.5
SCREW = 2.6, 2.9
GAP = 0.25  # the least between two pieces of copper
RIM = 0.4
RING = 0.25, 0.2  # the copper round the hole of a pin, and of a way to the other side
HEAD = 2.75  # half of what a screw covers
METAL = 3.6, 4.4  # the copper round its hole, joined to nothing
HOLD = 0.1  # how far two pieces of copper lie over each other at least, or the smallest slip parts them
CLEAR = 0.5  # the hole in the solder mask is not larger round the copper than this
FINE = 0.03  # mm of a pixel, for the print
STRAY = 0.015  # mm² of a word that may lie elsewhere. One wrong letter is 0.03 or more
BACK = "Solder on this side"
NAMES = {"raspberry_pi_pico": "Pico", "raspberry_pi_pico2": "Pico 2", "raspberry_pi_pico_w": "Pico W", "raspberry_pi_pico2_w": "Pico 2 W"}


class Unread(ValueError):
    """Something in a file that nurb never writes."""


# ---- reading


def _strict(ending, text):
    """Raises for a file that is not, line for line, how nurb writes one. What a manufacturer's program would make of anything
    else nobody here knows, so nothing is skipped and nothing is guessed."""
    if ending == "drl":
        want = r"M48\n; #@! TF\.FileFunction,MixedPlating,1,2\nFMAT,2\nMETRIC\n(T\dC\d\.\d{3}\n)+%\nG90\nG05\n(T\d\n(X\d+\.\d{3}Y\d+\.\d{3}\n)+)+M30\n"
        tools = re.findall(r"^(T\d)C", text, re.M), re.findall(r"^(T\d)$", text, re.M)
        ok = tools[0] == tools[1] == [f"T{n}" for n in range(1, len(tools[0]) + 1)]
    else:
        kind, way = (re.escape(one) for one in FILES[ending])
        want = (rf"%TF\.GenerationSoftware,nurb,nurb\*%\n%TF\.Part,Single\*%\n%TF\.FileFunction,{kind}\*%\n%TF\.FilePolarity,{way}\*%\n%FSLAX46Y46\*%\n%MOMM\*%\n%LPD\*%\n"
                r"(%ADD\d\dC,\d+\.\d{3}\*%\n)*G01\*\n((D\d\d\*|X-?\d+Y-?\d+D0[123]\*|G36\*|G37\*)\n)+M02\*\n")
        tools = re.findall(r"^%ADD(\d\d)C", text, re.M)
        ok = tools == [str(n) for n in range(10, 10 + len(tools))]
    if not ok or not re.fullmatch(want, text):
        raise Unread(f"{ending} is not as nurb writes it")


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
                if self.parts[j][0] == side and _between(line, self.parts[j][1]) < -HOLD:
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
    """({(part, pin): [its places]} for every hole the board has to have, where the screws go, its size, what stays free under an antenna)."""
    module, face = record["own_board"]["module"], record["devices"]["board"]["face"]
    (w, h), out, screws, sockets = face["size"], {}, [], []
    rows = {f"{row['called']} {pin}": (row["called"], pin) for row in record["own_board"]["rows"] for pin, _, _ in row["pins"]}
    for piece in face["pieces"]:
        if piece["piece"] == "hole":
            screws += [(x, h - y) for x, y in piece["at"]]
        elif piece["piece"] == "pins":
            (x0, y0), (x1, y1), many = piece["from"], piece["to"], len(piece["pins"])
            line = [(x0 + (x1 - x0) * n / max(1, many - 1), h - y0 - (y1 - y0) * n / max(1, many - 1)) for n in range(many)]
            if set(piece["pins"]) <= set(rows):
                for at, pin in zip(line, piece["pins"]):
                    out.setdefault(rows[pin], []).append(at)
            else:
                sockets += line
    # The Pico by its own picture from above. It says where its plug is, so it can't lie the wrong way round or on its face.
    pico = record["devices"][module]["face"]
    deep, mine = pico["size"][1], []
    for piece in pico["pieces"]:
        if piece["piece"] == "pins":
            (x0, y0), (x1, y1) = piece["from"], piece["to"]
            mine += [((x0 + (x1 - x0) * n / 19, deep - y0 - (y1 - y0) * n / 19), pin) for n, pin in enumerate(piece["pins"])]
    left = min(x for x, _ in sockets) - min(x for (x, _), _ in mine), min(y for _, y in sockets) - min(y for (_, y), _ in mine)
    for n, ((x, y), pin) in enumerate(mine):  # one that nobody uses is still a pin of its own: 5 V on RUN breaks the Pico
        out.setdefault((module, pin or f"unused pin {n}"), []).append((x + left[0], y + left[1]))
    antenna = (left[0] + 42, left[1] + 3.5, left[0] + 51, left[1] + 17.5) if record["devices"][module]["runs"].endswith("_w") else None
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


def _strays(ink, word):
    """How many mm² of this print are not this word, or are missing from it, more than 0.06 mm away from where they belong. Next to
    nothing for the right one, and one wrong letter is a lot more."""
    ys, xs = np.nonzero(ink)
    if not len(ys):
        return math.inf
    ink = ink[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1]
    # Drawn large, and then as large as the print is: its size is not what is asked here.
    page, x = Image.new("L", (6000, 400)), 40.0
    draw = ImageDraw.Draw(page)
    for path, part in letterhead.runs(word, letterhead.BOLD):
        font = ImageFont.truetype(str(path), 200)
        draw.text((x, 60), part, font=font, fill=255)
        x += font.getlength(part)
    want = page.crop(page.point(lambda v: 255 if v > 127 else 0).getbbox())
    high, long = ink.shape
    if abs(long - high * want.width / want.height) > max(3, 0.03 * long) and abs(high - long * want.height / want.width) > 3:
        return math.inf
    want = np.asarray(want.resize(ink.shape[::-1], Image.BOX)) > 127
    wider = lambda one: np.asarray(Image.fromarray(np.pad(one, 2).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5)))[2:-2, 2:-2] > 0  # noqa: E731
    return float((ink & ~wider(want)).sum() + (want & ~wider(ink)).sum()) * FINE**2


def _zone(areas, box):
    """The areas that lie in (x0, y0, x1, y1) with their middle."""
    x0, y0, x1, y1 = box
    middle = lambda area, k: (min(p[k] for p in area) + max(p[k] for p in area)) / 2  # noqa: E731
    return [area for area in areas if x0 < middle(area, 0) < x1 and y0 < middle(area, 1) < y1]


def _apart(areas, gap=1.6):
    """These from left to right, in groups with more than `gap` mm between them."""
    out = []
    for area in sorted(areas, key=lambda area: min(x for x, _ in area)):
        if out and min(x for x, _ in area) - max(x for one in out[-1] for x, _ in one) < gap:
            out[-1].append(area)
        else:
            out.append([area])
    return out


def _is(areas, word, turned=False, mirrored=False):
    if not areas:
        return False
    xs, ys = ([p[k] for area in areas for p in area] for k in (0, 1))
    ink = _ink(areas, (), (min(xs) - 0.1, min(ys) - 0.1, max(xs) + 0.1, max(ys) + 0.1))
    ink = np.rot90(ink, -1) if turned else ink[:, ::-1] if mirrored else ink
    return _strays(ink, word) <= STRAY


# ---- all of it


def faults(data, record, loud, title):
    """What is wrong with this ZIP for this design, in plain sentences. Nothing for one that is right. `loud` is how many mA each
    thing drinks that needs a ground of its own, and `title` what is printed below the Pico."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as pack:
            if sorted(pack.namelist()) != sorted(f"board.{ending}" for ending in (*FILES, "drl")):
                return [f"the ZIP has {', '.join(sorted(pack.namelist()))}"]
            texts = {name.removeprefix("board."): pack.read(name).decode("ascii") for name in pack.namelist()}
        for ending, text in texts.items():
            _strict(ending, text)
        read, drilled = {ending: _gerber(texts[ending]) for ending in FILES}, _drills(texts["drl"])
    except (ValueError, KeyError, TypeError, zipfile.BadZipFile) as exc:
        return [f"a file can't be read: {exc}"]
    out = []
    say = out.append
    at = lambda one: f"at {one[0]:.1f}, {one[1]:.1f}"  # noqa: E731
    dot = lambda line: line[:2] == line[2:4]  # noqa: E731
    pins, screws, (w, h), antenna = _pins(record)
    copper, module = {side: read[side][0] for side in SIDES}, record["own_board"]["module"]
    if any(read[side][1] for side in (*SIDES, "GTS", "GBS", "GKO")):
        say("there is an area where only lines and dots belong")

    # The outline: a rectangle with round corners, once round, never back and never sharp
    rim = read["GKO"][0]
    if any(dot(line) for line in rim) or any(math.dist(a[2:4], b[:2]) > 1e-4 for a, b in zip(rim, [*rim[1:], rim[0]])):
        return [*out, "the outline isn't closed"]
    ways = [math.atan2(d - b, c - a) for a, b, c, d, _ in rim]
    turns = [math.remainder(b - a, math.tau) for a, b in zip(ways, [*ways[1:], ways[0]])]
    xs, ys = ([line[k] for line in rim] for k in (0, 1))
    if max(abs(min(xs)), abs(min(ys)), abs(max(xs) - w), abs(max(ys) - h)) > NEAR:
        say(f"the board is {max(xs) - min(xs):.1f} x {max(ys) - min(ys):.1f} mm, and the design says {w:g} x {h:g}")
    if not (min(turns) > -1e-6 and max(turns) < 0.3 and abs(sum(turns) - math.tau) < 1e-3) or any(min(math.dist(corner, line[:2]) for line in rim) > 0.9 for corner in ((0, 0), (w, 0), (0, h), (w, h))):
        say("the outline isn't the board's")

    # The holes
    places = [one for all_ in pins.values() for one in all_]
    vias, plated, left, open_ends = [], [], list(places), list(screws)
    for x, y, wide in drilled:
        near = next((one for one in (*left, *open_ends) if math.dist(one, (x, y)) < NEAR), None)
        if near in open_ends:
            open_ends.remove(near)
            if not SCREW[0] <= wide <= SCREW[1]:
                say(f"the screw hole {at((x, y))} is {wide:g} mm")
            continue
        plated.append((x, y, wide))
        if near is not None:
            left.remove(near)
            if not PIN[0] <= wide <= PIN[1]:
                say(f"the hole {at((x, y))} is {wide:g} mm, and a pin needs 1")
        elif VIA[0] <= wide <= VIA[1]:
            vias.append((x, y, wide))
        else:
            say(f"a hole {at((x, y))} belongs to nothing")
    out += [f"the hole {at(one)} is missing" for one in left] + [f"the screw hole {at(one)} is missing" for one in open_ends]
    holes = [_dot(*one) for one in drilled]
    if any(_between(a, b) < 0.3 for n, a in enumerate(holes) for b in holes[:n]):
        say("two holes are too close to each other")
    for side in SIDES:
        for line in copper[side]:
            if dot(line) and not any(math.dist(line[:2], one[:2]) < NEAR for one in drilled):
                say(f"a dot of copper {at(line)} has no hole")

    # What is joined, both ways. The wires as they were written have to be what the checks of the wires saw.
    nets = circuit._Wired(record).net_of
    if any(tuple(b) not in nets.get(tuple(a), ()) for a, b in record["own_board"]["wires"]):
        say("the wires are not the ones nurb checked")
    metal = _Metal(copper, plated)
    name = lambda one: f"{one[1]} of {one[0]}"  # noqa: E731
    wants = {**pins, **{("a screw", str(n)): [one] for n, one in enumerate(screws)}}
    owner = {}
    for pin, all_ in wants.items():
        for place in all_:
            if (piece := metal.of(*place)) is None:
                say(f"{name(pin)} has no copper")
            else:
                owner.setdefault(piece, set()).add(pin)
    same = _metals(record)
    for group in same:
        pico = next(one for one in group if one[0] == module)
        for pin in group - {pico}:
            if not any({pin, pico} <= held for held in owner.values()):
                say(f"{name(pin)} doesn't get to {name(pico)}")
    for held in owner.values():
        if len(held) > 1 and not any(held <= group for group in same):
            say(f"{' and '.join(sorted(map(name, held)))} are joined and must not be")
    # The copper round a screw is a piece on each side, and each has its hole in it.
    at_screws = {metal.top(i) for i, (_, line) in enumerate(metal.parts) if any(math.dist(line[:2], one) < NEAR for one in screws)}
    if lost := {metal.top(i) for i in range(len(metal.parts))} - set(owner) - at_screws:
        say(f"{len(lost)} pieces of copper belong to nothing")

    # A pump's current stays off a sensor's ground, and what is measured is on the quiet one
    grounds, measured = [], set()
    for (a, p), (b, q) in record["own_board"]["wires"]:
        (part, pin), pico = ((a, p), q) if b == module else ((b, q), p)
        if pico in ("GP26", "GP27", "GP28"):
            measured.add(part)
        if record["devices"][module]["pins"][pico]["does"] == "ground" and (part, pin) in pins:
            grounds.append((part, metal.of(*pins[part, pin][0])))
    beside = pins[module, "GP28"][0]
    quiet = metal.of(*min(pins[module, "GND"], key=lambda one: math.dist(one, beside)))  # it lies beside GP28
    for part, piece in grounds:
        if part in loud:
            out += [f"the current of {part} runs over the ground of {other}" for other, more in grounds if other != part and more == piece]
            if piece == quiet:
                say(f"the current of {part} runs over the quiet ground")
        elif part in measured and piece != quiet:
            say(f"{part} is measured and isn't on the quiet ground")

    # Wide enough, and never through a small hole: every line of a piece of copper for all that is wired to it
    for piece, held in owner.items():
        supply = any(part == module and record["devices"][module]["pins"].get(pin, {}).get("does") in ("supply", "need", "ground") for part, pin in held)
        strong = sum(loud.get(part, 0) for part in {part for part, _ in held}) if supply else 0
        need = _wide(strong) if supply else 0.25
        for i, (_, line) in enumerate(metal.parts):
            if metal.top(i) == piece and not dot(line) and line[4] < need - 1e-6:
                say(f"the trace {at(line)} is {line[4]:g} mm wide and needs {need:.2f}")
        if supply and any(part in loud for part, _ in held) and any(metal.of(x, y) == piece for x, y, _ in vias):
            say(f"the current of {' and '.join(sorted({part for part, _ in held if part in loud}))} goes through a hole that is too small for it")

    # Distances
    parts = [(metal.top(i), side, line) for i, (side, line) in enumerate(metal.parts)]
    for n, (a, side, line) in enumerate(parts):
        for b, other, more in parts[:n]:
            if a != b and side == other and (gap := _between(line, more)) < GAP:
                say(f"only {gap:.2f} mm between two pieces of copper {at(line)}")
        x0, x1, y0, y1 = min(line[0], line[2]), max(line[0], line[2]), min(line[1], line[3]), max(line[1], line[3])
        if min(x0, y0, w - x1, h - y1) - line[4] / 2 < RIM:
            say(f"copper is too close to the edge {at(line)}")
        if a not in at_screws and any(_between(line, _dot(*one, 2 * HEAD)) < 0 for one in screws):
            say(f"copper is under the head of a screw {at(line)}")
        if antenna:
            a0, b0, a1, b1 = antenna
            frame = [(a0, b0, a1, b0, 0), (a1, b0, a1, b1, 0), (a1, b1, a0, b1, 0), (a0, b1, a0, b0, 0)]
            if a0 < line[0] < a1 and b0 < line[1] < b1 or any(_between(line, one) < 0 for one in frame):
                say(f"copper is under the antenna {at(line)}")
    ring = lambda layer, place: max((line[4] for line in read[layer][0] if dot(line) and math.dist(line[:2], place) < NEAR), default=0)  # noqa: E731
    for side in SIDES:
        for x, y, wide in plated:
            if (ring(side, (x, y)) - wide) / 2 < RING[(x, y, wide) in vias] - 1e-6:
                say(f"too little copper round the hole {at((x, y))}")
        out += [f"the copper round the screw {at(one)} is wrong" for one in screws if not METAL[0] <= ring(side, one) <= METAL[1]]

    # The solder mask: open at every pin and screw on both sides, and nowhere else
    for ending, side in (("GTS", "GTL"), ("GBS", "GBL")):
        for place in (*places, *screws):
            if not ring(side, place) <= ring(ending, place) <= ring(side, place) + CLEAR:
                say(f"the solder mask is wrong {at(place)}")
        for line in read[ending][0]:
            if not dot(line) or not any(math.dist(line[:2], one) < NEAR for one in (*places, *screws)):
                say(f"the solder mask is open {at(line)}, and nothing is there")

    # The words, read off the finished print
    lines, ink = read["GTO"]
    for areas, strokes in ((ink, lines), (read["GBO"][1], read["GBO"][0])):
        if any(not (0.2 <= x <= w - 0.2 and 0.2 <= y <= h - 0.2) for area in areas for x, y in area) or any(not (0.2 <= v <= side - 0.2) for a, b, c, d, _ in strokes for v, side in ((a, w), (b, h), (c, w), (d, h))):
            say("the print goes over the edge")
        for place in (*places, *screws):
            r = ring("GTL", place) / 2
            if _ink(areas, strokes, (place[0] - r, place[1] - r, place[0] + r, place[1] + r)).any():
                say(f"print lies on the pin {at(place)}")
    if (_ink(ink, (), (0, 0, w, h)) & _ink((), lines, (0, 0, w, h))).any():
        say("a printed line runs through a word")
    pico = [one for (part, _), all_ in pins.items() if part == module for one in all_]
    x0, x1, y0, y1 = min(x for x, _ in pico), max(x for x, _ in pico), min(y for _, y in pico), max(y for _, y in pico)
    for row in record["own_board"]["rows"]:
        spots = [pins[row["called"], pin][0] for pin, _, _ in row["pins"]]
        for (x, y), (_, label, _) in zip(spots, row["pins"]):
            if not _is(_zone(ink, (x - 1.2, y1 + 1.5, x + 1.2, y - 1.5)), label, turned=True):
                say(f"the print beside {row['title']} doesn't say {label}")
        middle = (spots[0][0] + spots[-1][0]) / 2
        over = _apart(_zone(ink, (0, spots[0][1] + 1.5, w, h)))
        if not over or not _is(min(over, key=lambda group: abs(min(x for one in group for x, _ in one) + max(x for one in group for x, _ in one) - 2 * middle)), row["title"]):
            say(f"the print over the pins doesn't say {row['title']}")
    inside = _apart(_zone(ink, (x0, y0 + 1.5, x1, y1 - 1.5)), 2.5)
    if len(inside) != 2 or not _is(inside[0], "USB here") or not _is(inside[1], NAMES[record["devices"][module]["runs"]]):
        say("the print where the Pico goes is wrong")
    else:
        # The arrow: all its lines are left of the words, and the two short ones meet where it is furthest left.
        arrow = [line for line in lines if x0 < line[0] < x1 and y0 + 1.5 < line[1] < y1 - 1.5 and y0 + 1.5 < line[3] < y1 - 1.5]
        ends = [end for line in arrow for end in (line[:2], line[2:4])]
        tip = min(ends, default=(0, 0))
        if len(arrow) != 3 or sum(math.dist(end, tip) < 1e-6 for end in ends) != 3 or max(x for x, _ in ends) > min(x for one in inside[0] for x, _ in one) or _usb(record) != "left":
            say("the arrow doesn't point at the USB plug")
    if not _is(_zone(ink, (0, 0, w, y0 - 1.5)), title):
        say(f"the print below the Pico doesn't say {title}")
    if read["GBO"][0] or not _is(read["GBO"][1], BACK, mirrored=True):
        say(f"the back doesn't say {BACK}")
    return list(dict.fromkeys(out))


def _usb(record):
    """At which end of the Pico's picture its plug is."""
    face = record["devices"][record["own_board"]["module"]]["face"]
    plug = next(piece for piece in face["pieces"] if piece["piece"] == "usb")
    return "left" if plug["at"][0] + plug["size"][0] / 2 < face["size"][0] / 4 else "right"
