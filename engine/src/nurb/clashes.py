"""Two pieces of an assembly in one place: a lid that runs into a post, a battery pushed through a board.

What moves is judged along its travel (`assembly.sweep`), and what a saw or a laser cuts by `wood.py`.
This is everything that stands still. Plenty of pieces overlap on purpose, so it is quiet about those,
and about anything it is not sure of: a false alarm sends somebody to repair a design that works.
"""

import atexit
import hashlib
import re

import numpy as np

from . import making

RULE = "pieces_overlap"
# How thick an overlap has to be, in mm. Press fits and crush ribs squeeze by less, and so do the facets
# of two curves that touch. A bought thing is drawn from its rough sizes, so it gets more room.
DEEP = 0.5
DEEP_BOUGHT = 1.0
LEAST = 1.0  # mm3
FAR = 25.0  # mm, how far a piece is pushed to see what clears it
SAID = 10  # pairs with a line of their own
# What goes into another piece on purpose, or gives way, by the thing's own name.
GOES_IN = re.compile(
    r"\b(insert|magnet|bearing|bushing|pin|dowel|stud|standoff|anchor|cable|wire|wiring|cord|lead|harness|tube|tubing|hose|plug|jack|connector|header|socket|adapter|adaptor|charger|bulb|"
    r"gasket|seal|o-?ring|foam|felt|rubber|bumper|pad|sponge|fabric|tape|sticker|label|glue|spring|string|rope|strap|elastic|band|washer|nut|hook|staple)s?$", re.I)
SOFT = ("tpu", "tpe", "flex")

# What each two pieces share, by their triangles and how they stand to each other: a change somewhere
# else in the assembly, or moving both together, cannot change it. A box drawn in the assembly's own
# file is a new shape each build with the same triangles.
_pairs = {}
_PAIRS_KEPT = 20_000


class _Piece:
    def __init__(self, place, name, solid, made):
        self.place, self.name, self.solid, self.made = place, name, solid, made
        self.bought = made is not None and made.how == "bought"
        self.key, *self.box = _says(solid)


def _pieces(shape):
    from . import builder
    from .holes import hardware_name, hardware_solid

    out = []
    for place, _, solid in builder.printed_parts(shape):
        made = making.of(solid)
        if solid.is_empty or (made is not None and made.how in making.CUT and made.how != "leather"):
            continue
        out.append(_Piece(place, made.name if made else making._spoken(solid) or "A piece without a name", solid, made))
    # A circuit board that a part was given is drawn with it. The part itself has a check of its own for it.
    for place, spec, at in builder._hardware_by_piece(shape):
        if spec["kind"] == "board":
            name = hardware_name(spec)
            out.append(_Piece(f"{place}#", name, at * _board(spec, hardware_solid), making.Made("bought", name)))
    return out


_boards = {}


def _board(spec, draw):
    key = repr(sorted(spec.items(), key=lambda kv: kv[0]))
    if key not in _boards:
        _boards[key] = draw(spec)
    return _boards[key]


atexit.register(_boards.clear)


def _head(name):
    """"Soft tube" of "Soft tube, 6 mm inside": what the thing is, without what is said about it."""
    return re.split(r"[,(]| (?:with|for|from|to|in|into|of) ", name)[0].strip()


def _goes_in(piece):
    from .instructions import FASTENS

    name = _head(re.sub(r"[\s×x]*\b[mM]?\d[\w./×-]*( ?(mm|cm|in))?$", "", _head(piece.name)))
    if making.of(piece.solid) is None:
        return bool(re.search(r"\b(gasket|seal|o-?ring)s?$", name, re.I))
    return bool(FASTENS.search(piece.name.lower()) or GOES_IN.search(name))


def _soft(scene, *pieces):
    """Does one of these print in something that gives, like TPU? Asked only about two that overlap, because it reads their cards."""
    from . import builder

    return any(
        place == piece.place and any(word in (builder.lies(instance).material or "").lower() for word in SOFT)
        for instance, place in builder.printing(scene) for piece in pieces
    )


