"""Does it stand? Where the weight of a design sits, over what it stands on, and in every position it moves through.

nurb rarely knows what a thing weighs to the gram, so every piece has the least and the most it can weigh, and there is a
finding only when the thing tips over with all of them. That is one sum for each edge it could go over: a piece helps to
hold it or to tip it, and the best case for the design takes the heavy end of the first and the light end of the second.

How a thing stands is the harder question. nurb speaks only where the design says it: something under it that is called a
table or a floor, feet or wheels on the ground, or a name like "lamp" or "bookend". What hangs, leans on something, is
taped or screwed on, or is a piece of another design gets nothing. A false alarm is worse than a missed one.
"""

import math
import re
from dataclasses import dataclass, replace

import numpy as np

from . import making

LIGHT = 6.0  # degrees. A thing that goes over at less gives way to a push at its top of a tenth of its own weight
SURE = 1.0  # degrees past the balance, before nurb says that it goes over by itself
TALL = 100.0  # mm; lower than this, nobody minds that a push tips it
GROUND = 1.0  # mm above the ground that still count as on it: soft feet, and the round of a wheel
TOUCH = 1.0  # mm between two pieces that hold each other, with the clearance of a hinge
POSES = 24  # positions looked at along one motion, both ends among them

# In g/cm3, the least and the most.
WOOD, STEEL = (0.4, 0.8), (7.6, 8.0)
MATERIALS = (
    (re.compile(r"\b(mdf|hdf|hardboard|particle|chipboard|osb|melamine)\b", re.I), (0.6, 0.95)),
    (re.compile(r"\b(acrylic|plexiglass|perspex|polycarbonate|abs|pvc|hdpe)\b", re.I), (0.9, 1.45)),
    (re.compile(r"\b(stainless|steel|iron)\b", re.I), STEEL),
    (re.compile(r"\baluminu?m\b", re.I), (2.6, 2.9)),
    (re.compile(r"\b(brass|copper|bronze)\b", re.I), (8.3, 9.0)),
    (re.compile(r"\b(glass|stone|slate|marble|granite|concrete)\b", re.I), (2.2, 3.0)),
)
METAL = re.compile(r"\b(screw|bolt|nut|washer|nail|threaded rod|steel)s?\b", re.I)
BOUGHT = (0.2, 4.0)  # a thing from a shop, as it is drawn, when nurb knows nothing else of it
SHOWN = (0.0, 3.0)  # what only lies on a design. It can be empty, or not there at all
# What makers say, in grams, with room for another make of the same thing. Each is the whole thing, however it is drawn.
WEIGHS = (
    (re.compile(r"\bholder for 4 AA\b", re.I), (30, 160)),  # empty 1.2 oz: pololu.com/product/1159/specs. Its cells can be a row of their own
    (re.compile(r"\bholder for 3 AA\b", re.I), (20, 125)),
    (re.compile(r"\bAA (cell|batter(y|ies))$", re.I), (15, 31)),  # 23.0: Energizer E91. Lithium is lighter, rechargeable heavier
    (re.compile(r"\bAAA (cell|batter(y|ies))$", re.I), (7, 14)),  # 11.5: Energizer E92
    (re.compile(r"\bmicro servo\b", re.I), (8, 16)),  # 9: adafruit.com/product/169
    (re.compile(r"\bTT motor\b", re.I), (27, 35)),  # 30.6: adafruit.com/product/3777
)

# What stands by itself on the same ground as the design, when it is drawn beside it.
BESIDE = re.compile(r"\b(pot|glass|saucer|jar|bowl|mug|cup|bottle|vase|can)$", re.I)
PLACE = re.compile(r"\b(floor|ground|table|tabletop|desk|counter|countertop|nightstand|workbench|windowsill|sideboard|shelf)$", re.I)
FEET = re.compile(r"\b(foot|feet|caster|castor|wheel|leg)s?$", re.I)
STANDS = re.compile(r"\b(lamp|stand|bookend|vase|stool|bench|chair|table|bookcase|bookshelf|cabinet|dresser|planter|easel|robot|cart|trolley|statue|figurine|trophy|cup)s?$", re.I)
# In the design's own name or in the name of what is drawn around it: it hangs there or is held by it.
HELD = re.compile(
    r"\b(walls?|ceiling|studs?|joists?|posts?|pole|railing|fence|pegboard|door|fridge|freezer|monitor|hang(s|er|ing)?|hooks?|pendant|mount(s|ed|ing)?|clip|clamp|clamped|under)\b", re.I)
