"""Pieces nobody can put together: something inside that no opening lets in, two that hook into each other, or one that hangs in the air.

The finished thing is taken apart, one piece after the other, whichever comes out first. What can be taken apart can be put
together the other way round, so the order nurb's steps have doesn't matter. Nobody looks for a way round corners or with a tilt here: what
doesn't come off straight is told only when it's proven that it never comes off another piece, however both are moved and turned
(`native/src/locked.rs`). Of anything else nobody knows, and nothing is told. A false alarm sends an agent to repair a design that works, so everything that
may give way, screw in or turn counts as coming out: `step_moves` looks for the real way once a page shows it."""

import numpy as np

from . import clashes, making, shadows, way_in

RIGID = 1.0  # mm that may be in the way for that proof. `shadows.GIVES` is for a catch that a piece is pulled past straight. With that much on all sides at once a panel would come out of its groove, and a block through a hole that is 4 mm too small
CLOSE = 20_000  # places and turns that the proof asks about before a piece that sits tight is too close to call
# mm between two pieces that still touch, like a drawer on its slides, and how near the rest something has to hang to be a mistake
# and not a second thing beside it, like a lid that is shown lifted.
NEAR, BESIDE = 3.0, 10.0


def _bends(piece):
    """Does this one give way, screw in, turn in, or only hold the others?"""
    from .pegboards import placed

    made = piece.made
    return bool((made is not None and made.how in ("cutter", "leather")) or clashes._goes_in(piece) or any(spec["kind"] == "clip" for spec, _ in placed(piece.solid))
                or any(getattr(piece.solid, mark, None) for mark in ("_nurb_threads", "_nurb_teeth", "_nurb_snaps", "_nurb_springs", "_nurb_living_hinge", "_nurb_posed", "_nurb_drag_chain")))


def _pieces(shape):
    from . import builder

    out = []
    for place, _, solid in builder.printed_parts(shape):
        if not solid.is_empty:
            made = making.of(solid)
            out.append(clashes._Piece(place, made.name if made else making._spoken(solid) or "A piece without a name", solid, made))
    return out


def _solids(pieces):
    """{place: the solid where it stands}, or None when one doesn't close."""
    from .assembly import _matrix

    out = {}
    for one in pieces:
        mesh = clashes._mesh(one)
        if mesh is None or mesh.is_empty():
            return None
        out[one.place] = mesh.transform(_matrix(one.solid)[:3])
    return out


def left(pieces, solids, stop=None):
    """The pieces that can't come out of each other, or [] when all do."""
    # What may bend comes out by itself, and is in nobody's way.
    hard = [one for one in pieces if not _bends(one)]
    return [hard[n] for n in _apart([solids[one.place] for one in hard], stop or (lambda: False))]


def hanging(pieces, solids, obstacles):
    """The pieces that touch nothing, in the middle of others that do touch. One that stands on the ground or on something
    that is only shown is where it belongs, and so is one that is shown away from the rest."""
    from .builder import placed_hardware

    boxes = {place: np.reshape(solid.bounding_box(), (2, 3)) for place, solid in solids.items()}
    places = list(solids)
    low, high = (np.array([boxes[place][end] for place in places]) for end in (0, 1))
    close = ((low[:, None] - NEAR < high) & (low - NEAR < high[:, None])).all(axis=2)
    pairs = [(a, b) for a, b in np.argwhere(close).tolist() if a < b]
    far = shadows.apart([solids[place] for place in places], pairs, NEAR)
    touching = {places[n] for pair, gap in zip(pairs, far) if gap < NEAR for n in pair}
    if not touching:
        return []
    low, high = np.min([boxes[p][0] for p in touching], axis=0) - BESIDE, np.max([boxes[p][1] for p in touching], axis=0) + BESIDE
    shown = [box for thing in obstacles if hasattr(thing, "wrapped") for box in [thing.bounding_box()]]
    ground = min([float(box[0][2]) for box in boxes.values()] + [box.min.Z for box in shown])
    out = []
    for one in pieces:
        at = boxes[one.place]
        if one.place in touching or _bends(one) or (one.made and one.made.how in making.CUT) or not ((at[1] > low) & (at[0] < high)).all():
            continue  # a panel has a check of its own in wood.py
        if at[0][2] - ground < 0.5 or placed_hardware(one.solid):  # what is screwed on with standoffs has air under it
            continue
        if any((at[0] - NEAR < np.array(tuple(box.max))).all() and (at[1] + NEAR > np.array(tuple(box.min))).all() for box in shown):
            continue
        out.append(one)
    return out


