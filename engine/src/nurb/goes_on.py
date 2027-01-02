"""Whether a part goes on where it says: `systems.py` reads the fit, and this holds the part against the other side of it.

The other side stands at every place the part named, at the room the fit starts with. Nothing may be in its way there or on the
way there, it has to hold, and the places have to be on the fit's steps. All of it is measured on triangles, which takes
milliseconds: the check runs with every build. What nurb can't know stays unsaid: how strong it is, how it feels, and whether
it lasts. That is for the test print.

The frame is the fit's: +z points from the base to the thing that is added, +y is up on a wall and away from the person on a
desk, +x is across."""

import collections
import contextlib
import hashlib
import importlib
import json
import math
import pathlib
import sys

import numpy as np

from . import fit_rooms
from .systems import WAYS, Unreadable

TOUCH = 0.5  # mm³ at one place that count as touching and no more
EASE = 0.05  # mm before the end at which the two are held against each other, so that a foot may lie on what carries it
FREE = 1.5  # mm the other side may not move besides its room
OFF = 0.05  # mm a place may be off its step
STEP, SNAP_STEP, FAR_STEP = 1.0, 0.5, 3.0  # mm between two looks on the way in, close to the end and further out
NEAR = 30.0
CROWDS = 2.0  # mm over a whole step that nobody means
SAME = 1e-3

RULES = ("fit_blocked", "fit_off_step", "fit_loose", "fit_height", "fit_crowds", "fit_unclear")

_pairs = collections.OrderedDict()


# ---------------------------------------------------------------- the two sides of a fit


def _solid(points, faces):
    import manifold3d

    return manifold3d.Manifold(manifold3d.Mesh64(vert_properties=np.asarray(points, dtype=np.float64), tri_verts=np.asarray(faces, dtype=np.uint64)))


def _triangles(shape, tolerance=0.01):
    """(points, faces) of a solid or a mesh, welded closed."""
    from .meshpart import Mesh, _from_solid

    mesh = shape.trimesh if isinstance(shape, Mesh) else _from_solid(shape, tolerance)
    return np.asarray(mesh.vertices, dtype=np.float64), np.asarray(mesh.faces, dtype=np.int64)


def _of(shape):
    solid = _solid(*_triangles(shape))
    return None if solid.is_empty() or solid.volume() <= 0 else solid


def _plain(solid):
    mesh = solid.to_mesh64()
    return np.asarray(mesh.vert_properties)[:, :3].copy(), np.asarray(mesh.tri_verts).astype(np.int64)


def _module(root, file):
    held = sys.modules.get(file)
    if held is not None and getattr(held, "__file__", None) and pathlib.Path(held.__file__).resolve() == (root / f"{file}.py").resolve():
        return held
    from . import builder

    here = root.resolve()
    if held is not None or any(builder.of_a_project(one) and here not in pathlib.Path(one.__file__).resolve().parents for name, one in list(sys.modules.items()) if not name.startswith("_nurb_part_")):
        builder.forget()  # another project's, or this one's from an earlier copy, with all that it imported itself
    builder._roots.add(here)  # so the next design doesn't get this one's shared file
    sys.path.insert(0, str(root))
    try:
        return importlib.import_module(file)
    finally:
        with contextlib.suppress(ValueError):
            sys.path.remove(str(root))


def pair(fit, root, sources, numbers):
    """What a check of this fit needs, as plain values: the triangles of what gives, of the hole and of what is round the
    hole, and the mark. Drawn once for as long as no shared file and no measurement changes, also for the copies of a project
    that a size is checked in."""
    folder = str(root.parent) if root.parent.name.endswith(".trials") else f"{root}.trials"
    key = hashlib.blake2b(repr((folder, fit["name"], sorted(sources.items()), sorted(numbers.items()))).encode(), digest_size=16).digest()
    if key not in _pairs:
        with fit_rooms.given({}):  # at the room it starts with, whatever somebody found on their own printer
            _pairs[key] = _drawn(fit, root)
        while len(_pairs) > 64:
            _pairs.popitem(last=False)
    _pairs.move_to_end(key)
    return _pairs[key]


