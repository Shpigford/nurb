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
from functools import cached_property

import numpy as np

from . import making, shadows

PLAY = 0.6  # mm one way, before nurb calls it play
BOTH = 1.5  # mm there and back
TIPS = 2.5  # mm at the loosest corner
FAR = 15.0  # mm; from here on it falls out
PRESSED = 0.25  # mm there and back across a pocket that grips what is pushed into it
NEAR = 0.45  # mm between a screw and the hole it goes through
MEETS = 0.4  # mm3 of one thing in another that stop it
DRAWN = 1e-3  # mm3 that two pieces share, and more than two that only touch
INTO = 8.0  # mm3 of a thing in the plastic round it, more than a rounded corner or a press fit
FALLS = 3.0  # mm that a thing which only stands has to move on its way down
LIFTED = 0.3  # mm, so that it doesn't scrape on what it stands on as it goes over
ROOMY = 2.5  # times; the largest of nurb's own gadgets, a fox and a timer with a face, come to 2.2

HERE = np.eye(4)[None, :3]
# mm that it is pushed by, and that its loosest corner goes when it is tipped.
PUSHES, TIPPED = np.array([0.3, 0.6, *range(1, 16)]), np.array([1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.5, 15.0])
OVER = 0.6  # rad; a small thing turned over is out, and that is said as such
AWAY = 1e6  # mm, where nothing is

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

    @cached_property
    def native(self):
        return shadows.native(self.solid)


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
    turned, drawn = _closed(shape, pieces), _Drawn()
    joined = _joined(getattr(getattr(shape, "_nurb_scene", None), "circuit", None))
    out = []
    for group in _groups(pieces, joined):
        told = _look(group, pieces, turned, drawn)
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
        batteries = {device.get("piece") for device in (getattr(scene, "circuit", None) or {"devices": {}})["devices"].values() if "battery" in device}
        for place, called, solid in builder.printed_parts(shape):
            mark = making.of(solid)
            name = mark.name if mark else (called or "").replace("_", " ")
            if mark is None or mark.how != "bought":
                kind = "still"
            elif getattr(solid, "_nurb_rests", None):
                kind = "stood"
            elif getattr(solid, "_nurb_called", None) is None and HOLDS.search(name) and not re.search(r"\b(board|holder|sensor)\b", name, re.I):
                kind = "holds"
            elif place in batteries:
                kind = "thing"  # whatever its name says of a plug or a cable
            elif LIMP.search(_short(name)):
                continue
            elif TURNS.search(name):
                kind = "still"
            elif STOOD.search(name):
                kind = "stood"
            else:
                kind = "thing" if getattr(solid, "_nurb_called", None) or THING.search(_short(name)) else "still"
            out.append((place, name, solid, kind, [group for group in glued if any(place == p or place.startswith(f"{p}.") for p in group)]))
        shown = scene.obstacles
    else:
        out.append(("0", "", shape, "still"))
        shown = getattr(shape, "_nurb_shown", None) or []
    for k, one in enumerate(shown):
        name = str(getattr(one, "label", "") or "")
        if not name and scene is None and (said := STOOD.search(title)):
            name = said[0]
        if LIMP.search(name) or AIR.search(name):
            continue
        out.append((f"shown {k}", name, one, "stood" if getattr(one, "_nurb_rests", None) or STOOD.search(name) else "still"))
    if not any(row[3] in ("thing", "stood") for row in out):
        return []  # and nothing has to be drawn to know that
    for place, spec, at in builder._hardware_by_piece(shape):
        if spec["kind"] != "nfc_tag":
            out.append((f"hardware {place}", spec["kind"], at * hardware_solid(spec), "holds" if spec["kind"] in ("screw", "wall_screw", "nut") else "still"))
    return [_piece(*row) for row in out]


def _glued(shape):
    found = making.gluing(shape)
    return [[place for piece in group["pieces"] for place in piece] for group in making.glue(shape, found)] if found else []


def _short(name):
    return re.split(r"[,(]", name)[0].strip()


def _piece(place, name, solid, kind, glued=()):
    from .builder import to_mesh
    from .standing import _solid

    mesh = getattr(solid, "trimesh", None) or getattr(solid, "mesh", None)
    if mesh is None or callable(mesh):
        mesh = to_mesh(solid, 0.1)
    return _Piece(place, name, _solid(mesh), np.array(mesh.bounds, dtype=float), kind, list(glued))


