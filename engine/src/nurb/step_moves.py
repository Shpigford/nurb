"""The steps of Assemble as moves: which piece comes from where, how it goes in, and the side to look from.

`instructions` knows what is new in a step, which way it comes and what holds it, and draws one still picture of that. Here
the same facts become something a page can move. It is all worked out from the shapes and from what the design says of its
joints, for any design, and never by an agent.

A step nurb isn't sure of says so with `still`, and the page keeps its picture: a piece whose straight way is blocked is
never drawn going through another one.
"""

import dataclasses
import hashlib
import itertools
import json
import os
import pathlib
import re
import struct
import subprocess
import sys
import threading
import time
import traceback

import numpy as np

from . import between, crew, kept_answers, raster, way_in, with_engine
from .zbuffer import depths

LOOK = 150  # pixels across the whole thing, for what can be seen from where
MOST = 400_000  # triangles that a page draws sixty times a second. A thing with more is drawn with fewer (`_Lighter`)
OFTEN = 2.5  # s between two answers while nurb still looks for ways in
BITES = 1.0  # mm two pieces can be drawn into each other for a press fit. A cell in a holder that is drawn as a block is in deeper
SCREW = re.compile(r"\b(screw|bolt|nut|lag|confirmat)s?\b", re.I)
NAIL = re.compile(r"\b(nail|brad|staple|rivet|dowel)s?\b", re.I)
SOFT = re.compile(r"\b(wire|cable|cord|tube|hose|string|rope|strap|tie|rubber band|foam|felt)s?(?=$|[,(]| (with|for|from|to|in|that)\b)", re.I)
GIVES = re.compile(r"\b(soil|earth|dirt|water|drink|leaves|leaf|plants?|flowers?|herbs?|grass|moss|sand|food|kibble|hand|finger)\b(?! (pot|saucer|glass|tray|can|bowl))", re.I)
UP = np.array([0, 0, 1.0])
PRESSED = "pin", "magnet", "bearing", "oring", "nut"
# Sides to look from, the usual one first, at three heights.
SIDES = [np.array(side) / np.linalg.norm(side) for height in (0.6, 1.0, 1.9) for side in ((0.7, -0.75, height), (-0.7, -0.75, height), (0.7, 0.75, height), (-0.7, 0.75, height))]
OVER = np.array([1.0, -1.0, -1.0])  # turned over round the x axis, as a hand does it


class Outdated(Exception):
    """These steps are on no page any more, and nobody needs the answer."""


@dataclasses.dataclass
class Puts:
    """What `instructions` knows of one step. Every list of meshes has (node name, mesh) in it."""

    before: list  # all that stands there
    pieces: dict = dataclasses.field(default_factory=dict)  # {block: its meshes, with the wires that hang from it}
    ways: dict = dataclasses.field(default_factory=dict)  # {block: the side it comes from}
    items: list = ()  # its hardware
    first: bool = False  # laid down before anything else is there
    hold: dict = dataclasses.field(default_factory=dict)  # {block: its own meshes} of all that stands there, without loose wires
    leaves: dict = dataclasses.field(default_factory=dict)  # {block: its parts, as `instructions._leaves` has them}
    placed: list = ()  # the hardware that is in already
    wires: set = dataclasses.field(default_factory=set)  # ids of the meshes that are drawn wires
    names: dict = dataclasses.field(default_factory=dict)
    turned: set = dataclasses.field(default_factory=set)  # clips that are turned once they are in
    glued: bool = False
    shown: dict = dataclasses.field(default_factory=dict)  # {id of a mesh that is only there to look at: what it is}
    after: list | None = None  # all that stands there when it is done, or None when no wire lies otherwise then
    lies: tuple | None = None  # (nurb's own wires as they lie before, and after): each (color, radius, points)


def told(steps, ids, say=lambda done, total: None, so_far=None, first=False, open_at=lambda: None, had=False):
    """({"whole", "box", "shapes", "objects", "end", "steps"}, the shapes' numbers as bytes). Every length is in mm.

    `steps` has the name of each step in which something is put somewhere: {"before": the objects there, "parts": [{"kind",
    "objects", "way", "about", "deepest", "group"}], "looks": one for each group, {"toward": where the eye is, "over": it lies
    turned over, "box": what has to be in the picture, "pale": the objects that hide the place from there}}. Where nurb has no way in for them its parts have the kind "there" and appear in
    their places, and `still` says why: "blocked" when there is no way, "drawn" when the design has it deep in something, "open" when a shape doesn't close,
    "soft" for wires and tubes, "big", "loose" when something hangs in the air once it is done (that comes with the step that holds it), "failed", and "looking" as long as
    nurb looks for one. A step in which nothing is put anywhere has only {"still": "nothing"}. Groups go one after the other, and
    only screws of one group go in side by side.

    `way` is where the part is, from where it starts to its place: {"off": moved, "turn": [axis, angle] before that, about
    the point `about`, "give": how far its springs are pushed back}. Between two of them it moves evenly and turns evenly
    round one axis (`way_in.between`), and exactly that was held against everything there. Over the last `held` mm it
    touches what holds it. `deepest` is how far it was in
    something on it, in mm, more than the design has them in each other. With a `pitch` it has turned back by one round for each
    pitch it is off its place, up to `threaded` mm off, and no more than that beyond. `aside` are loose wires that are out of
    the way until the part sits. An object that is `limp` is a wire or a tube: it bends, and nothing is held against it. `gives` says which objects bend, and `way_in.given` how.

    nurb's own wires are no objects. `wires` has each way that one lies at some time: {"color", "r", "points"}, a round line of
    that radius. A step has {"during", "after"}, numbers of those: the ones that lie there while pieces move, and all that lie
    there once every piece of the step sits. They never move along: a wire of a piece that comes, one that would be in its way, and one
    that lies otherwise afterwards are only in `after`. `laid` are those of the finished thing. One that can't lie anywhere is in none.

    `so_far` hears all of this at once with no way known yet, which takes a moment, and then again every few seconds with the ways found until then. With `first` that first answer is all there is, and with `had` whoever asks has it already.
    `open_at` says at which step somebody is, by its place in `ids`: that one is looked at next, then those after it, then the rest, and its way is told at once.

    An object is a shape at a place in a color. A shape is where its corners and its triangles start in the bytes, how many
    of them there are, and the size of 1.0: corners are three uint16 of that size, triangles uint16 or uint32.
    """
    steps = [_wireless(step) for step in steps]
    end = steps[-1].get("whole")
    if end is None:
        return None, b""
    without = _floor(end)
    final = _Pool(without).clean(end.before)
    if not final:
        return None, b""
    eyes, solids, now, lighter = _Eyes(final), _Solids(), [0, 1], _Lighter(final)
    way_in.STOP.set(lambda: say(*now))  # one step can take ten seconds, and by then nobody may want it
    moving = [(i, step["puts"]) for i, step in zip(ids, steps) if "puts" in step]
    hanging = [set()] * len(moving)
    limp = {i for _, puts in moving for i in _limp(puts)}
    found = ["looking"] * len(moving)

    def put():
        return _put(moving, [groups if groups == "nothing" else "loose" if hang else groups for hang, groups in zip(hanging, found)], hanging, final, end, _Pool(without, limp, lighter), eyes, solids)

    if first or so_far and not had:
        # Somebody may wait for this one, so it leaves out what takes long in a design of forty pieces.
        eyes.few = True
        at_once = put()
        eyes.few = False
        if first:
            return at_once
        so_far(at_once)
    hanging = _hanging([puts for _, puts in moving], end)
    told, new, waited, took = time.monotonic(), set(), False, 0.0
    todo, at = list(range(len(moving))), [ids.index(i) for i, _ in moving]
    while todo:
        here = open_at()
        n = next((n for n in todo if here is not None and at[n] >= here), todo[0])
        todo.remove(n)
        puts = moving[n][1]
        now[:] = len(moving) - len(todo) - 1, len(moving)
        say(*now)
        # Putting an answer together takes seconds itself in a design of forty pieces, and shouldn't be most of the work.
        # The step somebody is at, or just came to, is told at once.
        if so_far and new and (waited or here in new or time.monotonic() - told > max(OFTEN, 6 * took)):
            began, eyes.few = time.monotonic(), True
            so_far(put())
            eyes.few = False
            told, new, waited = time.monotonic(), set(), False
            took = told - began
        try:
            found[n] = _parts(puts, _Pool(without, limp), eyes, solids)
        except (OSError, Outdated):
            raise
        except Exception:
            traceback.print_exc()
            found[n] = "failed"
        waited = waited or at[n] == here
        if waited or not isinstance(found[n], str):
            new.add(at[n])
    now[:] = len(moving), len(moving)
    return put()


