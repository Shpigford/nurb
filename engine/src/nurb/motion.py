"""Playback of the sweep that just ran, in GLB piece order and model coordinates.

A track is the positions that were checked and what was found at each, the size of the
whole thing there, the room it passes through on the way, and `marks`: where pieces meet.
"""

import math

import numpy as np

from . import recall, turning
from .assembly import _MESH_EPS, _MESH_TOLERANCE, Interrupted, _matrix, _Meshes
from .inplace import MOVING

# How deep a bump may be and still be pushed past. Snaps catch by 0.3 to 1mm, so anything
# deeper that two pieces share is one of them in the way of the other.
CATCH = 1.5
PASS = 12.0  # and how far the piece travels while it is pushed past, in mm
KISS = 0.02  # mm of overlap that is two faces touching, and the mesh's own error


def _corners(mesh):
    """The points that decide how much room a mesh takes, however it is turned."""
    return np.asarray(mesh.hull().to_mesh().vert_properties, dtype=float)[:, :3]


def _triangles(mesh):
    held = mesh.to_mesh()
    return np.asarray(held.vert_properties, dtype=float)[:, :3][np.asarray(held.tri_verts)]


def _turned(points, origin, axis, degrees):
    origin, axis = np.asarray(origin, dtype=float), np.asarray(axis, dtype=float)
    off = points - origin
    along = np.outer(off @ axis, axis)
    a = math.radians(degrees)
    return origin + along + (off - along) * math.cos(a) + np.cross(axis, off) * math.sin(a)


def _swept(points, origin, axis, lo, hi):
    """(low, high) of everywhere these points pass from `lo` to `hi` degrees, exactly: each runs on a circle,
    so its furthest along an axis is where the circle turns back, or an end of the travel."""
    origin, axis = np.asarray(origin, dtype=float), np.asarray(axis, dtype=float)
    off = points - origin
    along = np.outer(off @ axis, axis)
    c, s = off - along, np.cross(axis, off)
    ends = np.stack([_turned(points, origin, axis, t) for t in (lo, hi)])
    peak, radius, middle = np.degrees(np.arctan2(s, c)), np.hypot(c, s), origin + along

    def passes(at):
        return np.ceil((lo - at) / 360) * 360 + at <= hi

    high = np.where(passes(peak), middle + radius, ends.max(0))
    low = np.where(passes(peak + 180), middle - radius, ends.min(0))
    return low.min(0), high.max(0)


def _span(*boxes):
    lows, highs = zip(*boxes)
    return [round(float(v), 2) for v in np.max(highs, 0) - np.min(lows, 0)]


def _box(points):
    return points.min(0), points.max(0)


def _room(track, points, still, origin, axis):
    """Add the size at each position, and the room the whole travel passes through. `points` are the corners of each piece
    that moves, and `still` of each that doesn't. A shape that does not close has none, and is left out."""
    points, rest = [p for p in points if len(p)], [_box(p) for p in still if len(p)]
    at, positions = track["at"], track["positions"]
    if not points and rest:  # what turns is no part of the size
        return {**track, "sizes": [_span(*rest) for _ in positions], "room": _span(*rest)}
    points = np.concatenate(points or [np.zeros((1, 3))])
    track["sizes"] = [_span(_box(_turned(points, origin, axis, t - at)), *rest) for t in positions]
    track["room"] = _span(_swept(points, origin, axis, positions[0] - at, positions[-1] - at), *rest)
    return track


def thinnest(points, about=None):
    """The thinnest side of these points. `about` is a hinge's (position, direction): the sides then
    run along it, out from it and round it, so the answer is the same whichever way the hinge points."""
    points = np.asarray(points, dtype=float)
    if about is not None:
        axis = np.asarray(about[1], dtype=float)
        out = (points.max(0) + points.min(0)) / 2 - np.asarray(about[0], dtype=float)
        out -= axis * (out @ axis)
        if np.linalg.norm(out) > 1e-6:
            out /= np.linalg.norm(out)
            points = points @ np.column_stack([axis, out, np.cross(axis, out)])
    return float(np.ptp(points, axis=0).min())


