"""How each piece is made. Nothing said means printed. made() says what is not: cut from
sheet, bought or ordered, so Print holds only prints and Assemble calls things what they are.

The mark rides on the solid like the rest of what a build records, and everything that asks
whether a piece is printed asks `of`.
"""

import ast
import contextvars
import copy
import re
from dataclasses import dataclass

from . import leather_known

WAYS = ("sheet", "cnc", "laser", "cutter", "leather", "bought", "ordered")
# The ones cut flat at home, which share one run of letters.
CUT = ("sheet", "cnc", "laser", "cutter", "leather")
# What a person does about each, in the order they do it. None is a print.
ORDER = ("sheet", "cnc", "laser", "cutter", "leather", None, "ordered", "bought")
# The color of a piece nobody gave one, when it is not a print: wood, then metal.
WOOD = "#dcb582"
METAL = "#8e9299"
LEATHER = "#a86f42"
WOODS = ("ply", "wood", "mdf", "osb", "birch", "oak", "pine", "maple", "walnut", "cedar", "fir", "melamine", "particle")

# The color a material's own name says, the longer names first, for vinyl, card and felt.
NAMED = {
    "rose gold": "#C98B7A",
    "charcoal": "#3C4148",
    "ochre|mustard": "#C8902B",
    "rust|terracotta|brick": "#A84A2C",
    "coral|salmon": "#EE7F6B",
    "moss|sage|forest": "#5F7A4A",
    "cyan": "#28A9C9",
    "copper|bronze": "#A9673D",
    "navy": "#1F2A52",
    "teal|turquoise|aqua": "#1E8C8C",
    "maroon|burgundy|wine": "#6D1F2E",
    "light blue|sky blue|baby blue": "#7DB4E0",
    "black": "#1B1D21",
    "white": "#D9DEE4",
    "cream|ivory": "#E9DAB6",
    "silver": "#A9B0B8",
    "gray|grey": "#6F7680",
    "gold": "#D09A1E",
    "yellow": "#F2C230",
    "orange": "#E8792B",
    "red": "#C62F2F",
    "pink": "#E58AA8",
    "magenta": "#C2307F",
    "purple|violet|lavender|lilac": "#7A4FA3",
    "blue": "#2B62C4",
    "mint": "#9AD3B9",
    "lime": "#93C13D",
    "olive": "#6E7434",
    "green": "#2F8A4C",
    "brown|kraft": "#8D6240",
    "tan|beige": "#CDB08A",
}

# The names the build running now has marked. builder.build opens it.
MARKS = contextvars.ContextVar("nurb_making", default=None)


@dataclass(frozen=True)
class Made:
    how: str
    name: str
    material: str | None = None
    grain: str | None = None


# A screw that holds the thing to the wall, by its own name.
# "M8 x 150 DIN 931": a size and a standard, and no word for what it is. 975 and 976 are threaded rods.
NAMELESS = re.compile(r"M\d+(\.\d)?\s*[x×]\s*\d+( ?mm)?,?( (DIN|ISO|EN)( (EN|ISO))* ?(?!97[56])\d+)?", re.I)
WALL_SCREW = re.compile(r"\bwall (screw|anchor|plug)s?\b|\binto (the |a )?(wall|studs?|joists?)\b", re.I)
GRAINS = ("long", "short", "any")
# Sheets that look the same every way round.
NO_GRAIN = ("mdf", "hdf", "particle", "chipboard", "osb", "melamine", "hardboard", "acrylic")
# Letters nobody reads as another letter or a number, written on a panel in pencil.
LETTERS = "ABCDEFGHJKMNPRSTUVWXYZ"


