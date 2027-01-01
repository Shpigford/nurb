"""Something somebody has, drawn on the stage with the places where things can hold on: a panel, a rail, a drawer, the edge of a
table, a crate. It is what a system of their own is built around.

The agent writes it as the shared file base.py, with a plain constant BASE that says what is where, and functions that draw the
thing and one place. nurb never runs BASE, and says the numbers itself: how many places, how far apart. It cuts the holes
where BASE has them and looks whether there is something round each, and whether an edge is really an edge of the thing.

The drawing is made from the sizes as they are now: measured, else found on a page, else the guess a card asks about. So a size
somebody types is seen at once. The hooks take their hole or edge from the same file (`from base import slot`), so what is on
the stage is what they are checked against."""

import ast
import base64
import collections
import hashlib
import json
import math
import pathlib
import threading

import mcp_types as types

from . import around_ready, db, engine_run, found, materialize, systems

FILE = "base"
FIELDS = {"name", "link", "whole", "draws", "places", "facts"}
PLACE = {"what", "says", "takes", "gives", "first", "steps", "count"}
MOST_PLACES = 2500
MANY = 150
LOOKED_AT = 400  # places held against the drawing, evenly over all of them
TOUCH = 0.5  # mm³ in the way that count as touching and no more
BESIDE = 1.0  # mm a hole is moved to see whether there is something round it
ROUGH = 0.06  # mm off a round shape, or a board with a thousand round holes is half a million triangles
OUTSIDE = 0.02  # share of an edge that may lie outside the thing
DEEP = 40.0  # mm
MOST_ASKED = 3  # sizes somebody measures before there is anything to choose from
GUESS = "a guess, nobody has measured it"
SECONDS = 150  # the worker may have to start first, on a computer that is busy
WIDE, TALL = 720, 640
THING, MARK = "#8494a7", "#d9532c"
VIEWS = {"wall": (0.34, -1.0, 0.2)}
SIDES = {"wall": ("up", "tall"), "drawer": ("back", "deep"), "desk": ("back", "deep"), "stack": ("back", "deep")}

TOOL = types.Tool.model_validate({
    "name": "show_base",
    "title": "Show where things can hold on",
    "description": (
        "Draw a thing the person has, like a panel, a rail, a drawer, the edge of a table or a crate, and show on the stage where "
        "things can hold on it. Whenever somebody wants a system of their own, or several things of their own, for something they already have, this comes before "
        "offer_joints and in place of sketch_part, and it's your first call, before any guide, search or other question: send `ready` with the kind and the sizes as you guess them from their words or photo, so they see it within seconds. "
        "A thing without a maker: name in `ask` the two sizes that decide, at most three, and end your turn. A product: leave `ask` out, look it up, and call ask_found with the same names for its sizes. "
        "Only a thing that is none of these kinds gets `source`, after read_guide(topic=\"around-something\"). Never again for a new size: nurb draws it anew by itself."
    ),
    "inputSchema": {
        "type": "object", "additionalProperties": False, "required": ["project_id"],
        "properties": {
            "project_id": {"type": "string", "description": "From list_projects or create_project."},
            "part_name": {"type": "string", "pattern": "^[a-z][a-z0-9_]*$", "description": "Only when the project has other parts already and this is for one of them that has no design yet."},
            "ready": {
                "type": "object", "additionalProperties": False, "required": ["kind", "name"],
                "description": "A thing nurb can draw by itself. Kinds and their sizes in mm: " + "; ".join(f"{kind} is {what}: {', '.join(sizes)}" for kind, (what, sizes, _) in around_ready.KINDS.items()) + ".",
                "properties": {
                    "kind": {"type": "string", "enum": list(around_ready.KINDS)},
                    "name": {"type": "string", "minLength": 1, "maxLength": 60, "description": "What it is, in their words: Wooden crate."},
                    "link": {"type": "string", "maxLength": 800, "description": "Its https page, when they gave one."},
                    "sizes": {"type": "object", "additionalProperties": {"type": "number", "exclusiveMinimum": 0, "maximum": 5000}, "description": "Your honest guess for each of its sizes. For round holes only slot_width, or the same for slot_length, and as far apart up as across only slot_spacing: then one is measured for both. One that was measured or found already stays what it is."},
                    "count": {"type": "array", "minItems": 2, "maxItems": 2, "items": {"type": "integer", "minimum": 1, "maximum": 50}, "description": "For a panel: how many holes across and up, counted on the photo or worked out from its size."},
                    "between": {"type": "boolean", "description": "For a panel: true when there are the same holes once more, half a step aside and half a step up."},
                },
            },
            "ask": {"type": "array", "maxItems": MOST_ASKED, "items": {"type": "string"}, "description": "With ready: the sizes that nurb asks them for now, the one that decides the hook first. nurb writes the questions."},
            "source": {"type": "string", "maxLength": 40000, "description": "In place of ready: base.py with BASE and the functions it names. Sizes are measured(\"<name>\") with the names you gave ask_found or ask_measurement."},
        },
    },
    "annotations": {"readOnlyHint": False, "destructiveHint": False},
})