def _put(moving, found, hanging, final, end, pool, eyes, solids):
    """What a page gets of all this. A step without a way in has its pieces appear in their places."""
    waiting, before_all = set(), [pool.clean(puts.before) for _, puts in moving]
    whys, rows = [groups if isinstance(groups, str) else None for groups in found], []
    for (_, puts), groups, hang, before in zip(moving, found, hanging, before_all):
        # What hung in the air comes with the step that holds it.
        late = [m for m in before if id(m[1]) in waiting - hang]
        waiting = waiting - {id(mesh) for _, mesh in late} | hang
        if isinstance(groups, str):
            groups = [] if groups == "nothing" else _appear(puts, pool, hang)
        rows.append(([[_part("there", "", late, straight=(UP, 0.0))]] if late else []) + groups)
    before_all = [[m for m in before if id(m[1]) not in {id(one) for group in groups for part in group for _, one in part["_meshes"]}] for before, groups in zip(before_all, rows)]
    over, out, last = _turned(rows, before_all), {}, None
    lines = _Lines()
    # What bends is drawn in small triangles, or it would only fold.
    pool.fine = {id(mesh) for groups in rows for group in groups for part in group for meshes, its in part.get("_gives", ()) if its for _, mesh in meshes}
    for n, ((i, puts), groups, why) in enumerate(zip(moving, rows, whys)):
        still = {"still": why} if why else {}
        if not groups:
            out[i] = {"still": why or "nothing", **lines.of(puts, (), solids)}
            continue
        before, looks, parts = before_all[n], [], []
        for g, group in enumerate(groups):
            # "Take the box, its open side towards you."
            named = [side for side in puts.ways.values() if side is not None] if group[0]["_first"] else []
            last = eyes.best(group, before, over[n, g], last, named[0] if len(named) == 1 else None)
            hides = pool.objects(eyes.hiding(group, before, last))
            looks.append({**({"pale": hides} if hides else {}), "toward": _short(last * (OVER if over[n, g] else 1), 3), "over": over[n, g], "box": _short(_round(before, group), 1)})
            for part in group:
                gives = [{"objects": pool.objects(meshes), "springs": its} for meshes, its in part.get("_gives", ()) if its]
                aside = pool.objects(part.get("_aside", ()))
                row = {**({"aside": aside} if aside else {}), **{k: v for k, v in part.items() if k[0] != "_"}, "group": g, "objects": pool.objects(part["_meshes"]), **({"gives": gives} if gives else {})}
                if part["_first"] and over[n, g]:  # it is laid down from above as well, with that side down
                    row["way"] = [{**row["way"][0], "off": _short(-np.array(row["way"][0]["off"]), 3)}, *row["way"][1:]]
                parts.append(row)
            before = before + [m for part in group for m in part["_meshes"]]
        out[i] = {**still, "before": pool.objects(before_all[n]), "parts": parts, "looks": looks, **lines.of(puts, [part for group in groups for part in group if part["kind"] != "there"], solids)}
    low, high = _span(final)
    laid = lines.numbers(end.lies[1])
    return {"whole": round(eyes.size, 1), "box": _short([low, high], 2), "end": pool.objects(final), **pool.told(), "steps": out, **({"wires": lines.known, "laid": laid} if lines.known else {})}, bytes(pool.numbers)


def _appear(puts, pool, hang):
    """The pieces of a step, and then its hardware, each simply there. They say which side they belong on, so the eye looks from there."""
    groups = []
    for some in ([(puts.ways.get(i), meshes) for i, meshes in puts.pieces.items()], [(-np.asarray(item["way"], dtype=float), item.get("meshes") or [item["mesh"]]) for item in puts.items]):
        parts = []
        for way, meshes in some:
            if meshes := [m for m in pool.clean(meshes) if id(m[1]) not in hang]:
                parts.append(_part("there", "", meshes, straight=(UP, 0.0)))
                if way is not None and not puts.first:
                    parts[-1]["_from"] = np.asarray(way, dtype=float)
        if parts:
            groups.append(parts)
    return groups


def _limp(puts):
    """The ids of what hangs and bends: wires, cables and tubes, and what gives way in somebody's own things."""
    limp = puts.wires | {id(mesh) for leaves in puts.leaves.values() for leaf in leaves if yields(_name(leaf)) for _, mesh in leaf["meshes"]}
    # Somebody's own pot, glass or door is as hard as the design. Earth, water and leaves are not.
    return limp | {i for i, name in puts.shown.items() if GIVES.search(name)}


def _wireless(step, laid=True):
    """What this needs of a step, with nurb's own wires as lines beside it and not among the things: nothing is held against them,
    and they are worked out here, where the pictures have them already. Without `laid` there are none, because how they lie can take half a minute."""
    from .wiring_steps import Wire

    hard = lambda meshes: [m for m in meshes if not m[1].metadata.get("wire")]  # noqa: E731
    lies = lambda meshes: [line for _, mesh in meshes if isinstance(mesh, Wire) and (line := mesh.line()) is not None] if laid else []  # noqa: E731
    return {
        k: puts if puts.lies is not None else dataclasses.replace(puts, before=hard(puts.before), pieces={i: hard(meshes) for i, meshes in puts.pieces.items()}, after=None, lies=(lies(puts.before), lies(puts.before if puts.after is None else puts.after)))
        for k in ("puts", "whole") if (puts := step.get(k)) is not None
    }


class _Lines:
    """Each way that a wire lies, once."""

    def __init__(self):
        self.known, self.by = [], {}

    def numbers(self, lies):
        out = []
        for color, r, points in lies:
            row = {"color": color, "r": r, "points": _short(points, 1)}
            out.append(self.by.setdefault(json.dumps(row), len(self.known)))
            if out[-1] == len(self.known):
                self.known.append(row)
        return out

    def of(self, puts, parts, solids):
        """The `wires` of a step in which these parts move."""
        before, after = puts.lies
        during = [line for line in before if not any(_through(part, line, solids) for part in parts)]
        return {"wires": {"during": self.numbers(during), "after": self.numbers(after)}} if before or after else {}