def made(solid, how, name, material=None, grain=None):
    """Say that a piece is not printed, and how the person gets it. Returns the piece.

    how: "sheet" for a flat piece cut from sheet with a saw, like plywood. "cnc" for one cut on
        the person's own CNC router. "laser" for one cut on their own laser. "cutter" for vinyl, iron-on, card, felt and the like, cut on their own
        cutting machine, such as a Cricut. "leather" for a piece from leather() and the calls like it. "bought" for a finished thing from a shop, like a screw or a caster.
        "ordered" for one a cutting service makes.
    name: what the person calls it. For something bought, what to ask for in the shop, like
        "#8 × 2 in wood screw". What is in the package of another thing says so, like "Tube, comes with
        the pump", and is on no list to buy.
    material: for all but "bought", like "3/4 in plywood". The thickness is the solid's own.
    grain: for "sheet", which way the wood's lines run: along its "long" side, which it is when you
        don't say, along its "short" side, or "any" when nobody will see it, which wastes less.

    A piece is printed unless this says otherwise.
    """
    from .assembly import _active

    if how not in WAYS:
        if how == "printed":
            raise ValueError("leave out made() for a printed piece: a piece is printed unless made() says otherwise")
        raise ValueError(f'made() needs how="sheet", "cnc", "laser", "cutter", "leather", "bought" or "ordered", not {how!r}')
    if not isinstance(name, str) or not name.strip():
        raise ValueError('made() needs the name the person will read, like made(panel, "sheet", "Left end", material="3/4 in plywood")')
    if how == "bought" and material is not None:
        raise ValueError("a bought piece has no material: put what to ask for in its name")
    if how != "bought" and (not isinstance(material, str) or not material.strip()):
        like = {"sheet": "3/4 in plywood", "cnc": "3/4 in plywood", "laser": "1/8 in birch plywood", "cutter": "red iron-on vinyl", "leather": "vegetable-tanned leather"}.get(how, "3 mm mild steel")
        raise ValueError(f'made({name!r}) needs its material, like material="{like}"')
    if grain is not None and (how != "sheet" or grain not in GRAINS):
        raise ValueError(f'made({name!r}): grain is "long", "short" or "any", and only for a piece cut from sheet')
    if getattr(solid, "volume", 0) <= 0:
        raise ValueError(f"made({name!r}) needs a solid")
    if (how == "leather") != hasattr(solid, "hide"):
        raise ValueError(f'made({name!r}): "leather" is for the pieces that leather(), leather_fold(), leather_mold() and leather_gusset() make, and those are always "leather", however they are cut')
    if getattr(solid, "_nurb_scene", None) is not None:
        raise ValueError("made() is for one piece, not an assembly: mark each piece it returns")
    if hasattr(solid, "_nurb_instances"):
        raise ValueError(f"made({name!r}) marks a part that use() placed: call made() in that part's own file, on what it returns")
    rec = _active[-1] if _active else None
    if rec is not None and id(solid) in rec.obstacles:
        raise ValueError(f"{name!r} is an obstacle(), which is already there. Use made() for what the person has to get, and only one of the two")
    # A mark on the caller's own solid would also be on the printed piece they go on to make from it.
    out = solid if rec is not None and id(solid) in rec.hinges else copy.copy(solid)
    if how == "bought" and NAMELESS.fullmatch(name.strip()):
        name = f"{name.strip()} bolt"  # the steps said "Put 6 DINs on the rack", and no screwdriver or wrench came with it
    out._nurb_made = Made(how, " ".join(name.split()), " ".join(material.split()) if material else None, grain)
    out.label = out._nurb_made.name
    marks = MARKS.get()
    if marks is not None:
        marks.add(out.label)
    return out


def glued(*pieces, glue=None):
    """Say that these pieces are glued to each other, wherever two of them touch. Make lists the glue to
    buy, and Assemble says it in the step where they meet.

    pieces: as you return them, after Pos() and Rot(). A folded card piece by itself means its own tabs.
    glue: only when the kind matters, like "waterproof wood glue" for something outdoors.

    Screws and glue together are normal. nurb checks that the pieces touch, never that a joint is strong.
    """
    from .assembly import _active

    if glue is not None and (not isinstance(glue, str) or not glue.strip()):
        raise ValueError('glue= is the name to ask for in the shop, like glue="waterproof wood glue"')
    glue = " ".join(glue.split()) if glue else None
    if any(not hasattr(piece, "label") for piece in pieces):
        raise ValueError("glued() takes the pieces themselves, like glued(left, right, bottom), or glued(*sides, bottom) for a list")
    if len(pieces) == 1 and of(pieces[0]) is not None and of(pieces[0]).how == "cutter":
        pieces[0]._nurb_tabs = glue or ""
        return
    if len({id(piece) for piece in pieces}) < 2:
        raise ValueError("glued() needs at least two pieces, the ones that are glued to each other")
    if not _active:
        raise ValueError("call glued() in the @assembly that returns these pieces")
    _active[-1].glued.append((pieces, glue))


