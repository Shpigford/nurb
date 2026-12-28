"""The stand for the first try of something that drives: its wheels hang free over the table while a person sees which way they turn.

It comes out of the finished design and nobody draws it. Four posts reach up to flat places on the underside of what is
printed, one in each corner round where its weight sits, clear of the wheels, and low walls in front and behind keep it from sliding off.
Where there are no four such places there is no stand, and the design is told what is missing: never a stand it could tip off.
"""

import pathlib
import re

import numpy as np

STEP = 1.0  # mm of one spot on the map of the underside
POST, BAR = 10, 10  # mm across a post, and across what joins them
FREE = 6.0  # mm of air under the wheels
THICK = 4.0  # of the frame on the table
CLEAR = 5  # mm beside a wheel that stay free
FLAT = 0.4  # mm that a place may be uneven
TALL = 60.0  # mm a post may be high, before it wobbles
WALL, OVER, GAP = 3, 5.0, 1  # mm: how thick a wall is, how far it reaches over the underside, and its distance from the body
MOST = 400  # mm of a design, in spots
NONE = "nurb found no way to make a stand for its first try. Its underside needs four flat places of 10 x 10 mm, one in each corner round where its weight sits and 5 mm away from the wheels."


def wheels(record):
    """The places of the wheels, (left, right), or None when the design doesn't show one on each side."""
    found = {}
    for called, device in record["devices"].items():
        side = {"left", "right"} & set(called.split("_"))
        if "piece" in device and not device.get("motor") and "wheel" in f"{called} {device['name']}".lower() and len(side) == 1:
            found.setdefault(side.pop(), []).append(device["piece"])
    return (found["left"], found["right"]) if len(found) == 2 else None


LOOKS = re.compile(r"distance|screen|display|oled|camera", re.I)
SWAPPED = "Left and right are the robot's own, and what looks ahead on it shows that they are swapped here: its wheel called left is on its right. Swap the names of both motors and of both wheels, so that wheels.go(1, -1) turns it to its right."


def backward(record, turn):
    """Whether its wheels are named as somebody sees them who stands in front of it. What looks ahead, like a distance sensor or a
    screen, says where the front is. With nothing that looks to a side nobody can tell, and the names count."""
    ahead = np.array([-np.sin(np.radians(turn)), np.cos(np.radians(turn))])
    looks = [np.dot(device["front"][:2], ahead) for device in record["devices"].values() if "front" in device and LOOKS.search(device["name"])]
    return bool(looks) and min(looks) < -0.7 and max(looks) < 0.7


def _below(meshes, low, size):
    """How deep down something is over each spot, in mm, and inf where nothing is."""
    from .raster import _rasterize

    out = np.full((size[1], size[0]), np.inf)
    for points, faces in meshes:
        depth, _ = _rasterize((points[:, :2] - low) / STEP, -points[:, 2], faces, np.ones(len(faces), dtype=bool), size[0], size[1])
        out = np.minimum(out, -depth)
        # A rib can be thinner than a spot and lie between two of them. Its edges can't.
        ends = np.unique(np.sort(faces[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2), axis=1), axis=0)
        a, b = points[ends[:, 0]], points[ends[:, 1]]
        many = np.ceil(np.linalg.norm((b - a)[:, :2], axis=1) / STEP * 2).astype(int) + 1
        which = np.repeat(np.arange(len(ends)), many)
        along = (np.arange(len(which)) - np.repeat(np.cumsum(many) - many, many)) / np.maximum(many - 1, 1)[which]
        spots = a[which] + (b - a)[which] * along[:, None]
        for part, deep in ((spots, spots[:, 2]), (a, np.minimum(a[:, 2], b[:, 2]))):  # an edge that stands up counts with its lower end
            at = np.clip(((part[:, :2] - low) / STEP).astype(int), 0, np.array(size) - 1)
            keep = np.ones(len(part), dtype=bool) if part is spots else np.linalg.norm((b - a)[:, :2], axis=1) < STEP / 2
            np.minimum.at(out, (at[keep, 1], at[keep, 0]), deep[keep])
    return out