class Refused(ValueError):
    """Why it can't be shown, in words the agent can act on."""


# ---------------------------------------------------------------- reading BASE


def read(source, numbers):
    """BASE with its numbers filled in, and the names of the measurements it takes. Reads and never runs."""
    from . import shared

    def wrong(what):
        raise Refused(f"BASE: {what}")

    try:
        body = ast.parse(source).body
    except SyntaxError as exc:
        raise Refused(f"base.py does not parse: line {exc.lineno}: {exc.msg}") from None
    node = next((one.value for one in body if isinstance(one, ast.Assign) and any(isinstance(to, ast.Name) and to.id == "BASE" for to in one.targets)), None)
    try:
        said = ast.literal_eval(node) if node is not None else None
    except ValueError:
        said = None
    if not isinstance(said, dict):
        raise Refused("base.py needs a plain dictionary BASE at the top, with nothing worked out in it. Write a size as the name of a measurement, like \"slot_spacing\"")
    if strange := sorted(map(str, set(said) - FIELDS)):
        wrong(f"it knows no {', '.join(strange)}. It has {', '.join(sorted(FIELDS))}")
    settings = {one["name"]: one["value"] for one in shared.settings(source)}
    made = {name for one in body for name in shared._makes(one)}
    used = set()

    def number(value, field):
        try:
            return systems._number(value, numbers, settings, lambda what: wrong(f"{what}. Ask for that size first, with ask_found or ask_measurement"), field, used)
        except KeyError:
            wrong(f"\"{field}\" needs a number")

    def words(value, field, most):
        if not isinstance(value, str) or not value.strip() or len(value) > most:
            wrong(f"\"{field}\" is a few plain words for the person, at most {most} letters")
        return " ".join(value.split())

    def drawn(name, field):
        if not isinstance(name, str) or name not in made:
            wrong(f"\"{field}\" is the name of a function in base.py, and {name!r} isn't there")
        return name

    if said.get("whole") not in systems.WHOLES:
        wrong(f"\"whole\" says how it is used: {systems._or(systems.WHOLES)}")
    places = said.get("places")
    if not isinstance(places, (list, tuple)) or not 1 <= len(places) <= 3 or not all(isinstance(one, dict) for one in places):
        wrong("\"places\" is a list of one to three kinds of places where something can hold on")
    out = []
    for one in places:
        if strange := sorted(map(str, set(one) - PLACE)):
            wrong(f"a place knows no {', '.join(strange)}. It has {', '.join(sorted(PLACE))}")
        if ("takes" in one) == ("gives" in one):
            wrong("a place either \"takes\" something, with a function that draws the hole, or \"gives\" an edge or a rail to hold on to, with a function that draws a piece of it")
        side = "takes" if "takes" in one else "gives"
        first = one.get("first", (0, 0, 0))
        if not isinstance(first, (list, tuple)) or len(first) != 3:
            wrong("\"first\" is where the first place is in the drawing, like [-200, -200, 0]")
        first = [number(n[:-2], "first") / 2 if isinstance(n, str) and n.endswith("/2") else number(n, "first") for n in first]
        steps = one.get("steps", {})
        steps = systems._steps(steps, lambda n, field: number(n, field), wrong) if steps else [None, None]
        count = one.get("count", [1, 1])
        if not isinstance(count, (list, tuple)) or len(count) != 2 or not all(type(n) is int and n >= 1 for n in count) or count[0] * count[1] > MOST_PLACES:
            wrong(f"\"count\" is how many places there are along x and y, like [11, 11], {MOST_PLACES} at most")
        for n in (0, 1):
            if count[n] > 1 and (steps[n] is None or not steps[n]["long"]):
                wrong(f"\"count\" says {count[n]} along {'xy'[n]}, and \"steps\" has no step that way")
        out.append({"what": words(one.get("what"), "what", 30), "says": words(one.get("says"), "says", 90), "side": side, "shape": drawn(one[side], side), "first": first, "steps": steps, "count": list(count)})
    facts = said.get("facts", [])
    if not isinstance(facts, (list, tuple)) or len(facts) > 3 or not all(isinstance(one, dict) and set(one) == {"what", "size", "says"} for one in facts):
        wrong("\"facts\" is a list of at most three more sizes that matter for a hook, each with \"what\", \"size\" and \"says\"")
    told = []
    for one in facts:
        size = one["size"] if isinstance(one["size"], (list, tuple)) else [one["size"]]
        if not 1 <= len(size) <= 3:
            wrong("the \"size\" of a fact is one number, or up to three like [\"slot_width\", \"slot_length\"]")
        told.append({"what": words(one["what"], "what", 30), "says": words(one["says"], "says", 90), "names": [n for n in size if isinstance(n, str)], "size": [number(n, "size") for n in size]})
    link = said.get("link")
    if link is not None and not (isinstance(link, str) and link.startswith("https://") and len(link) <= 800):
        wrong("\"link\" is the https page of the thing")
    for asked in _asked(source):
        if asked not in numbers:
            raise Refused(f"base.py reads measured(\"{asked}\"), and there is no such size. Ask for it first, with ask_found or ask_measurement")
        used.add(asked)
    return {"name": words(said.get("name"), "name", 60), "link": link, "whole": said["whole"], "draws": drawn(said.get("draws"), "draws"), "places": out, "facts": told, "used": sorted(used)}