def of(solid):
    """How this piece is made, or None for a print."""
    return getattr(solid, "_nurb_made", None)


def settled(solid):
    """Refuses a piece that was changed after made(). The kernel makes a new shape then, without
    the mark and still with its name. Guessing which one it is could call a print bought, and
    nobody would check or print it."""
    if solid is None or of(solid) is not None or hasattr(solid, "_nurb_instances"):
        return
    name = getattr(solid, "label", "")
    if name and name in (MARKS.get() or ()):
        raise ValueError(
            f"{name!r} was changed after made(), so nothing says how it is made any more. Call made() last, "
            "after every cut, edge and color. If this is another piece that is printed, give it a name of its own: piece.label = \"...\""
        )


def leaves(shape):
    """[{piece, name, solid, made}] for every piece of a build, as `builder.printed_parts` lists
    them, or None when all of it is printed, which is every build that never calls made()."""
    from . import builder

    if getattr(shape, "_nurb_scene", None) is None:
        return [{"piece": "", "name": None, "solid": shape, "made": of(shape)}] if of(shape) else None
    found = _every(shape)
    return found if any(one["made"] for one in found) else None


def _every(shape):
    from . import builder

    sets, places = builder.in_place(shape._nurb_scene), set(shape._nurb_scene.places)
    return [
        {"piece": piece, "name": name, "solid": solid, "made": of(solid), "prints": piece in places or any(not at or piece.startswith(f"{at}.") for at in sets)}
        for piece, name, solid in builder.printed_parts(shape)
    ]


def gluing(shape):
    """`leaves` for whoever asks about the glue, which prints have too: a faceplate glued into its
    recess. None when nothing in the design is made() or glued()."""
    def glued(one):
        scene = getattr(one, "_nurb_scene", None)
        return scene is not None and (bool(scene.glued) or any(map(glued, [h.solid for h in scene.hinges] + scene.statics)))

    return leaves(shape) or (_every(shape) if glued(shape) else None)


# "Tube, cut from the meter that comes with the pump": it is drawn, and nobody buys it by itself. A slide that "comes with
# screws" is still to buy.
ALONG = re.compile(r"\bcomes? with the\b", re.I)


def loose(one):
    """A solid that nothing prints and nobody said how to get: drawn in the assembly itself, or
    a part changed there after use() that changed.py can't follow. What prints in place is printed, whoever drew it."""
    return one["made"] is None and not one["prints"]


def drawn(shape):
    """The rows of `leaves` for what an assembly only draws, without made() or obstacle(): a phone, or a key somebody meant to
    print. nurb can't tell which, so `findings` names them."""
    return [one for one in _every(shape) if _drawn(one)]


def _drawn(one):
    # What was a printed part has a finding of its own, and a posed body prints with the rest of its part.
    return loose(one) and not hasattr(one["solid"], "_nurb_lost") and not hasattr(one["solid"], "_nurb_posed")


def only_drawn(shape):
    """Their names, for the agent."""
    return _named(shape, drawn(shape))


def _named(shape, rows):
    """What to call these rows of `leaves`, each kind once with how many there are: by its own name, and by the assembly that draws it."""
    count = {}
    for one in rows:
        scene, *below = shape._nurb_scene, *map(int, one["piece"].split("."))
        for n in below[:-1]:
            scene = ([h.solid for h in scene.hinges] + scene.statics)[n]._nurb_scene
        key = _spoken(one["solid"]), _plain(scene.name), len(below) > 1
        count[key] = count.get(key, 0) + 1
    return [
        (f"{name} in {where}" if inside else name) + (f" ({n})" if n > 1 else "") if name else f"{n} pieces of {where}" if n > 1 else f"a piece of {where}"
        for (name, where, inside), n in count.items()
    ]


def size(solid):
    """{size: [longest, across], thick} in mm for a flat piece, or {size: [x, y, z]} for any
    other: across its biggest flat face, squared up to its own edges and not to the world."""
    from . import checks

    if not hasattr(solid, "wrapped"):  # a Mesh, which has no faces to read a sheet off
        low, high = solid.trimesh.bounds
        return {"size": sorted((round(float(v), 1) for v in high - low), reverse=True)}
    return dict(checks.kept(solid, "made size", lambda: _size(solid)))


