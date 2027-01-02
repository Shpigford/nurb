"""What a bought part looks like from the front, drawn from a short recipe of facts: its size, its pins and the larger
shapes that make it easy to recognize.

A recipe is data that an agent writes, and `topics/part-faces.md` is the page it writes them from. Nothing in one
runs, and nurb never takes a maker's logo or artwork. A part without a recipe gets a plain board with the right names.
Millimetres, 0, 0 is the left top corner of the board and y goes down. `Face.pins` is where a wire ends, so it always
ends on the hole that is drawn.
"""

import functools
import json
import math
import re

from .canvas import box, flattened, mix, poly, ring

# What a wire is called: its color and its darker edge.
WIRES = {
    "red": ("#e0382b", "#8f1d14"), "black": ("#23282f", "#050608"), "yellow": ("#f6be14", "#9a7204"), "green": ("#2fa35a", "#16602f"),
    "blue": ("#2f7fe0", "#164a8c"), "orange": ("#f08a24", "#96500b"), "purple": ("#8d5bd1", "#4e2c80"), "white": ("#f4f5f7", "#8b949e"),
    "brown": ("#8a5a3a", "#4d2f1b"), "gray": ("#9aa3ad", "#555e68"), "pink": ("#f28bb0", "#9c3f63"),
}
SAME = {"grey": "gray", "violet": "purple", "lila": "purple", "silver": "gray", "gold": "yellow", "beige": "white", "cream": "white", "turquoise": "blue", "cyan": "blue"}
BOARDS = {  # a board and what is printed on it
    "black": ("#1d2126", "#eef1f4"), "blue": ("#1f49a5", "#eef1f4"), "navy": ("#23348f", "#eef1f4"), "green": ("#0d8f52", "#eef1f4"), "red": ("#b3262e", "#ffffff"),
    "purple": ("#5b2d86", "#ffffff"), "white": ("#f1f2f0", "#2b3138"), "yellow": ("#e3b93a", "#2b2614"), "plain": ("#3f4a57", "#eef1f4"),
    "cream": ("#f1ecd9", "#4a4636"), "sky": ("#2b7ddb", "#ffffff"), "gray": ("#8f98a3", "#1c2127"), "silver": ("#cdd3d9", "#2b3138"),
}
BODIES = {"black": "#2b3036", "gray": "#4a5057", "blue": "#2b62b8", "silver": "#cdd3d9", "yellow": "#e3b93a", "green": "#2f9e57", "white": "#f1efe8", "orange": "#e2bd7c", "cream": "#e6e0ca", "sky": "#1d63b8", "red": "#c23a32", "brown": "#7a5238"}
LIGHT_BODIES = ("silver", "yellow", "white", "orange", "cream")
LIGHTS = {"white": "#f3d68a", "red": "#e0382b", "green": "#35b56a", "blue": "#4a90e8"}
TERMINALS = {"green": "#2f9e57", "orange": "#e2bd7c", "black": "#30363d", "blue": "#2b62b8", "white": "#efe9d9"}
GOLD, SILVER, DARK, HOLE = "#c9a45c", "#cfd5da", "#15181c", "#0d0f12"
SIDES = {"left": (-1, 0), "right": (1, 0), "top": (0, -1), "bottom": (0, 1)}
FREE = ("pin", "socket", "block", "hole", "screw", "clamp", "bare")  # the ends of single wires, and any other `end` is a plug's kind
# The four pins of the small plug that sensors have in common, in their order, and the color each wire has in every such cable.
SMALL_PLUG = {"QT GND": "black", "QT 3V": "red", "QT SDA": "blue", "QT SCL": "yellow"}
OWN = ("lead", "cable", "socket")  # wires that come with the part, so they lie there loose before their turn
MOST, FAR = 400, 400  # pieces, and mm


def color_in(word):
    """The wire color a word names, like white in "white plug", or None."""
    words = [SAME.get(w, w) for w in re.findall(r"[a-z]+", word.lower())]
    return next((w for w in reversed(words) if w in WIRES), None)


def wire_colors(word):
    """(its color, its edge). A word nurb doesn't know is gray, because a wrong color would mislead."""
    return WIRES[color_in(word) or "gray"]


# ---------------------------------------------------------------- what a recipe may hold

_NUMBER, _WORD, _PLACE, _PLACES, _NUMBERS, _WORDS, _YES = "a number", "a word", "a place, like [4.1, 35]", "a list of places, like [[2.2, 2.2], [24.8, 2.2]]", "a list of numbers", "a list of names", "true or false"
PIECES = {  # what each needs, and what it may have
    "pins": ({"names": _WORDS, "from": _PLACE, "to": _PLACE}, {"header": _YES, "sunk": _YES, "names_go": ("above", "below", "left", "right"), "printed": _YES, "high": _NUMBER, "quiet": _YES}),  # quiet: found by its row and its column, like b5 on a breadboard
    "hole": ({"at": _PLACES, "across": _NUMBER}, {"ring": _YES}),
    "edge": ({"names": _WORDS, "x": _NUMBERS, "y": _NUMBER}, {"across": _NUMBER, "deep": _NUMBER}),
    "posts": ({"names": _WORDS, "x": _NUMBERS, "y": _NUMBER}, {"across": _NUMBER}),
    "clips": ({"names": _WORDS, "x": _NUMBERS}, {}),
    "screen": ({"at": _PLACE, "size": _PLACE}, {"ribbon": ("left", "right", "bottom"), "says": _WORD}),
    "button": ({"at": _PLACE}, {"size": _NUMBER, "name": _WORD, "color": ("white", "black")}),
    "chip": ({"at": _PLACE, "size": _PLACE}, {"name": _WORD, "legs": _YES}),
    "shield": ({"at": _PLACE, "size": _PLACE}, {"name": _WORD}),
    "round": ({"at": _PLACE, "across": _NUMBER}, {"kind": ("can", "mesh", "lens", "plain"), "color": tuple(BODIES)}),
    "usb": ({"at": _PLACE}, {"size": _PLACE, "side": tuple(SIDES), "middle": _NUMBER}),
    "plug": ({"at": _PLACE, "size": _PLACE, "names": _WORDS}, {"wires": _NUMBER, "printed": _YES, "high": _NUMBER}),
    "terminal": ({"at": _PLACE, "size": _PLACE, "wires_from": tuple(SIDES)}, {"names": _WORDS, "wires": _NUMBER, "kind": ("screw", "spring"), "color": tuple(TERMINALS), "names_on": _YES}),
    "box": ({"at": _PLACE, "size": _PLACE}, {"color": tuple(BODIES), "name": _WORD, "corner": _NUMBER, "high": _NUMBER}),
    "light": ({"at": _PLACES}, {"color": tuple(LIGHTS)}),
    "small": ({"at": _PLACES}, {}),
    "antenna": ({"at": _PLACE}, {}),
    "line": ({"from": _PLACE, "to": _PLACE}, {"thick": _NUMBER}),
    "word": ({"at": _PLACE, "says": _WORD}, {"high": _NUMBER, "align": ("left", "middle", "right"), "turned": _YES}),
    # Things that are no boards.
    "lead": ({"names": _WORDS, "at": _PLACE, "side": tuple(SIDES)}, {"around": ("black", "white", "gray", "none"), "housing": ("black", "white", "red")}),
    "cable": ({"names": _WORDS, "colors": _WORDS, "at": _PLACE, "side": tuple(SIDES)}, {}),
    "which": ({"at": _PLACE}, {"high": _NUMBER}),
}
WIRED = ("pins", "edge", "posts", "clips", "usb", "plug", "terminal", "lead", "cable")  # these may say `pins`, the names in the design