def _spans(spots, side):
    """What `spots` add up to over a square of `side` with each spot as its first corner."""
    total = np.pad(np.cumsum(np.cumsum(spots.astype(float), axis=0), axis=1), ((1, 0), (1, 0)))
    return total[side:, side:] - total[:-side, side:] - total[side:, :-side] + total[:-side, :-side]


def lay(pieces, left, right, weight):
    """{"boxes": [[x0, y0, z0, x1, y1, z1]], "turn": degrees} for these pieces where they stand, or None.

    `pieces` is {place: (points, faces, whether it is printed)}, `left` and `right` the places of the wheels, and
    `weight` the point where its weight sits. The boxes are in a
    frame turned by `turn` about the z axis, in which the left wheel is at -x and it looks along y."""
    from scipy.ndimage import maximum_filter, minimum_filter

    middle = lambda places: np.mean([pieces[p][0].min(axis=0) + np.ptp(pieces[p][0], axis=0) / 2 for p in places], axis=0)  # noqa: E731
    axle = (middle(right) - middle(left))[:2]
    if np.linalg.norm(axle) < 10:
        return None
    turn = float(np.arctan2(axle[1], axle[0]))
    c, s = np.cos(turn), np.sin(turn)
    turned = {p: (np.column_stack([points[:, 0] * c + points[:, 1] * s, points[:, 1] * c - points[:, 0] * s, points[:, 2]]), faces, prints) for p, (points, faces, prints) in pieces.items()}
    rolls = {*left, *right}
    table = min(turned[p][0][:, 2].min() for p in rolls)
    every = np.concatenate([points for points, _, _ in turned.values()])
    edge = POST + WALL + 2 * GAP
    low = np.floor(every[:, :2].min(axis=0)) - edge
    size = [int(v) for v in np.ceil(every[:, :2].max(axis=0)) + edge - low]
    if max(size) > MOST:
        return None
    map_of = lambda some: _below([(points, faces) for points, faces, _ in some], low, size)  # noqa: E731
    printed = map_of([it for p, it in turned.items() if it[2] and p not in rolls])
    body = map_of([it for p, it in turned.items() if p not in rolls])
    near = maximum_filter(np.isfinite(map_of([turned[p] for p in rolls])), 2 * CLEAR + 1)
    holds = np.isfinite(printed) & (printed <= body + 0.05) & ~near
    if not holds.any():
        return None
    flat = np.where(holds, printed, 0)
    # A square whose spots all hold, at one height.
    whole = _spans(holds, POST) >= POST * POST - 0.5
    pick = lambda how: how(flat, POST, origin=-(POST // 2))[: whole.shape[0], : whole.shape[1]]  # noqa: E731
    top = pick(minimum_filter)
    good = whole & (pick(maximum_filter) - top <= FLAT) & (top - table > THICK - FREE) & (top - table < TALL)
    rows, cols = np.nonzero(np.isfinite(body))
    centre = (np.array([weight[0] * c + weight[1] * s, weight[1] * c - weight[0] * s]) - low) / STEP
    ys, xs = np.nonzero(good)
    away = np.column_stack([xs, ys]) + POST / 2 - centre
    reach = np.maximum(np.array([np.ptp(cols), np.ptp(rows)]) / 2, 1)
    posts = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            far = np.minimum(away[:, 0] * sx / reach[0], away[:, 1] * sy / reach[1])
            if not len(far) or far.max() < 0.2:
                return None
            n = int(np.argmax(far + 0.01 * np.abs(away / reach).sum(axis=1)))
            posts.append((int(xs[n]), int(ys[n]), float(top[ys[n], xs[n]])))
    bottom = float(table - FREE - THICK)
    x0, x1 = min(p[0] for p in posts), max(p[0] for p in posts) + POST
    y0, y1 = min(p[1] for p in posts), max(p[1] for p in posts) + POST
    boxes = [[x, y, bottom, x + POST, y + POST, high] for x, y, high in posts]
    # The walls: in front of and behind the middle, where nothing of it stands out further up.
    for ahead in (False, True):
        for at in sorted(range(x0, x1 - POST + 1), key=lambda x: abs(x + POST / 2 - centre[0])):
            strip = np.isfinite(body[:, at : at + POST]).any(axis=1).nonzero()[0]
            if not len(strip) or near[:, at : at + POST].any():
                continue
            out = strip[-1] + 1 + GAP if ahead else strip[0] - GAP - WALL
            last = body[max(0, strip[-1] - 3) : strip[-1] + 1, at : at + POST] if ahead else body[strip[0] : strip[0] + 4, at : at + POST]
            high = float(np.min(last))
            if high - table < TALL:
                boxes.append([at, int(out), bottom, at + POST, int(out) + WALL, high + OVER])
                y0, y1 = min(y0, int(out)), max(y1, int(out) + WALL)
                break
    # A frame on the table under all of them, with bars where a post stands inside of it.
    lies = bottom + THICK
    boxes += [[x0, y0, bottom, x0 + BAR, y1, lies], [x1 - BAR, y0, bottom, x1, y1, lies], [x0, y0, bottom, x1, y0 + BAR, lies], [x0, y1 - BAR, bottom, x1, y1, lies]]
    boxes += [[x0, y, bottom, x1, y + POST, lies] for y in {p[1] for p in posts} - {y0, y1 - BAR}]
    place = lambda b: [b[0] + low[0], b[1] + low[1], b[2], b[3] + low[0], b[4] + low[1], b[5]]  # noqa: E731
    return {"boxes": [[round(float(v), 2) for v in place(b)] for b in boxes], "turn": round(float(np.degrees(turn)), 3)}


def solid(stand):
    """It as one piece, where the design would stand on it."""
    from build123d import Align, Box, Pos, Rot

    out = None
    for x0, y0, z0, x1, y1, z1 in stand["boxes"]:
        box = Pos(x0, y0, z0) * Box(x1 - x0, y1 - y0, z1 - z0, align=Align.MIN)
        out = box if out is None else out + box
    out = Rot(0, 0, stand["turn"]) * out.clean()
    out.label = "Stand"
    return out


def clean(it, need, number):
    """The stand of a record that part code wrote: numbers, and nothing else."""
    need(isinstance(it, dict) and isinstance(it.get("boxes"), list) and 4 < len(it["boxes"]) <= 20)
    need(all(isinstance(box, (list, tuple)) and len(box) == 6 for box in it["boxes"]))
    signed = lambda v: (need(isinstance(v, (int, float)) and not isinstance(v, bool)), -number(-v, 1e4) if v < 0 else number(v, 1e4))[1]  # noqa: E731
    boxes = [[signed(v) for v in box] for box in it["boxes"]]
    need(all(a < b for box in boxes for a, b in zip(box, box[3:])))
    return {"boxes": boxes, "turn": signed(it.get("turn")), **({"swapped": True} if it.get("swapped") is True else {})}


def of(shape):
    """Give an assembly that drives its stand: in its record, and as the first thing it prints."""
    from . import making, moving, standing
    from .assembly import PrintInstance
    from .builder import _triangulate, printed_parts

    scene = shape._nurb_scene
    record = scene.circuit
    if not moving.OPEN or not any(pin["does"] == "bridge" for device in record["devices"].values() for pin in device["pins"].values()):
        return
    if (rolls := wheels(record)) is None:
        return
    pieces, weighs = {}, []
    for place, _, leaf in printed_parts(shape):
        points, faces, _ = _triangulate(leaf, 0.1)
        if len(points):
            pieces[place] = np.asarray(points, dtype=float), np.asarray(faces, dtype=np.int64), making.of(leaf) is None
            weighs.append((*pieces[place][:2], getattr(leaf, "label", "") or "", making.of(leaf)))
    if not all(place in pieces for side in rolls for place in side) or (stand := lay(pieces, *rolls, standing.middle(weighs))) is None:
        return
    record["stand"] = {**stand, **({"swapped": True} if backward(record, stand["turn"]) else {})}
    scene.stand = PrintInstance(str(pathlib.Path(scene.uses[0]).with_name("Stand.py") if scene.uses else "Stand.py"), solid=solid(stand))