def _asked(source):
    return db.measurement_names(source)


def every(place):
    """Where each of its places is, as (x, y, z)."""
    (x, y, z), (a, b) = place["first"], place["steps"]
    along = lambda step, n, axis: n * step["long"] * step["way"][axis] if step else 0.0  # noqa: E731
    return [(x + along(a, i, 0) + along(b, j, 0), y + along(a, i, 1) + along(b, j, 1), z) for j in range(place["count"][1]) for i in range(place["count"][0])]


# ---------------------------------------------------------------- the sizes as they are now


def sizes(conn, project_id):
    """{name: (mm, how it is known)}, which is "known", "found" or "guess"."""
    from . import mcp_server as server

    rows = [row for row in db.measurements_of(conn, project_id) if row["unit"] == "mm"]
    # What a page says or a card asks about is better than a guess that is only written down so that there is something to draw.
    out = {row["name"]: (float(row["value"]), "guess") for row in rows if row["how"] == GUESS}
    for _, ask, _ in server._asks(conn, project_id):
        if ask["state"] == "open":
            out[ask["name"]] = float(ask["guess_mm"]), "found" if ask.get("found") else "guess"
    for _, card in found._open(conn, project_id, server.ALL_CHATS):
        for size in card["products"][card["picked"]]["sizes"]:
            both = found.values(size)
            out[size["name"]] = float(both[0] if both else size["guess_mm"]), "found" if len(both) == 1 else "guess"
    for row in rows:
        if row["how"] != GUESS:
            how = "known" if not row["provisional"] else "found" if row["how"].startswith(found.FOUND) else "guess"
            out[row["name"]] = float(row["value"]), how
    return out