def clean(recipe):
    """The recipe with nothing in it but what one holds. Raises ValueError that says what to change."""

    def need(ok, why):
        if not ok:
            raise ValueError(f"face: {why}")

    def number(v, low=-FAR):
        need(type(v) in (int, float) and math.isfinite(v) and low <= v <= FAR, f"{v!r} is not a size in mm")
        return round(float(v), 3)

    def word(v, most=60, empty=False):
        need(isinstance(v, str) and len(v) <= most and (empty or v.strip()), f"{v!r} is not a short word")
        return v.strip()

    def place(v):
        need(isinstance(v, (list, tuple)) and len(v) == 2, f"{v!r} is not {_PLACE}")
        return [number(n) for n in v]

    def rows(v, one):
        need(isinstance(v, (list, tuple)) and 0 < len(v) <= 200, f"{v!r} is not a list")
        return [one(n) for n in v]

    def value(v, what, name):
        if isinstance(what, tuple):
            need(v in what, f"{name} is one of {', '.join(what)}, not {v!r}")
            return v
        if what == _YES:
            need(type(v) is bool, f"{name} is true or false")
            return v
        return {_NUMBER: number, _WORD: word, _PLACE: place, _PLACES: lambda v: rows(v, place), _NUMBERS: lambda v: rows(v, number), _WORDS: lambda v: rows(v, lambda w: word(w, 24, True))}[what](v)

    need(isinstance(recipe, dict), 'it is a recipe, like {"size": [27, 27], "color": "blue", "pieces": [...]}. read_guide(topic="part-faces") has the pieces')
    need(not (odd := set(recipe) - {"name", "size", "color", "corner", "thick", "outline", "pieces", "guessed"}), f"a recipe has no {', '.join(sorted(map(str, odd)))}")
    need("size" in recipe, "size is missing: how wide and how high it is, like [27, 27]")
    out = {"size": [max(1.0, v) for v in place(recipe["size"])], "color": value(recipe.get("color", "plain"), tuple(BOARDS), "color"), "corner": number(recipe.get("corner", 1.5), 0), "thick": number(recipe.get("thick", 1.6), 0.2), "pieces": []}
    if recipe.get("outline"):
        out["outline"] = rows(recipe["outline"], place)
        need(len(out["outline"]) > 2, "outline has three points or more")
    if recipe.get("name"):
        out["name"] = word(recipe["name"])
    if recipe.get("guessed"):
        out["guessed"] = rows(recipe["guessed"], word)
    pieces = recipe.get("pieces", [])
    need(isinstance(pieces, (list, tuple)) and len(pieces) <= MOST, f"pieces is a list of up to {MOST}")
    for n, piece in enumerate(pieces, 1):
        need(isinstance(piece, dict) and isinstance(piece.get("piece"), str) and piece["piece"] in PIECES, f"piece {n} is none nurb can draw. Use {', '.join(PIECES)}")
        kind = piece["piece"]
        must, may = PIECES[kind]
        if kind in WIRED:
            may = {**may, "pins": _WORDS}
        lost, odd = [k for k in must if k not in piece], [str(k) for k in piece if k not in must and k not in may and k != "piece"]
        need(not lost, f"piece {n}, {kind}: {', '.join(lost)} is missing")
        need(not odd, f"piece {n}, {kind}, has no {', '.join(odd)}. It takes {', '.join((*must, *may))}")
        row = {"piece": kind, **{k: value(v, {**must, **may}[k], f"piece {n}, {kind}: {k}") for k, v in piece.items() if k != "piece"}}
        many = len(row.get("names", ())) or int(row.get("wires", 2))
        need(all(len(row[k]) == many for k in ("x", "colors", "pins") if k in row and (k != "pins" or kind != "usb")), f"piece {n}, {kind}: names, x, pins and colors have one for each pin")
        out["pieces"].append(row)
    return out


# ---------------------------------------------------------------- a part nobody described


def from_below(device, face):
    """Whether this face is the side of a Pico without its USB port. By the drawing in its data sheet the board is "single
    sided": its port and its chips on one side, its names on the other, and nurb mostly shows the one with the names. Then GP0
    is at the right of VSYS as its port points up. By the maker's 3D model the port reaches 2.52 mm out of the board."""
    if not device.get("runs", "").startswith("raspberry_pi_pico"):
        return False
    port = next((face.outs[p] for p, kind in face.ends.items() if kind == "port"), None)
    if port is None or not {"GP0", "VSYS"} <= face.pins.keys():
        return bool(face.pins) and any(device["pins"].get(p, {}).get("end") == "hole" for p in face.pins)
    (a, b), (c, d) = face.pins["VSYS"], face.pins["GP0"]
    return (d - b) * port[0] - (c - a) * port[1] > 0