def _drawn(fit, root):
    from .builder import recording
    from .meshpart import Mesh

    module, shapes = _module(root, fit["file"]), {}
    for side in ("gives", "takes", "around"):
        if fit[side] is None:
            continue
        name = fit[side]
        # In the middle of a part's build, so what the drawing notes, like a gridfinity foot or a screw, must not count as that part's.
        with recording(root / "parts" / name):
            shape = getattr(module, name)()
        if isinstance(shape, (list, tuple)):
            from build123d import Compound

            shape = Compound(children=list(shape))
        if not isinstance(shape, Mesh) and not hasattr(shape, "faces") or (solid := _of(shape)) is None:
            raise Unreadable(f"{name}() in {fit['file']}.py has to return the solid for {fit['name']}, and it returned {'nothing' if shape is None else 'no solid'}")
        shapes[side] = solid, shape
    gives, takes = shapes["gives"][0], shapes["takes"][0]
    left = {"gives": gives, "takes": takes, **({"around": shapes["around"][0] - takes} if "around" in shapes else {})}
    plain = {side: _plain(solid) for side, solid in left.items()}
    for side, solid in left.items():
        # Faces that lie in one plane can leave slivers without any volume, and read again the shape is another one. Whatever is
        # held against that says that it fits.
        if abs(_solid(*plain[side]).volume() - solid.volume()) > 1e-3 * abs(solid.volume()) + 0.01:
            raise Unreadable(f"nurb can't cut {fit['takes']}() out of {fit[side]}() cleanly, because faces of the two lie in one plane. Let the hole reach 1 mm past the face it opens at")
    return {
        **plain, "around": plain.get("around"),
        **dict(zip(("mark", "form"), _mark(fit, *(shape for _, shape in shapes.values())))),
    }


def _bounds(solid):
    held = solid.bounding_box()
    return np.array(held[:3]), np.array(held[3:])


def _mark(fit, *shapes):
    """What this version of a fit is: another mark, and it wouldn't go together with what was made before. Only from numbers the
    kernel works out exactly, because triangles can change with an update of it. With it comes the same without the steps, which
    says whether anything but the spacing is another."""
    # A hair off the middle, so a number that ends in a five comes out the same on every computer.
    near = lambda n: round(float(n) + 1.3e-4, 3) + 0.0  # noqa: E731
    said = [
        [[near(n) for n in (one["long"], *one["way"])] if one else None for one in fit["steps"]], fit["turns"],
        [[way, long and near(long)] for way, long in fit["goes_in"]], near(fit["up"] or 0), fit["comes"], fit["everywhere"],
    ]
    for shape in shapes:
        box = shape.bounding_box()
        low, high = np.array(tuple(box.min)), np.array(tuple(box.max))
        said.append([near(n) for n in (*low, *high, _area(shape), *_eighths(shape, low, high))])
    return tuple(hashlib.sha256(json.dumps(one).encode()).hexdigest() for one in (said, said[1:]))


def _area(shape):
    from .meshpart import Mesh

    return shape.trimesh.area if isinstance(shape, Mesh) else shape.area


def _eighths(shape, low, high):
    """How much of it lies in each eighth of its box, which tells a shape from its mirror image and from most others."""
    from build123d import Box, Pos

    size, out = (high - low) / 2, []
    for n in range(8):
        corner = low + size * ((n & 1), (n >> 1) & 1, n >> 2)
        block = Pos(*(float(v) for v in corner + size / 2)) * Box(*(float(v) for v in size))
        piece = shape & block
        out.append(0.0 if piece is None else sum(one.volume for one in piece) if isinstance(piece, (list, tuple)) else piece.volume)
    return out


# ---------------------------------------------------------------- a part against the other side


def _matrix(at):
    trsf = at.wrapped.Transformation()
    return np.array([[trsf.Value(r, c) for c in (1, 2, 3, 4)] for r in (1, 2, 3)])


def _moved(matrix, x, y):
    out = matrix.copy()
    out[:, 3] = matrix[:, :3] @ (x, y, 0.0) + matrix[:, 3]
    return out


def _add(solids):
    import manifold3d

    return manifold3d.Manifold.batch_boolean(list(solids), manifold3d.OpType.Add)


class _Side:
    """One side of one fit on a part, at every place where it is turned the same way."""

    def __init__(self, fit, side, turn, pair):
        self.fit, self.side, self.turn, self.pair = fit, side, turn, pair
        self.places = []  # 3 x 4 each, in the part's own frame
        self.added = side == fit["comes"]
        self.overhangs = False
        self.solids = {}

    def solid(self, name):
        """One of the shapes of its fit, which is made only once."""
        if name not in self.solids:
            self.solids[name] = _solid(*self.pair[name])
        return self.solids[name]

    def flat(self):
        """Where the places are along the fit's own axes, seen from the first."""
        first = self.places[0]
        return np.array([first[:, :3].T @ (one[:, 3] - first[:, 3]) for one in self.places])


