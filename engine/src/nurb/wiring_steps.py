"""The wires as steps of an assembly: everything on the table before the case, one move of the hand each, and water last.

`instructions.assembly_plan` puts them in front of the steps for the case. What is wired together on the table is one
thing from then on, which goes into the piece that holds it before the piece its cables run through closes it.
"""

import json
import re

import numpy as np

from . import board_bench, board_finding, wiring_words
from .part_face import short, wire_colors
from .wiring_map import Map
from .wiring_picture import check, loose, picture

_kept = {}


def of(record):
    """The wired table of a checked record, laid out once: a page asks for it at every step."""
    key = json.dumps(record, sort_keys=True)
    if key not in _kept:
        while len(_kept) > 7:
            _kept.pop(next(iter(_kept)))
        _kept[key] = Table(record)
    return _kept[key]


class Drawn:
    """The picture of one join, drawn at whatever size it is asked for."""

    def __init__(self, table, n):
        self.table, self.n = table, n

    def pixels(self, width, height, dark=False, scale=2.0):
        return picture(self.table.map, self.n, width, height, dark).pixels(scale)


class Checked:
    """The picture of a check in one state."""

    def __init__(self, table, n, test, state, small):
        self.table, self.n, self.test, self.state, self.small = table, n, test, state, small

    def pixels(self, width, height, dark=False, scale=2.0):
        return check(self.small, self.table.map, self.n, self.test, self.state, width, height, dark).pixels(scale)