def overlap(a, b, about=None):
    """How deep two meshes run into each other and where, or None when they only touch.

    Each place they meet is measured alone, by its thinnest side: two latches at the ends of
    a lid are two shallow bumps and not one wide one."""
    common = a ^ b
    if common.volume() <= _MESH_EPS:
        return None
    found = []
    for piece in common.decompose():
        if piece.volume() > _MESH_EPS:
            where = np.reshape(piece.bounding_box(), (2, 3)).mean(0)
            points = np.asarray(piece.to_mesh().vert_properties)[:, :3]
            found.append((thinnest(points, about), [round(float(v), 2) for v in where]))
    depth, where = max(found, default=(0, None))
    return (depth, where) if depth > KISS else None


def _walk(meet, end, step, stop, short=math.inf):
    """From 0 to `end`, what is met at each position: ([(at, state)], marks).

    Pieces that meet and come clear again within `short` degrees, no deeper than a snap is, are
    a `catch`. Anything else is a jam, and the walk ends there because the piece cannot pass."""
    rows, marks, clear = [], [], 0.0
    if not end:
        return rows, marks
    count = max(1, math.ceil(abs(end) / step - 1e-9))
    # Tenths of a degree, so the position somebody reads is the one that was checked.
    values = list(dict.fromkeys(round(end * k / count, 1) for k in range(1, count + 1)))
    count = len(values)

    def edge(outside, inside, found):
        while abs(outside - inside) > 0.15:
            mid = round((outside + inside) / 2, 1)
            hit = meet(mid)
            outside, inside, found = (outside, mid, hit) if hit else (mid, inside, found)
        return outside, inside, found

    k = 0
    while k < count:
        if stop and stop():
            raise Interrupted
        found = meet(values[k])
        if not found:
            clear = values[k]
            rows.append((clear, "clear"))
            k += 1
            continue
        before, first, met = edge(clear, values[k], found)
        run, worst = [(first, met)], (found[0], values[k], found[1])
        while found and found[0] <= CATCH:
            run.append((values[k], found))
            worst = max(worst, (found[0], values[k], found[1]))
            k += 1
            if k == count or abs(values[k] - first) > short:
                break
            if stop and stop():
                raise Interrupted
            found = meet(values[k])
        if found:
            rows += [(before, "clear"), (first, "overlap")]
            marks.append(dict(kind="jam", at=first, where=met[1], depth=round(worst[0], 2)))
            break
        after, last, _ = edge(values[k], values[k - 1], None)
        rows += [(before, "clear"), *((at, "catch") for at, _ in run), (last, "catch"), (after, "clear")]
        marks.append(dict(kind="catch", at=worst[1], where=worst[2], depth=round(worst[0], 2), span=sorted([first, last])))
        clear = after
    return rows, marks