def _through(part, line, solids):
    """Does this part go through a wire on its way? Lying on it, or touching it, is fine."""
    from . import ropes

    _, r, points = line
    middle = np.array(part["about"])
    poses = [way_in.Pose(way_in.turned(row["turn"][:3], row["turn"][3]) if "turn" in row else way_in.NONE, np.array(row["off"], dtype=float)) for row in part["way"]]
    piece = solids.of(part["_meshes"])
    if piece is None:
        return True
    low, high = np.reshape(piece.bounding_box(), (2, 3))
    reach = float(np.linalg.norm(high - low)) / 2 + float(np.linalg.norm((low + high) / 2 - middle))
    offs = np.array([pose.off for pose in poses])
    # Most wires are nowhere near.
    if (points.max(axis=0) < middle + offs.min(axis=0) - reach).any() or (points.min(axis=0) > middle + offs.max(axis=0) + reach).any():
        return False
    thin = ropes.tube(points, max(r - ropes.DEEP - 0.05, 0.1))
    return way_in.crosses(piece, middle, reach, poses, thin)


def eyes(steps, ids):
    """{the name of a step: how its picture is looked at}, as `raster.eye` has it, or None for one of its pictures that isn't a view
    of the thing. A page goes from that picture to the moves without a jump."""
    from . import instructions

    def eye(shot, view, many):
        if not all(isinstance(one, raster.Shot) for one in (shot if isinstance(shot, tuple) else (shot,))) or hasattr(shot, "drawn"):
            return None
        return raster.eye(shot, view, *(instructions.STEP_PICTURE if many == 1 else instructions.SEVERAL))

    return {i: [eye(shot, view, len(step["pictures"])) for shot, view, _ in step["pictures"]] for i, step in zip(ids, steps) if "puts" in step or "whole" in step}


# ---- in a process of its own ----


def _child(work):
    """One that runs this function of this module, isolated, so nothing in the person's environment is imported."""
    return with_engine.start(
        f"import sys; sys.path.insert(0, sys.argv[1]); from nurb import step_moves; step_moves.{work}()", str(pathlib.Path(__file__).parents[1]),
        stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
    )


def measured(its, tell, quietly):
    """The facts for the steps of a large design (`project_files.Together`), by such a process: working them out here would hold up the chat and
    every page for as long. `tell` hears how far it is, and `quietly` is for steps that nobody waits for yet. Empty when that process fails."""
    one = _child("measure")
    try:
        if quietly:
            crew.lower(one)
        with_engine.send(one.stdin, its)
        while True:
            what, said = with_engine.read(one.stdout)
            if what == "found":
                return said
            tell(said)
    except (OSError, EOFError):
        return {}
    finally:
        one.kill()
        one.wait()
        one.stdin.close()
        one.stdout.close()


def measure():
    """What that process does."""
    out = os.fdopen(os.dup(1), "wb")
    os.dup2(2, 1)  # whatever a library prints
    from . import engine_run, instructions

    its = with_engine.read(sys.stdin.buffer)
    engine_run._telling = lambda _: lambda what: with_engine.send(out, ("far", what))
    instructions.recall({})
    its.steps()
    with_engine.send(out, ("found", instructions.remembered()))


def beside(steps, ids, say, waits=lambda: False, so_far=None, open_at=lambda: None):
    """`told`, made by a process that goes before nobody else on this computer. The solids are worked out on several cores at
    once, and Python stands still meanwhile, which the engine must never do. It has two cores, and four as
    long as somebody `waits`: half a minute more bothers nobody, and a loud fan does. Only the first answer, which takes a moment, comes before that. It ends with the answer, or when `say` raises."""
    slim = [_wireless(step) for step in steps]
    name = same(slim, ids)
    if name and (found := _read(name)):
        return found
    found = _process(slim, ids, say, waits, so_far, open_at=open_at)
    if name:
        _keep(name, found)
    return found


def first(steps, ids):
    """The first answer, by such a process. It doesn't wait until it is known how the wires lie, and they come with the next one."""
    return _process([_wireless(step, laid=False) for step in steps], ids, lambda *far: None, lambda: False, None, first=True)


def at_once(steps, ids):
    """The first answer, made right here, for when that process fails: each piece appears in its place, so there is a film all the same."""
    return told([_wireless(step, laid=False) for step in steps], ids, first=True)


def _process(slim, ids, say, waits, so_far, first=False, open_at=lambda: None):
    everyone = [puts for step in slim for puts in step.values()]
    # What is a wire, or only shown, is told by the ids of its meshes, and those are others over there.
    marked = {i for puts in everyone for i in (*puts.wires, *puts.shown)}
    meshes = {id(mesh): mesh for puts in everyone for some in (puts.before, *puts.pieces.values(), *puts.hold.values()) for _, mesh in some if id(mesh) in marked}
    one = _child("work")
    try:
        with_engine.send(one.stdin, (slim, ids, meshes, first))
        many, low = (2, -1), False
        if not first and open_at() is None:  # nobody is in these steps yet
            crew.lower(one)
            low = True
        while True:
            what, said = with_engine.read(one.stdout)
            if what == "found":
                return said
            if what == "failed":
                raise RuntimeError(said)
            if what == "so far":
                if not low:
                    crew.lower(one)  # from here on nobody waits for it
                    low = True
                if so_far:
                    so_far(said)
                continue
            say(*said)
            if many != (many := (4 if waits() else 2, -1 if (at := open_at()) is None else at)):
                one.stdin.write(struct.pack("<bh", *many))
                one.stdin.flush()
    finally:
        one.kill()
        one.wait()
        one.stdin.close()
        one.stdout.close()


def work():
    """What that process does. It says how far it is every now and then, and ends when nobody is there to hear it."""
    out = os.fdopen(os.dup(1), "wb")
    os.dup2(2, 1)  # whatever a library prints
    import manifold3d

    steps, ids, meshes, first = with_engine.read(sys.stdin.buffer)
    # It counts the cores when it is first used, and has to know of all four by then.
    crew.cores(4)
    ball = manifold3d.Manifold.sphere(1, 400)
    (ball - ball.translate((0.5, 0, 0))).volume()
    crew.cores(2)
    here = [None]

    def listen():
        while len(row := sys.stdin.buffer.read(3)) == 3:
            many, at = struct.unpack("<bh", row)
            crew.cores(many)
            here[0] = None if at < 0 else at

    threading.Thread(target=listen, daemon=True).start()
    for puts in (puts for step in steps for puts in step.values()):
        puts.wires = {id(meshes[i]) for i in puts.wires if i in meshes}
        puts.shown = {id(meshes[i]): name for i, name in puts.shown.items() if i in meshes}
    last = [0.0]

    def say(*far):
        if time.monotonic() - last[0] > 0.3:
            last[0] = time.monotonic()
            with_engine.send(out, ("far", far))

    try:
        answer = "found", told(steps, ids, say, lambda some: with_engine.send(out, ("so far", some)), first, lambda: here[0], had=True)
    except OSError:
        return  # nobody listens any more
    except Exception:
        answer = "failed", traceback.format_exc()
    with_engine.send(out, answer)


# ---- kept on disk ----


MADE_BY = "step_moves", "way_in", "ropes", "between", "zbuffer"  # what the ways are worked out with


def _engine_key(key):
    return f"moves {kept_answers.code()} {key}"