def sides(records):
    out = []
    for spec in records:
        at = _matrix(spec["at"])
        held = next((one for one in out if one.fit["name"] == spec["fit"]["name"] and one.side == spec["side"] and np.abs(one.turn - at[:, :3]).max() < SAME), None)
        if held is None:
            held = _Side(spec["fit"], spec["side"], at[:, :3], spec.get("pair"))
            out.append(held)
        held.overhangs |= spec["overhangs"]
        for x, y in spec["places"]:
            place = _moved(at, x, y)
            if not any(np.abs(place - one).max() < SAME for one in held.places):
                held.places.append(place)
    return out


def _on_steps(fit, away):
    """How far a place is off the nearest step, as a vector across and along, seen from another place of the same fit."""
    away, free = np.asarray(away[:2], dtype=float), [one for one in fit["steps"] if one and one["long"] == 0]
    for one in free:
        way = np.array(one["way"])
        away = away - way * (away @ way)
    whole = [np.array(one["way"]) * one["long"] for one in fit["steps"] if one and one["long"]]
    if not whole:
        return away
    base = np.stack(whole, axis=1)
    near = np.round(np.linalg.lstsq(base, away, rcond=None)[0])
    return away - base @ near


def _mm(value):
    return f"{value:.2f}".rstrip("0").rstrip(".") if value < 1 else f"{value:.1f}".rstrip("0").rstrip(".")


def _at(point):
    return f"({', '.join(f'{v:.4g}' for v in np.round(point, 2) + 0.0)})"


def _toward(vector):
    """A small move in the fit's axes, in words for the agent."""
    return " and ".join(f"{_mm(abs(v))} mm along {'+' if v > 0 else '-'}{axis}" for v, axis in zip(vector, "xyz") if abs(v) > OFF / 2)


def _finding(rule, fails, message, plain, value=None, where=None):
    from .checks import FAIL, WARN, Finding

    return Finding(rule, FAIL if fails else WARN, message, plain=plain, value=value, where=None if where is None else tuple(round(float(v), 2) for v in where))


def check(shape, records):
    """(findings, rows for `stats.fits`) of one part."""
    held = sides(records)
    found = _off(held) + _heights(held)
    if any(one.pair is None for one in held):
        return found, []
    part = _part(shape)
    if part is None:
        return found, []
    outline = None
    rows = []
    for one in held:
        found += _goes_on(part, one)
        row = _row(one)
        if one.added:
            if outline is None:
                outline = _outline(part, held)
            row["covers"], more = _covers(outline, one)
            found += more
        rows.append(row)
    return found or _same_room(held), rows


def _same_room(held):
    """Two things that this part takes, and that would be in each other's way when both are there: a neighbor's tab in a hole for a foot."""
    whole = [(one, _add(one.solid("gives").transform(place) for place in one.places)) for one in held if one.side == "takes"]
    for n, (one, solid) in enumerate(whole):
        for other, more in whole[n + 1 :]:
            meets = solid ^ more
            if one.fit["name"] != other.fit["name"] and _most(meets) > TOUCH:
                where = _middle(meets)
                return [_finding(
                    "fit_crowds", False,
                    f"{one.fit['name']} and {other.fit['name']} are in each other's way on this part: what goes into both would share {meets.volume():.1f} mm³ at {_at(where)}. Make one of them smaller or move it.",
                    "Two things that go into this would be in each other's way.", round(meets.volume(), 2), where)]
    return []


def _part(shape):
    """The part's triangles, the very ones it is drawn with, or None for one that isn't closed. The rule `mesh` says that. What a put-together
    part only shows, like the roll on its holder, is none of it."""
    import manifold3d

    scene = getattr(shape, "_nurb_scene", None)
    pieces = [*(hinge.solid for hinge in scene.hinges), *scene.statics] if scene is not None and scene.obstacles else [shape]
    try:
        points, faces = zip(*(_triangles(piece, 0.1) for piece in pieces))
        starts = np.cumsum([0, *(len(one) for one in points[:-1])])
        solid = _solid(np.concatenate(points), np.concatenate([one + start for one, start in zip(faces, starts)]))
    except Exception:
        return None
    return None if solid.status() != manifold3d.Error.NoError or solid.is_empty() else solid


def _row(one):
    flat = one.flat()
    apart = min((float(np.linalg.norm(b - a)) for n, a in enumerate(flat) for b in flat[n + 1 :]), default=None)
    return {
        "fit": one.fit["name"], "says": one.fit["says"], "side": one.side, "added": one.added, "version": one.fit["version"], "mark": one.pair["mark"], "form": one.pair["form"], "count": len(one.places), **({"overhangs": True} if one.overhangs else {}),
        "places": [[round(float(v), 3) for v in place.ravel()] for place in one.places], **({"apart": round(apart, 3)} if apart else {}),
    }