def swing(shape, stop=None, to_mesh=None):
    """The tracks of a print-in-place part's hinges, each checked over its whole travel.

    `add_hinge` keeps its own knuckles clear, so what this finds is the rest of the two
    bodies: a lid's corner on a wall, a latch pushing past its catch. A body no hinge holds is
    left out, because nobody can say which side it goes with. `to_mesh` is a `_Meshes` that
    has seen these bodies already."""
    import manifold3d

    from build123d import Plane, Vector

    from .snaps import placed_snaps

    joints = getattr(shape, "_nurb_hinges", None) or []
    if not joints:
        return []
    solids, to_mesh, meshes = shape.solids(), to_mesh or _Meshes(), []
    for solid in solids:
        if stop and stop():
            raise Interrupted
        meshes.append(to_mesh(solid))
    place = _matrix(shape)
    snaps = [np.array(tuple(Plane(at).from_local_coords(Vector(*spec["mark"])))) for spec, at in placed_snaps(shape)]
    tracks = []
    for n, joint in enumerate(joints, 1):
        origin = (place @ [*joint["origin"], 1])[:3]
        axis = place[:3, :3] @ np.asarray(joint["axis"], dtype=float)
        lo, hi = joint["through"]
        moving = [meshes[i] for i in joint["moving"]]
        still = [m for i, m in enumerate(meshes) if i not in joint["moving"] and i not in joint["loose"]]
        one, other = (manifold3d.Manifold.batch_boolean(side, manifold3d.OpType.Add) for side in (moving, still))

        def turned(mesh, t):
            points = _turned(np.vstack([np.zeros(3), np.eye(3)]), origin, axis, t)
            return mesh.transform(np.column_stack([(points[1:] - points[0]).T, points[0]]))

        frame = Plane(origin=tuple(origin), z_dir=tuple(axis))
        seen = np.array([tuple(frame.x_dir), tuple(frame.y_dir), tuple(frame.z_dir)]).T
        clear = turning.Clear(turning.meetings(*((_triangles(m) - origin) @ seen for m in (one, other)), lo, hi))

        def meet(t):
            if clear(t):
                return None
            found = overlap(turned(one, t), other, (origin, axis))
            if not found:
                clear.looked(t)
            return found

        points = _corners(one)
        off = points - origin
        radius = np.linalg.norm(off - np.outer(off @ axis, axis), axis=1).max()
        # A step moves the far edge a millimeter, so a latch's bump is not stepped over.
        step = max(min(3.0, math.degrees(1 / radius)), 0.4, (hi - lo) / 400)
        short = math.degrees(PASS / radius)
        down, jams = _walk(meet, lo, step, stop, short)
        up, more = _walk(meet, hi, step, stop, short)
        states = dict([*down, (0.0, "clear"), *up])
        # The knuckles sit a gap apart all the way round, so they are left out of the question
        # of whether anything else comes close, which only the ends of the travel are asked.
        center = manifold3d.Manifold.cylinder(4 * radius, joint["reach"] + MOVING, center=True)
        turn = np.column_stack([tuple(frame.x_dir), tuple(frame.y_dir), tuple(frame.z_dir), tuple(frame.origin)])
        rest = one - center.transform(turn)
        for t in {min(states), max(states)} - {0.0}:
            if states[t] == "clear" and not rest.is_empty() and turned(rest, t).min_gap(other, MOVING) < MOVING - KISS:
                states[t] = "contact"
        marks = [*jams, *more]
        for mark in marks:
            back = _turned(np.array([mark["where"]], dtype=float), origin, axis, -mark["at"])[0]
            if mark["kind"] == "catch" and any(min(np.linalg.norm(s - back), np.linalg.norm(s - mark["where"])) < CATCH + 3 for s in snaps):
                mark["snap"] = True
        positions = sorted(states)
        tracks.append(_room(dict(
            name="hinge" if len(joints) == 1 else f"hinge_{n}", at=0.0, positions=positions, states=[states[t] for t in positions],
            bodies=joint["moving"], pieces=[], origin=[round(float(v), 4) for v in origin], axis=[round(float(v), 6) for v in axis],
            through=[lo, hi], marks=marks, **({"loose": len(joint["loose"])} if joint["loose"] else {}),
        ), [_corners(m) for m in moving if not m.is_empty()], [_corners(m) for m in still if not m.is_empty()], origin, axis))
    return tracks


def said(track):
    """A track in one or two lines, for the agent to read with the measurements."""
    if "room" not in track:
        return []
    lo, hi = track["positions"][0], track["positions"][-1]
    unit = " deg" if "axis" in track else ""
    x, y, z = track["room"]
    lines = [f"  motion  {track['name']} checked from {lo:g} to {hi:g}{unit}, passing through {x:.1f} x {y:.1f} x {z:.1f} mm"]
    if track.get("loose"):
        lines.append(f"      {track['loose']} loose {'body' if track['loose'] == 1 else 'bodies'} left out: no hinge says which side they go with")
    for mark in track.get("marks", []):
        where = ", ".join(f"{v:.1f}" for v in mark["where"])
        lines.append(
            f"      stops at {mark['at']:g}{unit}: the pieces run into each other at ({where})" if mark["kind"] == "jam" else
            f"      pushes past {mark['depth']:.2f} mm at {mark['at']:g}{unit}, at ({where})"
            + ("" if mark.get("snap") else ". Fine for a snap, a fault anywhere else")
        )
    return lines