def _ways(solid):
    """The sides to try: along the world, its corners, off its own biggest sides, and along the biggest one, as out of a slot."""
    import trimesh

    shape = solid.to_mesh()
    mesh = trimesh.Trimesh(np.asarray(shape.vert_properties)[:, :3], shape.tri_verts, process=False)
    # By side and not by triangle: a front with holes or letters has hundreds, and the narrow edge that shows the way none of the biggest.
    sides, of = np.unique(np.round(mesh.face_normals, 3), axis=0, return_inverse=True)
    big = sides[np.argsort(-np.bincount(of.ravel(), mesh.area_faces))[:12]]
    big = np.array([way / np.linalg.norm(way) for way in [*big, *np.cross(big[0], np.eye(3))] if np.linalg.norm(way) > 0.1])
    out = []
    for way in [*way_in.BALL[:6], *big, *-big, *way_in.BALL[6:]]:
        if all(way @ other < 0.999 for other in out):
            out.append(np.asarray(way, dtype=float))
    return out


class _Table:
    """The ways of all pieces, each of them once."""

    def __init__(self, solids):
        self.ways, self.of = np.empty((0, 3)), []
        for solid in solids:
            mine = []
            for way in _ways(solid):
                same = np.flatnonzero(self.ways @ way > 0.9999)
                if not len(same):
                    self.ways = np.vstack([self.ways, way])
                mine.append(int(same[0]) if len(same) else len(self.ways) - 1)
            self.of.append(list(dict.fromkeys(mine)))


def _outermost(solids):
    """The numbers of those that are left once everything is off that has one free side by the boxes alone. That takes no time, and most things
    are mostly outsides."""
    low, high = (np.array(ends) for ends in zip(*(np.reshape(solid.bounding_box(), (2, 3)) for solid in solids)))
    # [piece, other]: is the other one beyond it on this side, somewhere over it?
    over = [np.delete((low[None] < high[:, None] - 0.5) & (high[None] > low[:, None] + 0.5), axis, axis=2).all(axis=2) for axis in range(3)]
    shut = np.array([side & beyond for axis, side in enumerate(over) for beyond in (high[None, :, axis] >= low[:, None, axis] + 0.5, low[None, :, axis] <= high[:, None, axis] - 0.5)])
    shut[:, range(len(solids)), range(len(solids))] = False
    rest = np.arange(len(solids))
    while len(rest) > 1 and not (shut_in := shut[:, rest][:, :, rest].any(axis=2).all(axis=0)).all():
        rest = rest[shut_in]
    return rest.tolist() if len(rest) > 1 else []


def _apart(solids, stop):
    """The numbers of those that are left when everything that comes out is out. Which one goes first changes nothing: whatever comes out
    of all the others comes out of fewer of them too."""
    some = _outermost(solids) if len(solids) > 1 else []
    return [some[n] for n in _taken_out([solids[n] for n in some], stop)] if some else []


def _taken_out(solids, stop):
    table = _Table(solids)
    seen, rest = shadows.Shadows(solids, table.ways), set(range(len(solids)))
    shut = [(i, j) for i in rest for j in rest if i != j and (seen.low[0, j] < seen.low[0, i]).all() and (seen.high[0, j] > seen.high[0, i]).all() and seen.shapes[j].holds(seen.shapes[i])]
    inside = {i for pair in shut for i in pair}
    rest = _straight(seen, rest, [(i, k) for i in rest - inside for k in table.of[i]], stop)
    # One comes out of another along the sides of either.
    sides = sorted({k for i in rest - inside for k in table.of[i]})
    rest = _straight(seen, rest, [(i, k) for i in rest - inside for k in sides], stop)
    return sorted(_locked(seen, rest, shut, sides, stop) if sides else rest)


def _locked(seen, rest, shut, sides, stop):
    """Those of the rest that can never leave another one of them. What holds each other like that is one thing from there on, and may hold more.
    Three that only hold together as three, like a puzzle, aren't found: there the answer is that nobody knows. `shut` are pairs that are known."""
    import manifold3d

    from .assembly import Interrupted

    whole = lambda some: seen.solids[some[0]] if len(some) == 1 else manifold3d.Manifold.batch_boolean([seen.solids[i] for i in some], manifold3d.OpType.Add)  # noqa: E731
    things, new, made = [(i,) for i in sorted(rest)], set(rest), {}
    while new:
        holds = {thing: thing for thing in things}  # what each of them is held together with

        def join(a, b):
            one, other = holds[a], holds[b]
            holds.update(dict.fromkeys([thing for thing, its in holds.items() if its in (one, other)], min(one, other)))

        for i, j in shut:
            join((i,), (j,))
        known, shut = {i for i, _ in shut}, []
        size = {thing: float(sum(seen.volumes[i] for i in thing)) for thing in things}
        for a in sorted((thing for thing in things if not known.issuperset(thing)), key=lambda thing: (size[thing], thing)):  # the smaller one of two is the one that is moved
            for b in _round(seen, a, [b for b in things if (size[b], b) > (size[a], a) and (new.issuperset(a) or new.issuperset(b))], sides):
                if stop():
                    raise Interrupted
                there = whole(b)
                drawn_in = [seen.solids[j] for j in a for i in b if (seen.solids[i] ^ seen.solids[j]).volume() > 1e-4]
                for thing, solid in ((a, whole(a)), (b, there)) if not drawn_in else ((a, whole(a)),):
                    if thing not in made:
                        made[thing] = shadows.native(solid)
                stands = shadows.native(there - manifold3d.Manifold.batch_boolean(drawn_in, manifold3d.OpType.Add)) if drawn_in else made[b]
                if made[a].locked(stands, min(float(seen.most[np.ix_(a, b)].min()), RIGID), CLOSE)[0]:
                    join(a, b)
                    break
        together = [tuple(sorted(i for thing in things if holds[thing] == its for i in thing)) for its in sorted(set(holds.values()))]
        new = {i for thing in together if thing not in things for i in thing}
        things = together
    return {i for thing in things if len(thing) > 1 for i in thing}


