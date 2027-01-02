"""What has to be true before somebody cuts wood for a design: panels are flat, they meet where
they are joined and nowhere run into each other, and every screw holds what it is drawn through.

It reads the solids, like the print rules do. What it learns about how the panels meet goes to
the serve with the build, where `sheets.py` lays them out.
"""

import functools
import math
import re

import numpy as np

from . import making, outlines, panels, progress

# Two pieces this close, in mm, meet. The cut list says the same number.
MEET = 0.5
# Two pieces share this much, in mm3, before it is more than the kernel's own noise.
SHARED = 1.0
# A gap up to this between two panels is a size put in wrong more often than a clearance.
NEARLY = 1.6
# Pieces with this much room or less between them keep it when the sizes are rounded.
ROOM = 15.0
# What is sold as 3/4 in plywood is often under 18 mm, and 1/4 in can be 5: this much thinner than its name, in mm and as a share.
UNDER, SHARE = 1.9, 0.25
# A board of solid wood is planed: 1 in is 3/4 and 2 in is 1-1/2.
PLANED = {25.4: 19.05, 50.8: 38.1, 31.75: 25.4}
SHEET_GOODS = re.compile(r"\bply|plywood|mdf|hdf|osb|chipboard|particle|hardboard|melamine|acrylic|veneer", re.I)
# No hole is drilled for these.
HAMMERED = re.compile(r"\b(nail|brad|staple)s?\b", re.I)
# The least wood, in mm, around a hole and between a screw's side and a face.
AROUND = 3.0
SIDE = 2.0
# A screw into an edge closer than this to its end splits plywood.
SPLITS = 12.0
FASTENS = re.compile(r"\b(screw|bolt|nail|rivet|dowel|brad|lag|confirmat)s?\b", re.I)
WOOD_SCREW = re.compile(r"\b(screw|lag|confirmat)s?\b", re.I)
# What a design is drawn against that a screw can hold it to.
WALL = re.compile(r"\b(wall|studs?|joists?|posts?|masonry|brick|concrete)$", re.I)
# A name that is a screw, and not a bottle of nail polish.
SCREW_ITSELF = re.compile(r"\b(screw|bolt|nail|lag)s?( *$|,| (into|in|for|to|through)\b)", re.I)
NOT_WOOD = re.compile(r"\b(machine|cap|set|thumb) screws?\b|^\s*M\d", re.I)
# A wood screw's gauge as its shank, in mm.
GAUGE = {4: 2.84, 5: 3.18, 6: 3.51, 7: 3.84, 8: 4.17, 9: 4.5, 10: 4.83, 12: 5.49, 14: 6.15}
# Tipping. In g/cm3: plywood, a sparse print, steel. Rough, and said to be.
WEIGHS = {"sheet": 0.6, "cnc": 0.6, "laser": 0.7, None: 0.8, "bought": 7.8, "ordered": 7.8}
LOAD = 1.5  # times its own weight, standing against the side it tips to
TIPS = 12.0  # degrees
TALL = 600.0  # mm; lower than this and without wheels, a bench or a box is not worth a warning


def survey(found, obstacles=()):
    """{piece: what to cut} for every piece in `making.leaves` cut from sheet, on a router, a laser or a cutting machine,
    with its pilot holes known: the ones a screw ends in, which are drilled as it goes together."""
    from . import cutter_read, laser_read

    out = cutter_read.survey(found, obstacles)
    if any(one["made"] is not None and one["made"].how == "leather" for one in found):
        from . import hides

        out |= {one["piece"]: {**hides.read(one["solid"]), "at": np.eye(4)} for one in found if one["made"] is not None and one["made"].how == "leather"}
    for one in found:
        if one["made"] is not None and one["made"].how in ("laser", "cnc"):
            read = laser_read.read(one["solid"], one["made"].how)
            out[one["piece"]] = {**read, "holes": [dict(h) for h in read["holes"]]} if "at" in read else read
            continue
        if one["made"] is not None and one["made"].how == "sheet":
            read = panels.read(one["solid"])
            if read.get("curved"):
                read = {"problem": "part of its outline is a free curve, which nurb can't give sizes for. Use straight lines and round arcs"}
            read = {k: v for k, v in read.items() if k not in ("curved", "rounds")}
            out[one["piece"]] = {**read, "holes": [dict(h) for h in read.get("holes", ())]} if "at" in read else read
    blind = [p for p in out.values() if any(not h["through"] for h in p.get("holes", ()))]
    if blind:
        screws = fasteners(found)
        for p in blind:
            back = np.linalg.inv(p["at"])
            for h in p["holes"]:
                if not h["through"] and any(_ends_in(back, s, h) for s in screws):
                    h["pilot"] = True
    return out


def _ends_in(back, screw, hole):
    a, b = _to(back, screw["head"]), _to(back, screw["tip"])
    way = (b - a) / max(np.linalg.norm(b - a), 1e-9)
    if abs(way[2]) < 0.99:
        return False
    low, high = hole["from"]
    return math.dist(b[:2], hole["at"]) < 0.6 and low - 1 < b[2] < high + 1


def _to(matrix, point):
    return (matrix @ np.append(point, 1.0))[:3]


def fasteners(found):
    """Every screw, bolt and nail as a line from its head to its tip, with the radius of its shank and head."""
    out = []
    for one in found:
        mark = one["made"]
        if mark is None or mark.how != "bought" or not FASTENS.search(mark.name):
            continue
        line = _line(one["solid"])
        if line:
            out.append({"piece": one["piece"], "name": mark.name, **line})
    return out