def short(name):
    """"Submersible pump, 3 V (4546)" as people say it."""
    return re.split(r"\s*[,(]", name)[0].strip() or name.strip()


def cable(device):
    """[(the pin in its plug, the end of that wire, the wire's color)] of a cable with one plug and loose wires at the other
    end, or None for anything else. Which end is which stands in `end`, or in the names."""
    pins, pairs = device["pins"], device.get("same", ())
    if "runs" in device or len(pairs) < 2 or len(pins) != 2 * len(pairs) or any(it["does"] != "pad" for it in pins.values()) or any(len(pair) != 2 for pair in pairs) or {p for pair in pairs for p in pair} != set(pins):
        return None
    plugged = lambda p: pins[p]["end"] not in FREE if "end" in pins[p] else "plug" in p.lower()  # noqa: E731
    out = []
    for a, b in pairs:
        if plugged(a) == plugged(b):
            return None
        plug, wire = (a, b) if plugged(a) else (b, a)
        out.append((plug, wire, color_in(wire) or color_in(plug) or "gray"))
    return out


def plain(device, flip=False):
    """A recipe from the pins alone: the right names in a readable order, and nothing that might not be there. `flip`
    puts them at the other side, for a part that lies to the left of what it is wired to."""
    if wires := cable(device):
        if all(device["pins"][plug].get("end") == "servo" for plug, _, _ in wires):  # a black box with pins in it, for the plug of a servo
            return {"size": [2.54 * len(wires) + 1.6, 14], "color": "black", "corner": 0.4, "thick": 4.4, "pieces": [{"piece": "connector", "wires": wires, "pins_in_it": True}]}
        return {"size": [2.5 * len(wires) + 2.4, 7.4], "color": "white", "corner": 0.6, "thick": 4.4, "pieces": [{"piece": "connector", "wires": wires}]}
    pins, word = device["pins"], short(device["name"])
    names, size = list(pins), device.get("size")
    if device.get("motor") or all(p.lower() in WIRES or p.lower() in SAME for p in names):
        w, h = (min(max(size[0], 26), 60), min(max(size[1], 18), 40)) if size else (34.0, 22.0)
        high = min(3.2, (w - 4) / len(word) / 0.56)
        return {"size": [w, h], "color": "gray", "corner": 3.0, "thick": 10.0, "pieces": [{"piece": "lead", "names": names, "at": [w if flip else 0, h / 2], "side": "right" if flip else "left"}, {"piece": "word", "at": [w / 2, h / 2 + high * 0.36], "says": word, "high": high}]}
    placed = {p: it["at"] for p, it in pins.items() if "at" in it}
    if placed and len(placed) >= len(pins) - 2 and len({tuple(v) for v in placed.values()}) == len(placed):
        w = max(max(x for x, _ in placed.values()) + 3, 20)
        h = max(max(y for _, y in placed.values()) + 3, 16)
        if size and w - 3 <= size[0] <= 2 * w and h - 3 <= size[1] <= 3 * h:
            w, h = size
        return {"size": [w, h], "color": "plain", "corner": 1.5, "thick": 1.6, "pieces": [{"piece": "pins", "names": [p], "from": [x, h - y], "to": [x, h - y], "high": 1.5} for p, (x, y) in placed.items()]}
    power = [p for p in names if pins[p]["does"] in ("need", "supply", "ground")]
    left, right = (names, []) if len(names) <= 6 or len(power) == len(names) else (power, [p for p in names if p not in power])
    if not left:
        left, right = right, []
    if len(left) > 12:
        left, right = names[: (len(names) + 1) // 2], names[(len(names) + 1) // 2 :]
    h = max(20.0, max(len(left), len(right)) * 3.6 + 8)
    w = max(28.0, 10 + 1.1 * (max(map(len, left)) + max(map(len, right), default=0)), min(len(word), 24) * 1.3 + 4)
    pieces = [{"piece": "word", "at": [w / 2, 3.6], "says": word, "high": min(2.0, (w - 2) / len(word) / 0.62)}]
    if flip:
        left, right = right, left
    for names, x in ((left, 2.6), (right, w - 2.6)):
        if names:
            y = 7.4 + (h - 8 - 3.6 * len(names)) / 2
            pieces.append({"piece": "pins", "names": names, "from": [x, y], "to": [x, y + 3.6 * (len(names) - 1)], "high": 1.7})
    return {"size": [w, h], "color": "plain", "corner": 1.5, "thick": 1.6, "pieces": pieces}


# ---------------------------------------------------------------- the drawing


class Item:
    """One thing that stands on the table: its outline seen from the front, from where to where it stands up, and
    what is painted on its top."""

    def __init__(self, path, low, high, side, paint, kind="", pins=()):
        self.path, self.low, self.high, self.side, self.paint, self.kind, self.pins = path, low, high, side, paint, kind, pins
        self.piece = 0  # which piece of the recipe it is, from 1
        self.mouths = None  # (the way out, how wide each is, where they are) for a terminal: its holes are in its side
        self.points = flattened(path, 8)


def asked(c, x, y, r, paper, ink):
    """A round "?" where nurb doesn't know."""
    c.fill(ring(x, y, r), paper)
    c.line(ring(x, y, r), ink, r * 0.13, dash=[r * 0.42, r * 0.3], flat=True)
    c.text(x, y + r * 0.47, "?", r * 1.3, ink)


def _wide(text, high):
    return len(text) * high * 0.62


class Face:
    def __init__(self, recipe):
        self.recipe = recipe
        self.w, self.h = recipe["size"]
        self.thick = recipe["thick"]
        self.color, self.ink = BOARDS[recipe["color"]]
        self.light = recipe["color"] in ("white", "yellow", "cream", "silver", "gray")
        self.pins, self.ends, self.outs, self.rows, self.colors = {}, {}, {}, {}, {}
        self.says = {}  # what is printed beside a pin, where that isn't its name in the design
        self.others = {}  # {row: [(place, what is printed there)]} of the pins that the design has no name for
        self.stands_for = {}  # {"GND 2": "GND"}, for a name that is there more than once
        self.taken = {p for piece in recipe["pieces"] for p in (piece.get("pins") or piece.get("names") or ())}
        self.ports = {}  # {where a USB port opens: how high its middle is over the board, when its maker says it}
        self.boxes, self.words, self.wrong, self.outside, self.which = [], [], [], [], None
        self.around, self.housing = "black", None  # of its own cable: what is round the wires, and the color of the plug at their end
        self.flat, self.top, self.stand = [], [], []
        for n, piece in enumerate(recipe["pieces"], 1):
            self.now = n
            getattr(self, "_draw_" + piece["piece"])(piece)
        self._check()
        path = self.outline = poly(recipe["outline"]) if "outline" in recipe else box(0, 0, self.w, self.h, recipe["corner"])

        def paint(c):
            c.fill(path, self.color)
            if self.thick >= 5:
                with c.inside(path):
                    c.fill(box(0, self.h * 0.66, self.w, self.h * 0.34), "#000000", 0.07)
                    c.fill(box(0, 0, self.w, self.h * 0.1), "#ffffff", 0.2 if self.light else 0.06)
                    c.line(path, mix(self.color, "#000000", 0.3), 0.5)
            for one in self.flat:
                one(c)
            for one in self.top:
                one(c)

        self.items = [Item(path, 0, self.thick, mix(self.color, "#000000", 0.35), paint, "body"), *self.stand]

    # ---- what every piece uses

    def _pin(self, piece, i, name, x, y, kind, out):
        """Where a wire ends. A name that is there twice gets a number: GND, GND 2."""
        says, name = name, piece["pins"][i] if "pins" in piece else name
        if not name:
            self.others.setdefault(self.now, []).append(((x, y), says))
            return
        key, n = name, 2
        while key in self.pins or (n > 2 and key in self.taken):
            key, n = f"{name} {n}", n + 1
        if key != name:
            self.stands_for[key] = name
        if says and says != name:
            self.says[key] = says
        self.pins[key], self.ends[key], self.outs[key], self.rows[key] = (x, y), kind, out, self.now

    def _write_name(self, says, x, y, high, align="middle", color=None, turned=False, room=True):
        if not says:
            return
        long = _wide(says, high)
        left = {"middle": x - long / 2, "left": x, "right": x - long}[align]
        if turned:
            self.words.append((x - high * 0.72, y - long / 2, high * 0.74, long, says, self.now))
        elif room:
            self.words.append((left, y - high * 0.72, long, high * 0.74, says, self.now))
        ink = color or self.ink
        self.top.append(lambda c: c.text(x, y, says, high, ink, anchor=align, turn=90 if turned else 0))

    def _box(self, kind, x, y, w, h, out=False):
        self.boxes.append((kind, x, y, w, h, out))

    def _on(self, path, high, side, paint, kind="", pins=(), low=None):
        self.stand.append(Item(path, self.thick if low is None else low, self.thick + high, side, paint, kind, pins))
        self.stand[-1].piece = self.now

    def _nearest(self, x, y, across=None):
        """The way out of the board from here, over the nearest edge."""
        ways = {"left": x, "right": self.w - x, "top": y, "bottom": self.h - y}
        if across:
            ways = {k: ways[k] for k in across}
        return SIDES[min(ways, key=ways.get)]

    # ---- the pieces

    def _draw_pins(self, p):
        names, (x0, y0), (x1, y1) = p["names"], p["from"], p["to"]
        n = len(names)
        spots = [(x0 + (x1 - x0) * i / max(1, n - 1), y0 + (y1 - y0) * i / max(1, n - 1)) for i in range(n)]
        up = abs(y1 - y0) > abs(x1 - x0) or (n == 1 and min(x0, self.w - x0) < min(y0, self.h - y0))
        step = math.dist(spots[0], spots[-1]) / (n - 1) if n > 1 else 2.54
        longest, printed, header = max(1, *map(len, names)), p.get("printed", True), p.get("header", False)
        high = min(p.get("high", 1.6), step * 0.56) if up and n > 1 else min(p.get("high", 1.6), step * 0.86 / (longest * 0.62)) if n > 1 else p.get("high", 1.6)
        tilt = not up and high < 0.95 and printed
        way = self._nearest(sum(x for x, _ in spots) / n, sum(y for _, y in spots) / n, ("left", "right") if up else ("top", "bottom"))
        if up and printed and p.get("names_go") == ("left" if way[0] < 0 else "right"):
            way = (-way[0], way[1])  # a wire that left over the names would hide the one it goes to
        if header:
            strip = box(min(x0, x1) - 1.27, min(y0, y1) - 1.27, abs(x1 - x0) + 2.54, abs(y1 - y0) + 2.54, 0.25)
            # An Uno has a row of sockets where other boards have pins.
            posts, sunk = list(spots), p.get("sunk", False)
            self._on(strip, 2.5, "#090b0d", lambda c: (c.fill(strip, DARK), [(c.fill(box(x - 0.78, y - 0.78, 1.56, 1.56, 0.15), "#59626d"), c.fill(box(x - 0.5, y - 0.5, 1.0, 1.0, 0.1), "#000000")) if sunk else c.fill(box(x - 0.42, y - 0.42, 0.84, 0.84, 0.1), "#e6cf97") for x, y in posts]), "post", names)
        for i, (name, (x, y)) in enumerate(zip(names, spots)):
            if name == "?":  # nobody could read it, and a guess there would be believed
                self.top.append(lambda c, x=x, y=y: asked(c, x, y, min(1.6, step * 0.48), "#ffffff", "#15181c"))
                continue
            self._pin(p, i, name, x, y, "post" if header else "hole", way)
            self._box("pin", x - 0.5, y - 0.5, 1, 1)
            if not header:
                self.flat.append(lambda c, x=x, y=y: c.fill(box(x - 0.6, y - 0.6, 1.2, 1.2, 0.2), HOLE) if p.get("quiet") else (c.fill(ring(x, y, 0.95), GOLD), c.fill(ring(x, y, 0.5), HOLE)))
            side = p.get("names_go") or (("right" if x < self.w / 2 else "left") if up else ("below" if y < self.h / 2 else "above"))
            gap = 1.75 if header else 1.45
            if not name or p.get("quiet"):  # nothing is printed there at all
                continue
            if not printed:  # it isn't on this side of the board, so it stands beside it
                left = x < self.w / 2
                if min(x, self.w - x) > 6:  # at the edge nobody would know which one it belongs to, so it stands at the hole, as a note
                    self.top.append(lambda c, name=name, x=x, y=y, left=left: c.text(x + (gap if left else -gap), y + 0.6, name, 1.7, mix(self.color, self.ink, 0.6), bold=False, anchor="left" if left else "right"))
                    continue
                self.outside.append((name, -1.1 if left else self.w + 1.1, y + 0.6, "right" if left else "left"))
            elif tilt:
                self._tilted(name, x + 0.45, y + (gap + 0.5 if side == "below" else -gap), 60 if side == "below" else -60)
            elif side in ("left", "right"):
                self._write_name(name, x + (gap if side == "right" else -gap), y + high * 0.36, high, "left" if side == "right" else "right")
            else:
                self._write_name(name, x, y + (gap + high * 0.72 if side == "below" else -gap), high)

    def _tilted(self, name, x, y, turn):
        self.top.append(lambda c: c.text(x, y, name, 1.35, self.ink, anchor="left", turn=turn))

    def _draw_hole(self, p):
        r = p["across"] / 2
        for x, y in p["at"]:
            self._box("hole", x - r, y - r, 2 * r, 2 * r)
            self.flat.append(lambda c, x=x, y=y: (c.fill(ring(x, y, r + 0.5), GOLD if p.get("ring", True) else self.color), c.fill(ring(x, y, r), HOLE)))

    def _draw_edge(self, p):
        """A gold edge with big holes, for a screw or a clip."""
        d, deep, y = p.get("across", 4), p.get("deep", 5), p["y"]
        body = box(0, 0, self.w, self.h, self.recipe["corner"])
        gaps = []
        for a, b in zip(p["x"], p["x"][1:]):
            u, v = a + d / 2 + 1, b - d / 2 - 1
            many = max(2, round((v - u) / 1.05))
            gaps += [u + (v - u) * i / many for i in range(many + 1)]

        def strip(c):
            with c.inside(body):
                c.fill(box(0, self.h - deep, self.w, deep), GOLD)
                for x in gaps:
                    c.fill(box(x - 0.13, self.h - deep, 0.26, deep), self.color)

        self.flat.insert(0, strip)
        for i, (name, x) in enumerate(zip(p["names"], p["x"])):
            self._pin(p, i, name, x, y, "edge", SIDES["bottom"])
            self._box("pin", x - d / 2, y - d / 2, d, d)
            self.flat.append(lambda c, x=x: (c.fill(ring(x, y, d / 2 + 0.75), GOLD), c.fill(box(x - d / 2 - 0.4, y, d + 0.8, self.h - deep - y + 0.1), GOLD), c.fill(ring(x, y, d / 2 - 0.2), HOLE)))
            self._write_name(name, x, self.h - 1.35, 2, color="#2a2418")

    def _draw_posts(self, p):
        y, d = p["y"], p.get("across", 5.4)
        for i, (name, x) in enumerate(zip(p["names"], p["x"])):
            self._pin(p, i, name, x, y, "hole", self._nearest(x, y, ("top", "bottom")))
            self._box("post", x - d / 2, y - d / 2, d, d)
            self._on(ring(x, y, d / 2), 4, "#9aa2ab", lambda c, x=x: (c.fill(ring(x, y, d / 2), SILVER), c.line(ring(x, y, d / 2), "#8b949c", 0.2), c.fill(ring(x, y, d / 2 - 0.5), "#dfe3e7"), c.fill(ring(x, y, 1.5), HOLE)), "stand")
            self._write_name(name, x, y + d / 2 + 1.9, 1.75)

    def _draw_clips(self, p):
        for i, (name, x) in enumerate(zip(p["names"], p["x"])):
            y = self.h - 3
            self._pin(p, i, f"clip {name}", x, y, "hole", SIDES["bottom"])
            self._box("clip", x - 2.5, self.h - 5.4, 5, 5.2)
            self.flat.append(lambda c, x=x: (c.fill(box(x - 2.5, y - 2.5, 5, 5.3, 2.5), "#c6ccd2"), c.fill(box(x - 2.5, y, 5, 2.8), "#c6ccd2"), c.fill(ring(x, y, 1.5), HOLE)))
            self._write_name(name, x, self.h - 6.1, 1.35)

    def _draw_screen(self, p):
        (x, y), (w, h), side = p["at"], p["size"], p.get("ribbon")
        self._box("screen", x, y, w, h)
        path = box(x, y, w, h, 0.5)
        ribbon = {"left": (x + 0.4, y + 0.4, 2.9, h - 0.8), "right": (x + w - 3.3, y + 0.4, 2.9, h - 0.8), "bottom": (x + 0.4, y + h - 3.3, w - 0.8, 2.9)}.get(side)

        def paint(c):
            c.fill(path, "#0a0c0f")
            c.line(path, "#b9c0c8", 0.22)
            c.fill(box(*ribbon), "#1d5fae") if ribbon else c.fill(box(x + 0.9, y + 0.9, w - 1.8, h - 1.8, 0.3), "#141b24")
            if says := p.get("says"):
                c.text(x + w / 2, y + h / 2 + 1, says, min(2.8, w / len(says) * 1.3), "#8fd0ff")

        self._on(path, 1.4, "#0a0c0f", paint)

    def _draw_button(self, p):
        (x, y), s = p["at"], p.get("size", 6)
        face = {"white": "#f1f2f0", "black": "#2b3036"}.get(p.get("color"), "#aab1b9")
        white = p.get("color") == "white"
        path = box(x - s / 2, y - s / 2, s, s, s * 0.08)
        self._box("button", x - s / 2, y - s / 2, s, s)
        if s > 4:
            self.flat.append(lambda c: [c.fill(box(x + a * s * 0.33 - 0.6, y + b * s * 0.62 - 0.6, 1.2, 1.2, 0.1), "#aeb6be") for a in (-1, 1) for b in (-1, 1)])
        self._on(path, 2.4, mix(face, "#000000", 0.3), lambda c: (c.fill(path, face), c.line(path, "#59616a", 0.2), c.fill(ring(x, y, s * 0.29), "#d5dade" if white else "#23282e")))
        if p.get("name"):
            self._write_name(p["name"], x, y - s / 2 - 1.3 if s > 4 else y + s / 2 + 1.7, 2.6 if s > 4 else 1.2)

    def _named(self, c, p, x, y, w, h, color):
        if name := p.get("name"):
            high = min(1.9, (w - 0.8) / (len(name) * 0.62))
            c.text(x + w / 2, y + h / 2 + high * 0.36, name, high, color)

    def _draw_chip(self, p):
        (x, y), (w, h) = p["at"], p["size"]
        self._box("chip", x, y, w, h)
        if min(w, h) > 3.2 and p.get("legs", True):
            tall = h >= w
            legs = [box(x + o, y + 0.8 + i, 0.6, 0.42) if tall else box(x + 0.8 + i, y + o, 0.42, 0.6) for i in range(int(max(w, h)) - 1) for o in (-0.55, (w if tall else h) - 0.05)]
            self.flat.append(lambda c: [c.fill(leg, "#c4cad0") for leg in legs])
        path = box(x, y, w, h, 0.3)
        self._on(path, 1.1, "#0b0d10", lambda c: (c.fill(path, DARK), c.fill(box(x + 0.12, y + 0.12, w - 0.24, h * 0.3, 0.25), "#ffffff", 0.07), self._named(c, p, x, y, w, h, "#aab3bd")))

    def _draw_shield(self, p):
        (x, y), (w, h) = p["at"], p["size"]
        self._box("shield", x, y, w, h)
        path = box(x, y, w, h, 0.5)
        self._on(path, 1.8, "#aab2ba", lambda c: (c.fill(path, "#cdd3d9"), c.line(path, "#98a1aa", 0.2), c.fill(box(x + 0.8, y + 0.8, w - 1.6, h - 1.6, 0.3), "#d9dee3"), self._named(c, p, x, y, w, h, "#4a5560")))

    def _draw_box(self, p):
        (x, y), (w, h), name = p["at"], p["size"], p.get("color", "black")
        color, high = BODIES[name], p.get("high", 3)
        over = x < 0 or y < 0 or x + w > self.w or y + h > self.h
        path = box(x, y, w, h, p.get("corner", 0.5))

        def paint(c):
            c.fill(path, color)
            c.line(path, mix(color, "#000000", 0.22), 0.2)
            if high >= 1:
                c.fill(box(x + 0.2, y + 0.2, w - 0.4, h * 0.28, 0.3), "#ffffff", 0.1)
            self._named(c, p, x, y, w, h, "#2b3138" if name in LIGHT_BODIES else "#e9edf0")

        if high < 0.5 and not over:  # an area printed on the board, and a word may lie on it
            self.flat.append(paint)
            return
        self._box("box", x, y, w, h, over)
        self._on(path, high, mix(color, "#000000", 0.25), paint, "under" if over else "", low=0 if over else None)

    def _draw_round(self, p):
        (x, y), r, kind = p["at"], p["across"] / 2, p.get("kind", "can")
        self._box("round", x - r, y - r, 2 * r, 2 * r)
        color = BODIES[p["color"]] if "color" in p else None

        def paint(c):
            if kind == "mesh":
                c.fill(ring(x, y, r), "#d3d8dd")
                c.line(ring(x, y, r), "#8b949c", 0.25)
                c.fill(ring(x, y, r * 0.8), "#5b646e")
                c.fill(ring(x, y, r * 0.72), "#2b3138")
                for a in range(-3, 4):
                    for b in range(-3, 4):
                        if math.hypot(a, b) < 3.7:
                            c.fill(ring(x + a * r * 0.17, y + b * r * 0.17, r * 0.05), "#79838e")
                c.fill(ring(x, y, r * 0.14), "#8b949c")
            elif kind == "lens":
                for k, one in ((1, DARK), (0.68, "#0a0c0f"), (0.36, "#24406b")):
                    c.fill(ring(x, y, r * k), one)
                c.line(ring(x, y, r), "#59616a", 0.2)
                c.fill(ring(x - r * 0.14, y - r * 0.16, r * 0.11), "#cfe0ff")
            else:
                c.fill(ring(x, y, r), color or "#4a5057")
                c.line(ring(x, y, r), mix(color or "#4a5057", "#000000", 0.25), 0.25)
                if kind == "can":
                    c.fill(ring(x, y, r * 0.32), "#23282e")

        self._on(ring(x, y, r), {"mesh": 12, "lens": 8}.get(kind, 4), {"mesh": "#aab2ba", "lens": "#0c0e11"}.get(kind, mix(color or "#4a5057", "#000000", 0.25)), paint)

    def _draw_usb(self, p):  # `middle` is how far the middle of its opening is over the board
        (x, y), (w, h), side = p["at"], p.get("size", (7.5, 5.6)), p.get("side", "top")
        self._box("usb", x, y, w, h, True)
        mouth = {"top": (x + w * 0.14, y + 0.5, w * 0.72, 0.9), "bottom": (x + w * 0.14, y + h - 1.4, w * 0.72, 0.9), "left": (x + 0.5, y + h * 0.14, 0.9, h * 0.72), "right": (x + w - 1.4, y + h * 0.14, 0.9, h * 0.72)}[side]
        ox, oy = SIDES[side]
        for i, name in enumerate(p.get("pins", ["USB"])):
            at = x + w / 2 + ox * w / 2, y + h / 2 + oy * h / 2
            self._pin({}, i, name, *at, "port", (ox, oy))
            self.ports[at] = p.get("middle")
        path = box(x, y, w, h, 0.6)
        self._on(path, 2.7, "#99a2ab", lambda c: (c.fill(path, "#cdd3d9"), c.line(path, "#8b949c", 0.2), c.fill(box(*mouth, 0.3), "#8b949c")), "port")

    def _draw_plug(self, p):
        """A white socket with its cable's plug in it."""
        (x, y), (w, h), names = p["at"], p["size"], p["names"]
        n, along = len(names), w >= h
        self._box("plug", x, y, w, h, True)
        way = self._nearest(x + w / 2, y + h / 2, ("top", "bottom") if along else ("left", "right"))
        ox, oy = way
        spots = [(x + w * (i + 1) / (n + 1), y + (0 if oy < 0 else h)) if along else (x + (0 if ox < 0 else w), y + h * (i + 1) / (n + 1)) for i in range(n)]
        path = box(x, y, w, h, 0.6)

        def paint(c):
            c.fill(path, "#f1efe8")
            c.line(path, "#c5c2b6", 0.2)
            for a, b in spots:
                c.line(poly([(a - ox * 0.3, b - oy * 0.3), (a - ox * w * 0.45, b - oy * h * 0.45)], False), "#8f949a", 0.75, flat=True)

        for i, (name, (a, b)) in enumerate(zip(names, spots)):
            self._pin(p, i, name, a, b, "socket", way)
            if not p.get("printed", True):
                continue
            if along:
                self._write_name(name, x + w / 2 + (i - (n - 1) / 2) * 5.2, y + h + 2.2 if oy < 0 else y - 1, 1.75)
            else:
                self._write_name(name, x + w + 1 if ox < 0 else x - 1, y + h / 2 + (i - (n - 1) / 2) * 2.4 + 0.6, 1.6, "left" if ox < 0 else "right")
        self._on(path, 4.4, "#d3d0c4", paint, "socket", names)

    def _draw_connector(self, p):
        """The plug of a cable as it lies in the hand: its open side up on the page, and a wire out of its back for each pin."""
        boxed = p.get("pins_in_it")
        for i, (plug, wire, color) in enumerate(p["wires"]):
            x = 2.07 + 2.54 * i if boxed else 2.45 + 2.5 * i
            self._pin({}, i, plug, x, 0, "mate", (0, -1))
            self._pin({}, i, wire, x, self.h, "socket", (0, 1))
            core = wire_colors(color)[0]
            if boxed:
                self.flat.append(lambda c, x=x, core=core: (c.fill(box(x - 0.9, 0.5, 1.8, 7.4, 0.2), "#33393f"), c.fill(box(x - 0.32, 1.6, 0.64, 6.3, 0.2), "#e0b765"), c.fill(box(x - 0.75, self.h - 1.5, 1.5, 1.5, 0.2), core)))
                continue
            self.flat.append(lambda c, x=x, core=core: (c.fill(box(x - 0.55, 0.7, 1.1, 2.6, 0.2), "#8f949a"), c.fill(box(x - 0.75, self.h - 1.5, 1.5, 1.5, 0.2), core)))
        self.flat.append(lambda c: c.line(box(0, 0, self.w, self.h, 0.6), "#b9b5a7", 0.22))

    def _draw_terminal(self, p):
        """Screws or spring tabs. The wires come in from one side."""
        (x, y), (w, h), side = p["at"], p["size"], p["wires_from"]
        names = p.get("names") or [""] * int(p.get("wires", 2))
        n, spring = len(names), p.get("kind") == "spring"
        color = TERMINALS[p.get("color", "green")]
        self._box("terminal", x, y, w, h, True)
        ox, oy = SIDES[side]
        pitch = (h if ox else w) / n
        path = box(x, y, w, h, 0.5)
        mids = [(x + w / 2 - ox * w * 0.12, y + h * (i + 0.5) / n) if ox else (x + w * (i + 0.5) / n, y + h / 2 - oy * h * 0.1) for i in range(n)]
        mouths = [(x + (w if ox > 0 else 0), b) if ox else (a, y + (h if oy > 0 else 0)) for a, b in mids]

        def paint(c):
            c.fill(path, color)
            c.line(path, mix(color, "#000000", 0.27), 0.2)
            for a, b in mids:
                if spring:
                    tw, th = (w * 0.4, pitch * 0.68) if ox else (pitch * 0.68, h * 0.4)
                    tab = box(a - tw / 2, b - th / 2, tw, th, 0.4)
                    c.fill(tab, mix(color, "#ffffff", 0.2))
                    c.line(tab, mix(color, "#000000", 0.3), 0.2)
                else:
                    r = min(pitch * 0.36, 1.9)
                    c.fill(ring(a, b, r), SILVER)
                    c.line(ring(a, b, r), "#8b949c", 0.2)
                    c.line(poly([(a - r * 0.7, b), (a + r * 0.7, b)], False), "#6d757e", 0.36, flat=True)

        on = p.get("names_on") and ox  # beside its screws, where a board that sits on this one leaves no room for them
        for i, (name, (u, v)) in enumerate(zip(names, mouths)):
            self._pin(p, i, name, u, v, "clamp" if spring else "terminal", (ox, oy))
            if on:
                self.top.append(lambda c, name=name, v=v: c.text(x + 0.25 if ox > 0 else x + w - 0.25, v + 0.42, name, 1.15, "#ffffff", anchor="left" if ox > 0 else "right"))
            elif ox:
                self._write_name(name, x - 1 if ox > 0 else x + w + 1, v + 0.6, 1.6, "right" if ox > 0 else "left")
            else:
                self._write_name(name, u, y - 1 if oy > 0 else y + h + 2, min(1.7, pitch * 0.9 / (max(1, len(name)) * 0.62)))
        self._on(path, 4.4 if spring else 7, mix(color, "#000000", 0.26), paint, "clamp" if spring else "terminal", tuple(p.get("pins") or names))
        self.stand[-1].mouths = (ox, oy), min(pitch * 0.68, 2.9), mouths

    def _draw_light(self, p):
        for x, y in p["at"]:
            self._box("light", x - 1.6, y - 0.8, 3.2, 1.6)
            self.flat.append(lambda c, x=x, y=y: (c.fill(box(x - 1.7, y - 0.8, 3.4, 1.6, 0.2), "#e3e7ea"), c.fill(box(x - 0.9, y - 0.75, 1.8, 1.5, 0.2), LIGHTS[p.get("color", "white")])))

    def _draw_small(self, p):
        for i, (x, y) in enumerate(p["at"]):
            self._box("small", x - 0.9, y - 0.45, 1.8, 0.9)
            self.flat.append(lambda c, i=i, x=x, y=y: (c.fill(box(x - 0.9, y - 0.45, 1.8, 0.9, 0.1), "#c4cad0"), c.fill(box(x - 0.45, y - 0.45, 0.9, 0.9), GOLD if i % 2 else "#22262b")))

    def _draw_antenna(self, p):
        x, y = p["at"]
        self._box("antenna", x, y, 13, 4.6)
        line = [(x + 0.4, y + 4.4)]
        for dx, dy in ((0, -4), (2.6, 0), (0, 3), (2.6, 0), (0, -3), (2.6, 0), (0, 3), (2.6, 0), (0, -3), (2.2, 0), (0, 4)):
            line.append((line[-1][0] + dx, line[-1][1] + dy))
        self.flat.append(lambda c: c.line(poly(line, False), GOLD, 0.7, flat=True))

    def _draw_line(self, p):
        ink = self.ink if self.thick < 5 else mix(self.color, self.ink, 0.25)  # on a body it is an edge, on a board it is printed
        self.flat.append(lambda c: c.line(poly([p["from"], p["to"]], False), ink, p.get("thick", 0.45), flat=True))

    def _draw_word(self, p):
        self._write_name(p["says"], *p["at"], p.get("high", 1.8), p.get("align", "middle"), turned=p.get("turned", False))

    def _draw_lead(self, p):
        """One cable that splits into single wires, like a pump's. `around` is the color of what is round them, or none when they
        come out one by one, and `housing` that of the plug at their end."""
        self.around, self.housing = p.get("around", "black"), p.get("housing")
        (x, y), (ox, oy) = p["at"], SIDES[p["side"]]
        for i, name in enumerate(p["names"]):
            self._pin(p, i, name, x, y, "lead", (ox, oy))
        half = min(2.8, self.recipe["size"][1 if ox else 0] * 0.3) if self.around == "none" else 2.8  # a diode is smaller than what a cable comes out of
        stub = box(min(x - ox * 0.8, x + ox * 1.6) - abs(oy) * half, min(y - oy * 0.8, y + oy * 1.6) - abs(ox) * half, abs(ox) * 2.4 + abs(oy) * 2 * half, abs(oy) * 2.4 + abs(ox) * 2 * half, 0.6)
        shade = mix(self.color, "#000000", 0.08)
        self._on(stub, 1, shade, lambda c: (c.fill(stub, shade), c.line(stub, mix(self.color, "#000000", 0.24), 0.2)), "under")

    def _draw_cable(self, p):
        """A flat cable with one plug, like a servo's."""
        for i, (name, color) in enumerate(zip(p["names"], p["colors"])):
            self._pin(p, i, name, *p["at"], "cable", SIDES[p["side"]])
            self.colors[(p.get("pins") or p["names"])[i]] = color

    def _draw_which(self, p):
        """Where nurb writes which one of several this is."""
        self.which = *p["at"], p.get("high", 2)

    # ---- what plain code can see

    def _check(self):
        say = self.wrong.append

        def hit(a, b, room=0.0):
            return a[0] + room < b[0] + b[2] and b[0] + room < a[0] + a[2] and a[1] + room < b[1] + b[3] and b[1] + room < a[1] + a[3]

        for kind, x, y, w, h, out in self.boxes:
            more = 14 if out else 0.15
            if x < -more or y < -more or x + w > self.w + more or y + h > self.h + more:
                say(f"The {kind} at {x:g}, {y:g} reaches over the edge. The board is {self.w:g} x {self.h:g}.")
        for i, a in enumerate(self.boxes):
            for b in self.boxes[i + 1 :]:
                if {a[0], b[0]} <= {"box", "round"}:  # a servo's horn on its body: that is how a shape is built
                    continue
                if hit(a[1:5], b[1:5], 0.35):
                    say(f"The {a[0]} at {a[1]:g}, {a[2]:g} and the {b[0]} at {b[1]:g}, {b[2]:g} are in the same place.")
        for i, a in enumerate(self.words):
            if a[0] < -0.1 or a[0] + a[2] > self.w + 0.1 or a[1] < -0.1 or a[1] + a[3] > self.h + 0.3:
                say(f'"{a[4]}" runs over the edge.')
            for b in self.words[i + 1 :]:
                if hit(a, b, 0.05 if a[5] == b[5] else -0.25):
                    say(f'"{a[4]}" and "{b[4]}" run into each other.')
            for b in self.boxes:
                if hit(a, b[1:5], 0.3):
                    say(f'"{a[4]}" lies on the {b[0]} at {b[1]:g}, {b[2]:g}.')


def plug(device, order):
    """The face of a cable whose plug has these pins from left to right, the way the socket has them."""
    return _drawn(json.dumps(plain({**device, "same": sorted(device["same"], key=lambda pair: min((order.index(p) for p in pair if p in order), default=len(order)))}), sort_keys=True))


@functools.lru_cache(256)
def _drawn(recipe):
    return Face(json.loads(recipe))


def of(device, wired=(), flip=False):
    """The face of a device: its recipe's, or a plain one when it has none or lacks a pin that a wire goes to."""
    if "face" in device and not cable(device):  # a plug is known by its looks, and nurb knows them
        face = _drawn(json.dumps(device["face"], sort_keys=True))
        if all(p in face.pins for p in wired):
            return face
        device = {k: v for k, v in device.items() if k != "face"}
    face = _drawn(json.dumps(plain(device, flip), sort_keys=True))
    if all(p in face.pins for p in wired):
        return face
    # A wire goes to a pin whose place nobody gave, so the places of the others are no help.
    device = {**device, "pins": {p: {k: v for k, v in it.items() if k != "at"} for p, it in device["pins"].items()}}
    return _drawn(json.dumps(plain(device, flip), sort_keys=True))
