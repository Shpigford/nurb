"""The picture of one wire: a map of all parts, and two close-ups of where this one goes.

This step's wire is strong. The ones that are in step back, the ones whose turn hasn't come lie loose, and nothing
else is drawn. The map is seen from straight above. A close-up is the same scene from nearer, tilted when that shows
how the wire is held. Everything comes from the record of the circuit, so the app, the PDF and a phone show the same.
"""

import copy
import itertools
import math

from . import circuit, wiring_words
from .canvas import Canvas, bend, box, flattened, mix, poly, ring, spin, wide
from .part_face import BOARDS, GOLD, OWN, Item, wire_colors
from .wiring_map import LEAD, Map

LIGHT = {"ground": "#ffffff", "lens": "#eef1f8", "ink": "#121821", "soft": "#38424f", "cone": 0.085, "shade": 0.16, "wire": None}
DARK = {"ground": "#161b22", "lens": "#1f252e", "ink": "#edf1f6", "soft": "#c2cad5", "cone": 0.13, "shade": 0.42, "wire": "#97a3b1"}
DONE, LOOSE, ASIDE = 0.5, 0.42, 0.28
COPPER = "#d9975a", "#7d4a1c"
LEG = "#c6ced8", "#66717f"  # of a diode
BRASS = "#c4a763"
TILT = {"screw": (62, 0), "socket": (60, 0), "lead": (90, 0)}  # how high the eye is, how far it goes round
ACROSS = {"screw": 13.6, "clamp": 10.5, "terminal": 9.5, "post": 9.4, "socket": 12.5, "lead": 11.5, "cable": 12.5, "mate": 12.5, "hole": 8.5, "port": 13}  # mm from the middle of a close-up to its edge


class View:
    """How the table is seen: from how high, turned how far, how big, and what lies in the middle."""

    def __init__(self, scale, at, to, high=90.0, turn=0.0):
        a, b = math.radians(high), math.radians(turn)
        self.scale, self.up, self.flat = scale, math.cos(a) * scale, high >= 89.9
        s = math.sin(a) * scale
        self.m = math.cos(b) * scale, math.sin(b) * s, -math.sin(b) * scale, math.cos(b) * s
        x, y = self.m[0] * at[0] + self.m[2] * at[1], self.m[1] * at[0] + self.m[3] * at[1]
        self.o = to[0] - x, to[1] - y + self.up * (at[2] if len(at) > 2 else 0)

    def at(self, x, y, z=0.0):
        a, b, c, d = self.m
        return a * x + c * y + self.o[0], b * x + d * y + self.o[1] - self.up * z

    def matrix(self, z=0.0):
        return (*self.m, self.o[0], self.o[1] - self.up * z)

    def way(self, x, y):
        a, b, c, d = self.m
        return a * x + c * y, b * x + d * y


def _hull(points):
    points = sorted(set((round(x, 3), round(y, 3)) for x, y in points))

    def half(rows):
        out = []
        for p in rows:
            while len(out) > 1 and (out[-1][0] - out[-2][0]) * (p[1] - out[-2][1]) - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0]) <= 0:
                out.pop()
            out.append(p)
        return out[:-1]

    return half(points) + half(points[::-1])


def _beside(points, o):
    """The line that runs beside this one at a distance."""
    if not o:
        return points
    out = []
    for i, (x, y) in enumerate(points):
        (ax, ay), (bx, by) = points[max(i - 1, 0)], points[min(i + 1, len(points) - 1)]
        long = math.hypot(bx - ax, by - ay) or 1
        out.append((x - (by - ay) / long * o, y + (bx - ax) / long * o))
    return out


def _screw(x, y, top, turn):
    a = math.radians(turn)

    def paint(c):
        c.fill(ring(x, y, 2.7), "#b9c0c8")
        c.line(ring(x, y, 2.62), "#7d868f", 0.16)
        c.fill(ring(x - 0.12, y - 0.16, 2.25), "#dde2e7")
        for t in (a, a + math.pi / 2):
            dx, dy = 1.62 * math.cos(t), 1.62 * math.sin(t)
            c.line(poly([(x - dx, y - dy), (x + dx, y + dy)], False), "#58616b", 0.62, flat=True)

    return Item(ring(x, y, 2.7), top + 0.5, top + 2.4, "#9aa2ab", paint, "screw")


