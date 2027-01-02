"""What holds it? Every bought thing in a design is pushed a little in six directions and tipped round three axes, against
everything that is really there, and nurb says how far it gets.

Room for a board is not a seat for it. A board in a pocket with 0.2 mm on each side still falls out when nothing is in front
of it, and one in a short slot has hardly any play at its foot and centimeters at its top. So each thing gets one answer
with all of it: what holds it, where it is open, and how far its loosest corner gets.

A screw, glue, tape or a clip through or on it holds it, and so does a pocket it has to be pressed into. What only lies or
stands somewhere is said with rests(), or is a phone in its stand: that one may be lifted out, and must not fall by itself.
A false alarm is worse than a missed one, so a shape that doesn't close is left alone, and so is what isn't in the design's
own pieces, like a pump in a glass of water.
"""

import copy
import re
from dataclasses import dataclass, field

import numpy as np

from . import making

PLAY = 0.6  # mm one way, before nurb calls it play
BOTH = 1.5  # mm there and back
TIPS = 2.5  # mm at the loosest corner
FAR = 15.0  # mm; from here on it falls out
PRESSED = 0.25  # mm there and back across a pocket that grips what is pushed into it
NEAR = 0.45  # mm between a screw and the hole it goes through
MEETS = 0.4  # mm3 of one thing in another that stop it
INTO = 8.0  # mm3 of a thing in the plastic round it, more than a rounded corner or a press fit
FALLS = 3.0  # mm that a thing which only stands has to move on its way down
LIFTED = 0.3  # mm, so that it doesn't scrape on what it stands on as it goes over
ROOMY = 2.5  # times; the largest of nurb's own gadgets, a fox and a timer with a face, come to 2.2

WAYS = {"left": (-1, 0, 0), "right": (1, 0, 0), "forward": (0, -1, 0), "back": (0, 1, 0), "down": (0, 0, -1), "up": (0, 0, 1)}
SIGNS = {"left": "-X", "right": "+X", "forward": "-Y", "back": "+Y", "down": "-Z", "up": "+Z"}
WHERE = {"left": "on the left", "right": "on the right", "forward": "in front", "back": "behind", "down": "below", "up": "above"}
ENDS = (("left side", "right side"), ("front", "back"), ("bottom", "top"))

# Bought things that need a seat, when they are no device().
THING = re.compile(
    r"\b(boards?|sensors?|screens?|displays?|modules?|arduino|raspberry|pico|clue|feather|esp32|batter(y|ies)|cells?|power bank|battery holder|holder for|pumps?|motors?|servos?"
    r"|fans?|speakers?|buzzers?|microphones?|magnets?|bearings?|cameras?|relays?|chargers?|puck)\b", re.I)
# Bought, drawn, and held by nobody: they bend, or they are what holds.
LIMP = re.compile(r"\b(cables?|cords?|wires?|tubes?|tubing|hoses?|strings?|leads?|jumpers?|fabric|cloth|plugs?|usb|chargers?)\b", re.I)
HOLDS = re.compile(
    r"\b(screws?|bolts?|rivets?|nuts?|standoffs?|spacers?|pins?|nails?|tapes?|glue|velcro|hook-and-loop|adhesive|sticky|strips?|zip ties?|cable ties?|straps?|clips?|clamps?|rubber bands?|epoxy|(mounting|foam) pads?)\b", re.I)
# What stands in a design to be taken out again.
STOOD = re.compile(r"\b(tea lights?|(i|smart|cell)?phones?|i-?pads?|tablets?|kindle|e-?reader|pixel \d+|galaxy s?\d+)\b", re.I)
TURNS = re.compile(r"\b(wheel|propeller|servo (arm|horn))s?\b", re.I)
AIR = re.compile(r"\b(light|beam|glow|view|hand|finger|room|space|air|water|person)\b", re.I)


