"""The picture of a whole system: one of each part where it fits, put there by nurb and by nobody else.

It works from finished builds alone, from their triangles and what `goes_on` wrote about their places, so it never runs a design. It is a
picture of what there is and says nothing about somebody's wall: no place is stored, and nothing can be moved.

Everything is laid out in the frame of the fits: x across, y up on a wall or away from the person on a desk, z off the base. Parts stand
in rows on the steps of their fit. A row starts at the back, where the tallest things hide nothing, and how wide the rows are follows from
the shape the picture should have. Without a base things stand on each other, in as many piles as that takes. A wall has rules of its own,
see `_wall`.
"""

import math

import numpy as np

from . import facing, raster

# How wide the picture of a wall is against its height, about as the place it is shown in, and how wide a desk, a drawer or a floor is
# against its depth: seen from a corner, a long strip has the same outline as a square.
SHAPE, FLOOR = 1.35, 1.2
EYES = {"wall": (0.42, -1.0, 0.42), "desk": (0.7, -0.75, 0.72), "drawer": (0.55, -0.8, 1.0), "stack": (0.7, -0.75, 0.6)}
BESIDE = 10.0  # mm between two things where the fit has no steps
SAME = 0.05
SLOT = 0.06  # half of how wide a slot is drawn, of the way to the next one
FEW = 3  # so many things are always one pile
SIDE = 1400  # how many points wide the picture is, of which the whole takes about 1,000
# What isn't printed, and the base under everything, light and dark.
PALE = {False: "e9eef5", True: "5b6a80"}
BASE = {False: "d3dae6", True: "39434f"}
HOLE = {False: "8b95a6", True: "141a22"}
WOOD = {False: "c9a478", True: "8f7250"}


class Piece:
    """One thing in the picture. `at` takes the points of its meshes into the frame of the fits. `beside` is what it is shown with, like the
    hammer in its holder, [(color, mesh)]: it takes room and a click on it is one on its part, and it is no part itself."""

    def __init__(self, meshes, at, part=None, role="part", beside=()):
        self.meshes, self.at, self.part, self.role, self.beside = meshes, at, part, role, beside


class Whole:
    """`left` are the parts that found no place, and `holders` says how many of a part the others hang on: {name: count}."""

    def __init__(self, kind):
        self.kind, self.pieces, self.left, self.holders = kind, [], [], {}

    def turned(self):
        """The frame of the fits as the world of a picture, where z is up."""
        return np.array([[1.0, 0, 0], [0, 0, -1], [0, 1, 0]]) if self.kind == "wall" else np.eye(3)


class _Item:
    """A part, or a pile of them, with where its first place is at (0, 0, 0). `seen` is what it takes of a wall, as (low, high): what stands
    out covers more of it to the left and below, because the picture looks from the right and from above. `top` is the upper edge of the
    part itself, without what it is shown with."""

    def __init__(self, low, high, pieces, places=(), seen=None, top=0.0):
        self.low, self.high, self.pieces, self.places, self.seen, self.top = low, high, pieces, places, seen, top


def needs(system, parts):
    """{part: {another part it can't be used without: how many}}: what it hangs on between it and the base, the pins and keys that go into
    it, and what its own line `NEEDS` says (`asks`), which counts before the rest: 0 is for a place that can stay empty."""
    out = {}
    for part in parts:
        for row in part["fits"]:
            carrier = _carrier(system, parts, row["fit"]) if row["added"] else None
            if carrier is not None and carrier is not part:
                out.setdefault(part["name"], {}).setdefault(carrier["name"], 0)
                out[part["name"]][carrier["name"]] += row["count"]
    # What hangs on a bracket in one place is no pin of that bracket.
    locks = [part for part in parts if part["name"] not in out and is_lock(system, part["fits"])]
    for part in parts:
        for row in part["fits"]:
            lock = None if row["added"] else _smallest(one for one in locks if _count(one, row["fit"]))
            # One that prints with its own pin beside it brings that along.
            empty = row["count"] - _count(part, row["fit"])
            if lock is not None and empty > 0:
                out.setdefault(part["name"], {})[lock["name"]] = math.ceil(empty / _count(lock, row["fit"]))
        known = {one["name"] for one in parts} - {part["name"]}
        if asks := {name: many for name, many in (part.get("asks") or {}).items() if name in known}:
            out[part["name"]] = {name: many for name, many in (out.get(part["name"], {}) | asks).items() if many}
    # In the order the system has them, so pins come before keys wherever they are named.
    return {name: {part["name"]: one[part["name"]] for part in parts if part["name"] in one} for name, one in out.items() if one}


def _count(part, fit):
    """In how many places it goes into another one with this fit."""
    return sum(row["count"] for row in part["fits"] if row["fit"] == fit and row["added"])


def is_lock(system, fits):
    """Whether a part only goes into others and holds them, like a pin: into one place, and never on the base."""
    known = [system["fits"][row["fit"]] for row in fits if row["fit"] in system["fits"]]
    return bool(known) and all(row["added"] for row in fits) and not any(fit["follows"] or any(fit["steps"] or ()) for fit in known)


def _carrier(system, parts, fit):
    """The smallest part that has the other side of this fit and goes on the base itself by the one it follows. On a bought base it can also
    be one that says nothing about the way it goes on, like a bracket that is tilted into its slot: what others go on and what goes on
    nothing itself is between them and the base."""
    above = system["fits"].get(fit, {}).get("follows")
    if not above and (system["base"] or {}).get("how") != "bought":
        return None
    has = [
        part for part in parts
        if any(row["fit"] == fit and not row["added"] for row in part["fits"])
        and (any(row["fit"] == above and row["added"] for row in part["fits"]) if above else not any(row["added"] for row in part["fits"]))
    ]
    return _smallest(has)


