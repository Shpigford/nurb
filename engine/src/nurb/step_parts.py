"""What becomes of a STEP file with several parts: a part for each, and an assembly that puts them where the file has them.

`plan` finds the parts. It runs in a worker of its own (attached.py), since it needs the kernel and the file is a stranger's.
`add` makes the designs from what it says, in the serve.

A part that is in the file several times becomes one part used several times, so that a change to it is a change to each.
That is only right when the copies really are one shape, so two are held against each other everywhere (`_onto`) unless
the file itself says that they are one. A mirrored twin is another shape: nothing turns a left hand into a right one.
"""

import functools
import json
import keyword
import math
import pathlib
import re
import unicodedata

from . import db, lettered, platform_support

# More parts than this come in as one design. Each is a page, a picture and a build of its own, so a file with
# hundreds would keep nurb busy for minutes and fill the library with screws.
MOST = 100
# How often they may be placed in all.
MOST_PLACES = 1000

# How far apart two copies may be anywhere, in mm. A STEP file is written to about a hundredth of this.
NEAR = 1e-4
# A body with more faces than this is only a copy when the file says so, and no body is turned more ways than this.
MOST_FACES = 400
MOST_TURNS = 200

TITLE = 60
# What the kernel and some programs call a shape that nobody named.
NAMELESS = re.compile(r"(solid|compound|compsolid|shape|shell|none|unnamed|open cascade step translator.*)?", re.I)
# The number a program puts behind a copy: "Leg 2", "Leg:2", "Leg (2)", "Leg2".
COPY = re.compile(r"[\s_\-.:#(]*\d+\)*$")
# The same where only a number that stands apart counts, so that "Screw M3" stays one.
COUNTED = re.compile(r"[\s_\-.:#(]+(\d+)\)*$")
# What a design made here calls itself. Taking one of these names would hide the word from its own code.
TAKEN = {"part", "assembly", "import_step", "use"}


def plan(found):
    """{"parts": [...]} for what `stepfile._bodies` found, or {"many": why} when there are more than nurb takes apart.

    Each part is {"names": what the file calls its copies, "body": the number of the first, "placed": whether it stays where
    the file has it, "at": [[x, y, z, turn x, turn y, turn z] for each copy]}.
    """
    parts = []
    if len(found) > MOST_PLACES:
        return {"many": "pieces"}
    for number, (name, solid, color, at) in enumerate(found, 1):
        place = _written(at)
        # A place that nurb can't say in its own words, like one that scales: the part stays where the file has it.
        key, one = (_stem(name), color, place is not None), _Body(solid if place else solid.moved(at))
        for part in parts:
            if place and part["key"] == key and (turned := _onto(part["one"], one)) and (spot := _written(at * turned)):
                part["names"].append(name)
                part["at"].append(spot)
                break
        else:
            parts.append({"key": key, "one": one, "names": [name], "body": number, "placed": place is None or not any(place), "at": [place or [0.0] * 6]})
            if len(parts) > MOST:
                return {"many": "parts"}
    return {"parts": [{k: part[k] for k in ("names", "body", "placed", "at")} for part in parts]}


def _stem(name):
    return (COPY.sub("", name) or name).casefold()


def _written(at):
    """A place as the six numbers a design says it with, or None when they don't say it."""
    from build123d import Location

    six = [_neat(v) for v in (*at.position, *at.orientation)]
    again = Location(tuple(six[:3]), tuple(six[3:]))
    # Asked at the corners of a cube of a metre, so that a turn counts for what it does at the far end.
    for corner in ((0, 0, 0), (1000, 0, 0), (0, 1000, 0), (0, 0, 1000)):
        a, b = _put(at, corner), _put(again, corner)
        if not math.dist(a, b) <= NEAR / 10:
            return None
    return six


def _neat(value):
    """90 and not 89.99999999997."""
    short = round(value, 3)
    return (short if abs(value - short) < 1e-7 else round(value, 10)) + 0.0


def _put(at, point):
    from nanocct.gp import gp_Pnt

    moved = gp_Pnt(*point).Transformed(at.wrapped.Transformation())
    return moved.X(), moved.Y(), moved.Z()


class _Body:
    """A solid with what it is compared by, each worked out when it is first asked for."""

    def __init__(self, solid):
        self.solid = solid

    @functools.cached_property
    def count(self):
        return len(self.solid.faces()), len(self.solid.edges()), len(self.solid.vertices())

    @functools.cached_property
    def volume(self):
        return self.solid.volume

    @functools.cached_property
    def marks(self):
        """[(kind, how much of it, where, the shape)] for its faces, edges and corners."""
        from build123d import CenterOf

        return [
            *((f"face {f.geom_type}", f.area, tuple(f.center(CenterOf.MASS)), f) for f in self.solid.faces()),
            *((f"edge {e.geom_type}", e.length, tuple(e.center(CenterOf.MASS)), e) for e in self.solid.edges()),
            *(("corner", 0.0, tuple(v), v) for v in self.solid.vertices()),
        ]