def rests(piece, why):
    """Say that a bought or shown thing only lies or stands there, and why that is right. Returns the piece.

    why: the reason, for the person: "You lift it out to change its batteries."
    nurb then lets it be lifted out, and still says so when it would fall or tip over by itself. A board, a sensor or a
    battery in a case that somebody picks up needs a seat that holds it, and not this."""
    if not isinstance(why, str) or not why.strip():
        raise ValueError('rests() needs the reason, like rests(phone, "You pick it up all the time.")')
    out = copy.copy(piece)
    out._nurb_rests = " ".join(why.split())[:200]
    return out


@dataclass
class _Piece:
    place: str
    name: str
    solid: object  # a Manifold
    box: np.ndarray
    kind: str  # "thing", "holds", "stood" or "still"
    glued: list = field(default_factory=list)


def findings(shape, name="", root=None):
    """(what is loose, or a case that is too big, {"stays": the names of what nurb found in its place, "unsure": of what it can't tell})."""
    from .checks import FAIL, WARN, Finding
    from .standing import _used

    if _used(name, root):
        return [], {}  # a piece of another design: what holds its boards may be in that one
    title = re.sub(r"[_\W]+", " ", name)
    out, names, pieces = [], {"stays": [], "unsure": []}, _pieces(shape, title)
    for told in look(shape, True, title, pieces):
        if not told["loose"]:
            names["unsure" if told.get("unsure") else "stays"].append(told["name"])
            continue
        plain, message = words(told)
        out.append(Finding("held", FAIL, message, value=told["most"], where=told["where"], plain=plain))
    if (times := roomy(shape, pieces)) > ROOMY:
        plain = f"The case is about {times:.0f} times as big as what is in it needs"
        out.append(Finding("dead_space", WARN, f"{plain}, with room for wires and walls counted. Make it smaller and move the boards together, or leave it when its size has a reason you can name: its shape, a hand, its weight", value=round(times, 1), plain=plain))
    return out, {} if any(f.rule == "held" for f in out) else {how: list(dict.fromkeys(some)) for how, some in names.items() if some}


def roomy(shape, pieces=None):
    """How many times as big a case is as the things in it with 10 mm round them, or 0 when nothing is in one."""
    import manifold3d

    pieces = [piece for piece in (_pieces(shape) if pieces is None else pieces) if not piece.solid.is_empty()]
    own = [p for p in pieces if p.kind == "still" and not p.place.startswith(("shown", "hardware"))]
    inside = lambda case, thing: ((case.box[0] < (at := thing.box.mean(axis=0))) & (case.box[1] > at)).all()  # noqa: E731
    things = [p for p in pieces if p.kind == "thing" and any(inside(case, p) for case in own)]
    case = [p for p in own if any(inside(p, thing) or _gap(p, thing, 2.0) < 2 for thing in things)]
    if not things or len(things) < sum(p.kind == "thing" for p in pieces):
        return 0.0  # something of it hangs outside, and that decides its size too
    size = np.max([p.box[1] for p in things], axis=0) - np.min([p.box[0] for p in things], axis=0)
    hull = manifold3d.Manifold.batch_hull([p.solid for p in case]).volume()
    if sum(p.solid.volume() for p in case) > hull / 2:
        return 0.0  # a solid figure, and what isn't air is no empty space
    return hull / float(np.prod(size + 20))


def look(shape, everything=False, title="", pieces=None):
    """[{name, free: {way: mm}, tips: {end, way, mm} or None, open, holds, falls, most, where}] for what is loose, and with
    `everything` for each thing nurb looked at. `title` is the design's name: in a "phone stand" the thing without a name is
    the phone."""
    pieces = _pieces(shape, title) if pieces is None else pieces
    if not any(piece.kind in ("thing", "stood") for piece in pieces):
        return []
    turned = _closed(shape, pieces)
    joined = _joined(getattr(getattr(shape, "_nurb_scene", None), "circuit", None))
    out, known = [], []
    for group in _groups(pieces, joined):
        told = _look(group, pieces, turned, known)
        if told and (everything or told["loose"]):
            out.append(told)
    return out