def _closed(shape, pieces):
    """{place of a hinged piece: it at both ends of its travel}. A lid that is drawn open still closes the box."""
    import trimesh

    scene = getattr(shape, "_nurb_scene", None)
    out = {}
    for i, h in enumerate(scene.hinges if scene else ()):
        axis, middle = (np.array(tuple(v), dtype=float) for v in (h.axis.direction, h.axis.position))
        for piece in pieces:
            if piece.place.split(".")[0] == str(i) and piece.kind != "thing":
                ends = [piece.solid.transform(trimesh.transformations.rotation_matrix(np.radians(at - h.at), axis, middle)[:3]) for at in {h.lo, h.hi} - {h.at}]
                out[id(piece)] = [_Piece(piece.place, piece.name, solid, np.reshape(solid.bounding_box(), (2, 3)), piece.kind) for solid in ends]
    return out


def _apart(a, b, by):
    return (a.box[0] > b.box[1] + by).any() or (b.box[0] > a.box[1] + by).any()


def _gap(a, b, by):
    """The distance between two of them, or `by` when it is more."""
    return by if _apart(a, b, by) or a.solid.is_empty() or b.solid.is_empty() else float(np.frombuffer(a.native.gaps([b.native], HERE, by))[0])


class _Drawn:
    """What the pieces of a design share as they are drawn, in mm3. Mostly nothing, and nobody asks twice."""

    def __init__(self):
        self.known, self.cuts = {}, {}

    def shared(self, a, b):
        if (id(a), id(b)) not in self.known:
            # The two stay with the answer, so that no other piece ever gets their numbers.
            self.known[id(a), id(b)] = a, b, 0.0 if _apart(a, b, 0) else float(np.frombuffer(a.native.shares([b.native], HERE))[0])
        return self.known[id(a), id(b)][2]

    def world(self, whole, near):
        """([what stands round it], [what of that to take off again]): what two of them share counts once, and what is drawn into the thing is its own."""
        twice = []
        for n, piece in enumerate(near):
            others = [other for other in (whole, *near[:n]) if self.shared(other, piece) > DRAWN]
            if others:
                key = tuple(map(id, (piece, *others)))
                if key not in self.cuts:
                    self.cuts[key] = shadows.native(piece.solid ^ _all(others))
                twice.append(self.cuts[key])
        return [piece.native for piece in near], twice


def _all(pieces):
    import manifold3d

    return pieces[0].solid if len(pieces) == 1 else manifold3d.Manifold.batch_boolean([piece.solid for piece in pieces], manifold3d.OpType.Add)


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
    if re.search(r"\bholder\b", f"{a.name} {b.name}", re.I) or float(np.frombuffer(a.native.shares([b.native], HERE))[0]) > 1:
        return True
    # One flat on the other, over most of the smaller one.
    flat = int(np.argmin(np.ptp(a.box, axis=0)))
    across = [axis for axis in range(3) if axis != flat]
    shared = np.minimum(a.box[1], b.box[1]) - np.maximum(a.box[0], b.box[0])
    area = lambda box: float(np.prod(np.ptp(box, axis=0)[across]))  # noqa: E731
    return shared[flat] < 1 and (shared[across] > 0).all() and float(np.prod(shared[across])) > 0.6 * min(area(a.box), area(b.box))


# ---- pushed and tipped ----


def _look(group, pieces, turned, drawn):
    if any(piece.solid.is_empty() for piece in group):
        return None
    mine = {id(piece) for piece in group}
    box = np.array([np.min([p.box[0] for p in group], axis=0), np.max([p.box[1] for p in group], axis=0)])
    low, high = box[0] - FAR - 3, box[1] + FAR + 3
    name = _short(max(group, key=lambda p: p.solid.volume()).name)
    whole = group[0] if len(group) == 1 else _Piece("", name, _all(group), box, group[0].kind)
    near = [p for p in pieces if id(p) not in mine and not ((p.box[0] > high).any() or (p.box[1] < low).any())]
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
        return {"name": name, "loose": False, "fixed": True, "most": 0.0}
    rounds = [near]
    for n in range(max((len(turned.get(id(p), ())) for p in near), default=0)):
        rounds.append([its[min(n, len(its) - 1)] if (its := turned.get(id(p))) else p for p in near])
    told = min(({**_shaken(whole, some, drawn), "name": name, "where": _middle(box)} for some in rounds), key=lambda told: (told["loose"], told["most"]))
    if not told["loose"] and sum(drawn.shared(whole, p) for p in near if p.kind != "holds") > INTO:
        return {**told, "unsure": True}  # it is drawn into the plastic, and what holds it there isn't real
    return told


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