def _round(seen, a, others, sides):
    """Which of these could be in the way of `a` on every side, as far as the boxes round them say? Whoever holds it is."""
    may = np.any([seen.boxes([i] * len(sides), sides) for i in a], axis=0)  # [side, other]
    return [b for b in others if may[:, list(b)].any(axis=1).all()]


def _straight(seen, rest, rows, stop):
    """Those of `rest` that don't come off straight. Each row is a piece and one of its ways."""
    from .assembly import Interrupted

    if len(rest) < 2 or not rows:
        return rest if len(rest) > 1 else set()
    of, ways = np.array(rows).T
    may = seen.boxes(of, ways)
    may[:, [j for j in range(may.shape[1]) if j not in rest]] = False
    shut = np.full(len(rows), -1)  # who is known to be in the way there: as long as that one is, nobody asks again
    fresh = np.ones(len(rows), dtype=bool)
    while True:
        here = np.isin(of, list(rest))
        if len(off := np.unique(of[here & ~may.any(axis=1)])):
            rest = rest - set(off.tolist())
            if len(rest) < 2:
                return set()
            may[:, off] = False
            shut[np.isin(shut, off)] = -1
            continue
        todo = np.flatnonzero(here & (shut < 0))
        if not len(todo):
            return rest
        if stop():
            raise Interrupted
        # Of each piece the way with the fewest others that could be in it. The one that covers the most of it is asked first.
        todo = todo[np.lexsort((may[todo].sum(axis=1), of[todo]))]
        asks, rows_of = [], []
        for row in todo[np.unique(of[todo], return_index=True)[1]]:
            others = np.flatnonzero(may[row])
            if fresh[row]:
                fresh[row], k = False, ways[row]
                over = np.minimum(seen.high[k, of[row], :2], seen.high[k, others, :2]) - np.maximum(seen.low[k, of[row], :2], seen.low[k, others, :2])
                others = others[[int(np.argmax(over.prod(axis=1)))]]
            asks += [(int(of[row]), int(j), int(ways[row])) for j in others]
            rows_of += [row] * len(others)
        for row, (_, j, _), hit in zip(rows_of, asks, seen.blocked(asks)):
            if hit:
                shut[row] = j
            else:
                may[row, j] = False


def findings(shape, stop=None):
    from . import builder
    from .checks import WARN, Finding

    scene = shape._nurb_scene
    # What turns on a hinge or is driven has its own check, and what prints joined was never put together.
    if scene.whole is not None or scene.hinges or scene.drive or builder.in_place(scene):
        return []
    pieces = _pieces(shape)
    solids = _solids(pieces) if len(pieces) > 1 else None
    if not solids:
        return []

    def named(some):
        names = list(dict.fromkeys(one.name for one in some))
        return ", ".join(names[:4]) + (f" and {len(names) - 4} more" if len(names) > 4 else "")

    out = []
    if stuck := left(pieces, solids, stop):
        out.append(Finding(
            "no_way_in", WARN,
            f"{named(stuck)}: once together, none of these comes out of the others in any direction, so nobody can put it together either. Leave an opening as big as the piece, or split one of them and join it with screws. "
            "If one of them bends, snaps in or goes in at a tilt, leave it",
            plain=f"These can’t be put together as they are drawn: {named(stuck)}", value=float(len(stuck)), pieces=(tuple(one.place for one in stuck),),
        ))
    if loose := hanging(pieces, solids, scene.obstacles):
        out.append(Finding(
            "hangs_in_air", WARN,
            f"{named(loose)}: touches nothing, so nothing holds it and the steps show it in the air. Move it until it meets what holds it, or draw what it hangs on, as a piece or with obstacle()",
            plain=f"Nothing touches {named(loose)}, so nothing holds it", value=float(len(loose)), pieces=tuple((one.place,) for one in loose),
        ))
    return out