# ------------------------------ on its steps


def _alike(one, other):
    """Whether two sides stand on one set of steps: turned the same way, or another way round that this fit goes on in too."""
    if np.abs(one.turn[:, 2] - other.turn[:, 2]).max() > SAME:
        return False
    angle = math.degrees(math.atan2(one.turn[:, 1] @ other.turn[:, 0], one.turn[:, 0] @ other.turn[:, 0])) % (360 / one.fit["turns"])
    return min(angle, 360 / one.fit["turns"] - angle) < 0.05


def _off(held):
    """Places that are off their steps. A fit that follows another stands where that one does, so a part with both has them on one
    set of steps too."""
    found, groups = [], []
    for one in held:
        together = next((group for group in groups if one.fit["name"] in _line(group[0].fit, held) | {group[0].fit["name"]} and _alike(group[0], one)
                         or group[0].fit["name"] in _line(one.fit, held) and _alike(group[0], one)), None)
        if together is None:
            groups.append([one])
        else:
            together.append(one)
    for alike in groups:
        first = alike[0].places[0]
        for one in alike:
            fit, deep = one.fit, one.places[0]
            if not any(fit["steps"]):
                continue
            for place in one.places:
                away = first[:, :3].T @ (place[:, 3] - first[:, 3])
                off = _on_steps(fit, away)
                level = float(deep[:, 2] @ (place[:, 3] - deep[:, 3]))
                if one.added and abs(level) > OFF:
                    found.append(_finding(
                        "fit_off_step", True,
                        f"{fit['name']}: the place at {_at(place[:, 3])} is {_mm(abs(level))} mm {'above' if level > 0 else 'below'} the first one along the fit's z, so both can't sit on one base. Put every place of a part at the same depth.",
                        f"It can't go on: one of its places sits {_mm(abs(level))} mm deeper than the others.", abs(level), place[:, 3]))
                    break
                if np.abs(off).max() > OFF:
                    miss = float(np.linalg.norm(off))
                    follows = f" {fit['name']} follows {alike[0].fit['name']}, so it stands in the same places." if alike[0].fit["name"] != fit["name"] else ""
                    found.append(_finding(
                        "fit_off_step", True,
                        f"{fit['name']}: the place at {_at(place[:, 3])} is {_mm(np.linalg.norm(away[:2]))} mm from the one at {_at(first[:, 3])}, and that is {_mm(miss)} mm off the steps of {_steps_said(fit)}.{follows} Move it {_toward(-off)} in the fit's axes, and size the part by the step.",
                        f"It doesn't line up: one of its places is {_mm(miss)} mm off where it has to be.", miss, place[:, 3]))
                    break
    return found


def _line(fit, held):
    """The names of the fits this one follows, on to the last."""
    known, out = {one.fit["name"]: one.fit for one in held}, set()
    while fit and fit["follows"] and fit["follows"] not in out:
        out.add(fit["follows"])
        fit = known.get(fit["follows"])
    return out


def _steps_said(fit):
    whole = [one for one in fit["steps"] if one and one["long"]]
    return " and ".join(f"{one['long']:g} mm" for one in whole) if whole else "its one line"


def _heights(held):
    found = []
    for one in held:
        up = one.fit["up"]
        if one.side != "gives" or not up:
            continue
        for other in held:
            if other.side == "takes" and other.fit["name"] == one.fit["name"] and np.abs(other.turn[:, 2] - one.turn[:, 2]).max() < SAME:
                tall = [abs(float(one.turn[:, 2] @ (place[:, 3] - one.places[0][:, 3]))) for place in other.places]
                high = next((high for high in tall if abs(high - round(high / up) * up) > OFF or round(high / up) < 1), None)
                if high is not None:
                    low = max(1, math.floor(high / up)) * up
                    found.append(_finding(
                        "fit_height", False,
                        f"{one.fit['name']}: its two sides are {_mm(high)} mm apart, and the height step is {up:g} mm. Make that {low:g} or {low + up:g} mm, so it ends level with the others.",
                        f"It doesn't end level with the others: it is {_mm(high)} mm high there, and {low:g} or {low + up:g} mm would.", round(high, 3), other.places[tall.index(high)][:, 3]))
                    break
    return found


# ------------------------------ in its place, on the way there, and held