def words(told):
    """(for the person, for whoever fixes it)."""
    name, many = told["name"], told["name"].endswith("s") and not told["name"].endswith("ss")
    its, it, s = ("their", "they", "") if many else ("its", "it", "s")
    tips, free = told["tips"], told["free"]
    if told["falls"]:
        plain = f"{_the(name)} can fall by {'themselves' if many else 'itself'}: {told['falls']}"
        return plain, f"{plain}. Give it something to stand on and to lean against, so that its own weight keeps it there"
    slides = [way for way in told["open"] if free[way] > PLAY]
    if tips:
        how = f"{its} {tips['end']} can tip {_mm(tips['mm'])} {_way(tips['way'])}"
    elif slides:
        way = max(slides, key=lambda one: free[one])
        how = f"{it} can fall out {_out(way)}" if free[way] >= FAR else f"{it} can move {_mm(free[way])} {_way(way)}"
    else:
        how = f"{it} can move"
    open_, holds = told["open"], told["holds"]
    plain = f"Nothing holds {_the(name, False)} {_and([WHERE[way] for way in open_])}: {how}" if open_ else f"{_the(name)} wobble{s}: {how}"
    each = ", ".join(f"{way} ({SIGNS[way]}) {'free' if free[way] >= FAR else f'{free[way]:.1f} mm'}" for way in WAYS)
    seat = f"held {_and([WHERE[way] for way in holds])}, open {_and([WHERE[way] for way in open_])}" if holds and open_ else "held on no side" if open_ else "held on every side, with too much play"
    tip = f" Tipped, its {tips['end']} gets {_mm(tips['mm'])} {tips['way']} ({SIGNS[tips['way']]})." if tips else ""
    return plain, (
        f"{plain}. All of it: {seat}. How far it gets: {each}.{tip} Close every open side in one change and leave the held ones as they are. For a board nurb knows take a ready-made holder: snap_frame(), slide_in(), or hold_board() with a snap_cover() behind it. "
        "Else a pocket as deep as the thing, with posts on the lid or cover that end 0.3 mm before it. No screws or brackets on a face, and foam or tape only when nothing else fits. Keep plugs, buttons and the screen free. nurb looks again at every side after the next build"
    )


def _the(name, first=True):
    return f"{'The' if first else 'the'} {name}"


def _mm(value):
    return "right out" if value >= FAR else f"{value:.0f} mm" if value >= 2.5 else f"{value:.1f} mm"


def _way(way):
    return {"left": "to the left", "right": "to the right", "back": "backward"}.get(way, way)


def _out(way):
    return {"left": "to the left", "right": "to the right", "forward": "at the front", "back": "at the back", "down": "at the bottom", "up": "at the top"}[way]


def _and(words):
    return words[0] if len(words) == 1 else f"{', '.join(words[:-1])} and {words[-1]}"


# ---- what there is ----


def _pieces(shape, title=""):
    from . import builder
    from .holes import hardware_solid

    scene = getattr(shape, "_nurb_scene", None)
    out = []
    if scene is None and not getattr(shape, "_nurb_shown", None):
        return out  # it holds nothing that nurb knows of
    if scene is not None:
        glued = _glued(shape)
        for place, called, solid in builder.printed_parts(shape):
            mark = making.of(solid)
            name = mark.name if mark else (called or "").replace("_", " ")
            if mark is None or mark.how != "bought":
                kind = "still"
            elif getattr(solid, "_nurb_rests", None):
                kind = "stood"
            elif getattr(solid, "_nurb_called", None) is None and HOLDS.search(name) and not re.search(r"\b(board|holder|sensor)\b", name, re.I):
                kind = "holds"
            elif LIMP.search(_short(name)):
                continue
            elif TURNS.search(name):
                kind = "still"
            elif STOOD.search(name):
                kind = "stood"
            else:
                kind = "thing" if getattr(solid, "_nurb_called", None) or THING.search(_short(name)) else "still"
            out.append(_piece(place, name, solid, kind))
            out[-1].glued = [group for group in glued if any(place == p or place.startswith(f"{p}.") for p in group)]
        shown = scene.obstacles
    else:
        out.append(_piece("0", "", shape, "still"))
        shown = getattr(shape, "_nurb_shown", None) or []
    for k, one in enumerate(shown):
        name = str(getattr(one, "label", "") or "")
        if not name and scene is None and (said := STOOD.search(title)):
            name = said[0]
        if LIMP.search(name) or AIR.search(name):
            continue
        out.append(_piece(f"shown {k}", name, one, "stood" if getattr(one, "_nurb_rests", None) or STOOD.search(name) else "still"))
    if any(piece.kind in ("thing", "stood") for piece in out):
        for place, spec, at in builder._hardware_by_piece(shape):
            if spec["kind"] != "nfc_tag":
                out.append(_piece(f"hardware {place}", spec["kind"], at * hardware_solid(spec), "holds" if spec["kind"] in ("screw", "wall_screw", "nut") else "still"))
    return out