def _line(solid):
    from . import builder, checks

    def local():
        points = np.asarray(builder.to_mesh(solid.moved(solid.location.inverse()), 0.05).vertices, dtype=float)
        middle = (points.min(axis=0) + points.max(axis=0)) / 2
        best = None
        spun = np.linalg.svd(points - points.mean(axis=0), full_matrices=False)[2]
        for axis in (*np.eye(3), *spun):
            along = (points - middle) @ axis
            off = (points - middle) - np.outer(along, axis)
            wide = np.linalg.norm(off - (off.min(axis=0) + off.max(axis=0)) / 2, axis=1).max()
            if best is None or np.ptp(along) / wide > best[0] * 1.02:
                best = np.ptp(along) / max(wide, 1e-9), axis, along, off - (off.min(axis=0) + off.max(axis=0)) / 2, (off.min(axis=0) + off.max(axis=0)) / 2
        ratio, axis, along, off, shift = best
        if ratio < 1.5:  # as wide as it is long: a nut, a washer
            return None
        wide = np.linalg.norm(off, axis=1)
        reach = np.ptp(along) * 0.05
        ends = wide[along > along.max() - reach].max(), wide[along < along.min() + reach].max()
        if ends[1] > ends[0]:
            axis, along = -axis, -along
        # What is slimmest for most of its length is the shank: the head is short.
        shank = wide[along < along.max() - 0.35 * np.ptp(along)].max()
        return middle + shift + axis * along.max(), middle + shift + axis * along.min(), float(shank), float(wide.max())

    kept = checks.kept(solid, "fastener", local)
    if kept is None:
        return None
    at = panels._matrix(solid.location)
    head, tip, shank, wide = kept
    return {"head": _to(at, head), "tip": _to(at, tip), "r": shank, "wide": wide}


def _walls(obstacles):
    return [thing for thing in obstacles if hasattr(thing, "wrapped") and WALL.search(getattr(thing, "label", ""))]


def _every_wall(scene):
    """The walls an assembly is drawn on, with the ones its smaller assemblies were, where they are now."""
    if scene is None:
        return []
    inner = [wall.moved(solid.location) for solid in [*(h.solid for h in scene.hinges), *scene.statics] for wall in _every_wall(getattr(solid, "_nurb_scene", None))]
    return _walls(scene.obstacles) + inner


def into_the_wall(found, scene):
    """The places of the screws among these pieces that go into a wall that is drawn, however far."""
    screws = fasteners(found)
    walls = _every_wall(scene) if screws else []
    return {screw["piece"] for screw in screws if any(_within(wall, screw) for wall in walls)}


def _within(solid, screw):
    """Where along a screw, in mm from its head, this solid is all round it: the solid itself, or a hole through it.
    A solid that is only beside the screw is not."""
    from build123d import Vector

    low, high = np.minimum(screw["head"], screw["tip"]) - screw["r"] - 2, np.maximum(screw["head"], screw["tip"]) + screw["r"] + 2
    if not _near(solid.bounding_box(), low, high):
        return []
    along = screw["tip"] - screw["head"]
    length = float(np.linalg.norm(along))
    way = along / length
    side = np.cross(way, (1, 0, 0) if abs(way[0]) < 0.9 else (0, 1, 0))
    side /= np.linalg.norm(side)
    over = np.cross(way, side)
    ring = [(side * math.cos(a) + over * math.sin(a)) * (screw["r"] + 1.0) for a in np.arange(8) * math.pi / 4 + 0.2]
    bodies = solid.solids()

    def inside(point):
        return any(body.is_inside(Vector(*map(float, point))) for body in bodies)

    out = []
    for far in np.arange(0.5, length, max(1.0, length / 60)):
        spot = screw["head"] + way * far
        if inside(spot) or sum(inside(spot + by) for by in ring) > 4:
            out.append(float(far))
    return out


def into_wall(screw, walls):
    """Does this screw hold the design to the wall? It has to go far enough into one that is drawn, or say so in its
    name when none is."""
    if not walls:
        return bool(making.WALL_SCREW.search(screw["name"]))
    length = float(np.linalg.norm(screw["tip"] - screw["head"]))
    starts = [there[0] for wall in walls if (there := _within(wall, screw))]
    return bool(starts) and length - min(starts) >= max(9.5, 5 * screw["r"])


def wall_screws(obstacles, solids):
    """The screws a design draws with the wall, and not as something to buy, that go through one of its own pieces
    into the wall. A bolt that is only in the wall is already there."""
    drawn = [thing for thing in obstacles if hasattr(thing, "wrapped") and SCREW_ITSELF.search(getattr(thing, "label", ""))]
    if not drawn:
        return []
    walls = _walls(obstacles)
    pieces = [solid for solid in solids if making.of(solid) and making.of(solid).how != "bought"]
    out = []
    for thing in drawn:
        line = _line(thing)
        screw = line and {"name": thing.label, **line}
        if screw and into_wall(screw, walls) and any(_within(piece, screw) for piece in pieces):
            out.append(thing)
    return out


def _inside(points, loop):
    """Which of these points are inside a closed line, by how often a ray crosses it."""
    ring = np.asarray(outlines.corners(loop))
    a, b = ring, np.roll(ring, -1, axis=0)
    u, v = points[:, 0, None], points[:, 1, None]
    cross = (a[:, 1] > v) != (b[:, 1] > v)
    with np.errstate(divide="ignore", invalid="ignore"):
        at = (b[:, 0] - a[:, 0]) * (v - a[:, 1]) / (b[:, 1] - a[:, 1]) + a[:, 0]
    return (cross & (u < at)).sum(axis=1) % 2 == 1


def _edge_gap(point, loop):
    """How far a point is from a closed line."""
    ring = np.asarray(outlines.corners(loop))
    a, along = ring, np.roll(ring, -1, axis=0) - ring
    t = np.clip(((point - a) * along).sum(axis=1) / np.maximum((along**2).sum(axis=1), 1e-12), 0, 1)
    return float(np.linalg.norm(a + along * t[:, None] - point, axis=1).min())