def _goes_on(part, one):
    """The findings of one side: each of its places by itself, in the fit's own axes, and places that look the same only once. A
    plate of 25 equal squares then costs little more than its corners, its edges and one of its middles."""
    fit, name = one.fit, one.fit["name"]
    if one.side == "gives" and one.pair["around"] is None:
        raise Unreadable(f"this part gives {name}, so SYSTEM has to say what it goes into: \"around\" names a function that returns a piece of the other part, solid, where the hole is, at its true thickness")
    places = one.places
    if one.added and not one.overhangs and (fit["everywhere"] or any(step and step["long"] == 0 for step in fit["steps"])):
        places = _under(part, one)
    # The added thing moves in. Seen from the part, the other side goes back out: the other way round when the part is what moves.
    out = 1 if one.added else -1
    moves = [(out * np.array(WAYS[way]), long) for way, long in reversed(fit["goes_in"])]
    spots = _spots(part, one, places, moves)

    for spot in spots:
        if spot.named and _missing(spot, one):
            place = spot.place
            what = f"the part isn't what {fit['gives']}() draws" if one.side == "gives" else f"there is nothing of the part round the hole that {fit['takes']}() draws"
            return [_finding(
                "fit_loose", True,
                f"{name}: at {_at(place[:, 3])} {what}. Either fit_at names the wrong place, or the shape stands somewhere else on the part.",
                "It doesn't hold: at one of its places the shape that holds it isn't there.", None, place[:, 3])]
    much, taken = max(((_most(spot.part ^ spot.other), n) for n, spot in enumerate(spots)), default=(0.0, 0))
    if much > TOUCH:
        return [_blocked(spots[taken], one, len(places))]

    worst, hits, snaps = 0.0, None, fit["stays"] == "snap"
    for spot in spots:
        gone = np.zeros(3)
        for number, (way, long) in enumerate(moves):
            if number == len(moves) - 1:
                # The first move comes from outside, so on the way back it goes on until the two are clear of each other.
                long = max(long or 0.0, _clear(spot, gone, way))
            near = min(long, NEAR)
            steps = [*np.linspace(0, near, math.ceil(near / (SNAP_STEP if snaps else STEP)) + 1)[1:], *np.linspace(near, long, math.ceil((long - near) / FAR_STEP) + 1)[1:]]
            for far in steps:
                meets = spot.part ^ spot.other.translate(tuple(gone + way * far))
                if (much := _most(meets)) > max(worst, TOUCH):
                    worst, hits = much, (spot, meets, way, gone + way * far)
            gone = gone + way * long
    if hits is not None:
        spot, meets, way, back = hits
        thick = _thick(meets, way)
        if not snaps or thick > fit["bends"] + 0.15:
            middle = spot.on_part(_middle(meets))
            allowed = f", and only {_mm(fit['bends'])} mm gives way there" if snaps else ""
            return [_finding(
                "fit_blocked", True,
                f"{name}: it fits where it ends up, but it can't get there. {_mm(float(np.linalg.norm(back)))} mm before the end, {_mm(thick)} mm of the part is in the way at {_at(middle)}{allowed}. Going in is {_goes_said(fit)}: clear that way.",
                f"It can't get into its place: {_mm(thick)} mm is in the way on the way in.", round(worst, 2), middle)]
    elif snaps:
        return [_finding(
            "fit_loose", False,
            f"{name}: it stays with a snap, and nothing clicks: it goes in and out without touching. The catch has to reach {_mm(fit['bends'])} mm over what holds it.",
            "Nothing clicks: it would come off again by itself.", None, places[0][:, 3])]
    return _loose(spots, one)


class _Spot:
    """One place: what of the part is near it, in the fit's own axes, and the other side as it stands there."""

    def __init__(self, place, part, other, named):
        self.place, self.part, self.other, self.named = place, part, other, named

    def on_part(self, point):
        return self.place[:, :3] @ point + self.place[:, 3]