class Scene:
    """The table with some of the wires in, for a map or a close-up."""

    def __init__(self, map_, step, dark):
        self.map, self.step, self.dark = map_, step, dark
        self.look = DARK if dark else LIGHT
        every = list(itertools.chain(*map_.wires.values()))
        self.now = [w for w in every if w.n == step]
        self.done = [w for w in every if w.n < step]
        self.later = [w for w in every if w.n > step]
        self.cords = [n for n in map_.cords if n <= step]
        count = {}
        for p in map_.places.values():
            count[p.device["name"]] = count.get(p.device["name"], 0) + 1
        self.bare = set()  # parts whose cable is drawn another way
        self.cord_seen = 260.0  # mm of a cable from outside that are seen
        self.strength, self.slack = DONE, 0.0  # how strong the other wires are, and how far this one has slipped out, in mm
        self.several = {c for c, p in map_.places.items() if count[p.device["name"]] > 1}
        self.levels = [(p, *_bounds(p.out(*q) for q in p.face.items[0].points)) for c, p in map_.places.items() if c not in map_.outside]

    def draw(self, c, view, ground=None):
        ground = ground or self.look["ground"]
        places = sorted((p for name, p in self.map.places.items() if name not in self.map.outside), key=lambda p: p.base)
        for p in places:
            self._shadow(c, view, p)
        for p in places:
            self._item(c, view, p, p.face.items[0])
        if not view.flat:
            for wire in (*self.done, *self.now):
                self._shade(c, view, wire)
        near, late = [], []
        for p in places:
            for item in p.face.items[1:]:
                if (item.kind in ("socket", "clamp", "terminal") and self._away(view, p, item)):
                    late.append((p, item))
                elif item.mouths:
                    near.append((p, item))  # its holes face the eye, so it stands in front of the rows behind it
                elif item.kind != "stand" or not any(q.base > p.base for q in places):
                    # A post under another board is out of sight.
                    self._item(c, view, p, item)
            for name, x, y, align in p.face.outside:
                a, b = view.at(*p.out(x, y), p.base + p.face.thick)
                c.text(a, b, name, 1.7 * view.scale, self.look["soft"], bold=False, anchor=align)
            if p.called not in self.bare:
                self._cable(c, view, p)
            self._name(c, view, p)
        for p, item in near:
            self._item(c, view, p, item)
        if self.later:
            with c.faded(LOOSE):
                for wire in self.later:
                    self._loose(c, view, wire)
        if self.done:
            with c.faded(self.strength):
                for wire in self.done:
                    self._wire(c, view, wire, 1.5)
        for n in self.cords:
            self._cord(c, view, self.map.places[self.map.cords[n][0]])
        for wire in self.now:
            self._wire(c, view, wire, 1.9, halo=ground if view.flat else None)
        for p, item in late:
            self._item(c, view, p, item)
        if view.flat:
            with c.faded(self.strength):
                for wire in self.done:
                    self._into(c, view, wire, 1.5)
            for wire in self.now if not self.slack else ():
                self._into(c, view, wire, 1.9)
        for p in places:
            if p.screwed:
                for i, (pin, kind) in enumerate(p.face.ends.items()):
                    if kind == "edge":
                        self._item(c, view, p, _screw(*p.face.pins[pin], p.face.thick, 20 + 31 * i))

    def _into(self, c, view, wire, k):
        """The last bit of a wire in the hole of a terminal, seen from above, or the hole looks empty."""
        for called, pin in (wire.tail, wire.head):
            place = self.map.places[called]
            if place.kind(pin) in ("clamp", "terminal"):
                (x, y), (ox, oy) = place.pin(pin), place.leaves(pin)
                self._tube(c, view, [(x + ox * t, y + oy * t, place.height(pin)) for t in (0.4, -1.4)], wire.colors[0], k)

    def _away(self, view, p, item):
        """Does its opening look away from the eye, so that it hides the end of its wire? A board can have one on each side."""
        out = item.mouths[0] if item.mouths else next(p.face.outs[q] for q, kind in p.face.ends.items() if kind == item.kind and _inside(p.face.pins[q], item.points))
        return view.flat or view.way(*p.away(*out))[1] < 0

    # ---- parts

    def _shadow(self, c, view, p):
        body = p.face.items[0]
        far = min(body.high, 8) * 0.09 + 0.25
        for grow in (0, 0.9, 1.8, 2.8):
            pts = [view.at(p.out(*q)[0] + far * 0.6, p.out(*q)[1] + far, p.base * 0.3) for q in body.points]
            c.fill(poly(pts), "#0b1526", self.look["shade"] * 0.2)
            if grow:
                c.line(poly(pts), "#0b1526", grow * view.scale, self.look["shade"] * 0.2)

    def _item(self, c, view, p, item):
        low, high = p.base + item.low, p.base + item.high
        if not view.flat and high - low > 0.05:
            outline = [p.out(*q) for q in item.points]
            c.fill(poly(_hull([view.at(*q, z) for q in outline for z in (low, high)])), mix(item.side, "#000000", 0.18))
            for (ax, ay), (bx, by) in zip(outline, outline[1:] + outline[:1]):
                long = math.hypot(bx - ax, by - ay)
                if long < 0.02:
                    continue
                nx, ny = view.way((by - ay) / long, (ax - bx) / long)
                if ny * _turning(outline) <= 0:
                    continue
                lit = 0.5 + 0.5 * -nx * _turning(outline) / math.hypot(nx, ny)
                quad = [view.at(ax, ay, low), view.at(bx, by, low), view.at(bx, by, high), view.at(ax, ay, high)]
                c.fill(poly(quad), mix(mix(item.side, "#000000", 0.18), mix(item.side, "#ffffff", 0.12), lit))
                c.line(poly(quad), mix(mix(item.side, "#000000", 0.18), mix(item.side, "#ffffff", 0.12), lit), 0.4)
            if item.mouths:
                self._holes(c, view, p, item)
        with c.moved(*view.matrix(high)), c.moved(*p.matrix()):
            item.paint(c)
            if item.mouths and view.flat:
                (ox, oy), wide_, spots = item.mouths
                for u, v in spots:  # seen from above, the way in is a notch in the edge
                    long = 2.6
                    c.fill(box(min(u, u - ox * long) - abs(oy) * wide_ / 2, min(v, v - oy * long) - abs(ox) * wide_ / 2, abs(ox) * long + abs(oy) * wide_, abs(oy) * long + abs(ox) * wide_, 0.5), "#0b0d10")
            if self.dark and item.kind == "body" and not p.face.light:
                c.line(item.path, "#56616f", 0.4)

    def _holes(self, c, view, p, item):
        """The holes in the side of a terminal, both of them: the wire goes into one, and the other is plainly empty."""
        (ox, oy), wide_, spots = item.mouths
        out, along = view.way(*p.away(ox, oy)), view.way(*p.away(abs(oy), abs(ox)))
        if view.flat or out[1] <= 0.05:
            return
        middle = p.base + (item.low + item.high) / 2
        for spot in spots:
            with c.moved(*along, 0, -view.up, *view.at(*p.out(*spot), middle)):
                c.fill(ring(0, 0, wide_ / 2 + 0.22), mix(item.side, "#ffffff", 0.45))
                c.fill(ring(0, 0, wide_ / 2), "#0b0d10")

    def _cable(self, c, view, p):
        """The cable that belongs to a part, from its body to where it splits."""
        for pin, kind in p.face.ends.items():
            if kind == "lead" and p.face.around == "none":  # its wires come out one by one
                (x, y), (u, v), (ox, oy) = p.pin(pin), p.tip(pin), p.leaves(pin)
                self._tube(c, view, [(x + (u - x) * abs(oy), y + (v - y) * abs(ox), 3), (u, v, 1.5)], self.map.color(p.called, pin), 1.5)
            elif kind == "cable" and p.reach and p.beside(pin)[-1] == pin:
                self._own_plug(c, view, p, p.beside(pin))
            elif kind == "lead" and p.beside(pin)[0] == pin:
                (x, y), (ox, oy) = p.pin(pin), p.leaves(pin)
                pts = [(x + ox * t * LEAD + oy * 2.2 * math.sin(t * math.pi * 2) * (1 - t), y + oy * t * LEAD + ox * 2.2 * math.sin(t * math.pi * 2) * (1 - t)) for t in (i / 20 for i in range(21))]
                self._tube(c, view, [(a, b, 1.5 + 5 * (1 - i / 20) ** 2) for i, (a, b) in enumerate(pts)], p.face.around, 2.7)

    def _own_plug(self, c, view, p, pins):
        """A part's own flat cable, like a servo's, and the plug at its end: black, with a hole for each wire."""
        (x, y), (ox, oy), n, long = p.pin(pins[0]), p.leaves(pins[0]), len(pins), 12.0
        at = lambda far, o, z=3: (x + ox * far - oy * o, y + oy * far + ox * o, z)  # noqa: E731
        for i, pin in enumerate(pins):
            o, far = i - (n - 1) / 2, p.reach - long
            way = [at(far * t, o * (1.45 + 1.09 * max(0.0, t - 0.7) / 0.3) + 1.6 * math.sin(t * math.pi * 2) * (1 - t)) for t in (j / 16 for j in range(17))]
            self._tube(c, view, way, p.face.colors[pin], 1.35)
        half, dark, edge = n * 1.27 + 0.5, "#23282e" if not self.dark else "#3a424c", "#0b0d10" if not self.dark else "#7a8591"
        corners = [at(far, o) for far, o in ((p.reach - long, -half), (p.reach, -half), (p.reach, half), (p.reach - long, half))]
        box_ = poly([view.at(*q) for q in corners])
        c.fill(box_, dark)
        c.line(box_, edge, 0.3 * view.scale)
        for i in range(n):
            o = (i - (n - 1) / 2) * 2.54
            c.line(poly([view.at(*at(p.reach - 8.4, o)), view.at(*at(p.reach - 5.2, o))], False), "#8f979f", 1.0 * view.scale, flat=True)  # the metal in its windows
            c.line(poly([view.at(*at(p.reach - 0.7, o)), view.at(*at(p.reach, o))], False), "#c4c9ce", 1.1 * view.scale, flat=True)  # and where a pin goes in

    def _name(self, c, view, p):
        """Which one of several it is."""
        if p.called not in self.several:
            return
        name = p.device.get("own_name", p.called).replace("_", " ")
        spot = p.face.which
        if spot:
            x, y, size = spot
            size = min(size, (p.face.w - 0.6) / max(len(name), 1) / 0.56)
            with c.moved(*view.matrix(p.base + p.face.thick)):
                a, b = p.out(x, y)
                c.text(a, b + size * 0.36, name, size, p.face.ink)
        else:
            x0, _, x1, y1 = _bounds(p.out(*q) for item in p.face.items for q in item.points)
            a, b = view.at((x0 + x1) / 2, y1 + 4)
            c.text(a, b, name, 2.6 * view.scale if view.flat else 2 * view.scale, self.look["soft"])

    # ---- wires

    def _tube(self, c, view, points, color, k, halo=None, flat_end=False):
        pts = [view.at(*p) for p in points]
        s, (core, edge) = view.scale, wire_colors(color)
        if self.dark and (core, edge) == wire_colors("black"):
            edge = self.look["wire"]
        line = poly(pts, False)
        if halo:
            c.line(line, halo, (k + 1.15) * s)
        c.line(line, edge, (k + (0.34 if view.flat else 0.22)) * s, flat=flat_end)
        if view.flat:
            c.line(line, core, k * s, flat=flat_end)
            c.line(line, "#ffffff", k * 0.22 * s, 0.38, flat=flat_end)
            return
        c.line(line, mix(core, "#000000", 0.24), k * s, flat=flat_end)
        for off, wide, lit in ((0.08, 0.78, 0), (0.14, 0.5, 0.1), (0.2, 0.2, 0.42)):
            c.line(poly([(x - off * k * s, y - off * k * s) for x, y in pts], False), mix(core, "#ffffff", lit), k * wide * s, flat=flat_end)

    def _shade(self, c, view, wire):
        pts = [view.at(x + (z - low) * 0.3, y + (z - low) * 0.4, low) for x, y, z in self._solid(wire)[2:] for low in (self._level(x, y),)]
        for grow in (3.4, 2.4, 1.5):
            c.line(poly(pts, False), "#0b1526", grow * view.scale, self.look["shade"] * 0.4)

    def _level(self, x, y):
        """How high the table is here: the top of the highest board."""
        return max((p.base + p.face.thick for p, x0, y0, x1, y1 in self.levels if x0 <= x <= x1 and y0 <= y <= y1), default=0)

    def _heights(self, wire, points):
        first, last = self.map.places[wire.tail[0]].height(wire.tail[1]), self.map.places[wire.head[0]].height(wire.head[1])
        far = [0.0]
        for a, b in zip(points, points[1:]):
            far.append(far[-1] + math.dist(a, b))
        rest = [self._level(x, y) + 1 for x, y in points]
        out, begin, end_ = [], 0, 0
        for i, d in enumerate(far):
            while abs(far[begin] - d) >= 4:
                begin += 1
            while end_ < len(far) and abs(far[end_] - d) < 4:
                end_ += 1
            near = rest[begin:end_]
            z = max(near) * 0.6 + sum(near) / len(near) * 0.4
            for end, height in ((d, first), (far[-1] - d, last)):
                k = max(0.0, min(1.0, (end - 3) / 9))
                k = k * k * (3 - 2 * k)
                z = height * (1 - k) + z * k
            out.append(z)
        return out

    def _solid(self, wire):
        points = wire.way()
        fine = []
        for a, b in zip(points, points[1:]):
            steps = max(1, int(math.dist(a, b) / 1.5))
            fine += [(a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps) for i in range(steps)]
        fine.append(points[-1])
        return [(x, y, z) for (x, y), z in zip(fine, self._heights(wire, fine))]

    def _wire(self, c, view, wire, k, halo=None):
        place, pin = self.map.places[wire.head[0]], wire.head[1]
        out = self.slack if wire in self.now else 0.0
        if wire.flat:
            self._ribbon(c, view, [p[:2] for p in _cut(self._solid(wire), out * 0.4)], wire.colors, k / 1.5, halo)
            if place.kind(pin) == "post":
                self._plug(c, view, wire, place, out)
            return
        if place.kind(pin) == "screw":
            self._copper(c, view, place, pin, k, out)
        way = self._solid(wire)
        if out:
            if place.kind(pin) != "screw":
                bare = way[len(_cut(way, out)) - 1 :]
                line, metal = poly([view.at(*p) for p in bare], False), LEG if circuit.diode(self.map.record, wire.tail[0]) else COPPER
                c.line(line, metal[1], (k * 0.6 + 0.3) * view.scale)
                c.line(line, metal[0], k * 0.6 * view.scale)
            way = _cut(way, out + (1.2 if place.kind(pin) == "screw" else 0))
        self._tube(c, view, way, wire.colors[0], k, halo)
        if (self.socketed(wire) or place.sunk(pin)) and place.kind(pin) == "post":
            (x, y), (ox, oy) = place.pin(pin), place.leaves(pin)
            self._socket(c, view, (x + ox * out, y + oy * out), (ox, oy), place.height(pin), halo, 3.0)
        start, pin = self.map.places[wire.tail[0]], wire.tail[1]
        if start.sunk(pin):
            self._socket(c, view, start.pin(pin), start.leaves(pin), start.height(pin), halo, 3.0)

    def socketed(self, wire):
        """Does this wire end in a little socket of its own, for one pin?"""
        return self.map.places[wire.tail[0]].device["pins"].get(wire.tail[1], {}).get("end") in ("socket", "block")

    def _socket(self, c, view, at, out, z, halo=None, long=9.0):
        """That socket on its pin, with its wire going this way out of its back."""
        (x, y), (ox, oy) = at, out
        line = poly([view.at(x + ox * t, y + oy * t, z) for t in (-1.35, long)], False)
        if halo:
            c.line(poly([view.at(x + ox * t, y + oy * t, z) for t in (-1.95, long)], False), halo, 3.95 * view.scale, flat=True)
        c.line(line, "#59626d", 2.75 * view.scale, flat=True)
        c.line(line, "#15181c", 2.45 * view.scale, flat=True)
        if long > 5:
            c.line(poly([view.at(x + ox * t, y + oy * t, z) for t in (2.6, 5.4)], False), "#59626d", 0.8 * view.scale, flat=True)

    def _copper(self, c, view, place, pin, k, out=0.0):
        """The bare end of a wire, wound round its screw."""
        (x, y), (ox, oy) = place.pin(pin), place.leaves(pin)
        (dx, dy), z = (-ox, -oy), place.height(pin)
        x, y = x + ox * out * 1.3 - oy * out * 0.5, y + oy * out * 1.3 + ox * out * 0.5  # a loose one has come out from under its screw
        lx, ly, r = dy, -dx, 2.95
        pts = [(x + lx * r - dx * 4, y + ly * r - dy * 4, z)]
        pts += [(x + r * (lx * math.cos(a) + dx * math.sin(a)), y + r * (ly * math.cos(a) + dy * math.sin(a)), z) for a in (math.radians(t) for t in range(0, 216, 9))]
        line = poly([view.at(*p) for p in pts], False)
        c.line(line, COPPER[1], (k * 0.66 + 0.3) * view.scale)
        c.line(line, COPPER[0], k * 0.66 * view.scale)
        if not view.flat:
            c.line(poly([(a - 0.12 * view.scale, b - 0.12 * view.scale) for a, b in (view.at(*p) for p in pts)], False), "#f2c08f", k * 0.2 * view.scale)

    def _ribbon(self, c, view, points, colors, big, halo):
        s, pitch = view.scale, 1.02 * big
        line = lambda o: poly([view.at(*p) for p in _beside(points, o)], False)  # noqa: E731
        if halo:
            c.line(line(0), halo, (len(colors) * 1.12 * big + 1.1) * s, flat=True)
        c.line(line(0), self.look["wire"] or "#20262d", len(colors) * 1.12 * big * s, flat=True)
        for i, color in enumerate(colors):
            c.line(line((i - (len(colors) - 1) / 2) * pitch), wire_colors(color)[0], 0.98 * big * s, flat=True)

    def _plug(self, c, view, wire, place, out=0.0):
        ox, oy = place.leaves(wire.head[1])
        pts = [(x + ox * out, y + oy * out) for x, y in (place.pin(head[1]) for _, head in wire.pins)]
        x0, y0, x1, y1 = _bounds(pts)
        with c.moved(*view.matrix(place.base + 8)):
            path = box(x0 - 1.17, y0 - 1.17, x1 - x0 + 2.34, y1 - y0 + 2.34, 0.3)
            c.fill(path, "#15181c")
            c.line(path, "#59626d", 0.18)
            for (x, y), color in zip(pts, wire.colors):
                c.fill(ring(x, y, 0.66), wire_colors(color)[0])

    def _loose(self, c, view, wire):
        """A wire somebody already holds whose turn hasn't come: short, and bare at its tip."""
        place, pin = self.map.places[wire.tail[0]], wire.tail[1]
        kind = place.kind(pin)
        if kind not in OWN:
            return
        (x, y), (ox, oy) = place.tip(pin), place.leaves(pin)
        if wire.flat:
            pts = [(x + ox * t, y + oy * t) for t in (0, 9)]
            self._ribbon(c, view, pts, wire.colors, 1, None)
            a, b = view.at(x + ox * 11, y + oy * 11)
            m = 2.0 * view.scale
            c.fill(box(a - m, b - m, 2 * m, 2 * m, 0.3 * view.scale), "#15181c" if not self.dark else "#59626d")
            return
        pins = place.beside(pin)
        o, end = pins.index(pin) - (len(pins) - 1) / 2, wiring_words.own_end(self.map, wire)
        together = end in ("block", "plug")  # one housing for all of them
        apart = 1.7 if place.face.around == "none" else 1.1
        if kind != "lead" and len(pins) > 1:  # each goes on the way it comes out, away from the others
            u, v = (sum(place.pin(q)[i] for q in pins) / len(pins) for i in (0, 1))
            o = ((y - v) * ox - (x - u) * oy) / 2.5
        out = lambda t, s: (x + ox * t - oy * s, y + oy * t + ox * s, 1.2)  # noqa: E731
        long = 7.5 if kind == "lead" else 9.5
        ways = [out(long * t, o * ((2.54 - apart if kind == "lead" else 0.0) if together else 2.4 if kind == "lead" else 1.0) * t * t) for t in (i / 10 for i in range(11))]
        a, b = ways[-2], ways[-1]
        d = math.dist(a, b)
        if together:
            tip = (b[0] + ox * 6, b[1] + oy * 6, b[2])
            self._housing(c, view, b, tip, place.face.housing or ("white" if end == "plug" else "black"), 2.7)
        elif end in ("socket", "pin"):  # a little black one of its own, open or with a pin
            tip = tuple(q + (q - p) / d * 6 for p, q in zip(a, b))
            if end == "pin":
                far = tuple(q + (q - p) / d * 9.2 for p, q in zip(a, b))
                c.line(poly([view.at(*tip), view.at(*far)], False), BRASS, 0.75 * view.scale)
            self._housing(c, view, b, tip, "black", 2.3)
        else:
            tip = tuple(q + (q - p) / d * 2.6 for p, q in zip(a, b))
            c.line(poly([view.at(*b), view.at(*tip)], False), "#c98a4b", 0.85 * view.scale)
        self._tube(c, view, ways, wire.colors[0], 1.5)

    def _housing(self, c, view, a, b, color, wide_):
        """The plastic round the end of a wire."""
        c.line(poly([view.at(*a), view.at(*b)], False), {"black": "#59626d" if self.dark else "#15181c", "white": "#f1efe8" if self.dark else "#d9d5c8", "red": "#c8332b"}[color], wide_ * view.scale, flat=True)

    def cord(self, c, view, out=0.0):
        """The USB cable of the board, `out` mm out of its port."""
        self._cord(c, view, max((self.map.places[d] for d in self.map.clusters[self.map.hub]), key=lambda p: "runs" in p.device), out)

    def port(self, c, view, place):
        """Its USB port once more, over the socket of a board below, which the wires need to be seen and a USB cable doesn't."""
        for item in place.face.items:
            if item.kind == "port":
                self._item(c, view, place, item)

    def _cord(self, c, view, place, out=0.0):
        """The plug of a cable that comes from outside, in the port, or over the top edge of a board that shows none."""
        port = next((p for p, kind in place.face.ends.items() if kind == "port"), None)
        self.port(c, view, place)
        (x, y), (ox, oy) = (place.pin(port), place.leaves(port)) if port else (place.out(place.face.w / 2, 0), place.away(0, -1))
        turn = math.degrees(math.atan2(ox, -oy))
        a, b = view.at(x + ox * (out - 0.6), y + oy * (out - 0.6))
        with c.moved(*(v * view.scale for v in spin(turn)), a, b):
            c.fill(box(-3.4, -5, 6.8, 5, 0.4), "#b8c0c8")
            c.fill(box(-5.4, -19, 10.8, 14.4, 1.6), "#16191d" if not self.dark else "#2b323b")
            c.fill(box(-2, -24, 4, 6, 0.8), "#16191d" if not self.dark else "#2b323b")
            c.line(poly([(0, -23), (0, -self.cord_seen)], False), "#16191d" if not self.dark else "#4b5563", 3, flat=True)