def same(steps, ids):
    """A name for all that the ways into these steps are worked out from, which an update of nurb most often leaves as it was. None when something in them has none.
    The words, the pictures and the names of pieces that nobody moves by are not in it."""
    from .instructions import FASTENS, TAPE

    known, many = {}, []

    def mesh(one):
        if id(one) not in known:
            known[id(one)] = len(known)
            many.append([np.asarray(one.vertices), np.asarray(one.faces), bool(one.metadata.get("sculpted"))])  # all that is asked of one here
        return ["mesh", known[id(one)]]

    def plain(one):
        if hasattr(one, "faces"):
            return mesh(one)
        if isinstance(one, Puts):
            marked = {id(m): m for some in (one.before, *one.pieces.values(), *one.hold.values()) for _, m in some}
            said = {field.name: getattr(one, field.name) for field in dataclasses.fields(one)}
            said["wires"] = sorted(mesh(marked[i])[1] for i in one.wires if i in marked)
            said["shown"] = sorted((mesh(marked[i])[1], name) for i, name in one.shown.items() if i in marked)
            return plain(said)
        if isinstance(one, dict):
            return [[plain(k), plain(v)] for k, v in one.items()]
        if isinstance(one, (set, frozenset)):
            return sorted((plain(each) for each in one), key=repr)
        if isinstance(one, (list, tuple)):
            # What a node is painted goes by its name.
            return [*map(plain, one), *([raster._paint_of(one[0])] if len(one) == 2 and isinstance(one[0], str) and hasattr(one[1], "faces") else [])]
        return one

    try:
        return f"ways {kept_answers.code(*MADE_BY)} {kept_answers.named(plain(steps), many, list(ids), TAPE.pattern, FASTENS.pattern)}"
    except kept_answers.Unknown:
        return None


def find(key):
    """What `told` made for these steps before, or None."""
    return _read(_engine_key(key))


def _read(key):
    found = kept_answers.find(key)
    try:
        return json.loads(found["moves.json"]), found["shapes"]
    except (TypeError, KeyError, ValueError):
        return None


def keep(key, found):
    _keep(_engine_key(key), found)


def _keep(key, found):
    kept_answers.keep(key, {"moves.json": json.dumps(found[0]), "shapes": found[1]})


def _facts(key):
    return f"facts {kept_answers.code('between', 'zbuffer')} {key}"


def facts(key):
    """What the steps of this design had to measure when they were made before, or nothing. An update of nurb leaves it standing."""
    found = kept_answers.find_json(_facts(key))
    return found if isinstance(found, dict) else {}


def keep_facts(key, found):
    kept_answers.keep_json(_facts(key), found)


# ---- what holds ----

PLAY = 1.5  # mm a piece may have in what holds it, like a board in its clips


def _hanging(steps, end):
    """For each step the ids of the meshes that hang in the air once it is done: neither on the table nor held, over whatever
    it touches, by something that is. What touches nothing in the finished thing either, like a drawer on its slides, is where it belongs."""
    from . import instructions

    def nodes(puts):
        """Each thing there that moves by itself, with the ids of its meshes."""
        some = [*((i, meshes) for i, meshes in (puts.hold | puts.pieces).items() if not _soft(puts, i)), *((item["name"], item.get("meshes") or [item["mesh"]]) for item in (*puts.placed, *puts.items) if not yields(item["name"]))]
        there = {id(mesh) for _, mesh in puts.before} | {id(mesh) for meshes in puts.pieces.values() for _, mesh in meshes} | {id(mesh) for item in puts.items for _, mesh in item.get("meshes") or [item["mesh"]]}
        return {ids: meshes for _, its in some if (meshes := [m for m in its if id(m[1]) in there and id(m[1]) not in puts.wires and id(m[1]) not in puts.shown and len(m[1].faces) > 2]) and (ids := frozenset(id(mesh) for _, mesh in meshes))}

    def loose(there, others):
        """The ones of these that nothing holds up. `others` is whatever else is in the picture, like the wall or a cable."""
        if not there:
            return set()
        spans = {ids: _span(meshes) for ids, meshes in there.items()}
        floor = min(low[2] for low, _ in spans.values())
        held, new = set(), {ids for ids, (low, _) in spans.items() if low[2] < floor + between.TOUCH}
        new |= {ids for ids in spans if ids not in new and any(_beside(spans[ids], _span([m])) and instructions._gap_between(there[ids], [m]) < PLAY for m in others)}
        while new:
            held |= new
            new = {ids for ids in there if ids not in held and any(_beside(spans[ids], spans[other]) and instructions._gap_between(there[ids], there[other]) < PLAY for other in new)}
        return set(there) - held

    every = [nodes(puts) for puts in steps]
    whole = {id(mesh) for _, mesh in end.before}
    known = {ids: meshes for one in every for ids, meshes in one.items()}
    apart = loose({ids: meshes for ids, meshes in known.items() if ids <= whole}, [])
    out = []
    for puts, there in zip(steps, every):
        mine = {i for ids in there for i in ids}
        others = [m for m in puts.before if id(m[1]) not in mine and id(m[1]) not in puts.wires]
        out.append({i for ids in loose(there, others) - apart for i in ids})
    return out


def _beside(one, other):
    (low, high), (its_low, its_high) = one, other
    return bool((low < its_high + PLAY).all() and (its_low < high + PLAY).all())


# ---- what moves ----


def _parts(puts, pool, eyes, solids):
    """The parts of a step in groups, one group after the other, or why nothing moves."""
    before = pool.clean(puts.before)
    here = {id(mesh) for _, mesh in before}  # the other half can lie aside on the table, and is in nobody's way
    stands = {i: clean for i, meshes in puts.hold.items() if not _soft(puts, i) and (clean := [m for m in pool.clean(meshes) if id(m[1]) in here])}
    for n, item in enumerate(puts.placed):
        if not yields(item["name"]) and (its := [m for m in pool.clean(item.get("meshes") or [item["mesh"]]) if id(m[1]) in here]):
            stands[f"placed {n}"] = its
    pieces = {i: clean for i, meshes in puts.pieces.items() if (clean := pool.clean(meshes))}
    limp = _limp(puts)
    for name, mesh in before:
        if id(mesh) in puts.shown and id(mesh) not in limp:
            stands.setdefault(f"shown {puts.shown[id(mesh)]}", []).append((name, mesh))
    known = {id(mesh) for meshes in stands.values() for _, mesh in meshes} | limp
    if rest := [(name, mesh) for name, mesh in before if id(mesh) not in known]:
        stands["else"] = rest  # whatever else is in the picture is in the way too
    stands = {i: hard for i, meshes in stands.items() if (hard := [m for m in meshes if id(m[1]) not in limp])}
    bodies = {i: [m for m in meshes if id(m[1]) not in limp] or meshes for i, meshes in pieces.items()}
    groups, loose, soft, hard = [], [], [], []
    if puts.first:
        groups.append([_part("set", puts.names.get(i, ""), meshes, straight=(np.array([0, 0, 1.0]), 0.3 * eyes.size), first=True) for i, meshes in pieces.items()])
        stands.update({f"new {i}": bodies[i] for i in pieces if not _soft(puts, i)})
    else:
        # What goes on together goes together when it can, like the shelves of a rack, and one after the other when not.
        bends = [i for i in pieces if _soft(puts, i)]
        if len(bends) == len(pieces) and pieces:
            return "soft"
        sets = [[i for i in pieces if i not in bends and np.allclose(puts.ways[i], way, atol=1e-3)] for way in {tuple(np.round(puts.ways[i], 3)): puts.ways[i] for i in pieces if i not in bends}.values()]
        while sets:
            some = sets.pop(0)
            found = _goes_in(puts, some, bodies, stands, eyes, solids)
            if isinstance(found, str):
                if len(some) < 2:
                    return found
                sets = [[i] for i in some] + sets
                continue
            kind, way, room, deep, more = found
            touch = _contact([m for i in some for m in bodies[i]], [m for its in stands.values() for m in its], np.asarray(puts.ways[some[0]], dtype=float))
            kind = kind or _kind([m for i in some for m in bodies[i]], np.asarray(puts.ways[some[0]], dtype=float), touch)
            part = _part(kind, puts.names.get(some[0], ""), [m for i in some for m in pieces[i]], keys=way, room=room, deep=deep)
            part.update(more)
            part["held"] = round(touch[1], 1)
            # A loose wire is no wall. One that hangs in the way is put aside until the piece sits.
            part["_aside"] = [m for m in before if id(m[1]) in limp and id(m[1]) not in {id(one) for _, one in part["_meshes"]} and room.meets(way, solids.of([m]))]
            if puts.glued and touch[2] is not None:
                part["glue"] = _short(touch[2], 1)
            groups.append([part])
            stands.update({f"new {i}": bodies[i] for i in some})
        # A tube or a cable lies there once what it hangs on does.
        groups += [[_part("soft", puts.names.get(i, ""), pieces[i], straight=(UP, 0.0)) for i in bends]] if bends else []
    for item in puts.items:
        meshes = pool.clean(item.get("meshes") or [item["mesh"]])
        if not meshes:
            continue
        way, kind = -np.asarray(item["way"], dtype=float), _hardware(item)
        name = item["name"]
        if yields(name):  # tape, a tie or a strap lies down where it goes, and bends round what is there
            part = _part("stick", name, meshes, straight=(way, 0.0))
            (loose if groups and _hidden(meshes, stands, eyes) else soft).append(part)
            continue
        hard.append((name, kind, way, meshes))
    driven = _one_by_one(hard, stands, solids, eyes)
    if isinstance(driven, str):
        return driven
    return [group for group in (loose, *groups, soft, *driven) if group] or "nothing"


