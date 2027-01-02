"""Pieces nobody can put together: something inside that no opening lets in, two that hook into each other, or one that hangs in the air.

The finished thing is taken apart, one piece after the other, whichever comes out first. What can be taken apart can be put
together the other way round, so the order nurb's steps have doesn't matter. Only what is left at the end, when nothing comes
out any more, is told. A false alarm sends an agent to repair a design that works, so everything that may give way, screw in or
turn counts as coming out: `step_moves` looks for the real way, much longer, once a page shows it."""

import heapq
import itertools

import numpy as np

from . import clashes, making, shadows, way_in

TIGHT = 0.4  # mm that may be in the way of a piece that goes round a corner or tilts
FINEST = 0.05  # mm that a curve may be off for that
WORK = 6000  # how much the pieces that don't come off straight may take, all of a design, in `way_in`'s looks. Past that nobody knows, and nothing is told
ROUGH = 0.3  # mm that shapes may be off for the proof that something is walled in, which is asked with that much less of it
ROOM, MOST = 3.0, 400  # mm round a piece that are looked at for that first, and triangles: each of them is grown by the piece
TILTS = 600  # how much work a tilt may take, in `way_in`'s looks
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
    meets = lambda a, b: bool((boxes[a][0] - NEAR < boxes[b][1]).all() and (boxes[b][0] - NEAR < boxes[a][1]).all()) and solids[a].min_gap(solids[b], NEAR) < NEAR  # noqa: E731
    places, touching = list(solids), set()
    for n, a in enumerate(places):
        for b in places[n + 1 :]:
            if not {a, b} <= touching and meets(a, b):
                touching |= {a, b}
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
    seen, rest, inside = shadows.Shadows(solids, table.ways), set(range(len(solids))), _shut_in(solids)
    rest = _straight(seen, rest, [(i, k) for i in rest - inside for k in table.of[i]], stop)
    # One comes out of another along the sides of either.
    sides = sorted({k for i in rest - inside for k in table.of[i]})
    straight = lambda some: _straight(seen, some, [(i, k) for i in some - inside for k in sides], stop)  # noqa: E731
    rest, tried = straight(rest), {}
    if rest - inside:
        # Most designs are never here. What is looked at in thousands of places goes without the finest of its curves.
        solids = [solid.simplify(FINEST) if i in rest else solid for i, solid in enumerate(solids)]
        seen = shadows.Shadows(solids, table.ways)
    work = WORK
    while True:
        # What is small is asked first. Of two, one comes out of the other just as the other one comes off it.
        some = sorted(rest - inside, key=lambda i: seen.volumes[i])[: 1 if len(rest) == 2 else None]
        todo = next(((search, i) for search in (_corner, _tilt) for i in some if tried.get((search, i)) != rest), None)
        if todo is None:
            return sorted(rest)
        try:
            out, took = _comes_out(*todo, solids, seen, rest, sides, stop, work)
        except TimeoutError:
            return sorted(inside)  # of the others nobody knows, and a false alarm is worse than none
        work -= took
        if out:
            rest = straight(rest - {todo[1]})
        else:
            tried[todo] = set(rest)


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


def _hollows(solid):
    """What is empty inside of a solid and has no opening at all, each as a solid."""
    import manifold3d

    for part in solid.decompose():
        if part.volume() < 0:  # the inside of a hollow is a surface of its own, and turned inside out
            mesh = part.to_mesh()
            yield manifold3d.Manifold(manifold3d.Mesh(vert_properties=np.array(mesh.vert_properties), tri_verts=np.array(mesh.tri_verts[:, ::-1], order="C")))


def _shut_in(solids):
    """Those of them that are in a hollow of another one, and that other one, which can't come off either."""
    out = set()
    for j, other in enumerate(solids):
        for hollow in _hollows(other):
            inside = {i for i, one in enumerate(solids) if i != j and one.volume() < hollow.volume() and (one ^ hollow).volume() > 0.9 * one.volume()}
            out |= {j, *inside} if inside else set()
    return out


def _walled_in(piece, others, gives):
    """Is it sure that it can't leave the others, however many corners it goes round? Grown by the piece, what stands there is every place that
    the piece's middle can't be. When the middle is in a hollow of that, it stays there. It is asked with less than the piece and with less than
    what stands there, so a yes is a yes."""
    import manifold3d

    core = _core(piece)
    if core is None:
        return False
    low, high = np.reshape(core.bounding_box(), (2, 3))
    middle, size = (low + high) / 2, high - low
    back = core.translate(tuple(-middle)).scale(tuple(-np.maximum(1 - 2 * (gives + ROUGH) / size, 0.5)))
    there = manifold3d.Manifold.batch_boolean(others, manifold3d.OpType.Add).translate(tuple(-middle))
    for room in (ROOM, None):  # most are held by what is right beside them
        near = there if room is None else there ^ manifold3d.Manifold.cube(tuple(size + 2 * room), True)
        near = near.simplify(ROUGH)
        if near.num_tri() <= MOST and any(not (hollow ^ manifold3d.Manifold.cube((0.01,) * 3, True)).is_empty() for hollow in _hollows(near.minkowski_sum(back))):
            return True
    return False