def _glued(shape):
    found = making.gluing(shape)
    return [[place for piece in group["pieces"] for place in piece] for group in making.glue(shape, found)] if found else []


def _short(name):
    return re.split(r"[,(]", name)[0].strip()


def _piece(place, name, solid, kind):
    from .builder import to_mesh
    from .standing import _solid

    mesh = getattr(solid, "trimesh", None) or getattr(solid, "mesh", None)
    if mesh is None or callable(mesh):
        mesh = to_mesh(solid, 0.1)
    return _Piece(place, name, _solid(mesh), np.array(mesh.bounds, dtype=float), kind)


def _closed(shape, pieces):
    """{place of a hinged piece: it at both ends of its travel}. A lid that is drawn open still closes the box."""
    import trimesh

    scene = getattr(shape, "_nurb_scene", None)
    out = {}
    for i, h in enumerate(scene.hinges if scene else ()):
        axis, middle = (np.array(tuple(v), dtype=float) for v in (h.axis.direction, h.axis.position))
        for piece in pieces:
            if piece.place.split(".")[0] == str(i) and piece.kind != "thing":
                out[id(piece)] = [_turned(piece.solid, trimesh.transformations.rotation_matrix(np.radians(at - h.at), axis, middle)) for at in {h.lo, h.hi} - {h.at}]
    return out


def _turned(solid, matrix):
    return solid.transform(np.asarray(matrix, dtype=float)[:3, :4])


def _apart(a, b, by):
    return (a.box[0] > b.box[1] + by).any() or (b.box[0] > a.box[1] + by).any()


def _gap(a, b, by):
    """The distance between two of them, or `by` when it is more."""
    return by if _apart(a, b, by) or a.solid.is_empty() or b.solid.is_empty() else a.solid.min_gap(b.solid, by)


def _joined(record):
    """The pairs of places whose boards are pushed or screwed right onto each other, without a cable between them."""
    if not record:
        return set()
    places = {called: device.get("piece") for called, device in record["devices"].items() if not LIMP.search(_short(device["name"]))}
    return {frozenset(places.get(d) for d, _ in pair) for join in record["joins"] if join["kind"] == "plug" and "cable" not in join for pair in join["pairs"]}


def _groups(pieces, joined=()):
    """The things that move as one: a board on the pins of another, a battery in its holder."""
    groups = [[piece] for piece in pieces if piece.kind in ("thing", "stood")]
    n = 0
    while n < len(groups):
        for other in groups[n + 1:]:
            if any(frozenset((a.place, b.place)) in joined or _one(a, b) for a in groups[n] for b in other):
                groups[n] += other
                groups.remove(other)
                break
        else:
            n += 1
    return groups


def _one(a, b):
    if a.kind != b.kind or a.kind == "stood" or _gap(a, b, 0.3) >= 0.3:
        return False
    if re.search(r"\bholder\b", f"{a.name} {b.name}", re.I) or (a.solid ^ b.solid).volume() > 1:
        return True
    # One flat on the other, over most of the smaller one.
    flat = int(np.argmin(np.ptp(a.box, axis=0)))
    across = [axis for axis in range(3) if axis != flat]
    shared = np.minimum(a.box[1], b.box[1]) - np.maximum(a.box[0], b.box[0])
    area = lambda box: float(np.prod(np.ptp(box, axis=0)[across]))  # noqa: E731
    return shared[flat] < 1 and (shared[across] > 0).all() and float(np.prod(shared[across])) > 0.6 * min(area(a.box), area(b.box))