def _shaken(whole, near, drawn):
    wall = drawn.world(whole, near)
    free = dict(zip(WAYS, _slide(whole, wall, np.array(list(WAYS.values()), dtype=float))))
    told = {"free": free, "tips": None, "falls": None, "fixed": False}
    if whole.kind == "stood":
        falls = _falls(whole, wall, near, free)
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


def _steps(whole, wall, at):
    """[how many of its places it gets through before it meets something]: `at` is (tries, steps, 3, 4)."""
    return np.frombuffer(whole.native.stops(*wall, np.ascontiguousarray(at.reshape(-1, 3, 4)), at.shape[1], MEETS), dtype=np.int64)


def _slide(whole, wall, lines):
    """[how far it gets] along each of these, in mm, up to FAR."""

    def steps(far):
        at = np.tile(np.eye(4)[:3], (*far.shape, 1, 1))
        at[..., 3] = far[..., None] * lines[:, None]
        return _steps(whole, wall, at)

    got = steps(np.tile(PUSHES, (len(lines), 1)))
    ends = np.array([0.0, *PUSHES, FAR])
    was, far = ends[got], ends[got + 1]
    for _ in range(3):
        half = (was + far) / 2
        clear = steps(half[:, None]) > 0
        was, far = np.where(clear, half, was), np.where(clear, far, half)
    return [round(float(mm), 2) for mm in was]


def _corners(box):
    return np.array([[x, y, z] for x in box[:, 0] for y in box[:, 1] for z in box[:, 2]])


def _turns(whole, free):
    """Every way to tip it: (axis, sign, where it starts, what it turns round). It starts pushed against a side too, because
    that is where a thing with play leans, and turns round its middle or one of its edges."""
    low, high = whole.box
    middle = (low + high) / 2
    names = list(WAYS)
    for axis in range(3):
        if _round(whole, axis, middle):
            continue  # it spins there, and stays where it is
        b, c = (n for n in range(3) if n != axis)
        starts = [np.zeros(3)] + [np.array(WAYS[names[2 * n + k]], dtype=float) * push for n in (b, c) for k in (0, 1) if 0.1 < (push := free[names[2 * n + k]]) <= 3]
        rounds = [middle]
        for y in (low[b], high[b]):
            for z in (low[c], high[c]):
                at = middle.copy()
                at[b], at[c] = y, z
                rounds.append(at)
        yield from ((axis, sign, start, at) for sign in (1, -1) for start in starts for at in rounds)


def _round(whole, axis, middle):
    import trimesh

    turned = trimesh.transformations.rotation_matrix(0.5, np.eye(3)[axis], middle)
    much = whole.solid.volume()
    return much - float(np.frombuffer(whole.native.shares([whole.native], np.ascontiguousarray(turned[None, :3])))[0]) < 0.02 * much