def _one_by_one(hard, stands, solids, eyes):
    """The hardware of a step in groups. A washer goes on before its screw: what lies in the way of another one comes after it."""
    by, left, order = {}, list(range(len(hard))), []
    spans = [_span(meshes) for *_, meshes in hard]

    def near(n, k):
        """Could this one meet that one on its way?"""
        (low, high), (its_low, its_high), far = spans[n], spans[k], np.abs(hard[n][2]) * 2 * eyes.size
        return bool((low - far < its_high).all() and (high + far > its_low).all())

    while left:
        for n in reversed(left):  # the last one in is the first one out
            name, kind, way, meshes = hard[n]
            there = {**stands, **{f"item {k}": hard[k][3] for k in left if k != n and near(n, k)}}
            # A pin or a ring has no head, so it can come from either side.
            for way in (way, -way) if kind == "press" else (way,):  # noqa: B020, PLW2901
                found = _drives(meshes, way, there, solids, eyes, driven=kind in ("screw", "heat", "press"))
                if not isinstance(found, str):
                    break
            if not isinstance(found, str):
                break
        else:
            return found
        keys, room, deep = found
        part = _part(kind, name, meshes, keys=keys, room=room, deep=deep)
        part["held"] = round(float(np.abs(way) @ np.subtract(*spans[n][::-1])), 1)
        order.insert(0, (n, part))
        left.remove(n)
    turn = {}
    for at, (n, part) in enumerate(order):
        turn[n] = max((turn[k] + 1 for k, _ in order[:at] if near(n, k) or near(k, n)), default=0)
        by.setdefault((turn[n], *hard[n][2].round()), []).append(part)
    return [by[key] for key in sorted(by, key=lambda key: key[0])]


def _part(kind, name, meshes, keys=None, room=None, deep=0.0, straight=None, first=False):
    """One part of a step. `keys` are the poses on its way in, each with how far its springs give."""
    if keys is None:
        way, far = straight
        middle = np.mean(_span(meshes), axis=0)
        rows = [{"off": _short(way * far, 2)}, {"off": [0.0, 0.0, 0.0]}] if far else [{"off": [0.0, 0.0, 0.0]}]
    else:
        middle, rows = room.middle, []
        for pose, give in keys:
            axis, angle = way_in.spin(pose.turn)
            rows.append({"off": _short(pose.off, 3), **({"turn": [*_short(axis, 5), round(angle, 5)]} if angle else {}), **({"give": round(give, 3)} if give else {})})
    first_off = np.array(rows[0]["off"])
    return {"kind": kind, "name": name, "about": _short(middle, 3), "way": rows, "deepest": round(deep, 3), "_from": first_off / max(float(np.linalg.norm(first_off)), 1e-9) if first_off.any() else np.array([0, 0, 1.0]), "_meshes": meshes, "_first": first}


def _soft(puts, i):
    """Is this only a wire, a cable or a tube? It gives way."""
    leaves = puts.leaves.get(i, ())
    return bool(leaves) and all(yields(_name(leaf)) for leaf in leaves)


def _name(leaf):
    return leaf.get("label") or leaf.get("name") or ""


def yields(name):
    from .instructions import TAPE

    return bool(TAPE.search(name) or SOFT.search(name))


def _goes_in(puts, some, bodies, stands, eyes, solids):
    """(kind or None, the poses on the way in, the room it was found in, the deepest it is in something), or why there is none."""
    whole = [m for i in some for m in bodies[i]]
    leaves = [leaf for i in some for leaf in puts.leaves.get(i, ())]
    piece = solids.of(whole)
    if piece is None:
        return "open"
    own = np.asarray(puts.ways[some[0]], dtype=float)
    ways = _sides(own, leaves, whole, stands)
    springs = [bend for leaf in leaves for bend in leaf.get("bends") or () if bend["kind"] != "ring"]
    others, rigid, moved = [], [], []
    for i, meshes in stands.items():
        its = [bend for leaf in puts.leaves.get(i, ()) for bend in leaf.get("bends") or ()]
        springs += [_ring(bend, whole) for bend in its if bend["kind"] == "ring"]
        # The skirt that widens can be the one that stands, when the bead comes in.
        its = [bend for bend in its if bend["kind"] != "ring"] + [_ring(bend, meshes) for leaf in leaves for bend in leaf.get("bends") or () if bend["kind"] == "ring" and _reaches(bend, meshes)]
        solid = solids.of(meshes)
        if solid is None:
            return "open"
        if its:
            others.append((solid, its))
            moved.append((meshes, its))
        else:
            rigid.append(solid)
    room = way_in.Room(piece, solids.all(rigid), springs, others)
    if room.bites(BITES):
        return "drawn"
    if piece.num_tri() > way_in.MANY:
        found = way_in.plain(room, ways, 0.2 * eyes.size)
        return (None, [(found.poses[1], 0.0), (found.poses[0], 0.0)], room, 0.0, {}) if found else "big"
    if pitch := _pitch(puts, some, stands):
        # Round the thread and not round the middle of a crank that has it at one end, and for a left-hand thread the other way.
        for at, pitch in itertools.product(_axes(whole, [m for i, its in stands.items() for m in its if _pitch(puts, some, {i: its})]), (pitch, -pitch)):  # noqa: B020, PLW2901
            room.round(at)
            if found := way_in.helix(room, own, pitch):
                break
        else:
            return "blocked"
        far = float(found[0])
        out = way_in.Way([way_in.HOME, way_in.Pose(way_in.NONE, own * (far + 0.2 * eyes.size))], found[1], "straight")
        # A page turns it by itself: one round for each pitch, from where it is on the thread to its place.
        return "thread", [(out.poses[1], 0.0), (out.poses[0], 0.0)], room, found[1], {"pitch": pitch, "threaded": round(far, 2)}
    way = way_in.quarter(room, own) if any(i in puts.turned for i in some) else way_in.find(room, ways)
    if way is None:
        return _stuck(room)
    keys, deep = way_in.keys(room, way, eyes.size)
    if deep > way_in.SLIDES + 1e-6:
        return _stuck(room)
    snapped = any(give for _, give in keys)
    kind = "snap" if snapped else "turn" if any(i in puts.turned for i in some) else {"tilt": "tilt", "corner": "corner"}.get(way.kind)
    return kind, keys, room, deep, {"_gives": [(whole, springs), *((meshes, its) for meshes, its in moved)]} if snapped else {}


