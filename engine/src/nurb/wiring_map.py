"""Where every part of a circuit lies on the picture, and the way each wire takes, in mm with y down.

Nobody places anything. The board most wires go to is the middle, boards that sit on each other lie on each other,
many of one thing stand in a row under it, and the rest stands beside it with its wires facing it. Each wire then
looks for its own way: round the parts, off the names and holes somebody has to read, beside the others and never
on top of them.
"""

import heapq
import itertools
import math

import numpy as np

from . import footprints, part_face
from .canvas import bend, flattened
from .part_face import OWN

LEAD = 13.0  # how much of a cable shows before it splits
ROW = 4  # this many of one thing stand in a row
APART = 2.54
STRAIGHT = 7.0, 3.0  # how far a wire goes straight on from its own end, and to the other one
CROSS, NEAR, TURN, OVER, READ, HIDES = 14, 40, 9, 5, 45, 240  # what a wire pays for in its search, against 1 for each step
CLOSE = 10.0  # mm round a pin that its close-up shows
REACH = 27.0  # mm: a part's own cable with its plug, when another cable goes on from there
WIDE = 175.0  # mm: a line of parts on one cable after the other that gets longer than this goes back under itself


class Place:
    """One part where it lies: its face, turned and moved."""

    def __init__(self, called, device, wired=()):
        self.called, self.device, self.wired, self.face = called, device, wired, part_face.of(device, wired)
        self.turn, self.x, self.y, self.base = 0, 0.0, 0.0, 0.0
        self.reach = 0.0  # how long its own cable is drawn, with the plug at its end, for a cable that goes on from there
        self.around = None, None  # its size, as `bounds` keeps it
        self.screwed = False  # its gold edge is screwed onto posts, so a wire goes under a screw there

    def out(self, x, y):
        """From the face's own mm to the map's."""
        a, b = self.away(x, y)
        return a + self.x, b + self.y

    def away(self, x, y):
        return {0: (x, y), 90: (-y, x), 180: (-x, -y), 270: (y, -x)}[self.turn]

    def matrix(self):
        (a, b), (c, d) = self.away(1, 0), self.away(0, 1)
        return a, b, c, d, self.x, self.y

    def bounds(self):
        lies = self.turn, self.reach
        if self.around[:2] != (self.face, lies):  # asked for thousands of times while the parts find their places
            self.around = self.face, lies, self._size()
        x0, y0, x1, y1 = self.around[2]
        return x0 + self.x, y0 + self.y, x1 + self.x, y1 + self.y

    def _size(self):
        """The same as if it lay at 0, 0."""
        pts = [p for item in self.face.items for p in item.points]
        for p, kind in self.face.ends.items():
            if kind in OWN:
                (x, y), (ox, oy) = self.face.pins[p], self.face.outs[p]
                far = {"lead": LEAD + 11, "cable": max(14, self.reach), "socket": 13}[kind]
                pts.append((x + ox * far, y + oy * far))
        xs, ys = zip(*(self.away(*p) for p in pts))
        return min(xs), min(ys), max(xs), max(ys)

    def put(self, x, y):
        """Its left top corner, with everything that sticks out, goes here."""
        x0, y0, *_ = self.bounds()
        self.x += x - x0
        self.y += y - y0

    def kind(self, pin):
        kind = self.face.ends[pin]
        return ("screw" if self.screwed else "hole") if kind == "edge" else kind

    def sunk(self, pin):
        """Whether this is a hole in a row of black sockets, like an Uno has, where other boards have a pin."""
        return self.kind(pin) == "post" and self.device["pins"].get(self.face.stands_for.get(pin, pin), {}).get("end") == "socket"

    def leaves(self, pin):
        return self.away(*self.face.outs[pin])

    def pin(self, pin):
        return self.out(*self.face.pins[pin])

    def beside(self, pin):
        """The pins of the same row, in its order."""
        return [p for p, row in self.face.rows.items() if row == self.face.rows[pin]]

    def tip(self, pin):
        """Where a wire's own end is: beside a screw, at the mouth of a terminal, at the split of a cable."""
        kind, (x, y), (ox, oy) = self.kind(pin), self.pin(pin), self.leaves(pin)
        if kind == "screw":
            # It comes in on the left and is wound round clockwise from there.
            lx, ly = _left((-ox, -oy))
            return x + lx * 2.95 + ox * 3.6, y + ly * 2.95 + oy * 3.6
        if kind == "lead":
            pins = self.beside(pin)
            o = (pins.index(pin) - (len(pins) - 1) / 2) * (1.7 if self.face.around == "none" else 1.1)
            return x + ox * LEAD - oy * o, y + oy * LEAD + ox * o
        if kind == "cable" and self.reach:
            pins = self.beside(pin)
            o = (pins.index(pin) - (len(pins) - 1) / 2) * 2.54
            return x + ox * self.reach - oy * o, y + oy * self.reach + ox * o
        return x, y

    def height(self, pin):
        top = self.base + self.face.thick
        return {"screw": top + 0.9, "clamp": top + 2.2, "terminal": top + 3.5, "socket": top + 2.4, "lead": 1.5, "post": top + 8, "cable": 6}.get(self.kind(pin), top + 1)