def _cut(points, much):
    """The line without its last bit."""
    points = list(points)
    while much > 0 and len(points) > 2:
        much -= math.dist(points[-1], points[-2])
        points.pop()
    return points


def _bounds(points):
    xs, ys = zip(*points)
    return min(xs), min(ys), max(xs), max(ys)


def _turning(outline):
    """1 for an outline that goes round clockwise on the screen, -1 for the other way."""
    return 1 if sum(ax * by - bx * ay for (ax, ay), (bx, by) in zip(outline, outline[1:] + outline[:1])) > 0 else -1


# ---------------------------------------------------------------- the whole picture


def _layout(map_, width, height):
    """Where the map and the two close-ups go in this much room."""
    x0, y0, x1, y1 = map_.bounds()
    tall = height > width * 0.86
    if tall:
        big, small = min(0.205 * height, 0.2 * width, 170), min(0.16 * height, 0.155 * width, 132)
        area = (24, 8, width - 48, height - 2 * big - 74)
        low = height - 34
        spots = [(0.27 * width, low - big), (0.765 * width, low - small - (big - small) * 0.45)]
    else:
        big = min(0.3 * height, 0.195 * width)
        small = min(0.175 * height, big * 0.62)
        area = (20, 4, width - 2 * big - 50, height - 2 * small - 50)
        spots = [(width - big - 22, height * 0.44), (0.17 * width, height - 32 - small)]
    ax, ay, aw, ah = area
    k = min(aw / (x1 - x0), ah / (y1 - y0))
    view = View(k, ((x0 + x1) / 2, (y0 + y1) / 2), (ax + aw / 2, ay + ah / 2))
    return view, k, tall, spots, big, small


def way(map_, step, width, height):
    """The way this step's wire takes on the picture of the same size, from its own end to where it goes, as an SVG path
    for each of its colors. None for a step that joins something else."""
    wires = map_.wires.get(step, [])
    if len(wires) != 1:
        return None
    view, k, *_ = _layout(map_, width, height)
    wire = unplugged(map_, step).wires[step][0]
    points = wire.way()
    path = lambda pts: "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in (view.at(*p) for p in pts))  # noqa: E731
    many = len(wire.colors)
    big = 1.9 / 1.5
    lines = [{"d": path(_beside(points, (i - (many - 1) / 2) * 1.02 * big)), "color": wire_colors(color)[0]} for i, color in enumerate(wire.colors)] if many > 1 else [{"d": path(points), "color": wire_colors(wire.colors[0])[0], "edge": wire_colors(wire.colors[0])[1]}]
    return {"lines": lines, "width": round((0.98 * big if many > 1 else 1.9) * k, 2)}


def in_hand(map_, wire):
    """What is at the end of this wire, where the small close-up shows that end as it lies in the hand, or None."""
    end, place = wiring_words.own_end(map_, wire) if not wire.flat else None, map_.places[wire.tail[0]]
    return None if end == "bare" and place.kind(wire.tail[1]) != "socket" and place.face.around != "none" else end


def circled(map_, wire):
    """The two places on the map that the close-ups belong to: where the wire goes, and where it comes from. The end in the
    hand is the one that goes there, and never the one at the part it came with. Only a block of sockets stays at its part."""
    head, (called, pin) = _spot(map_, wire, True), wire.tail
    if in_hand(map_, wire) not in (None, "block"):
        return head, head
    return head, _spot(map_, wire, False) if map_.places[called].kind(pin) == "lead" else map_.places[called].pin(pin)