def _tipped(whole, wall, turns, weight=None):
    """For each of those (how far its loosest corner gets, from where, the way it goes), a little further at a time. With its `weight`, a point, it only
    goes on while that doesn't have to be lifted, and there is a fourth: how much higher that is at the end."""
    axes, signs, starts, rounds = (np.array(some) for some in zip(*turns))
    corners, rows = _corners(whole.box), np.arange(len(axes))
    arms = corners - rounds[:, None]
    arms[rows, :, axes] = 0
    angles = TIPPED / np.linalg.norm(arms, axis=2).max(axis=1)[:, None]
    few = (angles <= OVER).sum(axis=1)
    b, c = (axes + 1) % 3, (axes + 2) % 3
    cos, sin = np.cos(angles), np.sin(angles) * signs[:, None]
    at = np.zeros((*angles.shape, 3, 4))
    at[rows, :, axes, axes] = 1
    at[rows, :, b, b] = at[rows, :, c, c] = cos
    at[rows, :, c, b], at[rows, :, b, c] = sin, -sin
    at[..., 3] = (starts + rounds)[:, None] - np.einsum("tskl,tl->tsk", at[..., :3], rounds)
    moved = np.einsum("tskl,cl->tsck", at[..., :3], corners) + at[..., None, :, 3] - corners
    if weight is not None:
        higher = np.einsum("tsl,l->ts", at[..., 2, :3], weight) + at[..., 2, 3] - weight[2] - LIFTED
        lifted = higher > 0.05  # it would have to be lifted over that edge
        few = np.where(lifted.any(axis=1), np.minimum(few, lifted.argmax(axis=1) + 1), few)
    at[np.arange(len(TIPPED)) >= few[:, None], 0, 3] = AWAY
    few = np.minimum(few, _steps(whole, wall, at))
    # Where two corners get equally far, the last bit of a sine would say which, and that is another one on another computer.
    moved = moved.round(6)
    far = np.linalg.norm(moved, axis=3).round(6)
    out = []
    for row, many in enumerate(few):
        if many == 0:
            out.append((0.0, None, None, 0.0))
            continue
        step, n = np.unravel_index(int(far[row, :many].argmax()), (many, len(corners)))
        out.append((float(far[row, step, n]), corners[n], moved[row, step, n], 0.0 if weight is None else float(higher[row, many - 1])))
    return out


def _tips(whole, wall, free):
    """{way: {"end", "way", "mm"}}: how far its loosest corner gets each way when it is tipped, and which end that is."""
    names, middle, best = list(WAYS), whole.box.mean(axis=0), {}
    turns = list(_turns(whole, free))
    for (axis, *_), (mm, corner, moved, _) in zip(turns, _tipped(whole, wall, turns) if turns else ()):
        if corner is None:
            continue
        along = int(np.abs(moved).argmax())
        way = names[2 * along + int(moved[along] > 0)]
        if mm > best.get(way, {"mm": 0})["mm"] + 0.2:
            # The end that swings is the one farthest from what holds it, across the way it goes.
            lever = next(n for n in range(3) if n not in (axis, along))
            best[way] = {"end": ENDS[lever][int(corner[lever] > middle[lever])], "way": way, "mm": round(min(mm, FAR), 1)}
    return best


def _falls(whole, wall, near, free):
    """How a thing that only stands comes down by its own weight, or None when it stays."""
    if free["down"] > FALLS:
        return "nothing is under it"
    ways = ("forward", "back", "left", "right")
    lines = np.array([WAYS[way] for way in ways]) + np.array([0, 0, -0.35])
    for way, far in zip(ways, _slide(whole, wall, lines / np.sqrt(1 + 0.35**2))):
        if far >= FAR:
            return f"it slides off {_way(way)}"
    weight = whole.box.mean(axis=0)
    low, high = whole.box
    own, *around = (np.asarray(solid.to_mesh().vert_properties, dtype=float)[:, :3] for solid in (whole.solid, *(piece.solid - whole.solid for piece in near)))
    around = np.concatenate([np.zeros((0, 3)), *around])
    around = around[((around > low - 3) & (around < high + 3)).all(axis=1) & (around[:, 2] < weight[2])]
    feet = np.vstack([own[own[:, 2] < low[2] + 1], around])
    turns = []
    for axis, sign in ((axis, sign) for axis in (0, 1) for sign in (1, -1)):
        # It goes over what it stands on or leans against, once its weight is past that.
        ahead = np.cross(np.eye(3)[axis] * sign, (0, 0, 1))
        past = feet[(weight - feet) @ ahead > 0.5]
        turns += [(axis, sign, np.array([0, 0, LIFTED]), past[n]) for n in np.unique(np.round(past[:, [1 - axis, 2]], 1), axis=0, return_index=True)[1][:40]]
    for mm, _, moved, higher in _tipped(whole, wall, turns, weight) if turns else ():
        if mm > FALLS and higher < -0.2:
            along = max((0, 1), key=lambda n: abs(moved[n]))
            return f"it tips over {_way(list(WAYS)[2 * along + int(moved[along] > 0)])}"
    return None