def _axes(piece, holds):
    """Points that the axis of a thread may go through, the likeliest first. One of the two is a rod, and there the middle of the
    rod is it: of all of a piece, or of as much of it as lies in the other."""
    out = []
    for some, other in ((piece, holds), (holds, piece)):
        points = np.concatenate([mesh.vertices for _, mesh in some])
        low, high = _span(other)
        near = points[((points > low - 0.1) & (points < high + 0.1)).all(axis=1)]
        out += [(its.min(axis=0) + its.max(axis=0)) / 2 for its in (near, points) if len(its)]
    return [at for n, at in enumerate(out) if all(np.linalg.norm(at - other) > 0.05 for other in out[:n])]


def _stuck(room):
    """Why there is no way. Only of two things that the design draws beside each other can nurb say that one can't get in."""
    return "drawn" if room.bites(2 * way_in.SLIDES) else "blocked"


def _sides(own, leaves, whole, stands):
    """The sides to take it out by, the ones a hand would take first: what the step says, above, the near sides, along the
    piece's own axes, and only then below."""
    low, high = _span(whole)
    its_low, its_high = _span([m for its in stands.values() for m in its]) if stands else (low, high)
    far = lambda way: float(np.where(way > 0, its_high - low, high - its_low) @ np.abs(way))  # noqa: E731
    slants = [sign * np.asarray(axis, dtype=float) for leaf in leaves for axis in [*(leaf.get("axes") or ()), *(leaf.get("clicks") or ())] for sign in (1, -1)]
    out = []
    for way in [own, UP, *sorted((sign * axis for axis in np.eye(3)[:2] for sign in (1, -1)), key=far), *slants, -UP]:
        way = way / np.linalg.norm(way)
        if all(way @ other < 0.999 for other in out):
            out.append(way)
    return out[:10]


def _ring(bend, meshes):
    """A bead's ring as the piece round it feels it: its open end widens, and its far end stays."""
    along, at = np.array(bend["along"]), np.array(bend["at"])
    ends = np.concatenate([(mesh.vertices - at) @ along for _, mesh in meshes])
    closed = max(float(ends.max()), 1.0)
    return {**bend, "reach": closed}


def _reaches(bend, meshes):
    low, high = _span(meshes)
    at = np.array(bend["at"])
    return bool((at > low - 1).all() and (at < high + 1).all())


def _pitch(puts, some, stands):
    """The pitch of the thread that this shares with what stands there, or None."""
    mine = {tuple(t) for i in some for leaf in puts.leaves.get(i, ()) for t in leaf.get("threads") or ()}
    its = {tuple(t) for i in stands for leaf in puts.leaves.get(i, ()) for t in leaf.get("threads") or ()}
    return next((pitch for _, pitch in mine & its), None)


def _drives(meshes, way, stands, solids, eyes, driven):
    """(the poses on the way in, the room, how deep) of hardware. One that is driven goes in along itself, and what it bites
    into there is the design's own."""
    piece, rigid = solids.of(meshes), [solids.of(its) for its in stands.values()]
    if piece is None or any(solid is None for solid in rigid):
        return "open"
    if piece.num_tri() > way_in.MANY:
        return "big"
    room = way_in.Room(piece, solids.all(rigid), most=way_in.CUTS if driven else way_in.SLIDES)
    if not driven and room.bites(BITES):
        return "drawn"
    long = float(np.abs(way) @ np.subtract(*_span(meshes)[::-1]))
    # Between two shelves there is less room behind it, and it only has to get out of its hole.
    found = way_in.drive(room, way, long + max(long, 0.1 * eyes.size)) or way_in.drive(room, way, long * 1.25) if driven else way_in.find(room, _sides(way, (), meshes, stands), looks=2000)
    if found is None:
        return _stuck(room)
    if driven:
        return [(found.poses[1], 0.0), (found.poses[0], 0.0)], room, found.deep
    keys, deep = way_in.keys(room, found, eyes.size * 0.6)
    return (keys, room, deep) if deep <= way_in.SLIDES + 1e-6 else "blocked"


class _Solids:
    """The solid of each set of meshes, made once."""

    def __init__(self):
        self.kept, self.sets = {}, {}

    def of(self, meshes):
        key = tuple(id(mesh) for _, mesh in meshes)
        if key not in self.kept:
            self.kept[key] = way_in.solid(meshes)
        return self.kept[key]

    def all(self, solids):
        """One solid of all of these. Each screw of a step is held against the same ones."""
        import manifold3d

        key = tuple(id(solid) for solid in solids)
        if key not in self.kept:
            # Most of it stood there in the step before, and only what is new is added to that.
            had = max((known for known in self.sets if known <= set(key)), key=len, default=frozenset())
            rest = [solid for solid in solids if id(solid) not in had] + ([self.sets[had]] if had else [])
            self.kept[key] = manifold3d.Manifold.batch_boolean(rest, manifold3d.OpType.Add) if len(rest) > 1 else rest[0] if rest else manifold3d.Manifold()
            self.sets = {**dict(list(self.sets.items())[-3:]), frozenset(key): self.kept[key]}
            self.keep = [*getattr(self, "keep", ()), solids]  # an id is only a name for as long as the solid is there
        return self.kept[key]


def _hardware(item):
    """How one piece of hardware goes in, by what it is."""
    from .instructions import FASTENS, TAPE

    kind, name = item["kind"], item["name"]
    if "holds" in item:  # known by its shape alone, and called "Piece A"
        return "press" if item["holds"] == "pin" else "screw"
    if kind == "insert":
        return "heat"
    if TAPE.search(name) or kind in ("bumper", "strip"):
        return "stick"
    if kind in ("screw", "wall_screw", "bulb") or item.get("fastens") and SCREW.search(name):
        return "screw"
    return "press" if kind in PRESSED or NAIL.search(name) or FASTENS.search(name.lower()) else "set"


def _kind(meshes, way, touch):
    """Slid along something, pressed in, or only set down, by how it touches."""
    side, deep, _ = touch
    low, high = _span(meshes)
    if deep > 25 and deep > 0.5 * float(np.abs(way) @ (high - low)):
        return "slide"
    return "press" if deep > 2 and side > 0.22 or deep > 6 and side >= 0.05 else "set"