# ---- pushed and tipped ----


def _look(group, pieces, turned, known):
    """`known` has what came out for a thing like this with the same round it: a hundred magnets in a hundred pockets are a few questions."""
    import manifold3d

    if any(piece.solid.is_empty() for piece in group):
        return None
    mine = {id(piece) for piece in group}
    box = np.array([np.min([p.box[0] for p in group], axis=0), np.max([p.box[1] for p in group], axis=0)])
    reach = np.array([box[0] - FAR - 3, box[1] + FAR + 3])
    whole = _Piece("", _short(max(group, key=lambda p: p.solid.volume()).name), manifold3d.Manifold.batch_boolean([p.solid for p in group], manifold3d.OpType.Add), box, group[0].kind)
    near = [p for p in pieces if id(p) not in mine and not ((p.box[0] > reach[1]).any() or (p.box[1] < reach[0]).any())]
    if any(p.solid.is_empty() for p in near):
        return None
    stands = whole.kind == "stood"
    own = [p for p in near if not p.place.startswith("shown") and p.kind == "still"]
    middle = box.mean(axis=0)
    if not any(((p.box[0] - 1 < middle) & (p.box[1] + 1 > middle)).all() or _gap(whole, p, 1.0) < 1.0 for p in own):
        return None  # it stands in the person's glass, or beside the design
    if stands and any(turned.get(id(p)) and _gap(whole, p, 1.0) < 1 for p in near):
        return None  # it lies on a lid or an arm, and nobody leaves it there as that moves
    if not stands and _fixed(group, near):
        return {"name": whole.name, "loose": False, "fixed": True, "most": 0.0}
    cut = manifold3d.Manifold.cube(tuple(map(float, reach[1] - reach[0]))).translate(tuple(map(float, reach[0])))
    world = lambda solids: (manifold3d.Manifold.batch_boolean(solids, manifold3d.OpType.Add) ^ cut) - whole.solid  # noqa: E731
    walls = [world([p.solid for p in near])] if near else [manifold3d.Manifold()]
    for n in range(max((len(turned.get(id(p), ())) for p in near), default=0)):
        walls.append(world([turned[id(p)][min(n, len(turned[id(p)]) - 1)] if turned.get(id(p)) else p.solid for p in near]))
    tries = []
    for wall in walls:
        form = np.concatenate([_form(whole.solid, box[0]), _form(wall, box[0])])
        found = next((found for of, its, found in known if of == stands and np.allclose(form, its, rtol=1e-5, atol=0.01)), None)
        if found is None:
            known.append((stands, form, found := _shaken(whole, wall, stands)))
        tries.append({**found, "name": whole.name, "where": _middle(box)})
    told = min(tries, key=lambda told: (told["loose"], told["most"]))
    if not told["loose"] and sum((whole.solid ^ p.solid).volume() for p in near if p.kind != "holds") > INTO:
        return {**told, "unsure": True}  # it is drawn into the plastic, and what holds it there isn't real
    return told


def _form(solid, corner):
    """Numbers that two solids of one shape share when they lie alike from this corner, however each was cut into triangles: how much it is, its
    box, and the first and second moments of its surface, in mm and mm2."""
    if solid.is_empty():
        return np.zeros(17)
    mesh = solid.to_mesh()
    points = (np.asarray(mesh.vert_properties, dtype=float)[:, :3] - corner)[np.asarray(mesh.tri_verts)]
    area = np.linalg.norm(np.cross(points[:, 1] - points[:, 0], points[:, 2] - points[:, 0]), axis=1) / 2
    whole, sums = area.sum(), points.sum(axis=1)
    second = (np.einsum("t,tik,til->kl", area, points, points) + np.einsum("t,tk,tl->kl", area, sums, sums)) / 12 / whole
    return np.concatenate([[solid.volume() / whole, np.sqrt(whole)], points.min(axis=(0, 1)), points.max(axis=(0, 1)), area @ sums / 3 / whole, second[np.triu_indices(3)]])