def _alike(a, b):
    return a[0] == b[0] and abs(a[1] - b[1]) <= NEAR + 1e-6 * max(a[1], b[1])


def _onto(a, b):
    """The move that takes one body exactly onto the other, or None when there is none."""
    import numpy as np
    from build123d import Location

    one, two = a.solid.wrapped, b.solid.wrapped
    if one.IsPartner(two):
        # One shape in the file, placed twice.
        if one.Orientation() != two.Orientation():
            return None
        return Location(two.Location()) * Location(one.Location()).inverse()
    if a.count != b.count or a.count[0] > MOST_FACES or abs(a.volume - b.volume) > NEAR + 1e-6 * a.volume:
        return None
    ours, theirs = a.marks, b.marks
    spots, others = np.array([m[2] for m in ours]), np.array([m[2] for m in theirs])
    three = _three(ours, spots)
    if three is None:
        return None
    tried = 0
    for turned in _turns(ours, theirs, spots, others, three):
        tried += 1
        if tried > MOST_TURNS:
            return None
        pairs = _pairs(ours, theirs, spots @ turned[0].T + turned[1], others)
        if pairs is None:
            continue
        # Three marks say roughly where, and all of them together exactly.
        turn, shift = _best(spots, others[pairs])
        if _pairs(ours, theirs, spots @ turn.T + shift, others) is None:
            continue
        move = _location(turn, shift)
        if _same_surfaces(ours, [theirs[i] for i in pairs], move):
            return move
    return None


def _three(marks, spots):
    """Three marks far apart, the first as rare as they come, which say how a body is turned. None when all are in a line."""
    import numpy as np

    rare = [sum(_alike(m, n) for n in marks) for m in marks]
    # A mark in the middle says nothing about a turn, so of equally rare ones the outermost goes first.
    out = np.linalg.norm(spots - spots.mean(0), axis=1)
    first = min(range(len(marks)), key=lambda i: (rare[i], -out[i]))
    away = np.linalg.norm(spots - spots[first], axis=1)
    if away.max() < 1e-2:
        return None
    second = min((i for i in range(len(marks)) if away[i] > away.max() / 2), key=lambda i: (rare[i], -away[i]))
    line = (spots[second] - spots[first]) / away[second]
    aside = np.linalg.norm(np.cross(spots - spots[first], line), axis=1)
    if aside.max() < 1e-2:
        return None
    third = min((i for i in range(len(marks)) if aside[i] > aside.max() / 2), key=lambda i: (rare[i], -aside[i]))
    return first, second, third


def _turns(ours, theirs, spots, others, three):
    """Every way to lay the three marks on three of the same kind, equally far apart."""
    import numpy as np

    a, b, c = three
    like = [[j for j, m in enumerate(theirs) if _alike(ours[i], m)] for i in three]
    far = lambda p, q: float(np.linalg.norm(p - q))  # noqa: E731
    slack = NEAR * 4
    for i in like[0]:
        for j in like[1]:
            if abs(far(others[i], others[j]) - far(spots[a], spots[b])) > slack:
                continue
            for k in like[2]:
                if abs(far(others[i], others[k]) - far(spots[a], spots[c])) > slack or abs(far(others[j], others[k]) - far(spots[b], spots[c])) > slack:
                    continue
                yield _best(spots[list(three)], others[[i, j, k]])


def _best(here, there):
    """(turn, shift) that takes points onto points, never a mirror."""
    import numpy as np

    mid, to = here.mean(0), there.mean(0)
    u, _, v = np.linalg.svd((here - mid).T @ (there - to))
    turn = v.T @ np.diag([1, 1, np.sign(np.linalg.det(v.T @ u.T))]) @ u.T
    return turn, to - turn @ mid


def _pairs(ours, theirs, moved, others):
    """For each mark the one it lands on, each taken once, or None when one lands on nothing."""
    import numpy as np

    taken, pairs = set(), []
    for mark, spot in zip(ours, moved):
        near = np.flatnonzero(np.abs(others - spot).max(1) <= NEAR)
        hit = next((int(j) for j in near if int(j) not in taken and _alike(mark, theirs[j])), None)
        if hit is None:
            return None
        taken.add(hit)
        pairs.append(hit)
    return pairs


def _location(turn, shift):
    from build123d import Location
    from nanocct.gp import gp_Trsf

    move = gp_Trsf()
    move.SetValues(*(float(v) for row, s in zip(turn, shift) for v in (*row, s)))
    return Location(move)


def _same_surfaces(ours, theirs, move):
    """Is every edge and curved face on its counterpart all along, and not only in the middle? A flat face is where its edges are."""
    from build123d import GeomType, Vertex

    for (kind, _, _, one), (*_, two) in zip(ours, theirs):
        if kind.startswith("edge"):
            points = [one.position_at(t) for t in (0.13, 0.37, 0.71, 0.93)]
        elif kind.startswith("face") and one.geom_type != GeomType.PLANE:
            points = _across(one)
        else:
            continue
        if any(two.distance_to(Vertex(*_put(move, tuple(p)))) > NEAR for p in points):
            return False
    return True