class Boards:
    """The wired boards, for the step that puts the code on. On a page they stand alone, and the app draws its cable beside them."""

    def __init__(self, table):
        self.table = table

    def pixels(self, width, height, dark=False, scale=2.0):
        from PIL import Image

        from . import wiring_desk

        boards, room = Image.fromarray(wiring_desk.pixels(self.table.map, dark)), (round(width * scale), round(height * scale))
        boards.thumbnail(room)
        out = Image.new("RGBA", room, (0, 0, 0, 0))
        out.paste(boards, ((room[0] - boards.width) // 2, (room[1] - boards.height) // 2))
        return np.asarray(out)


class Table:
    def __init__(self, record):
        self.record, self.map = record, Map(record)
        self.tests = board_bench.tests(record)
        self.devices = {device["piece"]: called for called, device in record["devices"].items() if "piece" in device}
        # The boards that are one thing once they are wired: what sits on each other in the middle.
        self.boards = [record["devices"][c]["piece"] for c in self.map.clusters[self.map.hub] if "piece" in record["devices"][c]]
        through = [join["through_piece"] for join in record["joins"] if "through_piece" in join]
        self.through = max(set(through), key=through.count) if through else None

    def rows(self):
        return wiring_words.rows(self.map)

    def loose(self, wires, closed=True):
        """What the page shows when these wires may be loose: {"title", "more", "says"}. Raises ValueError for a number that is no wire."""
        if not wires or len(wires) > 12 or any(n not in self.map.wires for n in wires):
            raise ValueError("this design has no such wire")
        title, more = wiring_words.tug(self.map, wires, closed)
        kind = self.map.places[self.map.wires[wires[0]][0].head[0]].kind(self.map.wires[wires[0]][0].head[1])
        out = {"title": title, "more": more, "says": " ".join(f"{words}." for words in wiring_words.good_and_loose(kind))}
        # A motor among them can be tried again right there.
        for n, it in self.tests.items():
            if it["test"] == "nudge" and set(wires) & set((said := wiring_words.check(self.map, n, "nudge", it["device"]))["wires"]):
                out["motor"] = {"wire": n, "run": said["run"], "states": said["states"]}
        return out

    def loose_pixels(self, wires, width, height, dark=False, scale=2.0):
        return loose(self.map, wires, width, height, dark).pixels(scale)

    def _join(self, n):
        return {"text": wiring_words.title(self.map, n), "more": wiring_words.sentence(self.map, n), "pictures": [(Drawn(self, n), None, "")], "wire": n,
                "says": " ".join(f"{words}." for words in wiring_words.captions(self.map, n) if words)}

    def before(self, leaves):
        """The steps on the table, as dicts. Cables from outside, like a USB charger's, wait until the end."""
        out, pushed, power, last = [], set(), False, 0
        every = max((n for n in range(1, len(self.record["joins"]) + 1) if n not in self.map.cords), default=0)
        for n, join in enumerate(self.record["joins"], 1):
            if n in self.map.cords:
                continue
            place = join.get("through_piece")
            if power:
                out.append(self._unplug(last, n))
                power = False
            if place in leaves and place not in pushed:
                pushed.add(place)
                out.append(self._push(place, leaves))
            out.append(self._join(n))
            last = n
            if n == every and self.record["programs"]:
                out.append(self._code())
                power = True
            if n in self.tests:
                out.append(self._check(n))
                power = True
        if power:
            out.append(self._unplug(last, None))
        return out

    def _code(self):
        """The code goes on once every wire is in, and before the motor that it runs is tried."""
        name = board_finding.called(self.record["devices"][next(iter(self.record["programs"]))].get("runs"))
        what = "when to water" if any("pump" in device["name"].lower() for device in self.record["devices"].values()) else "what to do"
        return {"text": "Put the code on the board.", "more": f"The code tells the {name} {what}. It’s made for exactly these wires.", "pictures": [(Boards(self), None, "")], "code": True}

    def _only(self, called, joins):
        """The record with the boards in the middle and one more thing, or none."""
        keep = {*self.map.clusters[self.map.hub], *([called] if called else [])}
        rows = [join for n, join in enumerate(self.record["joins"], 1) if n <= joins and n not in self.map.cords and all(d in keep for pair in join["pairs"] for d, _ in pair)]
        return {"devices": {d: it for d, it in self.record["devices"].items() if d in keep}, "joins": rows, "programs": {}}

    def _check(self, n):
        it = self.tests[n]
        said = wiring_words.check(self.map, n, it["test"], it["device"])
        thing = said.pop("thing")
        # A sensor that feels water and a pump that lies in it have a glass. Anything else is seen as it lies on the table.
        wet = bool(said.get("wet")) or "water" in said["text"]
        small = Map(self._only(thing, n), stand=thing) if wet else Map(self._only(thing, n))
        states = ["out", "in", "water"] if said.get("wet") else ["in"] if it["test"] == "nudge" and wet else ["out", "in"]
        pictures = [(Checked(self, n, it["test"] if wet else "plain", state, small), None, "") for state in states]
        return {"text": said["text"], "more": said["more"], "pictures": pictures, "printed": pictures[-1:],
                "check": {"test": it["test"], "wire": n, "states": said["states"], "looks": states, **{k: said[k] for k in ("wet", "run", "wires") if said.get(k)}}}

    def _unplug(self, last, n):
        said = wiring_words.unplug(self.map, n)
        small = Map(self._only(None, last))
        pictures = [(Checked(self, last, "unplug", state, small), None, "") for state in ("in", "out")]
        return {"text": said["text"], "more": said["more"], "pictures": pictures, "printed": pictures[-1:], "check": {"test": "unplug", "states": said["states"], "looks": ["in", "out"]}}

    def after(self):
        """What comes once the case is closed: the plug, and then the water."""
        out = [self._join(n) for n in self.map.cords]
        if any("submersible" in device["name"].lower() for device in self.record["devices"].values()):
            how = [wiring_words.fill(row) for row in self.record.get("water", ())]
            out.append({"text": "Water, last.", "more": " ".join([*how, "The pump must always be under water."]), "pictures": None})
        return out

    def _push(self, place, leaves):
        """All cables that run through one piece, before the first wire is fastened: what hangs on them is often thicker than the hole."""
        cables = {}
        for join in self.record["joins"]:
            if join.get("through_piece") == place and join["kind"] == "wire":
                (a, _), (b, _) = join["pairs"][0]
                called = a if a not in self.map.clusters[self.map.hub] else b
                cables.setdefault(called, []).append(join["color"])
        name = leaves[place]["label"]
        what = {1: "the cable", 2: "both cables"}.get(len(cables), f"all {wiring_words.number(len(cables))} cables")
        things = [f"the {wiring_words._small(wiring_words.thing(self.map, called))}" for called in cables]
        stay = " and ".join([", ".join(things[:-1]), things[-1]] if len(things) > 1 else things)
        shot, view = _pushed(leaves[place]["meshes"], self._middle(leaves), [(self.map.places[c].kind(next(iter(self.map.places[c].face.pins))) == "lead", colors) for c, colors in cables.items()])
        return {"text": f"Push {what} through the {name[:1].lower() + name[1:]}.", "more": f"From the outside in. {stay[:1].upper() + stay[1:]} {'stay' if len(things) > 1 else 'stays'} outside.", "pictures": [(shot, view, "")], "uses": [name]}

    def _middle(self, leaves):
        """Where the boards are, which is the inside of the case."""
        meshes = [mesh for place in self.boards if place in leaves for _, mesh in leaves[place]["meshes"]]
        return np.mean([mesh.bounds.mean(axis=0) for mesh in meshes], axis=0) if meshes else np.zeros(3)

    # ---- the case

    def order(self, blocks, way_of, things=()):
        """The steps for the case in the order hands can do them, or None when the design doesn't say what closes it: first
        what holds the boards, then the boards, then the piece the cables run through, then everything else."""
        boards = next((i for i, b in blocks.items() if set(self.boards) & set(b["leaves"])), None)
        lid = next((i for i, b in blocks.items() if self.through in b["leaves"]), None)
        if boards is None or lid is None or boards == lid or self.through is None:
            return None
        inner, (low, high) = _span(blocks[boards]["meshes"]).mean(axis=0), _span(blocks[lid]["meshes"])
        # What stands round the boards on the other side from the lid.
        way = np.zeros(3)  # the way it closes is across its thin side: up and back can be equally far from the boards
        thin = int(np.argmin(high - low))
        way[thin] = np.sign(((low + high) / 2 - inner)[thin]) or 1.0
        holds = [i for i, b in blocks.items() if i not in (boards, lid) and not b["thing"] and _round(b["meshes"], inner)]
        if not holds:
            return None
        hold = holds[0]
        name = lambda i: blocks[i]["label"][:1].lower() + blocks[i]["label"][1:]  # noqa: E731
        what = "the boards" if len(blocks[boards]["leaves"]) > 1 else f"the {blocks[boards]['label']}"
        many = len({join["pairs"][0][0][0] for join in self.record["joins"] if "through" in join})
        steps = [
            {"ids": [hold], "ways": {hold: way}, "tilt": False},
            {"ids": [boards], "ways": {boards: way}, "tilt": False, "said": f"Lay {what} into the {name(hold)}."},
            {"ids": [lid], "ways": {lid: way}, "tilt": False, "said": f"Close it with the {name(lid)}.",
             "more": f"Pull the {'cable' if many < 2 else 'two cables' if many == 2 else 'cables'} gently through the hole while you close it. No wire may sit under the rim."},
        ]
        there = [hold, boards, lid]
        rest = {i: b for i, b in blocks.items() if i not in there}
        return steps + (self._places(rest, things) or way_of(rest) if rest else [])

    def _places(self, blocks, things):
        """What stands apart from the case, one step for each place it goes to: on your pot, into the glass. None when
        the design doesn't show where that is. A thing that reaches both goes with the last."""
        named = [t for t in things if t["name"] not in ("", "an obstacle")]
        if not named or not blocks:
            return None
        solid = {id(it): _closed(it["meshes"]) for it in (*named, *blocks.values())}
        touch = lambda a, b: _gap(solid[id(a)], solid[id(b)], a["meshes"], b["meshes"]) < 1.5  # noqa: E731
        # A pot with its soil, its saucer and its plant is one place.
        places = []
        for thing in named:
            mine = [p for p in places if any(touch(thing, other) for other in p)]
            places = [p for p in places if p not in mine] + [[one for p in mine for one in p] + [thing]]
        wet = [bool(WET_PLACE.search(" ".join(t["name"] for t in p))) for p in places]
        places = [p for _, p in sorted(zip(wet, places), key=lambda it: it[0])]
        goes = {}
        for i, block in blocks.items():
            at = [n for n, p in enumerate(places) if any(touch(block, thing) for thing in p)]
            goes[i] = at[-1] if at else None
        if all(at is None for at in goes.values()):
            return None
        while lost := [i for i, at in goes.items() if at is None]:
            near = {i: max((goes[k] for k in blocks if goes[k] is not None and touch(blocks[i], blocks[k])), default=None) for i in lost}
            if not any(at is not None for at in near.values()):
                return None  # something floats, and the usual order has words for that
            goes.update({i: at for i, at in near.items() if at is not None})
        steps = []
        for n, place in enumerate(places):
            ids = [i for i in blocks if goes[i] == n]
            if not ids:
                continue
            direct = [sum(touch(blocks[i], thing) for i in ids) for thing in place]
            name = max(zip(direct, [float(np.prod(np.diff(_span(t["meshes"]), axis=0))) for t in place], [t["name"] for t in place]))[2]
            ids.sort(key=lambda i: round(float(_span(blocks[i]["meshes"])[0][2])))  # what goes to the bottom first
            first, rest = name.split(" ", 1) if " " in name else (name, "")
            where = f"the {rest}" if first.lower() in ("a", "an", "the") else name[:1].lower() + name[1:] if first.lower() in ("your", "my") else f"the {name[:1].lower() + name[1:]}"
            what = wiring_words._listed([f"the {self._called(blocks[i])}" for i in ids])
            up = np.array([0, 0, 1.0])
            steps.append({"ids": ids, "ways": {i: up for i in ids}, "tilt": False, "also": [m for t in place for m in t["meshes"]], "said": f"Put {what} {'into' if WET_PLACE.search(name) else 'on'} {where}."})
        return steps

    def _called(self, block):
        """A piece in a sentence: "soil sensor", "soft tube"."""
        called = next((self.devices[p] for p in block["leaves"] if p in self.devices), None)
        return wiring_words._small(wiring_words.thing(self.map, called)) if called else (lambda n: n[:1].lower() + n[1:])(short(block["label"]))


WET_PLACE = re.compile(r"glass|jar|cup|bowl|water|bucket|tank", re.I)


def _closed(meshes):
    """These meshes as one solid to measure from, or None when they don't close."""
    import manifold3d
    import trimesh

    whole = trimesh.util.concatenate([trimesh.Trimesh(m.vertices, m.faces, process=False) for _, m in meshes])
    whole.merge_vertices(digits_vertex=3)
    made = manifold3d.Manifold(manifold3d.Mesh(vert_properties=np.asarray(whole.vertices, dtype=np.float32), tri_verts=np.asarray(whole.faces, dtype=np.uint32)))
    return None if made.is_empty() else made


def _gap(a, b, meshes_a, meshes_b):
    """How far apart two things are, up to 2 mm, from their boxes when one of them has no solid."""
    (low, high), (other_low, other_high) = _span(meshes_a), _span(meshes_b)
    apart = float(np.linalg.norm(np.maximum(0, np.maximum(other_low - high, low - other_high))))
    return apart if apart > 2 or a is None or b is None else a.min_gap(b, 2)


def _span(meshes):
    return np.array([np.min([m.bounds[0] for _, m in meshes], axis=0), np.max([m.bounds[1] for _, m in meshes], axis=0)])


def _round(meshes, point):
    low, high = _span(meshes)
    return bool((low - 1 < point).all() and (point < high + 1).all())


# ---------------------------------------------------------------- the cables in a piece's hole


def _hole(meshes, axis):
    """(where, how wide) the hole is that cables go through: the roundest one you can see through along `axis`, or the
    middle of the piece when there is none."""
    from PIL import Image, ImageDraw
    from scipy import ndimage

    across = [i for i in range(3) if i != axis]
    low, high = _span(meshes)
    step = 0.4
    size = tuple(int(np.ceil((high[i] - low[i]) / step)) + 5 for i in across)
    seen = Image.new("L", size, 0)
    draw = ImageDraw.Draw(seen)
    for _, mesh in meshes:
        flat = (np.asarray(mesh.vertices)[:, across] - low[across]) / step + 2
        for a, b, c in flat[np.asarray(mesh.faces)]:
            draw.polygon([*map(tuple, (a, b, c))], fill=1)
    open_, count = ndimage.label(np.asarray(seen) == 0)
    best = None
    for n, spot in enumerate(ndimage.find_objects(open_), 1):
        rows, cols = spot
        tall, wide = rows.stop - rows.start, cols.stop - cols.start
        if rows.start == 0 or cols.start == 0 or min(tall, wide) * step < 4.5:
            continue
        full = (open_[spot] == n).mean()
        score = abs(full - np.pi / 4) + abs(tall - wide) / max(tall, wide)
        if best is None or score < best[0]:
            best = score, (cols.start + cols.stop) / 2, (rows.start + rows.stop) / 2, min(tall, wide) * step
    where = (low + high) / 2
    if best:
        where[across] = low[across] + (np.array(best[1:3]) - 2) * step
    return where, best[3] if best else 8.0


def _tube(points, r, color):
    """A round wire along the points, as (node name, mesh)."""
    import trimesh

    points = np.asarray(points, dtype=float)
    along = np.gradient(points, axis=0)
    along /= np.linalg.norm(along, axis=1)[:, None]
    side = np.cross(along[0], [0.3, 0.5, 0.8])
    rings, turns = [], np.linspace(0, 2 * np.pi, 13)[:-1]
    for p, d in zip(points, along):
        side = side - d * (side @ d)
        side /= np.linalg.norm(side)
        other = np.cross(d, side)
        rings.append(p + r * (np.cos(turns)[:, None] * side + np.sin(turns)[:, None] * other))
    n, verts = len(turns), np.concatenate([*rings, points[[0, -1]]])
    faces = []
    for i in range(len(points) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces += [(a, b, b + n), (a, b + n, a + n)]
    last = (len(points) - 1) * n
    for k in range(n):
        faces += [((k + 1) % n, k, len(verts) - 2), (last + k, last + (k + 1) % n, len(verts) - 1)]
    return f"color-{color.lstrip('#').upper()}-0", trimesh.Trimesh(verts, faces, process=False)


def _curve(points, steps=14):
    """A smooth line through the points."""
    p = np.asarray(points, dtype=float)
    p = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]])
    out = [((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3) / 2 for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for t in np.linspace(0, 1, steps, endpoint=False)]
    return np.array([*out, p[-2]])


def _pushed(meshes, inside, cables):
    """The piece from inside with the cables coming through its hole, their bare ends towards you: (what to draw, from where).
    `cables` is [(does it come as one cable, the colors of its wires)]."""
    from . import instructions

    low, high = _span(meshes)
    axis = int(np.argmin(high - low))
    where, wide = _hole(meshes, axis)
    into = np.zeros(3)
    into[axis] = np.sign(inside[axis] - where[axis]) or 1.0
    up = np.array([0, 0, 1.0]) if axis != 2 else np.array([0, 1.0, 0])
    side = np.cross(up, into)
    thick = (high - low)[axis]
    scene = list(meshes)
    for i, (one, colors) in enumerate(cables):
        o = i - (len(cables) - 1) / 2
        at = where + side * o * min(3.2, wide * 0.36)
        way = _curve([at - into * (thick + 70) - up * 46 + side * (o * 40 - 16), at - into * (thick / 2 + 26) - up * 6 + side * o * 10, at, at + into * 18 - up * 4 + side * o * 12, at + into * 32 - up * 15 + side * o * 24])
        if one:
            scene.append(_tube(way, 1.5, wire_colors("black")[0]))
        end, on = way[-1], way[-1] - way[-4]
        on /= np.linalg.norm(on)
        for k, color in enumerate(colors):
            f = k - (len(colors) - 1) / 2
            tip = [end, end + on * 8 + side * f * 3.4, end + on * 17 + side * f * 7.5]
            own = _curve(tip) if one else np.concatenate([way[:-1] + side * f * 1.6 * 0.95, _curve([p + side * f * 1.52 for p in (end,)] + [q + side * f * 0.4 for q in tip[1:]])])
            scene.append(_tube(own, 0.85, wire_colors(color)[0]))
            bare = own[-1] - own[-2]
            bare /= np.linalg.norm(bare)
            scene.append(_tube([own[-1], own[-1] + bare * 2, own[-1] + bare * 4.5], 0.5, "#D9975A"))
    return instructions._scene(scene), tuple(into + up * 0.42 + side * 0.55)