def _spots(part, one, places, moves):
    """The places that differ from each other."""
    import manifold3d

    ease = EASE * moves[0][0]
    other = one.solid("gives" if one.side == "takes" else "around").translate(tuple(ease))
    first = places[0]
    turned = part.transform(np.column_stack([first[:, :3].T, -first[:, :3].T @ first[:, 3]]))
    low, high = _bounds(other)
    # All that the other side can reach: on its way, and as far as it is pushed across.
    at, all_low, all_high = np.zeros(3), low, high
    for number, (way, long) in enumerate(moves):
        at = at + way * (long or 0.0)
        all_low, all_high = np.minimum(all_low, low + at), np.maximum(all_high, high + at)
    whole_low, whole_high = _bounds(turned)
    offsets = [first[:, :3].T @ (place[:, 3] - first[:, 3]) for place in places]
    last, margin = moves[-1][0], _pushed(one.fit) + 1.0
    holes = one.solid("takes").translate(tuple(ease)) if one.side == "gives" else None
    around, seen, rows, out = _bounds(holes) if holes is not None else None, set(), {}, []
    for place, offset in zip(places, offsets):
        ends_low = np.where(last < 0, np.minimum(all_low, whole_low - offset), all_low) - margin
        ends_high = np.where(last > 0, np.maximum(all_high, whole_high - offset), all_high) + margin
        block = lambda low, high: manifold3d.Manifold.cube(tuple(high - low)).translate(tuple(low))  # noqa: E731
        # First the whole row and then its places, because a large part takes long to look through.
        if (row := round(offset[1], 2)) not in rows:
            wide = np.array((1.0, 0.0, 0.0))
            rows[row] = turned ^ block(np.where(wide, whole_low - 1, ends_low + offset), np.where(wide, whole_high + 1, ends_high + offset))
        here = (rows[row] ^ block(ends_low + offset, ends_high + offset)).translate(tuple(-offset))
        named = any(np.abs(place - held).max() < SAME for held in one.places)
        # What is round one hole reaches over the next when they are close.
        beside = [] if holes is None else [step for step in (o - offset for o in offsets) if np.abs(step).max() > SAME and (around[0] + step < high).all() and (around[1] + step > low).all()]
        middle = named and one.side == "takes" and _in_the_middle(place, one)
        look = (named, middle, *_look(here), *sorted(tuple(np.round(step, 2) + 0.0) for step in beside))
        if look in seen:
            continue
        seen.add(look)
        mine = other - _add(holes.translate(tuple(step)) for step in beside) if beside else other
        spot = _Spot(place, here, mine, named)
        spot.middle, spot.reach = middle, block(ends_low, ends_high)
        out.append(spot)
    return out


def _look(solid):
    """Its box, area, volume and how that is spread: the same for solids that look the same, however their faces are cut into
    triangles, and another for a mirror image. Two that are taken for different only cost time."""
    if solid.is_empty():
        return (0,)
    points, faces = _plain(solid)
    corners = points[faces]
    six = np.einsum("ij,ij->i", corners[:, 0], np.cross(corners[:, 1], corners[:, 2]))
    whole, sums = six.sum() / 6, corners.sum(1)
    middle = six @ sums / 24 / whole
    spread = (np.einsum("i,ijk,ijl->kl", six, corners, corners) + np.einsum("i,ik,il->kl", six, sums, sums)) / 120 / whole
    return tuple(round(float(n), 1) + 0.0 for n in (whole, solid.surface_area(), *points.min(0), *points.max(0), *middle, *(spread - np.outer(middle, middle))[np.triu_indices(3)]))


def _most(solid):
    """The volume of the largest piece, so that crumbs don't add up to an obstacle."""
    if solid.volume() <= TOUCH:
        return 0.0
    return max(piece.volume() for piece in solid.decompose())


def _clear(spot, gone, way):
    """How far the other side has to go along `way` until it has nothing of the part beside it."""
    corners = lambda solid: np.asarray(solid.to_mesh64().vert_properties)[:, :3] @ way  # noqa: E731
    if spot.part.is_empty():
        return 1.0
    return float(max(corners(spot.part).max() - corners(spot.other).min() - gone @ way, 1.0))


def _goes_said(fit):
    return " and then ".join(f"{way}{'' if long is None else f' by {long:g} mm'}" for way, long in fit["goes_in"])


def _middle(solid):
    low, high = _bounds(max(solid.decompose(), key=lambda one: one.volume()))
    return (low + high) / 2


def _shadow(solid, way):
    """A solid seen along `way`, flat."""
    way = np.asarray(way, dtype=float)
    side = np.cross(way, (1.0, 0.0, 0.0) if abs(way[0]) < 0.7 else (0.0, 1.0, 0.0))
    side /= np.linalg.norm(side)
    turn = np.stack([side, np.cross(way, side), way])
    return solid.transform(np.column_stack([turn, np.zeros(3)])).project()


def _thick(solid, way):
    """How far something has to give way sideways to let the other pass: twice what can be taken off all round until nothing is left."""
    import manifold3d

    flat = _shadow(solid, way)
    low, high = 0.0, 20.0
    while high - low > 0.02:
        middle = (low + high) / 2
        if flat.offset(-middle / 2, manifold3d.JoinType.Miter).area() > 1e-6:
            low = middle
        else:
            high = middle
    return high