def picture(map_, step, width, height, dark=False, words=True, bare=False):
    """The picture of one step on a clear ground, `width` by `height` points. `words` are the ones under the close-ups.
    `bare` is the map as it was before this step's wire, for the page to draw the wire onto."""
    captions = wiring_words.captions(map_, step) if words else ("", "")
    map_ = usb_free(map_) if step in map_.cords or step > len(map_.record["joins"]) else unplugged(map_, step)
    c = Canvas(width, height)
    scene = Scene(map_, step, dark)
    look = scene.look
    x0, y0, x1, y1 = map_.bounds()
    wires = scene.now
    # A cable from outside goes to a plug, and the plug is the whole story.
    if step in map_.docked:
        return _docking(c, map_, scene, *map_.docked[step])
    if step in map_.stacked:
        return _stacking(c, map_, scene, *map_.stacked[step])
    if not wires:
        room = 24
        k = min((width - 2 * room) / (x1 - x0), (height - 2 * room) / (y1 - y0 + 26), 4.6)
        scene.draw(c, View(k, ((x0 + x1) / 2, (y0 + y1) / 2 - 13), (width / 2, height / 2)))
        _groups(c, map_, look, k, lambda x, y: ((x - (x0 + x1) / 2) * k + width / 2, (y - (y0 + y1) / 2 + 13) * k + height / 2))
        return c
    if bare:
        view, k, *_ = _layout(map_, width, height)
        scene.now = []
        scene.draw(c, view)
        _groups(c, map_, look, k, view.at)
        return c
    wire = wires[0]
    view, k, tall, spots, big, small = _layout(map_, width, height)
    place_h, place_t = map_.places[wire.head[0]], map_.places[wire.tail[0]]
    head, tail = _spot(map_, wire, True), _spot(map_, wire, False)
    end = in_hand(map_, wire)
    a, b = (view.at(*spot) for spot in circled(map_, wire))
    if tall and a[0] > b[0]:
        spots = [(width - spots[0][0], spots[0][1]), (width - spots[1][0], spots[1][1])]
    ra, rb = max(8, (3.8 if not wire.flat else 6) * k), max(7, 2.9 * k)
    rb = ra if a == b else rb
    lens = [(place_h, wire.head[1], head, a, ra, spots[0], big, captions[0]), (place_t, wire.tail[1], tail, b, rb, spots[1], small, captions[1])]
    for _, _, _, p, r, to, R, _ in lens:
        c.fill(poly(_hull([*flattened(ring(*p, r)), *flattened(ring(*to, R))])), look["ink"], look["cone"])
    scene.draw(c, view)
    _groups(c, map_, look, k, view.at)
    for _, _, _, p, r, *_ in lens:
        c.line(ring(*p, r), look["ground"], 5)
        c.line(ring(*p, r), look["ink"], 2.2)
    for place, pin, at, _, _, to, R, words in lens:
        kind = place.kind(pin)
        high, turn = _seen(place, pin)
        scale = R / ACROSS[kind]
        if end and place is place_t:
            _into_block(c, scene, wire, to, R) if end == "block" else _plug_end(c, scene, wires, to, R) if end == "plug" else _loose_end(c, scene, wire, to, R, end)
            c.line(ring(*to, R), look["ink"], 2)
            _caption(c, look, words, to, R, width)
            continue
        with c.inside(ring(*to, R)):
            c.fill(ring(*to, R), look["lens"])
            near = View(scale, (*at, place.height(pin) if high < 90 else 0), to, high, turn - place.turn)
            scene.draw(c, near, look["lens"])
            if kind in ("clamp", "terminal"):
                _tags(c, map_, near, place, pin, look, to, R)
            if wire.flat and kind == "post":
                _rows(c, near, place, wire, look, to, R)
        c.line(ring(*to, R), look["ink"], 2)
        if place is place_h:
            _hand(c, near, place, pin, kind, look, R)
        _caption(c, look, words, to, R, width, 0 if tall or place is place_t else spots[1][0] + small + 10)
    return c


CORD = 36.0  # mm of that cable on a page, which has better use for its room
READ = 6.0  # points to a mm from which the names on a board can be read at arm's length on a workbench


def whole(map_, width, height, dark=False):
    """([the picture of everything with all its wires, and under it the boards where the wires go, larger], what didn't fit
    in there and wants a page of its own, as `draw(width, height)`, or None): for paper, where nobody can zoom, and for a phone."""
    map_ = usb_free(map_)
    scene = Scene(map_, len(map_.record["joins"]) + 1, dark)
    scene.strength, scene.cord_seen = 1.0, CORD
    x0, y0, x1, y1 = map_.bounds()
    for called, _ in map_.cords.values():
        place = map_.places[called]
        port = next((p for p, kind in place.face.ends.items() if kind == "port"), None)
        (x, y), (ox, oy) = (place.pin(port), place.leaves(port)) if port else (place.out(place.face.w / 2, 0), place.away(0, -1))
        x, y = x + ox * CORD, y + oy * CORD
        x0, y0, x1, y1 = min(x0, x - 6), min(y0, y), max(x1, x + 6), max(y1, y)
    pins = [map_.places[d].pin(p) for wires in map_.wires.values() for w in wires for d, p in (w.tail, w.head) if d in map_.clusters[map_.hub]]
    near = _bounds(pins) if pins else None
    if near:  # with the names beside the pins, and two and a half rows more, so no name is cut through
        near = near[0] - 11, near[1] - 6.35, near[2] + 11, near[3] + 6.35

    def fits(area, w, h, most):
        return min(w / (area[2] - area[0]), h / (area[3] - area[1]), most)

    def draw(c, area, k, top, w, h, framed):
        middle = (area[0] + area[2]) / 2, (area[1] + area[3]) / 2
        view = View(k, middle, (w / 2, top + h / 2))
        if framed:
            half = (area[2] - area[0]) * k / 2, (area[3] - area[1]) * k / 2
            frame = box(w / 2 - half[0], top + h / 2 - half[1], 2 * half[0], 2 * half[1], 8)
            with c.inside(frame):
                scene.draw(c, view)
            c.line(frame, scene.look["ink"], 1.4)
        else:
            scene.draw(c, view)
            _groups(c, map_, scene.look, k, view.at)
        return view

    everything, gap = (x0 - 1, y0, x1 + 1, y1 + 3), 16
    k = fits(everything, width - 4, height, 8.0)
    c = Canvas(width, height)
    if near is None or k >= READ:
        draw(c, everything, k, 0, width, (y1 - y0 + 3) * k, False)
        return c, None
    k = min(k, fits(everything, width - 4, height * 0.55, 8.0))
    tall = (everything[3] - everything[1]) * k
    view = draw(c, everything, k, 0, width, tall, False)
    (a, b), (e, f) = view.at(near[0], near[1]), view.at(near[2], near[3])
    c.line(box(a, b, e - a, f - b, 4), scene.look["ground"], 2.6)  # or it is lost on a black board
    c.line(box(a, b, e - a, f - b, 4), scene.look["ink"], 1.2, dash=(3, 2.5))
    left = height - tall - gap
    closer = fits(near, width - 4, left - 2, 11.0)
    if closer >= READ:
        draw(c, near, closer, tall + gap, width, (near[3] - near[1]) * closer + 2, True)
        return c, None

    def alone(w, h):
        page = Canvas(w, h)
        closer = fits(near, w - 4, h - 4, 14.0)
        draw(page, near, closer, 0, w, (near[3] - near[1]) * closer + 4, True)
        return page

    return c, alone


def _caption(c, look, words, to, R, width, left=0):
    """The words under a close-up, on two lines where one would run into what stands `left` of it."""
    if words and wide(words, 13) + 24 > width - left and ", " in words:
        first, words = words.split(", ", 1)
        half = wide(first, 13) / 2 + 12
        c.text(min(max(to[0], half + left), width - half), to[1] + R + 21, first + ",", 13, look["ink"])
        to = to[0], to[1] + 17
    if words:
        half = wide(words, 13) / 2 + 12
        c.text(min(max(to[0], half), width - half), to[1] + R + 21, words, 13, look["ink"])


def _plug_end(c, scene, wires, to, R):
    """The plug at the end of a part's own cable, as it lies in the hand."""
    view, n = View(R / 11.5, (0, 0), to), len(wires)
    color = scene.map.places[wires[0].tail[0]].face.housing or "white"
    with c.inside(ring(*to, R)):
        c.fill(ring(*to, R), scene.look["lens"])
        for i, wire in enumerate(wires):
            o = (i - (n - 1) / 2) * 2.6
            scene._tube(c, view, [(t, o + 1.2 * math.sin(t / 5), 0) for t in (j / 2 for j in range(-2, 30))], wire.colors[0], 1.7)
        half = n * 1.3 + 0.9
        (a, b), k = view.at(-7.4, -half), view.scale
        c.fill(box(a, b, 7.6 * k, 2 * half * k, 0.5 * k), {"white": "#f1efe8", "black": "#23282e", "red": "#c8332b"}[color])
        c.line(box(a, b, 7.6 * k, 2 * half * k, 0.5 * k), "#a9a698" if color == "white" else "#0b0d10", 1)
        for i in range(n):
            a, b = view.at(-7.1, (i - (n - 1) / 2) * 2.6 - 0.55)
            c.fill(box(a, b, 3.2 * k, 1.1 * k), "#8f949a")


def _loose_end(c, scene, wire, to, R, end="socket"):
    """The end of a wire as it lies in the hand: a little black socket, its opening to the front, a metal pin, or bare copper."""
    look, view = scene.look, View(R / 11.5, (0, 0), to)
    with c.inside(ring(*to, R)):
        c.fill(ring(*to, R), look["lens"])
        scene._tube(c, view, [(t, 2.6 * math.sin((t - 2) / 5) if t > 2 else 0.0, 0) for t in (i / 2 for i in range(4, 28))], wire.colors[0], 1.9)
        if end == "bare":
            c.line(poly([view.at(-7.5, 0.1), view.at(2.2, 0)], False), COPPER[1], 1.5 * view.scale)
            c.line(poly([view.at(-7.5, 0.1), view.at(2.2, 0)], False), COPPER[0], 1.1 * view.scale)
            scene._tube(c, view, [(t, 0.0, 0) for t in (-1.5, 0, 2.2)], wire.colors[0], 1.9)
        elif end == "pin":
            c.line(poly([view.at(-9, 0), view.at(-2, 0)], False), "#7c6a38", 1.05 * view.scale)
            c.line(poly([view.at(-9, 0), view.at(-2, 0)], False), BRASS, 0.7 * view.scale)
            scene._socket(c, view, (-1.6, 0), (1, 0), 0, long=7.5)
        else:
            scene._socket(c, view, (-6.3, 0), (1, 0), 0)
            a, b = view.at(-7.65, 0)
            c.fill(box(a, b - 0.5 * view.scale, 1.5 * view.scale, view.scale), "#8f949a")


def _into_block(c, scene, wire, to, R):
    """The block of sockets at the end of a sensor's cable, and the pin of a jumper wire on its way into the hole of this wire."""
    look, view, place = scene.look, View(R / 11.5, (0, 0), to), scene.map.places[wire.tail[0]]
    # From top to bottom as on the map, so that the two pictures show the same thing.
    row = sorted((p for p in place.beside(wire.tail[1]) if place.device["pins"].get(p, {}).get("end") == "block"), key=lambda p: place.pin(p)[1])
    colors = {w.tail[1]: w.colors[0] for ws in scene.map.wires.values() for w in ws if w.tail[0] == wire.tail[0]}
    at = {p: (n - row.index(wire.tail[1])) * 2.9 for n, p in enumerate(row)}
    red = place.face.housing == "red"
    own, dark, edge, line = "#c8332b" if red else "#15181c", "#15181c", "#59626d", lambda x, x2, y: poly([view.at(x, y, 0), view.at(x2, y, 0)], False)
    with c.inside(ring(*to, R)):
        c.fill(ring(*to, R), look["lens"])
        for p, y in at.items():
            core, rim = wire_colors(colors.get(p, "black"))
            c.line(line(-12, -7, y), rim if core != "#23282f" else edge, 1.9 * view.scale)
            c.line(line(-12, -7, y), core, 1.5 * view.scale)
        (a, b), k = view.at(-7.4, min(at.values()) - 1.6, 0), view.scale
        high = (max(at.values()) - min(at.values()) + 3.2) * k
        c.fill(box(a, b, 6.4 * k, high, 0.4 * k), own)
        c.line(box(a, b, 6.4 * k, high, 0.4 * k), edge, 1)
        for p, y in at.items():
            a, b = view.at(-2.6, y - 0.55, 0)
            c.fill(box(a, b, 1.6 * k, 1.1 * k), "#e6cf8f" if p == wire.tail[1] else "#6d1713" if red else "#39424d")
        c.line(line(0.2, 4, 0), "#e6cf8f", 0.75 * k, flat=True)
        c.fill(box(view.at(4, 0, 0)[0], view.at(0, -1.4, 0)[1], 4.6 * k, 2.8 * k, 0.3 * k), dark)
        c.line(box(view.at(4, 0, 0)[0], view.at(0, -1.4, 0)[1], 4.6 * k, 2.8 * k, 0.3 * k), edge, 1)
        c.line(line(8.6, 12, 0), wire_colors(wire.colors[0])[0], 1.5 * k)
        # Which way it goes
        for start, end in (((6.6, -3.2), (1.6, -3.2)), ((1.6, -3.2), (2.8, -4.1)), ((1.6, -3.2), (2.8, -2.3))):
            c.line(poly([view.at(*start, 0), view.at(*end, 0)], False), look["ink"], 2.4)