def _source(conn, project_id):
    from . import mcp_server as server

    row = server._shared(conn, project_id, FILE)
    return row and row["source"]


def _key(source, now):
    said = sorted((name, now[name][0]) for name in _asked(source) if name in now)
    return hashlib.sha256(repr((source, said, sorted((n, v) for n, (v, _) in now.items() if n in source))).encode()).hexdigest()[:20]


# ---------------------------------------------------------------- in the build worker


def drawn(scratch_root):
    """The thing and its places as triangles, and what doesn't agree: {"thing", "marks", "wrong"} or only {"wrong"}."""
    import manifold3d

    from . import builder, goes_on, objects

    root = pathlib.Path(scratch_root).resolve()
    source = (root / f"{FILE}.py").read_text(encoding="utf-8")
    with builder.recording(root / "parts" / "none.py"):
        try:
            base = read(source, systems._here(root)[2])
            module = goes_on._module(root, FILE)

            def solid(name):
                shape = getattr(module, name)()
                if isinstance(shape, objects.Scan):
                    raise Refused(f"{name}() returns a scan, which has no inside. Read its sizes off with profile_object, keep them with record_measurement, and draw the thing from those")
                if isinstance(shape, (list, tuple)):
                    from build123d import Compound

                    shape = Compound(children=list(shape))
                made = None if shape is None else goes_on._solid(*goes_on._triangles(shape)).simplify(ROUGH)
                if made is None or made.is_empty() or made.status() != manifold3d.Error.NoError:
                    raise Refused(f"{name}() in base.py has to return a solid")
                return made

            thing = uncut = solid(base["draws"])
            shapes = [solid(place["shape"]) for place in base["places"]]
            # nurb cuts every hole itself: hundreds take the kernel a minute, and like this none is where BASE doesn't say.
            for place, shape in zip(base["places"], shapes):
                if place["side"] == "takes":
                    thing = thing - goes_on._add(shape.translate(at) for at in every(place))
            whole, wrong, marks = thing, [], []
            for place, shape in zip(base["places"], shapes):
                wrong += _held(uncut if place["side"] == "takes" else whole, place, shape)
                some = _marks(whole, place, shape)
                marks += some
                for one in some if place["side"] == "gives" else ():
                    thing = thing - one  # two faces in one place would show through each other
        except Refused as why:
            return {"wrong": [str(why)]}
        except Exception as exc:  # the agent's own code, which can fail in any way
            return {"wrong": [f"it didn't build: {type(exc).__name__}: {exc}"]}
    return {"thing": goes_on._plain(thing), "marks": [goes_on._plain(one) for one in marks], "wrong": wrong}


def _held(thing, place, shape):
    """Whether there is something to hold on to where BASE says so."""
    from . import goes_on

    where = every(place)
    # What is right beside a hole, against the thing before it was cut: one with hundreds of holes takes seconds for each look.
    beside = [shape.translate(off) - shape for off in ((BESIDE, 0, 0), (-BESIDE, 0, 0), (0, BESIDE, 0), (0, -BESIDE, 0))]
    for at in where[:: math.ceil(len(where) / LOOKED_AT)]:
        here = shape.translate(at)
        if place["side"] == "takes":
            if not any((ring.translate(at) ^ thing).volume() > 0 for ring in beside):
                return [f"{place['what']}: at {goes_on._at(at)} there is nothing of the thing round the hole, so nothing can hold on there"]
        elif (out := shape.volume() - (here ^ thing).volume()) > max(TOUCH, OUTSIDE * shape.volume()):
            return [f"{place['what']}: at {goes_on._at(at)} {out:.1f} mm³ of {place['shape']}() are outside the drawing. It draws a piece of the thing itself, exactly where it is"]
    return []


