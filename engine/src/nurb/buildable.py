"""Pieces nobody can put together: something inside that no opening lets in, two that hook into each other, or one that hangs in the air.

The finished thing is taken apart, one piece after the other, whichever comes out first. What can be taken apart can be put
together the other way round, so the order nurb's steps have doesn't matter. Only what is left at the end, when nothing comes
out any more, is told. A false alarm sends an agent to repair a design that works, so everything that may give way, screw in or
turn counts as coming out: `step_moves` looks for the real way, much longer, once a page shows it."""

import time

import numpy as np

from . import clashes, making

# mm that may be in the way and still count as coming out: the catch of a snap, a crush rib, a cable clip. For something thin
# it is this share of its thickness, or a circuit board would come through any wall.
GIVES, SHARE = 2.5, 0.6
# And what covers less than this share of the piece, as somebody sees it who pulls it out: catches bend away, a wall covers all of it.
COVERS = 0.05
# s for one design, and pieces. Past that nothing is told.
LONG, MANY = 1.5, 60
TIGHT = 0.4  # mm that may be in the way then
CORNERS, TILTS = 3000, 600  # how much work that may take, in `way_in`'s looks
# mm between two pieces that still touch, like a drawer on its slides, and how near the rest something has to hang to be a mistake
# and not a second thing beside it, like a lid that is shown lifted.
NEAR, BESIDE = 3.0, 10.0


class _Late(Exception):
    pass


def _bends(piece):
    """Does this one give way, screw in, turn in, or only hold the others?"""
    made = piece.made
    return bool((made is not None and made.how in ("cutter", "leather")) or clashes._goes_in(piece)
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
    """The pieces that can't come out of each other, or [] when all do or nurb can't tell in time."""
    from . import way_in

    began = time.monotonic()

    def late():
        if time.monotonic() - began > LONG or (stop and stop()):
            raise _Late

    token = way_in.STOP.set(late)
    try:
        # What may bend comes out by itself, and is in nobody's way.
        return _apart([one for one in pieces if not _bends(one)], {one.place: solids[one.place] for one in pieces if not _bends(one)}, way_in)
    except _Late:
        return []
    finally:
        way_in.STOP.reset(token)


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


def _room(piece, others):
    """`way_in.Room` with a straight move in small looks. Its own exact one can take the kernel minutes for a slanted face with
    many holes, which a build can't wait for. Something thin may be missed here, and then nothing is told."""
    import manifold3d

    from . import way_in

    class Room(way_in.Room):
        def _slides(self, a, b):
            move = b.off - a.off
            long = float(np.linalg.norm(move))
            if long < 1e-6:
                return 1.0, 0.0
            # Less than the thinnest of them is long in that direction: then no two of them jump past each other between two looks.
            along = min(np.ptp(self.corners @ a.turn.T @ (move / long)), *(sizes @ np.abs(move / long)))
            many, deep = int(np.ceil(long / np.clip(0.4 * min(along, thin), 0.8, 15.0))), 0.0
            for n in range(1, many + 1):
                pose = way_in.Pose(a.turn, a.off + move * (n / many))
                if self.outside(pose):
                    continue
                here = self._look(pose)
                if here > self.most and not (self.most > TIGHT and self._little(pose, move / long)):
                    return (n - 1) / many, here
                deep = max(deep, min(here, self.most))
            return 1.0, deep

        def _little(self, pose, way):
            """Is what it runs into here only a catch, for the smaller of the two?"""
            across = lambda one: one.volume() / max(float(np.ptp(np.asarray(one.to_mesh().vert_properties)[:, :3] @ way)), 1e-6)  # noqa: E731
            here = self.at(pose)
            hits = [(one, shared) for one in others if (shared := here ^ one).volume() > 1e-4]
            return all(across(shared) < COVERS * min(across(here), across(one)) for one, shared in hits)

    sizes = np.array([np.ptp(np.reshape(one.bounding_box(), (2, 3)), axis=0) for one in others])
    thin = min(2 * one.volume() / max(one.surface_area(), 1e-9) for one in (piece, *others))
    return Room(piece, manifold3d.Manifold.batch_boolean(others, manifold3d.OpType.Add), most=min(GIVES, SHARE * thin))


def _ways(solid):
    """The sides to try: along the world, its corners, off its own biggest sides, and along the biggest one, as out of a slot."""
    import trimesh

    from . import way_in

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


def _apart(pieces, solids, way_in):
    names, ways = {one.place: one for one in pieces}, {place: _ways(solid) for place, solid in solids.items()}
    boxes = {place: np.reshape(solid.bounding_box(), (2, 3)) for place, solid in solids.items()}
    rest = list(solids)

    def room(place):
        return _room(solids[place], [solids[q] for q in rest if q != place])

    def clear(place):
        """Does one side of the box round it see nothing? That takes no time, and most things are mostly outsides."""
        low, high = boxes[place]
        others = np.array([boxes[q] for q in rest if q != place])
        for axis in range(3):
            beside = np.delete(np.arange(3), axis)
            over = others[((others[:, 0, beside] < high[beside] - 0.5) & (others[:, 1, beside] > low[beside] + 0.5)).all(axis=1)]
            if not len(over) or (over[:, 1, axis] < low[axis] + 0.5).all() or (over[:, 0, axis] > high[axis] - 0.5).all():
                return True
        return False

    while free := next((place for place in rest if len(rest) > 1 and clear(place)), None):
        rest.remove(free)

    def harder(here, sides):
        """Round a corner and at a tilt, each with a fixed amount of work. Nothing gives here: sideways, a board that is a
        millimeter in a wall would go on through it."""
        here.most = min(here.most, TIGHT)
        for search, looks in ((way_in._corner, CORNERS), (way_in._tilt, TILTS)):
            here.until = here.looks + looks
            try:
                if found := search(here, sides):
                    return found
            except TimeoutError:
                continue
        return None

    for look in (way_in._straight, harder):
        again = True
        while again and len(rest) > 1:
            again = False
            # The outermost first: it is the likeliest to come off.
            middle = np.mean([boxes[p] for p in rest], axis=(0, 1))
            for place in sorted(rest, key=lambda p: -np.linalg.norm(boxes[p].mean(axis=0) - middle)):
                if len(rest) < 2:
                    return []
                # Of two, one comes out of the other along the sides of either.
                sides = ways[place] if len(rest) > 2 else [*ways[place], *(-way for q in rest if q != place for way in ways[q])]
                if look(room(place), sides):
                    rest.remove(place)
                    again = True
                    if look is not way_in._straight:
                        break
                elif len(rest) == 2:
                    break  # the other one doesn't come out of it either
    return [names[place] for place in rest] if len(rest) > 1 else []


def findings(shape, stop=None):
    from . import builder
    from .checks import WARN, Finding

    scene = shape._nurb_scene
    # What turns on a hinge or is driven has its own check, and what prints joined was never put together.
    if scene.whole is not None or scene.hinges or scene.drive or builder.in_place(scene):
        return []
    pieces = _pieces(shape)
    solids = _solids(pieces) if 2 <= len(pieces) <= MANY else None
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