def _core(piece):
    """A piece of it without a dent to speak of, apart from holes: all of it, or its largest layer, like the board of a board with parts on it."""
    whole = lambda one: one.volume() > 0.6 * one.hull().volume()  # noqa: E731
    if whole(piece):
        return piece.hull()
    mesh = piece.to_mesh()
    corners = np.asarray(mesh.vert_properties, dtype=float)[:, :3][np.asarray(mesh.tri_verts)]
    across = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    area, layers = np.linalg.norm(across, axis=1), []
    for axis, way in enumerate(np.eye(3)):
        flat = np.abs(across[:, axis]) > 0.999 * area
        at, of = np.unique(corners[flat][:, 0, axis].round(2), return_inverse=True)
        ends = np.sort(at[np.argsort(-np.bincount(of, area[flat], minlength=len(at)))[:6]])
        for low, high in zip(ends, ends[1:]):
            layer = piece.trim_by_plane(tuple(way), float(low)).trim_by_plane(tuple(-way), -float(high))
            layers += [one for one in layer.decompose() if one.volume() > 0]
    best = max((one for one in layers if whole(one)), key=lambda one: one.volume(), default=None)
    return best and best.hull()


class _Room(way_in.Room):
    """`way_in`'s, where a bit of overlap is as thick as it is on average: what stands in a wide film may be missed, and then nothing is told."""

    def _thick(self, one):
        return min(float(np.ptp(np.reshape(one.bounding_box(), (2, 3)), axis=0).min()), 2 * one.volume() / one.surface_area())


def _comes_out(search, i, solids, seen, rest, sides, stop, work):
    """(whether it does, how much work that was), or TimeoutError when that is more than `work`. Nothing gives on the way: sideways, a board that
    is a millimeter in a wall would go on through it."""
    import manifold3d

    from .assembly import Interrupted

    def go_on():
        if stop():
            raise Interrupted

    others = [j for j in rest if j != i]
    token = way_in.STOP.set(go_on)
    try:
        gives = float(seen.most[i, others].min())
        if search is _corner and _walled_in(solids[i], [solids[j] for j in others], gives):
            return False, 0.0
        room = _Room(solids[i], manifold3d.Manifold.batch_boolean([solids[j] for j in others], manifold3d.OpType.Add), until=work, most=min(TIGHT, gives))
        return search(room, seen, i, others, sides), room.looks
    finally:
        way_in.STOP.reset(token)


def _corner(room, seen, i, others, sides):
    """From place to place along the sides, each place once and the ones with the fewest bends first, until it comes off straight from one. So it ends
    when it has been everywhere."""
    step, been, count = max(room.size / 24, 1.0), [shadows.HOME], itertools.count()
    ways = [way for way in seen.ways[sides] if all(way @ slant < 0.999 for slant in way_in.BALL[6:])]
    todo = [(0, n, shadows.HOME, way) for n, way in zip(count, ways)]  # bends, where from, which way
    last = {}  # {a side: who was in the way there last}, most often still is, a step further
    while todo:
        bends, _, here, way = heapq.heappop(todo)
        far = _gets(room, here, way, step)
        there = here + way * far
        if np.linalg.norm(np.array(been) - there, axis=1).min() < 0.6 * step:
            continue
        been.append(there)
        may = seen.boxes([i] * len(sides), sides, there)[:, others]
        shut = set()
        for known in (True, False):
            asks = [(i, others[n], k) for row, n in np.argwhere(may) if (k := sides[row]) not in shut and (last.get(k) == others[n]) == known]
            room._spend(len(asks) / 8)
            for (_, j, k), hit in zip(asks, seen.blocked(asks, there)):
                if hit:
                    shut.add(k)
                    last[k] = j
        if len(shut) < len(sides):
            return True
        for other in ways:
            heapq.heappush(todo, (bends + (other is not way), next(count), there, other))
    return False


def _gets(room, here, way, far):
    """How far it gets from here, `far` at most. Two looks are so near each other that it jumps past nothing."""
    free = lambda at: room._look(way_in.Pose(way_in.NONE, here + way * at)) <= room.most  # noqa: E731
    stops = np.linspace(0, far, int(np.ceil(far / max(0.4 * float(np.ptp(room.corners @ way)), 0.8))) + 1)[1:]
    if (shut := next((n for n, at in enumerate(stops) if not free(at)), None)) is None:
        return far
    low, high = stops[shut - 1] if shut else 0.0, stops[shut]
    while high - low > way_in.FINE:
        middle = (low + high) / 2
        low, high = (middle, high) if free(middle) else (low, middle)
    return low


def _tilt(room, seen, i, others, sides):
    whole, room.until = room.until, min(room.until, TILTS)
    try:
        return way_in._tilt(room, list(seen.ways[sides])) is not None
    except TimeoutError:
        if room.until == whole:
            raise
        return False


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