# In the name of one of its pieces: that piece holds it. A cabinet's own door and a stool's rail don't.
HOLDS = re.compile(
    r"\b(wall (screw|anchor|plug|bracket|strap)s?|stakes?|spikes?|anchors?|french cleat|anti-tip|z-clip|clamps?"
    r"|into (the |your |a )?(wall|studs?|desk|table|floor|counter|shelf|ground))\b", re.I)
# What holds it only where it touches what is around it: tape between a board and its lid doesn't.
STICKS = re.compile(r"\b(tape|velcro|(mounting|adhesive|sticky) (strip|pad|square)s?|suction|magnets?)\b", re.I)
# It lies where it likes, weighs little and holds nothing. Only what the thing is: a load cell with 4 wires is none.
LIMP = re.compile(r"^[^,(]*?\b(cable|cord|wire|tube|tubing|hose|string|strap|chain|fabric|cloth)s? *($|[,(]| with\b)", re.I)
HANGS = ("wall_screw", "strip")
SIDES = (("front", (0, -1)), ("right", (1, 0)), ("back", (0, 1)), ("left", (-1, 0)))


@dataclass(frozen=True)
class Piece:
    """One piece of a design: its number among what the assembly places, its corners, and what it weighs as
    (places, least, most), in grams. The box and the solid stay where the design was drawn."""

    index: int
    name: str
    box: np.ndarray
    solid: object  # for what it touches
    points: np.ndarray
    loads: tuple
    likely: np.ndarray = None  # what each of those loads weighs in an ordinary print, for a pull that is only a guess itself

    def moved(self, matrix):
        turn, by = matrix[:3, :3], matrix[:3, 3]
        at, least, most = self.loads
        return replace(self, points=self.points @ turn.T + by, loads=(at @ turn.T + by, least, most))


# How hard it pushes or pulls where it leaves: 0.5 N, in g. No maker says how stiff such a cable is, so this is nurb's estimate. One that
# droops over about 15 cm by its own weight takes 0.2 N to bend out of its way, and the rest is a light tug.
PULLS = 51.0
SPARE = 100.0  # mm of it that hang in the air besides its way down
INFILL = 0.25  # of what is inside the walls of an ordinary print


def findings(shape, name, root=None, material=None):
    """What to tell the agent about a build: at most one thing for each part of it that stands by itself."""
    from .checks import FAIL, WARN, Finding

    out = []
    for told in look(shape, name, root, material):
        if "cable" in told:
            up, deep = told["cable"]
            way = {"front": "forward", "back": "backward"}.get(told["side"], f"to the {told['side']}")
            plain = f"With the cable plugged in, it tips over {way}. The cable leaves {up:.0f} mm up, and the foot is only {deep:.0f} mm {'deep' if way.endswith('ward') else 'wide'}"
            out.append(Finding(
                "standing", FAIL,
                f"{plain}. nurb counts an ordinary print and a cable that pushes or pulls with 0.5 N. In this order: let the cable leave low at the back, with the board turned so that its port looks down (the picture is turned in the program), "
                "or lead it down inside or in a channel at the back to a clip near the foot, so that the pull ends there. A plug with an angle helps. A wider foot or a weight come last",
                value=round(up, 1), plain=plain,
            ))
            continue
        side = f" toward the {told['side']}" if told["side"] else ""  # a round foot has none
        when = f"With {told['moving']}, " if told["moving"] else ""
        if told["alone"]:
            plain = f"{when}{'it' if when else 'It'} tips over{side}{'' if when else ' as it stands'}"
        else:
            plain = f"{when}{'a' if when else 'A'} light push at the top tips it over{side}"
        helps = f"A wider foot{' on that side' if side else ''}, the heavy parts lower, or a screw to the wall helps"
        out.append(Finding(
            "standing", WARN,
            f"{plain}. nurb counted every piece at the weight that helps most. {helps}. Fix it, or say it to the person in one sentence and without a number",
            plain=f"{plain}. {helps}",
        ))
    return out