def _meant(a, b, together, glued):
    """Do these two touch or overlap on purpose, or does another check have them?"""
    if a.place.partition("#")[0] == b.place or b.place.partition("#")[0] == a.place:
        return True
    if any(a.place.startswith(at) and b.place.startswith(at) for at in together):
        return True
    if any(a.place in group and b.place in group for group in glued):
        return True
    if _goes_in(a) or _goes_in(b):
        return True
    threads = [{tuple(t) for t in getattr(p.solid, "_nurb_threads", ())} for p in (a, b)]
    if threads[0] & threads[1] or (threads[0] and b.bought) or (threads[1] and a.bought):
        return True
    return bool(getattr(a.solid, "_nurb_teeth", None) and getattr(b.solid, "_nurb_teeth", None))


def _mesh(piece):
    """The piece where it was modeled, as a closed mesh of the triangles the page draws, or empty when it does not close."""
    from . import builder
    from .assembly import _Meshes

    return _Meshes(builder.COARSE).closed(piece.solid)


def _says(solid):
    """(digest, low corner, high corner) of a piece's triangles where it was modeled."""
    from . import builder

    held = builder._facets_of(solid, builder.COARSE, 0.1)
    if held.says is None:
        points = held.points if len(held.points) else np.full((1, 3), np.nan)
        digest = hashlib.blake2b(np.round(held.points, 6).tobytes() + held.faces.tobytes(), digest_size=16).hexdigest()
        held.says = digest, points.min(axis=0), points.max(axis=0)
    return held.says


def _thick(common):
    """How thick a shape is, over most of its surface: straight in from one side to the other. A ring as thin as
    a press fit is that thin, however wide the ring."""
    mesh = common.to_mesh()
    tri = np.asarray(mesh.vert_properties, dtype=float)[:, :3][np.asarray(mesh.tri_verts)]
    u, v = tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    out = np.cross(u, v)
    area = np.linalg.norm(out, axis=1)
    at = np.searchsorted(np.cumsum(area), (np.arange(60) + 0.5) / 60 * area.sum())
    at = np.minimum(at, len(tri) - 1)
    share = np.stack([(np.arange(60) * 0.618034 + 0.31) % 1, (np.arange(60) * 0.754878 + 0.17) % 1], axis=1)
    share[share.sum(axis=1) > 1] = 1 - share[share.sum(axis=1) > 1]
    starts = tri[at, 0] + u[at] * share[:, :1] + v[at] * share[:, 1:]
    ways = -out[at] / area[at][:, None]
    # Each ray against every triangle.
    across = np.cross(ways[:, None], v[None])
    flat = np.einsum("tk,rtk->rt", u, across)
    with np.errstate(all="ignore"):  # a ray along a triangle has no answer, and is left out below
        off = starts[:, None] - tri[None, :, 0]
        s = np.einsum("rtk,rtk->rt", off, across) / flat
        turned = np.cross(off, u[None])
        t = np.einsum("rk,rtk->rt", ways, turned) / flat
        far = np.einsum("tk,rtk->rt", v, turned) / flat
        far[~((np.abs(flat) > 1e-9) & (s > -1e-6) & (t > -1e-6) & (s + t < 1 + 1e-6) & (far > 1e-3))] = np.inf
    far = far.min(axis=1)
    far = far[np.isfinite(far)]
    return float(np.median(far)) if len(far) else 0.0


def _shared(a, b, between):
    """[(how thick, middle, size)] for each place the two share, in the first one's own axes."""
    if between not in _pairs:
        one, other = _mesh(a), _mesh(b)
        common, found = one ^ other.transform(np.frombuffer(between[-1]).reshape(4, 4)[:3]), []
        for part in common.decompose() if common.volume() > LEAST else ():
            if part.volume() > LEAST and (thick := _thick(part)) > DEEP:
                low, high = np.reshape(part.bounding_box(), (2, 3))
                found.append((round(thick, 3), tuple((low + high) / 2), tuple(high - low), part.volume()))
        _pairs[between] = found
        while len(_pairs) > _PAIRS_KEPT:
            del _pairs[next(iter(_pairs))]
    found = _pairs[between] = _pairs.pop(between)
    return found