def samples(joint):
    return sorted({joint.at}
                  | {min(joint.at + i * joint.step, joint.hi) for i in range(1, int((joint.hi - joint.at) / joint.step) + 2)}
                  | {max(joint.at - i * joint.step, joint.lo) for i in range(1, int((joint.at - joint.lo) / joint.step) + 2)})


def _states(joint, walk, hits):
    # A pair close throughout the walk is the joint. Contact at a declared
    # endpoint can be a stop. Neither implies an overlap between samples.
    common = set.intersection(*(set(gaps) for _, gaps in walk)) if len(walk) > 1 else set()
    for at, gaps in walk:
        changing = [gap for pair, gap in gaps.items() if pair not in common]
        if changing:
            state = "touch" if min(changing) < _MESH_TOLERANCE else "near"
            if state == "touch" and at in (joint.lo, joint.hi):
                state = "contact"
        elif gaps:
            state = "contact" if min(gaps.values()) < _MESH_TOLERANCE else "joint"
        else:
            state = "clear"
        yield at, state
    for at in hits:
        yield at, "overlap"


def snap_spots(solids):
    """Where the snaps on these solids click, each as a question: is this spot on it?"""
    from build123d import Plane, Vector

    from .snaps import LAND, placed_snaps

    def on(spec, at):
        frame = Plane(at)
        if spec["kind"] == "ring":
            tall = np.array(tuple(frame.from_local_coords(Vector(0, 0, spec["mark"][2]))))
            # All round the rim the middle of what they share is the middle of the ring.
            return lambda where: np.linalg.norm(np.asarray(where) - tall) < spec["depth"] + CATCH
        mark = np.array(tuple(frame.from_local_coords(Vector(*spec["mark"]))))
        return lambda where: np.linalg.norm(np.asarray(where) - mark) < spec["depth"] + LAND + CATCH

    return [on(spec, at) for s in solids for spec, at in placed_snaps(s)]


def _track(joint, walk, hits, marks=()):
    if not walk and not hits:
        walk = [(at, {}) for at in samples(joint)]
    states = dict(_states(joint, walk, hits))
    states.update((mark["at"], "catch") for mark in marks if mark["kind"] == "catch")
    frames = sorted(states.items())
    return dict(at=joint.at, positions=[at for at, _ in frames], states=[state for _, state in frames], marks=list(marks))


def _own(scene, index, solid):
    """What of a placed solid the size counts: all of it, but for scenery in a smaller assembly and screws in the wall."""
    from .builder import own_of

    return own_of(scene, index, solid)


def hinge_track(index, h, walk=(), hits=(), marks=(), *, scene, meshes):
    beside = len(scene.hinges) + len(scene.statics)
    held = [beside + k for k, o in enumerate(scene.obstacles) if any(o is one for one in h.held)]
    track = dict(_track(h, walk, hits, marks), name=h.name, pieces=[index, *held],
                 origin=list(h.axis.position), axis=list(h.axis.direction), through=[h.lo, h.hi])
    placed = [o.solid for o in scene.hinges] + scene.statics
    still = [meshes.corners(s) for i, solid in enumerate(placed) if i != index for s in _own(scene, i, solid)]
    return _room(track, [meshes.corners(s) for s in _own(scene, index, h.solid)], still, track["origin"], track["axis"])


def _spots(shape):
    """Points that say what a shape looks like: its corners, and the middle of each edge, or a bulge between them would not count."""
    return np.array([[*v] for v in shape.vertices()] + [[*e.position_at(0.5)] for e in shape.edges()], dtype=float).reshape(-1, 3)