def look(shape, name, root=None, material=None):
    """[{side, alone, moving, lean}] for what tips over: `alone` by itself, or at a light push, and `moving` is the name of
    what has moved then, and how far."""
    scene = getattr(shape, "_nurb_scene", None)
    title = re.sub(r"[_\s]+", " ", name)
    named = bool(STANDS.search(title)) and not HELD.search(title)
    if HELD.search(title) or getattr(shape, "_nurb_pegboards", None) or scene is None and (not named or _used(name, root)):
        return []
    shown = [(getattr(one, "label", "") or "", one) for one in (scene.obstacles if scene else getattr(shape, "_nurb_shown", None) or ())]
    shown = [(label, one) for label, one in shown if not LIMP.search(label)]
    if any(HELD.search(label) for label, _ in shown):
        return []
    from . import builder

    solids = list(builder.printed_parts(shape)) if scene else [("0", name, shape)]
    names = [mark.name if (mark := making.of(solid)) else (called or "").replace("_", " ") for _, called, solid in solids]
    if any(HOLDS.search(one) for one in names) or any(getattr(solid, "_nurb_pegboards", None) for *_, solid in solids):
        return []
    if not (named or any(PLACE.search(label) or BESIDE.search(label) for label, _ in shown) or any(map(FEET.search, names))):
        return []
    hardware = builder._hardware_by_piece(shape)
    if any(spec["kind"] in HANGS for _, spec, _ in hardware):
        return []
    pieces = [_piece(place, called, solid, [(spec, at) for piece, spec, at in hardware if piece == place or not scene], material) for (place, _, solid), called in zip(solids, names) if not LIMP.search(called)]
    count = len(scene.hinges) + len(scene.statics) if scene else 1
    around = [(label, _piece(str(count + k), label, one, (), None, SHOWN)) for k, (label, one) in enumerate(shown)]
    out = []
    for group in _groups(pieces, [thing for _, thing in around]) or ():
        ground = _ground(group, around, named and len(group) * 2 > len(pieces))
        if ground is None:
            continue
        low, places = ground
        if any(STICKS.search(p.name) and (p.box[0][2] < low + GROUND or _near(p, [thing for _, thing in around])) for p in group):
            continue
        whole = group + [thing for _, thing in around if thing not in places and _near(thing, group)]
        if any(thing.box[0][2] < low + GROUND for thing in whole[len(group):]):
            continue  # it leans on that, or that stands in it
        high = np.concatenate([p.points for p in group])[:, 2].max() - low
        if (told := _tips(whole, low, high)) or (told := _moving(whole, low, high, scene.tracks if scene else ())) or (told := _pulled(group, low, leaves(shape, group))):
            out.append(told)
    return out


def _used(name, root):
    """Is this a piece of another design of the project? Then it stands on its own only on the printer."""
    files = (root / "parts").glob("*.py") if root else ()
    return any(re.search(rf"[\"']{re.escape(name)}[\"']", file.read_text(encoding="utf-8", errors="replace")) for file in files if file.stem != name)


def _piece(place, name, solid, hardware, material, dense=None):
    from .builder import to_mesh
    from .holes import hardware_solid
    from .objects import Scan

    mesh = solid.mesh if isinstance(solid, Scan) else to_mesh(solid, 0.1)
    points = np.asarray(mesh.vertices, dtype=float)
    loads = _loads(mesh, name, making.of(solid), material, dense)
    for spec, at in hardware:
        metal = to_mesh(at * hardware_solid(spec), 0.1)
        weighs = BOUGHT if spec["kind"] in ("board", "bulb", "lamp_socket", "lamp_puck", "oring", "nfc_tag", "bumper") else STEEL
        loads.append((metal.center_mass, *(abs(metal.volume) / 1000 * d for d in weighs)))
    at, least, most = zip(*loads)
    likely = np.array(most, dtype=float)
    if making.of(solid) is None and dense is None:
        likely[2] *= INFILL  # its inside: see `_loads`
    return Piece(int(place.split(".")[0]), name, mesh.bounds, _solid(mesh), points, (np.array(at, dtype=float), np.array(least), np.array(most)), likely)