class Shop:
    """One design's pieces, each with what the checks ask about it."""

    def __init__(self, shape, found):
        every, whole = survey(found), found
        # Vinyl on a panel, or card in a box, is not wood that has to meet, hold a screw or stand.
        rows, found = making.told(found, every), [one for one in found if one["made"] is None or one["made"].how not in ("cutter", "leather")]
        self.found = found
        scene = getattr(shape, "_nurb_scene", None)
        # What it is drawn against, like the wall it hangs on.
        self.against = [getattr(thing, "label", "") for thing in scene.obstacles] if scene else []
        self.walls = _every_wall(scene)
        self.cut = {one["piece"]: every[one["piece"]] for one in found if one["piece"] in every}
        self.solids = {one["piece"]: one["solid"] for one in found}
        self.made = {one["piece"]: one["made"] for one in found}
        self.boxes = {piece: solid.bounding_box() for piece, solid in self.solids.items()}
        self.flat = {piece: p for piece, p in self.cut.items() if "at" in p}
        self.back = {piece: np.linalg.inv(p["at"]) for piece, p in self.flat.items()}
        self.screws = fasteners(found)
        held = {s["piece"] for s in self.screws}
        self.held = held
        # Nuts and washers are around a bolt on purpose.
        self.loose_metal = {p for p, m in self.made.items() if m and m.how == "bought" and p not in held and re.search(r"\b(nut|washer)s?\b", m.name, re.I)}
        # What glue holds, where it really touches. Vinyl and felt feet hold nothing.
        holds = {one["piece"] for one in found if one["made"] is None or one["made"].how != "bought" or FASTENS.search(one["made"].name)}
        self.glued = {place for group in making.glue(shape, whole) for place, others in group["joints"].items() if holds & set(others)}
        self.names = {piece: rows[piece]["called"] if piece in rows else _name(one) for one in found for piece in [one["piece"]]}
        self.letters = {piece: rows[piece].get("letter") for piece in self.cut}

    def say(self, piece):
        letter = self.letters.get(piece)
        name = self.names[piece]
        return f"{name} ({letter})" if letter and not name.endswith(f" {letter}") else name

    def through(self, screw):
        """[(piece, where along the screw it starts and ends)] for every piece it is in, head first."""
        length = float(np.linalg.norm(screw["tip"] - screw["head"]))
        many = max(20, math.ceil(length / 0.2))
        along = np.linspace(0, length, many + 1)
        line = screw["head"] + np.outer(along / length, screw["tip"] - screw["head"])
        low, high = line.min(axis=0) - 1, line.max(axis=0) + 1
        out = []
        for piece, solid in self.solids.items():
            # One drawn in a drawer holds the drawer together, however close the case comes.
            if "." in screw["piece"] and not piece.startswith(screw["piece"].split(".")[0] + "."):
                continue
            if piece in self.held or piece in self.loose_metal or not _near(self.boxes[piece], low, high):
                continue
            if piece in self.flat:
                p = self.flat[piece]
                local = (self.back[piece] @ np.c_[line, np.ones(len(line))].T).T[:, :3]
                here = (local[:, 2] > -1e-3) & (local[:, 2] < p["thick"] + 1e-3)
                here &= _inside(local[:, :2], p["outline"])
                for loop in p["openings"]:
                    here &= ~_inside(local[:, :2], loop)
                if here.any():
                    out.append((piece, float(along[here][0]), float(along[here][-1])))
            elif piece not in self.cut:
                spots = [t for t, point in zip(along[:: max(1, many // 24)], line[:: max(1, many // 24)]) if t > 1.5 and _beside(solid, point, (screw["tip"] - screw["head"]) / length, screw["r"] + 1.0)]
                if spots:
                    out.append((piece, float(spots[0]), float(spots[-1])))
        return sorted(out, key=lambda row: (row[1], row[2]))


def _name(one):
    name = (one["name"] or making._spoken(one["solid"]) or "a piece").replace("_", " ")
    return name[:1].upper() + name[1:]


def _near(box, low, high):
    return box.min.X < high[0] and box.max.X > low[0] and box.min.Y < high[1] and box.max.Y > low[1] and box.min.Z < high[2] and box.max.Z > low[2]


def _beside(solid, point, way, within):
    """Is this piece around the screw here, and not only in front of its head or its tip?"""
    from build123d import Vector, Vertex

    gap, near, _ = solid.distance_to_with_closest_points(Vertex(Vector(*map(float, point))))
    return gap < within and (gap < 1e-3 or abs((np.array(tuple(near)) - point) @ way) < 0.5 * gap)


def _boxes_near(a, b, by):
    return _near(a, np.array(tuple(b.min)) - by, np.array(tuple(b.max)) + by)


def shop(shape):
    """The design's Shop, once per build, or None when nothing in it is cut from sheet."""
    held = vars(shape).get("_nurb_shop")
    if held is None:
        found = making.leaves(shape)
        held = Shop(shape, found) if found and any(one["made"] and one["made"].how in ("sheet", "cnc", "laser") for one in found) else False
        shape._nurb_shop = held
    return held or None


def findings(shape):
    here = shop(shape)
    if here is None:
        return []
    out = [*_flat(here)]
    done = 0
    for work in (_overlaps, _screws, _holes, _meeting, _tipping):
        done += 1
        progress.say("checking wood", None, done, 5)
        out += work(here)
    return out


def _say(rule, severity, message, plain=None, where=None, value=None, pieces=()):
    from .checks import Finding

    return Finding(rule, severity, message, plain=plain, where=tuple(round(float(v), 2) for v in where) if where is not None else None, value=value, pieces=tuple(pieces))


def _fail():
    from .checks import FAIL

    return FAIL


def _warn():
    from .checks import WARN

    return WARN


def _flat(here):
    said = {}
    for piece, p in here.cut.items():
        if "problem" in p:
            said.setdefault((here.names[piece], p["problem"], here.made[piece].how), piece)
    rules = {"sheet": ("panel_flat", "go on a cut list", "cut list"), "cnc": ("cnc_flat", "be cut on a router", "CNC file"), "laser": ("laser_flat", "be cut on a laser", "laser file")}
    return _thickness(here) + [_say(rule, _fail(), f"{name} can't {do}: {why}", f"There is no {what} yet. {name}: {why}") for name, why, how in said for rule, do, what in [rules[how]]]


def named_thickness(material):
    """[(mm, the words)] for the thicknesses a material's name can mean. "3/4 plywood" is in inches."""
    from . import ordered, sheets

    said = [row for row in ordered._said(material) if row[0] <= 55]  # "24 in wide" is no thickness
    if not said and (bare := re.match(r"\s*(\d+(?:-\d+)?/\d+)\s+[a-z]", material, re.I)):
        said = [(sheets.heard(bare[1], "in"), f"{bare[1]} in")]
    return said


def _agrees(mm, thick, material):
    if not SHEET_GOODS.search(material) and any(abs(mm - rough) < 0.1 and abs(thick - planed) < 1.5 for rough, planed in PLANED.items()):
        return True
    return mm - min(UNDER, SHARE * mm) <= thick <= mm + max(0.5, 0.04 * mm)


def _thickness(here):
    """A panel drawn in another thickness than its material is called. The plan goes by the solid, and the person buys by the name."""
    from . import sheets

    out, seen = [], set()
    for piece, p in here.cut.items():
        material = here.made[piece].material
        said = named_thickness(material) if "thick" in p else []
        if not said or any(_agrees(mm, p["thick"], material) for mm, _ in said) or (material, p["thick"]) in seen:
            continue
        seen.add((material, p["thick"]))
        same = [q for q, other in here.cut.items() if here.made[q].material == material and other.get("thick") == p["thick"]]
        who = list(dict.fromkeys(here.names[q] for q in same))
        who = ", ".join(who[:3]) + (f" and {len(who) - 3} more" if len(who) > 3 else "")
        unit = "mm" if said[0][1].lower().endswith("mm") else "in"
        is_, its = ("is", "its") if len(same) == 1 else ("are", "their")
        out.append(_say("panel_thickness", _warn(), f"{who} {is_} {p['thick']:.1f} mm thick, and {its} material says {said[0][1]} ({said[0][0]:.1f} mm). The cut list goes by the solid, so every panel that meets "
                        "it would be cut to the wrong size. Make the two agree: draw the real thickness, or name what it is cut from",
                        f"{who} {is_} drawn {sheets.exact(p['thick'], unit)} {unit} thick, but the material says {said[0][1]}. Fix that before you cut, or the pieces won't fit together", value=round(p["thick"], 2), pieces=[tuple(same)]))
    return out


def _overlaps(here):
    """Two pieces in one place. A screw is cut out of what it goes through or it isn't: that is not a cut to a panel."""
    out = []
    ids = [p for p in here.solids if p not in here.held and p not in here.loose_metal]
    for n, a in enumerate(ids):
        for b in ids[n + 1 :]:
            if a not in here.cut and b not in here.cut:
                continue
            one, other = here.boxes[a], here.boxes[b]
            if any(min(hi, hj) - max(lo, lj) < 0.02 for lo, hi, lj, hj in zip(tuple(one.min), tuple(one.max), tuple(other.min), tuple(other.max))):
                continue
            try:
                shared = here.solids[a] & here.solids[b]
                volume = shared.volume if shared else 0.0
            except Exception:
                volume = 0.0
            if volume > SHARED:
                box = shared.bounding_box()
                deep = min(box.size)
                out.append(_say("panel_overlap", _fail(), f"{here.say(a)} and {here.say(b)} are in the same place, {deep:.2f} mm deep ({volume:.0f} mm3). Shorten one of them or cut a groove for it",
                                f"{here.say(a)} runs into {here.say(b)}, so they won't go together as drawn", tuple(box.center()), round(volume, 1), [(a, b)]))
    return out


def _screws(here):
    found, where = {}, {}

    def add(rule, severity, screw, message, plain, value=None, piece=None):
        # Eight screws with one fault are one thing to fix.
        key = rule, message
        found.setdefault(key, (severity, plain, screw["head"], value))
        if piece is not None:
            where.setdefault(key, []).append((screw["piece"], piece))

    here.joins = []
    for screw in here.screws:
        name = screw["name"]
        length = float(np.linalg.norm(screw["tip"] - screw["head"]))
        through = here.through(screw)
        screw["through"] = [piece for piece, *_ in through]
        screw["holds"] = [piece for piece, start, end in through if end - start > 0.5]  # and not one that its head only touches
        _named(screw, length, add)
        wall = into_wall(screw, here.walls)
        if len(through) < 2 and not (through and wall):
            only = f" It is only in {here.say(through[0][0])}." if through else ""
            add("screw_hold", _fail(), screw, f"a {name} holds nothing together.{only} Move it, or make it reach the next piece. If it goes into the wall, draw the wall behind it with obstacle(..., \"Wall\")", f"A {name} holds nothing together.{only}")
            continue
        if len(through) > 1:
            here.joins.append((screw, through))
        last, start, end = through[-1]
        wood = bool(WOOD_SCREW.search(name)) and not NOT_WOOD.search(name)
        # What comes out of the last piece is in the wall.
        if last in here.flat and wood and not wall:
            bite, past = end - start, length - end
            if past > 0.5:
                add("screw_through", _fail(), screw, f"a {name} comes {past:.1f} mm out of {here.say(last)}. Use a shorter screw", f"A {name} comes out through {here.say(last)}. Use a shorter screw", round(past, 1))
            elif bite < max(9.5, 2.5 * 2 * screw["r"]):
                add("screw_bite", _warn(), screw, f"a {name} has only {bite:.0f} mm in {here.say(last)}, which may pull out. Use a longer screw", f"A {name} has only {bite:.0f} mm of wood to hold in {here.say(last)}", round(bite, 1))
        for piece, start, end in through:
            if piece in here.flat and not HAMMERED.search(name) and (piece != last or length - end > 0.5) and _undrilled(here, screw, piece, (start + end) / 2, end - start):
                add("screw_hole", _warn(), screw, f"a {name} goes right through {here.say(piece)}, and there is no hole for it, so the cut list doesn't say where to drill. Cut the screw out of the panel before made()",
                    f"A {name} goes through {here.say(piece)}, but there is no hole for it on the cut list", piece=piece)
            if piece in here.flat:
                _in_panel(here, screw, piece, (start + end) / 2, end - start, add)
        for piece, box in here.boxes.items():
            # Something bolted over a screw's head: it can't be driven in, or got out again.
            mark = here.made[piece]
            if mark and mark.how == "bought" and piece not in here.held and piece not in here.loose_metal and piece not in screw["through"] and _covers(here.solids[piece], box, screw):
                add("screw_hidden", _warn(), screw, f"{here.say(piece)} covers part of the head of a {name}. Move the screw or the {here.say(piece)}", f"{here.say(piece)} covers part of a {name}, so you can’t drive that screw", piece=piece)
    out = [_say(rule, severity, message, plain, head, value, where.get((rule, message), ())) for (rule, message), (severity, plain, head, value) in found.items()]
    return out + _met(here) + _circle(here)


def _circle(here):
    """Screws that nobody can drive, whatever goes on first: each of two pieces lies on the heads of the screws that hold the other. One that
    only covers a screw, like a plug or the next board, goes on after it, and the steps say so (`instructions._covered`)."""
    from .instructions import reached

    over = []  # (a piece, what lies on the head of a screw in it, that screw)
    for screw in here.screws:
        for q, box in here.boxes.items():
            if screw["holds"] and q not in here.held and q not in here.loose_metal and q not in screw["holds"] and _covers(here.solids[q], box, screw):
                over += [(p, q, screw) for p in screw["holds"]]
    edges = {(p, q) for p, q, _ in over}
    # Only a screw that is in the circle itself: what it holds is waited for by what covers it, which waits for that.
    bad = [(p, q, screw) for p, q, screw in over if reached(edges, q, p)]
    if not bad:
        return []
    heads = {}
    for _, q, screw in bad:
        heads.setdefault(here.say(q), {})[id(screw)] = screw
    names = list(heads)
    many = len({n for some in heads.values() for n in some})
    first = bad[0][2]
    said = "; ".join(f"{name} covers the head of {len(some)} screw{'s' * (len(some) > 1)} in {_listed(dict.fromkeys(here.say(p) for s in some.values() for p in s['holds']))}" for name, some in list(heads.items())[:4])
    return [_say("screw_reach", _warn(), f"whichever goes on first, {many} screws can't be driven: {said}. Move the screws so that no piece lies on a head, drive them from the other side, or hold one of the pieces with glue alone",
                 f"{many} screws can't be reached, whichever piece goes on first: {_listed(names)} cover each other’s screws", first["head"], float(many), dict.fromkeys((screw["piece"], q) for _, q, screw in bad))]


def _listed(names):
    names = list(names)
    return names[0] if len(names) == 1 else f"{', '.join(names[:-1])} and {names[-1]}"


def _named(screw, length, add):
    """The size in its name against the size it is drawn, because the name is what gets bought."""
    name = screw["name"]
    size = re.search(r"[×x]\s*(?:(\d+)[-\s])?(\d+)/(\d+)\s*(?:in\b|inch|\"|″)|[×x]\s*(\d+(?:\.\d+)?)\s*(in\b|inch|\"|″|mm)", name)
    if size:
        said = ((int(size[1] or 0) + int(size[2]) / int(size[3])) * 25.4) if size[3] else float(size[4]) * (1 if size[5] == "mm" else 25.4)
        # A round or hex head stands on top of the length in the name.
        if not said - 1.0 < length < said + max(1.0, 2.2 * screw["r"]):
            add("screw_size", _fail(), screw, f"a {name} is drawn {length:.1f} mm long, and its name says {said:.1f} mm. Draw the screw the person will buy", f"A {name} is drawn {length:.0f} mm long, not {said:.0f} mm")
    if WOOD_SCREW.search(name) and screw["wide"] < 1.25 * screw["r"]:
        add("screw_size", _warn(), screw, f"a {name} is drawn without its head, so the panel has no room for it. Draw the head, and cut a countersink with it", f"A {name} is drawn without its head, so the cut list has no countersink for it")
    gauge = re.search(r"#\s*(\d+)\b", name)
    if gauge and int(gauge[1]) in GAUGE and abs(2 * screw["r"] / GAUGE[int(gauge[1])] - 1) > 0.3:
        add("screw_size", _warn(), screw, f"a {name} is drawn {2 * screw['r']:.1f} mm thick, and a #{gauge[1]} screw is {GAUGE[int(gauge[1])]:.1f} mm", None)


def _undrilled(here, screw, piece, middle, length):
    """Does this screw go from face to face of a panel that has no hole there?"""
    p = here.flat[piece]
    way = (screw["tip"] - screw["head"]) / np.linalg.norm(screw["tip"] - screw["head"])
    if abs((here.back[piece][:3, :3] @ way)[2]) < 0.9 or length < 0.8 * p["thick"]:
        return False
    at = _to(here.back[piece], screw["head"] + way * middle)[:2]
    return not any(math.dist(at, hole["at"]) < max(1.5, hole["d"] / 2) for hole in p["holes"])


def _in_panel(here, screw, piece, middle, length, add):
    """How much wood is around a screw where it goes through a panel."""
    p, name = here.flat[piece], screw["name"]
    way = screw["tip"] - screw["head"]
    way = way / np.linalg.norm(way)
    at = _to(here.back[piece], screw["head"] + way * middle)
    turn = here.back[piece][:3, :3] @ way
    if abs(turn[2]) > 0.7:  # through the face
        left = _edge_gap(at[:2], p["outline"]) - screw["r"]
        if left < AROUND:
            add("hole_edge", _fail() if left < 0.5 else _warn(), screw, f"a {name} is {max(left, 0):.1f} mm from the edge of {here.say(piece)}, which will break out. Keep {AROUND:g} mm of wood beside it",
                f"A {name} is too close to the edge of {here.say(piece)}", round(left, 1))
        return
    side = min(at[2], p["thick"] - at[2]) - screw["r"]
    if side < SIDE:
        add("screw_side", _fail() if side < 0.3 else _warn(), screw, f"a {name} in the edge of {here.say(piece)} has {max(side, 0):.1f} mm of wood beside it. Put it in the middle of the {p['thick']:.1f} mm",
            f"A {name} breaks out of the side of {here.say(piece)}" if side < 0.3 else f"A {name} is close to breaking out of the side of {here.say(piece)}", round(side, 1))
    across = np.array([-turn[1], turn[0]]) / np.hypot(turn[0], turn[1])
    steps = np.arange(0.5, SPLITS + 0.5, 0.5)
    for sign in (1, -1):
        there = _inside(at[:2] + np.outer(sign * steps, across), p["outline"])
        if not there.all():
            near = float(steps[~there][0])
            add("screw_split", _warn(), screw, f"a {name} goes into the edge of {here.say(piece)} {near:.0f} mm from its end, which can split it. Keep it {SPLITS:g} mm in", f"A {name} is close to the end of {here.say(piece)}, which can split it", near)


def _covers(solid, box, screw):
    from build123d import Cylinder, Plane, Vector

    out = (screw["head"] - screw["tip"]) / np.linalg.norm(screw["head"] - screw["tip"])
    low, high = np.minimum(screw["head"], screw["head"] + out * 5) - screw["wide"], np.maximum(screw["head"], screw["head"] + out * 5) + screw["wide"]
    if not _near(box, low, high):
        return False
    over = Plane(Vector(*map(float, screw["head"] + out * 2.6)), z_dir=Vector(*map(float, out))) * Cylinder(screw["wide"], 5)
    both = over & solid
    return bool(both) and both.volume > SHARED


def _met(here):
    out, said = [], set()
    ends = [(s["head"], s["tip"], s["r"]) for s in here.screws]
    for n, (a, b, r) in enumerate(ends):
        for m in range(n + 1, len(ends)):
            c, d, q = ends[m]
            if np.any(np.maximum(a, b) + r + q < np.minimum(c, d)) or np.any(np.maximum(c, d) + r + q < np.minimum(a, b)):
                continue
            gap, spot = _apart(a, b, c, d)
            if gap < r + q - 0.05:
                one, other = here.screws[n], here.screws[m]
                key = tuple(sorted([one["name"], other["name"]])), tuple(sorted({here.names[p] for s in (one, other) for p in s.get("through", ())}))
                if key not in said:
                    said.add(key)
                    where = " and ".join(key[1][:3]) or "the wood"
                    out.append(_say("screws_meet", _fail(), f"a {one['name']} and a {other['name']} run into each other inside {where}. Move one by {r + q - gap + 2:.0f} mm", f"Two screws run into each other inside {where}", spot, round(gap, 1)))
    return out


def _apart(a, b, c, d):
    """How close two lines from end to end come, and where."""
    u, v, w = b - a, d - c, a - c
    uu, uv, vv, uw, vw = u @ u, u @ v, v @ v, u @ w, v @ w
    det = uu * vv - uv * uv
    s = np.clip((uv * vw - vv * uw) / det, 0, 1) if det > 1e-9 else 0.0
    t = np.clip((uv * s + vw) / vv, 0, 1)
    s = np.clip((uv * t - uw) / uu, 0, 1)
    p, q = a + u * s, c + v * t
    return float(np.linalg.norm(p - q)), (p + q) / 2


def _holes(here):
    """Holes that aren't for a screw nurb sees, too near an edge."""
    out, said = [], set()
    for piece, p in here.flat.items():
        # A laser doesn't push on the wood beside a hole, and laser.py has its own least for that.
        for hole in p["holes"] if here.made[piece].how == "sheet" else ():
            left = _edge_gap(np.array(hole["at"]), p["outline"]) - hole["d"] / 2
            spot = _to(p["at"], np.array([*hole["at"], p["thick"] / 2]))
            if left < AROUND and here.names[piece] not in said and not any(_on(s, spot) for s in here.screws):
                said.add(here.names[piece])
                out.append(_say("hole_edge", _warn(), f"a {hole['d']:.1f} mm hole is {max(left, 0):.1f} mm from the edge of {here.say(piece)}, which will break out. Keep {AROUND:g} mm of wood beside it",
                                f"A hole is too close to the edge of {here.say(piece)}", spot, round(left, 1)))
    return out


def _on(screw, spot):
    way = screw["tip"] - screw["head"]
    t = np.clip((spot - screw["head"]) @ way / (way @ way), 0, 1)
    return np.linalg.norm(screw["head"] + way * t - spot) < 1.5


def _flats(solid, held):
    """(ways, middles, [corners, ...]) of a piece's flat faces, asked of the kernel once: a box of finger
    joints has forty faces a side, and every pair of them is compared."""
    from build123d import GeomType

    if id(solid) not in held:
        rows = [(tuple(f.normal_at(f.center())), tuple(f.center()), np.array([tuple(v) for v in f.vertices()])) for f in solid.faces() if f.geom_type == GeomType.PLANE]
        held[id(solid)] = np.array([r[0] for r in rows]).reshape(-1, 3), np.array([r[1] for r in rows]).reshape(-1, 3), [r[2] for r in rows]
    return held[id(solid)]


def facing(a, b, within=ROOM, held=None):
    """[(way from a to b, gap)] for the flat sides of two pieces that look at each other this close, over some area.
    `held` keeps what was read off each while somebody compares many."""
    held = {} if held is None else held
    (ways, middles, corners), (others, theirs, its) = _flats(a, held), _flats(b, held)
    out = []
    for way, middle, mine in zip(ways, middles, corners):
        gaps = (theirs - middle) @ way
        near = np.nonzero((others @ way <= -0.99999) & (gaps > -MEET) & (gaps <= within))[0]
        if not len(near) or not len(mine):
            continue
        side = np.cross(way, (1, 0, 0) if abs(way[0]) < 0.9 else (0, 1, 0))
        side /= np.linalg.norm(side)
        frame = np.stack([side, np.cross(way, side)])
        p = mine @ frame.T
        for k in near:
            if not len(its[k]):
                continue
            q = its[k] @ frame.T
            if (np.minimum(p.max(axis=0), q.max(axis=0)) - np.maximum(p.min(axis=0), q.min(axis=0)) > 0.5).all():
                out.append((way, float(gaps[k])))
    return out


def _on_the_ground(here, touching):
    """What lies flat on the ground next to the rest, like coasters beside their holder: nothing has to hold it.
    One inside what is joined, like the bottom of a box cut too small, isn't beside it."""
    ground = min(box.min.Z for box in here.boxes.values())
    joined = [here.boxes[p] for p, others in touching.items() if others]
    if not joined:
        return set()
    low, high = np.min([tuple(box.min) for box in joined], axis=0), np.max([tuple(box.max) for box in joined], axis=0)
    out = set()
    for piece, others in touching.items():
        box = here.boxes[piece]
        (x0, y0, z0), (x1, y1, z1) = tuple(box.min), tuple(box.max)
        flat = z0 - ground < 0.5 and z1 - z0 < min(x1 - x0, y1 - y0)
        if not others and flat and (x1 <= low[0] or x0 >= high[0] or y1 <= low[1] or y0 >= high[1]):
            out.add(piece)
    return out


def _meeting(here):
    """Do the pieces a screw holds touch, is a panel left standing by itself, and what room is there beside it?"""
    out, said = [], set()
    ids = list(here.flat)
    here.meets = []
    touching = {p: set() for p in here.cut}
    gaps, flats = {}, {}
    for n, a in enumerate(ids):
        for b in ids[n + 1 :]:
            one, other = here.boxes[a], here.boxes[b]
            if any(max(lo, lj) - min(hi, hj) > ROOM for lo, hi, lj, hj in zip(tuple(one.min), tuple(one.max), tuple(other.min), tuple(other.max))):
                continue
            rows = facing(here.solids[a], here.solids[b], held=flats)
            here.meets += [{"a": a, "b": b, "way": [round(float(v), 6) for v in way], "gap": round(max(gap, 0.0), 4)} for way, gap in rows]
            gap = min((g for _, g in rows), default=None)
            if gap is None or gap > MEET:
                gap = here.solids[a].distance_to(here.solids[b])
            gaps[a, b] = gaps[b, a] = gap
            if gap <= MEET:
                touching[a].add(b)
                touching[b].add(a)
    for screw, through in here.joins:
        for (a, *_), (b, *_) in zip(through, through[1:]):
            gap = gaps.get((a, b))
            if gap is None:
                gap = here.solids[a].distance_to(here.solids[b])
            key = frozenset((here.names[a], here.names[b]))
            if gap > MEET and key not in said:
                said.add(key)
                out.append(_say("panels_meet", _fail(), f"a {screw['name']} joins {here.say(a)} and {here.say(b)}, and they are {gap:.2f} mm apart. Make them touch", f"{here.say(a)} and {here.say(b)} don't meet where a screw joins them", screw["head"], round(gap, 2)))
            for piece in (a, b):
                touching.setdefault(piece, set()).add(b if piece == a else a)
    # What turns on a hinge or runs on a slide has room beside it on purpose.
    moving = [p for p, m in here.made.items() if m and m.how == "bought" and re.search(r"\b(hinge|slide|runner|glide|track)s?\b", m.name, re.I)]
    swings = {p for p in ids if any(_boxes_near(here.boxes[p], here.boxes[q], 1.0) and here.solids[p].distance_to(here.solids[q]) < 1.0 for q in moving)}
    close = {}
    for (a, b), gap in gaps.items():
        # Nor does a drawer touch the case it runs in, when each was put together by itself.
        apart = a.split(".")[0] != b.split(".")[0] and "." in a + b
        if a < b and MEET < gap < NEARLY and not apart and not swings & {a, b}:
            close.setdefault((here.say(a), here.say(b)), gap)
    if close:
        (a, b), gap = min(close.items(), key=lambda row: row[1])
        more = f", and {len(close) - 1} more pairs like it" if len(close) > 1 else ""
        out.append(_say("panels_meet", _warn(), f"{a} and {b} are {gap:.2f} mm apart{more}. If they should touch, a size is wrong. If one slides past the other, leave it", f"{a} and {b} almost touch, with {gap:.1f} mm between them{more}", value=round(gap, 2)))
    out += _loose(here, touching)
    lying = _on_the_ground(here, touching)
    for piece, others in touching.items():
        if piece in here.flat and not others and len(here.solids) > 1 and piece not in lying:
            solid, box = here.solids[piece], here.boxes[piece]
            low, high = np.array(tuple(box.min)) - 1, np.array(tuple(box.max)) + 1
            if not any(q != piece and _near(here.boxes[q], low, high) and solid.distance_to(here.solids[q]) <= 1.0 for q in here.solids):
                out.append(_say("panels_meet", _warn(), f"{here.say(piece)} touches nothing, so nothing holds it", f"{here.say(piece)} touches nothing, so nothing holds it", pieces=[(piece,)]))
    return out


def _loose(here, touching):
    """Panels that only stand against others, with no screw, no groove, no glue and nothing bought to hold them."""
    held = {piece for s in here.screws for piece in s.get("through", ())} | here.glued
    sides = {}
    for row in here.meets:
        if row["gap"] <= MEET:
            sides.setdefault((row["a"], row["b"]), []).append(np.array(row["way"]))
    for pair, ways in sides.items():
        # Met from more than one side, it sits in a groove or on a ledge cut for it.
        if any(a @ b < 0.99 for n, a in enumerate(ways) for b in ways[n + 1 :]):
            held |= set(pair)
    names, loose = [], []
    for piece, others in touching.items():
        if piece not in here.flat or piece in held or not others:
            continue
        box = here.boxes[piece]
        if any(m and m.how not in making.CUT and q not in here.held and _boxes_near(here.boxes[q], box, 1.0) and here.solids[q].distance_to(here.solids[piece]) < 1.0 for q, m in here.made.items()):
            continue
        names.append(here.say(piece))
        loose.append(piece)
    if not names:
        return []
    names = list(dict.fromkeys(names))
    said = ", ".join(names[:4]) + (f" and {len(names) - 4} more" if len(names) > 4 else "")
    return [_say("panel_loose", _warn(), f"nothing holds {said}: no screw, no groove. Add screws, or a groove if they have the tool for it. If it is glued, say so with glued(). If it stays loose, tell the person", f"Nothing holds {said} in place: no screw, no groove, no glue. Ask for a way to hold it, unless it is meant to come off", pieces=[tuple(loose)])]


def _tipping(here):
    """How far it leans before it goes over, for what is on wheels or taller than it is deep."""
    from scipy.spatial import ConvexHull, QhullError

    from . import builder

    names = " ".join(m.name.lower() for m in here.made.values() if m)
    wheels = bool(re.search(r"\b(caster|castor|wheel)s?\b", names))
    if any(re.search(r"\b(wall|studs?|pegboard|joists?)\b", thing, re.I) for thing in here.against):
        return []
    if re.search(r"\b(wall (screw|anchor|bracket|strap)|french cleat|anti-tip|z-clip)s?\b", names):
        return []
    points, weight, middle = {}, 0.0, np.zeros(3)
    for piece, solid in here.solids.items():
        points[piece] = np.asarray(builder.to_mesh(solid, 0.5).vertices, dtype=float)
        mark = here.made[piece]
        mass = solid.volume * WEIGHS[mark.how if mark else None] / 1e6
        weight += mass
        middle += mass * np.array(tuple(solid.center()))
    every = np.concatenate(list(points.values()))
    low, high = every.min(axis=0), every.max(axis=0)
    size = high - low
    if not weight or not (wheels or size[2] > max(TALL, min(size[:2]))):
        return []
    middle /= weight
    feet = []
    for piece, mine in points.items():
        on = mine[mine[:, 2] < low[2] + 3]
        if not len(on):
            continue
        mark = here.made[piece]
        if mark and re.search(r"\b(caster|castor)s?\b", mark.name, re.I) and not re.search(r"\b(rigid|fixed)\b", mark.name, re.I):
            # A swivel wheel turns in under it as it rolls, so it is taken there.
            stem = mine[mine[:, 2] > mine[:, 2].max() - 3][:, :2].mean(axis=0)
            swing = np.linalg.norm(on[:, :2].mean(axis=0) - stem)
            toward = middle[:2] - stem
            feet.append(stem + toward / max(np.linalg.norm(toward), 1e-9) * swing)
        else:
            feet += list(on[:, :2])
    feet = np.array(feet)
    try:
        hull = feet[ConvexHull(feet).vertices]
    except (QhullError, ValueError):
        return []
    # The body it loads: what stands above its bottom third, not the base it stands on.
    upper = every[every[:, 2] > low[2] + size[2] / 3]
    worst = None
    for a, b in zip(hull, np.roll(hull, -1, axis=0)):
        out = np.array([b[1] - a[1], a[0] - b[0]]) / max(np.linalg.norm(b - a), 1e-9)
        if np.linalg.norm(b - a) < 20:
            continue
        reach = upper[:, :2] @ out
        load = reach.max() - np.ptp(reach) / 8
        lean = (a @ out - (middle[:2] @ out + LOAD * load) / (1 + LOAD), (middle[2] - low[2] + LOAD * size[2] / 2) / (1 + LOAD))
        empty = math.degrees(math.atan2(a @ out - middle[:2] @ out, middle[2] - low[2]))
        angle = math.degrees(math.atan2(*lean))
        if worst is None or angle < worst[0]:
            worst = angle, empty, out
    if worst is None or min(worst[:2]) > TIPS:
        return []
    angle, empty, out = worst
    load = LOAD * weight
    when = f"at a {max(angle, 0):.0f}° lean" if angle > 0.5 else "standing still"
    fix = "Make the base deeper or move the wheels out" if wheels else "Fix it to the wall or make it deeper"
    return [_say("tipping", _warn(),
                 f"nurb's own estimate: it tips {when} with a guessed {load:.0f} kg standing against that side, and at {max(empty, 0):.0f}° empty (about {weight:.0f} kg). It goes over toward ({out[0]:.1f}, {out[1]:.1f}). {fix}. Tell the person",
                 f"It could tip over. nurb's estimate is that it goes {when} with {load:.0f} kg standing against one side, which is a guess at the load. {fix}", value=round(angle, 1))]


def for_serve(shape):
    """What `sheets.py` needs that the panels don't say by themselves: which face which, and what each screw goes through."""
    here = shop(shape)
    if here is None or not hasattr(here, "meets"):
        return None
    return {
        "meets": [row for row in here.meets if all(here.made[row[side]].how == "sheet" for side in "ab")],
        "screws": [{"name": s["name"], "piece": s["piece"], "r": round(s["r"], 3), "through": [p for p, *_ in rows]} for s, rows in here.joins],
    }