BOARDS = 6  # this many pins that plug in at once are a board pushed onto another, and never so many wires


def _left(way):
    """To the left of somebody who goes this way on the screen."""
    return way[1], -way[0]


def cord(record, join):
    """(the thing it goes into, the thing outside) for a plug from something nobody has to see, like a USB charger."""
    (a, _), (b, _) = join["pairs"][0]
    # What has other wires too, like the cable of a driver, is in the middle of things and no charger.
    joined = [{d for pair in other["pairs"] for d, _ in pair} for other in record["joins"]]
    unseen = [d for d in (a, b) if "piece" not in record["devices"][d] and "face" not in record["devices"][d] and sum(d in ends for ends in joined) == 1]
    return ((b, a) if unseen == [a] else (a, b)) if join["kind"] == "plug" and len(unseen) == 1 else None


class Wire:
    """One wire, or a flat cable with one plug: what it joins, its colors and its way from its own end to the other."""

    def __init__(self, n, tail, head, colors, pins):
        self.n, self.tail, self.head, self.colors, self.pins = n, tail, head, colors, pins
        self.points, self.curved = [], False

    @property
    def flat(self):
        return len(self.colors) > 1

    def way(self):
        """The way as many short pieces."""
        if self.curved or len(self.points) < 3:
            return self.points
        return flattened(bend(self.points, 7 if self.flat else 5.5), 8)


class Cable:
    """A cable with a plug at both ends: its wires find one way together, and lie side by side on it."""

    flat = True

    def __init__(self, wires, places):
        self.wires = wires
        self.tail, self.head = wires[0].tail, wires[0].head
        self.ends = [[places[end[0]].tip(end[1]) for end in ends] for ends in ([w.tail for w in wires], [w.head for w in wires])]
        self.start, self.stop = (tuple(sum(v) / len(tips) for v in zip(*tips)) for tips in self.ends)

    @property
    def points(self):
        return self.wires[0].points

    @points.setter
    def points(self, way):
        way = flattened(bend(way, 9), 10) if len(way) > 2 else way
        line = []
        for (ax, ay), (bx, by) in zip(way, way[1:]):
            steps = max(1, int(math.dist((ax, ay), (bx, by)) / 1.2))
            line += [(ax + (bx - ax) * i / steps, ay + (by - ay) * i / steps) for i in range(steps)]
        line = np.array([*line, way[-1]])
        along = np.gradient(line, axis=0)
        along /= np.maximum(np.linalg.norm(along, axis=1), 1e-6)[:, None]
        across = np.stack([-along[:, 1], along[:, 0]], axis=1)
        far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))])
        near = np.clip(np.minimum(far, far[-1] - far) / 5, 0, 1)[:, None]
        # Halfway it turns over where its two sockets have the colors the other way round.
        turned = np.clip((far / max(far[-1], 1e-6) - 0.3) / 0.4, 0, 1)[:, None]
        turned = turned * turned * (3 - 2 * turned)
        rank = [[float(np.dot(np.subtract(tip, middle), across[i])) for tip in tips] for tips, middle, i in zip(self.ends, (self.start, self.stop), (0, -1))]
        order = [[sorted(row).index(v) - (len(row) - 1) / 2 for v in row] for row in rank]
        for n, wire in enumerate(self.wires):
            at_plug = across * (rank[0][n] * (1 - turned) + rank[1][n] * turned)
            free = across * 1.75 * (order[0][n] * (1 - turned) + order[1][n] * turned)
            wire.points, wire.curved = [tuple(map(float, p)) for p in line + at_plug * (1 - near) + free * near], True