def _smallest(parts):
    # Whoever only counts has no shapes, and goes by the numbers of the build.
    return min(parts, key=lambda part: (float(np.prod(np.ptp(facing.ends_of(_points(part)), axis=0) if "meshes" in part else part.get("bbox") or 0)), part["name"]), default=None)


def base_part(system, parts):
    base = system["base"]
    return next((part for part in parts if base and base.get("part") == part["name"]), None)


def _points(part, beside=()):
    return np.concatenate([np.asarray(mesh.vertices, dtype=float) for _, mesh in [*part["meshes"], *beside]])


def _frame(place):
    """A place of 12 numbers as the way from the part's own frame into the fit's."""
    place = np.array(place, dtype=float).reshape(3, 4)
    out = np.eye(4)
    out[:3, :3], out[:3, 3] = place[:, :3].T, -place[:, :3].T @ place[:, 3]
    return out


def together(part, fits):
    """A part of several loose pieces, like a holder with its pin beside it for the print, with each piece where it belongs: the part
    says for a fit that is there once on which piece it is and into which place it goes."""
    for name, fit in fits.items():
        gives, takes = (next((row for row in part["fits"] if row["fit"] == name and row["side"] == side), None) for side in ("gives", "takes"))
        if any(fit["steps"] or ()) or fit["follows"] or not gives or not takes:
            continue
        out = [[n, [mesh]] for n, mesh in part["meshes"]]
        for own, there in zip(gives["places"], takes["places"], strict=False):
            here, goal = (np.array(place, dtype=float).reshape(3, 4)[:, 3] for place in (own, there))
            pieces = [(near, group, at) for group, (_, meshes) in enumerate(out) for at, near in enumerate(_pieces(meshes))]
            loose = [one for one in pieces if _within(one[0], here) and not _within(one[0], goal)]
            if len(loose) != 1 or len(pieces) < 2:
                continue
            piece, group, at = loose[0]
            moved = piece.copy()
            moved.apply_transform(np.linalg.inv(_frame(there)) @ _frame(own))
            out[group][1] = [other for n, other in enumerate(_pieces(out[group][1])) if n != at] + [moved]
        part = part | {"meshes": [(n, mesh) for n, meshes in out for mesh in meshes]}
    return part


def _pieces(meshes):
    """What hangs together, also where each triangle of a build has corners of its own."""
    out = []
    for mesh in meshes:
        joined = mesh.copy()
        joined.merge_vertices(merge_tex=True, merge_norm=True)
        out += joined.split(only_watertight=False) if len(mesh.faces) else [mesh]
    return out


def _within(mesh, point):
    low, high = mesh.bounds
    return bool((point >= low - 0.5).all() and (point <= high + 0.5).all())


def _at(x=0.0, y=0.0, z=0.0):
    out = np.eye(4)
    out[:3, 3] = x, y, z
    return out


def _item(part, row):
    into = _frame(row["places"][0])
    beside = part.get("beside", ())
    points = _points(part, beside) @ into[:3, :3].T + into[:3, 3]
    places = [(into @ np.append(np.array(place, dtype=float).reshape(3, 4)[:, 3], 1.0))[:3] for place in row["places"]]
    (low, high), (right, front, up) = facing.ends_of(points), EYES["wall"]
    out = np.maximum(points[:, 2], 0)
    covers = [(points[:, k] + out * (way / front)).min() for k, way in enumerate((right, up))]
    own = sum(len(mesh.vertices) for _, mesh in part["meshes"])  # which come first
    # Plain numbers, because `_wall` asks for them in every number of rows it tries.
    seen = np.minimum(low[:2], covers).tolist(), high[:2].tolist()
    return _Item(low, high, [Piece(part["meshes"], into, part["name"], beside=beside)], places, seen, float(points[:own, 1].max()))


class _Steps:
    """Where a first place can be."""

    def __init__(self, steps):
        along, away = steps
        if along and abs(along["way"][1]) > 0.5 and (away is None or abs(away["way"][0]) > 0.5):
            along, away = away, along
        self.x = along["long"] if along else 0.0
        self.y = away["long"] * abs(away["way"][1]) if away else 0.0
        self.lean = away["long"] * away["way"][0] if away else 0.0
        self.anywhere = bool(along) and along["long"] == 0

    def left(self, y):
        """How far a row starts to the right of the ones on straight steps."""
        return (round(y / self.y) * self.lean) % self.x if self.lean and self.x and self.y else 0.0

    def up_x(self, x, y):
        return self.left(y) + math.ceil((x - self.left(y)) / self.x - 1e-6) * self.x if self.x else x

    def down_y(self, y):
        return math.floor(y / self.y + 1e-6) * self.y if self.y else y


def _hides(kind, item):
    """How much further down than its own lower edge a thing on a wall covers what is under it, seen from above."""
    return item.high[2] * 0.4 if kind == "wall" else 0.0


def _rows(items, steps, wide, kind, gap):
    """[(item, x, y)] and the corners, from the back or the top to the front, each row on its steps and spread over the whole width."""
    rows = []
    for item in items:
        size = item.high[0] - item.low[0]
        cells = math.ceil((size + gap - SAME) / steps.x) * steps.x if steps.x else size + gap
        row = next((row for row in rows if row["used"] + cells <= wide + gap + SAME), None)
        if row is None:
            rows.append(row := {"used": 0.0, "items": []})
        row["used"] += cells
        row["items"].append((item, cells))
    out, top = [], 0.0
    for row in rows:
        y = steps.down_y(top - max(item.high[1] for item, _ in row["items"]))
        # What is free goes between the things, evenly and in whole steps, unless the row is nearly empty.
        free = wide + gap - row["used"]
        between = free / max(1, len(row["items"]) - 1) if free < 0.45 * wide and len(row["items"]) > 1 else 0.0
        x = 0.0
        for item, cells in row["items"]:
            out.append((item, steps.up_x(x - item.low[0] - SAME, y), y))
            x += cells + (math.floor(between / steps.x + 1e-6) * steps.x if steps.x else between)
        top = y + min(item.low[1] - _hides(kind, item) for item, _ in row["items"]) - max(gap, 6.0 if kind == "wall" else 0.0)
    return out