def _way_out(a, b, between):
    """(mm, which way) the first piece has to go to be clear of the second, the shortest along its own axes."""
    key = ("out", *between)
    if key not in _pairs:
        one, other = _mesh(a), _mesh(b).transform(np.frombuffer(between[-1]).reshape(4, 4)[:3])
        low, high = np.reshape((one ^ other).bounding_box(), (2, 3))
        import manifold3d

        # Only what is near enough to matter on the way out.
        room = manifold3d.Manifold.cube(tuple(high - low + 2 * FAR + 2)).translate(tuple(low - FAR - 1))
        one, other = one ^ room, other ^ room

        def clear(way, far):
            return (one.translate(tuple(way * far)) ^ other).volume() < LEAST

        ways, best = [sign * axis for axis in np.eye(3) for sign in (1, -1)], None
        for far in (0.75, 1.5, 3.0, 6.0, 12.0, FAR):
            if free := [way for way in ways if clear(way, far)]:
                ends = []
                for way in free:
                    near, out = far / 2 if far > 0.75 else 0.0, far
                    while out - near > 0.02:
                        mid = (near + out) / 2
                        near, out = (near, mid) if clear(way, mid) else (mid, out)
                    ends.append((round(out, 2), tuple(way)))
                best = min(ends)
                break
        _pairs[key] = best
    return _pairs[key]


def _swept(scene):
    """What the motion check has judged already: (hinged places, pairs of places a drive moves against each other)."""
    order = [h.solid for h in scene.hinges] + scene.statics
    at = {id(s): str(i) for i, s in enumerate(order)}
    pairs = {frozenset((at[id(scene.drive.rest[i])], at[id(scene.drive.rest[j])])) for i, j in scene.drive.pairs
             if id(scene.drive.rest[i]) in at and id(scene.drive.rest[j]) in at} if scene.drive else set()
    return {str(i) for i in range(len(scene.hinges))}, pairs


def findings(shape, accepted=0, stop=None):
    """Every two pieces that stand in one place and were not meant to."""
    from . import builder
    from .assembly import Interrupted, _matrix
    from .checks import FAIL, Finding

    scene = shape._nurb_scene
    pieces = _pieces(shape)
    if len(pieces) < 2:
        return []
    at = np.array([_matrix(p.solid) for p in pieces])
    boxes = np.array([p.box for p in pieces])
    # The box round each one where it stands: its middle moved, and its half size turned.
    middle = np.einsum("nij,nj->ni", at[:, :3, :3], boxes.mean(axis=1)) + at[:, :3, 3]
    half = np.einsum("nij,nj->ni", np.abs(at[:, :3, :3]), (boxes[:, 1] - boxes[:, 0]) / 2)
    meet = (np.abs(middle[:, None] - middle[None]) + DEEP < half[:, None] + half[None]).all(axis=2)
    near = [(i, j) for i, j in zip(*np.nonzero(np.triu(meet, 1)))]
    if not near:
        return []
    hinged, driven = _swept(scene)
    together = [place + "." if place else "" for place in builder.in_place(scene)]
    glued = [{place for one in group["pieces"] for place in one} for group in making.glue(shape, making.leaves(shape) or [])] if scene.glued else []
    hits = {}
    for i, j in near:
        if stop and stop():
            raise Interrupted
        # The smaller one cuts into the bigger.
        a, b = (pieces[k] for k in sorted((i, j), key=lambda k: (float(np.prod(half[k])), k)))
        ends = [p.place.partition("#")[0].partition(".")[0] for p in (a, b)]
        if ends[0] != ends[1] and (hinged & set(ends) or frozenset(ends) in driven) or _meant(a, b, together, glued):
            continue
        # Rounded, so that the same two pieces give one answer wherever they stand.
        between = (a.key, b.key, (np.round(np.linalg.inv(_matrix(a.solid)) @ _matrix(b.solid), 6) + 0.0).tobytes())
        shared = _shared(a, b, between)
        if not shared or (_buried(a, b, shared) and a.bought and b.bought):
            continue
        deep = DEEP_BOUGHT if a.bought or b.bought else DEEP
        snaps = _snaps_of(a.solid, b.solid)
        spots = [(thick, (_matrix(a.solid) @ [*spot, 1.0])[:3], size) for thick, spot, size, _ in shared if thick > deep]
        spots = [s for s in spots if not snaps(s)]
        if spots and not _soft(scene, a, b):
            hits.setdefault((a.name, b.name), []).append((max(s[0] for s in spots), spots, a, b, between))
    found = []
    screws = _screws(shape) if hits else []
    ranked = sorted(hits.items(), key=lambda kv: -max(h[0] for h in kv[1]))[accepted:]
    whole = (middle - half).min(axis=0), (middle + half).max(axis=0)
    for (one, other), same in ranked[:SAID]:
        thick, spots, a, b, between = max(same, key=lambda h: h[0])
        every = [s for h in same for s in h[1]]
        deepest = max(spots, key=lambda s: s[0])
        out = _way_out(a, b, between)
        # Straight across a flat overlap is what somebody measures. Round a peg it is how much too thick the peg is.
        flat = min(deepest[2]) < thick * 1.5
        deep = out[0] if out and flat else thick
        into = f"another {other}" if one == other else other
        where = _where(every, deepest, screws, whole)
        fix = f"{one} is clear of it {out[0]:.2f} mm further along {_axis(_matrix(a.solid)[:3, :3] @ out[1])}" if out else "no short move clears it"
        x, y, z = deepest[2]
        more = f" The same goes for {len(same)} pairs of them." if len(same) > 1 else ""
        found.append(Finding(
            RULE, FAIL,
            f"{one} cuts {deep:.2f} mm into {into} {where}. They share {x:.1f} x {y:.1f} x {z:.1f} mm there, so they can't go together; {fix}. "
            f"Move one, shorten it, or cut room for it.{more}",
            plain=f"{one} cuts {_mm(deep)} into {into} {where}, so they won't go together",
            value=round(deep, 2), where=tuple(round(float(v), 2) for v in deepest[1]),
        ))
    if left := ranked[SAID:]:
        found.append(Finding(RULE, FAIL, f"{len(left)} more pairs of pieces cut into each other: " + ", ".join(f"{a} and {b}" for (a, b), _ in left[:SAID]), plain=f"{len(left)} more pairs of pieces cut into each other"))
    return found