def _blocked(spot, one, count):
    """The finding for a place that is taken, with the move that would clear it when a small one does."""
    fit, here = one.fit, spot.part ^ spot.other
    deep = min(_thick(here, way) for way in np.eye(3))
    moves = (sign * far * way for far in (0.25, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0) for way in np.eye(3)[:2] for sign in (1, -1))
    better = next((move for move in moves if (spot.part ^ spot.other.translate(tuple(move))).volume() <= TOUCH), None)
    where, at = spot.on_part(_middle(here)), _at(spot.place[:, 3])
    what = f"the place at {at}" if spot.named else f"the step at {at}, which the part covers and has no room for"
    if not spot.named:
        hint = f" {'Cut' if one.side == 'takes' else 'Add'} {fit[one.side]}() there too{'' if one.side == 'takes' else ', or keep clear of it'}. If the part reaches over the edge of its base there on purpose, say overhangs=True in fit_at."
    elif better is not None:
        hint = f" This place would fit moved {_toward(better)} in the fit's axes."
    else:
        hint = f" Draw {'the hole' if one.side == 'takes' else 'the part'} with {fit[one.side]}() and nothing else over it."
    return _finding(
        "fit_blocked", True,
        f"{fit['name']}: it doesn't go on. At {what}, {here.volume():.1f} mm³ of the part is where {'what goes in' if one.side == 'takes' else 'what is round the hole'} has to be, {_mm(deep)} mm deep.{hint}",
        f"It doesn't go on: {_mm(deep)} mm of it is in the way{'' if count == 1 else ' at one of its places'}.", round(here.volume(), 2), where)


def _missing(spot, one):
    """Whether the part has nothing of its side there. What is looked for is a hair smaller, or lies a hair further out, than what
    the part was made with: faces in one plane would take most of the time."""
    side = one.solid(one.side)
    low, high = _bounds(side)
    size, middle = high - low, (low + high) / 2
    resized = lambda by: side.translate(tuple(-middle)).scale(tuple((size + by) / size)).translate(tuple(middle))  # noqa: E731
    if one.side == "gives":
        probe = resized(-min(0.2, 0.1 * size.min()))
        probe ^= spot.reach  # a rail can be much longer than the clip on it, and no more of the part is here
        return (spot.part ^ probe).volume() < 0.9 * probe.volume()
    if spot.middle:
        return False
    import manifold3d

    probe = manifold3d.Manifold.cube(tuple(size + 2.0)).translate(tuple(low - 1.0)) - resized(0.2)
    return (spot.part ^ probe).volume() < 0.02 * probe.volume()


def _in_the_middle(place, one):
    """Whether there is another place on every side. One rim round a whole bin has nothing at the squares in its middle, and
    holds what stands on them all the same."""
    steps = one.fit["steps"]
    if not all(step and step["long"] for step in steps) or len(steps) < 2:
        return False
    beside = (_moved(place, *(np.array(step["way"]) * step["long"] * sign)) for step in steps for sign in (1, -1))
    return all(any(np.abs(next_ - held).max() < SAME for held in one.places) for next_ in beside)


def _pushed(fit):
    """How far the other side may not go across, in mm."""
    return FREE + (fit["room"]["start"] if fit["room"] and fit["room"]["of"] == "gap" else 0.0) + fit["play"]


def _loose(spots, one):
    fit = one.fit
    if fit["stays"] in ("magnet", "screw"):
        return []  # what holds it across isn't in the two shapes
    last, far = np.array(WAYS[fit["goes_in"][-1][0]]), _pushed(fit)
    out = 1 if one.added else -1
    anywhere = [np.array((*step["way"], 0.0)) for step in fit["steps"] if step and step["long"] == 0]
    for name, way in WAYS.items():
        way = np.array(way)
        stops = name == "-y" and last[1] < 0 and fit["stays"] in ("weight", "snap")  # nothing else keeps it from sliding down
        if name == "-z" or abs(way @ last) > 0.5 and not stops or any(abs(way @ one) > 0.5 for one in anywhere):
            continue  # the way in and out, into the base, and along a rail
        if not any((spot.part ^ spot.other.translate(tuple(-out * way * share * far))).volume() > TOUCH for spot in spots for share in (1.0, 0.6)):
            return [_finding(
                "fit_loose", False,
                f"{fit['name']}: nothing holds it along {name}: it moves {_mm(far)} mm that way and meets nothing. {'It needs a stop where it ends up.' if stops else f"Its {'hole' if one.side == 'takes' else 'tab'} is too {'large' if one.side == 'takes' else 'small'}, or open on that side."}",
                "It would slide down past its place: nothing stops it there." if stops else "It sits loose: it can come off to the front." if name == "+z" else f"It sits loose: it can slide {_mm(far)} mm sideways.", round(far, 2), one.places[0][:, 3])]
    return []


# ------------------------------ what it covers


def _box_in(solid, place):
    """A solid's extent along a fit's axes, seen from a place."""
    back = np.column_stack([place[:, :3].T, -place[:, :3].T @ place[:, 3]])
    return _bounds(solid.transform(back))