def _loads(mesh, name, mark, material, dense):
    volume, middle = abs(mesh.volume) / 1000, mesh.center_mass
    if mark is None and dense is None:
        from .engine_run import DENSITY

        # The walls, which every print has, and what is inside them: next to nothing, or all of it plastic.
        plastic = DENSITY.get(material or "pla", 1.24)
        thin, thick = (min(volume, mesh.area * lines * 0.36 / 1000) for lines in (2, 4))
        return [(mesh.centroid, thin * plastic, thin * plastic), (mesh.centroid, 0.0, (thick - thin) * plastic), (middle, 0.05 * (volume - thick) * plastic, (volume - thick) * plastic)]
    if mark is not None and mark.how == "bought":
        if whole := next((grams for words, grams in WEIGHS if words.search(re.split(r"[,(]", name)[0].strip())), None):
            return [(middle, *map(float, whole))]
        dense = STEEL if METAL.search(name) else BOUGHT
    elif mark is not None:
        dense = next((it for words, it in MATERIALS if words.search(mark.material or "")), WOOD)
    return [(middle, volume * dense[0], volume * dense[1])]


def middle(pieces):
    """Where the weight of [(points, faces, name, mark)] sits, with each piece halfway between the least and the most it can weigh."""
    import trimesh

    loads = [load for points, faces, name, mark in pieces for load in _loads(trimesh.Trimesh(points, faces, process=False), name, mark, None, None)]
    weighs = np.array([(least + most) / 2 for _, least, most in loads])
    return weighs @ np.array([at for at, _, _ in loads]) / weighs.sum()


def _solid(mesh):
    import manifold3d
    import trimesh

    whole = trimesh.Trimesh(mesh.vertices, mesh.faces, process=False)
    whole.merge_vertices(digits_vertex=3)
    return manifold3d.Manifold(manifold3d.Mesh(vert_properties=np.asarray(whole.vertices, dtype=np.float32), tri_verts=np.asarray(whole.faces, dtype=np.uint32)))


def _near(one, others):
    """Does it touch any of these? One whose shape doesn't close touches whatever its box does."""
    return any(
        (one.box[0] < other.box[1] + TOUCH).all() and (one.box[1] > other.box[0] - TOUCH).all()
        and (one.solid.is_empty() or other.solid.is_empty() or one.solid.min_gap(other.solid, TOUCH * 2) < TOUCH)
        for other in others
    )


def _groups(pieces, things):
    """The pieces that hold each other, so a clip on a pot and the box beside it are two things. What touches nothing goes
    with the one thing it is inside of, and what lies or hangs on something that is only shown, like a lid on a glass, is left
    out. None when there is a piece nobody can place."""
    groups = []
    for piece in pieces:
        mine = [group for group in groups if _near(piece, group)]
        groups = [group for group in groups if not any(group is one for one in mine)] + [[piece, *(p for group in mine for p in group)]]
    if len(groups) == 1:
        return groups
    span = lambda group: (np.min([p.box[0] for p in group], axis=0), np.max([p.box[1] for p in group], axis=0))  # noqa: E731
    low = min(span(group)[0][2] for group in groups)
    down = [group for group in groups if span(group)[0][2] < low + GROUND]
    for group in groups:
        if any(group is one for one in down):
            continue
        if any(_near(thing, group) for thing in things):
            continue
        middle = np.mean(span(group), axis=0)
        around = [one for one in down if (span(one)[0] - TOUCH < middle).all() and (span(one)[1] + TOUCH > middle).all()]
        if len(around) != 1:
            return None
        around[0].extend(group)
    return down


def _ground(group, around, named):
    """(how high the ground is, the places it is), or None when nothing says that this stands."""
    points = np.concatenate([p.points for p in group])
    low = points[:, 2].min()
    under = [thing for label, thing in around if PLACE.search(label)]
    if under:
        (x0, y0), (x1, y1) = points[:, :2].min(axis=0), points[:, :2].max(axis=0)
        on = [thing for thing in under if abs(thing.points[:, 2].max() - low) < 1.5 and (thing.points[:, 0].max() > x0) and (thing.points[:, 0].min() < x1) and (thing.points[:, 1].max() > y0) and (thing.points[:, 1].min() < y1)]
        return (low, on) if on else None
    beside = any(BESIDE.search(label) and abs(thing.box[0][2] - low) < 1.5 for label, thing in around)
    feet = beside or any(FEET.search(p.name) and p.points[:, 2].min() < low + GROUND for p in group)
    return (low, []) if named or feet else None