def _middle(box):
    return tuple(round(float(v), 1) for v in box.mean(axis=0))


def _fixed(group, near):
    """Does a screw, a clip, glue or tape hold it to something else?"""
    mine = {id(p) for p in group}
    for piece in group:
        places = {p.place for p in group}
        if any(set(glued) - places for glued in piece.glued):
            return True
        for one in near:
            if one.kind == "holds" and _gap(piece, one, NEAR) < NEAR and any(id(p) not in mine and p is not one and _gap(one, p, NEAR) < NEAR for p in near):
                return True
    return False


def _shaken(whole, wall, stands):
    free = {way: _slide(whole.solid, wall, np.array(line, dtype=float)) for way, line in WAYS.items()}
    told = {"name": whole.name, "free": free, "tips": None, "falls": None, "fixed": False, "where": _middle(whole.box)}
    if stands:
        falls = _falls(whole, wall, free)
        return {**told, "falls": falls, "open": [], "holds": [], "loose": bool(falls), "most": FAR if falls else 0.0}
    opposite = {"left": "right", "forward": "back", "down": "up"}
    both = {way: free[a] + free[b] for a, b in opposite.items() for way in (a, b)}
    open_ = [way for way in WAYS if free[way] > PLAY and both[way] > BOTH]
    if len(open_) == 1 and all(both[way] <= PRESSED for way in WAYS if SIGNS[way][1] != SIGNS[open_[0]][1]):
        open_ = []  # it has to be pushed in, and stays there
        tipped = {}
    else:
        tipped = {way: tip for way, tip in _tips(whole, wall, free).items() if tip["mm"] > TIPS}
    # What it can do beyond sliding out: a board that is open at the top also tips up there, and that says nothing new.
    tips = max((tip for way, tip in tipped.items() if free[way] < FAR), key=lambda tip: tip["mm"], default=None)
    open_ = [way for way in WAYS if way in open_ or way in tipped]
    most = max([min(free[way], FAR) for way in open_] + ([min(tips["mm"], FAR)] if tips else []), default=0.0)
    return {**told, "tips": tips, "open": open_, "holds": [way for way in WAYS if way not in open_], "loose": bool(open_ or tips), "most": round(most, 1)}


def _meets(solid, wall):
    return (solid ^ wall).volume() > MEETS


def _slide(solid, wall, line):
    """How far it gets this way, in mm, up to FAR."""
    was = 0.0
    for far in (0.3, 0.6, *np.arange(1.0, FAR + 0.5)):
        if _meets(solid.translate(tuple(map(float, line * far))), wall):
            for _ in range(3):
                half = (was + far) / 2
                was, far = (was, half) if _meets(solid.translate(tuple(map(float, line * half))), wall) else (half, far)
            return round(float(was), 2)
        was = far
    return FAR


def _corners(box):
    return np.array([[x, y, z] for x in box[:, 0] for y in box[:, 1] for z in box[:, 2]])


def _turns(whole, free):
    """Every way to tip it: (axis, sign, where it starts, what it turns round). It starts pushed against a side too, because
    that is where a thing with play leans, and turns round its middle or one of its edges."""
    low, high = whole.box
    middle = (low + high) / 2
    names = list(WAYS)
    for axis in range(3):
        if _round(whole.solid, axis, middle):
            continue  # it spins there, and stays where it is
        b, c = (n for n in range(3) if n != axis)
        starts = [np.zeros(3)] + [np.array(WAYS[names[2 * n + k]], dtype=float) * push for n in (b, c) for k in (0, 1) if 0.1 < (push := free[names[2 * n + k]]) <= 3]
        rounds = [middle]
        for y in (low[b], high[b]):
            for z in (low[c], high[c]):
                at = middle.copy()
                at[b], at[c] = y, z
                rounds.append(at)
        for sign in (1, -1):
            yield axis, sign, starts, rounds


def _round(solid, axis, middle):
    import trimesh

    turned = _turned(solid, trimesh.transformations.rotation_matrix(0.5, np.eye(3)[axis], middle))
    return (solid - turned).volume() < 0.02 * solid.volume()