class Map:
    def __init__(self, record, stand=None, routed=True):
        """`stand` is a part that stands beside the middle with its wires on top, like a sensor over a glass. Finding the way
        of each wire on the picture is most of the work, so whoever draws nothing asks for a map that isn't `routed`."""
        self.record, self.stand = record, stand
        self.cords = {n: way for n, join in enumerate(record["joins"], 1) if (way := cord(record, join))}
        wired = {}
        for n, join in enumerate(record["joins"], 1):
            for d, p in (end for pair in join["pairs"] for end in pair):
                if n not in self.cords:
                    wired.setdefault(d, []).append(p)
        # A cable from plug to plug is drawn as the wires it is.
        cables = {join["cable"] for join in record["joins"] if "cable" in join} - set(wired)
        self.places = {called: Place(called, device, wired.get(called, ())) for called, device in record["devices"].items() if called not in cables}
        self.outside = {away for _, away in self.cords.values()} - set(wired)
        self.stacked, self.docked, self.wires = {}, {}, {}
        self.pairs = {}  # {n: the pins its plug joins, each in the socket it goes into}
        self.sockets = {}  # {(a part, the row of one of its sockets): the join whose plug is in it}
        for n, join in enumerate(record["joins"], 1):
            if n not in self.cords:
                self._sort(n, join)
        self.groups = []  # (name, x, y) under a row
        self._lay()
        if routed:
            self._route()

    def _sort(self, n, join):
        """What this join is on the picture: a board on a board, a cable or single wires."""
        ends = self.pairs[n] = self._seated(n, [[(d, p) for d, p in pair] for pair in join["pairs"]])
        kinds = [[self.places[d].kind(p) for d, p in pair] for pair in ends]
        (a, _), (b, _) = ends[0]
        for i, (plug, into) in enumerate(((a, b), (b, a))):
            if a != b and all(kind[i] == "mate" and kind[1 - i] != "mate" for kind in kinds) and plug not in self._under(into) and plug not in dict(self.stacked.values()):
                if all(kind[1 - i] == "cable" for kind in kinds):
                    self.places[into].reach = REACH  # the two meet at the end of its own cable, and never at the thing itself
                self.stacked[n] = self.docked[n] = plug, into  # the plug of a cable: it lies where it belongs, and its wires come out there
                return
        if join["kind"] == "plug":
            rows = {k for pair in kinds for k in pair} <= {"post", "hole"} and len(ends) >= BOARDS
            if len(ends) > 1 and a != b and not {k for pair in kinds for k in pair} & {*OWN, "port"} and (self._fits(ends) or rows):
                under = self._under(b)
                if a not in under:
                    self.stacked[n] = a, b
                    return
                if under[1] == a:  # more pins of the same two boards, named the other way round
                    self.stacked[n] = b, a
                    return
            side = next((i for i in (0, 1) if kinds[0][i] == "cable"), None)
            if side is not None:
                face = self.places[ends[0][side][0]].face
                order = list(face.pins)
                rows = sorted(ends, key=lambda pair: order.index(pair[side][1]))
                self.wires[n] = [Wire(n, rows[0][side], rows[0][1 - side], [face.colors[pair[side][1]] for pair in rows], [(pair[side], pair[1 - side]) for pair in rows])]
                return
        out = []
        named = [next((color for d, p in pair if (color := part_face.SMALL_PLUG.get(self.named(d, p)) or part_face.color_in(p))), None) for pair in ends]
        spare = itertools.cycle([c for c in ("yellow", "blue", "green", "white", "orange", "purple", "brown") if c not in named] or ["gray"])
        for pair, kind, own in zip(ends, kinds, named):
            tail, head = pair if kind[0] in OWN or kind[1] not in OWN else pair[::-1]
            if self.soldered(tail) and self.soldered(head) and "runs" in self.places[tail[0]].device and "runs" not in self.places[head[0]].device:
                tail, head = head, tail  # a wire belongs to the part, and goes to the board
            tail, head = self._free(tail) if self.soldered(tail) else tail, self._free(head)
            does = {self.places[d].device["pins"][self.named(d, p)]["does"] for d, p in pair}
            color = join.get("color") or own or self._of_plug(pair) or ("black" if "ground" in does else "red" if does & {"supply", "need"} else next(spare))
            out.append(Wire(n, tail, head, [color], [(tail, head)]))
        self.wires[n] = out

    def _of_plug(self, pair):
        """The color of a wire in the plug that goes onto a circuit board of their own: it is known, and theirs has no other."""
        if "own_board" not in self.record or "board" not in {d for d, _ in pair}:
            return None
        return next((footprints.COLORS[name][p] for d, p in pair if (name := self.record["devices"][d]["name"]) in footprints.COLORS), None)

    def color(self, called, pin):
        """The color of the wire that comes out of a part there."""
        found = next((w.colors[0] for ws in self.wires.values() for w in ws if not w.flat and (called, pin) in (w.tail, w.head)), None)
        return found or part_face.color_in(self.named(called, pin)) or "gray"

    def soldered(self, end):
        """Whether this end of a wire goes through a bare hole of a board."""
        return self.places[end[0]].device["pins"].get(self.named(*end), {}).get("end") == "hole"

    def named(self, called, pin):
        """The design's name of a pin: a second socket has the same names as the first."""
        return self.places[called].face.stands_for.get(pin, pin)

    def _seated(self, n, ends):
        """These with each plug in a socket of its own. A board with two sockets for the small plug has one name for the
        pins of both, and one that has a cable in it already takes no other."""
        for i in (0, 1):
            called = ends[0][i][0]
            face, pins = self.places[called].face, [pair[i][1] for pair in ends]
            if len(ends) < 2 or any(pair[i][0] != called for pair in ends) or any(face.ends.get(p) != "socket" for p in pins):
                continue
            rows = {}
            for p, row in face.rows.items():
                rows.setdefault(row, {})[self.named(called, p)] = p
            # From the left, because most parts stand to the right of the board, and so nothing has to stand on its head.
            fits = sorted((row for row, names in rows.items() if set(pins) <= set(names)), key=lambda row: min(face.pins[p] for p in rows[row].values()))
            free = [row for row in fits if (called, row) not in self.sockets]
            if free:
                self.sockets[called, free[0]] = n
                ends = [[(called, rows[free[0]][p]) if j == i else (d, p) for j, (d, p) in enumerate(pair)] for pair in ends]
        return ends

    def _other_socket(self, called):
        """Let the cables of a part with two sockets that face away from each other change places. False when it has no such two."""
        face = self.places[called].face
        rows = {}
        for p, row in face.rows.items():
            if face.ends[p] == "socket":
                rows.setdefault(row, {})[self.named(called, p)] = p
        if len(rows) != 2:
            return False
        (one, first), (two, second) = rows.items()
        (ax, ay), (bx, by) = (face.outs[next(iter(row.values()))] for row in (first, second))
        if set(first) != set(second) or (ax + bx, ay + by) != (0, 0):
            return False
        there = {(called, a): (called, b) for name in first for a, b in ((first[name], second[name]), (second[name], first[name]))}
        to = lambda end: there.get(end, end)  # noqa: E731
        self.sockets = {(d, {one: two, two: one}.get(row, row) if d == called else row): n for (d, row), n in self.sockets.items()}
        self.pairs = {n: [[to(end) for end in pair] for pair in pairs] for n, pairs in self.pairs.items()}
        for wire in itertools.chain(*self.wires.values()):
            wire.tail, wire.head, wire.pins = to(wire.tail), to(wire.head), [(to(a), to(b)) for a, b in wire.pins]
        return True

    def _free(self, end):
        """The nearest pin of the same name that has no wire yet: two sockets never go onto one pin."""
        called, pin = end
        face, taken = self.places[called].face, {p for ws in self.wires.values() for w in ws for d, p in (w.tail, w.head) if d == called}
        if pin not in taken or face.ends.get(pin) not in ("post", "hole"):
            return end
        free = [p for p, of in face.stands_for.items() if of == pin and p not in taken and face.ends[p] == face.ends[pin]]
        return (called, min(free, key=lambda p: math.dist(face.pins[p], face.pins[pin]))) if free else end

    def _under(self, called):
        """This board and what it sits on, down to the lowest. `_sort` lets no stack close into a circle, so it ends."""
        on = dict(self.stacked.values())
        out = [called]
        while out[-1] in on:
            out.append(on[out[-1]])
        return out

    def fits(self, n):
        """Whether each pin lies over its hole on the picture. One of two boards may be drawn from its other side."""
        return self._fits(self.pairs[n])

    def _fits(self, ends):
        """Do the pins of the one lie as the pins of the other, so that it sits on it?"""
        (ax, ay), (bx, by) = (self.places[d].pin(p) for d, p in ends[0])
        return all(math.dist((x - ax, y - ay), (u - bx, v - by)) < 0.8 for (x, y), (u, v) in ([self.places[d].pin(p) for d, p in pair] for pair in ends))

    # ---- where the parts lie

    def _lay(self):
        clusters = {}
        for called in self.places:
            clusters.setdefault(self._under(called)[-1], []).append(called)
        joined = dict.fromkeys(clusters, 0)
        home = {called: root for root, all_ in clusters.items() for called in all_}
        for wire in itertools.chain(*self.wires.values()):
            for called, _ in (wire.tail, wire.head):
                joined[home[called]] += len(wire.colors)
        runs = lambda root: any("runs" in self.places[c].device for c in clusters[root])  # noqa: E731
        # The middle is the board that runs the code, unless something else has more than three times its wires, like a servo board.
        # Without a single wire it is the board too, and not the charger.
        self.hub = max(clusters, key=lambda root: (joined[root] * (3 if runs(root) else 1), runs(root)))
        for a, b in sorted(self.stacked.values(), key=lambda two: len(self._under(two[0]))):  # the lowest first, because the ones above go along
            pairs = next(self.pairs[n] for n, two in self.stacked.items() if two == (a, b))
            over, under = self.places[a], self.places[b]
            if (a, b) in self.docked.values():
                self._dock(a, b)
                continue
            shift = [np.mean([under.pin(dict(map(tuple, pair))[b])[i] - over.pin(dict(map(tuple, pair))[a])[i] for pair in pairs]) for i in (0, 1)]
            over.x += shift[0]
            over.y += shift[1]
            over.screwed = over.face.ends[dict(map(tuple, pairs[0]))[a]] == "edge"
            over.base = under.base + under.face.thick + (4.0 if over.screwed else 2.5)
        self.home, self.clusters = home, clusters
        others = [root for root in clusters if root not in (self.hub, self.stand) and root not in self.outside]
        many = {}
        for root in others:
            many.setdefault(self.places[root].device["name"], []).append(root)
        row = [root for same in many.values() if len(same) >= ROW for root in same]
        beside = [root for root in others if root not in row]
        hx0, hy0, hx1, hy1 = self._bounds(self.hub)
        if row:
            self._row(row, hx0, hy1, hx1)
        # What is only wired to something beside the middle, like a pump to its driver, stands behind that.
        behind = [root for root in beside if (links := self._links(root)) and all(self.home[o[0]] in beside for _, o in links)]
        self._beside([root for root in beside if root not in behind], bool(row), hx0, hy0, hx1, hy1)
        for root in behind:
            self._behind(root)
        if self.stand:
            x1 = max(self._bounds(root)[2] for root in (self.hub, *others))
            hangs = any(self.places[self.stand].kind(mine[1]) == "lead" for mine, _ in self._links(self.stand))
            self._face_to(self.stand, (-1, 0) if hangs else (0, -1))
            self._move_to(self.stand, x1 + 42, hy0 - 8)

    def _behind(self, root):
        """Beside the part it is wired to, on the side its wires go in there."""
        _, end = self._links(root)[0]
        other = self.places[end[0]]
        ox, _ = other.leaves(end[1])
        x0, y0, x1, y1 = self._bounds(self.home[end[0]])
        if ox == 0:
            middle = (self._bounds(self.hub)[0] + self._bounds(self.hub)[2]) / 2
            ox = 1 if (x0 + x1) / 2 > middle else -1
        self._face_to(root, (-ox, 0), self.home[end[0]])
        a, b, c, d = self._bounds(root)
        self._move_to(root, x1 + 14 if ox > 0 else x0 - 14 - (c - a), other.pin(end[1])[1] - (d - b) / 2)
        a, b, c, d = self._bounds(root)
        hub = self._bounds(self.hub)
        if max(c, hub[2]) - min(a, hub[0]) > WIDE:  # under the one before, its cable round the corner, and from there back again
            self._face_to(root, (ox, 0), self.home[end[0]])
            a, b, c, d = self._bounds(root)
            self._move_to(root, x1 - (c - a) if ox > 0 else x0, y1 + 12)
        a, b, c, d = self._bounds(root)
        while near := [q for r in self.clusters if r != root and r not in self.outside for q in [self._bounds(r)] if a < q[2] + 4 and q[0] < c + 4 and b < q[3] + 4 and q[1] < d + 4]:
            self._move_to(root, a, near[0][3] + 6)
            a, b, c, d = self._bounds(root)

    def _dock(self, plug, into):
        """Put the plug of a cable where it goes in, turned to it and the right way round."""
        over, under = self.places[plug], self.places[into]
        n = next(n for n, two in self.docked.items() if two == (plug, into))
        pairs = [dict(pair) for pair in self.pairs[n]]
        ox, oy = under.leaves(pairs[0][into])
        over.x, over.y, over.turn = 0.0, 0.0, {(0, -1): 0, (1, 0): 90, (0, 1): 180, (-1, 0): 270}[round(-ox), round(-oy)]
        u, v = over.away(1, 0)
        pairs.sort(key=lambda pair: under.tip(pair[into])[0] * u + under.tip(pair[into])[1] * v)
        over.face = part_face.plug(over.device, [pair[plug] for pair in pairs])
        over.x, over.y = (sum(under.tip(pair[into])[i] - over.pin(pair[plug])[i] for pair in pairs) / len(pairs) for i in (0, 1))
        over.base = under.base if under.kind(pairs[0][into]) in OWN else under.base + under.face.thick

    def _bounds(self, root):
        rows = [self.places[c].bounds() for c in self.clusters[root]]
        return min(r[0] for r in rows), min(r[1] for r in rows), max(r[2] for r in rows), max(r[3] for r in rows)

    def _move_to(self, root, x, y):
        x0, y0, *_ = self._bounds(root)
        for c in self.clusters[root]:
            self.places[c].x += x - x0
            self.places[c].y += y - y0

    def _links(self, root):
        """[(its own pin, the pin at the other end)] of the wires of one part."""
        out = []
        for wire in itertools.chain(*self.wires.values()):
            for mine, other in ((wire.tail, wire.head), (wire.head, wire.tail)):
                if self.home[mine[0]] == root and self.home[other[0]] != root:
                    out.append((mine, other))
        return out

    def _face_to(self, root, way, to=None):
        """Turn a part so that its wires leave it this way, or only those to the part `to`. A stack of boards stays as it is."""
        every = self._links(root)
        links = [link for link in every if self.home[link[1][0]] == to] or every
        plugs = [two for two in self.docked.values() if two[1] in self.clusters[root]]
        if not links or len(self.clusters[root]) > 1 + len(plugs):
            return
        place = self.places[root]
        if plugs:
            for turn in (0, 90, 270, 180):
                place.turn = turn
                for two in plugs:
                    self._dock(*two)
                ways = [self.places[mine[0]].leaves(mine[1]) for mine, _ in links]
                if max(sorted(set(ways)), key=ways.count) == way:
                    return
            return
        ways = [place.face.outs[mine[1]] for mine, _ in links]
        ox, oy = max(sorted(set(ways)), key=ways.count)
        if (ox, oy) == (-way[0], -way[1]) and self._other_socket(root):
            place.turn = 0  # its cable goes into the socket on that side, and nothing has to stand on its head
            return
        if (ox, oy) == (-way[0], -way[1]) and place.face is part_face.of(place.device, place.wired) and (other := part_face.of(place.device, place.wired, True)) is not place.face:
            place.face = other  # a plain one is drawn the other way round, and its names stay the right way up
            ways = [place.face.outs[mine[1]] for mine, _ in links]
            ox, oy = max(sorted(set(ways)), key=ways.count)
        for turn in (0, 90, 270, 180):
            place.turn = turn
            if place.away(ox, oy) == way:
                return

    def _row(self, row, hx0, hy1, hx1):
        for root in row:
            self._face_to(root, (0, -1))
        far = {root: np.mean([self.places[o[0]].pin(o[1])[0] for _, o in self._links(root)] or [0]) for root in row}
        inside = lambda root: self.places[root].device.get("inside", "")  # noqa: E731
        groups = {}
        for root in sorted(row, key=far.get):
            groups.setdefault(inside(root), []).append(root)
        groups = sorted(groups.items(), key=lambda g: np.mean([far[r] for r in g[1]]))
        wide = [(self._bounds(r)[2] - self._bounds(r)[0]) for r in row]
        long = sum(wide) + 1.1 * (len(row) - len(groups)) + 6 * (len(groups) - 1)
        x, y = (hx0 + hx1) / 2 - long / 2, hy1 + max(26, min(46, long * 0.27))
        for name, roots in groups:
            left = x
            for root in roots:
                self._move_to(root, x, y)
                x = self._bounds(root)[2] + 1.1
            if name:
                self.groups.append((name, (left + x - 1.1) / 2, max(self._bounds(r)[3] for r in roots)))
            x += 4.9

    def _beside(self, beside, row, hx0, hy0, hx1, hy1):
        if not beside:
            return
        # Which side of the hub its pins are on, the right where that says nothing.
        side = {}
        for root in beside:
            xs = [self.places[o[0]].pin(o[1])[0] for _, o in self._links(root)] or [hx1]
            side[root] = "left" if (row or len(beside) > 3) and np.mean(xs) <= (hx0 + hx1) / 2 else "right"
        for way in ("left", "right"):
            roots = [r for r in beside if side[r] == way]
            if not roots:
                continue
            for root in roots:
                self._face_to(root, (-1, 0) if way == "right" else (1, 0), self.hub)
            count = sum(len(self._links(r)) for r in roots)
            room = 10 + 2.6 * min(count, 12)
            best = None
            for order in itertools.permutations(roots) if len(roots) <= 5 else [sorted(roots, key=lambda r: np.mean([self._exit(o)[1] for _, o in self._links(r)] or [0]))]:
                gap = 9
                high = sum(self._bounds(r)[3] - self._bounds(r)[1] for r in order) + gap * (len(order) - 1)
                y = hy0 if row else max(hy0, (hy0 + hy1) / 2 - high / 2) + (0 if len(order) == 1 else 4)
                for root in order:
                    x0, y0, x1, y1 = self._bounds(root)
                    self._move_to(root, hx1 + room if way == "right" else hx0 - room - (x1 - x0), y)
                    y += y1 - y0 + gap
                for down in range(0, 1 if row else 25, 4):
                    if down:
                        for root in order:
                            self._move_to(root, self._bounds(root)[0], self._bounds(root)[1] + 4)
                    cost = self._tangle(order) + down * 0.12
                    if best is None or cost < best[0] - 1e-6:
                        best = cost, [(r, *self._bounds(r)[:2]) for r in order]
            for root, x, y in best[1]:
                self._move_to(root, x, y)

    def _exit(self, end):
        place, pin = self.places[end[0]], end[1]
        (x, y), (ox, oy) = place.pin(pin), place.leaves(pin)
        x0, y0, x1, y1 = self._bounds(self.home[end[0]])
        return (x if ox == 0 else (x1 + 6 if ox > 0 else x0 - 6)), (y if oy == 0 else (y1 + 6 if oy > 0 else y0 - 6))

    def _tangle(self, order):
        lines = [(self._exit(a), self._exit(b), root) for root in order for a, b in self._links(root)]
        cost = sum(math.dist(a, b) for a, b, _ in lines) * 0.05
        # A wire that comes out under the middle board wants to go on below it, and one from its side beside it.
        for root in order:
            for mine, other in self._links(root):
                (_, y), way = self.places[mine[0]].tip(mine[1]), self.places[other[0]].leaves(other[1])
                _, y0, _, y1 = self._bounds(self.home[other[0]])
                cost += 3 * (way[1] > 0.5 and y < y1 + 3) + 3 * (way[1] < -0.5 and y > y0 - 3)

        def side(p, q, r):
            return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])

        for (a, b, m), (c, d, n) in itertools.combinations(lines, 2):
            if m != n and side(a, b, c) * side(a, b, d) < 0 and side(c, d, a) * side(c, d, b) < 0:
                cost += 10
        return cost

    # ---- the way of each wire

    def bounds(self):
        rows = [p.bounds() for c, p in self.places.items() if c not in self.outside]
        rows += [(min(xs) - 1, min(ys) - 1, max(xs) + 1, max(ys) + 1) for w in itertools.chain(*self.wires.values()) if w.points for xs, ys in [zip(*w.points)]]
        rows += [(x - 8, y, x + 8, y + 5) for _, x, y in self.groups]
        return min(r[0] for r in rows), min(r[1] for r in rows), max(r[2] for r in rows), max(r[3] for r in rows)

    def _route(self):
        every = list(itertools.chain(*self.wires.values()))
        fans = [w for w in every if w.flat and self.places[w.tail[0]].leaves(w.tail[1]) == (0, -1) and self.places[w.head[0]].leaves(w.head[1]) == (0, 1)]
        ends = [(self._plug(w), self.places[w.tail[0]].tip(w.tail[1])) for w in fans]
        ordered = sorted(ends)
        if all(a[1][0] < b[1][0] and a[0][0] < b[0][0] for a, b in zip(ordered, ordered[1:])) and all(b[1] - a[1] > 20 for a, b in ends):
            for wire, (head, tail) in zip(fans, ends):
                k = (tail[1] - head[1]) * 0.62
                p = tail, (tail[0], tail[1] - k), (head[0], head[1] + k), head
                wire.points = [tuple(sum(w * q[i] for w, q in zip(((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t**3), p)) for i in (0, 1)) for t in np.linspace(0, 1, 40)]
                wire.curved = True
        cables = [Cable(wires, self.places) for n, wires in self.wires.items() if len(wires) > 1 and "cable" in self.record["joins"][n - 1]]
        left = [w for w in every if not w.points and not any(w in cable.wires for cable in cables)] + cables
        if not left:
            return
        grid = _Grid(self, fans if fans and fans[0].points else [])
        natural = sorted(left, key=lambda w: math.dist(self.places[w.tail[0]].tip(w.tail[1]), self.places[w.head[0]].tip(w.head[1])))
        orders = [natural, natural[::-1], left] if len(left) <= 8 else [natural]
        best = None
        for order in orders:
            grid.fresh()
            cost, ways = 0, {}
            for wire in order:
                price, ways[id(wire)] = grid.find(*self._ends(wire), 2 if wire.flat else 1)
                cost += price
            if best is None or cost < best[0]:
                best = cost, ways
        for wire in left:
            wire.points = best[1][id(wire)]

    def _plug(self, wire):
        """Where a flat cable meets its plug: at the pin nearest to where it leaves."""
        place = self.places[wire.head[0]]
        ox, oy = place.leaves(wire.head[1])
        pins = [place.pin(head[1]) for _, head in wire.pins]
        x, y = max(pins, key=lambda p: p[0] * ox + p[1] * oy)
        return x + ox * 1.27, y + oy * 1.27

    def _ends(self, wire):
        tail, head = self.places[wire.tail[0]], self.places[wire.head[0]]
        if isinstance(wire, Cable):
            return wire.start, tail.leaves(wire.tail[1]), wire.stop, head.leaves(wire.head[1])
        return tail.tip(wire.tail[1]), tail.leaves(wire.tail[1]), self._plug(wire) if wire.flat else head.tip(wire.head[1]), head.leaves(wire.head[1])


class _Grid:
    """The table under the parts as squares, each with what it costs a wire to go there."""

    def __init__(self, map_, fans):
        x0, y0, x1, y1 = map_.bounds()
        room = 16
        self.step = max(APART / 2, math.sqrt((x1 - x0 + 2 * room) * (y1 - y0 + 2 * room) / 16000))
        self.x, self.y = x0 - room, y0 - room
        self.w, self.h = int((x1 - x0 + 2 * room) / self.step) + 1, int((y1 - y0 + 2 * room) / self.step) + 1
        cost = np.ones((self.h, self.w))
        self.names = np.zeros((self.h, self.w), bool)

        def raise_(a, b, c, d, much):
            """Every square whose middle is in here, with a little room."""
            (a, c), (b, d) = sorted((a, c)), sorted((b, d))
            i0, i1 = math.ceil((a - 0.5 - self.x) / self.step), math.floor((c + 0.5 - self.x) / self.step)
            j0, j1 = math.ceil((b - 0.5 - self.y) / self.step), math.floor((d + 0.5 - self.y) / self.step)
            here = slice(max(j0, 0), j1 + 1), slice(max(i0, 0), i1 + 1)
            np.maximum(cost[here], much, out=cost[here])
            return here

        for called, place in map_.places.items():
            if called in map_.outside:
                continue
            for item in place.face.items:
                xs, ys = zip(*(place.out(*p) for p in item.points))
                raise_(min(xs), min(ys), max(xs), max(ys), OVER * 3 if item.kind in ("clamp", "terminal", "socket") else OVER if item.kind == "body" or max(xs) - min(xs) < 5 else OVER * 1.6)
            for p in place.face.pins:
                x, y = place.pin(p)
                raise_(x - 0.9, y - 0.9, x + 0.9, y + 0.9, READ)
            for x, y, w, h, *_ in place.face.words:
                (a, b), (c, d) = place.out(x, y - 0.6), place.out(x + w, y + h + 0.6)
                self.names[raise_(a, b, c, d, READ)] = True
        for wire in itertools.chain(*map_.wires.values()):  # in front of every hole that a wire goes to
            for called, p in (wire.tail, wire.head):
                (x, y), (ox, oy) = map_.places[called].tip(p), map_.places[called].leaves(p)
                raise_(x - abs(oy) * 0.7, y - abs(ox) * 0.7, x + ox * 6 + abs(oy) * 0.7, y + oy * 6 + abs(ox) * 0.7, CROSS)
        if map_.stand:  # the USB cable comes from above
            a, b, c, d = map_._bounds(map_.hub)
            raise_(a - 20, b - 40, c + 6, b, READ)
        for fan in fans:
            for x, y in fan.points:
                raise_(x - 2, y - 2, x + 2, y + 2, CROSS)
        self.cost = cost
        self.fresh()

    def fresh(self):
        # Where wires lie already, along the page and down it, with the room beside each.
        self.taken = [np.zeros((self.h, self.w), bool), np.zeros((self.h, self.w), bool)]

    def col(self, x):
        return min(max(round((x - self.x) / self.step), 0), self.w - 1)

    def row(self, y):
        return min(max(round((y - self.y) / self.step), 0), self.h - 1)

    def find(self, a, out_a, b, out_b, fat):
        """(its price, the way as points) from a to b, leaving and arriving straight."""
        # A wire leaves its pin and comes to the other one in a straight line for a bit.
        start, goal = (self.col(a[0] + out_a[0] * STRAIGHT[0]), self.row(a[1] + out_a[1] * STRAIGHT[0])), (self.col(b[0] + out_b[0] * STRAIGHT[1]), self.row(b[1] + out_b[1] * STRAIGHT[1]))
        ways = [(1, 0), (0, 1), (-1, 0), (0, -1)]
        first, last = ways.index(tuple(round(v) for v in out_a)), ways.index(tuple(round(-v) for v in out_b))
        # What each square costs is worked out for the whole table first, and a square with the way into it is one number:
        # a wire looks at tens of thousands of them, and a picture waits for every wire.
        w, h, (gi, gj) = self.w, self.h, goal
        far_i, far_j = np.arange(w), np.arange(h)[:, None]
        near = np.minimum(*(np.maximum(abs(far_i - i), abs(far_j - j)) * self.step for i, j in (start, goal))) < 3.2
        cost = np.where(near, 1.0, self.cost)
        # The names round the pin it goes to are in its close-up, and somebody finds the pin by them.
        for j, i in np.argwhere(self.names):
            if math.dist((self.x + i * self.step, self.y + j * self.step), b) < CLOSE:
                cost[j, i] = HIDES
        along, down = self.taken
        flat, steep = (((cost + NEAR * mine) + CROSS / 3 * other).T.ravel().tolist() for mine, other in ((along, down), (down, along)))
        prices = flat, steep, flat, steep
        turns = (TURN + NEAR * (along | down)).T.ravel().tolist()
        left = (abs(far_i - gi)).tolist(), (abs(far_j - gj)).ravel().tolist()
        begin, end = (start[0] * h + start[1]) * 4 + first, (gi * h + gj) * 4 + last
        seen, back = [math.inf] * (w * h * 4), {}
        seen[begin] = 0
        heap = [(0, 0, begin)]
        while heap:
            _, paid, state = heapq.heappop(heap)
            if state == end:
                break
            if paid > seen[state]:
                continue
            here, way = state >> 2, state & 3
            i0, j0 = divmod(here, h)
            for k in (way, (way + 1) & 3, (way + 3) & 3):
                di, dj = ways[k]
                i, j = i0 + di, j0 + dj
                if not (0 <= i < w and 0 <= j < h) or (here == begin >> 2 and k == (first + 2) & 3):
                    continue
                there = i * h + j
                price = prices[k][there]
                if k != way:
                    price += turns[here]
                total, key = paid + price, there << 2 | k
                if total < seen[key]:
                    seen[key] = total
                    back[key] = state
                    heapq.heappush(heap, (total + left[0][i] + left[1][j], total, key))
        else:
            return 1e6, [a, b]
        price, state, cells = paid, end, []
        while state is not None:
            cells.append((divmod(state >> 2, h), state & 3))
            state = back.get(state)
        cells.reverse()
        for (i, j), k in cells:
            for o in range(-fat, fat + 1):
                if k % 2 == 0 and 0 <= j + o < self.h:
                    self.taken[0][j + o, i] = True
                if k % 2 == 1 and 0 <= i + o < self.w:
                    self.taken[1][j, i + o] = True
        return price, self._points([c for c, _ in cells], a, out_a, b, out_b)

    def _points(self, cells, a, out_a, b, out_b):
        """The way as corners, lying where the pins really are and not where the squares do."""
        flat_a, flat_b = abs(out_a[0]) > 0.5, abs(out_b[0]) > 0.5
        runs = []  # (goes along the page, its place across that)
        for (i, j), (u, v) in zip(cells, cells[1:]):
            along = j == v
            place = self.y + j * self.step if along else self.x + i * self.step
            if not runs or runs[-1][0] != along:
                runs.append([along, place])
        if not runs or runs[0][0] != flat_a:
            runs.insert(0, [flat_a, 0])
        if runs[-1][0] != flat_b:
            runs.append([flat_b, 0])
        first, last = a[1] if flat_a else a[0], b[1] if flat_b else b[0]
        if len(runs) == 1:
            if abs(first - last) < 0.05:
                return [a, b]
            middle = (a[0] + b[0]) / 2 if flat_a else (a[1] + b[1]) / 2
            runs = [[flat_a, first], [not flat_a, middle], [flat_a, last]]
        runs[0][1], runs[-1][1] = first, last
        corners = [(q, p) if along else (p, q) for (along, p), (_, q) in zip(runs, runs[1:])]
        return [a, *corners, b]