def loose(map_, steps, width, height, dark=False):
    """What to look for when some wires may have come loose: where they are, and beside each other how a good one and a
    loose one look."""
    c = Canvas(width, height)
    scene = Scene(map_, len(map_.record["joins"]), dark)
    every = list(itertools.chain(*map_.wires.values()))
    scene.now = [w for w in every if w.n in steps]
    scene.done, scene.later, scene.cords, scene.strength = [w for w in every if w.n not in steps], [], [], ASIDE
    look, wire = scene.look, scene.now[0]
    x0, y0, x1, y1 = map_.bounds()
    tall = height > width * 0.86
    if tall:
        R = min(0.187 * height, 0.2 * width, 150)
        area, spots = (24, 8, width - 48, height - 2 * R - 74), [(0.275 * width, height - 34 - R), (0.725 * width, height - 34 - R)]
    else:
        R = min((height - 88) / 4, 0.15 * width)
        area, spots = (20, 4, width - 2 * R - 70, height - 16), [(width - R - 24, R + 6), (width - R - 24, height - R - 34)]
    ax, ay, aw, ah = area
    k = min(aw / (x1 - x0), ah / (y1 - y0))
    view = View(k, ((x0 + x1) / 2, (y0 + y1) / 2), (ax + aw / 2, ay + ah / 2))
    place, pin = map_.places[wire.head[0]], wire.head[1]
    # One ring round all of them that go to the same part.
    there = [map_.places[w.head[0]].pin(w.head[1]) for w in scene.now if w.head[0] == wire.head[0]]
    middle = tuple(sum(v) / len(there) for v in zip(*there))
    if wire.flat:
        middle = _spot(map_, wire, True)
    r = max(12, (max(math.dist(middle, p) for p in there) + (3.6 if not wire.flat else 6)) * k)
    at = view.at(*middle)
    for spot in spots:
        c.fill(poly(_hull([*flattened(ring(*at, r)), *flattened(ring(*spot, R))])), look["ink"], look["cone"])
    scene.draw(c, view)
    _groups(c, map_, look, k, view.at)
    c.line(ring(*at, r), look["ground"], 5)
    c.line(ring(*at, r), look["ink"], 2.2)
    kind = place.kind(pin)
    high, turn = _seen(place, pin)
    for spot, slack, words in zip(spots, (0.0, 3.4), wiring_words.good_and_loose("sunk" if place.sunk(pin) else kind)):
        scene.slack = slack
        near = View(R / (ACROSS[kind] + 1), (*_spot(map_, wire, True), place.height(pin) if high < 90 else 0), spot, high, turn - place.turn)
        with c.inside(ring(*spot, R)):
            c.fill(ring(*spot, R), look["lens"])
            scene.draw(c, near, look["lens"])
        c.line(ring(*spot, R), look["ink"], 2)
        c.text(spot[0], spot[1] + R + 21, words, 13, look["ink"])
    return c


WATER, GLASS = ("#a8d5f2", "#8fa3b8"), ("#5aa9db", "#93a6ba")


def _glass(c, view, x, y, wide_, high, level, dark):
    """A glass of water, its left top corner at x, y. `level` is how much of it is full."""
    k, (water, wall) = view.scale, WATER if not dark else GLASS
    a, b = view.at(x, y)
    w, h, lean = wide_ * k, high * k, wide_ * k * 0.075
    side = lambda t: (a + lean * t, a + w - lean * t)  # noqa: E731
    top = 1 - level
    (l0, r0), (l1, r1) = side(top), side(0.97)
    c.fill(poly([(l0, b + h * top), (r0, b + h * top), (r1, b + h * 0.97), (l1, b + h * 0.97)]), water, 0.62)
    c.line(poly([(l0, b + h * top), (r0, b + h * top)], False), mix(water, "#ffffff", 0.35), 1.2, 0.9)
    c.line(bend([(a, b), (a + lean, b + h), (a + w - lean, b + h), (a + w, b)], 3.2 * k), wall, 1.35 * k)
    c.line(poly([(a, b), (a + w, b)], False), wall, 0.8 * k, 0.7)


def _faint_ends(c, view, scene, wires):
    """Wires that go somewhere this picture doesn't show: their first bit, fading away."""
    for wire in wires:
        if (place := scene.map.places.get(wire.tail[0])) and wire.tail[0] in scene.map.clusters[scene.map.hub] and place.face.ends.get(wire.tail[1]) == "socket" and wire.points:
            # A small cable goes its own way, or it would stand beside the USB plug.
            dx, dy = (a - b for a, b in zip(place.pin(wire.tail[1]), wire.points[0]))
            line, long = [(x + dx, y + dy) for x, y, *_ in wire.points], 0.0
            for (ax, ay), (bx, by) in zip(line, line[1:]):
                long += math.dist((ax, ay), (bx, by))
                if long > 34:
                    break
                c.line(poly([view.at(ax, ay), view.at(bx + (bx - ax) * 0.1, by + (by - ay) * 0.1)], False), wire_colors(wire.colors[0])[0], 1.4 * view.scale, 0.95 * min(1, (34 - long) / 14), flat=True)
            continue
        if wire.head[0] not in scene.map.places:
            continue
        place, pin = scene.map.places[wire.head[0]], wire.head[1]
        # A board nurb draws from its names alone has only the pins that this smaller table uses.
        if wire.head[0] not in scene.map.clusters[scene.map.hub] or wire.flat or pin not in place.face.ends:
            continue
        (x, y), (ox, oy) = place.tip(pin), place.leaves(pin)
        x0, y0, x1, y1 = scene.map._bounds(scene.map.hub)
        edge = lambda ox, oy: (x1 - x) * ox if ox > 0 else (x0 - x) * ox if ox < 0 else (y1 - y) * oy if oy > 0 else (y0 - y) * oy  # noqa: E731
        if edge(-ox, -oy) < edge(ox, oy) and place.kind(pin) in ("post", "hole"):
            ox, oy = -ox, -oy  # over the nearer edge, and not across the boards
        far = 1 + max(0.0, edge(ox, oy))
        if place.kind(pin) == "screw":
            scene._copper(c, view, place, pin, 1.5)
        scene._tube(c, view, [(x, y, 1), (x + ox * far, y + oy * far, 1)], wire.colors[0], 1.5, flat_end=True)
        for i in range(12):
            a, b = far + i, far + i + 1.04
            c.line(poly([view.at(x + ox * a, y + oy * a), view.at(x + ox * b, y + oy * b)], False), wire_colors(wire.colors[0])[0], 1.7 * view.scale, 0.95 * (1 - i / 12), flat=True)
        if place.kind(pin) == "screw":
            scene._item(c, view, place, _screw(*place.face.pins[pin], place.face.thick, 20 + 31 * list(place.face.pins).index(pin)))


PEEK = 5.6  # mm
APART = 9.0  # mm: how far a plug lies from its socket while its step hasn't come


def _eased(points, dx, dy):
    """A way whose first point has moved: it comes back to where it was over the next bit."""
    (x0, y0, *_), long, much, out = points[0], math.hypot(dx, dy), 1.0, []
    for x, y, *rest in points:
        much = min(much, max(0.0, 1 - abs((x - x0) * dx + (y - y0) * dy) / long / 26))
        out.append((x + dx * much, y + dy * much, *rest))
    return out


def unplugged(map_, step):
    """The map while this step is on: a cable whose plug goes in later lies in front of its socket, and not in it."""
    later = [(n, plug, into) for n, (plug, into) in map_.docked.items() if n > step and not any(plug == low for _, low in map_.stacked.values())]
    if not later:
        return map_
    out = copy.copy(map_)
    out.places, out.wires = dict(map_.places), dict(map_.wires)
    for n, plug, into in later:
        ox, oy = map_.places[into].leaves(dict(map_.pairs[n][0])[into])
        dx, dy = ox * APART, oy * APART
        place = out.places[plug] = copy.copy(map_.places[plug])
        place.x, place.y = place.x + dx, place.y + dy
        for m, wires in out.wires.items():
            out.wires[m] = [_from(wire, dx, dy, wire.tail[0] == plug, wire.head[0] == plug) for wire in wires]
    return out


def _from(wire, dx, dy, first, last):
    """This wire with one of its ends moved, or the wire itself."""
    if not (first or last) or not wire.points:
        return wire
    out = copy.copy(wire)
    if first:
        out.points = _eased(out.points, dx, dy)
    if last:
        out.points = _eased(out.points[::-1], dx, dy)[::-1]
    return out


def under_usb(map_):
    """[(the board on top, the board below, the item)] for each small socket that lies right under a USB port. On the screw
    board for a Pico it does: seen from above the metal hides it, and its cable seems to come out of the USB port."""
    out = []
    for over, low in map_.stacked.values():
        top, below = map_.places[over], map_.places[low]
        for port in (item for item in top.face.items if item.kind == "port"):
            a, _, b, _ = _bounds(top.out(*q) for q in port.points)
            out += [(top, below, item) for item in below.face.items if item.kind == "socket" and (box_ := _bounds(below.out(*q) for q in item.points)) and a < (box_[0] + box_[2]) / 2 < b]
    return out