def shift(a, b):
    """How `a` moved to become `b`, as a 4x4 matrix, or None when it is another shape by then."""
    (what, here), (other, there) = recall.stands(a.wrapped), recall.stands(b.wrapped)
    delta = there @ np.linalg.inv(here)
    if what == other:
        return delta
    # An inline box can be made anew at every step. A change in shape
    # cannot be played back by placing a copy of the original mesh.
    x, y = _spots(a), _spots(b)
    if len(x) != len(y) or not math.isclose(a.volume, b.volume, rel_tol=1e-6, abs_tol=1e-6) or not math.isclose(a.area, b.area, rel_tol=1e-6, abs_tol=1e-6):
        return None

    def fits(delta):
        return np.allclose(x @ delta[:3, :3].T + delta[:3, 3], y, atol=1e-6, rtol=0)

    if fits(delta):
        return delta
    # Solids joined where they stand, `Pos(0, 0, z) * Box(...) + Cylinder(...)`, are one new shape
    # at every position, with no move of its own to read. Its corners say how far it went.
    if not len(x):
        return None
    delta = np.eye(4)
    delta[:3, 3] = (y - x)[0]
    if fits(delta):
        return delta
    u, size, v = np.linalg.svd((x - x.mean(0)).T @ (y - y.mean(0)))
    if size[1] < 1e-6 * size[0]:  # corners on one line do not say which way round it is
        return None
    delta[:3, :3] = v.T @ np.diag([1, 1, np.sign(np.linalg.det(v.T @ u.T))]) @ u.T
    delta[:3, 3] = y.mean(0) - delta[:3, :3] @ x.mean(0)
    return delta if fits(delta) else None


def drive_track(scene, d, travel, walk, hits, marks=()):
    """(the track, or None when nothing can be shown moving, and what it leaves out in words for the agent)."""
    track = _track(d, walk, hits, marks)
    positions = track["positions"]
    placed = [h.solid for h in scene.hinges] + scene.statics
    indices = {id(s): i for i, s in enumerate(placed + scene.obstacles)}
    own = {len(placed) + k for k in scene.stand_ins()}  # the stand-ins with a mesh of their own
    matrices, pieces, reshaped, words = [], [], {}, []
    for j, original in enumerate(d.rest):
        index, label = indices[id(original)], getattr(original, "label", "") or f"solid {j + 1}"
        moves = []
        for at in positions:
            delta = travel.moved(at, j)
            if delta is None:
                break
            moves.append(delta[:3].round(10).flatten().tolist())
        if len(moves) < len(positions):
            if index < len(placed):
                reshaped[index] = j
            words.append(f"{label} is not the same shape all the way along {d.param}, so Move leaves it as it was built. " + (
                "Its own parts move inside it, so place them here one by one" if getattr(original, "_nurb_scene", None) else
                "If it only moves, make it once and place it with Pos() and Rot()"))
        elif np.allclose(moves, np.eye(4)[:3].flatten(), atol=1e-8):
            continue
        elif index >= len(placed) and index not in own:
            words.append(f"{label} moves for only a short stretch of {d.param}, so Move leaves it where it was built")
        else:
            pieces.append(index)
            matrices.append(moves)
    if not pieces:
        return None, [*words, f"nothing that can be shown moves between {d.param} = {d.lo:g} and {d.hi:g}, so there is no Move"]
    # Keep project snapshots bounded even for an unusually fine sweep.
    if len(positions) * len(pieces) > 4096:
        return None, [*words, f"{len(pieces)} pieces at {len(positions)} positions are more than Move can hold, so there is no Move. Give drive() a larger step"]
    meshes, moved = travel.meshes, dict(zip(pieces, matrices))

    def corners(i, solid):
        # A shape that does not close has no mesh to measure, and is left out.
        found = [points for s in _own(scene, i, solid) if len(points := meshes.corners(s))]
        return np.concatenate(found) if found else None

    still = {i: points for i, solid in enumerate(placed) if (points := corners(i, solid)) is not None}
    fixed = [_box(points) for i, points in still.items() if i not in moved and i not in reshaped]
    boxes = []
    for n, at in enumerate(positions):
        frame = [*fixed, *(_box(still[i] @ np.reshape(moved[i][n], (3, 4))[:, :3].T + np.reshape(moved[i][n], (3, 4))[:, 3]) for i in moved if i in still)]
        frame += [_box(corners(i, d.repose(at)[j])) for i, j in reshaped.items() if i in still]
        boxes.append((np.min([lo for lo, _ in frame], 0), np.max([hi for _, hi in frame], 0)))
    # What changes a printed piece is a size as well as a motion, so the page keeps it as one.
    return dict(track, name=d.param, pieces=pieces, matrices=matrices, through=[d.lo, d.hi],
                sizes=[_span(b) for b in boxes], room=_span(*boxes), **({"reshapes": True} if reshaped else {})), words