def _across(face):
    """Points spread over a curved face, all of them on it."""
    points = [face.position_at(u, v) for u in (0.11, 0.35, 0.62, 0.87) for v in (0.17, 0.41, 0.66, 0.91)]
    return [p for p in points if face.is_inside(p, 1e-6)] or face.tessellate(0.1)[0][:16]


# From here on nothing needs the kernel.


def add(conn, project_id, path, parts, draft_id=None):
    """The designs that start from the file kept at `path`: all of them, or none when one can't be kept. Returns their ids, first
    the assembly, which takes over the part `draft_id` that somebody has only begun to describe."""
    stem = pathlib.PurePosixPath(path).stem
    title = " ".join(re.sub(r"[_-]+", " ", stem).split())[: db.NAME_LIMIT] or "Imported"
    note = f"Imported {pathlib.PurePosixPath(path).name}"

    def made(name, title, source, draft=None):
        if draft:
            db.adopt_draft(conn, draft, name, source, note=note)
        part_id = draft or db.create_part(conn, project_id, name, source, note=note)
        conn.execute("UPDATE parts SET title = ? WHERE id = ?", (title, part_id))
        return part_id

    with db.transaction(conn):
        folder = db.get_project(conn, project_id)["folder"]
        # What a deleted part said is still there under its name.
        taken = {row[0] for row in conn.execute(
            "SELECT name FROM parts WHERE project_id = ? UNION SELECT part FROM messages WHERE project_id = ? AND part IS NOT NULL",
            (project_id, project_id),
        )}
        name = _free(name_for(stem), taken)
        parts = named(parts, {*taken, name})
        whole, each = sources(name, path, parts)
        ids = [made(name, title, whole, draft_id), *(made(part["name"], part["title"], source) for part, source in zip(parts, each))]
        if not folder:
            conn.execute("UPDATE projects SET name = ? WHERE id = ?", (title, project_id))
    return ids


def name_for(said):
    """A name that a design can have, from what a file or a part in it is called."""
    name = db.part_name_from(said)[:TITLE].strip("_")
    if not name:
        return "imported"
    if not name[0].isalpha() or keyword.iskeyword(name) or name in TAKEN or not platform_support.portable_component(name):
        name = f"imported_{name}"
    return name


def _free(base, taken):
    name, n = base, 1
    while name in taken:
        n += 1
        name = f"{base}_{n}"
    return name


def named(parts, taken):
    """A title and a name for each part: what the file calls it, with a letter where different parts are called the same.
    `taken` are the names that are in use."""
    labels, taken = [], set(taken)
    for part in parts:
        names = [_plain(name) for name in part["names"]]
        said = names[0] if len(set(names)) == 1 else COPY.sub("", names[0]) or names[0]
        # Some programs write the name of the last copy on all of them: 24 screws, each called "Screw 24".
        if len(names) > 1 and (last := COUNTED.search(said)) and int(last[1]) <= len(names):
            said = said[: last.start()] or said
        labels.append({"label": said[:TITLE].strip() or "Part"})
    # "Leg" and "leg" would be hard to tell apart, so the first spelling counts for both.
    spelled = {}
    for one in labels:
        one["label"] = spelled.setdefault(one["label"].casefold(), one["label"])
    lettered.letter(labels, lambda a, b: False)
    out = []
    for part, one in zip(parts, labels):
        # "SidePanels" is side_panels.
        name = _free(name_for(re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", one["label"])), taken)
        taken.add(name)
        out.append({**part, "title": one["label"], "name": name})
    return out


def _plain(name):
    said = "".join(" " if ch.isspace() else ch for ch in name if ch.isspace() or unicodedata.category(ch)[0] != "C")
    said = " ".join(said.split())
    return "" if NAMELESS.fullmatch(said) else said


def sources(name, path, parts):
    """(the assembly's source, [each part's source]) for `parts` as `named` gives them."""
    of = json.dumps(path)
    each = [
        f"from nurb import *\n\n\n@part\ndef {part['name']}():\n    return import_step({of}, body={part['body']}{'' if part['placed'] else ', placed=False'})\n"
        for part in parts
    ]
    lines = [f"        {_place(at)}use(\"{part['name']}\"),\n" for part in parts for at in part["at"]]
    return f"from nurb import *\n\n\n@assembly\ndef {name}():\n    return [\n{''.join(lines)}    ]\n", each


def _place(at):
    said = ""
    for word, three in (("Pos", at[:3]), ("Rot", at[3:])):
        if any(three):
            said += f"{word}({', '.join(repr(int(v) if v == int(v) else v) for v in three)}) * "
    return said