def _contact(meshes, standing, way, near=0.45, spots=1200):
    """(the share of its walls along the way that run close by something, how long that is, the spots where it touches)."""
    import trimesh
    from scipy.spatial import cKDTree

    if not standing:
        return 0.0, 0.0, None
    mine = trimesh.util.concatenate([trimesh.Trimesh(m.vertices, m.faces, process=False) for _, m in meshes])
    at, face = trimesh.sample.sample_surface(mine, spots, seed=1)
    low, high = at.min(axis=0) - 1.5, at.max(axis=0) + 1.5
    corners = np.concatenate([np.asarray(m.triangles) for _, m in standing])
    corners = corners[((corners.min(axis=1) < high) & (corners.max(axis=1) > low)).all(axis=1)]
    far = np.full(len(at), np.inf)
    if len(corners):
        around = trimesh.Trimesh(**trimesh.triangles.to_kwargs(corners), process=False)
        got, of = trimesh.sample.sample_surface(around, 15_000, seed=1)
        close = ((got > low) & (got < high)).all(axis=1)
        if close.sum() > 8:
            _, nearest = cKDTree(got[close]).query(at, k=5)
            for n in nearest.T:
                far = np.minimum(far, np.linalg.norm(trimesh.triangles.closest_point(corners[of[close][n]], at) - at, axis=1))
    wall, touch = np.abs(mine.face_normals[face] @ way) < 0.3, far < near
    both = wall & touch
    return float(both.sum()) / max(int(wall.sum()), 1), float(np.ptp(at[both] @ way)) if both.sum() > 12 else 0.0, at[touch][:: max(1, int(touch.sum()) // 200)] if touch.sum() > 5 else None


def _hidden(meshes, there, eyes):
    """Can this be seen from nowhere once all is in its place?"""
    others = [m for its in there.values() for m in its]
    return all(eyes.seen(meshes, others, side * flip) < 0.35 for side in SIDES[:8] for flip in (np.ones(3), OVER))


def _turned(found, before):
    """{(step, group): does the thing lie turned over for it}. What comes from below is put in from above, with the thing
    turned over, and it stays like that in a step in which more comes from below, as long as it stands by itself that way: a base
    with one leg on it would fall over, and nobody hangs a label on a cart that lies on its head. The first piece lies as the next one needs it."""
    all_ = [(n, g, group) for n, groups in enumerate(found) if not isinstance(groups, str) for g, group in enumerate(groups)]
    out, over = {}, False
    for k, (n, g, group) in enumerate(all_):
        ups = [part["_from"][2] for part in group]
        if group[0].get("_first") and k + 1 < len(all_) and all_[k + 1][0] != n:
            ups = [part["_from"][2] for part in all_[k + 1][2]]
        there = before[n] + [m for some in found[n][:g] for part in some for m in part["_meshes"]]
        below = any(part["_from"][2] < -0.7 for some in found[n] for part in some)
        over = all(up < -0.7 for up in ups) or over and below and not any(up > 0.7 for up in ups) and _stands_over(there)
        out[n, g] = bool(over)
    return out


def _stands_over(meshes):
    """Does this stand by itself when it lies turned over? What it weighs has to be over what it then stands on."""
    if not meshes:
        return True
    verts = np.concatenate([mesh.vertices for _, mesh in meshes])
    on = verts[verts[:, 2] > verts[:, 2].max() - 1][:, :2]
    weights = np.array([max(abs(float(mesh.volume)), 1e-9) for _, mesh in meshes])
    middle = (weights[:, None] * np.array([mesh.center_mass if mesh.is_watertight else mesh.bounds.mean(axis=0) for _, mesh in meshes])).sum(axis=0)[:2] / weights.sum()
    # It falls towards a side on which it stands on nothing.
    turns = np.arange(32) * np.pi / 16
    sides = np.stack([np.cos(turns), np.sin(turns)])
    return bool((((on - middle) @ sides).max(axis=0) > 2).all())


# ---- the eye ----


class _Eyes:
    """What can be seen from where. Each piece is drawn once for each side, and what stands there is all of them together."""

    def __init__(self, final):
        self.low, self.high = _span(final)
        self.size = float(np.linalg.norm(self.high - self.low))
        self.middle, self.kept, self.along = (self.low + self.high) / 2, {}, {}
        self.few = False  # only the sides at the usual height

    def depth(self, mesh, side):
        """How near this comes to the eye in each pixel, or -inf, only where it is, and where that is."""
        key = id(mesh), tuple(side.round(4))
        if key not in self.kept:
            right = np.cross((0, 0, 1), side)
            right = right / np.linalg.norm(right)
            at = np.asarray(mesh.vertices) - self.middle
            pts = np.stack([at @ right, at @ np.cross(side, right)], axis=1) * (LOOK * 0.62 / self.size) + LOOK / 2
            faces = np.asarray(mesh.faces)
            whole = depths(pts[faces, 0], pts[faces, 1], (at @ side)[faces], LOOK, LOOK)[1].reshape(LOOK, LOOK)
            a, b, c, d = between._extent(np.isfinite(whole))
            self.kept[key] = whole[a:b, c:d].astype(np.float32), (slice(a, b), slice(c, d))
        return self.kept[key]

    def all(self, meshes, side):
        out = np.full((LOOK, LOOK), -np.inf, dtype=np.float32)
        for _, mesh in meshes:
            near, at = self.depth(mesh, side)
            np.maximum(out[at], near, out=out[at])
        return out

    def seen(self, meshes, others, side, off=None):
        """The share of this that nothing hides, also when it is still `off` its place."""
        mine, wall = self.moved(meshes, side, off), self.all(others, side)
        there = np.isfinite(mine)
        return float((there & (mine > wall - 0.4)).sum()) / max(int(there.sum()), 1)

    def moved(self, meshes, side, off=None):
        mine = self.all(meshes, side)
        if off is None:
            return mine
        right = np.cross((0, 0, 1), side)
        right = right / np.linalg.norm(right)
        across, up = (int(round(float(off @ axis) * LOOK * 0.62 / self.size)) for axis in (right, np.cross(side, right)))
        return _shifted(mine, up, across) + float(off @ side)

    def hiding(self, group, others, side):
        """The ones that have to go pale so that each place can be seen from this side: each that covers a good part of it."""
        out = {}
        for meshes, off in _places(group):
            if self.seen(meshes, others, side, off) > 0.5:
                continue
            mine = self.moved(meshes, side, off)
            there = np.isfinite(mine)
            for name, mesh in others:
                if (there & (self.all([(name, mesh)], side) > mine + 0.4)).sum() > 0.2 * max(int(there.sum()), 1):
                    out[id(mesh)] = (name, mesh)
        return list(out.values())

    def best(self, group, before, over, last, named=None):
        """The side to look from, in the design's own axes: where the piece is seen on its way and in its place, not from its
        edge, and near where the eye is already. `named` is the side of it that the words want towards somebody."""
        meshes, places = [m for part in group for m in part["_meshes"]], _places(group)
        path = np.mean([np.array(part["way"][0]["off"]) for part in group], axis=0)
        flip = OVER if over else np.ones(3)
        sizes = [int(np.isfinite(self.all(meshes, side * flip)).sum()) for side in (SIDES[:4] if self.few else SIDES)]
        home, was = SIDES[0], None if last is None else last * flip
        toward = path * flip / max(float(np.linalg.norm(path)), 1e-6)

        def good(n):
            side = SIDES[n]
            real = side * flip
            turn = 0.0 if was is None else float(np.arccos(np.clip(side @ was, -1, 1)))
            return (-3.0 * (named is not None and float(real @ named) < 0.1) + 1.2 * min(0.6, *(self.seen(its, before, real, off) for its, off in places)) / 0.6 + 0.8 * self.seen(meshes, before, real, path / 2) + 0.9 * sizes[n] / max(*sizes, 1)
                    + 0.5 * np.sqrt(max(0.0, 1 - float(toward @ side) ** 2)) + 0.35 * (float(toward @ side) > -0.05) - 0.45 * turn - 0.3 * float(np.arccos(np.clip(side @ home, -1, 1))))

        return SIDES[max(range(len(sizes)), key=good)] * flip


def _places(group):
    """[(meshes, off)]: where each of these has to be seen. What is driven in disappears in what holds it, so for a screw that is
    where it goes in, and not where it ends."""
    out = []
    for part in group:
        off = np.array(part["way"][0]["off"], dtype=float)
        out.append((part["_meshes"], off / np.linalg.norm(off) * part["held"] if part["kind"] in ("screw", "heat") and off.any() else None))
    return out


def _shifted(grid, down, right):
    out = np.full_like(grid, -np.inf)
    h, w = grid.shape
    if abs(down) < h and abs(right) < w:
        out[max(down, 0) : h + min(down, 0), max(right, 0) : w + min(right, 0)] = grid[max(-down, 0) : h - max(down, 0), max(-right, 0) : w - max(right, 0)]
    return out


# ---- the shapes ----


class _Pool:
    """Each shape once, however often it is there: four screws are one shape at four places."""

    def __init__(self, without, limp=(), lighter=None):
        self.without, self.shapes, self.list, self.known, self.by, self.numbers = without, {}, [], [], {}, bytearray()
        self.fine, self.limp, self.lighter = set(), limp, lighter  # ids of what bends in small triangles, and of wires and tubes

    def clean(self, meshes):
        # Two triangles are a flat picture on a part, which needs its image.
        return [(name, mesh) for name, mesh in meshes if len(mesh.faces) > 2 and id(mesh) not in self.without and not name.split("@")[0].endswith("-paint")]

    def objects(self, meshes):
        return [self._object(name, mesh) for name, mesh in meshes]

    def _object(self, name, mesh):
        if id(mesh) not in self.by:
            at, faces = np.asarray(mesh.vertices), np.asarray(mesh.faces)
            if id(mesh) in self.fine:
                fine = way_in.solid([(name, mesh)])
                if fine is not None:
                    fine = fine.refine_to_length(2.5).to_mesh()
                    at, faces = np.asarray(fine.vert_properties, dtype=float)[:, :3], np.asarray(fine.tri_verts)
            elif self.lighter:
                at, faces = self.lighter.of(name, mesh)
            low = at.min(axis=0)
            corners = (at - low).round(2)
            key = corners.tobytes(), faces.tobytes()
            if key not in self.shapes:
                self.shapes[key] = len(self.list)
                self.list.append(self._shape(corners, faces))
            paint = "#" + "".join(f"{int(tone):02x}" for tone in raster._paint_of(name)) if not name.startswith(("body", "piece", "part")) else None
            self.by[id(mesh)] = len(self.known)
            self.known.append({"shape": self.shapes[key], "at": _short(low, 3), **({"color": paint} if paint else {}), **({"soft": True} if mesh.metadata.get("sculpted") else {}), **({"limp": True} if id(mesh) in self.limp else {}), **({"beside": mesh.metadata["beside"]} if "beside" in mesh.metadata else {})})
            self.known[-1]["_keep"] = mesh  # an id is only a name for as long as the mesh is there
        return self.by[id(mesh)]

    def _shape(self, corners, faces):
        corners, same = np.unique(corners, axis=0, return_inverse=True)
        faces = np.reshape(same, -1)[faces]
        size = max(float(corners.max()), 1e-6)
        wide = len(corners) > 65535
        row = {"corners": [self._put(np.round(corners / size * 65535).astype("<u2").tobytes()), len(corners)], "size": round(size, 4)}
        # The same shape has the same name in every answer, so a page makes it only once.
        row["name"] = hashlib.blake2b(corners.tobytes() + faces.tobytes(), digest_size=8).hexdigest()
        row["triangles"] = [self._put(faces.astype("<u4" if wide else "<u2").tobytes()), len(faces)]
        return {**row, **({"wide": True} if wide else {})}

    def _put(self, numbers):
        self.numbers += b"\0" * (-len(self.numbers) % 4)
        at = len(self.numbers)
        self.numbers += numbers
        return at

    def told(self):
        return {"shapes": self.list, "objects": [{k: v for k, v in row.items() if k != "_keep"} for row in self.known]}


class _Lighter:
    """Shapes with fewer triangles, for a thing with more than a page can draw sixty times a second. For looks alone: nothing is held against them."""

    def __init__(self, final):
        self.many, self.size, self.kept = sum(len(mesh.faces) for _, mesh in final), float(np.linalg.norm(np.subtract(*_span(final)[::-1]))), {}

    def of(self, name, mesh):
        at, faces = np.asarray(mesh.vertices), np.asarray(mesh.faces)
        if self.many <= MOST or len(faces) < 1000:
            return at, faces
        if id(mesh) not in self.kept:
            best = at, faces
            if (solid := way_in.solid([(name, mesh)])) is not None:
                # As coarse as it takes. What is lost first is smaller than a pixel.
                for much in (4000, 2000, 1000, 500):
                    less = solid.simplify(self.size / much).to_mesh()
                    if not len(less.tri_verts):
                        break
                    best = np.asarray(less.vert_properties, dtype=float)[:, :3], np.asarray(less.tri_verts)
                    if len(best[1]) <= len(faces) * MOST / self.many:
                        break
            self.kept[id(mesh)] = *best, mesh
        return self.kept[id(mesh)][:2]


def _floor(end):
    """The ids of what lies under everything and is only shown, like a floor or a desk: the page has a ground of its own."""
    out = set()
    for _, mesh in end.before:
        rest = [m for m in end.before if m[1] is not mesh and id(m[1]) not in end.shown]
        if id(mesh) in end.shown and rest:
            low, high = _span(rest)
            if mesh.bounds[1][2] <= low[2] + 1 and np.prod(np.ptp(mesh.bounds, axis=0)[:2]) > 1.3 * np.prod((high - low)[:2]):
                out.add(id(mesh))
    return out


ROOM = 4.0  # as in `in_use`, which isn't part of what names a kept answer


def _round(before, group):
    """The box that a look has to have in the picture: round all that moves. When that is only what the finished thing is for, like the hammer
    on its hook, it is round the made thing, with as much of the other as `in_use` shows of it."""
    low, high = _box(group)
    made = [m for m in before if "beside" not in m[1].metadata]
    if not made or not all("beside" in mesh.metadata for part in group for _, mesh in part["_meshes"]):
        return [low, high]
    first, last = _span(made)
    more = ROOM / 2 * float((last - first).max())
    return [np.minimum(first, np.maximum(low, first - more)), np.maximum(last, np.minimum(high, last + more))]


def _box(group):
    """The box round all that moves, from where it starts to where it ends."""
    ends = []
    for part in group:
        low, high = _span(part["_meshes"])
        corners = np.array([[x, y, z] for x in (low[0], high[0]) for y in (low[1], high[1]) for z in (low[2], high[2])])
        about = np.array(part["about"])
        for row in part["way"]:
            turn = way_in.turned(row["turn"][:3], row["turn"][3]) if "turn" in row else np.eye(3)
            ends.append((corners - about) @ turn.T + about + np.array(row["off"]))
    ends = np.concatenate(ends)
    return [ends.min(axis=0), ends.max(axis=0)]


def _span(meshes):
    bounds = np.array([mesh.bounds for _, mesh in meshes])
    return bounds[:, 0].min(axis=0), bounds[:, 1].max(axis=0)


def _short(numbers, places):
    return (np.round(np.asarray(numbers, dtype=float), places) + 0.0).tolist()