def _marks(thing, place, shape):
    """What is orange: a few places side by side in the middle, a hole filled as deep as the thing is there."""
    import manifold3d

    from . import goes_on

    where, across = every(place), place["count"][0]
    middle = (place["count"][1] // 2) * across + max(0, across // 2 - 1)
    some = dict.fromkeys(n for n in (middle, middle + 1 if across > 1 else middle, middle - across) if 0 <= n < len(where))
    if len(where) > MANY:  # three small holes of hundreds are too few to see
        rows, columns = (range(n // 2 - max(1, n // 8), n // 2 + max(1, n // 8)) for n in (place["count"][1], across))
        some = [row * across + column for row in rows for column in columns]
    low, high = (one[2] for one in goes_on._bounds(thing))
    out = []
    for n in some:
        one = shape.translate(where[n])
        if way := next((one["way"] for one in place["steps"] if one and not one["long"]), None):
            one = _all_along(thing, place, one, way)
        if place["side"] == "takes":
            a, b = goes_on._bounds(one)
            floor, top = max(a[2], low), min(b[2], high)
            if top - floor > DEEP:  # of a hole like a drawer only its floor, or there would be nothing else to see
                top = floor + 1.5
            one = one ^ manifold3d.Manifold.cube((b[0] - a[0] + 2, b[1] - a[1] + 2, max(top - floor, 0.3))).translate((a[0] - 1, a[1] - 1, floor))
        if not one.is_empty():
            out.append(one)
    return [goes_on._add(out)] if len(out) > 3 else out


def _all_along(thing, place, one, way):
    """Something that goes on anywhere is orange as far as that is true."""
    from . import goes_on

    low, high = goes_on._bounds(one)
    long = float(abs((high - low)[:2] @ way))
    more = [one]
    for toward in (1, -1):
        for n in range(1, 60):
            next_one = one.translate((toward * n * long * way[0], toward * n * long * way[1], 0))
            inside = (next_one ^ thing).volume()
            if inside < (1 - OUTSIDE) * next_one.volume() if place["side"] == "gives" else inside > TOUCH:
                break
            more.append(next_one)
    return goes_on._add(more)


# ---------------------------------------------------------------- in the serve

_built = collections.OrderedDict()
_guard = threading.Lock()


def _build(conn, project_id, source, now):
    """The drawing made in a copy of the project, by the build worker, because it runs the agent's code. Kept while no size changes."""
    key = _key(source, now)
    with _guard:
        if key in _built:
            _built.move_to_end(key)
            return key, _built[key]
    if engine_run.needs_approval(conn, project_id):
        raise engine_run.ask_first()
    with materialize.trial_folder(project_id) as folder:
        root = materialize.materialize(conn, project_id, into=folder)
        (root / f"{FILE}.py").write_text(source, encoding="utf-8", newline="\n")
        kept = [dict(row) for row in db.measurements_of(conn, project_id)]
        for row in kept:
            if row["how"] == GUESS and row["name"] in now:
                row["value"] = now[row["name"]][0]
        have = {row["name"] for row in kept}
        kept += [{"name": name, "value": mm, "unit": "mm", "how": "not measured yet", "provisional": True} for name, (mm, _) in now.items() if name not in have]
        (root / "measurements.toml").write_text(materialize.measurements_toml(kept), encoding="utf-8")
        with engine_run._worker_for({"op": "base", "scratch_root": str(root), "quiet": True}) as run:
            answer = run(SECONDS)
    if "wrong" not in answer:
        return key, {"wrong": ["it took too long to draw. Draw it with less on it, and leave the holes to nurb"] if answer.get("timed_out") else [answer.get("error") or "nurb couldn't draw it"]}
    with _guard:
        _built[key] = answer
        while len(_built) > 16:
            _built.popitem(last=False)
    return key, answer


def _png(answer, whole, dark):
    """The thing as a PNG on nothing, at twice the size it is shown at."""
    import numpy as np
    import trimesh

    from . import raster

    # A wall is drawn lying down in its own frame, and stands on the page.
    turn = np.array([[1.0, 0, 0], [0, 0, -1.0], [0, 1.0, 0]]) if whole == "wall" else np.eye(3)
    meshes = [
        (f"color-{tone[1:]}-{n}", trimesh.Trimesh(np.asarray(points) @ turn.T, np.asarray(faces), process=False))
        for n, (tone, (points, faces)) in enumerate([(THING, answer["thing"]), *((MARK, one) for one in answer["marks"])])
    ]
    return raster.encode_png(raster.frame(raster.Shot(meshes), VIEWS.get(whole, raster.VIEW), WIDE * 2, TALL * 2, shadow=None, page=raster.PAGE[dark], sharp=2))


def picture(conn, project_id):
    """What is drawn for this project's thing now: (geometry, how it is used), or None. Drawing it needs no store."""
    source = _source(conn, project_id)
    if not source or not systems.OPEN:
        return None
    now = sizes(conn, project_id)
    answer = _build(conn, project_id, source, now)[1]
    return (answer, read(source, {name: mm for name, (mm, _) in now.items()})["whole"]) if "thing" in answer else None


def mark(conn, project_id):
    """What changes when the drawing of the thing does, or None without one."""
    source = _source(conn, project_id) if systems.OPEN else None
    return source and _key(source, sizes(conn, project_id))


def beside(conn, project_id, system, stats):
    """The part of the thing round one place, and where a finished part sits on it: (GLB, 4x4, the rotation that stands both up), or
    None. For the picture of the first set, where the thing itself is what a printed base is elsewhere."""
    import manifold3d
    import numpy as np
    import trimesh

    from . import first_set, goes_on, pick_joint

    source = _source(conn, project_id) if (system["base"] or {}).get("how") == "bought" else None
    if not source:
        return None
    now = sizes(conn, project_id)
    try:
        base = read(source, {name: mm for name, (mm, _) in now.items()})
        answer = _build(conn, project_id, source, now)[1]
    except (Refused, systems.Unreadable):
        return None
    mine, place = next((
        (row, place) for row in stats.get("fits") or () for place in base["places"]
        if row["side"] != place["side"] and system["fits"].get(row["fit"], {}).get(place["side"]) == place["shape"]
    ), (None, None))
    if place is None or "thing" not in answer:
        return None
    where, (across, up) = every(place), place["count"]
    x, y, z = where[(up // 2) * across + (across - 1) // 2]
    at = first_set._onto(np.array([[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z]]), mine["places"][0])
    wide = 0.9 * float(max(stats.get("bbox") or (60,))) + 45
    # The marked pieces were taken out of it so that they could be orange.
    solid = goes_on._add([goes_on._solid(*one) for one in ([answer["thing"], *answer["marks"]] if place["side"] == "gives" else [answer["thing"]])])
    solid = solid ^ manifold3d.Manifold.cube((2 * wide,) * 3, True).translate((x, y, z))
    points, faces = goes_on._plain(solid)
    return trimesh.Scene(trimesh.Trimesh(points, faces, process=False)).export(file_type="glb"), at, pick_joint._upright(system["whole"], np.eye(3))


def show(conn, args, base_url):
    """The tool show_base."""
    from . import mcp_server as server, sketch

    project = server._project(conn, args["project_id"])
    pid, ready = project["id"], args.get("ready")
    if (ready is None) == (args.get("source") is None) or args.get("ask") and ready is None:
        raise server.Refused("Send either ready, with ask when they have to measure something, or source.")
    part = server._to_sketch(conn, project, args.get("part_name"))
    now = sizes(conn, pid)
    if ready:
        one = around_ready.same(ready["kind"], ready.get("sizes") or {}, {name: mm for name, (mm, _) in now.items()})
        ask = list(dict.fromkeys(one.get(name, name) for name in args.get("ask") or []))
        guesses = {name: mm for name, mm in _guesses(ready, ask, now).items() if name not in one}
        now |= {name: (mm, "guess") for name, mm in guesses.items()}
        source = around_ready.source(ready["kind"], " ".join(ready["name"].split()), ready.get("link"), ready.get("count"), ready.get("between", False), one)
    else:
        source, guesses, ask = args["source"], {}, []
    try:
        base = read(source, {name: mm for name, (mm, _) in now.items()})
        answer = _build(conn, pid, source, now)[1]
    except (Refused, systems.Unreadable) as why:
        raise server.Refused(str(why)) from None
    if answer["wrong"]:
        raise server.Refused("Nothing is shown yet. " + "; ".join(answer["wrong"][:4]))
    for name, mm in guesses.items():
        db.set_measurement(conn, pid, name, mm, GUESS, provisional=True)
    row = server._shared(conn, pid, FILE)
    if row is None or row["source"] != source:
        server.write_shared_source(conn, {"project_id": pid, "name": FILE, "source": source, "note": None}, base_url)
    server._record(conn, pid, TOOL.name, None, f"drew the {base['name']}", {"base_for": part["id"]})
    for name in ask:
        _, measure, why = around_ready.KINDS[ready["kind"]][1][name]
        server.ask_measurement(conn, {"project_id": pid, "name": name, "measure": measure, "why": why, "unit": "mm", "guess_mm": now[name][0]}, base_url)
        if label := around_ready.LABELS.get(name):
            server._settle_ask(conn, next(ask_id for ask_id, asked, _ in reversed(server._asks(conn, pid)) if asked["name"] == name), label=label)
    sketch.drop(part["id"])
    db.changed("sketch", part["id"], pid)
    unsure = [name for name in base["used"] if now.get(name, (0, "known"))[1] != "known"]
    said = server._ok({
        "shown": base["name"], "rows": [[row["what"], row["value"], row["note"]] for row in _rows(base, now)], **({"not_measured": unsure} if unsure else {}),
        **({"file": source} if ready else {}),
        **({"tried_way": around_ready.WAYS[ready["kind"]]} if ready else {}),
        "next": ("Their screen shows it, and the cards ask for the rest. End your turn now with one short sentence. When the sizes come back, call offer_joints with the names of the ways, one of them with tried, which is tried_way, so its picture is there at once. Read no guide before it: its answer brings it."
                 if args.get("ask") else
                 "Look at the picture beside their photo or words: do the holes, the edges and their number agree? If not, call this again. When it is a product, look it up now and call ask_found with these names for its sizes, then end your turn with one short sentence. "
                 "When no card waits, go on at once with the ways to hold on to it: offer_joints with their names" + (", one of them with tried, which is tried_way" if ready else "") + ". Its answer brings the guide."),
    })
    said.content.append(types.ImageContent(type="image", data=base64.b64encode(_png(answer, base["whole"], False)).decode("ascii"), mime_type="image/png"))
    return said


def _guesses(ready, ask, now):
    """{size: mm} for what nobody has said yet."""
    from . import mcp_server as server

    _, all_, _ = around_ready.KINDS[ready["kind"]]
    given = ready.get("sizes") or {}
    if strange := sorted({*given, *ask} - set(all_)):
        raise server.Refused(f"A {ready['kind']} has no size called {', '.join(strange)}. It has {', '.join(all_)}.")
    if known := [name for name in ask if now.get(name, (0, "guess"))[1] == "known"]:
        raise server.Refused(f"They measured {', '.join(known)} already. Leave it out of ask.")
    return {name: float(given.get(name, guess)) for name, (guess, _, _) in all_.items() if now.get(name, (0, "guess"))[1] == "guess"}


def names(conn, project_id):
    """Whether this project is built around something, and the names of what its base.py makes."""
    from . import shared

    source = _source(conn, project_id) if systems.OPEN else None
    if not source:
        return None
    return {name for one in ast.parse(source).body for name in shared._makes(one)}


def fitting(conn, project_id, way):
    """The numbers of a tried way for the thing as it is measured now."""
    source = _source(conn, project_id)
    return around_ready.fitting(way, source, {name: mm for name, (mm, _) in sizes(conn, project_id).items()}) if source else {}


def _mm(value):
    return f"{value:.2f}".rstrip("0").rstrip(".")


def _rows(base, now):
    """What holds on where, in numbers that nurb took from the drawing's own record."""
    out, said = [], []
    for place in base["places"]:
        many, (a, b) = place["count"][0] * place["count"][1], place["steps"]
        free = any(one and not one["long"] for one in (a, b))
        out.append({"what": place["what"], "value": "Anywhere" if free else str(many) if many > 1 else "", "note": place["says"]})
        step = [one["long"] if one and count > 1 else None for one, count in zip((a, b), place["count"])]
        if step in said:
            continue  # the round holes between the slots are as far apart as those
        said.append(step)
        up, tall = SIDES[base["whole"]]
        room = lambda mm, word: f"So a part can be {_mm(mm)} or {_mm(2 * mm)} mm {word}, and so on"  # noqa: E731
        if step[0] and step[1] and abs(step[0] - step[1]) < 0.01:
            out.append({"what": f"Side to side and {up}", "value": f"{_mm(step[0])} mm", "note": room(step[0], "wide")})
        else:
            if step[0]:
                out.append({"what": "Side to side", "value": f"{_mm(step[0])} mm", "note": room(step[0], "wide")})
            if step[1]:
                out.append({"what": up[:1].upper() + up[1:], "value": f"{_mm(step[1])} mm", "note": room(step[1], tall)})
    for fact in base["facts"]:
        guess = any(now.get(name, (0, "known"))[1] == "guess" for name in fact["names"])
        out.append({"what": fact["what"], "value": f"{'about ' if guess else ''}{' × '.join(map(_mm, fact['size']))} mm", "note": fact["says"]})
    return out


def of(conn, part):
    """What the page shows of the thing for a part without a shape, or None. A size that was typed is in it at once."""
    from . import mcp_server as server

    if not systems.OPEN:
        return None
    row = conn.execute(
        "SELECT 1 FROM messages WHERE project_id = ? AND json_extract(payload, '$.base_for') = ? LIMIT 1", (part["project_id"], part["id"])
    ).fetchone()
    source = row and _source(conn, part["project_id"])
    if not source:
        return None
    now = sizes(conn, part["project_id"])
    try:
        base = read(source, {name: mm for name, (mm, _) in now.items()})
    except (Refused, systems.Unreadable):
        return None
    asks = [(ask_id, ask) for ask_id, ask, _ in server._asks(conn, part["project_id"]) if ask["state"] == "open"]
    need = None
    # One question at a time: is it the one, and then its sizes.
    if asks and not found._open(conn, part["project_id"], server.ALL_CHATS):
        ask_id, ask = asks[0]
        need = {"id": ask_id, "what": ask.get("label") or ask["name"].replace("_", " ").capitalize(), "measure": ask["measure"], "why": ask["why"], "unit": ask["unit"], "guess_mm": ask["guess_mm"]}
    return {
        "name": base["name"], "rows": _rows(base, now), "need": need,
        "picture": {"url": f"/api/projects/{part['project_id']}/base.png?at={_key(source, now)}", "width": WIDE, "height": TALL, "says": f"Drawing of the {base['name']}, with some of the places marked where something can hold on"},
    }


HANDLERS = {TOOL.name: show}