def _span(placed):
    low = np.min([item.low + (x, y, 0) for item, x, y in placed], axis=0)
    high = np.max([item.high + (x, y, 0) for item, x, y in placed], axis=0)
    return low, high


def _off(low, high, kind):
    """How far something of this size is from the shape its picture should have."""
    size = np.maximum(high - low, 1e-6)
    if kind != "wall":
        return abs(math.log(size[0] / size[1] / FLOOR))
    corners = np.array([[x, -z, y] for x in (low[0], high[0]) for y in (low[1], high[1]) for z in (low[2], high[2])])
    flat = _flat(corners, kind)
    return abs(math.log(np.ptp(flat[:, 0]) / max(np.ptp(flat[:, 1]), 1e-6) / SHAPE))


def _flat(points, kind):
    """Points of the world across and up in the picture."""
    eye = np.array(EYES[kind]) / np.linalg.norm(EYES[kind])
    right = np.cross((0, 0, 1.0), eye)
    right /= np.linalg.norm(right)
    return np.stack([points @ right, points @ np.cross(eye, right)], axis=1)


def _packed(items, steps, kind, gap, unit=None, least=0.0, most=math.inf):
    """The rows whose picture has the shape it should have."""
    widest = max(item.high[0] - item.low[0] for item in items)
    all_of = sum(item.high[0] - item.low[0] + gap + steps.x for item in items)
    unit = unit or steps.x or max(widest / 4, 5.0)
    first = max(1, math.ceil((max(widest, least) - SAME) / unit))
    last = max(first, math.ceil(min(all_of, max(most, widest)) / unit))
    best = None
    for n in sorted({round(first + (last - first) * (k / 40) ** 2) for k in range(41)}):
        placed = _rows(items, steps, n * unit, kind, gap)
        off = _off(*_span(placed), kind)
        if best is None or off < best[0] - 1e-9:
            best = off, n * unit, placed
    return best[1], best[2]


def _even(ends, long, step, edge, gap, starts=None):
    """Where things go along one side of a wall, each on a step. What is free is shared out evenly, as near as the steps allow, and there is
    always `edge` at both ends and `gap` between two. `ends` are (low, high) of each, and `starts` where the steps of each begin."""
    starts = starts or [0.0] * len(ends)
    up = lambda x, start: start + math.ceil((x - start) / step - 1e-6) * step  # noqa: E731
    down = lambda x, start: start + math.floor((x - start) / step + 1e-6) * step  # noqa: E731
    last, most = [], long - edge
    for (low, high), start in zip(reversed(ends), reversed(starts)):
        last.insert(0, down(most - high, start))
        most = last[0] + low - gap
    free = (long - sum(high - low for low, high in ends)) / (len(ends) + 1)
    out, before, ideal = [], edge, free
    for (low, high), start, most in zip(ends, starts, last):
        near = start + round((ideal - low - start) / step) * step
        out.append(min(max(near, up(before - low, start)), most))
        before, ideal = out[-1] + high + gap, ideal + high - low + free
    return out


def _least(ends, step, edge, gap):
    """How long that side has to be at least, in whole steps."""
    at = None
    for low, high in ends:
        at = math.ceil(((edge if at is None else at) - low) / step - 1e-6) * step + high + gap
    return math.ceil((at - gap + edge) / step - 1e-6) * step


def _shared(items, wide):
    """The ways to share things out into rows that are about as wide: the widest first, each into the shortest row, or things that are about as
    tall together, which takes less of the wall when there are many. The widest of a row is in its middle."""
    widest, widths = sorted(items, key=wide, reverse=True), [wide(item) for item in items]
    lengths, total = [wide(item) for item in widest], sum(widths)
    for count in range(1, len(items) + 1):
        even, alike, long, used = [[] for _ in range(count)], [[] for _ in range(count)], [0.0] * count, 0.0
        for item, width in zip(widest, lengths):
            shortest = long.index(min(long))
            even[shortest].append(item)
            long[shortest] += width
        for item, width in zip(items, widths):  # the tallest first
            alike[int(count * (used + width / 2) / total)].append(item)
            used += width
        for rows in (even, alike) if all(alike) else (even,):
            yield [row[::2][::-1] + row[1::2] for row in (sorted(row, key=wide, reverse=True) for row in rows)]