def _size(solid):
    import numpy as np
    from build123d import GeomType
    from scipy.spatial import ConvexHull

    from . import builder

    points = np.asarray(builder.to_mesh(solid, 0.05).vertices)
    box = {"size": sorted((round(float(v), 1) for v in np.ptp(points, axis=0)), reverse=True)}
    planes = [face for face in solid.faces() if face.geom_type == GeomType.PLANE]
    if not planes:
        return box
    biggest = max(planes, key=lambda face: face.area)
    out = np.array(tuple(biggest.normal_at(biggest.center())))
    thick = float(np.ptp(points @ out))
    side = np.cross(out, (1, 0, 0) if abs(out[0]) < 0.9 else (0, 1, 0))
    side /= np.linalg.norm(side)
    flat = np.stack([points @ side, points @ np.cross(out, side)], axis=1)
    corners = flat[ConvexHull(flat).vertices]
    edges = np.roll(corners, -1, axis=0) - corners
    lengths = np.linalg.norm(edges, axis=1)
    turns = np.arctan2(edges[:, 1], edges[:, 0]) % (np.pi / 2)
    # The way most of its outline runs. The smallest box round a panel with a corner cut off is a tilted one.
    best = max(turns, key=lambda t: round(float(lengths[np.abs((turns - t + np.pi / 4) % (np.pi / 2) - np.pi / 4) < 0.005].sum()), 2))
    turn = np.array([[np.cos(best), -np.sin(best)], [np.sin(best), np.cos(best)]])
    across = sorted((float(v) for v in np.ptp(flat @ turn, axis=0)), reverse=True)
    # The same all the way through, but for rounded edges and pockets.
    if thick > across[1] or abs(solid.volume / (biggest.area * thick) - 1) > 0.15:
        return box
    return {"size": [round(v, 1) for v in across], "thick": round(thick, 2)}


def _touch(a, b, held):
    """Do these two meet over some area, so that there is something to glue? Along an edge is not enough."""
    from build123d import GeomType, Vertex

    from . import wood

    def near(one, other):
        return wood._boxes_near(one.bounding_box(), other.bounding_box(), wood.MEET)

    if not near(a, b):
        return False
    if not (hasattr(a, "wrapped") and hasattr(b, "wrapped")):
        return True
    for one in (a, b):
        if id(one) not in held:
            faces = one.faces()
            held[id(one)] = [(face, face.normal_at(face.center()), face.center()) for face in faces if face.geom_type == GeomType.PLANE], [face for face in faces if face.geom_type != GeomType.PLANE]
    (flat, round_), (its_flat, its_round) = held[id(a)], held[id(b)]
    for face, way, middle in flat:
        for other, its_way, its_middle in its_flat:
            gap = (its_middle - middle).dot(way)
            if way.dot(its_way) > -0.9999 or abs(gap) > wood.MEET or not near(face, other):
                continue
            shared = face.translate(way * gap) & other
            if shared is not None and sum(one.area for one in shared.faces()) > 1.0:
                # That settles how far apart they are, which takes the kernel far longer to say of two boards full of fingers.
                return abs(gap) < wood.MEET - 1e-6 or a.distance_to(b) <= wood.MEET
    if a.distance_to(b) > wood.MEET:
        return False
    # A dowel in its hole: a good part of one round side lies against the other piece.
    for faces, other in ((round_, b), (its_round, a)):
        for face in faces:
            if near(face, other) and face.distance_to(other) <= wood.MEET:
                spots = [face.position_at((u + 0.5) / 6, (v + 0.5) / 6) for u in range(6) for v in range(6)]
                if sum(other.distance_to(Vertex(spot)) <= wood.MEET for spot in spots) >= 6:
                    return True
    # One inside the other is a mistake with a check of its own.
    shared = a & b
    return shared is not None and sum(solid.volume for solid in shared.solids()) > wood.SHARED