def _tipped(whole, wall, axis, sign, start, at, stop=lambda moved, matrix: False):
    """(how far its loosest corner gets, from where, the way it goes) for one of those, a little further at a time."""
    import trimesh

    corners = _corners(whole.box)
    lever = float(np.linalg.norm(np.delete(corners - at, axis, axis=1), axis=1).max())
    best, line = (0.0, None, None), np.eye(3)[axis] * sign
    shift = trimesh.transformations.translation_matrix(start)
    for far in (1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.5, 15.0):
        angle = far / lever
        if angle > 0.6:  # a small thing turned over is out, and that is said as such
            break
        matrix = shift @ trimesh.transformations.rotation_matrix(angle, line, at)
        if _meets(_turned(whole.solid, matrix), wall):
            break
        moved = corners @ matrix[:3, :3].T + matrix[:3, 3] - corners
        most = np.linalg.norm(moved, axis=1)
        n = int(most.argmax())
        if most[n] > best[0]:
            best = float(most[n]), corners[n], moved[n]
        if stop(moved, matrix):
            break
    return best


def _tips(whole, wall, free):
    """{way: {"end", "way", "mm"}}: how far its loosest corner gets each way when it is tipped, and which end that is."""
    names, size, middle, best = list(WAYS), np.ptp(whole.box, axis=0), whole.box.mean(axis=0), {}
    for axis, sign, starts, rounds in _turns(whole, free):
        for start in starts:
            for at in rounds:
                mm, corner, moved = _tipped(whole, wall, axis, sign, start, at)
                if corner is None:
                    continue
                along = int(np.abs(moved).argmax())
                way = names[2 * along + int(moved[along] > 0)]
                if mm > best.get(way, {"mm": 0})["mm"] + 0.2:
                    # The end that swings is the one farthest from what holds it, across the way it goes.
                    lever = next(n for n in range(3) if n not in (axis, along))
                    best[way] = {"end": ENDS[lever][int(corner[lever] > middle[lever])], "way": way, "mm": round(min(mm, FAR), 1)}
    return best


def _falls(whole, wall, free):
    """How a thing that only stands comes down by its own weight, or None when it stays."""
    if free["down"] > FALLS:
        return "nothing is under it"
    from math import sqrt

    for way in ("forward", "back", "left", "right"):
        line = (np.array(WAYS[way], dtype=float) + np.array([0, 0, -0.35])) / sqrt(1 + 0.35**2)
        if _slide(whole.solid, wall, line) >= FAR:
            return f"it slides off {_way(way)}"
    weight = whole.box.mean(axis=0)
    low, high = whole.box
    own, around = (np.asarray(solid.to_mesh().vert_properties, dtype=float)[:, :3] for solid in (whole.solid, wall))
    around = around[((around > low - 3) & (around < high + 3)).all(axis=1) & (around[:, 2] < weight[2])]
    feet = np.vstack([own[own[:, 2] < low[2] + 1], around])
    for axis, sign in ((axis, sign) for axis in (0, 1) for sign in (1, -1)):
        # It goes over what it stands on or leans against, once its weight is past that.
        ahead = np.cross(np.eye(3)[axis] * sign, (0, 0, 1))
        past = feet[(weight - feet) @ ahead > 0.5]
        for at in (past[n] for n in np.unique(np.round(past[:, [1 - axis, 2]], 1), axis=0, return_index=True)[1][:40]):
            downhill = []

            def lower(_, matrix, downhill=downhill):
                downhill.append((matrix @ np.append(weight, 1))[2] - weight[2] - LIFTED)
                return downhill[-1] > 0.05  # it would have to be lifted over that edge

            mm, _, moved = _tipped(whole, wall, axis, sign, np.array([0, 0, LIFTED]), at, lower)
            if mm > FALLS and downhill[-1] < -0.2:
                along = max((0, 1), key=lambda n: abs(moved[n]))
                return f"it tips over {_way(list(WAYS)[2 * along + int(moved[along] > 0)])}"
    return None