def lean(pieces, low):
    """[(degrees, the way)], the least first: how far it can lean over each edge before it goes, with the weights that hold
    it best. Below 0 it goes by itself. None when it stands on a point or a line."""
    from scipy.spatial import ConvexHull, QhullError

    every = np.concatenate([p.points for p in pieces])
    feet = every[every[:, 2] < low + GROUND][:, :2]
    try:
        hull = feet[ConvexHull(feet).vertices]
    except (QhullError, ValueError):
        return None
    at, least, most = (np.concatenate([p.loads[k] for p in pieces]) for k in range(3))
    out = []
    for a, b in zip(hull, np.roll(hull, -1, axis=0)):
        way = np.array([b[1] - a[1], a[0] - b[0]]) / np.linalg.norm(b - a)
        inside, up = a @ way - at[:, :2] @ way, at[:, 2] - low
        under, over = -80.0, 80.0
        for _ in range(14):
            middle = (under + over) / 2
            holds = inside - math.tan(math.radians(middle)) * up
            under, over = (middle, over) if np.where(holds > 0, most, least) @ holds > 0 else (under, middle)
        out.append((under, way))
    return sorted(out, key=lambda edge: edge[0])


def _tips(pieces, low, high, moving=None):
    found = lean(pieces, low)
    if found is None or not (found[0][0] < -SURE or found[0][0] < LIGHT and high > TALL):
        return None
    degrees, way = found[0]
    anywhere = any(way @ other < -0.7 and also < degrees + 2 for also, other in found)
    return {"side": None if anywhere else max(SIDES, key=lambda side: np.dot(side[1], way))[0], "alone": degrees < -SURE, "moving": moving, "lean": round(degrees, 1)}


def leaves(shape, group):
    """Where the cables that feed this design leave it: [point]. Along the cable it draws, or else straight out of the board's port, when
    that way is open."""
    from . import builder, cords

    record = getattr(getattr(shape, "_nurb_scene", None), "circuit", None)
    if not record:
        return []
    low, high = np.min([p.box[0] for p in group], axis=0) - 1, np.max([p.box[1] for p in group], axis=0) + 1
    inside = lambda points: ((points > low) & (points < high)).all(axis=-1)  # noqa: E731
    drawn, out = {(row["from"], row["pin"]): row for row in record.get("cords", ())}, []
    solids = {place: solid for place, _, solid in builder.printed_parts(shape)}
    for device, pin in plugged(record):
        kind = record["devices"][device]
        if row := drawn.get((device, pin)):
            points = np.array(row["points"])
            if inside(points[0]) and not inside(points).all():
                first = int(np.argmin(inside(points)))
                out.append(points[_gripped(points, first, row["r"], group)])
        elif (found := cords.port(solids.get(kind["piece"]), kind, pin)) and inside(found[0]):
            at, way, _ = found
            far = np.where(way > 0, high - at, at - low)[np.abs(way) > 0.5].min()
            if _open(at, way, far, group):  # else it turns somewhere inside, and nobody said where it comes out
                out.append(at + way * far)
    return out


def _open(at, way, far, group):
    import manifold3d

    steps = [manifold3d.Manifold.cube((1.0,) * 3, True).translate(tuple(map(float, at + way * mm))) for mm in np.arange(2.0, far, 1.5)]
    return not steps or not any((manifold3d.Manifold.compose(steps) ^ p.solid).volume() > 0 for p in group)