def glue(shape, found):
    """[{glue, named, pieces, joints, tabs}] for every glued() in a build, with the places `leaves` gave the pieces:
    `joints` is {place: the places it touches} and `tabs` a folded piece glued to itself. `pieces` keeps one list for
    each one named, since a smaller assembly is several."""
    kept = vars(shape).get("_nurb_glue")
    if kept is not None:
        return kept
    out, held = [], {}
    solids = {one["piece"]: one["solid"] for one in found}
    wooden = {one["piece"]: one["made"] is not None and _wooden(one["made"]) for one in found}

    def add(pieces, name, tabs=False):
        places = [place for piece in pieces for place in piece]
        joints = {place: [] for place in places}
        for n, one in enumerate(pieces):
            for a in one:
                for b in [b for other in pieces[n + 1 :] for b in other]:
                    if _touch(solids[a], solids[b], held):
                        joints[a].append(b)
                        joints[b].append(a)
        said = name or ("wood glue" if all(wooden[place] for place in places) else "glue")
        out.append({"glue": said[0].upper() + said[1:], "named": name or "", "pieces": pieces, "joints": joints, "tabs": tabs})

    def walk(one, under):
        scene = getattr(one, "_nurb_scene", None)
        if scene is None:
            return
        for places, name in scene.glued:
            add([[p for p in solids if p == under + place or p.startswith(f"{under}{place}.")] for place in places], name)
        for i, solid in enumerate([h.solid for h in scene.hinges] + scene.statics):
            walk(solid, f"{under}{i}.")

    walk(shape, "")
    for piece, solid in solids.items():
        if (name := getattr(solid, "_nurb_tabs", None)) is not None:
            add([[piece]], name, tabs=True)
    shape._nurb_glue = out
    return out


def _wooden(mark):
    """Does wood glue hold this? What is bought says so by its name, and a felt pad for wood floors isn't wood."""
    if mark.how == "bought":
        return bool(re.search(r"\b(wood(en)?|dowels?)\b", mark.name, re.I)) and not re.search(r"\b(for|steel|brass|alumin(i)?um|metal|plastic|nylon|felt|rubber|magnets?)\b", mark.name, re.I)
    return "melamine" not in mark.material.lower() and any(wood in mark.material.lower() for wood in WOODS)


def glue_told(shape, found):
    """What the GLB says about each glued piece, for the steps: {piece: [{glue, named, to}]}. `named` is the design's own words for it, if it has any. Nothing in `to` is its own tabs."""
    out = {}
    for group in glue(shape, found):
        for place, others in group["joints"].items():
            if others or group["tabs"]:
                out.setdefault(place, []).append({"glue": group["glue"], "named": group["named"], "to": others})
    return out


def _spoken(solid):
    name = (getattr(solid, "label", "") or "").replace("_", " ")
    return name[:1].upper() + name[1:]


def grain(mark):
    return mark.grain or ("any" if any(word in mark.material.lower() for word in NO_GRAIN) else "long")