def _under(part, one):
    """The base under the whole part: one at every step where the base has that, and a rail that goes on where it has no steps."""
    low, high = _box_in(part, one.places[0])
    first, last = _bounds(one.solid("gives"))
    long = last - first
    steps = []
    for n, step in enumerate(one.fit["steps"]):
        if step and step["long"] == 0:
            steps.append(np.array(step["way"]) * (long[int(np.argmax(np.abs(step["way"])))] - 0.01))
        elif step and one.fit["everywhere"]:
            steps.append(np.array(step["way"]) * step["long"])
        else:
            steps.append(None)
    reach = float(np.abs([low[:2], high[:2]]).max() * 2 + long[:2].max())
    ranges = [range(1) if step is None else range(-(most := min(40, math.ceil(reach / np.linalg.norm(step)))), most + 1) for step in steps]
    out = list(one.places)
    for i in ranges[0]:
        for j in ranges[1]:
            at = sum((step * n for step, n in zip(steps, (i, j)) if step is not None), np.zeros(2))
            if (at + first[:2] < high[:2]).all() and (at + last[:2] > low[:2]).all():
                place = _moved(one.places[0], *at)
                if not any(np.abs(place - held).max() < SAME for held in out):
                    out.append(place)
    return out


def _outline(part, held):
    """The part without what it only reaches into a neighbor with."""
    for one in held:
        if one.side == "gives" and any(other.side == "takes" and other.fit["name"] == one.fit["name"] for other in held) and not one.fit["up"]:
            part = part - _add(one.solid("gives").transform(place) for place in one.places)
    return part


def _covers(outline, one):
    """([steps across, steps along], findings): how much of the fit it takes up, in whole steps. In mm along a rail, and None where
    the fit doesn't repeat."""
    steps = one.fit["steps"]
    if all(steps) and abs(np.dot(steps[0]["way"], steps[1]["way"])) > 0.01:
        return None, []  # slanted steps have no rows to count
    low, high = _box_in(outline, one.places[0])
    out, found = [], []
    for axis, step in enumerate(steps):
        wide = float(high[axis] - low[axis])
        if not step:
            out.append(None)
            continue
        if not step["long"]:
            out.append(round(wide, 2))
            continue
        cell = step["long"]
        full = math.floor((wide + OFF) / cell)
        over = wide - full * cell
        near = full and OFF < over <= min(CROWDS, 0.1 * cell)
        if near and not found:
            found.append(_finding(
                "fit_crowds", False,
                f"{one.fit['name']}: it is {_mm(wide)} mm wide along the fit's {'xy'[axis]}, which is {_mm(over)} mm more than {full} step{'s' if full > 1 else ''}, so it bumps into whatever goes on right beside it. Make it {full * cell:g} mm or a little less.",
                f"It bumps into its neighbor: it is {_mm(over)} mm too wide to have something right beside it.", round(over, 3), one.places[0][:, 3]))
        out.append(full if near else max(1, math.ceil((wide - OFF) / cell)))
    return out, found


# ------------------------------ a fit by itself


def together(root):
    """{fit: [what is wrong]} for the two shapes of each fit, without any part. In the build worker."""
    from . import builder, systems

    builder.forget()  # a build does that when it loads its part, and here there is none
    with builder.recording(pathlib.Path(root) / "parts" / "none.py"):
        try:
            _, sources, numbers = systems._here(pathlib.Path(root))
            system = systems.read(sources, numbers)
            return {"fits": {name: _by_itself(fit, pair(fit, pathlib.Path(root).resolve(), sources, numbers)) for name, fit in (system or {"fits": {}})["fits"].items()}}
        except Unreadable as why:
            return {"unreadable": str(why)}
        except Exception as exc:  # the project's own functions, which can fail in any way
            return {"unreadable": f"drawing the shapes of SYSTEM failed: {type(exc).__name__}: {exc}"}


def _by_itself(fit, drawn):
    if drawn["around"] is None:
        return []  # nothing here gives it, and each part that takes it is held against the other side
    one = _Side(fit, "gives", np.eye(3), drawn)
    one.places = [np.eye(3, 4)]
    gives = _solid(*drawn["gives"])
    found = [finding.message for finding in _goes_on(gives, one)]
    if fit["turns"] > 1 and not found:
        turned = gives.rotate((0, 0, 360 / fit["turns"]))
        if _most(turned ^ _solid(*drawn["around"])) > TOUCH:
            found.append(f"{fit['name']}: \"turns\" says {fit['turns']}, and turned by {360 / fit['turns']:g} degrees it doesn't go in")
    return found