def _mm(value):
    return f"{value:.1f} mm" if value < 9.95 else f"{value:.0f} mm"


def _buried(a, b, shared):
    """Is one of them all but inside the other? A battery holder drawn as a block has its cells in it."""
    return sum(row[3] for row in shared) > 0.9 * min(_mesh(a).volume(), _mesh(b).volume())


def _axis(way):
    k = int(np.argmax(np.abs(way)))
    return f"{'+' if way[k] > 0 else '-'}{'XYZ'[k]}" if abs(way[k]) > 0.999 else "(" + ", ".join(f"{v:.2f}" for v in way) + ")"


def _snaps_of(a, b):
    """Whether a spot is a catch that is pushed past or rests against its window."""
    from .motion import CATCH, snap_spots

    clicks = snap_spots([a, b])
    return lambda spot: spot[0] <= CATCH and any(on(tuple(spot[1])) for on in clicks)


def _screws(shape):
    """(mouth, way) of every screw, drawn or recorded by fasten()."""
    from build123d import Pos

    from . import builder, wood

    out = []
    for line in wood.fasteners(making.leaves(shape) or ()):
        way = line["tip"] - line["head"]
        out.append((line["head"], way / np.linalg.norm(way)))
    for _, spec, at in builder._hardware_by_piece(shape):
        if spec["kind"] in ("screw", "insert", "nut"):
            mouth = np.array(tuple((at * Pos(0, 0, 0)).position))
            out.append((mouth, np.array(tuple((at * Pos(0, 0, 1)).position)) - mouth))
    return out


def _where(spots, deepest, screws, whole):
    """"at all 4 screws", or which side of the whole thing it is on."""
    def by(spot):
        off = [spot[1] - mouth for mouth, _ in screws]
        return next((n for n, (_, way) in enumerate(screws) if np.linalg.norm(off[n] - way * (off[n] @ way)) < 4 and abs(off[n] @ way) < 40), None)

    on = [by(spot) for spot in spots]
    if None not in on:
        n = len(set(on))
        return "at the screw" if len(screws) == 1 else f"at all {n} screws" if n == len(screws) else f"at {n} of the {len(screws)} screws"
    low, high = whole
    share = (deepest[1] - low) / np.maximum(high - low, 1e-6)
    words = [names[0] if at < 0.35 else names[1] for at, names in zip(share[[2, 1, 0]], (("bottom", "top"), ("front", "back"), ("left", "right"))) if not 0.35 <= at <= 0.65]
    side = f"at the {' '.join(words)}" if words else "in the middle"
    return side if len(spots) == 1 else f"in {len(spots)} places, one {side}"