def _sheet_rows(found, cut):
    """{piece: letter and size} for what is cut from sheet: one letter for every panel that is
    the same, the longest first, as somebody writes it on the wood and finds it in the steps."""
    from . import cutter_read, panels
    from .leather_known import alike as same_leather

    kinds = []
    for one in found:
        if (read := cut.get(one["piece"])) is None:
            continue
        mark = one["made"]
        key = mark.name, mark.material, grain(mark), mark.how
        same = next((kind for kind in kinds if kind["key"] == key and (cutter_read.alike(kind["read"], read) if mark.how == "cutter" else same_leather(kind["read"], read) if mark.how == "leather" else panels.alike(kind["read"], read) and _marked(kind["read"], read) if "at" in read else kind["read"].get("problem") == read["problem"] and size(kind["solid"]) == size(one["solid"]))), None)
        if same:
            same["pieces"].append(one["piece"])
        else:
            kinds.append({"key": key, "read": read, "solid": one["solid"], "pieces": [one["piece"]]})
    for kind in kinds:
        read = kind["read"]
        kind["size"] = [round(v, 1) for v in read["size"]] if "at" in read else size(kind["solid"])["size"]
    kinds.sort(key=lambda kind: (-kind["size"][0], -kind["size"][1], kind["key"]))
    names = [kind["key"][0] for kind in kinds]
    out = {}
    for n, kind in enumerate(kinds):
        letter = LETTERS[n] if n < len(LETTERS) else LETTERS[n // len(LETTERS) - 1] + LETTERS[n % len(LETTERS)]
        name = kind["key"][0]
        for piece in kind["pieces"]:
            out[piece] = {"called": name if names.count(name) == 1 else f"{name} {letter}", "letter": letter, **({"grain": kind["key"][2]} if kind["key"][3] == "sheet" else {})}
            if "at" in kind["read"]:
                out[piece].update(size=kind["size"], thick=round(kind["read"]["thick"], 2))
            else:
                out[piece].update(size(kind["solid"]))
    return out


def _marked(a, b):
    """Has a laser the same to engrave on both, or a router the same pockets, the same way round?"""
    from . import panels

    mine, its = a.get("engraved", []), b.get("engraved", [])
    return not (mine or its) or (panels._close(mine, its) and panels._same(panels._turned(a, False, False), panels._turned(b, False, False)))


def _flat_size(solid):
    """The size of an ordered piece, the one in its file when it has one."""
    from . import panels

    read = panels.read(solid)
    if "problem" in read:
        return size(solid)
    return {"size": [round(v, 1) for v in read["size"]], "thick": round(read["thick"], 2)}


def _shapes(found):
    """{piece: a number for its outline} for what is ordered: two plates can weigh the same with holes in other places."""
    from . import panels

    kinds, out = [], {}
    for one in found:
        if one["made"] is None or one["made"].how != "ordered":
            continue
        read = panels.read(one["solid"])
        n = None if "problem" in read else next((n for n, kind in enumerate(kinds) if panels.alike(kind, read)), len(kinds))
        if n == len(kinds):
            kinds.append(read)
        out[one["piece"]] = n
    return out


def told(found, cut=None):
    """What the GLB says about each piece that is not a plain print: {piece: fields}. `cut` is
    `wood.survey` of the same pieces, for who has it already."""
    from . import wood
    from .lettered import letter

    lettered = _sheet_rows(found, wood.survey(found) if cut is None else cut)
    shapes = _shapes(found)
    out = {}
    for one in found:
        mark, solid = one["made"], one["solid"]
        if mark is None:
            if loose(one):
                out[one["piece"]] = {"how": "loose", "called": _spoken(solid) or "Piece"}
            continue
        row = {"how": mark.how, "called": mark.name}
        if mark.how in CUT:
            row.update(material=mark.material, **lettered[one["piece"]])
        elif mark.how == "ordered":
            row.update(material=mark.material, volume=round(solid.volume, 0), area=round(solid.area if hasattr(solid, "area") else solid.trimesh.area, 0), shape=shapes[one["piece"]], **_flat_size(solid))
        out[one["piece"]] = row
    rows = [{**row, "label": row["called"]} for row in out.values()]
    # Two of one thing to buy are the same however they are drawn.
    letter(rows, lambda a, b: a["how"] == "bought" == b["how"] or all(a.get(k) == b.get(k) for k in ("how", "material", "letter", "size", "thick", "volume", "area", "shape")))
    for row, of_it in zip(out.values(), rows):
        row["called"] = of_it["label"]
        row.pop("volume", None)
        row.pop("area", None)
        row.pop("shape", None)
    return out


def to_cut(found, cut, rows, how="sheet"):
    """Everything `sheets.py` lays out, or `laser.py`: a row for each letter, with what to cut and which pieces it is."""
    out = {}
    for one in found:
        piece = one["piece"]
        if piece not in cut or one["made"].how != how:
            continue
        row = rows[piece]
        kind = out.setdefault(row["letter"], {"letter": row["letter"], "name": row["called"], "material": row["material"], **({"grain": row["grain"]} if "grain" in row else {}), "pieces": []})
        kind["pieces"].append(piece)
        if len(kind["pieces"]) == 1:
            kind.update({k: v for k, v in cut[piece].items() if k != "at"})
        if "at" in cut[piece]:
            kind.setdefault("at", []).append([[round(float(v), 6) for v in line] for line in cut[piece]["at"]])
    return [out[key] for key in sorted(out, key=lambda k: (len(k), k))]


def summary(found, rows, glues=(), more=()):
    """What the page needs before anything is laid out: how many prints there are, and a row
    for everything else, the same ones in the same order as the steps list them. `glues` is `glue` of
    the same build, a row to buy for each kind, with a count of 0, which is "some". A panel comes
    without its size: that is a number somebody cuts to, and only the checked plan gives those. `more` are rows to buy
    that no piece stands for, like the hide leather is cut from."""
    listed, along = {}, []
    seams = {one["piece"] for one in found if hasattr(one["solid"], "_nurb_seam")} if more else ()
    for piece, row in rows.items():
        if piece in seams:
            continue  # thread is bought by its length
        if row["how"] == "bought" and ALONG.search(row["called"]):
            along.append(row["called"])
            continue
        if row["how"] in CUT:
            row = {k: v for k, v in row.items() if k not in ("size", "thick")}
        listed.setdefault((row["how"], row["called"]), {**row, "name": row["called"], "count": 0})["count"] += 1
    for group in glues:
        listed.setdefault(("bought", group["glue"].lower()), {"how": "bought", "name": group["glue"], "count": 0})
    for name in more:
        listed.setdefault(("bought", name.lower()), {"how": "bought", **leather_known.counted(name)})
    way = {how: n for n, how in enumerate(ORDER)}
    return {
        "printed": sum(one["made"] is None and not loose(one) for one in found),
        "rows": [{k: v for k, v in row.items() if k != "called"} for row in sorted(listed.values(), key=lambda row: (way.get(row["how"], 9), len(row.get("letter", "")), row.get("letter", "")))],
        **({"along": along} if along else {}),
    }


def by_hand(stats):
    """Is this a thing that is sewn out of leather, or folded out of sheets with lines to fold on? nurb doesn't know how that moves."""
    rows = (stats.get("making") or {}).get("rows", ())
    sewn = "_leather" in stats and not stats["making"]["printed"] and all(row["how"] in ("leather", "bought") for row in rows)
    return sewn or any(row.get("scores") for row in stats.get("_cutter") or ())


def named_color(material):
    """The color a material's name says, or None."""
    text = material.lower()
    return next((color for words, color in NAMED.items() if re.search(rf"\b({words})\b", text)), None)


def color(mark):
    """What a piece that is not printed is drawn in when nobody chose."""
    if mark.how == "cutter" and (said := named_color(mark.material)):
        return said
    if mark.name.startswith("Waxed thread"):
        return "#ead9b8"
    if mark.how == "leather":
        return named_color(mark.material) or LEATHER
    return WOOD if mark.how in CUT and any(wood in mark.material.lower() for wood in WOODS) else METAL


def findings(shape):
    """A piece that an assembly draws itself and nobody will print, cut or buy."""
    from .checks import WARN, Finding

    pieces = leaves(shape) or ()
    out = _lost(shape)
    found = drawn(shape) if getattr(shape, "_nurb_scene", None) is not None else []
    if not found:
        return [*out, *_unglued(shape, pieces or gluing(shape) or ())]
    names = _named(shape, found)
    if not pieces:
        return [*out, only_shown(shape, found), *_unglued(shape, gluing(shape) or ())]
    said = ", ".join(names[:4]) + (f" and {len(names) - 4} more" if len(names) > 4 else "")
    return [*out, Finding(
        "how_made", WARN,
        f"nothing says how to get {said}. Mark each with made() if it is cut, bought or ordered, or give it a part file and place it with use() if it is printed. If nobody has to make it, it is an obstacle()",
        plain=f"nurb doesn't know how these are made yet: {said}",
        value=float(len(found)), pieces=(tuple(one["piece"] for one in found),),
    ), *_unglued(shape, pieces)]


def only_shown(shape, rows, for_person=False):
    """That these rows of `leaves` don't print, though nothing in the design says how they are made."""
    from .checks import WARN, Finding

    said = ", ".join(_named(shape, rows))
    return Finding(
        "not_printed", WARN,
        f"{said}: drawn in the assembly itself, so shown and not on the print plate. What is printed needs a part file and use(), or print_in_place() around "
        "every piece when they print together. What is only there goes in obstacle(), and what is bought, cut or ordered in made()",
        plain=f"Only shown, not printed: {said}. To print it, ask to make it a part of its own",
        value=float(len(rows)), for_person=for_person,
    )


def _lost(shape):
    """Printed parts that an assembly changed so much that nothing says how they lie on the bed any more: see changed.py."""
    from .checks import WARN, Finding

    lost = [solid for one in _every(shape) if hasattr(solid := one["solid"], "_nurb_lost") and not one["prints"]] if getattr(shape, "_nurb_scene", None) is not None else []
    if not lost:
        return []
    names = list(dict.fromkeys(" and ".join(_plain(name) for name in solid._nurb_lost) for solid in lost))
    said = ", ".join(names)
    return [Finding(
        "not_printed", WARN,
        f"{said}: shown in the assembly and not on the print plate. After use() it was mirrored, scaled, made again or joined to something else, so nurb "
        "can't tell how it prints. Do that in the part's own file, with a keyword such as mirrored=True that use() sets, or give what is joined a part file of its own. "
        "If nobody has to print it, wrap it in obstacle()",
        plain=f"{said} won't print, because the assembly changed it too much. Ask to make it a part of its own",
        value=float(len(lost)),
    )]


def _plain(name):
    name = name.replace("_", " ")
    return name[:1].upper() + name[1:]


def _unglued(shape, found):
    """A piece named in glued() that touches none of the others."""
    from .checks import FAIL, Finding

    if not (groups := glue(shape, found)):
        return []
    rows, solids = told(found), {one["piece"]: one["solid"] for one in found}
    names = {one["piece"]: rows[one["piece"]]["called"] if one["piece"] in rows else _spoken(one["solid"]) or "a piece" for one in found}
    out = {}
    for group in groups:
        for piece in group["pieces"]:
            if group["tabs"] or any(group["joints"][place] for place in piece):
                continue
            others = [(solids[a].distance_to(solids[b]), a, b) for a in piece for other in group["pieces"] if other is not piece for b in other if all(hasattr(solids[p], "wrapped") for p in (a, b))]
            if not others:
                continue
            gap, a, b = min(others)
            where = f"{gap:.2f} mm away" if gap > 0.005 else "met only along an edge"
            out.setdefault(frozenset((names[a], names[b])), Finding(
                "glue", FAIL,
                f"glued() names {names[a]}, and it touches none of the others over an area: the nearest is {names[b]}, {where}. Glue needs two faces that meet. Fix the size or the place, or leave it out of glued()",
                plain=f"{names[a]} is meant to be glued on, but it doesn't touch {names[b]}" if gap > 0.005 else f"{names[a]} is meant to be glued on, but only an edge of it touches {names[b]}",
                value=round(gap, 2),
            ))
    return list(out.values())


def says_so(source):
    """Does this source call made()? Not a function of its own by that name."""
    if "made" not in (source or ""):
        return False
    try:
        tree = list(ast.walk(ast.parse(source)))
    except SyntaxError:
        return False
    own = any(isinstance(n, ast.FunctionDef) and n.name == "made" for n in tree) or any(
        isinstance(n, ast.ImportFrom) and n.module != "nurb" and any((a.asname or a.name) == "made" for a in n.names) for n in tree
    )
    return not own and any(isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "made" for n in tree)


def would_make(source, helpers=()):
    """Does this source mark a piece with made(), itself or through a function it calls from one of its shared files?
    For a design that never built, so nothing but its text can say."""
    if says_so(source):
        return True
    try:
        called, *others = [_calls(ast.parse(text)) for text in (source, *helpers) if text is not None]
    except SyntaxError:  # what stopped the build stops the reading too
        return re.search(r"\bmade\(", source) is not None
    if "nurb.made" in called[None]:
        return True
    known = {name: calls for other in others for name, calls in other.items() if name}
    waiting, seen = set(called[None]), set()
    while waiting:
        name = waiting.pop()
        if name in seen or name not in known:
            continue
        seen.add(name)
        if known[name] & {"made", "nurb.made"}:
            return True
        waiting |= known[name]
    return False


def _calls(tree):
    """{function: the names it calls}, and under None every name called anywhere."""
    def names(node):
        out = set()
        for call in (n.func for n in ast.walk(node) if isinstance(n, ast.Call)):
            if isinstance(call, ast.Name):
                out.add(call.id)
            elif isinstance(call, ast.Attribute):
                out |= {call.attr, "nurb.made"} if ast.unparse(call) == "nurb.made" else {call.attr}
        return out

    return {None: names(tree), **{node.name: names(node) for node in tree.body if isinstance(node, ast.FunctionDef)}}


def nothing_printed(stats):
    """Is none of what this build made a print? `stats` is the build's own."""
    ways = (stats or {}).get("making")
    return bool(ways) and not ways["printed"]


def no_file(name, shape):
    """Why there is no print file: none of it is printed."""
    mark = of(shape)
    ways = {"sheet": "cut from sheet", "cnc": "cut on a CNC router", "laser": "cut on a laser", "cutter": "cut on a cutting machine", "leather": "cut from leather", "bought": "bought", "ordered": "ordered"}
    if mark is not None:
        return f"{mark.name} is {ways[mark.how]}, not printed, so it has no print file."
    return f"Nothing in {name.replace('_', ' ')} is printed, so it has no print file."