def _wall(items, steps, gap, tile, size):
    """[(item, x, y)] and the corners of the wall under them. The rules: as many rows as take the fewest tiles, or make a small wall with a good
    shape, all about as wide, with the widest thing of each in the middle. The parts of a row have their upper edges on one line, as far as
    the steps allow. One step stays free at every edge, and what else is free is shared out evenly. What a part is shown with counts as much
    as the part."""
    step = steps.x or 1.0, steps.y or 1.0
    edge = [steps.x or BESIDE, steps.y or BESIDE]
    gaps = [gap, min(gap, edge[1])]
    unit = tile or step
    low = [-one / 2 for one in step]  # half a step beside the first place, which is where a tile begins
    wide = lambda item: item.seen[1][0] - item.seen[0][0]  # noqa: E731
    best = None
    for rows in _shared(items, lambda item: wide(item) + gap):
        rows.sort(key=lambda row: -max(item.seen[1][1] - item.seen[0][1] for item in row))
        # How much higher or lower each hangs than the first of its row, and what the row takes up and down with that.
        off = [[round((row[0].top - item.top) / step[1]) * step[1] for item in row] for row in rows]
        tall = [(min(item.seen[0][1] + y for item, y in zip(row, ys)) - low[1], max(item.seen[1][1] + y for item, y in zip(row, ys)) - low[1]) for row, ys in zip(rows, off)]
        across = [[(item.seen[0][0] - low[0], item.seen[1][0] - low[0]) for item in row] for row in rows]
        # Slanted steps start elsewhere in each row, which can cost each thing one more.
        need = [max(_least(row, step[0], edge[0], gaps[0]) + (len(row) * step[0] if steps.lean else 0) for row in across), _least(tall[::-1], step[1], edge[1], gaps[1])]
        sides = [max(math.ceil(need[k] / unit[k] - 1e-3), int(size[k] // unit[k]) if size and tile else 1) * unit[k] for k in (0, 1)]
        # The fewest tiles win, because somebody prints them all, but never as a tower. Then a small wall, and the shape of its picture counts
        # half as much.
        tiles = round(sides[0] * sides[1] / (unit[0] * unit[1])) if tile else 0
        score = sides[1] > 2 * sides[0], tiles, round(_off(np.zeros(3), np.array([*sides, 0.0]), "wall") / 2 + math.log(sides[0] * sides[1]), 6)
        if best is None or score < best[0]:
            best = score, rows, off, tall, across, sides
    _, rows, off, tall, across, sides = best
    placed = []
    for row, ys, ends, y in zip(rows, off, across, reversed(_even(tall[::-1], sides[1], step[1], edge[1], gaps[1]))):
        xs = _even(ends, sides[0], step[0], edge[0], gaps[0], [steps.left(y + up) for up in ys])
        placed += [(item, x, y + up) for item, x, up in zip(row, xs, ys)]
    return placed, np.array(low), np.array(low) + sides


def arrange(system, parts, shapes=None):
    """`parts` are {"name", "meshes": [(node name, mesh)], "fits": the rows of `stats.fits`}, in the order they should be thought of.
    A part can have "beside", what it is shown with.
    `shapes` has the triangles of what the base gives or takes, {fit: {"gives": (points, faces), "takes": …}}, when it is a bought one."""
    kind, fits = system["whole"], system["fits"]
    parts = [together(part, fits) for part in parts]
    whole, base = Whole(kind), base_part(system, parts)
    roots = {name for name, fit in fits.items() if not fit["follows"]}
    if system["base"] is None or kind == "stack":
        on_base = set()
    elif base is not None:
        on_base = {row["fit"] for row in base["fits"] if not row["added"]} - {row["fit"] for row in base["fits"] if row["added"]}
    else:
        # What goes into a part that hangs on the base itself, like a pin that locks a holder, goes on that part and not on the base.
        on_base = roots - {
            row["fit"] for part in parts for row in part["fits"]
            if not row["added"] and any(other["added"] and other["fit"] != row["fit"] for other in part["fits"])
        }
    between = {name: _carrier(system, parts, name) for name in fits}

    def root(name):
        while fits[name]["follows"]:
            name = fits[name]["follows"]
        return name

    holders = {id(part) for part in between.values() if part is not None}
    first, later = {}, []
    for part in parts:
        if part is base or id(part) in holders:
            continue
        rows = [row for row in part["fits"] if row["added"] and row["fit"] in fits]
        here = [row for row in rows if root(row["fit"]) in on_base]
        if here:
            row = max(here, key=lambda one: one["count"])
            first.setdefault(root(row["fit"]), []).append((part, row))
        elif rows:
            later.append((part, max(rows, key=lambda one: one["count"])))
        else:
            whole.left.append(part["name"])
    if not first:  # the bracket and nothing yet to hang on it
        for part in parts:
            if id(part) in holders and (own := next((row for row in part["fits"] if row["added"] and root(row["fit"]) in on_base), None)):
                first.setdefault(root(own["fit"]), []).append((part, own))
            elif id(part) in holders:
                whole.left.append(part["name"])

    if first:
        # One kind of place carries the picture, and parts that only go into another one stand below it.
        order = sorted(first, key=lambda name: -len(first[name]))
        down = 0.0
        for name in order:
            down = _on_the_base(whole, system, fits[name], first[name], between, base, (shapes or {}).get(name), down)
    if later:
        locks = [(part, row) for part, row in later if row["fit"] in roots - on_base and row["count"] == 1] if on_base else []
        later = _on_others(whole, later, parts, fits)
        # A pin that locks a holder is in each of its holes: a holder with some of them empty isn't how it hangs.
        spots = _spots(whole, parts, fits)
        spots = [spot for spot in spots if not any(piece.part == part["name"] and np.abs(_held(piece, row) - spot[1]).max() < 0.1 for part, row in locks for piece in whole.pieces)]
        for part, row in locks:
            while _put(whole, part, row, spots) is not None:
                pass
    if later and (system["base"] is None or kind == "stack"):
        _piles(whole, later, fits)
        later = []
    whole.left += [part["name"] for part, _ in later]
    if base is not None and not any(piece.role == "base" for piece in whole.pieces):
        whole.pieces.append(Piece(base["meshes"], np.eye(4), base["name"], "base"))
    return whole


def bought(system, shapes):
    """A small piece of what somebody buys, with nothing on it: a few holes of a panel, a short rail. None when nothing tells its shape."""
    whole = Whole(system["whole"])
    for name, fit in system["fits"].items():
        shape, steps = (shapes or {}).get(name), _Steps(fit["steps"])
        if not shape:
            continue
        if steps.anywhere:
            _rails(whole, [(_Item(np.zeros(3), np.zeros(3), []), 0.0, 0.0)], 100.0, shape)
        elif (mark := _mark(whole.kind, fit, steps, shape)) is not None:
            steps.y = steps.y or 2 * float(np.ptp(mark.vertices[:, 1]))
            _panel(whole, steps, mark, "hole" if whole.kind == "wall" or fit["comes"] == "gives" else "base", (0.0, -2 * steps.y), (3 * steps.x, 0.0), 0.0)
        if whole.pieces:
            return whole
    return None


def _on_the_base(whole, system, fit, some, between, base, shape, down):
    kind, steps = whole.kind, _Steps(fit["steps"])
    items = [(_item(part, row), row) for part, row in some]
    rail = steps.anywhere and base is None
    mark = _mark(kind, fit, steps, shape) if base is None and not rail else None
    if mark is not None and not steps.y:
        # The fit says nothing about the other way. Its places then stand in rows with as much between them as they are high.
        steps.y = 2 * float(np.ptp(mark.vertices[:, 1]))
    gap = 0.0 if kind == "drawer" else steps.x if 0 < steps.x <= 40 else BESIDE
    tall = (lambda item: item.high[1] - item.low[1]) if kind == "wall" else (lambda item: item.high[2])
    items.sort(key=lambda one: (-round(tall(one[0]), 1), -(one[0].high[0] - one[0].low[0])))
    if kind == "drawer":  # the largest first, which leaves whole squares together
        items.sort(key=lambda one: (-round(one[0].high[1] - one[0].low[1], 1), -(one[0].high[0] - one[0].low[0])))
    rows_of = {id(item): row for item, row in items}
    items = [item for item, _ in items]
    size = system["base"].get("size")
    tile = _tile(base, fit) if base is not None else None
    wall = kind == "wall" and not steps.anywhere
    if wall:
        placed, low, high = _wall(items, steps, gap, tile, size)
        down = steps.down_y(down - high[1])  # its upper edge is where the one before ends
        low, high = low + (0, down), high + (0, down)
    else:  # a rail is as long as what is on it needs, and never longer than the real one: then there is another one below
        wide, placed = _packed(items, steps, kind, gap, unit=tile and tile[0], least=size[0] - size[0] % tile[0] if size and tile else 0.0, most=size[0] if size and rail else math.inf)
    placed = [(item, x, y + down) for item, x, y in placed]
    for item, x, y in placed:
        for piece in item.pieces:
            whole.pieces.append(Piece(piece.meshes, _at(x, y) @ piece.at, piece.part, beside=piece.beside))
        holder = between.get(rows_of[id(item)]["fit"])
        if holder is not None:
            held = next(row for row in holder["fits"] if row["fit"] == rows_of[id(item)]["fit"] and not row["added"])
            for place in item.places:
                whole.pieces.append(Piece(holder["meshes"], _at(x + place[0], y + place[1], place[2]) @ _frame(held["places"][0]), holder["name"], "holder"))
            whole.holders[holder["name"]] = whole.holders.get(holder["name"], 0) + len(item.places)
    if not wall:
        low, high = _span(placed)
    if base is not None:
        _tiles(whole, base, fit, tile, steps, low, high, system["base"].get("size"))
    elif rail:
        _rails(whole, placed, wide, shape)
    else:
        _panel(whole, steps, mark, "hole" if kind == "wall" or fit["comes"] == "gives" else "base", low, high, down, 0.0 if wall else None)
    return low[1] - (40.0 if rail else 0.0)


def _tile(base, fit):
    """How far apart two of the printed base stand, across and away: where its own edges say so, and else as far as its places reach."""
    out = [0.0, 0.0]
    for gives in base["fits"]:
        for takes in base["fits"]:
            if gives["fit"] == takes["fit"] and gives["side"] == "gives" and takes["side"] == "takes":
                a, b = (np.array(row["places"][0], dtype=float).reshape(3, 4) for row in (gives, takes))
                if np.abs(a[:, :3] - b[:, :3]).max() < SAME:
                    away = a[:, 3] - b[:, 3]
                    axis = int(np.argmax(np.abs(away[:2])))
                    out[axis] = out[axis] or float(abs(away[axis]))
    row = next(row for row in base["fits"] if row["fit"] == fit["name"] and not row["added"])
    held = np.array(row["places"], dtype=float).reshape(-1, 3, 4)[:, :2, 3]
    steps = _Steps(fit["steps"])
    return [out[k] or float(np.ptp(held[:, k])) + (step or BESIDE) for k, step in enumerate((steps.x, steps.y))]


def _tiles(whole, base, fit, tile, steps, low, high, size):
    """The printed base as often as it takes, so that everything stands on whole ones."""
    row = next(row for row in base["fits"] if row["fit"] == fit["name"] and not row["added"])
    into = _frame(row["places"][0])
    points = _points(base) @ into[:3, :3].T + into[:3, 3]
    # Half a step beside its first place, which is where a tile begins.
    start = np.array([steps.x, steps.y]) / 2
    many = [max(1, math.ceil((high[k] - low[k] - 2 * SAME) / tile[k])) for k in (0, 1)]
    if size:
        many = [max(n, int(size[k] // tile[k])) for k, n in enumerate(many)]
    # On the steps, with what is over on both sides alike.
    first = [math.floor((low[k] + SAME + start[k]) / (step or 1.0)) * (step or 1.0) - start[k] for k, step in enumerate((steps.x, steps.y))]
    for k, step in enumerate((steps.x, steps.y)):
        over = first[k] + many[k] * tile[k] - high[k]
        if step:
            first[k] -= math.floor(over / 2 / step + 1e-6) * step
    for i in range(many[0]):
        for j in range(many[1]):
            whole.pieces.append(Piece(base["meshes"], _at(first[0] + start[0] + i * tile[0], first[1] + start[1] + j * tile[1]) @ into, base["name"], "base"))
    if whole.kind == "drawer":
        inner = [first[0] - 1.5, first[1] - 1.5], [first[0] + many[0] * tile[0] + 1.5, first[1] + many[1] * tile[1] + 1.5]
        floor = float(points[:, 2].min())
        whole.pieces.append(Piece([("wood", _drawer(*inner, floor, max(35.0, 0.12 * (inner[1][0] - inner[0][0]))))], np.eye(4), None, "wood"))
        # An open grid is only thin ridges. On wood its empty places look like stray lines over the drawer, and on its own color like a plate.
        whole.pieces.append(Piece([("floor", _box((*inner[0], floor - 1), (*inner[1], floor - 0.2)))], np.eye(4), None, "floor"))


def _box(low, high):
    import trimesh

    low, high = np.array(low, dtype=float), np.array(high, dtype=float)
    return trimesh.creation.box(high - low, trimesh.transformations.translation_matrix((low + high) / 2))


def _joined(boxes):
    import manifold3d
    import trimesh

    made = manifold3d.Manifold.batch_boolean([manifold3d.Manifold(manifold3d.Mesh(np.asarray(b.vertices, dtype=np.float32), np.asarray(b.faces, dtype=np.uint32))) for b in boxes], manifold3d.OpType.Add).to_mesh()
    return trimesh.Trimesh(np.asarray(made.vert_properties)[:, :3], np.asarray(made.tri_verts), process=False)


def _drawer(low, high, floor, tall):
    """Its bottom and four sides."""
    (x0, y0), (x1, y1), t = low, high, 10.0
    top = floor + tall
    return _joined([
        _box((x0 - t, y0 - t, floor - 5), (x1 + t, y1 + t, floor - 1)), _box((x0 - t, y0 - t, floor - 5), (x0, y1 + t, top)), _box((x1, y0 - t, floor - 5), (x1 + t, y1 + t, top)),
        _box((x0 - t, y0 - t, floor - 5), (x1 + t, y0, top)), _box((x0 - t, y1, floor - 5), (x1 + t, y1 + t, top)),
    ])


def _rails(whole, placed, wide, shape):
    """A rail behind each row, as long as the real one."""
    import trimesh

    if not shape:
        return
    points, faces = np.asarray(shape["gives"][0], dtype=float), np.asarray(shape["gives"][1])
    long = float(np.ptp(points[:, 0]))
    middle = min(item.low[0] + x for item, x, _ in placed) + wide / 2
    for y in sorted({round(y, 3) for _, _, y in placed}):
        # One section pulled to the length, because it is the same all along.
        out = points.copy()
        out[:, 0] = (out[:, 0] - points[:, 0].min()) * (wide + 2 * BESIDE) / long - (wide / 2 + BESIDE)
        whole.pieces.append(Piece([("base", trimesh.Trimesh(out, faces, process=False))], _at(middle, y), None, "base"))


def _mark(kind, fit, steps, shape):
    """One place of a bought base from the front: the hole that a part goes into, or what stands there. On a wall something else hangs in it
    first, like a bracket in its panel, so there it is a slot as high as that."""
    import trimesh

    if not shape or not steps.x:
        return None
    if fit["comes"] == "gives":
        return _outline(shape["takes"])
    if kind != "wall":
        return trimesh.Trimesh(*shape["gives"], process=False)
    up = np.asarray(shape["gives"][0], dtype=float)[:, 1]
    return _box((-SLOT * steps.x, up.min(), -0.05), (SLOT * steps.x, up.max(), 0.05))


def _panel(whole, steps, mark, role, low, high, down, edge=None):
    """The bought thing on the wall or under everything: a sheet a little larger than what is on it, with its places where they repeat."""
    import trimesh

    edge = max(steps.x, 20.0) * 0.75 if edge is None else edge
    x0, x1, y0, y1 = low[0] - edge, high[0] + edge, low[1] - edge, high[1] + edge
    whole.pieces.append(Piece([("base", _box((x0, y0, -3.0), (x1, y1, -0.05)))], np.eye(4), None, "base"))
    if mark is None:
        return
    wide, tall = mark.bounds[:, :2].T
    marks = []
    for row in range(math.ceil((y0 - down - tall[0]) / steps.y), math.floor((y1 - down - tall[1]) / steps.y) + 1):
        y = row * steps.y
        for k in range(math.ceil((x0 - wide[1]) / steps.x) - 1, math.floor((x1 - wide[0]) / steps.x) + 2):
            x = k * steps.x + steps.left(y)
            if x + wide[0] > x0 and x + wide[1] < x1:
                marks.append((x, y + down, 0.0))
    if marks:
        points = (np.asarray(mark.vertices) + np.array(marks)[:, None]).reshape(-1, 3)
        faces = (np.asarray(mark.faces) + len(mark.vertices) * np.arange(len(marks))[:, None, None]).reshape(-1, 3)
        whole.pieces.append(Piece([(role, trimesh.Trimesh(points, faces, process=False))], np.eye(4), None, role))


def _outline(hole):
    """What a hole looks like from the front, as a thin plate on the sheet."""
    import manifold3d
    import trimesh

    solid = manifold3d.Manifold(manifold3d.Mesh(np.asarray(hole[0], dtype=np.float32), np.asarray(hole[1], dtype=np.uint32)))
    cut = solid.slice(-0.5)
    if cut.is_empty():
        cut = solid.project()
    cut = cut.simplify(0.05)  # mm: a board has hundreds of them, and together they were most of its 3D file
    made = manifold3d.Manifold.extrude(cut, 0.1).to_mesh()
    points = np.asarray(made.vert_properties)[:, :3]
    return trimesh.Trimesh(points - (0, 0, 0.05), np.asarray(made.tri_verts), process=False) if len(points) else None


def _spots(whole, parts, fits):
    """The free places on what is there already: [(fit, where, the piece it is on)]."""
    by, out = {part["name"]: part for part in parts}, []
    for piece in whole.pieces:
        if piece.role == "part" and piece.part in by:
            out += _tops(by[piece.part], piece)
    return out


def _tops(part, piece):
    return [
        [row["fit"], (piece.at @ np.append(np.array(place, dtype=float).reshape(3, 4)[:, 3], 1.0))[:3], piece]
        for row in part["fits"] if not row["added"] for place in row["places"]
    ]


def _on_others(whole, later, parts, fits):
    """Parts that go on another part, each on the first that has room for all of its places. The rest comes back."""
    spots, rest = _spots(whole, parts, fits), []
    for part, row in later:
        if (put := _put(whole, part, row, spots)) is None:
            rest.append((part, row))
        else:
            spots += _tops(part, put)
    return rest


def _held(piece, row):
    """Where this piece's own place for a fit has ended up."""
    return (piece.at @ np.append(np.array(row["places"][0], dtype=float).reshape(3, 4)[:, 3], 1.0))[:3]


def _put(whole, part, row, spots, limit=math.inf):
    item = _item(part, row)
    for spot in sorted(spots, key=lambda one: (round(one[1][2], 2), -round(one[1][1], 2), round(one[1][0], 2))):
        if spot[0] != row["fit"] or spot[1][2] + item.high[2] > limit:
            continue
        mine = [next((one for one in spots if one[0] == row["fit"] and np.abs(one[1] - spot[1] - place).max() < 0.1), None) for place in item.places]
        if all(one is not None for one in mine):
            for one in mine:
                spots[:] = [other for other in spots if other is not one]
            piece = Piece(part["meshes"], _at(*spot[1]) @ item.pieces[0].at, part["name"], beside=item.pieces[0].beside)
            whole.pieces.append(piece)
            return piece
    return None


def _piles(whole, some, fits):
    """Things on each other, the largest at the bottom and what carries nothing on top, in the piles that make the best picture."""
    def order(one):
        part, row = one
        carries = any(not other["added"] for other in part["fits"])
        size = np.ptp(facing.ends_of(_points(part) @ _frame(row["places"][0])[:3, :3].T), axis=0)
        return not carries, -round(size[0] * size[1]), -round(size[2], 1)

    some = sorted(some, key=order)
    if len(some) == 1 and any(not other["added"] and other["fit"] == some[0][1]["fit"] for other in some[0][0]["fits"]):
        some *= 2  # one box alone doesn't show that they stack
    boxes = [_item(part, row) for part, row in some]
    tallest, total = max(item.high[2] - item.low[2] for item in boxes), sum(item.high[2] - item.low[2] for item in boxes)
    limits = [total + 1] if len(some) <= FEW else [tallest + (total - tallest) * (k / 24) ** 2 + 1 for k in range(25)]
    best = None
    for limit in limits:
        piles = []
        for (part, row), item in zip(some, boxes):
            for pile in piles:
                if (put := _put(pile[0], part, row, pile[1], limit)) is not None:
                    pile[1].extend(_tops(part, put))
                    break
            else:
                pile = Whole(whole.kind)
                pile.pieces.append(item.pieces[0])
                piles.append((pile, _tops(part, item.pieces[0])))
        stood = []
        for pile, _ in piles:
            corners = np.concatenate([_corners(piece) for piece in pile.pieces])
            stood.append(_Item(corners.min(0), corners.max(0), pile.pieces))
        stood.sort(key=lambda item: -item.high[2])
        gap = 0.12 * max(item.high[0] - item.low[0] for item in stood)
        _, placed = _packed(stood, _Steps([None, None]), "stack", gap)
        low, high = _span(placed)
        size = high - low
        # About as tall as wide, and no more piles than that takes.
        off = abs(math.log(size[2] / max(size[0], size[1]))) + _off(low, high, "stack") / 3 + 0.02 * len(piles)
        if best is None or off < best[0]:
            best = off, placed
    for item, x, y in best[1]:
        whole.pieces += [Piece(piece.meshes, _at(x, y, -item.low[2]) @ piece.at, piece.part, beside=piece.beside) for piece in item.pieces]


def _corners(piece):
    ends = [np.asarray(mesh.bounds) for _, mesh in [*piece.meshes, *piece.beside]]
    low, high = np.min([one[0] for one in ends], axis=0), np.max([one[1] for one in ends], axis=0)
    points = np.array([[x, y, z, 1.0] for x in (low[0], high[0]) for y in (low[1], high[1]) for z in (low[2], high[2])])
    return points @ piece.at[:3].T


# ---------------------------------------------------------------- drawing it


def things(whole, printed=None, dark=False):
    """[(the piece, whether it is only beside it, its [(node name, mesh)])], with the colors they have on the picture. `printed` are the names
    of the printed parts, which have their own and what goes in them, while the rest is pale and empty. None, and everything has its own."""
    tint, out = {"base": BASE[dark], "holder": BASE[dark], "floor": BASE[dark], "hole": HOLE[dark], "wood": WOOD[dark]}, []
    for piece in whole.pieces:
        there = printed is None or piece.part in printed
        pale = tint.get(piece.role) or (None if there else PALE[dark])
        out.append((piece, False, [(f"color-{pale}-0" if pale else name, mesh) for name, mesh in piece.meshes]))
        if piece.beside and there:
            out.append((piece, True, [(f"color-{pale or color}-0", mesh) for color, mesh in piece.beside]))
    return out


class _Standing:
    """The pieces of a whole turned the way the picture has them, and not yet moved there: a wall has hundreds of pieces and few shapes, and
    each is looked at once."""

    def __init__(self, whole):
        self.turned, self.smaller, self.kind, self.known = whole.turned(), whole.kind == "stack", whole.kind, {}

    def of(self, piece):
        """([(points, mesh)] of its own meshes, the same of what is beside it, how far it reaches across and up in the picture)."""
        key = tuple(id(mesh) for _, mesh in [*piece.meshes, *piece.beside]), piece.at[:3, :3].tobytes()
        if key not in self.known:
            points = [np.asarray(mesh.vertices, dtype=float) for _, mesh in [*piece.meshes, *piece.beside]]
            if self.smaller:  # a hair, or two boxes on each other are drawn as one
                middle = _corners(Piece(piece.meshes, np.eye(4))).mean(0)
                points = [middle + (some - middle) * 0.994 for some in points]
            points = [some @ (self.turned @ piece.at[:3, :3]).T for some in points]
            all_of = list(zip(points, (mesh for _, mesh in [*piece.meshes, *piece.beside])))
            self.known[key] = all_of[: len(piece.meshes)], all_of[len(piece.meshes) :], facing.ends_of(_flat(np.concatenate(points), self.kind))
        return self.known[key]

    def at(self, piece):
        return self.turned @ piece.at[:3, 3]

    def framed(self, whole):
        """How `raster` frames it, as `in_use.around` says it. What is beside a part has its room also while it isn't shown, so that the
        picture doesn't jump with each print."""
        ends = np.array([self.of(piece)[2] for piece in whole.pieces]) + _flat(np.array([self.at(piece) for piece in whole.pieces]), self.kind)[:, None]
        return {"from": list(EYES[self.kind]), "window": [*ends[:, 0].min(0).tolist(), *ends[:, 1].max(0).tolist()], "cut": [], "placed": True}


def shot(whole, printed=None, dark=False):
    """(what `raster` draws, [the piece of each of its places])."""
    standing, shapes, known, places, paint, whose = _Standing(whole), [], {}, [], [], []
    for piece, beside, meshes in things(whole, printed, dark):
        its = standing.of(piece)[beside]
        if id(its) not in known:
            known[id(its)] = len(shapes)
            shapes.append(raster.one([(points, mesh.faces) for points, mesh in its], [bool(mesh.metadata.get("sculpted")) for _, mesh in its]))
        places.append((known[id(its)], standing.at(piece), len(paint)))
        paint += [raster._paint_of(name) for name, _ in meshes]
        whose.append(piece)
    return raster.Shot(raster.Repeated(shapes, places, np.array(paint)), standing.framed(whole)), whose


def glb(whole):
    """(the whole as one GLB with every part in its own color, its size in mm). Named like any build's, so whatever draws a build draws
    this one, and what goes in a part is marked as `in_use` marks it. It says nothing about what is printed."""
    import trimesh

    from . import in_use

    kept, ends, standing = {}, [], _Standing(whole)
    for piece, beside, meshes in things(whole):
        for (name, mesh), (points, _) in zip(meshes, standing.of(piece)[beside], strict=True):
            paint, points = name.split("@")[0], points + standing.at(piece)
            # The base is one thing however often it is there, and each part keeps its name.
            kept.setdefault((paint, piece.part if piece.role == "part" else piece.role, beside), []).append((points, mesh))
            if not beside:
                ends += [*facing.ends_of(points)]
    out, order = trimesh.Scene(), {of: n for n, of in enumerate(dict.fromkeys(of for _, of, _ in kept))}
    for n, ((paint, of, beside), some) in enumerate(kept.items()):
        name = f"context@@{1000 + n}" if beside else f"{paint}@{of}@{order[of]}"
        one = trimesh.Trimesh(*raster._joined([(points, mesh.faces) for points, mesh in some]), process=False)
        if beside:
            one.metadata.update(look={"color": f"#{paint.split('-')[1]}"}, beside="thing", **({"sculpted": True} if some[0][1].metadata.get("sculpted") else {}))
        out.add_geometry(one, node_name=name, geom_name=name)
    return in_use._signed(out.export(file_type="glb"), standing.framed(whole)), [round(float(v), 1) for v in np.ptp(ends, axis=0)]


def _size(density):
    return SIDE * density, round(SIDE * 0.75) * density


def _cut(drawn):
    """(left, top, right, bottom) of what is drawn, in the pixels of a picture with one to a point, with a line's width round it. Every
    density is cut out there, so all of them show the same and lie exactly on each other."""
    wide, tall = (long // 2 for long in _size(1))
    camera = raster._camera(raster._corners(drawn.used), np.array(drawn.used["from"]), wide, tall)[0]
    _, front = raster._front(drawn.meshes.seen(camera.rows), wide, tall)
    rows, columns = (np.flatnonzero((front >= 0).any(axis=axis)) for axis in (1, 0))
    return tuple(2 * int(at) for at in (max(columns[0] - 2, 0), max(rows[0] - 2, 0), columns[-1] + 3, rows[-1] + 3))


def where(whole, printed=None, density=1):
    """(for every pixel of `picture` the number of its part from 1, and 0 for none, the parts by that number)."""
    drawn, whose = shot(whole, printed)
    names = sorted({piece.part for piece in whole.pieces if piece.part})
    number = {name: n for n, name in enumerate(names, 1)}
    of = np.repeat(np.array([*(number.get(piece.part, 0) for piece in whose), 0], dtype=np.uint16), [*drawn.meshes.many, 1])
    x0, y0, x1, y1 = (density * at for at in _cut(drawn))
    camera = raster._camera(raster._corners(drawn.used), np.array(drawn.used["from"]), *_size(density))[0].from_corner(x0, y0)
    return of[raster._front(drawn.meshes.seen(camera.rows), x1 - x0, y1 - y0)[1]], names


def picture(whole, printed=None, dark=False, density=1):
    """The picture as PNG bytes, on nothing, with so many pixels to each point it is shown at: its lines are as wide on every screen."""
    drawn = shot(whole, printed, dark)[0]
    wide, tall = _size(density)
    window = tuple(density * at for at in _cut(drawn))
    return raster.encode_png(raster.frame(drawn, width=wide, height=tall, ghost=False, page=raster.PAGE[dark], sharp=density, window=window))