def usb_free(map_):
    """The map for a picture with a USB cable in it: a small socket under the USB port peeks out on the side its cable goes
    to, so that nobody takes the one for the other."""
    found = under_usb(map_)
    if not found:
        return map_
    out = copy.copy(map_)
    out.places, out.wires = dict(map_.places), dict(map_.wires)
    for _, below, item in found:
        mine = {(below.called, p) for p, spot in below.face.pins.items() if below.face.ends[p] == "socket" and _inside(spot, item.points)}
        ends = [(n, wire, wire.tail in mine) for n, wires in map_.wires.items() for wire in wires if wire.tail in mine or wire.head in mine]
        far = [(wire.points[-1] if first else wire.points[0])[0] - (wire.points[0] if first else wire.points[-1])[0] for _, wire, first in ends if len(wire.points) > 1]
        by = PEEK if sum(far) >= 0 else -PEEK
        dx, dy = {0: (by, 0), 90: (0, -by), 180: (-by, 0), 270: (0, by)}[below.turn]  # in the board's own mm
        place = copy.copy(below)
        place.face = face = copy.copy(below.face)
        face.pins = {p: (x + dx, y + dy) if (below.called, p) in mine else (x, y) for p, (x, y) in face.pins.items()}
        moved = copy.copy(item)
        moved.points = [(x + dx, y + dy) for x, y in item.points]

        def paint(c, own=item.paint, dx=dx, dy=dy):
            with c.moved(1, 0, 0, 1, dx, dy):
                own(c)

        moved.paint = paint
        face.items = [moved if one is item else one for one in face.items]
        out.places[below.called] = place
        for n, wire, first in ends:
            new = _from(wire, by, 0.0, first, not first)
            out.wires[n] = [new if one is wire else one for one in out.wires[n]]
    return out


def _inside(spot, points):
    a, b, u, v = _bounds(points)
    return a - 0.1 <= spot[0] <= u + 0.1 and b - 0.1 <= spot[1] <= v + 0.1


def check(map_, whole, step, test, state, width, height, dark=False, magnet=None):
    """The picture of a check. `map_` has the board and the one thing that is checked, `whole` everything. `test` is feel,
    nudge or unplug, and `state` is out, in or water: where the USB plug is, and what the sensor is in. `magnet` is the switch
    that somebody holds a magnet to."""
    map_, whole = (usb_free(map_),) * 2 if map_ is whole else (usb_free(map_), whole)
    c = Canvas(width, height)
    scene = Scene(map_, step if map_ is whole else len(map_.record["joins"]), dark)
    scene.done, scene.now, scene.cords, scene.strength = [*scene.done, *scene.now], [], [], 1.0
    if map_ is not whole:
        scene.later, scene.several = [], set()
    # The boards, and a driver between them and what is in the water.
    hub = _bounds([(x, y) for root in map_.clusters if root not in map_.outside and map_.stand not in map_.clusters[root] for box_ in [map_._bounds(root)] for x, y in (box_[:2], box_[2:])]) if map_.stand else map_._bounds(map_.hub)
    others = [w for w in itertools.chain(*whole.wires.values()) if w.n <= step and w.n not in _numbers(map_, whole)]
    out = 13.0 if state == "out" else 0.0
    room = 0.0 if test == "nudge" else 13.0  # the same for both, so nothing moves but the plug
    x0, y0, x1, y1 = map_.bounds() if test == "feel" or not map_.stand else hub
    y0, y1 = min(y0, hub[1] - 27 - room), max(y1, hub[3] + (24 if others or test == "unplug" else 4))
    glass = None
    if map_.stand:
        a, b, u, v = _bounds(map_.places[map_.stand].out(*q) for item in map_.places[map_.stand].face.items for q in item.points)
        if test == "feel":
            glass = (a - 11, v - 46, u - a + 22, 58) if state == "water" else (u + 5, v - 46, u - a + 22, 58)
            x1 = u + 5 + u - a + 24  # the same room for both, so nothing moves but the glass
        else:
            glass = (a - 13, b - 40, u - a + 26, v - b + 52)
            x1 = u + 16
            scene.done, scene.bare = [w for w in scene.done if w.tail[0] != map_.stand], {map_.stand}
        y0, y1 = min(y0, glass[1] - (4 if test == "feel" else 19)), max(y1, glass[1] + glass[3] + 3)
    if magnet:
        near, far = magnets(map_, magnet)
        y0, y1 = min(y0, far[1] - 3), max(y1, far[3] + 3)
    k = min((width - 48) / (x1 - x0), (height - 12) / (y1 - y0), 6.2)
    view = View(k, ((x0 + x1) / 2, (y0 + y1) / 2), (width / 2, height / 2))
    scene.draw(c, view)
    _faint_ends(c, view, scene, others)
    scene.cord(c, view, out)
    if magnet:
        _magnet(c, view, near if state == "in" else far, dark)
    if map_.stand and test == "nudge":
        _in_the_cup(c, view, scene, glass)
    if glass:
        _glass(c, view, *glass, 0.6 if test == "feel" else 0.72, dark)
    return c


def magnets(map_, switch):
    """Where the magnet is, close to its switch and a hand away, on the side with more room: two boxes. None when other
    things lie on both sides."""
    x0, y0, x1, y1 = _bounds(map_.places[switch].out(*q) for q in map_.places[switch].face.items[0].points)
    high = y1 - y0
    others = [p.bounds() for c, p in map_.places.items() if c != switch and c not in map_.outside]
    others = [(a, b, u, v) for a, b, u, v in others if a < x1 and u > x0]
    above, below = y0 - max((v for _, _, _, v in others if v <= y0 + 1), default=-1e9), min((b for _, b, _, _ in others if b >= y1 - 1), default=1e9) - y1
    if max(above, below) < high + 6:
        return None
    down = below >= min(above, high + 28)
    far = min(24.0, (below if down else above) - high - 3) if min(below, above) < 1e8 else 24.0
    at = lambda gap: (x0, y1 + gap, x1, y1 + gap + high) if down else (x0, y0 - gap - high, x1, y0 - gap)  # noqa: E731
    return at(3.0), at(max(far, 8.0))


def _magnet(c, view, where, dark):
    """The other half of a door switch: the same block, without a cable."""
    (a, b), (u, v) = view.at(*where[:2]), view.at(*where[2:])
    r = 1.5 * view.scale
    c.fill(box(a + 1, b + 0.8 * view.scale, u - a, v - b, r), "#0b1526", 0.18)
    c.fill(box(a, b, u - a, v - b, r), "#f3f3ef")
    c.line(box(a, b, u - a, v - b, r), "#56616f" if dark else "#c4c8c6", 0.4 * view.scale)
    c.text((a + u) / 2, (b + v) / 2 + 0.95 * view.scale, "Magnet", 2.6 * view.scale, "#20262d")


def _numbers(map_, whole):
    """The numbers in the whole design of the wires that this smaller table has."""
    ends = {(w.tail, w.head) for w in itertools.chain(*map_.wires.values())}
    return {w.n for w in itertools.chain(*whole.wires.values()) if (w.tail, w.head) in ends}


def _in_the_cup(c, view, scene, glass):
    """A motor's cable from its terminal over the rim of the cup, and its wires at the terminal."""
    map_ = scene.map
    wires = [w for w in itertools.chain(*map_.wires.values()) if w.tail[0] == map_.stand]
    place, pin = map_.places[map_.stand], wires[0].tail[1]
    (x, y), (ox, oy) = place.pin(pin), place.leaves(pin)
    heads = [map_.places[w.head[0]].tip(w.head[1]) for w in wires]
    (hx, hy), (wx, wy) = (sum(v) / len(heads) for v in zip(*heads)), map_.places[wires[0].head[0]].leaves(wires[0].head[1])
    split = hx + wx * 9, hy + wy * 9
    rim = glass[1] - 14
    path = _smooth([(x, y), (x + ox * 5, y + oy * 5 - 6), (glass[0] + 9, glass[1] + 10), (glass[0] + 1, rim), (glass[0] - 12, rim + 18), (split[0] + wx * 10, split[1] + wy * 6), split])
    for wire, (a, b) in zip(wires, heads):
        scene._tube(c, view, [(*p, 1) for p in _smooth([(a, b), (a + wx * 4, b + wy * 4), split])], wire.colors[0], 1.5)
    scene._tube(c, view, [(*p, 1) for p in path], "black", 2.7)