def _gripped(points, first, r, group):
    """The last place along a cable, from where it leaves on, that a clip or a tight slot holds it at: one with the design on
    three sides of it or more. `first` when there is none, because an opening alone holds nothing."""
    import manifold3d

    for n in range(len(points) - 2, first, -1):
        way = points[n + 1] - points[n - 1]
        way = way / np.linalg.norm(way)
        side = np.cross(way, (1, 0, 0) if abs(way[0]) < 0.7 else (0, 0, 1))
        side /= np.linalg.norm(side)
        across = np.cross(way, side)
        near = [p.solid for p in group if (points[n] > p.box[0] - r - 1).all() and (points[n] < p.box[1] + r + 1).all()]
        spots = [manifold3d.Manifold.cube((0.3,) * 3, True).translate(tuple(map(float, points[n] + to * (r + 1)))) for to in (side, -side, across, -across)] if near else []
        if sum(any((solid ^ spot).volume() > 0 for solid in near) for spot in spots) >= 3:
            return n
    return first


def plugged(record):
    """[(device, pin)] of each port that a cable from outside goes into while the thing runs."""
    supplies = {called for called, kind in record["devices"].items() if "piece" not in kind}
    ends = [(one, other) for join in record["joins"] if join["kind"] == "plug" for a, b in join["pairs"] for one, other in ((a, b), (b, a))]
    return list(dict.fromkeys(
        (device, pin) for (power, does), (device, pin) in ends
        if power in supplies and "piece" in record["devices"][device] and record["devices"][power]["pins"][does]["does"] == "supply" and record["devices"][device]["pins"][pin]["does"] == "need"
    ))


def _pulled(pieces, low, exits):
    """Does a cable tip it over that leaves at one of these points and pushes or pulls there, in the worst direction?"""
    from scipy.spatial import ConvexHull, QhullError

    from .cords import WEIGHT

    every = np.concatenate([p.points for p in pieces])
    feet = every[every[:, 2] < low + GROUND][:, :2]
    if not exits:
        return None
    try:
        hull = feet[ConvexHull(feet).vertices]
    except (QhullError, ValueError):
        return None
    at, weighs = np.concatenate([p.loads[0] for p in pieces]), np.concatenate([p.likely for p in pieces])
    worst = None
    for point in exits:
        up = max(0.0, point[2] - low)
        hangs = WEIGHT["usb-micro"] / 1000 * (up + SPARE)  # the others differ by a gram
        for a, b in zip(hull, np.roll(hull, -1, axis=0)):
            way = np.array([b[1] - a[1], a[0] - b[0]]) / np.linalg.norm(b - a)
            holds = weighs @ (a @ way - at[:, :2] @ way) - hangs * (point[:2] @ way - a @ way)
            left = holds - PULLS * up
            if left < 0 and (worst is None or left < worst[0]):
                worst = left, way, up, float(np.ptp(feet @ way))
    if worst is None:
        return None
    _, way, up, deep = worst
    return {"side": max(SIDES, key=lambda side: np.dot(side[1], way))[0], "alone": False, "moving": None, "lean": 0.0, "cable": (up, deep)}


def _moving(pieces, low, high, tracks):
    """The worst of every position the checks went through, one motion at a time."""
    from . import instructions

    worst = None
    for track in tracks:
        mine = [p for p in pieces if p.index in track["pieces"]]
        if track.get("reshapes") or not mine:
            continue
        positions = track["positions"]
        for n in sorted({round(k) for k in np.linspace(0, len(positions) - 1, min(POSES, len(positions)))}):
            if track["states"][n] == "overlap":
                continue
            there = [p.moved(_matrix(track, n, p.index)) if p in mine else p for p in pieces]
            if min(p.points[:, 2].min() for p in there) < low - GROUND:
                continue  # it would reach through the ground, so it stands some other way then
            # A drive has the name of a number, and its pieces have theirs.
            names = {p.name for p in mine if p.name}
            what = f"the {instructions._inside_a_sentence(min(names))}" if len(names) == 1 else "its moving parts" if "matrices" in track else f"the {track['name'].replace('_', ' ')}"
            told = _tips(there, low, high, f"{what} moved {'all the way' if n in (0, len(positions) - 1) else 'partway'}")
            if told and (worst is None or told["lean"] < worst["lean"]):
                worst = told
    return worst


def _matrix(track, n, index):
    if "matrices" in track:
        return np.vstack([np.reshape(track["matrices"][track["pieces"].index(index)][n], (3, 4)), [0, 0, 0, 1]])
    import trimesh

    return trimesh.transformations.rotation_matrix(math.radians(track["positions"][n] - track["at"]), track["axis"], track["origin"])