def _smooth(points, steps=12):
    p = [points[0], *points, points[-1]]
    out = []
    for a, b, m, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(steps):
            t = i / steps
            out.append(tuple((2 * b[n] + (m[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * m[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * m[n] + d[n]) * t**3) / 2 for n in (0, 1)))
    return [*out, points[-1]]


def _docking(c, map_, scene, plug, into):
    """The plug of a cable in front of where it goes in, seen from above and turned the right way round."""
    a, b, look = map_.places[plug], map_.places[into], scene.look
    n = next(n for n, two in map_.docked.items() if two == (plug, into))
    pairs = [dict(pair) for pair in map_.pairs[n]]
    there = [b.tip(pair[into]) for pair in pairs]
    ox, oy = b.leaves(pairs[0][into])
    middle = tuple(sum(v) / len(there) for v in zip(*there))
    gap, x, y = 13.0, a.x, a.y
    u0, v0, u1, v1 = _bounds([b.out(*q) for item in b.face.items for q in item.points])
    a.x, a.y = x + ox * gap, y + oy * gap
    try:
        p0, q0, p1, q1 = a.bounds()
        # Of a long thing only the end with the socket.
        far = 34 + b.reach * 1.2
        x0, y0, x1, y1 = min(p0, max(u0, middle[0] - far)), min(q0, max(v0, middle[1] - far)), max(p1, min(u1, middle[0] + far)), max(q1, min(v1, middle[1] + far))
        width, height = c.size
        meet = wiring_words._colors_meet(map_, n)
        below = 24 * len(meet) + 14 if meet else 0
        k = min((width - 70) / (x1 - x0), (height - 50 - below) / (y1 - y0), 13)
        view = View(k, ((x0 + x1) / 2, (y0 + y1) / 2), (width / 2, (height - below) / 2))
        for place in (b, a):
            scene._shadow(c, view, place)
            for item in place.face.items:
                scene._item(c, view, place, item)
        if meet:
            scene._cable(c, view, b)
            _meeting(c, look, meet, width / 2, height - below + 8, scene.dark)
        scene._name(c, view, b)
        for wire in (w for ws in map_.wires.values() for w in ws if w.tail[0] == plug):
            scene._loose(c, view, wire)
        for pair in pairs:
            c.line(poly([view.at(*a.pin(pair[plug])), view.at(*b.tip(pair[into]))], False), look["ink"], 1.4, 0.7, dash=(5, 4))
        # One bold arrow beside the lines: this goes in there.
        side = max(abs((p[0] - middle[0]) * oy - (p[1] - middle[1]) * ox) for p in there) + 4.5
        tail, tip = ((middle[0] + ox * t - oy * side, middle[1] + oy * t + ox * side) for t in (gap - 2, 2.5))
        _arrow(c, [view.at(*at) for at in ((tip, tail) if meet else (tail, tip))], look, 134)  # it is the part's own plug that goes into the cable
    finally:
        a.x, a.y = x, y
    return c


def _meeting(c, look, meet, x, y, dark):
    """Which color goes to which where two cables join, a line for each."""
    for i, (one, other) in enumerate(meet):
        at = y + 24 * i + 8
        for color, side in ((one, -1), (other, 1)):
            core, edge = wire_colors(color)
            a, b = x + side * 100, x + side * 72
            c.line(poly([(a, at), (b, at)], False), "#97a3b1" if dark and color == "black" else edge, 8)
            c.line(poly([(a, at), (b, at)], False), core, 6)
            c.text(x + side * 62, at + 4.5, color, 13, look["ink"], anchor="left" if side < 0 else "right")
        _arrow(c, [(x - 13, at), (x + 13, at)], look, 60)


def _stacking(c, map_, scene, over, under):
    """One board over the other, seen from the front and above, with a line from each post to its hole."""
    a, b = map_.places[over], map_.places[under]
    width, height = c.size
    rest, lift = a.base, 34.0
    pins = [dict(pair) for pair in next(map_.pairs[n] for n, two in map_.stacked.items() if two == (over, under))]
    x0, y0, x1, y1 = _bounds([p.out(*q) for p in (a, b) for item in p.face.items for q in item.points])
    k = min((width - 60) / (x1 - x0), (height - 60) / ((y1 - y0) * 0.64 + lift + 6), 7.5)
    view = View(k, ((x0 + x1) / 2, (y0 + y1) / 2, (rest + lift) / 2), (width / 2, height / 2), 40)
    screwed, a.screwed = a.screwed, False
    try:
        scene._shadow(c, view, b)
        # And what sits on it since an earlier step.
        step = next(n for n, two in map_.stacked.items() if two == (over, under))
        for place in (b, *(map_.places[top] for n, (top, low) in sorted(map_.stacked.items()) if n < step and low == under and top != over)):
            for item in place.face.items:
                scene._item(c, view, place, item)
        a.base = rest + lift
        for pin in pins if map_.fits(step) else ():
            (u, v), (x, y) = a.pin(pin[over]), b.pin(pin[under])
            c.line(poly([view.at(x, y, b.base + b.face.thick + 4), view.at(u, v, a.base)], False), scene.look["ink"], 1.4, 0.7, dash=(5, 4))
        for item in a.face.items:
            scene._item(c, view, a, item)
    finally:
        a.base, a.screwed = rest, screwed
    return c


def _tags(c, map_, view, place, pin, look, to, R):
    """The name of each hole of a terminal, at the hole: the one the wire goes into in ink, the others plain. Only where
    the names differ, because then the wrong hole is a wrong connection."""
    names = {p: wiring_words.printed(map_, (place.called, p)) for p in place.beside(pin)}
    if len(set(names.values())) < 2 or view.flat:  # from straight above, the names on the board are in sight
        return
    item = next(i for i in place.face.items if i.mouths and pin in i.pins)
    (ox, oy), xs, ys = place.leaves(pin), *zip(*item.points)
    deep = (max(ys) - min(ys)) if place.face.outs[pin][1] else (max(xs) - min(xs))
    lying = []  # the names that are there, from the hole outwards: one that would lie on another, or on the edge, is left out
    for p, name in sorted(names.items(), key=lambda it: math.dist(place.pin(it[0]), place.pin(pin))):
        x, y = place.pin(p)
        a, b = view.at(x - ox * deep * 0.86, y - oy * deep * 0.86, place.base + item.high)
        half, tall = wide(name, 15) / 2 + 6, 11
        mine = p == pin
        far = math.hypot(a - to[0], b - to[1])
        keep = R - half - 4  # inside the circle, whatever the terminal's size
        if far > keep > 0:
            if far > keep + 8 and lying and len(names) > 3:
                continue
            a, b = to[0] + (a - to[0]) * keep / far, to[1] + (b - to[1]) * keep / far
        if any(abs(a - u) < half + wide_ - 1 and abs(b - v) < 2 * tall - 1 for u, v, wide_ in lying):
            continue
        lying.append((a, b, half))
        c.fill(box(a - half, b - tall, 2 * half, 2 * tall, 3), look["ink"] if mine else look["ground"])
        c.line(box(a - half, b - tall, 2 * half, 2 * tall, 3), look["ink"], 1.2)
        c.text(a, b + 5.4, name, 15, look["ground"] if mine else look["ink"])


def row_names(place, pins):
    """What is printed along the rows these pins are on, or None. Only names that stand under each other, one for every
    row: a single word at the right height may belong to another pin."""
    spots = [place.face.pins[p] for p in pins]
    beside = [place.face.stands_for.get(p, p) for p in place.beside(pins[0])]
    own = {place.device["pins"].get(p, {}).get("label") or p for p in beside}
    at_row = [[(w[0] + w[2] / 2, w[4]) for w in place.face.words if abs(w[1] + w[3] / 2 - y) < 1 and w[4] not in own] for _, y in spots]
    found = []
    for x, first in at_row[0]:
        column = [first] + [next((said for u, said in row if abs(u - x) < 0.8), None) for row in at_row[1:]]
        if None not in column and len(set(column)) == len(column):
            found.append((abs(x - spots[0][0]), column))
    return min(found)[1] if found else None


def _rows(c, view, place, wire, look, to, R):
    """Which color of a plug goes on which row, beside it: the name printed along that row, or the color's own name on
    a board that prints none. A plug fits both ways round, and only one of them is right."""
    high = max(11, 14 * R / 134)
    a = view.at(*place.pin(wire.head[1]))[0] + 1.62 * 2.54 * view.scale
    names = row_names(place, [pin for _, (_, pin) in wire.pins]) or wire.colors
    for (_, (_, pin)), color, name in zip(wire.pins, wire.colors, names):
        b = view.at(*place.pin(pin))[1]
        half, long = high * 0.78, high + wide(name, high) + 15
        path = box(a, b - half, long, 2 * half, 3)
        c.fill(path, look["ground"])
        c.line(path, look["ink"], 1.2)
        c.fill(box(a + 5, b - high * 0.42, high * 0.84, high * 0.84, 2), wire_colors(color)[0])
        c.text(a + high * 0.84 + 10, b + high * 0.36, name, high, look["ink"], anchor="left")


def _seen(place, pin):
    """(how high the eye is, how far it goes round) for a close-up. A terminal is turned so that its holes face the
    eye, by less than it takes for the upper one to stop being the upper one. One that opens away from the reader is
    seen from straight above, because going round it would swap left and right."""
    kind = place.kind(pin)
    if kind in ("clamp", "terminal"):
        return {(1, 0): (48, 36), (-1, 0): (48, -36), (0, 1): (50, 0), (0, -1): (90, 0)}[place.face.outs[pin]]
    return TILT.get(kind, (90, 0))


def _spot(map_, wire, head):
    """What a close-up looks at."""
    called, pin = wire.head if head else wire.tail
    place = map_.places[called]
    kind, (ox, oy) = place.kind(pin), place.leaves(pin)
    if wire.flat and head:
        return tuple(sum(v) / len(wire.pins) for v in zip(*(place.pin(h[1]) for _, h in wire.pins)))
    x, y = place.pin(pin)
    if kind == "lead":
        return x + ox * (LEAD + 2), y + oy * (LEAD + 2)
    reach = {"socket": -4.6, "clamp": -3, "terminal": -2.6, "cable": -4}.get(kind, 0)
    return x + ox * reach, y + oy * reach


def _groups(c, map_, look, k, at):
    for name, x, y in map_.groups:
        a, b = at(x, y)
        c.text(a, b + max(13, 3.6 * k + 3), name[0].upper() + name[1:], max(10.5, min(13, 3.6 * k)), look["soft"])


def _hand(c, view, place, pin, kind, look, R):
    """What the hand does, as one bold arrow: round the screw, or in."""
    (x, y), (ox, oy) = place.pin(pin), place.leaves(pin)
    if kind == "screw":
        dx, dy = -ox, -oy
        lx, ly = dy, -dx
        pts = [view.at(x + 5.6 * (lx * math.cos(a) + dx * math.sin(a)), y + 5.6 * (ly * math.cos(a) + dy * math.sin(a)), place.height(pin) + 1.6) for a in (math.radians(t) for t in range(25, 166, 5))]
    elif kind in ("clamp", "terminal"):
        # On the side where no other wire goes in, or it seems to mean that one.
        others = [place.pin(p) for p in place.beside(pin) if p != pin]
        near = sum((v - y) * ox - (u - x) * oy for u, v in others)
        side = -1 if near >= 0 else 1
        # Its tip right at the mouth of the hole, or it seems to mean the one beside it or the board's own hole before it.
        end = min([1.9, *(math.dist((x, y), other) * 0.4 for other in others)])
        pts = [view.at(x + ox * t - oy * o * side, y + oy * t + ox * o * side, place.height(pin)) for t, o in ((9.4, end + 3.3), (7, end + 2.3), (4.6, end + 1.2), (2.4, end))]
    else:
        return
    _arrow(c, pts, look, R)


def _arrow(c, pts, look, R):
    """A bold line along these points with a head at its end, as strong as a close-up of this radius needs it."""
    (ax, ay), (bx, by) = pts[-2], pts[-1]
    g, long = math.atan2(by - ay, bx - ax), 13 * R / 134 + 4
    tip = bx + long * 0.55 * math.cos(g), by + long * 0.55 * math.sin(g)
    head = poly([(tip[0] - long * math.cos(g - 0.62), tip[1] - long * math.sin(g - 0.62)), tip, (tip[0] - long * math.cos(g + 0.62), tip[1] - long * math.sin(g + 0.62))])
    line, thick = poly(pts, False), max(3.4, 5 * R / 134)
    c.line(line, look["ground"], thick * 2)
    c.line(head, look["ground"], thick * 1.4)
    c.line(line, look["ink"], thick)
    c.line(head, look["ink"], thick * 0.4)
    c.fill(head, look["ink"])


# ---------------------------------------------------------------- what somebody has to know first

PIN = 6.0, 2.54, 14.0  # mm: how far a pin stands out of its black strip, how far apart two are, how long the socket is
HOLES = 8.5  # mm: how high the row of sockets of an Uno stands on its board


def first_pin(colors, board, width, height, dark=False, sunk=False):
    """A pin and what goes onto it, seen from the side: apart, halfway and all the way on. With `sunk` the board has the
    holes, and the wire has the pin."""
    c, look = Canvas(width, height), DARK if dark else LIGHT
    long, pitch, sockets = PIN
    many = len(colors)
    wide_ = max(3, many) * pitch + 5
    k = min((width - 72) / (3 * wide_ + 8), (height - 74) / 44, 15)
    ground = (height + 35.7 * k - 32) / 2  # the top of the board, with all of it in the middle
    pcb, black, rim = BOARDS[board][0], *(("#2f3742", "#7a8592") if dark else ("#15181c", "#59626d"))
    for n, (gap, words) in enumerate(((9.5, "Apart"), (3.4, "Halfway: metal shows"), (0.0, "All the way in" if sunk else "All the way on"))):
        middle = width / 2 + (n - 1) * (wide_ + 4) * k
        at = lambda x, y: (middle + x * k, ground - y * k)  # noqa: E731, B023

        def block(x, y, w, h, color, edge, r=0.0):
            a, b = at(x, y + h)  # noqa: B023
            c.fill(box(a, b, w * k, h * k, r * k), color)
            c.line(box(a, b, w * k, h * k, r * k), edge, 1)

        pins = [(i - (max(3, many) - 1) / 2) * pitch for i in range(max(3, many))]
        mine = pins[(len(pins) - many) // 2:][:many]
        for x in () if sunk else pins:
            block(x - 0.45, pitch, 0.9, long, GOLD, mix(GOLD, "#000000", 0.35), 0.2)
        block(-wide_ / 2, -1.8, wide_, 1.8, pcb, mix(pcb, "#ffffff" if dark else "#000000", 0.3), 0.3)
        tall = HOLES if sunk else pitch
        low = tall + (long + gap if n == 0 else gap)
        for x in mine if sunk else ():
            block(x - 0.45, low - long, 0.9, long, GOLD, mix(GOLD, "#000000", 0.35), 0.2)
        block(pins[0] - pitch / 2, 0, len(pins) * pitch, tall, black, rim, 0.2)
        for x in pins if sunk else ():
            block(x - 0.75, tall - 1.1, 1.5, 1.1, "#000000", rim, 0.1)
        for x, color in zip(mine, colors):
            core, edge = wire_colors(color)
            edge = look["wire"] if dark and color == "black" else edge
            line = poly([at(x, low + sockets - 1), at(x, low + sockets + 5.5)], False)
            c.line(line, edge, 1.75 * k, flat=True)
            c.line(line, core, 1.4 * k, flat=True)
        block(mine[0] - pitch / 2 + 0.05, low, many * pitch - 0.1, sockets, black, rim, 0.25)
        for x in mine:
            block(x - 0.5, low + sockets * 0.55, 1.0, 2.6, rim, rim, 0.1)
        if n == 0:
            for x in mine:
                c.line(poly([at(x, tall + (0.8 if sunk else long + 0.8)), at(x, low - (long + 0.6 if sunk else 0.6))], False), look["ink"], 1.4, 0.7, dash=(5, 4))
            side = mine[-1] + pitch * 1.5
            _arrow(c, [at(side, low + 7), at(side, low - 0.5)], look, 134)
            # Names beside the two things, so that nobody has to guess which is which.
            x, y = at(mine[0] - pitch / 2 - 1, low + sockets / 2)
            c.text(x, y + 4, "Black end" if sunk else "Socket" if many == 1 else "Plug", 13, look["ink"], anchor="right")
            x, y = at(mine[0] - 1.0, low - long / 2) if sunk else at(pins[0] - 1.0, pitch + long / 2)
            c.text(x, y + 4, "Pin", 13, look["ink"], anchor="right")
            if sunk:
                x, y = at(pins[0] - pitch / 2 - 1, tall / 2)
                c.text(x, y + 4, "Holes", 13, look["ink"], anchor="right")
        a, b = at(0, -1.8)
        # Two of these side by side run into each other in a narrow picture, so a long one takes two lines there.
        for line, said in enumerate(words.replace(": ", ":\n").split("\n") if wide(words, 13) > (wide_ + 4) * k - 10 else [words]):
            c.text(a, b + 27 + 16 * line, said, 13, look["ink"])
    return c


def coin(width, height, dark=False):
    """The back of nurb's clock, and its coin battery on the way into the holder: as on the maker's photo."""
    c, look = Canvas(width, height), DARK if dark else LIGHT
    k = min((width - 60) / 34, (height - 60) / 36, 20)
    x0, y0 = width / 2 - 12.7 * k, height / 2 - 1.0 * k
    at = lambda x, y: (x0 + x * k, y0 + y * k)  # noqa: E731
    rim, metal, edge = ("#7a8592", "#c3c9d1", "#6f7883") if dark else ("#59626d", "#cfd4da", "#7d8691")

    def battery(y, alpha=1.0):
        c.fill(ring(*at(12.7, y), 6.0 * k), "#e4e7eb", alpha)
        c.line(ring(*at(12.7, y), 6.0 * k), edge, 1.6)
        c.line(ring(*at(12.7, y), 5.2 * k), edge, 1.0, 0.6)

    # The board, with the notch in the edge the battery comes in from.
    board = poly([at(*p) for p in ((1.5, 0), (6.5, 0), (8, 1.6), (17.4, 1.6), (18.9, 0), (23.9, 0), (25.4, 1.5), (25.4, 16.3), (23.9, 17.8), (1.5, 17.8), (0, 16.3), (0, 1.5))])
    c.fill(board, "#1d2126")
    c.line(board, rim, 1.8)
    for x, y in ((2.55, 2.55), (22.85, 2.55), (2.55, 15.25), (22.85, 15.25)):
        c.fill(ring(*at(x, y), 1.9 * k), GOLD)
        c.fill(ring(*at(x, y), 1.25 * k), look["ground"])
    # The holder: a metal roof on two feet, open to the notch.
    for x in (3.6, 18.6):
        c.fill(box(*at(x, 5.6), 3.2 * k, 3.4 * k, 0.4 * k), metal)
        c.line(box(*at(x, 5.6), 3.2 * k, 3.4 * k, 0.4 * k), edge, 1.2)
    battery(-9.2)
    roof = poly([at(*p) for p in ((6.6, 3.0), (18.8, 3.0), (18.8, 10.2), (16.2, 13.2), (9.2, 13.2), (6.6, 10.2))])
    c.fill(roof, metal)
    c.line(roof, edge, 1.6)
    for x in (9.4, 14.6):
        c.fill(box(*at(x, 4.4), 1.4 * k, 4.2 * k, 0.5 * k), "#1d2126")
    for x, y, long in ((12.7, 11.0, 1.1), (12.7, -11.2, 1.9)):
        for a, b in (((x - long, y), (x + long, y)), ((x, y - long), (x, y + long))):
            c.line(poly([at(*a), at(*b)], False), "#2b3138", max(2.0, 0.32 * k))
    _arrow(c, [at(12.7, -7.6), at(12.7, 0.6)], look, 134)
    c.text(*at(12.7, 20.6), "The back of the clock", 13, look["ink"])
    x, y = at(19.6, -9.0)
    c.text(x, y + 4, "+ towards you", 13, look["ink"], anchor="left")
    return c


def _put(c, scene, place, view, seen=None):
    """One part by itself, as this view has it."""
    for item in place.face.items:
        scene._item(c, view, place, item)


def water(map_, width, height, dark=False):
    """What may get wet, as it lies in the water and stands in the earth, and beside it what stays dry, with its plug pulled."""
    # Laying the wires anew takes seconds, so its parts are put elsewhere on a copy.
    record, map_ = map_.record, copy.copy(map_)
    map_.places = {called: copy.copy(place) for called, place in map_.places.items()}
    scene = Scene(map_, len(record["joins"]), dark)
    c, look = Canvas(width, height), scene.look
    pumps, tips = wiring_words._wet(map_)
    blue = mix(look["ground"], WATER[0], 0.3 if not dark else 0.12)
    top, bottom, half = 34, height - 16, width / 2
    for x, color, words in ((16, blue, "May get wet"), (half + 8, look["lens"], "Stays dry")):
        c.fill(box(x, top, half - 24, bottom - top, 10), color)
        c.text(x + (half - 24) / 2, 22, words, 15, look["ink"])
    # The wet side: the pump on the ground of its glass, and the sensor in the earth up to its line.
    here = [*[(d, "glass") for d in pumps[:1]], *[(d, "earth") for d in tips[:1]]]
    room, high = (half - 24) / len(here), bottom - top
    for n, (called, where) in enumerate(here):
        place, middle = map_.places[called], 16 + room * (n + 0.5)
        place.turn, place.x, place.y = 0, 0.0, 0.0
        x0, y0, x1, y1 = _bounds(place.out(*q) for item in place.face.items for q in item.points)
        if where == "glass":
            w, h = x1 - x0 + 16, max(72, (y1 - y0) * 2.6)
            k = min((room - 34) / w, (high - 64) / h)
            view = View(k, ((x0 + x1) / 2, y1 + 3), (middle, bottom - 14))
            pin = next(p for p, kind in place.face.ends.items() if kind == "lead") if "lead" in place.face.ends.values() else None
            if pin:
                (x, y), (ox, oy) = place.pin(pin), place.leaves(pin)
                rim = y1 + 3 - h
                path = _smooth([(x, y), (x + ox * 3, y - 6), (x0 + 4 if ox < 0 else x1 - 4, rim + 12), (x0 - 7 if ox < 0 else x1 + 7, rim - 5), (x0 - 14 if ox < 0 else x1 + 14, rim + 12)])
                scene._tube(c, view, [(*p, 1) for p in path], "black", 2.7)
            _put(c, scene, place, view)
            _glass(c, view, x0 - 8, y1 + 3 - h, w, h, 0.74, dark)
        else:
            line = wiring_words.marked(place.face) or (y1 - y0) * 0.35
            k = min((room - 40) / max(x1 - x0 + 26, 40), (high - 40) / (y1 - y0 + 10))
            view = View(k, ((x0 + x1) / 2, (y0 + y1) / 2), (middle, (top + bottom) / 2))
            _put(c, scene, place, view)
            (a, b), (u, v) = view.at(x0 - 13, line + 1.5), view.at(x1 + 13, y1 + 4)
            c.fill(box(a, b, u - a, v - b, 6), "#6d5a48" if not dark else "#54463a", 0.62)
            a, b = view.at((x0 + x1) / 2, y1 + 4)
            c.text(a, b - 8, "Soil", 13, "#ffffff")
            a, b = view.at(x0 - 13, line)
            c.line(poly([(a - 5, b), (u + 5, b)], False), look["ink"], 1.6, dash=(6, 4))
    # The dry side: the boards, and the plug that stops everything.
    hub = map_._bounds(map_.hub)
    near = [root for root in map_.clusters if root != map_.hub and root not in map_.outside and not {*map_.clusters[root]} & {*pumps, *tips} and any("piece" in record["devices"][d] for d in map_.clusters[root])]
    rows = [map_._bounds(root) for root in (map_.hub, *near[:2])]
    wide_, tall = sum(r[2] - r[0] for r in rows) + 12 * (len(rows) - 1), max(r[3] - r[1] for r in rows)
    k = min((half - 72) / wide_, (high - 46) / (max(tall, hub[3] - hub[1] + 32)), 6)
    x = half + 8 + (half - 24) / 2 - wide_ * k / 2
    floor = bottom - max(16, (high - (max(rows[0][3] - rows[0][1] + 30, tall)) * k) / 2)
    with c.inside(box(half + 8, top, half - 24, bottom - top, 10)):
        for n, (root, (a, b, u, v)) in enumerate(zip((map_.hub, *near[:2]), rows)):
            view = View(k, (a, v), (x, floor))
            for called in sorted(map_.clusters[root], key=lambda d: map_.places[d].base):
                scene._shadow(c, view, map_.places[called])
                _put(c, scene, map_.places[called], view)
            if n == 0 and map_.outside:
                scene.cord(c, view, 10.0)
            x += (u - a + 12) * k
    return c
